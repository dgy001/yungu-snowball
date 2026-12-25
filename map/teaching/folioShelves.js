import * as T from 'three'
import {lowWallRuns} from './folioPlan.js'
const spines=['#875349','#437a79','#ecdac2','#244665','#a48155','#f5ecd1','#cba048','#cc674e','#778891','#69878a','#f5d185','#58779c']
function letterpress(){
 const c=document.createElement('canvas')
 c.width=1024;c.height=512
 const p=c.getContext('2d')
 const colors=['#d3d993','#bf6153','#e3b538','#418473','#faf4de']
 p.fillStyle='#f6e9ce';p.fillRect(0,0,1024,512)
 for(let k=0;k<12;k++){
   p.save()
   p.translate((k%6)*174+78,320+Math.floor(k/6)*133)
   p.rotate(-.21-(k%5)*.12)
   for(const s of [-1,1]){
     p.beginPath()
     p.moveTo(0,-21);p.quadraticCurveTo(s*18,-41,s*57,-36);p.lineTo(s*57,31)
     p.quadraticCurveTo(s*17,27,0,41);p.closePath()
     p.fillStyle=colors[(2*k+5+s)%5];p.fill()
   }
   p.restore()
 }
 p.fillStyle='#274540'
 p.font='700 90px "PingFang SC",sans-serif';p.fillText('学习中心',49,126)
 p.font='600 33px sans-serif';p.fillText('LEARNING CENTER',54,194)
 p.font='52px "PingFang SC",sans-serif';p.fillText('云谷学校',747,105)
 p.font='600 22px sans-serif';p.fillText('YUNGU SCHOOL',770,150)
 const tex=new T.CanvasTexture(c)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 return new T.MeshBasicMaterial({map:tex})
}
export function folioShelves(parts,group){
 const {origin,part,unit,tube,lit,round}=parts
 const box=(...args)=>part(unit,...args)
 let seed=192
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223|0)>>>0)/4294967296
 for(const [left,right,z,angle,n] of lowWallRuns){
   origin((left+right)/2,5.8,z,angle)
   const s=angle?1:-1,w=(right-left)/Math.cos(angle),bay=w/n
   box('#b4773b',0,1.518,s*.039,w,3.016,.055)
   box('#87542b',0,.047,s*.177,w,.097,.261)
   for(let i=0;i<=n;i++){
     const x=bay*(i-n/2)
     box('#e8ab5a',x,1.564,s*.216,.042,2.98,.364)
     box('#ffda8a',x,1.566,s*.402,.039,2.956,.011)
   }
   for(let j=0;j<=7;j++){
     const y=.104+.415*j
     box('#e6ac62',0,y,s*.213,w,.033,.368)
     box('#ffcf7a',0,y+.007,s*.401,w,.027,.009)
     if(j===7)break
     for(let i=0;i<n;i++){
       const x=(i+.5-n/2)*bay
       // Setbacks and a deep rear shadow on every shelf remain visible
       // in the lightly stocked sections next to the play area.
       box('#bf8149',x,y+.196,s*.071,bay-.046,.371,.012)
       box('#a36a36',x,y+.368,s*.078,bay-.048,.058,.011)
       if(rand()>(s===1?.694:.449)||j>=5&&rand()<.72)continue
       const side=rand()<.5?1:-1
       let pos=-bay*.5+.033
       const count=3+Math.floor(rand()*10)
       for(let k=0;k<count;k++){
         const color=spines[Math.floor(rand()*spines.length)]
         const w=.023+rand()*.041,d=.169+rand()*.066,h=.193+rand()*.158
         if(pos+w>bay*.5-.038)break
         const u=x+(pos+.5*w)*side,v=.347-.04*rand()
         box(color,u,y+.017+h/2,s*(v-d*.5),w-.002,h,d)
         box('#ebdcbf',u,y+.063,s*(v+.002),w-.005,.031,.004)
         if(k%3!==1)box('#f1e1b9',u,y+h*.801,s*(v+.002),.66*w,.013,.004)
         pos+=w
       }
       if(pos<bay*.5-.299&&j<5){
         const u=x+side*(bay*.5-.166)
         box('#efdcab',u,y+.161,s*.272,.216,.286,.048,0,-s*.118)
         box(spines[(i*3+j)%12],u,y+.162,s*.301,.214,.284,.008,0,-s*.118)
         box('#f8ebd4',u,y+.233,s*.299,.141,.028,.006,0,-s*.118)
         part(tube,'#f5cf5f',u,y+.117,s*.312,.057,.009,.057,0,Math.PI/2)
       }
     }
   }
   box('#e8ab5a',0,3.046,s*.236,w+.048,.085,.477)
   part(unit,'#ffde9d',0,2.985,s*.381,w-.019,.015,.026,0,0,0,lit)
   part(unit,'#ffe5a2',0,.069,s*.338,w-.075,.022,.011,0,0,0,lit)
 }
 // Cork wraps just the bottom of the measured square pier.
 origin(25.598,5.8,-114.933)
 box('#ae7543',0,.859,0,.843,1.713,.837)
 box('#c99758',0,1.721,0,.859,.026,.854)
 for(let i=0;i<11;i++){
   const a=i%3,x=(a-1)*.236+.057*(rand()-.5),h=.347+Math.floor(i/3)*.373+.081*(rand()-.5)
   const color=['#f5e5c3','#fff6eb','#b9c8bb','#efc38b'][i%4]
   box(color,x,h,.425,.178,.243,.008,0,0,.145*(rand()-.5))
   box(spines[i],x,h+.032,.432,.143,.108,.005)
   box('#bb9e86',x,h-.046,.432,.123,.008,.005)
   box('#bb9e86',x,h-.065,.432,.118,.007,.005)
   box('#f0e7cb',.428,h,x,.009,.211,.17)
   box(spines[(i+3)%12],.435,h+.024,x,.006,.101,.145)
 }
 // Wrap the return without extending into the cross passage.
 origin(31.656,5.8,-108.713)
 box('#c08d5a',0,1.568,-.038,3.651,3.114,.091)
 for(let j=0;j<69;j++)box(j%5===2?'#c49059':'#d5a062',(j-34)*.053,1.564,-.096,.049,3.107,.032)
 part(round,'#c88538',.214,1.63,-.118,1.798,.928,.054)
 part(new T.PlaneGeometry(),'#ffffff',.214,1.63,-.148,1.742,.87,1,Math.PI,0,0,letterpress())
 const archR=.948
 origin(33.47,5.8,-107.855)
 for(let i=1;i<29;i++){
   const a=i*Math.PI/56
   part(unit,'#d3a26b',Math.sin(a)*archR,1.547,-Math.cos(a)*archR,.052,3.089,.058,-a)
 }
}
