import { openings } from '../map/teaching/sublevel.js'
import { hallBounds } from '../map/teaching/theatre.js'
import * as T from 'three'
import bounceURL from './bounce.webp'
import artURL from './winterArt.jpg'
import hallURL from '../map/residence/lighting.webp'
import trackURL from './track.jpg'
import shelterURL from './shelter.webp'
import schoolURL from './school.webp'
import cladURL from './cladding.jpg'
import reliefURL from './relief.jpg'
import roomURL from './interiors.jpg'
import driftURL from './drifts.jpg'
import crystalURL from './flakeDetail.jpg'
import woolURL from './wool.jpg'
import woolNURL from './woolN.jpg'
import leatherURL from './leather.jpg'
import leatherNURL from './leatherN.jpg'
import textileURL from './coat.jpg'
import textileNURL from './coatN.jpg'
import sunsetURL from './afterglow.jpg'

export const fabric = {}
export const evening = { value: 1 }
export async function textures(loader) {
  const [
    bounce,
    art,
    hall,
    track,
    shelter,
    school,
    clad,
    relief,
    room,
    drifts,
    ice,
    wool,
    woolN,
    leather,
    leatherN,
    coat,
    coatN,
    sunset,
  ] = await Promise.all(
    [
      bounceURL,
      artURL,
      hallURL,
      trackURL,
      shelterURL,
      schoolURL,
      cladURL,
      reliefURL,
      roomURL,
      driftURL,
      crystalURL,
      woolURL,
      woolNURL,
      leatherURL,
      leatherNURL,
      textileURL,
      textileNURL,
      sunsetURL,
    ].map((u) => loader.loadAsync(u)),
  )
  for (const t of [
    track,
    school,
    clad,
    relief,
    drifts,
    ice,
    wool,
    woolN,
    leather,
    leatherN,
    coat,
    coatN,
  ]) {
    t.wrapS = t.wrapT = T.RepeatWrapping
    t.anisotropy = 6
  }
  track.flipY = school.flipY = clad.flipY = relief.flipY = false
  room.colorSpace = sunset.colorSpace = T.SRGBColorSpace
  sunset.mapping = T.EquirectangularReflectionMapping
  Object.assign(fabric, { wool, woolN, leather, leatherN, coat, coatN, ice })
  hall.anisotropy = 4
  art.anisotropy = 6
  return { bounce, art, hall, track, shelter, school, clad, relief, room, drifts, ice, sunset }
}
export function woolen(kind, color, x = 1, y = 1, strength = 0.5) {
  const tex = fabric[kind].clone(),
    norm = fabric[kind + 'N'].clone()
  tex.repeat.set(x, y)
  norm.repeat.copy(tex.repeat)
  return new T.MeshStandardMaterial({
    color,
    map: tex,
    normalMap: norm,
    normalScale: new T.Vector2(strength, strength),
    roughness: kind === 'leather' ? 0.49 : 0.85,
  })
}
const fields = `
varying vec3 wp;
varying vec2 surfaceUV;
varying vec4 finish;
`
const header =
  fields +
  `
uniform float dusk;
uniform sampler2D bounceMap,artMap;
uniform sampler2D hallMap,sportsMap,shelterMap,cladding, reliefMap, schoolMap, iceMap, driftMap, grainTex, snowTex, snowSlope, ambientMap;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*13658.5423);}
vec3 fetchTile(sampler2D tex, vec2 dim, float id, vec2 q){
 vec2 tile=vec2(mod(id,dim.x),floor(id/dim.x));
 vec2 f=fract(q);
 vec2 uv=(tile+.006+.988*vec2(f.x,1.-f.y))/dim;
 vec2 grad=q*vec2(1.,-1.)/dim;
 return textureGrad(tex,uv,dFdx(grad),dFdy(grad)).rgb;
}
`
function base(s, maps, isBuilding) {
  for (const [key, val] of Object.entries(maps)) s.uniforms[key] = { value: val }
  s.uniforms.dusk = evening
  s.vertexShader =
    fields +
    (isBuilding ? 'attribute vec4 _finish;\n' : 'attribute float sport;\n') +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
 wp=(modelMatrix*vec4(position,1.)).xyz;
 surfaceUV=uv;
 finish=${isBuilding ? '_finish' : 'vec4(sport,1.,1.,0.)'};`,
    )
  s.fragmentShader = header + s.fragmentShader
}
// Draped snow uses three different spatial scales. The mid-frequency tracks
// and granular normals are blended independently of the building textures.
const iceShader = `
 vec3 ns=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 wa=abs(ns);
 vec2 p=wp.xz;
 vec3 wind=texture2D(driftMap,p*.069).rgb;
 vec2 nearUV=mat2(.894,.448,-.448,.894)*p*.231;
 vec2 slope=texture2D(snowSlope,nearUV).rg-.58;
 vec3 chips=texture2D(iceMap,p*1.48).rgb;
 float crust=texture2D(snowTex,nearUV).r;
 float fogIce=texture2D(grainTex,p*.086).r;
 float drift=smoothstep(.27,.87,wind.b*.62+fogIce*.38);
 float sparkle=pow(max(0.,chips.b-.43)*1.75,5.);
 vec2 terrainUV=vec2((wp.x+50.)/300.,1.-(wp.z+250.)/340.);
 float groundAO=mix(1.,texture2D(ambientMap,terrainUV).r,1.-smoothstep(.8,3.,wp.y));
 float depthGrain=texture2D(grainTex,p*2.86).r;
 float snowShade=-.152+crust*1.02+chips.b*.36+drift*.31+.088*depthGrain;
 snowShade*=mix(.865,1.,dusk);
 float grit=hash(floor(p*410.));
 snowShade+=.146*(grit-.5)*(1.-smoothstep(.65,3.7,distance(wp,cameraPosition)));
 sparkle+=smoothstep(.991,1.,grit)*.61*(1.-smoothstep(.9,3.8,distance(wp,cameraPosition)));
 snowShade*=.95+.09*smoothstep(.29,.66,texture2D(snowTex,p*.79).r);
 vec3 winter=vec3(.875,.944,.99)*snowShade;
 float coverNoise=wind.b*.48+fogIce*.23+crust*.15+chips.b*.08+depthGrain*.06;
 float frostPatch=smoothstep(.661,.741,coverNoise);
 float shelterH=(texture2D(shelterMap,terrainUV).r*255.-1.)*.125;
 float roof=smoothstep(.46,1.32,shelterH-wp.y);
 vec2 powderSlope=(wind.xy-.5)*.86+slope*1.28+(chips.rg-.5)*1.07;
 vec2 nDelta=powderSlope;
 vec2 planar=p;
 float rug=.63+.26*drift;
 float metal=0.;
 float frost=1.;
`
const buildingShader = `
 float id=floor(finish.x*255.+.5);
 float orig=floor(finish.w*255.+.5);
 vec3 pigment=pow(diffuseColor.rgb,vec3(2.2));
 vec2 vertical=vec2(wa.x>wa.z?wp.z:wp.x,wp.y);
 planar=wa.y>.67?p:vertical;
 float span=id<.5?4.6:id<1.5?3.6:id<2.5?2.1:id<3.5?3.7:id<4.5?1.56:id<5.5?2.95:4.5;
 float kind=id;
 bool lampFace=kind==11.;
 bool dining=wp.x>75.5&&wp.x<134.94&&wp.z< -75.56&&wp.z> -98.31&&wp.y<4.23;
 bool timber=kind==12.;
 bool stairs=kind==16.;
 bool deck=kind==17.;
 bool matteWall=kind==8.||kind==10.;
 if(kind>7.) id=kind==9.?1.:timber?5.:kind==15.?4.:kind==14.||deck?7.:stairs?3.:2.;
 vec2 coords=planar/span;
 if(timber)coords=planar*vec2(.61,.27);
 if(stairs)coords=planar*.52;
 vec3 tone=fetchTile(cladding,vec2(4.,2.),id,coords);
 vec3 nm=fetchTile(reliefMap,vec2(4.,2.),id,coords);
 vec3 base=pigment*max(vec3(.18),pow(tone*1.46,vec3(1.46)));
 float access=.34+.66*pow(finish.z,1.08);
 if(matteWall)base=pigment*(.87+.18*tone);
 if(kind==9.)base=pigment*(.67+.53*tone);
 if(kind==15.)base=pigment*(.65+.48*tone);
 if(kind==13.)base=pigment*(.31+.93*wind.b+.42*chips.b);
 if(deck||stairs||kind==14.)base=pigment*(.64+.46*tone);
 if(timber)base=pigment*vec3(1.16,1.04,.88)*(.50+.76*tone);
 float rep=texture2D(grainTex,planar*.96).r;
 if(orig>0.&&orig!=127.&&orig!=126.){
   float k=orig>128.?orig-129.:orig-1.;
   vec2 q=orig>128.?clamp(surfaceUV,.0001,.9999):coords;
   vec3 school=fetchTile(schoolMap,vec2(8.,9.),k,q);
   if(orig>128.)base=pow(school,vec3(2.2));
   else base*=mix(vec3(1.),school*1.16,.57);
 }
 // Mortar seams and water stains are tied to the mesh, not the camera.
 if(wa.y<.6&&id<=2.&&kind!=10.&&kind!=13.&&kind!=11.){
  vec2 strips=vec2(vertical.x/2.64,(vertical.y+.04)/1.07);
  vec2 a=abs(fract(strips+.5)-.5);
  vec2 lines=1.-smoothstep(vec2(.0016),.0026+fwidth(strips)*1.12,a);
  float bands=max(lines.x,lines.y);
  float drip=texture2D(grainTex,vertical*vec2(.55,.044)).r;
  base*=1.-(kind==8.?.04:.14)*bands-.046*drip*drip;
 }
 base*=.925+.106*rep;
 if((kind==14.||deck||timber)&&ns.y>.8){
   vec2 grid=timber?planar*vec2(5.6,.78):planar*1.1;
   if(timber)grid.y+=fract(floor(grid.x)*.38);
   vec2 lines=1.-smoothstep(vec2(.0015),vec2(.004)+fwidth(grid),abs(fract(grid+.5)-.5));
   base*=1.-.115*max(lines.x,lines.y);
 }
 frost=smoothstep(.65,.98,ns.y)*smoothstep(.02,.95,finish.y);
 if(id==6.&&ns.y>.75&&wp.y<1.)frost=.35+.64*smoothstep(.56,.72,coverNoise);
 if(ns.y>.7&&wp.y<1.25)frost*=.35+.64*smoothstep(.57,.71,coverNoise);
 if(kind==13.)frost=smoothstep(.32,.86,ns.y)*(.38+.58*frostPatch);
 if(stairs||deck)frost=smoothstep(.71,.99,ns.y)*(.13+.82*frostPatch);
 frost*=1.-roof;
 if(dining)frost=0.;
 if(wa.y>.7&&ns.y>0.&&wp.y>.1&&id==3.)frost*=.78+.22*drift;
 nDelta=mix((nm.rg-.5)*(matteWall?.22:timber?.41:.75),powderSlope,frost);
 rug=mix(clamp(nm.b*.86+.12,.26,.96),rug,frost);
 metal=(id==4.?.56:0.)*(1.-frost);
 if(timber||kind==14.)rug=.38;
 if(roof>.1&&wp.y<22.){
   // Indirect light reflected from the interior, independent of sun visibility.
   float fill=dining?.46:(stairs?.39:.245);
   if(dining&&kind==10.)base*=mix(vec3(.83,.865,.925),vec3(1.),smoothstep(.7,1.55,wp.y));
   if(dining&&kind==4.)rug=.29;
   float skylight=dining?exp(-.37*abs(wp.z+98.)):0.;
   float ribs=pow(.5+.5*cos((wp.x-84.)*2.46),3.);
   totalEmissiveRadiance+=base*roof*(.52+.48*access)*(vec3(1.,.91,.76)*fill*(.94+.09*ribs)+vec3(.52,.74,.85)*skylight*(.61-.42*dusk));
 }
 if(wp.x>59.&&wp.x<135.&&wp.z< -75.&&wp.z> -99.&&wp.y<.76){
   vec2 hallUV=vec2((wp.x-59.)/76.,1.-(wp.z+99.)/24.);
   float shadow=texture2D(hallMap,hallUV).r;
   float atten=mix(shadow,1.,smoothstep(.05,.74,wp.y));
   base*=atten;
   totalEmissiveRadiance*=atten;
   if(wp.y<.08)rug=mix(.75,.48,shadow);
 }
 // Original artwork on the whiteboards and pinboards. The first image
 // occupies two atlas cells. Mirrors are corrected for the facing wall.
 if(kind>=21.&&kind<30.){
   float tile=kind==21.?0.:kind-20.;
   vec2 q=clamp(vec2(1.-surfaceUV.x,surfaceUV.y),.004,.996);
   if(kind==21.)q.x*=2.;
   vec2 aUV=(vec2(mod(tile,4.),1.-floor(tile/4.))+q)/vec2(4.,2.);
   base=pow(texture2D(artMap,aUV).rgb,vec3(2.2));
   totalEmissiveRadiance=base*.17;
   rug=.78;
 }
 // Interior light and finish by storey. Evaluate the window spill in room
 // coordinates so it stays attached to the stepped classroom elevations.
 if(roof>.08&&wp.y<23.){
   float story=wp.y<5.64?0.:floor((wp.y-5.64)/4.3)+1.;
   float sill=story==0.?0.:1.5+story*4.30;
   float elev=wp.y-sill;
   bool wing=wp.x> -9.&&wp.x<73.&&wp.z< -145.&&wp.z> -232.;
   bool roomBay=wing&&wp.x>.54&&wp.x<50.9&&
    ((story==1.&&((wp.z> -168.17&&wp.z< -154.82)||(wp.z> -222.95&&wp.z< -209.53)))||
     (story==2.&&wp.z> -162.93&&wp.z< -149.46));
   if(deck&&ns.y<-.8){
     base=vec3(.78,.752,.709)*(.82+.21*tone);nDelta*=.14;rug=.85;
   }
   if(stairs){
     float grey=.85+.28*tone.r+.114*(rep-.5);
     base=mix(vec3(.32,.288,.263),vec3(.565,.525,.456),smoothstep(.0,.65,ns.y))*grey;
     if(ns.y<-.6)base=vec3(.573,.538,.488);
     rug=.57;nDelta*=.34;
     totalEmissiveRadiance=base*vec3(.265,.249,.222);
   }
   // Wall-washing luminaires at the stair landings. Recessed oak fins
   // have a narrower highlight than the matte stairwell paint.
   if((wp.x>58.&&wp.x<69.)||(wp.x< -2.&&wp.x> -9.)){
     float wash=0.;
     for(int i=0;i<3;i++){
       float lift=float(i)*4.3;
       vec3 d;
       if(wp.x<0.)d=wp-vec3(-5.53,i==0?5.36:6.26+lift,-165.35);
       else if(wp.z< -190.)d=(wp-vec3(67.75,10.25+lift,-200.76)).zyx;
       else if(wp.z< -150.){
         bool left=wp.x<63.48;
         float h=i==0?(left?1.925:3.86):lift+(left?3.25:4.45);
         d=wp-vec3(left?60.916:66.06,h+2.54,-164.82);
       }else d=(wp-vec3(59.21,i==0?5.15:6.26+lift,-95.29)).zyx;
       d.x=max(0.,abs(d.x)-1.1);
       wash+=exp(-length(d*vec3(1.68,1.06,1.92)))*smoothstep(-.15,.09,-d.y);
     }
     totalEmissiveRadiance+=base*(vec3(1.,.716,.41)*wash*(1.22+.56*dusk));
     if(matteWall)base*=.88+.1*smoothstep(.0,1.45,elev);
   }
   if(wing&&story<=2.){
     vec2 buv=vec2((wp.x+10.)/85.,1.-(wp.z+233.)/88.);
     vec3 localAO=texture2D(bounceMap,buv).rgb;
     float occ=story<.5?localAO.b:story<1.5?localAO.r:localAO.g;
     float damp=mix(occ,1.,smoothstep(.03,.78,max(0.,elev)));
     if(wa.y<.68)damp=mix(damp,1.,.46);
     if(roomBay){
       float row=wp.z< -190.?-213.98:story==1.?-159.38:-153.98;
       float z=wp.z-row-wp.x*.00190;
       float x=mod(wp.x-.48,8.4)-4.2;
       float skyLight=exp(-.39*abs(z+8.6));
       float glassLight=exp(-.59*abs(z));
       float wash=(.23+.77*pow(.5+.5*cos(x*2.244),1.65))*
         (.41+.59*pow(.5+.5*cos((z-1.12)*1.61),1.6));
       float sideLit=(.32*skyLight+.07*glassLight)*(1.-.8*dusk);
       if(deck&&ns.y>.71&&elev<.15){
         float terrazzo=texture2D(grainTex,wp.xz*3.22).r;
         base=vec3(.705,.655,.566)*(.79+.232*tone+.092*terrazzo);
         vec2 cut=abs(fract(p*.833+.5)-.5);
         vec2 strips=1.-smoothstep(vec2(.0006),vec2(.0023)+fwidth(p),cut);
         base*=1.-.125*max(strips.x,strips.y);
         rug=.36;nDelta*=.087;
         // Soft, view-dependent footprints of ceiling strips in the satin floor.
         vec3 ray=reflect(normalize(wp-cameraPosition),ns);
         vec2 reflected=p+ray.xz*(3.08/max(.035,ray.y));
         float fz=reflected.y-row;
         vec2 d=fz>0.?vec2(abs(mod(reflected.x-.48+1.40,2.8)-1.4),abs(mod(fz-.1,2.08)-1.04)):
           vec2(abs(mod(reflected.x-4.68+1.26,2.52)-1.26),abs(mod(fz,4.2)-2.1));
         float shine=exp(-d.x*d.x*6.4)*exp(-pow(max(0.,d.y-.72),2.)*2.3);
         float falloff=1.-smoothstep(9.,23.,length(reflected-p));
         float win=exp(-abs(fz+8.6)*.56)*smoothstep(.035,.32,ray.y);
         totalEmissiveRadiance+=vec3(.096,.086,.075)*shine*falloff+vec3(.12,.168,.226)*win*(1.-dusk*.86);
       }
       if(timber){
         base=pigment*(.656+.67*tone)*vec3(.944,.974,1.04);
         nDelta*=.27;
         if(wa.y<.62&&elev>3.)base*=.57;
       }
       if(kind==19.){rug=.89;nDelta*=.42;}
       if(kind==15.){metal=.31;rug=.48;nDelta*=.07;}
       if(matteWall||kind>=21.)nDelta*=.27;
       vec3 light=vec3(.097,.087,.078)+vec3(.128,.123,.109)*wash+vec3(.61,.83,1.08)*sideLit;
       light+=vec3(.054,.037,.014)*dusk;
       totalEmissiveRadiance+=base*light*(.4+.6*smoothstep(-.35,.5,ns.y+.47));
       float corner=smoothstep(2.46,3.32,elev);
       if(wa.y<.5)base*=1.-.16*corner;
     }
     base*=damp;
     totalEmissiveRadiance*=damp;
   }
 }
 if(orig==126.){
   frost=0.;
   float indoor=roof*step(wp.y,13.);
   if(timber){
     base=pigment*vec3(1.06,1.,.95)*(.45+.81*tone);
     nDelta*=.19;rug=.43;
   }
   if(kind==33.){
     base=pigment*(.78+.28*rep+.14*chips.b);
     nDelta=(chips.rg-.5)*.075;rug=.64;
   }
   if(kind==34.){
     // View-dependent refraction over the tiled floor and six 2.5 m lanes.
     vec3 eye=normalize(cameraPosition-wp);
     vec2 ripple=texture2D(iceMap,p*vec2(.25,.54)).rg-.5;
     vec3 ray=refract(-eye,normalize(vec3(ripple.x*.13,1.,ripple.y*.09)),.75);
     vec2 xy=p-vec2(143.608,-17.403)+ray.xz*2.20/max(.05,-ray.y);
     xy.y-=xy.x*.00194;
     vec2 pool=abs(xy);
     float lane=abs(mod(xy.y,2.5)-1.25);
     float lines=max(min(.099-lane,10.51-pool.x),min(.52-lane,.10-abs(pool.x-10.41)));
     float rim=max(pool.x-12.5,pool.y-8.);
     float band=smoothstep(-.034,.034,lines)*(1.-smoothstep(7.5,7.65,pool.y));
     vec2 grid=xy*5.;
     vec2 gap=smoothstep(vec2(.0),vec2(.026)+fwidth(grid),abs(fract(grid+.5)-.5));
     vec3 water=mix(vec3(.085,.51,.59),vec3(.005,.09,.15),band);
     water*=.76+.22*min(gap.x,gap.y)+.12*ripple.x+.18*chips.b;
     water=mix(water,vec3(.045,.29,.39),smoothstep(-.08,.04,rim));
     float fresnel=.07+.78*pow(1.-clamp(eye.y,.0,1.),4.);
     vec2 reflection=p+(ripple*.26-eye.xz)*7.7/max(.11,eye.y);
     vec2 slots=abs(mod(reflection,vec2(5.,3.8))-vec2(2.5,1.9));
     float glint=exp(-1.6*slots.x*slots.x-11.*slots.y*slots.y);
     base=mix(water,vec3(.62,.77,.85)+glint*.56,fresnel);
     nDelta=ripple*.23;
     rug=.19;
   }
   if(kind==35.){
     float x=abs(p.x-143.608);
     float rib=cos(x*64.);
     base=mix(vec3(.86,.84,.73),vec3(.61,.07,.035),step(7.5,x))*(.85+.15*rib);
     rug=.38;nDelta*=.13;
   }
   if(kind==36.||kind==31.){
     base=pigment*(.74+.37*rep+.18*chips.r);
     nDelta=(chips.rg-.5)*.19;
     rug=.84;
   }
   if(kind==13.)frost=.78*smoothstep(.42,.88,ns.y)*(.36+.62*frostPatch)*(1.-roof);
   if(kind==15.){metal=.34;rug=.51;nDelta*=.12;}
   totalEmissiveRadiance=base*vec3(.26,.232,.19)*access*indoor;
   if(wp.x>79.&&wp.x<126.&&wp.z< -10.&&wp.z> -74.&&wp.y<.12){
      vec2 line=vec2(wp.x/.136,wp.z/1.55);
      line.y+=fract(floor(line.x)*.633);
      vec2 seams=1.-smoothstep(vec2(.001),.006+fwidth(line),abs(fract(line+.5)-.5));
      if(timber)base*=.94+.1*hash(floor(line))-.17*max(seams.x,seams.y);
      vec3 ray=reflect(normalize(wp-cameraPosition),ns);
      vec2 light=p+ray.xz*8.35/max(.04,ray.y);
      vec2 l=abs(mod(light-vec2(84.,-67.),vec2(6.,5.6))-vec2(3.,2.8));
      float spec=exp(-l.x*l.x*2.-pow(max(0.,l.y-1.),2.)*4.);
      totalEmissiveRadiance+=vec3(.14,.131,.115)*spec*smoothstep(.09,.61,ray.y);
      rug=.32;
   }
 }
 if(wp.y<-.24&&orig==126.&&(wp.x<25.3||wp.x>61.1||wp.z> -100.9||wp.z< -119.7)){
   float floorY=wp.z> -75.5?-5.8:-4.3;
   float h=wp.y-floorY;
   if(kind==37.||(timber&&wp.y<-.31)){
     vec2 joints=abs(mod(wp.xz-vec2(6.8,4.3),4.2)-2.1);
     base=vec3(.325,.367,.38)*(.65+.24*tone.r+.21*wind.r+.11*rep);
     if(ns.y<-.9)base=mix(base,vec3(.45,.449,.42),.58);
     base*=.74+.26*smoothstep(.0,.01+fwidth(joints.x),min(joints.x,joints.y));
     nDelta=(chips.rg-.5)*.075;rug=.47;
   }
   if(kind==38.){
     float line=1.-smoothstep(.045,.058,abs(h-1.1));
     base=mix(pigment,vec3(.145,.335,.376),line);
     base*=mix(.42,.95,smoothstep(.0,.54,h))*(.91+.13*rep);
     nDelta*=.13;
   }
   if(kind==39.){base=pigment;nDelta*=.14;}
   vec2 dst=abs(mod(wp.xz-vec2(6.4,2.3),vec2(8.4,5.6))-vec2(4.2,2.8));
   dst.x=max(0.,dst.x-1.1);
   float fill=exp(-dot(dst,dst)*.22);
   base*=.45;
   if(ns.y>.88&&abs(h)<.25){
     vec3 reflected=reflect(normalize(wp-cameraPosition),ns);
     vec2 projection=p+reflected.xz*3.82/max(.068,reflected.y);
     vec2 d=abs(mod(projection-vec2(6.4,2.3),vec2(8.4,5.6))-vec2(4.2,2.8));
     d.x=max(0.,d.x-.63);
     base+=vec3(.078,.084,.081)*exp(-dot(d,d)*1.62)*smoothstep(.08,.54,reflected.y);
   }
   totalEmissiveRadiance=base*(vec3(.29,.39,.43)+vec3(.95,.88,.74)*fill)*access;
 }
 if(wp.x>25.36&&wp.x<61.14&&wp.z> -119.57&&wp.z< -101.01&&wp.y<5.66){
   float side=abs(wp.z+110.32);
   float lit=.62+.17*cos((wp.x-33.42)*2.152)+.16*cos(side*2.544);
   vec2 fixture=abs(mod(vec2(wp.x-33.42,side)+vec2(1.46,1.235),vec2(2.92,2.47))-vec2(1.46,1.235));
   float fall=exp(-dot(fixture,fixture)*2.1);
   if(wp.y>5.1&&ns.y<-.6) {
      base*=.57;
      totalEmissiveRadiance+=vec3(.27,.14,.071)*fall;
   }
   if(orig==126.&&kind==31.&&wp.y<1.){
     vec2 velour=vertical*vec2(1.6667,1.87);
     float trim=abs(fract(velour.x+.98)-.5);
     base*=.66+.31*smoothstep(.018,.16,trim)+.07*rep;
     nDelta*=.42;
   }
   if(wp.y<-.22&&kind==10.){
     vec2 plank=vec2(vertical.x*5.,wp.y*.6);
     float seam=abs(fract(plank.x)-.5);
     base=vec3(.44,.25,.14)*(.68+.52*fetchTile(cladding,vec2(4.,2.),5.,plank*vec2(.082,.24)));
     base*=.77+.23*smoothstep(.0,.026+fwidth(plank.x),seam);
   }
   if(wp.y< -3.5 && timber && ns.y>.8){
     vec2 board=wp.zx*vec2(6.,.62);
     board.y+=floor(board.x)*.41;
     base=vec3(.49,.252,.092)*(.68+.71*tone.r)*(.83+.27*hash(floor(board)));
     float crease=abs(fract(board.y)-.5);
     base*=.85+.15*smoothstep(.0,.003+fwidth(crease),crease);
     float shade=smoothstep(.0,2.6,min(8.2-side,wp.x-25.32));
     base*=.56+.44*shade;
     vec3 ray=reflect(normalize(wp-cameraPosition),ns);
     vec2 mirror=p+ray.xz*9./max(.05,ray.y);
     vec2 delta=abs(mod(mirror-vec2(33.42,-110.32)+vec2(1.46,1.235),vec2(2.92,2.47))-vec2(1.46,1.235));
     float sheen=exp(-2.8*dot(delta,delta));
     totalEmissiveRadiance+=vec3(1.,.73,.48)*(.078*sheen+.04)*shade;
   }
   if(wp.y<-.18 && timber && ns.y>.8){
     float join=abs(fract(wp.z*6.)-.5);
     base*=.78+.22*smoothstep(.0,.014+fwidth(join),join);
     rug=.41;
   }
   if(kind==36.&&side>7.64&&wa.y<.17&&wa.x>.9)
      totalEmissiveRadiance+=vec3(.95,.52,.18)*smoothstep(8.42,8.57,side)*(1.-smoothstep(8.75,8.91,side));
   if(orig<128.){
     base*=vec3(.78,.70,.64);
     totalEmissiveRadiance+=base*vec3(.69,.43,.23)*lit*access;
   }
 }
 if(orig==127.){
   float rel=wp.y<4.8?wp.y-.11:mod(wp.y-4.86,3.36)-.29;
   vec2 across=vec2(wp.x-207.8,wp.z-7.63);
   float arc=atan(across.x,across.y)*60.;
   float radius=length(across);
   vec2 dormUV=(wp.xz-vec2(154.,14.))/vec2(76.,52.);
   vec3 shade=texture2D(hallMap,vec2(dormUV.x,1.-dormUV.y)).rgb;
   float touch=mix(1.,wp.y<4.8?shade.g:shade.b,1.-smoothstep(.06,.65,abs(rel)));
   float soft=clamp(.18+.94*finish.z,0.,1.);
   float edge=1.-smoothstep(.012,.30,abs(rel));
   if(matteWall && wa.y<.12)base*=.97-.16*edge;
   if(timber&&rel<.07&&ns.y>.8){
     vec2 board=vec2(arc/.155,radius/1.33);
     board.y+=floor(board.x)*.41;
     vec2 seam=1.-smoothstep(vec2(0.),vec2(.012,.002)+fwidth(board),abs(fract(board+.5)-.5));
     pigment*=(.92+.12*hash(floor(board))-.14*max(seam.x,seam.y));
   }
   if(timber){
     base=pigment*vec3(1.03,.984,.932)*(.45+.86*tone);
     nDelta*=.24;rug=.45;
   }
   if(kind==31.||kind==32.){
     float stitch=sin(planar.x*420.)*sin(planar.y*490.);
     base=pigment*(.82+.32*rep+.042*stitch);
     if(kind==32.)base=mix(base,vec3(.85,.84,.78),.72*smoothstep(.48,.53,fract(arc*7.)));
     rug=.91;nDelta*=.25;
   }
   if(kind==14.||stairs){
     base=pigment*(.73+.39*tone);
     nDelta*=.19;rug=.41;
   }
   if(kind==15.){metal=.29;nDelta*=.115;rug=.39;}
   if(matteWall)nDelta*=.28;
   float pool=pow(.5+.5*cos(arc*1.59),3.);
   float downlight=(.11+.16*pool)*(.32+.68*smoothstep(-.6,.85,ns.y));
   float window=exp(-abs(radius-40.7)*.48);
   vec3 warm=vec3(1.,.829,.65)*(.20+downlight+.14*dusk);
   vec3 cool=vec3(.59,.795,1.)*(.18+window*.46+.13)*(1.-dusk*.72);
   totalEmissiveRadiance=base*(warm+cool)*soft*touch*roof;
   if(ns.y>.85 && rel<.15 && roof>.2){
      vec3 ray=reflect(normalize(wp-cameraPosition),ns);
      vec2 p2=across+ray.xz*2.78/max(.04,ray.y);
      float streak=exp(-abs(length(p2)-40.7)*.78);
      totalEmissiveRadiance+=vec3(.156,.184,.214)*streak*(1.-.69*dusk)*touch;
   }
   base*=touch*(1.-roof*.19);
   access=.23+.77*finish.z;
 }
 if(lampFace)totalEmissiveRadiance+=vec3(1.95,1.74,1.38);
 if(stairs&&ns.y>.88){
   float lip=smoothstep(.09,.27,max(fwidth(wp.x),fwidth(wp.z)));
   base*=1.-.06*lip;
 }
 // Ground contact baked against the final solids, including the open doors.
 // The two halves of the blue channel hold the basement and second storey.
 if(wp.x> -10.8&&wp.x<164.8&&wp.z> -234.9&&wp.z<.6&&wp.y<12.&&roof>.02){
   vec2 uv=(wp.xz+vec2(11.,235.))/vec2(176.,236.);
   uv.y=1.-uv.y;
   bool below=wp.y< -1.4;
   bool second=wp.y>=5.64;
   float floorY=below?(wp.z< -75.?-4.3:-5.8):second?5.8:0.;
   if(below&&wp.x>25.3&&wp.x<34.&&wp.z> -118.6&&wp.z< -102.1)floorY=-3.7;
   float h=wp.y-floorY;
   float shadow=below||second?texture2D(ambientMap,vec2(uv.x,(uv.y+(below?1.:0.))*.5)).b:texture2D(ambientMap,uv).g;
   float nearFloor=(1.-smoothstep(.06,.77,abs(h)))*roof;
   float strength=dining?.36:second?.68:below?.98:.87;
   float fade=mix(1.,clamp((shadow-.06)*1.14,.22,1.),strength*nearFloor);
   if(h<.12&&h>-.1&&ns.y>.9&&!below&&!dining&&kind!=34.&&wp.x<80.){
      vec2 l=wp.xz+vec2(.2,.28);

      float cell=hash(floor(l/.8));
      float stone=.916+.065*cell+.085*rep;
      if(kind==14.||deck)base*=stone;
   }
   if(matteWall&&wa.y<.06){
     float fall=1.-smoothstep(.0,.83,abs(h));
     fade*=1.-fall*.14;
     if(h>.006&&h<.108&&!below)base*=vec3(.61,.60,.58);
   }
   base*=fade;
   totalEmissiveRadiance*=fade;
 }
 diffuseColor.rgb=mix(base*access,winter*mix(groundAO,access,smoothstep(.15,4.,wp.y)),frost);
`
const fieldShader = `
 float id=floor(finish.x+.5);
 if(id==0. && wp.x<136. && wp.x> -8. && wp.z< -27. && wp.z> -166.){
 ${[hallBounds, ...openings].map(([a, b, c, d]) => `if(wp.x>=${a.toFixed(3)} && wp.x<=${b.toFixed(3)} && wp.z>=${c.toFixed(3)} && wp.z<=${d.toFixed(3)})discard;`).join('\n')}
 }
 float span=id==2.?2.72:id==3.?3.84:1.92;
 vec3 paint=fetchTile(sportsMap,vec2(2.),clamp(id-1.,0.,3.),p/span);
 vec3 groundColor=pow(paint,vec3(2.2));
 if(id==2.)groundColor*=vec3(1.03,1.22,1.11)*(.91+.125*smoothstep(-.15,.15,cos(p.y*.87)));
 if(id==4.)groundColor*=vec3(.74,1.04,1.23);
 if(id==1.)groundColor*=vec3(.82,1.12,1.26);
 if(id==5.)groundColor=vec3(.93,.96,1.);
 float border=1.-smoothstep(.0,1.6,min(abs(abs(p.x)-27.2),abs(abs(p.y)-36.5)));
 float rim=smoothstep(36.7,39.3,length(vec2(p.x,max(abs(p.y)-33.,0.))));
 float edge=(id==2.?border*.046:rim*.063);
 float threshold=id==3.?.615:id==2.?.663:.699;
 float white=smoothstep(threshold,threshold+.064,coverNoise+edge);
 frost=id==0.?1.:mix(.014,.986,white);
 if(id==5.)frost*=.39;
 nDelta=mix((chips.rg-.5)*.49,powderSlope,frost);
 rug=mix(id==4.||id==1.?.47:.8,rug,frost);
 diffuseColor.rgb=mix(groundColor,winter,frost)*groundAO;
`
const lightShader = `
 vec2 court=abs(wp.xz-vec2(26.,-188.));
 float spill=0.;
 if(court.y<16.&&court.x<27.){
   float d=min(abs(court.y-12.55),abs(court.x-25.));
   float t=court.y>9.5?wp.x:wp.z;
   spill=exp(-d*.46)*(.4+.53*pow(.5+.5*cos(t*1.45),2.));
 }
 float outdoor=1.-smoothstep(.0,5.,wp.y);
 float glint=clamp(sparkle,0.,1.)*.49;
 totalEmissiveRadiance+=frost*(vec3(.48,.62,.84)*glint+.069*vec3(.35,.48,.78)*drift+
   vec3(.82,.35,.095)*spill*(.18+.82*dusk)*outdoor);
`
export function finishes(maps) {
  function skin(isBuilding, vertices) {
    const m = new T.MeshStandardMaterial({
      vertexColors: vertices,
      color: vertices ? '#fff' : '#e6edf8',
      roughness: 0.79,
      side: T.DoubleSide,
    })
    m.customProgramCacheKey = () => (isBuilding ? 'building-skin' : 'snow-skin')
    m.onBeforeCompile = (s) => {
      base(s, maps, isBuilding)
      s.fragmentShader = s.fragmentShader
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n' +
            iceShader +
            (isBuilding ? buildingShader : fieldShader) +
            lightShader,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rug;')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=metal;')
        .replace(
          '#include <normal_fragment_maps>',
          `
    vec3 tx=wa.y>.67?vec3(1.,0.,0.):(wa.x>wa.z?vec3(0.,0.,1.):vec3(1.,0.,0.));
    vec3 ty=wa.y>.67?vec3(0.,0.,1.):vec3(0.,1.,0.);
    normal=normalize(normal+mat3(viewMatrix)*(tx*nDelta.x+ty*nDelta.y));`,
        )
    }
    return m
  }
  const glass = new T.MeshBasicMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
  })
  glass.onBeforeCompile = (s) => {
    base(s, maps, true)
    s.fragmentShader =
      'uniform sampler2D rooms,probe;\n' +
      s.fragmentShader.replace(
        '#include <color_fragment>',
        `
   vec3 ray=normalize(wp-cameraPosition);
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   vec3 ref=reflect(ray,n);
   vec3 ct;vec3 size;float row;
   if(wp.z< -166.&&wp.z> -213.&&wp.x<60.&&wp.x> -5.){
    ct=vec3(26.,4.,-188.);size=vec3(27.,16.,13.);row=2.;
   }else if(wp.x>69.&&wp.x<126.&&wp.z> -82.&&wp.z< -32.){
    ct=vec3(96.,13.,-57.);size=vec3(24.,16.,19.);row=1.;
   }else{ct=vec3(20.,3.,0.);size=vec3(80.,38.,90.);row=0.;}
   vec3 travel=(ct+sign(ref)*size-wp)/(ref+vec3(.00002));
   float t=min(travel.x,min(travel.y,travel.z));
   if(row>.5&&t>0.)ref=normalize(wp+ref*t-ct);
   vec2 uv=vec2(atan(ref.z,ref.x)*.15915+.5,(asin(clamp(ref.y,-1.,1.))*.3183+.5+row)/3.);
   vec3 refl=texture2D(probe,uv).rgb;
   float facing=abs(dot(ray,n));
   float edge=pow(1.-facing,3.);
   bool xx=abs(n.x)>abs(n.z);
   float u=xx?wp.z:wp.x;
   float level=max(0.,floor((wp.y-1.32)/4.30));
   float h=level<.5?wp.y:(wp.y-level*4.3-1.42);
   vec2 tile=vec2(floor((u+1.)/8.2),level);
   float random=hash(tile+floor(xx?wp.x:wp.z));
   float lamp=smoothstep(.19,.54,random);
   vec3 local=vec3(mod(u+1.,8.2)-4.1,h-1.6,-3.8);
   vec3 d=vec3(xx?ray.z:ray.x,ray.y,max(.01,facing));
   vec3 travel2=(sign(d)*vec3(4.14,2.2,3.85)-local)/(d+vec3(.00001));
   vec3 interior=normalize(local+d*max(.01,min(travel2.x,min(travel2.y,travel2.z))));
   float k=floor(random*3.999);
   vec2 st=vec2(fract(.04+random+.15915*atan(interior.z,interior.x)),.5+.3183*asin(interior.y));
   vec3 room=texture2D(rooms,(clamp(st,.01,.99)+vec2(mod(k,2.),floor(k*.5)))*.5).rgb;
   float intensity=(.14+.91*lamp)*(.34+dusk*.82);
   vec3 inside=vec3(1.15,.73,.46)*room*intensity;
   inside+=lamp*vec3(.12,.058,.014)*smoothstep(.4,3.,h)*(.16+.84*dusk);
   vec2 pane=min(surfaceUV,1.-surfaceUV);
   vec2 q=vec2(u,wp.y);
   float grime=texture2D(grainTex,q*vec2(1.33,.38)).r;
   float frost=texture2D(iceMap,q*.57).b;
   float seal=smoothstep(.002,.016,min(pane.x,pane.y));
   float rim=smoothstep(.82,.996,max(abs(surfaceUV.x*2.-1.),abs(surfaceUV.y*2.-1.)));
   float dust=pow(frost,.86)*smoothstep(.34,.97,rim*(1.6*grime));
   float slat=smoothstep(.39,.87,random)*.55*smoothstep(1.75,2.9,h);
   inside=mix(inside,vec3(.44,.26,.13)*(.66+.31*cos(h*108.)),slat);
   float sky=smoothstep(-.16,.69,ref.y);
   vec3 mirror=mix(refl,vec3(.37,.61,.77),sky*.3)*vec3(.48,.74,.84)*mix(1.,.59,dusk);
   vec3 color=mix(inside,mirror,.47+.41*edge)+vec3(.006,.023,.034);
   if(wp.y<4.8)color*=vec3(.80,1.,.95);
   // Near and indoor glazing looks through the actual model, including
   // upper-level walkways. Remove the distant parallax image gradually.
   bool wing=wp.x> -10.&&wp.x<74.&&wp.z< -144.&&wp.z> -234.&&wp.y<14.25;
   float through=wing||wp.y<5.1?1.:1.-smoothstep(22.,43.,distance(wp,cameraPosition));
   if(through>0.){
     float alpha=.185+.47*edge;
     if(finish.x>.074&&finish.x<.082){
       alpha=.126+.47*edge;
       seal=1.; dust*=.06;
     }
     diffuseColor.a=mix(1.,alpha,through);
     color=mix(color,mirror+vec3(.043,.069,.073),through);
   }
   if(wp.y<5.1){
     diffuseColor.a=.25+.49*edge;
     color=mirror+vec3(.014,.043,.047);
   }
   diffuseColor.rgb=mix(color*mix(.56,1.,seal),vec3(.63,.74,.85),dust*.16);
  `,
      )
  }
  return { design: skin(true, true), glass, mat: skin(false, true), extSnow: skin(false, false) }
}
