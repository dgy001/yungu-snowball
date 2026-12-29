import * as T from 'three'
import packed from './skyField.bin'
import {selectGrid,volume} from './glassField.js'

export async function loadSkyField(limit){
  const stream=new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))
  const raw=new Uint8Array(await new Response(stream).arrayBuffer())
  const {data,size}=selectGrid(raw,limit)
  const grid=new T.Data3DTexture(data,...size)
  grid.format=T.RedFormat
  grid.minFilter=grid.magFilter=T.LinearFilter
  grid.needsUpdate=true
  return grid
}

const floats=v=>v.map(x=>x.toFixed(4)).join(',')
const span = volume.size.map(n=>n*volume.cell)
const lighting=`
 uniform highp sampler3D campusSkySpace;
 uniform sampler2D clearSky;
 uniform sampler2D eveningSky;
 // A reflected ray starts on the viewer's side of the pane and ends at
 // the first solid silhouette (or the sky). Never sample a room panorama.
 // If the distance budget ends under a roof, leave the sheen unlit.
 float seesSky(vec3 origin,vec3 ray,int maxSteps){
   vec3 start=origin-vec3(${floats(volume.origin)});
   vec3 size=vec3(${floats(span)});
   float t=.37,amount=1.;
   for(int i=0;i<16;i++){
     if(i>=maxSteps)break;
     vec3 uv=(start+ray*t)/size;
     if(any(greaterThanEqual(uv,vec3(1.)))||any(lessThan(uv,vec3(0.))))return amount;
     float gap=textureLod(campusSkySpace,uv,0.).r*31.875;
     amount=min(amount,smoothstep(.092,.423+min(.52,t*.009),gap));
     if(amount<.016)return 0.;
     t+=max(.28,(gap-.16)*.96);
   }
   return amount*smoothstep(.89,1.,(start.y+ray.y*t)/size.y);
 }
 float outsideFace(vec3 p){
   vec2 uv=vec2((p.x+50.)/300.,1.-(p.z+250.)/340.);
   float roof=textureLod(shelterMap,uv,0.).r*31.875-.125;
   return 1.-smoothstep(.3,1.92,roof-p.y);
 }
 vec3 skyColour(vec3 reflected,float blur){
   // Same equirectangular rotation and intensity as the actual background.
   float angle=mix(.26,2.14,dusk);
   vec2 uv=vec2(fract((atan(reflected.z,reflected.x)+angle)*.159154943+.5),
     asin(clamp(reflected.y,-1.,1.))*.318309886+.5);
   return dusk>.5?textureLod(eveningSky,uv,blur).rgb*.94:textureLod(clearSky,uv,blur).rgb;
 }
`

const pane=`
   vec3 ray=normalize(wp-cameraPosition);
   vec3 n=normalize(cross(dFdx(wp),dFdy(wp)));
   if(dot(n,ray)>0.)n=-n;
   vec3 ref=reflect(ray,n);
   // Exposure belongs to this side of the glass. Crossing a colonnade
   // no longer changes an entire building across the courtyard.
   float camDist=distance(cameraPosition,wp);
   float open=camDist>65.
     ? outsideFace(wp+n*1.8)
     : .29*outsideFace(wp+n*.78)+.49*outsideFace(wp+n*2.08)+.22*outsideFace(wp+n*3.63);
   float exposure=smoothstep(.08,.83,open);
   float edge=pow(clamp(1.-abs(dot(ray,n)),0.,1.),3.9);
   vec3 colour=vColor.rgb;
   float upper=1.-smoothstep(.01,.044,length(colour-vec3(158.,164.,171.)/255.));
   float smoke=1.-smoothstep(.32,.61,colour.r);
   float facade=exposure*(.39+.61*smoothstep(3.9,6.3,wp.y));
   float absorb=clamp(.61*upper+.87*smoke+.21,0.,1.);
   vec3 tint=pow(max(colour*vec3(.71,.83,.89),vec3(.01)),vec3(2.2));
   tint*=mix(.58,.236,facade)*mix(1.,.63,dusk);
   float sheen=0.;
   vec3 sky=tint;
   if(exposure>.025 && ref.y>.014){
     float visible=seesSky(wp+n*.148,ref,camDist>65.?8:16)*smoothstep(.014,.18,ref.y);
     float rough=clamp(1.42+.024*camDist,1.42,3.8);
     sky=skyColour(ref,rough)*vec3(.696,.824,.917);
     sheen=exposure*visible*(.343+.297*edge+.119*absorb);
   }
   float opacity=.081+.203*edge+.046*smoke+facade*(.151+.16*absorb+.12*edge);
   diffuseColor.rgb=mix(tint,sky,sheen);
   diffuseColor.a=clamp(opacity*(1.-.24*dusk*facade)+sheen*.09,.06,.76);
   // Smoked viewing window. Preserve the operator's view out onto stage.
   if(wp.x>61.22&&wp.x<61.35&&wp.z> -114.38&&wp.z< -105.77&&wp.y>1.39&&wp.y<4.22){
     diffuseColor.rgb=vec3(.012,.014,.017)+vec3(.009,.006,.004)*edge;
     diffuseColor.a=cameraPosition.x<61.23?.712:.089;
   }
`

export function glassFront(s){
  s.fragmentShader=lightingPosition(s.fragmentShader).replace('#include <color_fragment>',pane)
}
// All world-space varyings and the roof sampler precede the helper functions.
function lightingPosition(shader){
  return shader.replace('void main() {',lighting+'\nvoid main() {')
}
