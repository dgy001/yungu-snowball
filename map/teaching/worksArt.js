import {text,disc,line,path} from '../grounds/printRoom.js'
export const paints={
 fly:['候鸟','FLYWAY','#276170','#a5d2bf','#f8ce6d','钱塘江口  /  水鸟观察'],
 clock:['机械之心','KINETICS','#234052','#72aab4','#e5a35e','齿轮传动  /  装置设计'],
 kiln:['青瓷','CELADON','#723928','#d0ac94','#accaba','拉坯与釉色'],
 town:['云谷','YUNGU','#904324','#eeb589','#fff3c8','校园模型  /  建筑与河流'],
 orbits:['天体运行','ORBITS','#16294b','#7b8cbf','#dba04e','太阳系  /  行星轨道'],
}
export function exhibitInk({ink}){
 for(const [n,[title,en,dark,light,accent,sub]] of Object.entries(paints)){
  ink(n,768,128,(g,w,h)=>{
   g.fillStyle=dark;g.fillRect(0,0,w,h)
   text(g,title,26,76,52,'#fffdea')
   text(g,en,28+title.length*53,75,28,accent,500)
   text(g,sub,w-22,78,23,'#fcf4dc',500,'right',269)
   line(g,light,2,24,103,w-24,103)
   for(let i=0;i<17;i++)line(g,light,1,28+i*8,102,28+i*8,i%5?109:114)
  })
  ink(n+'back',768,384,(g,w,h)=>{
   const glow=g.createLinearGradient(0,0,0,h)
   glow.addColorStop(0,light);glow.addColorStop(.33,dark);glow.addColorStop(1,dark)
   g.fillStyle=glow;g.fillRect(0,0,w,h)
   if(n==='fly'){
     disc(g,520,157,73,'#ffe4ae')
     for(let i=0;i<4;i++){
       g.fillStyle=[light,'#859e89','#47877e','#214554'][i]
       g.beginPath();g.moveTo(0,h)
       for(let x=0;x<=w;x+=2)g.lineTo(x,208+42*i+Math.sin(x*.014+i*2.93)*31+Math.sin(x*.061)*6)
       g.lineTo(w,h);g.fill()
     }
     for(let i=0;i<36;i++){
       const x=21+(101*i)%677,y=268+(i*63)%123
       line(g,'#fff7dc6e',2,x,y,x+11+i%17,y)
     }
   }else if(n==='orbits'){
     for(let i=0;i<490;i++)disc(g,11+(i*141.41)%755,(i*1.15*i+61*i)%382,.43+(i%7)*.171,'#fff2d9')
     for(let i=1;i<9;i++){
       g.strokeStyle='#ffedc589';g.beginPath();g.ellipse(318,188,i*62,i*26,-.26,0,Math.PI*2);g.stroke()
     }
   }else if(n==='town'){
     g.fillStyle='#d4c7aa';g.fillRect(0,0,w,h)
     for(let i=0;i<52;i++){
       g.beginPath();g.moveTo(0,h)
       for(let x=-6;x<780;x+=4)g.lineTo(x,121+7*i+Math.cos(x*.025+i*.12)*18+Math.cos(x*.006)*28)
       g.strokeStyle='#64492940';g.stroke()
     }
     path(g,'#507e87','M-8 12Q174 70 272 8L768 26V135Q530 94 352 104Q226 173 187 340L130 384H34Q145 186 160 119Q106 91 -8 90Z')
     for(let i=0;i<7;i++)for(let j=0;j<4;j++){
       const x=286+71*i,y=137+45*j
       g.fillStyle= i===4&&j===2?'#a44127':'#f8f3dc'
       g.fillRect(x,y,56,34);g.strokeStyle='#88624f';g.strokeRect(x,y,56,34)
       g.fillStyle='#d2bc8f';g.fillRect(x+10,y+9,36,20)
     }
   }else if(n==='clock'){
     for(let i=0;i<768;i+=16)line(g,'#bed0de41',i%80?1:2,i,0,i,384)
     for(let i=0;i<384;i+=16)line(g,'#bed0de41',i%80?1:2,0,i,768,i)
     for(let i=0;i<7;i++){
       const x=64+112*i,y=200+88*Math.sin(i*4)
       line(g,light,1,x-60,y,x+60,y);line(g,light,1,x,y-60,x,y+60)
       g.strokeStyle=light;g.beginPath();g.arc(x,y,53,0,Math.PI*2);g.stroke()
       text(g,String.fromCharCode(65+i),x+27,y-39,17,rice)
     }
   }else{
     for(let i=0;i<48;i++)line(g,'#c0a3872b',1,i*16,0,i*16,384)
   }
  })
 }
}
const rice='#fff4d6'
