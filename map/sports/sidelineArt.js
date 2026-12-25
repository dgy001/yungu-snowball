import * as T from 'three'
import {printRoom,text,path,line,disc} from '../grounds/printRoom.js'
import {seed} from '../grounds/gardenCraft.js'
export const palette=['#d96620','#26303a','#166aa4','#744898']
const paper='#fffae9',night='#133545',mint='#98dfd9',ochre='#f8b340'
const fill=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)}
function swift(g,i){
  g.save()
  const c=[night,'#106c75',night,'#106c75'][i]
  // Cut-paper shapes. Leave the landscape visible through the unprinted area.
  g.translate(127,112)
  g.rotate([-.23,.41,-.45,.21][i])
  if(i&1)g.scale(-1,1)
  const wing='M-95 -80 Q-28 -67 2 -20 L30 -24 Q47 -42 61 -24 L84 -19 L57 -14 Q42 13 8 11 Q-16 49 -89 76 Q-43 38 -38 9 L-108 29 L-69 0 L-114 -19 L-38 -12 Q-51 -48 -95 -80'
  g.strokeStyle=paper;g.lineWidth=6;g.stroke(new Path2D(wing))
  path(g,c,wing)
  path(g,i===2?'#d26936':ochre,'M-24 3 Q17 -11 49 -15 Q36 7 14 5 L-18 16 Z')
  for(let j=0;j<4;j++){
    const u=-26+j*7
    line(g,mint,2.2,-63+j*9,-56+j*6,u,-20)
    line(g,mint,2.2,-53+j*9,51-j*7,u,17)
  }
  disc(g,48,-24,3,paper);g.restore()
}
function jersey(g,i){
  const name=['旸谷','容川','栖云','含谿'][i]
  const c=palette[i]
  path(g,c,'M2 235 L12 65 Q33 62 34 5 L59 2 Q85 34 111 2 L136 5 Q137 62 158 65 L168 235 Q119 246 73 237 L30 242 Z')
  g.beginPath()
  g.strokeStyle=paper;g.lineWidth=4
  g.stroke(new Path2D('M15 70 Q37 68 39 7 M155 70 Q133 68 131 7 M53 4 Q85 46 117 4'))
  for(let k=0;k<15;k++)line(g,'#fbfcff20',1,16+10*k,76,12+10*k,233)
  line(g,paper,3,9,219,43,224,98,221,161,226)
  text(g,name,85,88,26,paper,800,'center')
  text(g,['07','12','21','33'][i],85,172,82,paper,900,'center')
  text(g,'Y U N G U',85,201,14,paper,600,'center')
}
export function sidelineInk(){
 const roll=printRoom(1536,832,.295)
 for(let i=0;i<4;i++){
  roll.ink('team'+i,374,78,(g,w,h)=>{
    fill(g,w,h,palette[i]);line(g,paper,1.9,6,71,w-8,71)
    text(g,['旸谷','容川','栖云','含谿'][i],19,53,41,paper,800)
    text(g,'YUNGU',w-14,51,34,paper,700,'right')
    for(let j=0;j<4;j++)line(g,mint,4,141+12*j,50,157+12*j,26)
  })
 }
 for(let i=0;i<4;i++)roll.ink('jersey'+i,170,248,g=>jersey(g,i))
 for(let i=0;i<3;i++)roll.ink('swift'+i,256,248,g=>swift(g,i))
 roll.ink('swift3',256,248,g=>swift(g,3))
 roll.ink('rack',660,103,(g,w,h)=>{
   fill(g,w,h,'#174656');text(g,'YUNGU',18,77,71,paper,900,'left',244)
   text(g,'BASKETBALL',637,74,47,ochre,800,'right',262)
   for(let j=0;j<3;j++)line(g,ochre,6,286+14*j,70,304+14*j,29)
 })
 for(let i=0;i<2;i++)roll.ink('zero'+i,454,234,(g,w,h)=>{
   fill(g,w,h,'#212c38')
   for(let j=0;j<4;j++){
    const x=15+j*104+(j>1?12:0)
    fillCard(g,x,j<2?palette[i*2]:palette[i*2+1])
   }
   function fillCard(g,x,c){
    g.fillStyle=c;g.fillRect(x,12,99,209)
    text(g,'0',x+49,184,172,paper,800,'center',88)
    line(g,'#160c0580',3,x,118,x+99,118)
    for(let u of [x+17,x+83])disc(g,u,26,5,night)
   }
 })
 roll.ink('usage',512,245,(g,w,h)=>{
   fill(g,w,h,'#174252')
   text(g,'投 篮 练 习',22,76,45,paper,700)
   text(g,'瞄准篮圈按 F',23,155,35,mint,700)
   text(g,'投进触发暴雪连投',23,206,29,paper)
   for(let j=0;j<=12;j++)disc(g,296+14*j,97+2.1*(j-7)**2,4,ochre)
   line(g,paper,5,440,147,495,147,495,74)
   for(let j=0;j<6;j++)line(g,mint,2,440+j*10.5,151,450+j*7,194)
   line(g,ochre,6,440,146,493,146)
 })
 return roll
}
// A single textured sphere replaces several toruses per ball. Ink follows
// spherical coordinates, including the two curved seams and a rubber stipple.
export function leather(){
 const c=document.createElement('canvas');c.width=512;c.height=256
 const g=c.getContext('2d'),img=g.createImageData(512,256),r=seed(24)
 for(let j=0;j<256;j++)for(let i=0;i<512;i++){
   const t=(i+.5)*Math.PI/256,p=(j+.5)*Math.PI/256
   const x=Math.cos(t)*Math.sin(p),y=Math.sin(t)*Math.sin(p),z=Math.cos(p)
   const d=Math.min(Math.abs(y),Math.abs(z),Math.abs(Math.abs(x)-.43-.46*z*z))
   const f=Math.min(1,Math.max(0,(d-.017)*90))
   const col=(.89+.103*r()+.066*((i+j)%2))*(.84+.16*z)
   const k=(j*512+i)*4
   img.data[k]=(41+193*f)*col;img.data[k+1]=(29+75*f)*col;img.data[k+2]=(24+16*f)*col;img.data[k+3]=255
 }
 g.putImageData(img,0,0)
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 return new T.MeshStandardMaterial({map,roughness:.82})
}
