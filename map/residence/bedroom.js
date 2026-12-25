import {roomLamps,footDirection} from './readingPlan.js'
import {covers} from './places.js'

// Only the decorative throw moves. The full mattress, pillow and storage
// carcass are still the ones in linen.bin and rooms.bin.
export function throwsAndLights({origin,part,unit,round,tube,lit,satin,cover}){
  for(const [i,[x,y,z,w,d,r]]of covers.entries()){
    origin(x,y,z,r)
    const c=footDirection[i]*w*.217
    const colour=['#c4bfc3','#d2c9b9','#b9c0c7','#c1c4c9'][i%4]
    const breadth=Math.min(d-.133,.674)
    for(let j=0;j<3;j++){
      const a=(j-1)*.008
      part(round,j===0?'#7f8590':colour,c+a,.011+.022*j,0,.386-j*.005,.025,breadth,.014-.006*j,0,0,cover)
      for(const s of [-1,1])part(unit,'#cccac5',c+a,.014+.022*j,s*(breadth*.5-.002),.354,.003,.008,.014-.006*j)
    }
    const fold=c-.121*footDirection[i]
    part(round,'#acb1b6',fold,.071,-.008,.116,.016,breadth-.018,.009,0,0,cover)
    part(unit,'#ccd0cc',fold,.08,-.008,.004,.002,breadth-.045,.009)
  }
  for(const [k,x,z,y,r]of roomLamps){
    origin(x,y,z,r)
    if(k==='study'){
      part(unit,'#a29682',0,-.019,0,1.219,.04,.124,0,0,0,satin)
      part(unit,'#fcfaf6',0,-.036,0,1.191,.026,.115)
      part(unit,'#fff6de',0,-.052,0,1.142,.012,.091,0,0,0,lit)
    }else{
      part(tube,'#d6cfc2',0,-.009,0,.073,.021,.073,0,0,0,satin)
      part(tube,'#776951',0,-.021,0,.062,.011,.062,0,0,0,satin)
      part(tube,'#ffefd3',0,-.029,0,.051,.01,.051,0,0,0,lit)
    }
  }
}

// This occupies the unused 520 by 760 strip alongside the room occlusion
// atlas. It contains a floor-level and high-level lamp pass and textile AO.
export const roomPoolShader=`
 if(wp.y>5.075&&wp.y<24.89&&radius>36.8&&radius<55.7&&wp.x>154.02&&wp.z>14.04&&wp.x<229.97&&wp.z<65.96){
    vec2 addr=vec2(1532.,1050.)+(wp.zx-vec2(14.,154.))*10.;
    vec3 pools=texture2D(artMap,vec2(addr.x/2048.,1.-addr.y/2080.)).rgb;
    float w=mix(pools.r,pools.g,smoothstep(.94,1.86,rel));
    float trim=1.-smoothstep(2.30,2.701,rel);
    float fall=(.726+.274*max(ns.y,0.))*w*trim;
    if(kind==32.&&rel>.226&&rel<.714){
       // Low-contrast diamond stitching on the ecru mattress. Curtain
       // pleats and pillows keep their own surface finish.
       vec2 cloth=vec2(arc,radius);
       vec2 weave=vec2(cloth.x+cloth.y,cloth.x-cloth.y)*10.47;
       vec2 h=abs(fract(weave)-.5);
       vec2 seam=1.-smoothstep(vec2(.007),vec2(.035)+fwidth(weave),h);
       float stitch=max(seam.x,seam.y)*(1.-smoothstep(.16,.58,length(fwidth(weave))));
       float tuft=(.937+.109*rep-.083*stitch)*(1.-.438*pools.b);
       base=vec3(.561,.573,.574)*tuft;
       totalEmissiveRadiance=base*vec3(.361,.332,.286)*soft;
       access=mix(access,.90,.47);
       rug=.938;
    }
    if(timber&&rel<.081&&wa.y>.85){
       base*=vec3(1.116,.928,.731);
       totalEmissiveRadiance*=vec3(1.21,1.04,.846);
    }
    // Six pairs of bedrooms share the curved strip between the outer
    // sill and the interior glazing. Preserve the chairs' ivory shells.
    float daylight=1.-.86*dusk;
    if(radius>40.24&&radius<45.46){
       bool worktop=matteWall&&abs(rel-.691)<.009&&ns.y>.91
          &&distance(diffuseColor.rgb*255.,vec3(231.,234.,230.))<1.6;
       bool baseRail=kind==15.&&rel<.67&&distance(diffuseColor.rgb*255.,vec3(191.,195.,191.))<1.7;
       bool cushion=matteWall&&abs(rel-.414)<.04&&distance(diffuseColor.rgb*255.,vec3(177.,184.,177.))<1.6;
       if(baseRail||cushion){
          base=vec3(.034,.041,.046)*(.84+.29*tone);
          totalEmissiveRadiance=base*.38;
          rug=baseRail?.43:.86;
          metal=baseRail?.34:0.;
       }
       if(worktop){
          // Specular daylight can only originate at this bay's actual
          // curved window. Intersect its cylinder from the desk plane,
          // reject adjacent bays and fade at the sill and blind rail.
          vec3 v=normalize(wp-cameraPosition);
          float mu=dot(v.xz,across),dd=dot(v.xz,v.xz);
          float disc=mu*mu-dd*(dot(across,across)-40.67*40.67);
          float t=(-mu-sqrt(max(0.,disc)))/max(.001,dd);
          vec2 hit=across+v.xz*t;
          float angle=atan(hit.x,hit.y);
          float mid=arc/60.;
          mid=mid<-.963?-1.118:mid<-.662?-.778:mid<-.475?-.561:mid<-.282?-.381:mid<-.003?-.181:.1755;
          float projection=1.-smoothstep(.073,.085,abs(angle-mid));
          float rayHeight=rel-v.y*t;
          float pane=abs(fract(angle*40.67/.841+.252)-.5);
          float frame=smoothstep(.009,.061,pane);
          float sky=projection*frame*smoothstep(1.15,1.28,rayHeight)*(1.-smoothstep(2.08,2.36,rayHeight));
          sky*=step(.06,t)*step(.0001,disc)*step(.006,-v.y);
          float nearDesk=1.-smoothstep(3.67,4.54,length(cameraPosition-wp));
          float eyeHeight=rel+cameraPosition.y-wp.y;
          sky*=nearDesk*smoothstep(.70,.76,eyeHeight)*(1.-smoothstep(2.38,2.68,eyeHeight));
          base=vec3(.43,.412,.388)*(.942+.096*rep);
          totalEmissiveRadiance=base*(.282+.146*daylight)+vec3(.697,.81,.974)*daylight*sky;
          rug=.314;metal=.02;nDelta*=.061;
       }
       if(kind==14.&&wa.y<.15&&rel<1.172&&radius<41.31){
          base=pigment*vec3(.91,.87,.82);
          totalEmissiveRadiance*=.73;
       }
       if(timber&&wa.y<.17&&rel>.082){
          base*=vec3(1.036,.904,.735);
          totalEmissiveRadiance*=vec3(1.08,.933,.801);
       }
    }
    // Falloff along each bed head. Pillows retain their pale linen.
    if(radius>44.41&&radius<49.24&&rel>.51&&wa.y<.21){
       float spot=pow(max(0.,pools.g),1.6)*smoothstep(.48,1.42,rel);
       totalEmissiveRadiance+=base*vec3(.815,.396,.127)*spot;
       if(kind==31.)totalEmissiveRadiance+=base*vec3(.047,.134,.081)*daylight;
    }
    if(wp.x>203.91&&wp.x<210.86&&wp.z>52.62&&wp.z<59.97){
       vec2 local=wp.xz-vec2(208.44,56.978);
       float pendant=exp(-1.3*local.x*local.x-2.5*pow(max(0.,abs(local.y)-.947),2.));
       float cone=exp(-7.9*pow(abs(fract(local.y+.5)-.5),2.));
       float rail=smoothstep(.542,1.19,local.x)*(1.-smoothstep(1.42,1.64,abs(local.y)));
       float ceilingBounce=.26*pendant+.093;
       if(rel>2.4&&ns.y<-.8){
          base*=vec3(.813,.781,.739);
          totalEmissiveRadiance+=vec3(1.,.822,.654)*ceilingBounce;
       }else if(matteWall||timber){
          totalEmissiveRadiance+=base*vec3(.61,.386,.178)*rail*(.336+.664*cone);
       }
       if(timber&&wa.y>.85&&rel<.066){
          vec2 d=max(abs(local-vec2(.024,.0))-vec2(.388,1.31),vec2(0.));
          float contact=.48*exp(-6.52*length(d))+.37*exp(-2.97*length(local+vec2(1.602,-1.063)));
          base*=1.-contact;
          totalEmissiveRadiance*=1.-contact;
       }
    }
    if(matteWall&&wa.y>.78&&rel>2.33){
       totalEmissiveRadiance+=vec3(.196,.17,.137)*(.76+.235*pools.g);
    }
    totalEmissiveRadiance+=base*(vec3(1.,.77,.453)*fall*(.763+.16*dusk)+vec3(.123,.106,.075)*trim)*(.528+.472*access);
 }
`
