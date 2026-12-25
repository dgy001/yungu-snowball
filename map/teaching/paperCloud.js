import * as T from 'three'
import {pageCentres,rafts,railEnds} from './folioPlan.js'

// Printed-paper sculpture, 03:31–03:35. Roll a sheet around a changing
// radius. One shared pair of buffers for front/back and the two tethers.
export function paperCloud(parts,group,glows){
 const {unit,tube,part,origin,lit}=parts
 const p=[],uv=[],shade=[],ix=[],wire=[],ends=[]
 const {PI,cos,sin,abs}=Math
 for(const [i,[x,y,z]]of pageCentres.entries()){
   const w=.348+.102*(.5+.5*sin(i*3.11)),h=w*(1.26+.27*sin(i*1.731))
   const theta=i*2.417,tilt=sin(5.76*i)*.76,roll=.505*sin(1.52*i)
   const rotation=new T.Euler(tilt,theta,roll,'YXZ')
   function point(s,t){
     const a=t*PI*1.55
     const u=w*(s-.5),v=h*(t-.5)
     const d=w*(.134*sin(a+.71*i)+.34*(t-.38)**2+.237*(s-.5)*(t-.42))
     return new T.Vector3(u,v,d).applyEuler(rotation).add(new T.Vector3(x,y,z))
   }
   const n=6,m=12
   for(let j=0;j<=m;j++)for(let k=0;k<=n;k++){
     const s=k/n,t=j/m,a=p.length/3
     const pt=point(s,t)
     p.push(...pt.toArray())
     const g=.697+.23*t+.126*cos(4.86*t+.71*i)+.091*(s-.5)
     shade.push(g*.985,g*.906,g*.802)
     uv.push(s,t)
     if(k&&j)ix.push(a-n-2,a-n-1,a,a-n-2,a,a-1)
   }
   for(const s of [.08,.92]){
     const top=point(s,.987)
     const mooring=rafts.slice(0,2).find(([u,v,w,d])=>abs(u-top.x)<w/2&&abs(v-top.z)<d/2)
     const length=mooring?13.75:14.196
     wire.push(top.x,top.y,top.z,top.x,length,top.z)
     ends.push([top.x,top.y,top.z])
   }
 }
 const geom=new T.BufferGeometry()
 for(const [key,list,d]of [['position',p,3],['uv',uv,2],['color',shade,3]])geom.setAttribute(key,new T.Float32BufferAttribute(list,d))
 geom.setIndex(ix)
 geom.computeVertexNormals()
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84,emissive:0xfff2d6,emissiveIntensity:.357})
 const mesh=new T.Mesh(geom,material)
 mesh.name='Learning centre · suspended pages'
 group.add(mesh)
 const lines=new T.BufferGeometry()
 lines.setAttribute('position',new T.Float32BufferAttribute(wire,3))
 const string=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xfaf1df,transparent:true,opacity:.307,depthWrite:false,depthTest:true}))
 group.add(string)
 origin(0,0,0)
 for(const [x,y,z]of ends)part(unit,'#ada59a',x,y,z,.009,.012,.009)
 for(const [x,z,w,d]of rafts){
   part(unit,'#f1ebe0',x,13.966,z,w,.444,d)
   for(let i=0;i<3;i++)for(let j=0;j<2;j++){
     const u=x+w*(i-1)*.314,v=z+d*(j-.5)*.584
     part(tube,'#867962',u,13.739,v,.06,.014,.06)
     part(tube,'#fff9e2',u,13.727,v,.047,.014,.047,0,0,0,lit)
     glows.push([u,13.714,v,.457])
   }
 }
 // Narrow uprights follow the curve at the northeast corner without
 // displacing the original railing or covering either flight.
 function upright(x,z){
   part(unit,'#423938',x,10.596,z,.025,.985,.025)
   part(unit,'#57463d',x,11.122,z,.017,.089,.017)
 }
 for(const [x,z,u,v]of railEnds){
   const n=Math.ceil(Math.hypot(u-x,v-z)/.134)
   for(let i=0;i<n;i++)upright(x+(u-x)*i/n,z+(v-z)*i/n)
   part(unit,'#413733',(x+u)/2,10.129,(z+v)/2,abs(u-x)+.036,.035,abs(v-z)+.036)
 }
 for(let i=0;i<7;i++)upright(28.111+.515*cos(i*PI/14),-114.029-.515*sin(i*PI/14))
}
