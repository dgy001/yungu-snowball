import * as T from 'three'
import {massing} from './relief.js'
import {crowns} from '../grounds/orchard.js'
import {white,navy,ink,yellow} from '../grounds/siteKit.js'
import {oak,edge,caramel,butter,beech,frame} from './studyObjects.js'
import mapImage from './relief.webp'

const board=new T.PlaneGeometry()
const {cos,sin,PI}=Math
function print(){
 const map=new T.TextureLoader().load(mapImage)
 map.anisotropy=4;map.colorSpace=T.SRGBColorSpace
 return new T.MeshStandardMaterial({map,roughness:.913,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.27})
}
// Sloped relief has its own work plane. The playable campus is unchanged.
// The front edge is deliberately low enough for the child's eye height.
export function relief(c){
 const {s,part,box,plank,rod,contact,k,ball,cyl,rng}=c
 const slope=.227,cc=cos(slope),ss=sin(slope),v=.00736
 const W=322*v,D=286*v,centerZ=1.239,centerH=.672
 const local=(x,y,z)=>[x,centerH+y*cc-z*ss,centerZ+y*ss+z*cc]
 contact(3.812,3.669,0,1.247,.017)
 box('#1d404b',0,1.355,.057,3.786,2.693,.121)
 for(const a of [-1,1]){
   plank(edge,a*1.861,1.36,.082,.064,2.736,.192)
   for(let j=0;j<7;j++)plank(j%2?oak:butter,a*(1.79-j*.057),1.322,.161,.039,2.645,.071)
 }
 plank(oak,0,2.695,.152,3.82,.137,.357)
 box('#ffe7bb',0,2.613,.269,2.68,.027,.052,0,0,0,k.lit)
 frame(c,'project',0,1.785,.178,2.857,1.391,beech)
 // Cabinet and skirt. No floating corners on the incline.
 box('#34373b',0,.084,1.194,2.349,.174,2.045)
 for(let i=0;i<14;i++){
   const z=D*(i/14-6.5/14),h=centerH-z*ss-.095
   plank(i%2?caramel:oak,0,h/2+.06,centerZ+z*cc,2.433,h-.113,D*cc/14+.001)
 }
 for(let i=0;i<29;i++)box(oak,(i-14)*.082,.227,2.248,.068,.221,.037)
 box(edge,...local(0,-.072,0),W+.142,.117,D+.128,0,0,slope)
 box(butter,...local(0,-.026,0),W+.113,.048,D+.112,0,0,slope)
 part(board,white,...local(0,.002,0),W,D,1,0,slope-PI/2,0,print())
 for(const a of [-1,1]){
   box('#bd9451',...local((W*.5+.025)*a,.011,0),.042,.034,D+.103,0,0,slope)
   box('#bd9451',...local(0,.011,(D*.5+.025)*a),W+.077,.034,.041,0,0,slope)
 }
 const hue=['','#c2986a','#c18856','#ac7549','#ac825c','#ae784c','#9d6143']
 for(const [i,j,w,d,f] of massing){
   const h=[0,.046,.096,.129,.162,.195,.226][f],a=(j+d*.5-161)*v,b=(143-i-w*.5)*v
   box(hue[f],...local(a,h*.5,b),d*v,h,w*v,0,0,slope)
   box(f<=2?'#e1d3b1':'#f7f0d9',...local(a,h+.006,b),d*v,.012,w*v,0,0,slope)
   if(w*d>219){
     const h0=h/f
     for(let k=1;k<f;k++)box('#ede5ce',...local(a,k*h0,b),d*v+.002,.005,w*v+.002,0,0,slope)
   }
 }
 for(const [x,y,z,w] of crowns){
   if(x< -44||x>235||z< -238||z>73||w<1.55||y>13)continue
   const a=(z+83)*v,b=(96-x)*v,r=Math.min(.024,.0018*w+.009)
   cyl('#866445',...local(a,.023,b),.0028,.041,slope)
   ball(rng()>.31?'#769352':'#b8a449',...local(a,.038,b),r,r*1.13,r)
 }
 for(const a of [-1,1]){
   const q=local(1.251*a,-.067,.838)
   rod('#484848',[q[0],.074,q[2]],q,.017)
 }
}
