import {glassFront} from '../map/grounds/glazing.js'
import {meadow} from '../map/grounds/meadow.js'
import meadowURL from '../map/grounds/meadow.webp'
import {passageLight} from '../map/residence/arcLight.js'
import arcURL from '../map/residence/arcLight.webp'
import {towerLight} from '../map/residence/treadSurface.js'
import {treadFinish} from '../map/teaching/treadFinish.js'
import {forecourtLight} from '../map/residence/forecourtLight.js'
import {arcadeLight} from '../map/grounds/arcadeLight.js'
import {snowBoundary} from '../map/grounds/snowBoundary.js'
import {winterLawn,greenRoof} from '../map/grounds/winterLawn.js'
import {folioLight} from '../map/teaching/folioLight.js'
import {venueFinish} from '../map/teaching/venueFinish.js'
import {corridorLight} from "../map/teaching/corridorLight.js"
import {shopLight} from '../map/teaching/shopLight.js'
import {exhibitionLight} from '../map/teaching/exhibitionLight.js'
import {stairLight} from '../map/teaching/stairLight.js'
import { trackPaint, canopyFinish } from '../map/sports/outdoorLight.js'
import {poolOptics,waterSurface,paintWaves} from '../map/sports/waterSheet.js'
import {roomPoolShader} from '../map/residence/bedroom.js'
import exerciseURL from '../map/sports/training.webp'
import poolURL from '../map/residence/readingPools.webp'
import {interiorUV,receivedLight} from '../map/teaching/bakedRooms.js'
import {specialistLight} from '../map/teaching/movementLight.js'
import {libraryLight,readingFloor} from '../map/teaching/libraryLight.js'
import { venueLight } from '../map/teaching/venueLight.js'
import { sunProject, siteFinish } from '../map/grounds/skylight.js'
import * as T from 'three'
import daylightURL from '../map/teaching/daylight.webp'
import bounceURL from './bounce.webp'
import artURL from './winterArt.jpg'
import hallURL from '../map/residence/lighting.webp'
import trackURL from './track.jpg'
import shelterURL from './shelter.webp'
import schoolURL from './school.webp'
import cladURL from './cladding.jpg'
import reliefURL from './relief.jpg'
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
export const fieldOpening = { value: 0 }
export const waterClock = { value: 0 }
const waves = { value: Array.from({ length: 4 }, () => new T.Vector4(0, 0, -10, 0)) }
let waveIndex = 0
export function waterRing(p, amplitude = 1) {
  waves.value[waveIndex++ % waves.value.length].set(p.x, p.z, waterClock.value, amplitude)
}
export async function textures(loader) {
  const [
    turf,
    daylight,
    bounce,
    art,
    hall,
    pools,
    arcRows,
    exercise,
    track,
    shelter,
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
    sunset,
  ] = await Promise.all(
    [
      meadowURL,
      daylightURL,
      bounceURL,
      artURL,
      hallURL,
      poolURL,
      arcURL,
      exerciseURL,
      trackURL,
      shelterURL,
      schoolURL,
      cladURL,
      reliefURL,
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
  sunset.colorSpace = T.SRGBColorSpace
  sunset.mapping = T.EquirectangularReflectionMapping
  Object.assign(fabric, { wool, woolN, leather, leatherN, coat, coatN, ice })
  // Keep within the 16 fragment samplers on WebGL 2, without reducing
  // either the surface prints or the residence / dining occlusion maps.
  const sheet=document.createElement('canvas')
  sheet.width=2048
  sheet.height=2080
  const ctx=sheet.getContext('2d')
  ctx.drawImage(art.image,0,0)
  if(arcRows.image.width!==2048||arcRows.image.height!==12)throw Error('Arcade light profile mismatch')
  ctx.drawImage(arcRows.image,0,1026)
  arcRows.dispose()
  ctx.drawImage(hall.image,0,1040)
  ctx.drawImage(pools.image,1532,1050)
  pools.dispose()
  paintWaves(ctx)
  ctx.drawImage(exercise.image,1792,1816)
  exercise.dispose()
  const prints=new T.CanvasTexture(sheet)
  prints.anisotropy=6
  art.dispose()
  hall.dispose()
  daylight.anisotropy=4
  turf.anisotropy=4
  return { turf, daylight, bounce, art:prints, track, shelter, school, clad, relief, drifts, ice, sunset }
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
uniform float dusk, waterClock, fieldOpening;
#ifdef TORN_PITCH
uniform sampler2D pitchLines, faultSoil, strands;
#endif
uniform sampler2D meadowMap;
uniform vec4 waves[4];
uniform sampler2D daylightMap,bounceMap,artMap,courtMap;
uniform sampler2D sportsMap,shelterMap,cladding, reliefMap, schoolMap, iceMap, driftMap, grainTex, snowTex, snowSlope, ambientMap;
${sunProject}
${interiorUV}
${poolOptics}
// Pixel coverage of a periodic joint. Keep a constant physical width
// instead of allowing a subpixel line to grow into a dark ribbon.
vec2 jointCoverage(vec2 cell,vec2 footprint,vec2 halfWidth) {
 vec2 uv=abs(fract(cell+.5)-.5);
 vec2 width=max(footprint,vec2(.0001));
 vec2 ramp=max(.5*width,halfWidth);
 vec2 line=(1.-smoothstep(max(vec2(.0),ramp-.5*width),ramp+.5*width,uv))*halfWidth/ramp;
 return mix(line,2.*halfWidth,smoothstep(.19,.72,width));
}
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
  s.uniforms.waterClock = waterClock
  s.uniforms.fieldOpening = fieldOpening
  s.uniforms.waves = waves
  s.vertexShader =
    fields +
    (isBuilding ? 'attribute vec4 _finish;\n' : 'attribute float sport;\n') +
    s.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
 #ifdef USE_INSTANCING
   wp=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
 #else
   wp=(modelMatrix*vec4(position,1.)).xyz;
 #endif
 surfaceUV=uv;
 finish=${isBuilding ? '_finish' : 'vec4(sport,1.,1.,0.)'};`,
    )
  s.fragmentShader = header + s.fragmentShader
}
// Draped snow uses three different spatial scales. The mid-frequency tracks
// and granular normals are blended independently of the building textures.
const commonHeader = `
 vec3 ns=normalize(cross(dFdx(wp),dFdy(wp)));
 vec3 wa=abs(ns);
 vec2 p=wp.xz;
 vec2 terrainUV=vec2((wp.x+50.)/300.,1.-(wp.z+250.)/340.);
 vec4 site=texture2D(shelterMap,terrainUV);
 float shelterH=(site.r*255.-1.)*.125;
 float sunshine=beamAt(wp,ns);
 float atlasEdge=max(max(-49.-p.x,p.x-249.),max(-249.-p.y,p.y-89.));
 float openSky=mix(site.a,1.,smoothstep(-4.,0.,atlasEdge));
 float roof=smoothstep(.46,1.32,shelterH-wp.y);
 vec2 planar=p;
 vec2 nDelta=vec2(0.);
 float rug=.79;
 float metal=0.;
 float frost=0.;
`
const iceShader = commonHeader + `
 vec3 wind=texture2D(driftMap,p*.069).rgb;
 vec2 nearUV=mat2(.894,.448,-.448,.894)*p*.231;
 vec2 slope=texture2D(snowSlope,nearUV).rg-.58;
 vec3 chips=texture2D(iceMap,p*1.48).rgb;
 float crust=texture2D(snowTex,nearUV).r;
 float fogIce=texture2D(grainTex,p*.086).r;
 float drift=smoothstep(.27,.87,wind.b*.62+fogIce*.38);
 float sparkle=pow(max(0.,chips.b-.43)*1.75,5.);
 float groundAO=mix(1.,texture2D(ambientMap,terrainUV).r,1.-smoothstep(.8,3.,wp.y));
 float depthGrain=texture2D(grainTex,p*2.86).r;
 float snowShade=-.152+crust*1.02+chips.b*.36+drift*.31+.088*depthGrain;
 snowShade*=mix(.865,1.,dusk);
 float grit=hash(floor(p*410.));
 snowShade+=.146*(grit-.5)*(1.-smoothstep(.43,1.4,distance(wp,cameraPosition)));
 sparkle+=smoothstep(.991,1.,grit)*.61*(1.-smoothstep(.49,1.55,distance(wp,cameraPosition)));
 snowShade*=.95+.09*smoothstep(.29,.66,texture2D(snowTex,p*.79).r);
 vec3 winter=vec3(.875,.944,.99)*snowShade;
 float coverNoise=wind.b*.48+fogIce*.23+crust*.15+chips.b*.08+depthGrain*.06;
 float frostPatch=smoothstep(.661,.741,coverNoise);
 vec2 powderSlope=(wind.xy-.5)*.86+slope*1.28+(chips.rg-.5)*1.07;
 nDelta=powderSlope;
 rug=.63+.26*drift;
 frost=1.;
`
const buildingWeatherInit = `
 vec3 wind=vec3(.5);
 vec3 chips=vec3(.5);
 float drift=.5;
 float sparkle=0.;
 float groundAO=1.;
 float depthGrain=.5;
 float coverNoise=.5;
 float frostPatch=0.;
 vec2 powderSlope=vec2(0.);
 vec3 winter=vec3(.875,.944,.99);
 float fogIce=.5;
 float crust=.5;
 float grit=.5;
 bool weatherReady=false;
`
const buildingShader = buildingWeatherInit + `
 float id=floor(finish.x*255.+.5);
 float orig=floor(finish.w*255.+.5);
 // Match the patched slab to the original tile projection, down to the grout.
 if(id==10.&&wp.x>65.18&&wp.x<67.36&&wp.z> -89.48&&wp.z< -83.535&&abs(wp.y-.002)<.001&&ns.y>.94)id=17.;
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
 bool isArt=kind>=21.&&kind<30.;
 bool needChips=(ns.y>.28&&roof<.999&&!dining)||kind==13.||kind==42.||kind==33.||kind==36.||kind==31.||kind==37.||orig==126.||orig==127.||(wp.y<1.11&&wp.y>-.12&&length(wp.xz-vec2(109.3,-133.))<16.35)||(wa.y>.91&&wp.y<.10&&wp.y>-.13)||(wp.y>=-.345&&wp.y<=-.144&&ns.y>.925);
 if(needChips){
   wind=texture2D(driftMap,p*.069).rgb;
   chips=texture2D(iceMap,p*1.48).rgb;
   depthGrain=texture2D(grainTex,p*2.86).r;
   if((ns.y>.28&&roof<.999&&!dining)||kind==13.||orig==126.||orig==127.||(wp.y<1.11&&wp.y>-.12&&length(wp.xz-vec2(109.3,-133.))<16.35)||(wp.y>=-.345&&wp.y<=-.144&&ns.y>.925)){
     fogIce=texture2D(grainTex,p*.086).r;
     drift=smoothstep(.27,.87,wind.b*.62+fogIce*.38);
     coverNoise=wind.b*.48+fogIce*.23+.5*.15+chips.b*.08+depthGrain*.06;
     frostPatch=smoothstep(.661,.741,coverNoise);
     if(wp.y<3.) groundAO=mix(1.,texture2D(ambientMap,terrainUV).r,1.-smoothstep(.8,3.,wp.y));
     weatherReady=true;
   }
 }
 if(kind>7.) id=kind==9.?1.:timber?5.:kind==15.?4.:kind==14.||deck?7.:stairs?3.:2.;
 vec2 coords=planar/span;
 if(timber)coords=planar*vec2(.61,.27);
 if(stairs)coords=planar*.52;
 vec3 tone=isArt?vec3(.5):fetchTile(cladding,vec2(4.,2.),id,coords);
 vec3 nm=isArt?vec3(.5,.5,.78):fetchTile(reliefMap,vec2(4.,2.),id,coords);
 vec3 base=pigment*max(vec3(.18),pow(tone*1.46,vec3(1.46)));
 float access=.34+.66*pow(finish.z,1.08);
 if(matteWall)base=pigment*(.94+.085*tone);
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
   vec2 footprint=fwidth(grid);
   if(timber)grid.y+=fract(floor(grid.x)*.38);
   vec2 lines=jointCoverage(grid,footprint,vec2(.0036));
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
 nDelta=(nm.rg-.5)*(matteWall?.22:timber?.41:.75);
 rug=clamp(nm.b*.86+.12,.26,.96);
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
 // This lighting tile belongs only to L1. Never paint its furniture
 // onto the pool or a basement wall at the same plan coordinates.
 float hallMask=0., hallShade=1.;
 if(wp.x>59.&&wp.x<135.&&wp.z< -75.&&wp.z> -99.&&wp.y<.78&&wp.y>-.10){
   vec2 hallUV=vec2((wp.x-59.)/76.,1.-(wp.z+99.)/24.);
   float shadow=texture2D(artMap,clamp(hallUV,.001,.999)*vec2(1520./2048.,.5)).r;
   // Same bounds as tools/foodLight.py. The lower-resolution campus
   // atlas still contains the former counters and sign stands.
   vec2 lobby=min(wp.xz-vec2(73.16,-91.),vec2(76.76,-84.68)-wp.xz);
   vec2 hall=min(wp.xz-vec2(82.5,-98.92),vec2(132.44,-74.32)-wp.xz);
   hallMask=smoothstep(0.,.48,max(min(lobby.x,lobby.y),min(hall.x,hall.y)));
   hallShade=shadow;
   float atten=mix(mix(1.,shadow,.32+.68*wa.y),1.,smoothstep(.02,.19+.55*wa.y,wp.y));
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
   base=pow(texture2D(artMap,vec2(aUV.x,(1056.+1024.*aUV.y)/2080.)).rgb,vec3(2.2));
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
     float damp=mix(occ,1.,smoothstep(.03,.22+.56*wa.y,max(0.,elev)));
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
         vec2 strips=jointCoverage(p*.833,fwidth(p)*.833,vec2(.0022));
         base*=1.-.125*max(strips.x,strips.y);
         rug=.36;nDelta*=.087;
         // Soft, view-dependent footprints of ceiling strips in the satin floor.
         vec3 ray=reflect(normalize(wp-cameraPosition),ns);
         vec2 reflected=p+ray.xz*(3.08/max(.035,ray.y));
         float fz=reflected.y-row;
         vec2 d=fz>0.?vec2(abs(mod(reflected.x-.48+1.40,2.8)-1.4),abs(mod(fz-.1,2.08)-1.04)):
           vec2(abs(mod(reflected.x-4.68+1.26,2.52)-1.26),abs(mod(fz,4.2)-2.1));
         float shine=exp(-d.x*d.x*6.4)*exp(-pow(max(0.,d.y-.72),2.)*2.3);
         float falloff=(1.-smoothstep(2.,5.,length(reflected-p)))*step(.0,z*fz)
         *step(abs(reflected.x-wp.x+x),4.16);
         float win=exp(-abs(fz+8.6)*.56)*smoothstep(.035,.32,ray.y);
         totalEmissiveRadiance+=vec3(.096,.086,.075)*shine*falloff+vec3(.12,.168,.226)*win*falloff*(1.-dusk*.86);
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
   if(kind==42.){
     base=pigment*(.84+.26*rep+.15*chips.b);
     float dust=(.04+.51*smoothstep(.56,.87,ns.y))*smoothstep(.51,.76,coverNoise);
     frost=dust; rug=.88;nDelta*=.12;
   }
   if(kind==43.){base=mix(pigment,vec3(1.,.9,.67),.63);rug=.28;nDelta*=.03;}
   if(kind==33.){
     base=pigment*(.78+.28*rep+.14*chips.b);
     nDelta=(chips.rg-.5)*.075;rug=.64;
   }
   ${waterSurface}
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
 }
 // Only the upper side of the raked slab belongs to the auditorium.
 // Use the same B1 separation for paint, lights, and the reflected floor.
 bool underSeats=wp.x>51.02&&wp.x<61.15&&wp.z> -119.7&&wp.z< -100.85&&
    wp.y<min(-.14,-1.54+.26*(wp.x-51.02)+.20*max(0.,-ns.y));
 if((underSeats||wp.y<-.24)&&!(wp.x>62.&&wp.x<153.&&wp.z> -7.&&wp.z<74.&&wp.y> -1.68)&&!(wp.x>77.&&wp.x<127.&&wp.z> -74.&&wp.z< -9.&&wp.y> -1.15)&&orig==126.&&(underSeats||wp.x<25.3||wp.x>61.1||wp.z> -100.9||wp.z< -119.7)){
   float floorY=wp.z> -78.2||wp.y< -5.1?-5.8:-4.3;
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
   if(kind==40.){base=pigment*(.72+.36*rep);rug=.49;nDelta*=.12;}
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
 if(underSeats && orig==126. && wp.x<56.49 && wp.y> -1.8 && ns.y<.8){
   float form=abs(mod(wp.z+.36,1.2)-.6);
   base=vec3(.188,.207,.214)*(.77+.34*tone.r+.16*rep)*(.73+.27*smoothstep(.001,.01+fwidth(form),form));
   float dx=wp.x-53.737;
   float dz=max(0.,abs(mod(wp.z+119.41,4.58)-2.29)-1.11);
   float strip=exp(-1.64*(dx*dx+dz*dz));
   nDelta=(chips.rg-.5)*.044;
   totalEmissiveRadiance=base*(vec3(.31,.37,.395)+.723*strip)*access;
   rug=.81;
 }
 if(!underSeats&&wp.x>25.36&&wp.x<61.14&&wp.z> -119.57&&wp.z< -101.01&&wp.y<5.66){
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
   vec3 shade=texture2D(artMap,clamp(vec2(dormUV.x,1.-dormUV.y),.001,.999)*vec2(1520./2048.,.5)).rgb;
   float touch=mix(1.,wp.y<4.8?shade.g:shade.b,1.-smoothstep(.06,.65,abs(rel)));
   // The flat walls have separate vertices on either side of each triangle
   // seam. Use the storey and the contact atlas for a continuous light field.
   float visibility=finish.z;
   if(matteWall && wa.y<.12){
     float footing=1.-smoothstep(.0,.31,abs(rel));
     float cornice=smoothstep(2.34,2.83,rel);
     visibility=.76-.15*footing-.065*cornice;
     touch=mix(1.,touch,.38);
   }
   // Window reveals, the blind fabric and the metal sill are individual
   // tessellated strips. Adjacent baked face values can disagree even at
   // identical coordinates. Use a continuous field, preserving the folds.
   if(wa.y<.48 && (kind==14. || kind==31. || kind==32. || kind==15.)){
     float sheen=1.-smoothstep(.035,.46,abs(rel));
     float facing=.5+.5*abs(dot(ns.xz,normalize(across)));
     visibility=.78+.087*facing-.145*sheen-.055*smoothstep(2.49,2.86,rel);
     if(kind==14.)base=pigment*(.84+.24*rep);
   }
   ${towerLight}
   float soft=clamp(.18+.94*visibility,0.,1.);
   float edge=1.-smoothstep(.012,.30,abs(rel));
   if(matteWall && wa.y<.12)base*=.97-.16*edge;
   if(timber&&rel<.07&&ns.y>.8){
     vec2 board=vec2(arc/.155,radius/1.33);
     vec2 footprint=fwidth(board);
     board.y+=floor(board.x)*.41;
     vec2 seam=jointCoverage(board,footprint,vec2(.007,.002));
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
   base*=touch*(1.-roof*.19);
   access=.23+.77*visibility;
   ${forecourtLight}
   ${roomPoolShader}
   ${passageLight}
 }
 // Each tile stores a different occupied storey. Red is contact,
 // green is daylight through openings and blue is the direct lamp footprint.
 // Alpha distinguishes teaching walls, glazed circulation zones and tile.
 if(wp.x> -10.5&&wp.x<162.&&wp.z> -234.5&&wp.z< -2.&&wp.y>=-.05&&wp.y<23.&&
    roof>.03 && !dining && orig!=127. && (orig!=126. || (matteWall&&wp.y>.01))){
   float story=clamp(wp.y<5.64?0.:floor((wp.y-5.64)/4.3)+1.,0.,4.);
   float plane=story==0.?0.:1.5+story*4.3;
   float delta=wp.y-plane;
   vec2 local=(wp.xz+vec2(11.,235.)+.14*ns.xz)/vec2(176.,236.);
   vec2 uv=(vec2(mod(story,3.),floor(story/3.))+local)/vec2(3.,2.);
   vec4 flux=texture2D(daylightMap,vec2(uv.x,1.-uv.y));
   vec3 sampleLight=flux.rgb;
   float glazed=1.-smoothstep(.79,.94,flux.a);
   float wet=1.-smoothstep(.39,.54,flux.a);
   float power=sampleLight.b;
   if(kind==4. && story==1. && wp.x>132.44 && wp.x<133.36 && wp.z< -86.88 && wp.z> -88.57 && delta<1.14){
     base=vec3(.49,.303,.155)*(.74+.36*tone);
     nDelta*=.09;
     metal=.07;
     rug=.44;
   }
   if(orig==126. && wet>.52 && matteWall && wa.y<.3 && delta<2.08) {
     // Laminate partition faces have a soft edge band. The masonry behind
     // them is tiled independently. Use the partition tag, not a broad box.
     float edge=smoothstep(.155,.183,delta)*(1.-smoothstep(1.920,1.952,delta));
     float stripe=texture2D(grainTex,vertical*vec2(.86,.195)).g;
     float grainMix=.915+.076*stripe+.058*rep;
     base=mix(vec3(.31,.257,.192),vec3(.575,.499,.385)*grainMix,edge);
     base*=.742+.258*smoothstep(.09,1.41,delta);
     nDelta*=.09;
     metal=.026;
     rug=.457;
     access=mix(access,.927,.61);
   }else if(matteWall && wa.y<.22 && wet>.01){
     // Keep grout on wall faces. Fixtures and door leaves use their own materials.
     vec2 st=vertical*vec2(2.5,3.3333);
     vec2 seam=abs(fract(st+.5)-.5);
     vec2 tileJoint=1.-smoothstep(vec2(.001),vec2(.004)+fwidth(st)*.82,seam);
     float grout=max(tileJoint.x,tileJoint.y);
     float tileNoise=.945+.052*hash(floor(st))+.037*rep;
     vec3 ceramic=vec3(.766,.738,.677)*tileNoise*(1.-.262*grout);
     ceramic*=.675+.325*smoothstep(.082,.116,delta);
     base=mix(base,ceramic,wet*.86);
     nDelta*=.18;rug=.355;
   }
   // Oak protection on the two existing walls across from the curved sinks.
   // Match the elevation and cut-outs used by the first-hit reflection probes.
   if(matteWall && ns.x<-.96 && delta<2.26 && delta>.086 && (
      (story==0. && abs(wp.x-.757)<.026 && abs(wp.z+224.94)<2.48) ||
      (story==1. && abs(wp.x-.497)<.024 && abs(wp.z+218.93)<2.52))){
     vec2 st=vec2(wp.z,delta);
     vec3 panel=fetchTile(cladding,vec2(4.,2.),5.,st*vec2(.609,.28));
     float seam=1.-smoothstep(.001,.004+fwidth(st.x),abs(fract(st.x/.84+.5)-.5));
     float cap=smoothstep(2.23,2.25,delta);
     base=vec3(.49,.271,.107)*(.59+.654*panel+.066*rep)*(1.-.139*seam-.28*cap);
     nDelta*=.16;
     metal=.04;
     rug=.465;
   }
   if(wet>.42 && (kind==0. || kind==15.) && wa.y<.3 && max(base.g,max(base.b,base.r))<.26){
     vec3 oak=vec3(.377,.247,.147)*(.642+tone*.63+.11*rep);
     base=mix(base,oak,wet*.98);
     metal=.04;
     rug=.49;
   }
   if((deck||kind==14.)&&ns.y>.74&&abs(delta)<.163){
     // Polished aggregate and reflected diffuse strips, confined to the
     // receiving floor. No remote scene or offset wall sample is used.
     vec3 satin=mix(vec3(.562,.503,.443),vec3(.546,.543,.535),wet);
     satin*=.924+.096*rep+.063*texture2D(grainTex,p*3.1).b;
     vec2 tile=p*mix(.833,2.5,wet);
     vec2 cut=jointCoverage(tile,fwidth(tile),vec2(.002));
     satin*=1.-.141*max(cut.x,cut.y);
     base=mix(base,satin,glazed*.61);
     rug=mix(rug,.32,glazed);
     nDelta*=1.-glazed*.84;
     float graze=1.-max(0.,dot(ns,normalize(cameraPosition-wp)));
     totalEmissiveRadiance+=vec3(.076,.069,.059)*graze*glazed*power*power;
   }
   float bottom=(1.-smoothstep(.025,.28+.31*wa.y,abs(delta)))*(.5+.5*wa.y);
   float contact=mix(1.,max(.224,sampleLight.r),bottom*.92);
   float border=1.-smoothstep(.015,.16,abs(delta));
   if(matteWall && wa.y<.18) {
     if(delta>.0&&delta<.10)base*=vec3(.71,.68,.63);
     if(delta>.10)base*=.94+.077*rep;
     contact*=1.-.11*border;
   }
   float indirect=.791+.318*sampleLight.g*(1.-.71*dusk)+.211*sampleLight.b;
   // Classrooms have a measured side-light mask. Do not project it onto a
   // different floor or across the frame of the next window.
   float roomLight=smoothstep(.706,.733,flux.a)*(1.-smoothstep(.80,.844,flux.a));
   float direct=smoothstep(.48,.868,sampleLight.g)*roomLight*(1.-dusk);
   if((deck||kind==14.)&&ns.y>.79&&abs(delta)<.133) {
      totalEmissiveRadiance+=base*vec3(.455,.441,.388)*direct*contact;
      base*=1.+direct*.174;
   }
   vec3 roomTone=mix(vec3(1.),vec3(1.,.967,.909),sampleLight.b*.82);
   vec3 light=roomTone*indirect+vec3(.058,.093,.144)*sampleLight.g*(1.-dusk);
   base*=mix(vec3(1.),light*contact,roof);
   totalEmissiveRadiance*=mix(vec3(1.),light*contact,roof);
   float wallWash=.72+.28*smoothstep(.05,2.41,delta);
   float lampMix=(.043+.291*power+.082*power*power)*wallWash*(1.-.24*max(ns.y,0.));
   if(glazed>.14 && delta>2.83 && ns.y<-.55 && (deck||kind==14.)){
     base=mix(base,vec3(.803,.785,.752)*(.911+.121*rep),glazed);
     access=mix(access,.98,glazed);
     totalEmissiveRadiance=base*.229;
     lampMix*=.29;
   }
   vec3 warmStrip=vec3(1.,.944,.863)*lampMix*(1.+.29*dusk);
   vec3 bounceFill=vec3(.123,.163,.219)*sampleLight.g*(1.-.83*dusk);
   totalEmissiveRadiance+=base*roof*(warmStrip+bounceFill+vec3(.042,.040,.036)*glazed);
   if(matteWall&&wa.y<.19 && glazed>.05) {
     float foot=smoothstep(.0,.12,delta), head=1.-smoothstep(2.69,3.45,delta);
     base*=mix(1.,.84+.16*head*foot,glazed);
   }
   ${libraryLight}
   ${specialistLight}
   ${receivedLight}
   ${corridorLight}
 }
 if(matteWall && wa.y<.45 && roof>.13){
   nDelta*=.08;
   rug=.85;
   access=mix(access,.74+.26*access,.45);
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
   // The gym is recessed. Projecting ground-level occlusion on uprights
   // produced a dark belt one metre above the actual floor.
   bool recessed=wp.x>76.&&wp.x<128.&&wp.z< -9.8&&wp.z> -73.5&&wp.y<4.5&&!below;
   if(recessed)floorY=-1.;
   if(below&&wp.x>25.3&&wp.x<34.&&wp.z> -118.6&&wp.z< -102.1)floorY=-3.7;
   float h=wp.y-floorY;
   float shadow=below||second?texture2D(ambientMap,vec2(uv.x,(uv.y+(below?1.:0.))*.5)).b:texture2D(ambientMap,uv).g;
   shadow=mix(shadow,hallShade,hallMask);
   float planarFloor=smoothstep(.32,.86,wa.y);
   float nearFloor=(1.-smoothstep(.025,.18+.59*planarFloor,abs(h)))*roof*(.37+.63*planarFloor);
   float strength=dining?.36:second?.68:below?.98:.87;
   float fade=mix(1.,clamp((shadow-.06)*1.14,.22,1.),strength*nearFloor);
   if(h<.12&&h>-.1&&ns.y>.9&&!below&&!dining&&kind!=34.&&wp.x<80.){
      vec2 l=wp.xz+vec2(.2,.28);

      float cell=hash(floor(l/.8));
      float stone=.916+.065*cell+.085*rep;
      if(kind==14.||deck)base*=stone;
   }
   if(matteWall&&wa.y<.06){
     float fall=1.-smoothstep(.0,.31,abs(h));
     fade*=1.-fall*.14;
     if(h>.006&&h<.108&&!below)base*=vec3(.61,.60,.58);
   }
   base*=fade;
   totalEmissiveRadiance*=fade;
 }
${siteFinish}
${winterLawn}
${canopyFinish}
${venueLight}
${stairLight}
${treadFinish}
${exhibitionLight}
${shopLight}
${venueFinish}
${folioLight}
${readingFloor}
 ${arcadeLight}
 float shaded=1.-sunshine;
 float facing=1.-smoothstep(.12,.92,ns.y);
 float inset=roof*facing;
 vec3 penumbra=mix(vec3(.68,.753,.87),vec3(.735,.734,.79),dusk);
 float recess=.25*inset+.21*(1.-openSky)*(1.-smoothstep(.35,5.,wp.y));
 vec3 ambientTint=mix(vec3(1.),penumbra,.70*shaded);
 if(lampFace || kind==34. || kind==43.)ambientTint=vec3(1.);
 if(wp.y>-.17){
   base*=ambientTint*(1.-recess*shaded);
   totalEmissiveRadiance*=1.-.12*inset;
 }
 if(frost>.001){
   vec2 nearUV=mat2(.894,.448,-.448,.894)*p*.231;
   vec2 slope=texture2D(snowSlope,nearUV).rg-.58;
   crust=texture2D(snowTex,nearUV).r;
   if(!weatherReady){
     wind=texture2D(driftMap,p*.069).rgb;
     chips=texture2D(iceMap,p*1.48).rgb;
     depthGrain=texture2D(grainTex,p*2.86).r;
     fogIce=texture2D(grainTex,p*.086).r;
     drift=smoothstep(.27,.87,wind.b*.62+fogIce*.38);
     if(wp.y<3.) groundAO=mix(1.,texture2D(ambientMap,terrainUV).r,1.-smoothstep(.8,3.,wp.y));
   }
   float snowShade=-.152+crust*1.02+chips.b*.36+drift*.31+.088*depthGrain;
   snowShade*=mix(.865,1.,dusk);
   float camD=distance(wp,cameraPosition);
   grit=hash(floor(p*410.));
   snowShade+=.146*(grit-.5)*(1.-smoothstep(.65,3.7,camD));
   sparkle=pow(max(0.,chips.b-.43)*1.75,5.)+smoothstep(.991,1.,grit)*.61*(1.-smoothstep(.9,3.8,camD));
   snowShade*=.95+.09*smoothstep(.29,.66,texture2D(snowTex,p*.79).r);
   winter=vec3(.875,.944,.99)*snowShade;
   powderSlope=(wind.xy-.5)*.86+slope*1.28+(chips.rg-.5)*1.07;
   nDelta=mix(nDelta,powderSlope,frost);
   rug=mix(rug,.63+.26*drift,frost);
 }
 diffuseColor.rgb=mix(base*access,winter*mix(groundAO,access,smoothstep(.15,4.,wp.y)),frost);
`
const farBuildingShader = `
 float id=floor(finish.x*255.+.5);
 float orig=floor(finish.w*255.+.5);
 vec3 pigment=pow(diffuseColor.rgb,vec3(2.2));
 vec2 vertical=vec2(wa.x>wa.z?wp.z:wp.x,wp.y);
 planar=wa.y>.67?p:vertical;
 float span=id<.5?4.6:id<1.5?3.6:id<2.5?2.1:id<3.5?3.7:id<4.5?1.56:id<5.5?2.95:4.5;
 float kind=id;
 bool timber=kind==12.;
 bool stairs=kind==16.;
 bool deck=kind==17.;
 bool matteWall=kind==8.||kind==10.;
 if(kind>7.) id=kind==9.?1.:timber?5.:kind==15.?4.:kind==14.||deck?7.:stairs?3.:2.;
 vec2 coords=planar/span;
 if(timber)coords=planar*vec2(.61,.27);
 if(stairs)coords=planar*.52;
 vec3 tone=fetchTile(cladding,vec2(4.,2.),id,coords);
 vec3 base=pigment*max(vec3(.18),pow(tone*1.46,vec3(1.46)));
 float access=.34+.66*pow(finish.z,1.08);
 if(matteWall)base=pigment*(.94+.085*tone);
 if(kind==9.)base=pigment*(.67+.53*tone);
 if(kind==15.)base=pigment*(.65+.48*tone);
 if(deck||stairs||kind==14.)base=pigment*(.64+.46*tone);
 if(timber)base=pigment*vec3(1.16,1.04,.88)*(.50+.76*tone);
 if(orig>0.&&orig!=127.&&orig!=126.){
   float k=orig>128.?orig-129.:orig-1.;
   vec2 q=orig>128.?clamp(surfaceUV,.0001,.9999):coords;
   vec3 school=fetchTile(schoolMap,vec2(8.,9.),k,q);
   if(orig>128.)base=pow(school,vec3(2.2));
   else base*=mix(vec3(1.),school*1.16,.57);
 }
 if(wa.y<.6&&id<=2.&&kind!=10.&&kind!=13.&&kind!=11.){
  vec2 strips=vec2(vertical.x/2.64,(vertical.y+.04)/1.07);
  vec2 a=abs(fract(strips+.5)-.5);
  vec2 lines=1.-smoothstep(vec2(.0016),.0026+fwidth(strips)*1.12,a);
  base*=1.-(kind==8.?.04:.14)*max(lines.x,lines.y);
 }
 float sparkle=0.;
 float drift=.5;
 frost=smoothstep(.65,.98,ns.y)*smoothstep(.02,.95,finish.y)*(1.-roof);
 if(ns.y>.86&&${greenRoof}){
   float sedum=texture2D(grainTex,p*.105).r;
   base=mix(vec3(.066,.103,.025),vec3(.215,.27,.056),sedum);
   frost=.06+.47*smoothstep(.59,.83,sedum);
 }
 rug=matteWall?.86:(timber||kind==14.?.38:.72);
 metal=(id==4.?.56:0.)*(1.-frost);
 float shaded=1.-sunshine;
 float facing=1.-smoothstep(.12,.92,ns.y);
 float inset=roof*facing;
 vec3 penumbra=mix(vec3(.68,.753,.87),vec3(.735,.734,.79),dusk);
 float recess=.25*inset+.21*(1.-openSky)*(1.-smoothstep(.35,5.,wp.y));
 vec3 ambientTint=mix(vec3(1.),penumbra,.70*shaded);
 if(kind==11.||kind==34.||kind==43.)ambientTint=vec3(1.);
 if(kind==11.)totalEmissiveRadiance+=vec3(1.95,1.74,1.38);
 if(wp.y>-.17){
   base*=ambientTint*(1.-recess*shaded);
   totalEmissiveRadiance*=1.-.12*inset;
 }
 vec3 winter=vec3(.875,.944,.99)*(.68*mix(.865,1.,dusk));
 if(frost>.001){
   vec3 wind=texture2D(driftMap,p*.069).rgb;
   drift=smoothstep(.27,.87,wind.b*.85);
   winter=vec3(.875,.944,.99)*(.56+drift*.34)*mix(.865,1.,dusk);
   rug=mix(rug,.63+.26*drift,frost);
 }
 diffuseColor.rgb=mix(base*access,winter*access,frost);
`
const fieldShader = `
 ${snowBoundary}
 vec2 oval=vec2(abs(p.x-5.5),max(abs(p.y)-36.5,0.));
 float kerb=length(oval/vec2(33.413,35.189));
 #ifdef TORN_PITCH
   if(kerb>1.)discard;
   float ripped=finish.x;
   vec2 shifted=(surfaceUV-.5)*vec2(68.,144.);
   vec2 pitch=abs(shifted);
   id=length(vec2(pitch.x,max(0.,pitch.y-36.5))/vec2(23.754,25.786))>1.?4.:
      (pitch.x<23.425&&pitch.y<36.5?2.:1.);
 #else
   if(fieldOpening>1.5){
     if(kerb<=1.)discard;
   }else if(id==9.)id=2.;
   else if(fieldOpening>.5 && all(lessThan(abs(p-vec2(5.5,0.)),vec2(22.358,32.698))))discard;
 #endif
 float span=id==2.?2.72:id==3.?3.84:1.92;
 vec3 paint=fetchTile(sportsMap,vec2(2.),clamp(id-1.,0.,3.),p/span);
 vec3 groundColor=pow(paint,vec3(2.2));
 ${trackPaint}
 if(id==5.)groundColor=vec3(.93,.96,1.);
 if(id==7.)groundColor=vec3(.93,.65,.19);
 if(id==8.)groundColor=vec3(.48,.64,.76);
 vec2 mark=vec2((p.x-5.5)/.8625,p.y);
 float border=1.-smoothstep(.0,1.6,min(abs(abs(mark.x)-27.2),abs(abs(p.y)-36.5)));
 float rim=smoothstep(36.7,39.3,length(vec2(mark.x,max(abs(p.y)-33.,0.))));
 float edge=(id==2.?border*.046:rim*.063);
 float threshold=id==3.?.615:id==2.?.687:id==4.?.734:.699;
 float white=smoothstep(threshold,threshold+.064,coverNoise+edge);
 frost=id==0.?1.:mix(.014,.986,white);
 if(id==5.||id==7.||id==8.)frost*=.39;
 nDelta=mix((chips.rg-.5)*.49,powderSlope,frost);
 rug=mix(id==4.||id==1.?.682:.8,rug,frost);
 if(id==1.||id==4.)nDelta*=.44+.56*frost;
 if (id==6.) {
    // Beyond the baked atlas the last pixel must not shade the entire river.
    groundAO=mix(groundAO,1.,smoothstep(-5.,2.,max(-248.-p.y,p.x-247.)));
    // Frozen river. Opaque ice with fine cracks and windblown snow.
    float veil=smoothstep(.57,.76,coverNoise+.048*wind.b);
    float grain=texture2D(iceMap,p*.39).r;
    float glancing=pow(1.-abs(normalize(cameraPosition-wp).y),3.);
    vec3 deep=mix(vec3(.022,.094,.114),vec3(.082,.22,.241),.42*grain+.58*wind.b);
    groundColor=deep+vec3(.096,.16,.18)*glancing*(.7+.25*drift);
    frost=.04+.76*veil;
    rug=.19+.47*veil;
    nDelta=.028*(chips.rg-.5)+.053*(wind.xy-.5);
 }
 if(id==0. && wp.y<-.16) {
   float shelf=smoothstep(-.80,-.17,wp.y);
   groundColor=vec3(.115,.145,.13)*(.67+.67*depthGrain);
   frost=smoothstep(.12,.93,shelf+wind.r*.33-.14);
 }
 if(id==0. && wp.y>=-.155){
   ${meadow}
   vec2 outskirt=max(vec2(-49.,-248.)-p,p-vec2(247.,87.));
   float beyond=smoothstep(-8.,7.,max(outskirt.x,outskirt.y));
   float patchSnow=smoothstep(.54,.695,coverNoise);
   vec3 turf=vec3(.121,.164,.117)*(.36+wind.b*.9+chips.b*.43);
   groundColor=mix(groundColor,turf,beyond);
   frost=mix(frost,.17+.71*patchSnow,beyond);
   groundAO=mix(groundAO,1.,beyond);
 }
 #ifdef TORN_PITCH
   vec3 paintMask=texture2D(pitchLines,surfaceUV).rgb;
   float fresh=clamp(paintMask.r+paintMask.g,0.,1.);
   float bristle=texture2D(strands,p*.269+wp.y*.128).r;
   float wound=smoothstep(.10,.37,ripped+clamp(.87*bristle+.18*chips.r-.184,-.12,.24)*smoothstep(.02,.14,ripped));
   vec2 face=p*vec2(.186,.281)+vec2(.152,-.25)*wp.y;
   vec3 dirt=texture2D(faultSoil,face).rgb;
   float grain=texture2D(faultSoil,face*4.26).g;
   float ledge=wp.y+.09*sin(p.x*2.8+p.y*1.9)+.026*(chips.r-.5);
   float vein=1.-smoothstep(.03,.12,abs(fract(ledge*3.47+bristle)-.5));
   float aggregate=clamp(.43+grain*1.93+bristle*1.44-.27*vein-.13*smoothstep(.42,.68,chips.r),.15,1.64);
   vec3 gravel=(.042+1.07*dirt)*vec3(.87,.766,.637)*aggregate;
   gravel+=vec3(.083,.089,.099)*aggregate*(1.-smoothstep(.14,.93,ripped));
   float gash=smoothstep(.43,.98,ripped-.21*bristle-.09*grain);
   float occlusion=(1.-.76*gash)*(.59+.41*smoothstep(-.29,.63,wp.y));
   float bounce=.107+.312*smoothstep(.05,.94,wp.y)*(.4+.73*max(0.,ns.x)+.21*grain);
   totalEmissiveRadiance+=wound*gravel*occlusion*bounce;
   groundColor=mix(groundColor,mix(vec3(.93,.96,.99),vec3(.96,.64,.21),paintMask.g),fresh);
   groundColor=mix(groundColor,gravel*occlusion,wound);
   nDelta+=wound*(vec2(bristle-.21,grain-.14)*1.34+(chips.rg-.5)*.58);
   frost*=(1.-wound)*(.98-.63*fresh);
   groundAO*=(1.-gash*.25)*(1.-.95*smoothstep(.045,.98,paintMask.b));
   rug=mix(rug,.98,wound);
 #endif
 diffuseColor.rgb=mix(groundColor,winter,frost)*groundAO;
 diffuseColor.rgb*=mix(vec3(.625,.72,.844),vec3(1.),sunshine)*(.76+.24*openSky);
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
 if(fieldOpening>.5 && fieldOpening<1.5){
    float radial=length(p-vec2(5.5,0.));
    totalEmissiveRadiance+=vec3(.034,.012,.003)*exp(-.79*abs(radial-2.6));
 }
 float glint=clamp(sparkle,0.,1.)*.49;
 totalEmissiveRadiance+=frost*(vec3(.48,.62,.84)*glint+.069*vec3(.35,.48,.78)*drift+
   vec3(.82,.35,.095)*spill*(.18+.82*dusk)*outdoor);
`
export function finishes(maps) {
  function skin(isBuilding, vertices, far = false) {
    const m = new T.MeshStandardMaterial({
      vertexColors: vertices,
      color: vertices ? '#fff' : '#e6edf8',
      roughness: 0.79,
      side: T.DoubleSide,
    })
    m.customProgramCacheKey = () => (far ? 'far-building-skin' : isBuilding ? 'building-skin' : 'snow-skin')
    m.onBeforeCompile = (s) => {
      base(s, maps, isBuilding)
      // Keep the PCF pattern fixed in the light map, even as the camera
      // turns. Fade to the campus shelter atlas before the last shadow texel.
      const shadows = T.ShaderChunk.shadowmap_pars_fragment
        .replace('interleavedGradientNoise( gl_FragCoord.xy ) * PI2', '0.47')
        .replace('return mix( 1.0, shadow, shadowIntensity );', `
          vec2 border = min(shadowCoord.xy, 1.0-shadowCoord.xy);
          return mix(1.,shadow,shadowIntensity*smoothstep(.006,.19,min(border.x,border.y)));`)
      const lights=T.ShaderChunk.lights_fragment_begin.replace(
        'getDirectionalLightInfo( directionalLight, directLight );',
        `getDirectionalLightInfo( directionalLight, directLight );
         #if UNROLLED_LOOP_INDEX == 0
           directLight.color *= .022+.978*sunshine;
         #endif`,
      )
      s.fragmentShader = s.fragmentShader
        .replace('#include <shadowmap_pars_fragment>', shadows)
        .replace('#include <lights_fragment_begin>',lights)
        .replace(
          '#include <color_fragment>',
          '#include <color_fragment>\n' +
            (far ? commonHeader + farBuildingShader : isBuilding ? commonHeader + buildingShader : iceShader + fieldShader) +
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
    vertexColors: true,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    forceSinglePass: true,
  })
  glass.onBeforeCompile = (s) => {
    base(s, maps, true)
    s.fragmentShader = s.fragmentShader.replace(
      '#include <color_fragment>',
      `
   #include <color_fragment>
   // A broken band of frosted film stays on the glass as it slides.
   // Fade at distance to keep the narrow dashes from shimmering.
   if(wp.x<136. && wp.z< -33. && abs(n.z)>.92 && wp.y>5.8 && wp.y<12.){
     float bandY=wp.y-(wp.y<10.?5.8:10.1)-1.115;
     float aa=max(fwidth(wp.y),.001);
     float line=1.-smoothstep(.014,.014+aa,abs(bandY));
     float dash=1.-smoothstep(.30,.39,abs(fract(wp.x*7.)-.5));
     float etch=line*dash*(1.-smoothstep(.009,.04,aa));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.9,.88),etch);
     diffuseColor.a=mix(diffuseColor.a,.73,etch);
   }
  `,
    )
    glassFront(s)
  }
  return { design: skin(true, true), farDesign: skin(true, true, true), glass, mat: skin(false, true), extSnow: skin(false, false) }
}
