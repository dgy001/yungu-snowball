import * as T from 'three'
import {pod,ringProfile,pads,poufs,stepBack} from './folioPlan.js'
const {cos,sin,abs,PI,pow,exp}=Math
const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x))

// One upholstered surface batch. Keep the roundover, seam and the underside
// of the arch: it can be approached from either end, inside and from above.
export function readingCushions(group,fabric){
 const pos=[],idx=[],uv=[],col=[]
 function add(x,y,z,u,v,tint,k){
   pos.push(x,5.8+y,z)
   uv.push(u,v)
   col.push(tint.r*k,tint.g*k,tint.b*k)
 }
 function grid(w,h,emit){
   const start=pos.length/3
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     emit(i,j)
     const n=start+i+j*(w+1)
     if(i&&j)idx.push(n-w-2,n-w-1,n,n-w-2,n,n-1)
   }
 }
 const green=new T.Color('#a5b236')
 const pebble=['#746454','#554942','#f8f0df'].map(s=>new T.Color(s))
 const sunflower=new T.Color('#f5a40b')
 const curves=[[-1,.5,.98],[-.99,.27,1.12],[-.945,.07,1.04],[-.86,0,.931],
  [-.822,-.011,1.056],[-.807,.008,.724],[-.793,-.019,1.094],[0,-.054,1.01],
  [.793,-.019,1.094],[.807,.008,.724],[.822,-.011,1.056],[.86,0,.931],[.945,.07,1.04],[.99,.27,1.12],[1,.5,1.18],
  [.984,.79,1.08],[.934,.963,.967],[.853,1,.78],[.745,1,.731],[.42,1,.592],[0,1,.52],
  [-.42,1,.592],[-.745,1,.731],[-.853,1,.78],[-.934,.963,.967],[-.984,.79,1.08],[-1,.5,.98]]
 const rings=curves.map(c=>ringProfile(c[1]))
 const n=rings[0].length
 grid(n,curves.length-1,(i,j)=>{
   const [a,t,light]=curves[j],[z,y]=rings[j][i%n],u=a*pod.depth*.5
   const occlusion=.43+.59*smooth((y-.055)/.494)
   const k=light*occlusion*(.963-.108*z+.082*cos(i/n*2*PI))
   add(pod.x+u,y,pod.z+z,u*2.22+j*.037,i/n*13,sunflower,k*.957)
 })
 // The carpet wraps the return and fans out into the main floor. A
 // padded rise under the yellow shell flattens out over both approaches.
 const soft=(x,z)=>.019+.076*exp(-.475*(x-27)**2-.24*(z+112.5)**2)
 grid(78,53,(i,j)=>{
   const t=j/53,s=i/78
   const x=25.307+(8.736-.693*sin(t*PI*1.71+.7)-1.687*exp(-5*t))*s
   const z=-108.932-t*(5.558+.59*sin(PI*s*1.46)-.676*(1-s)**4)
   const edge=Math.min(i,j,78-i,53-j)
   const y=edge?soft(x,z):.006
   let k=.93+sin(x*1.742+z*.391)*.065+.054*cos(z*2.18)+.11*sin(x*.708+z)
   for(const [u,v,w,d]of [...pads,...poufs,[pod.x,pod.z,2.04,2.211]]){
     const r=((x-u)/w)**2+((z-v)/d)**2
     k*=1-.88*exp(-7.11*r*r)
   }
   add(x,y,z,x*1.91,z*1.91,green,k*1.16)
 })
 for(const [i,[x,z,w,d,h,l,color]]of pads.entries()){
   const side=new T.Color('#d49147'),tint=new T.Color(color)
   // The wood riser follows the curve all the way to the joinery.
   const cross=[[.978,0,.51],[1,.081,.781],[1,.711,.93],[.998,.793,.72],[.996,.84,1.04],[.987,.959,.99],[.957,1,.981],[.85,1.01,.987],[.61,1.034,1.025],[.26,1.048,1.047],[0,1.039,1.03]]
   grid(60,cross.length-1,(a,j)=>{
     const [r,t,base]=cross[j],theta=a*PI/30
     const u=cos(theta)*r*w*.5,v=sin(theta)*r*d*.5
     const b=i<2?Math.min(stepBack,z+v):z+v
     let k=base*(.998+.05*sin(theta*3.11)*r)
     if(i<2&&j>5){
       for(const [m,n,W,D] of poufs.slice(5))k*=1-.91*exp(-2.66*(((x+u-m)/W)**2+((b-n)/D)**2))
     }
     add(x+u,l+(h-l)*t,b,(x+u)*2.61,(b+t*.167)*2.61,i<2&&j<4?side:tint,k)
   })
 }
 for(const [i,[x,z,w,d,h,b,type]]of poufs.entries()){
   const a=1.5*i
   grid(38,17,(k,j)=>{
     const t=k*2*PI/38,lat=(j/17-.5)*PI
     const r=pow(Math.max(0,cos(lat)),.716)
     const fold=.021*cos(t*8+a+j*.56)+.018*sin(13*t-lat*5)+.013*cos(5*t+.92)
     const f=(sin(lat)+1)*.5
     const u=(.5+fold)*r*cos(t),v=(.5+fold)*r*sin(t)
     const seat=type===2?f*(1.0-.364*exp(-7*(u*u+v*v))-.824*v+.04*sin(t*7)*r):f*(.939-.053*exp(-7*(u*u+v*v)))
     const shade=(.23+.804*smooth(f*1.84)+fold*1.57)*(j===8?.78:1)
     add(x+u*w,b-.01+Math.max(0,seat-.067)*h,z+v*d,k/38*5,j/17*2.88,pebble[type],shade)
   })
 }
 const g=new T.BufferGeometry()
 for(const [key,arr,size]of [['position',pos,3],['uv',uv,2],['color',col,3]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 g.setIndex(idx);g.computeVertexNormals()
 const m=new T.MeshStandardMaterial({map:fabric.wool,normalMap:fabric.woolN,normalScale:new T.Vector2(.24,.24),roughness:.962,vertexColors:true,side:T.DoubleSide})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   diffuseColor.rgb*=1.21;
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(.57,.499,.387);
 `)}
 const mesh=new T.Mesh(g,m)
 mesh.name='Learning centre · upholstered reading island'
 mesh.receiveShadow=mesh.castShadow=true
 group.add(mesh)
}
