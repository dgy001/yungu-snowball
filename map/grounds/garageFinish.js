import * as T from 'three'
import {joists,returns,overhead} from './garageShell.js'

// Reuse a single instanced concrete finish. World-space aggregate and
// joints continue across long runs and never repeat at a box boundary.
let cement
function concrete(){
  if(cement)return cement
  cement=new T.MeshStandardMaterial({roughness:.86})
  cement.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 slab;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n slab=(instanceMatrix*vec4(position,1.)).xyz;')
    s.fragmentShader='varying vec3 slab;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 n=abs(normalize(cross(dFdx(slab),dFdy(slab))));
      vec2 uv=n.y>.6?slab.xz:n.x>.6?slab.zy:slab.xy;
      vec2 grid=abs(mod(uv,vec2(2.4,1.2))-vec2(1.2,.6));
      vec2 aa=max(fwidth(uv),vec2(.001));
      vec2 seam=smoothstep(vec2(.003),aa+.004,grid);
      vec2 p=floor(uv*185.);
      float grit=fract(52.982*fract(dot(p,vec2(.06711,.00584))));
      float cloud=sin(uv.x*3.4+.7*sin(uv.y*9.))*cos(uv.y*5.-uv.x);
      float ambient=n.y>.6?.86+.12*abs(cos(slab.x*.63)):mix(.53,1.,smoothstep(0.,.63,slab.y+(slab.z< -92.?4.3:5.8)));
      diffuseColor.rgb*=ambient*(.91+.029*cloud+.13*(grit-.5)*(1.-smoothstep(.002,.023,length(aa))))*
        (.8+.2*min(seam.x,seam.y));
    `)
  }
  return cement
}
export function garageFinish({origin,part,unit,tube,lit,satin},north){
  const mat=concrete()
  origin(0,0,0)
  for(const {x,y,z,w,h,d,beam} of overhead(north)){
    part(unit,beam?'#868e91':'#abb4b7',x,y+h/2,z,w,h,d,0,0,0,mat)
  }
  for(const r of returns){
    if(r.north!==north)continue
    const h=r.top-r.y
    origin(r.x,r.y,r.z,r.q*Math.PI/2)
    part(unit,'#c2c9ca',0,h/2-.025,0,r.w,h+.05,r.d,0,0,0,mat)
    const face=-r.d/2
    part(unit,'#477f86',0,1.1,face,r.w,.097,.012)
    part(unit,'#3f5057',0,.12,face,r.w,.24,.032)
    if(r.w<1)continue
    const count=Math.ceil(r.w/3.8)
    for(let j=1;j<count;j++)
      part(unit,'#647578',r.w*(j/count-.5),h/2,face,.018,h,.014)
    // Drain and bump kerb terminate inside each construction joint.
    part(unit,'#8f9b9b',0,.071,face-.067,r.w,.142,.134)
    part(unit,'#677478',0,.148,face-.105,r.w,.014,.054)
  }
  origin(0,0,0)
  if(north){
    // Slab edges beneath the plaza and the theatre's rear gallery.
    for(const x of [7.9,13.45,18.5,22.65,36.62,49.18]){
      part(unit,'#41545c',x,-.418,-96.69,1.71,.1,.142)
      part(unit,'#fff5df',x,-.48,-96.69,1.63,.036,.103,0,0,0,lit)
    }
    for(const z of [-117.12,-112.54,-107.97,-103.39]){
      part(unit,'#495458',53.737,-1.318,z,.15,.136,2.31)
      part(unit,'#fff7dc',53.737,-1.397,z,.116,.027,2.235,0,0,0,lit)
    }
  } else {
    // Tunnel_LedStrips: three runs, suspended flush to the original
    // six 280 mm beams. Split the strips where the beams cross.
    for(const z of joists)for(const x of [52.8,56,61.7]){
      for(const s of [-1,1]){
        part(unit,'#445762',x,-.608,z+s*1.298,.193,.062,2.189,0,0,0,satin)
        part(unit,'#fff8e9',x,-.65,z+s*1.298,.153,.034,2.158,0,0,0,lit)
      }
    }
    // A pair of services runs below the beams, with bolted hangers.
    for(const x of [58.25,58.55]){
      part(tube,x===58.25?'#a14332':'#566874',x,-1.057,-47.5,.079,47.82,.079,0,Math.PI/2,0,satin)
      for(const z of joists)part(tube,'#3f494c',x,-1.057,z,.094,.101,.094,0,Math.PI/2,0,satin)
    }
    for(const z of joists){
      for(const x of [58.064,58.736])part(unit,'#5b6060',x,-1.014,z,.027,.319,.041)
      part(unit,'#454a4f',58.40,-1.174,z,.758,.047,.061)
    }
  }
}
