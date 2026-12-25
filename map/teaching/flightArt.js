// Original printmaking studies for the stairwells. The river, ginkgo,
// lanes, flight and music distinguish the five different turns.
import {text,disc,line,path} from '../grounds/printRoom.js'
const rice='#fff3d5'
export const dyes=[
 ['#103e51','#1b807e','#85c3b1','#fe9d4c'],
 ['#303d32','#74884f','#d1ba57','#eb7041'],
 ['#16355d','#3674a3','#76cbcc','#f36539'],
 ['#282a54','#795887','#e99986','#f7cd62'],
 ['#4b242e','#b6473d','#e89456','#76c1ba']
]
export function study(g,series,run){
 const [night,mid,pale,sun]=dyes[series]
 const wash=g.createLinearGradient(0,0,40,384)
 wash.addColorStop(0,mid);wash.addColorStop(1,night)
 g.fillStyle=wash;g.fillRect(0,0,256,384)
 const phase=run*.64
 const offset=38*Math.sin(phase*3)
 disc(g,154+offset,105+run*9,61,sun)
 if(series===0||series===3){
   for(let i=0;i<5;i++){
     g.fillStyle=[pale,night,mid,night,pale][i]
     g.beginPath();g.moveTo(-5,396)
     for(let x=-5;x<=261;x+=2){
       const t=x*.024+1.48*i+phase
       g.lineTo(x,161+i*43+Math.sin(t)*30+Math.cos(x*.052+i)*7+Math.sin(t*2.3)*3.5)
     }
     g.lineTo(261,396);g.fill()
   }
   for(let j=0;j<13;j++){
     const a=96+Math.sin(j*19.1)*62+offset
     line(g,rice,1.8,a,252+j*7,a+12+(j%4)*6,252+j*7)
   }
   for(let i=0;i<3;i++){
     g.save();g.translate(81+i*43-offset*.55,135-i*28+(i===2?23:0))
     g.rotate(-.18+i*.18);g.scale(1-.24*i,1-.24*i)
     path(g,rice,'M-42 -33Q-22 -32 3 -8Q28 -33 48 -26L38 -21Q17 -16 7 1L29 5L35 9L4 7Q-4 5 -8 -5Q-19 -22 -42 -33Z')
     g.restore()
   }
 }else if(series===1){
   for(let j=0;j<12;j++){
     g.save()
     g.translate(57+(j*97+run*7)%171,55+26*j);g.rotate(2.36*j+phase)
     const k=.5+.28*(j%3)
     g.scale(k,k)
     line(g,rice,1.8,0,4,-5,40,-1,79)
     path(g,[rice,pale,'#e49c36',mid][j%4],'M0 6Q-17 -26 -77 -39Q-81 -65 -55 -72Q-19 -94 -6 -91L0 -70L7 -91Q58 -91 80 -51Q42 -44 0 6Z')
     for(let f=-6;f<=6;f++)line(g,night+'60',1.3,0,4,f*4,-41,f*9.7,-69+Math.abs(f)*2)
     g.restore()
   }
 }else if(series===2){
   g.save();g.translate(offset,run*12)
   for(let j=0;j<9;j++){
     g.strokeStyle=[pale,mid,sun,rice][Math.floor(j/2)%4];g.lineWidth=14
     g.beginPath();g.moveTo(-20,366+16*j);g.bezierCurveTo(290,231+15*j,-250,165+12*j,302,58+14*j);g.stroke()
     g.strokeStyle=rice;g.lineWidth=1.5;g.stroke()
   }
   g.restore()
   for(let j=0;j<5;j++)line(g,rice,4,132+j*21,286-j*13,135+j*21,305-j*13)
 }else{
   for(let i=0;i<16;i++){
     const x=i*17-3,y=201+Math.cos(i*.31+phase)*52
     g.fillStyle=i%2?pale:rice;g.fillRect(x,y,15,210)
     if(i%7!==2&&i%7!==6){g.fillStyle=night;g.fillRect(x+12,y-8,9,93)}
   }
   for(let i=0;i<5;i++){
     const x=35+i*42,y=124+Math.cos(phase+i*4.8)*39
     disc(g,x,y,11,rice);line(g,rice,3,x+9,y,x+9,y-49,x+24,y-37)
   }
 }
 // Fine broken-ink texture is stationary in paper space.
 let seed=175+series*417+run
 for(let k=0;k<2700;k++){
   seed=seed*16807%2147483647
   g.fillStyle=k%2?'#2a16152a':'#f9f5e429'
   g.fillRect(seed%256,(seed>>8)%384,1+(k%3),1)
 }
}
export function stairPrints({ink}){
 for(let s=0;s<5;s++)for(let j=0;j<4;j++)
   ink('view'+s+j,256,384,g=>study(g,s,j))
 for(let i=0;i<6;i++)ink('level'+i,128,128,g=>{
   text(g,i?'0'+i:'B1',64,104,92,rice,750,'center',115)
 })
}
