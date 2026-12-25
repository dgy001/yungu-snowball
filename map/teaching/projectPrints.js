import {printRoom,line,disc,text,path} from '../grounds/printRoom.js'
import {seed} from '../grounds/gardenCraft.js'
const {sin,cos,PI}=Math
const ink='#234959',rust='#b65336',leaf='#2b7369',honey='#ecac4d',ivory='#fff6df',blue='#396788'
export const pigments=[leaf,ink,'#96503d',blue,'#476f5e','#635281','#ad6145','#406a72','#4a647e','#b9712c','#396452','#4c6a89']
const topics=['一座拱桥','星轨与公转','泥与火','运河帆影','追风','折纸结构','屋檐下','弦与音阶','日影','山水长卷','看叶脉','飞羽']
const tags=['木 构','星 空','陶 艺','水 乡','风 能','折 叠','古 建','音 乐','时 间','宋 韵','植 物','观 鸟']
const units=['BRIDGE','ORBIT','CLAY','CANAL','WIND','PAPER','EAVES','SOUND','SUN','SCROLL','LEAF','WING']
const bg=(g,w,h,c)=>{g.fillStyle=c;g.fillRect(0,0,w,h)}
const ring=(g,x,y,r,c,w=2)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,PI*2);g.stroke()}
function sketch(g,i){
 const dark=i===1||i===5||i===8||i===11,c=dark?ivory:pigments[i],accent=dark?honey:rust
 const a=dark?'#f4edda24':'#132d3b23'
 bg(g,512,302,dark?pigments[i]:'#f6eed9')
 const rnd=seed(i*437+765)
 for(let k=0;k<15;k++){
   line(g,a,1,236+k*17,24,236+k*17,263)
   line(g,a,1,236,24+k*17,474,24+k*17)
 }
 const L=(...v)=>line(g,c,3,...v)
 text(g,topics[i],28,70,34,c,800)
 text(g,units[i],30,102,19,accent,700)
 line(g,accent,4,31,121,96,121)
 text(g,tags[i],31,213,24,c)
 text(g,'云谷  /  习作',31,258,17,c)
 g.save();g.translate(354,146)
 switch(i){
  case 0:
   for(let j=-6;j<6;j++){
     const v=t=>t*t*2.42-57,x=18*j
     L(x,v(j),x+18,v(j+1),x+18,52,x,v(j))
     line(g,accent,4,x,v(j)-18,x+18,v(j+1)-18)
   }
   L(-118,56,118,56)
   break
  case 1:case 8:
   for(let k=0;k<4;k++){
    const r=34+21*k,t=k*2+.6
    ring(g,0,0,r,c,1.8)
    disc(g,r*cos(t),r*sin(t),k+5,accent)
   }
   if(i===1)disc(g,0,0,21,accent)
   else for(let k=-6;k<=6;k++){
     const t=k*.26
     L(sin(t)*102,cos(t)*102,sin(t)*26,cos(t)*26)
     line(g,accent,4,-38,-47,0,0,44,-47)
   }
   break
  case 2:
   path(g,c,'M-29 -86 L29 -86 C22 -36 24 -34 52 -13 Q88 14 39 86 L-38 86 Q-89 15 -52 -13 C-24 -34 -22 -36 -29 -86')
   for(let j=0;j<4;j++)line(g,ivory,3,-54,2+j*8,53,2+j*8)
   for(let j=-3;j<=3;j++)disc(g,j*12,48,3.4,honey)
   break
  case 3:
   path(g,c,'M-94 51 L105 46 L64 78 L-71 77 Z')
   L(-12,-93,-12,50)
   path(g,accent,'M-4 -87 Q64 -39 73 23 L-5 39 Z')
   path(g,honey,'M-20 -56 L-81 30 L-20 37 Z')
   for(let u=-3;u<=3;u++)line(g,blue,2,u*31,86,+u*31+44,86)
   break
  case 4:
   ring(g,0,0,97,c)
   for(let j=0;j<3;j++){
    g.rotate(2*PI/3);path(g,c,'M-6 4 Q-24 -42 15 -92 Q2 -22 8 6 Z')
   }
   disc(g,0,0,11,accent)
   break
  case 5:case 6:
   for(let j=0;j<4;j++){
     const h=-82+j*44
     if(i===5){
       for(let k=-3;k<3;k++)L(k*33,h,(k+.5)*33,h+33,k*33+33,h)
       line(g,accent,2,-99,h+33,99,h+33)
     }else{
       path(g,j%2?c:accent,'M-97 '+(h+6)+' q50 22 97 -20 q47 42 97 20 q-24 30 -97 27 q-73 3 -97 -27')
     }
   }
   break
  case 7:
   for(let i=0;i<10;i++){
     const n=207*(.72+.31*sin(i*1.4))
     g.beginPath()
     for(let x=0;x<224;x++)g.lineTo(x-112,(i-4.5)*20+sin(PI*x*12/n)*8)
     g.strokeStyle=i%2?accent:c;g.lineWidth=2;g.stroke()
   }
   break
  case 9:
   disc(g,57,-43,29,rust)
   for(let j=0;j<4;j++){
    g.beginPath()
    for(let x=-115;x<=115;x++)g.lineTo(x,24*sin(x*.039+j)+13*cos(x*.11)+j*27-41+rnd()*5)
    g.lineTo(115,97);g.lineTo(-115,97);g.fillStyle=['#b2c8a5','#799876',leaf,ink][j];g.fill()
   }
   break
  case 10:
   path(g,c,'M-50 66 Q-93 -33 78 -94 Q88 81 -50 66 Z')
   line(g,ivory,3,-51,72,61,-73)
   for(let j=-3;j<4;j++)line(g,ivory,2,j*13-19,-j*16-36,7+j*13,-7-j*16,40+j*13,-j*16-6)
   break
  case 11:
   path(g,c,'M-99 -57 Q-38 -52 9 -8 Q32 -6 55 -21 L94 -17 Q27 7 -43 78 L-26 22 L-99 42 L-46 4 Z')
   line(g,accent,4,-59,-35,-8,1,-21,19,47,-11)
   break
 }
 g.restore()
 for(let j=0;j<2300;j++){
   g.fillStyle=rnd()<.5?'#1e07051b':'#ffefd62b'
   g.fillRect(rnd()*512,rnd()*300,rnd()*3+.4,1.21)
 }
}
const titles=['字课   备课摘记','羽毛观察记录','创客节   打样','宋韵   采风','合奏排练','年级共备']
function planning(g,w,h,i){
 const rnd=seed(866+i)
 const dark=i===2||i===4,paper=dark?'#28564e':'#f5f2e9',c=dark?'#fcf0ce':ink,accent=dark?'#fbc462':rust
 bg(g,w,h,paper)
 text(g,titles[i],22,51,31,c,600)
 line(g,accent,3,23,65,236,65)
 if(i%3===0){
   const words=i?'湖山云雨':'木林森本'
   for(let k=0;k<4;k++){
     const x=22+149*k
     g.strokeStyle='#d59177';g.strokeRect(x,103,132,131)
     line(g,'#d59177aa',2,x,168,x+132,168);line(g,'#d59177aa',2,x+66,103,x+66,234)
     g.font='102px "STKaiti","Kaiti SC",serif';g.fillStyle=c;g.fillText(words[k],x+15,202)
   }
 }else if(i===4){
   for(let b=0;b<2;b++){
     for(let j=0;j<5;j++)line(g,c,1.8,24,103+j*11+98*b,603,103+j*11+98*b)
     for(let k=0;k<20;k++){
       const x=52+k*27,y=115+98*b+5.5*Math.floor(6*rnd())
       line(g,c,3,x+5,y,x+5,y-31);disc(g,x,y,6,c)
     }
   }
 }else{
   const words=i===1?'日期  地点  特征  数量':i===2?'材料  设计  模型  反馈':'主题  课程  走访  展示'
   for(const [j,s]of words.split('  ').entries()){
    const x=25+j*148
    line(g,c,1,x,88,x,268)
    text(g,s,x+15,108,17,c)
    for(let k=0;k<3;k++)if(rnd()<.84){
      const y=122+k*49
      g.fillStyle=[honey,'#b5d7c8','#de9067','#e4d69f'][Math.floor(rnd()*4)]
      g.fillRect(x+12,y,115,39)
      for(let m=0;m<2;m++)line(g,'#574730a0',2,x+22,y+14+m*9,x+36+rnd()*71,y+14+m*9)
    }
   }
 }
}
export function projectInk(){
 const paper=printRoom(2048,1664,.274)
 for(let i=0;i<12;i++)paper.ink('study'+i,512,300,g=>sketch(g,i))
 for(let i=0;i<6;i++)paper.ink('plan'+i,640,286,(g,w,h)=>planning(g,w,h,i))
 paper.ink('archive',963,122,(g,w,h)=>{
   bg(g,w,h,ink)
   text(g,'云 谷   /   项目档案',23,82,54,ivory,600)
   text(g,'P O R T F O L I O',922,76,29,honey,700,'right')
 })
 for(let i=0;i<6;i++)paper.ink('file'+i,173,56,(g,w,h)=>{
   bg(g,w,h,ivory);text(g,['图纸','手稿','版画','习作','底片','样本'][i],42,42,34,ink,600)
   g.fillStyle=pigments[i];g.fillRect(6,6,22,44)
 })
 return paper
}
