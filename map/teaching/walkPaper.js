import {printRoom,line,disc,text,path} from '../grounds/printRoom.js'
import {seed} from '../grounds/gardenCraft.js'
const {PI,sin,cos}=Math
const paper='#f6eed6',rust='#ac462a',slate='#183e49',teal='#1c7775',gold='#e99e41',blue='#2d6588',plum='#693f58'
const field=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)}
function stamp(g,x,y,label='谷'){
 g.save();g.translate(x,y);g.rotate(.034)
 field(g,38,41,rust);text(g,label,19,32,30,paper,700,'center');g.restore()
}
function fibre(g,w,h,n){
 const rnd=seed(889901+n)
 for(let k=0;k<w*h/51;k++){
   g.fillStyle=k%2?'rgba(97,49,6,0.13)':'rgba(255,240,210,.16)'
   g.fillRect(rnd()*w,rnd()*h,1+rnd()*3,1+rnd()*2)
 }
}
function hills(g,w,h,phase=0){
 const rng=seed(164+phase)
 for(let j=0;j<5;j++){
   const a=phase+j*.42
   g.fillStyle=['#c8d1b9','#8fae98','#658d7e','#387168','#205559'][j];g.beginPath()
   for(let x=0;x<=w+3;x+=2){
     const t=x*11/w+a,b=.39+.126*j+.085*sin(t)+.054*cos(t*1.67-.3)+.018*sin(5.52*t)+.013*rng()
     g.lineTo(x,h*b)
   }
   g.lineTo(w,h);g.lineTo(0,h);g.fill()
 }
 for(let j=0;j<w/12;j++){
   const x=w*rng(),y=h*(.8+.2*rng())
   line(g,'#e2daab89',1.3,x,y,x+12+rng()*37,y)
 }
}
function arch(g,x,y,s){
 g.save();g.translate(x,y);g.scale(s,s)
 path(g,'#723c29','M-280 15 C-91 9 -120 -94 0 -94 C120 -94 94 9 280 15 L277 29 Q163 29 88 -16 Q0 -147 -88 -16 Q-133 17 -277 29 Z')
 for(let j=-11;j<=11;j++){
   const u=j*22,h=-102*Math.exp(-u*u/18300),v=-102*Math.exp(-((u+22)**2)/18300)
   line(g,'#432e24',4,u,h,u,h-27)
   if(j<11)line(g,'#4a3022',4,u,h-21,u+22,v-21)
 }
 g.restore()
}
function wave(g,w,h,v){
 field(g,w,h,['#224e58','#993e2c','#154873','#364446'][v%4])
 const tones=['#dbb35b','#f3e8bf','#3e928d','#cc5732','#122d3b']
 for(let j=0;j<27;j++){
   const p=(j+v)%5,base=(j*.041-.11)*h
   const f=t=>base+sin(t*6.38+v)*h*.163+sin(t*2.147+j*.19)*h*.237
   g.beginPath()
   for(let x=-6;x<=w+6;x+=4)g.lineTo(x,f(x/w))
   g.strokeStyle=tones[p]
   g.lineWidth=j%3==0?2:h*.024
   g.stroke()
 }
}
export function walkPaper(){
 const roll=printRoom(2048,2048,.324)
 function art(k,w,h,draw){
   roll.ink(k,w,h,(g,w,h)=>{draw(g,w,h);fibre(g,w,h,k.length)})
 }
 // Row one. Architectural study and a student timeline.
 art('project',1104,518,(g,w,h)=>{
   field(g,w,h,'#154453')
   for(let j=0;j<w;j+=22)line(g,'#6ea3ab50',1,j,0,j,h)
   for(let j=0;j<h;j+=22)line(g,'#6ea3ab50',1,0,j,w,j)
   text(g,'云 谷',62,118,72,paper,800)
   text(g,'C A M P U S    S T U D Y',68,164,22,'#87d2c4',500)
   text(g,'01    平面与立面',1041,88,26,paper,500,'right')
   line(g,'#efb35e',2,66,202,1038,202)
   const project=(x,y,z)=>[564+x*.96-z*.996,300+x*.247+z*.22-y]
   for(const [x,z,b,d,L]of [[-96,-443,141,80,4],[-218,-332,360,53,3],[-233,-279,38,173,4],[97,-281,48,172,4],[-227,-104,377,57,4],[-229,-36,384,52,4],[-220,28,357,61,3],[-127,96,260,79,2],[-104,187,214,66,2],[-127,278,285,61,4]]){
    const H=20*L
    for(const [dx,dz]of [[b,0],[0,d]]){
      const q=x+b-dx,r=z+d-dz
      g.fillStyle=dx?'#285765':'#366772'
      g.beginPath();for(const v of [[q,0,r],[q+dx,0,r+dz],[q+dx,H,r+dz],[q,H,r]])g.lineTo(...project(...v))
      g.fill();g.lineWidth=2;g.strokeStyle='#a4c9c2';g.closePath();g.stroke()
      for(let i=0;i<L;i++)line(g,'#a8d5cd',2,...project(q,i*20+5,r),...project(q+dx,i*20+5,r+dz))
      for(let j=0;j<dx+dz;j+=12){
        const a=project(q+(dx?j:0),0,r+(dz?j:0))
        line(g,'#97b9b8',1,...a,a[0],a[1]-H)
      }
    }
    g.fillStyle='#e8d9ab';g.beginPath()
    for(const [a,b0]of [[x,z],[x+b,z],[x+b,z+d],[x,z+d]])g.lineTo(...project(a,H,b0))
    g.fill()
   }
   text(g,'建 筑 与 河 流',67,457,31,'#efb35e')
   line(g,paper,3,960,460,1036,460,1036,447)
 })
 art('days',938,518,(g,w,h)=>{
   field(g,w,h,'#f5eacf')
   for(let j=0;j<8;j++){
     const x=42+j*119
     g.fillStyle=[rust,teal,gold,slate][j%4]
     g.fillRect(x,-3,96,23)
     for(let k=0;k<7;k++)disc(g,x+k*14,464-j%3*6,4,'#ab8667')
   }
   text(g,'云 谷 一 百 天',53,133,73,slate,800)
   text(g,'100',35,397,314,rust,900,'left',510)
   text(g,'D A Y S',608,390,57,slate,800)
   for(let j=0;j<10;j++)for(let k=0;k<10;k++){
     const x=632+k*21,y=88+j*21
     disc(g,x,y,8,[slate,gold,teal,rust,teal][(j+k*7)%5])
   }
   path(g,teal,'M457 87 L580 50 L542 142 L517 101 L488 122 L499 96 Z')
   line(g,'#f4d782',2,495,101,568,56)
 })
 art('westlake',1160,476,(g,w,h)=>{
   field(g,w,h,paper)
   disc(g,746,161,79,'#de7344');hills(g,w,h,9)
   arch(g,525,337,1.25)
   text(g,'一溪一桥',76,107,54,'#3e4939',600)
   text(g,'宋 韵    /    01',80,151,25,'#426956',500)
   stamp(g,1018,55,'杭')
   for(let i=0;i<11;i++){
     const x=310+i*32,y=124-53*sin(i*.45)+15*sin(i*6.76)
     path(g,slate,'M'+x+' '+y+' q8 -4 14 4 q8 -9 17 -9 q-9 3 -17 13 q-7 -7 -14 -8')
   }
 })
 art('prints',880,476,(g,w,h)=>{
   field(g,w,h,'#134c5c');disc(g,621,165,115,gold)
   g.save();g.translate(0,147);hills(g,w,h*.7,3);g.restore()
   text(g,'木 刻 习 作',54,117,52,paper,600)
   text(g,'L I N O C U T',58,166,24,'#ead6a2')
   for(let j=0;j<4;j++){
     const x=546+j*61,y=297+26*sin(j*1.7)
     line(g,'#192c34',5,x,y,x,y-112)
     for(let k=0;k<8;k++){
       const q=k*6
       path(g,k===7?rust:'#203d43','M'+(x-q)+' '+(y-140+16*k)+' l'+q+' -21 l'+q+' 21z')
     }
   }
 })
 // The smaller leaves are separate works on a shared sheet.
 for(let j=0;j<8;j++){
   art('leaf'+j,252,348,(g,w,h)=>{
     const tint=[teal,rust,slate,plum,blue,'#e5ae59','#f0ceb1','#507461'][j]
     field(g,w,h,paper)
     g.save();g.translate(12,12);field(g,228,264,tint)
     g.beginPath();g.rect(0,0,228,264);g.clip()
     if(j<3){
       disc(g,158-41*j,65,41,'#ffde86')
       for(let i=0;i<44;i++){
         const a=i*2.399,b=119+cos(a)*Math.sqrt(i)*16,x=135+sin(a)*Math.sqrt(i)*18
         g.save();g.translate(b,x);g.rotate(a+.35)
         path(g,[paper,'#e3b145','#a6c79f','#16423e','#cc5938'][i%5],'M-2 4 Q-24 -11 3 -29 Q23 -5 -2 4')
         line(g,tint,1,0,0,2,-26);g.restore()
       }
     }else if(j<=5){
       for(let k=0;k<18;k++){
         g.save();g.translate(114,125);g.rotate(k*PI/9)
         line(g,paper,1.4,0,0,0,-118)
         path(g,[gold,'#72a9ab',paper,rust,slate][(j+k)%5],'M0 -18 Q-29 -43 0 -116 Q17 -44 0 -18')
         line(g,tint,1.6,0,-26,0,-96)
         g.restore()
       }
       disc(g,114,125,23,rust);disc(g,114,125,13,paper)
     }else{
       disc(g,61,69,44,rust);hills(g,228,265,j)
     }
     g.restore()
     const names=['叶脉','枝上','一棵树','环形','花开','星图','溪山','晚归']
     text(g,names[j],19,315,22,slate,700);text(g,'0'+(j+1),222,319,29,teal,700,'right')
   })
 }
 for(let j=0;j<4;j++)art('weave'+j,508,311,(g,w,h)=>wave(g,w,h,j))
 for(let j=0;j<4;j++){
   art('note'+j,274,313,(g,w,h)=>{
     field(g,w,h,['#ffecab','#efece4','#d8eee7','#ffd6b9'][j])
     text(g,['我的一天','画下校园','这一周','第一次'][j],23,53,29,slate,700)
     line(g,'#bf7155',2,20,70,230,70)
     const rnd=seed(412+j)
     for(let i=0;i<8;i++){
       const x=25,y=97+i*27
       const n=i===7?11:29
       for(let k=0;k<n;k++){
        if(rnd()>.22)line(g,slate,1.5,x+k*7,y-3,x+k*7+4,y-5+rnd()*9,x+k*7+7,y-5)
       }
     }
   })
 }
 art('shelfmark',920,176,(g,w,h)=>{
   field(g,w,h,slate)
   for(const [i,c] of [rust,paper,teal,gold].entries())line(g,c,14,32+i*23,125,62+i*23,52)
   text(g,'交换书架',198,113,64,paper,700)
   text(g,'BOOK  EXCHANGE',540,109,35,'#e4d4b2',600)
 })
 return roll
}
