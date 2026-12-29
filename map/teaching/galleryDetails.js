import {tilt} from '../grounds/atlasLayout.js'
import { enamel, siteMesh } from '../grounds/siteMesh.js'
import { slab } from '../grounds/southPlan.js'
import { classrooms } from '../../src/classrooms.js'
import { flightsInWell, skew, rise, pitch } from './northWell.js'
import { roofThresholds } from './roofThresholds.js'

// The frame ends at the original wall 0.90 m behind the reveal. Nothing
// projects into the opening past the original wall's rasterised face.
export const wallBays=[10.1,14.4,18.7].flatMap((y,i)=>[-36.387,-38.487].map((z,j)=>({
  x:71.941-.0019446*(z+35.264),y,z,level:i+3,directory:j===1
})))
const system='"PingFang SC","Microsoft YaHei",sans-serif'
function board(g,n,map,x,z){
  const colors=['#1e6b65','#285679','#975335']
  const dark=colors[n-3],white='#faf4e4',gold='#ffc068'
  const text=(s,x,y,size,c,weight=600)=>{
    g.font=weight+' '+size+'px '+system
    g.fillStyle=c;g.fillText(s,x,y)
  }
  g.textAlign='left';g.textBaseline='middle'
  g.fillStyle=map?white:dark
  g.fillRect(0,0,500,653)
  if(map){
    text('D  楼',42,66,38,dark)
    text(n+' F',364,66,34,dark)
    g.fillStyle=dark;g.fillRect(42,109,415,3)
    text('空中庭院',46,160,29,dark)
    // Use the same north bearing and game coordinates as the atlas.
    // No fictitious room boundaries or room numbers on these diagrams.
    g.save()
    g.translate(250,349);g.rotate(tilt);g.scale(4.51,4.51);g.translate(-101,56)
    g.fillStyle=dark;g.fillRect(66.81,-86.17,68.84,58.35)
    g.fillStyle='#d8e5df';g.fillRect(75.92,-72.63,47.36,34.91)
    g.fillStyle='#7ca68d';g.fillRect(91.28,-63.61,22.54,17.55)
    g.beginPath();g.arc(x,z,4.19,0,Math.PI*2)
    g.fillStyle=gold;g.fill()
    g.lineWidth=1.12;g.strokeStyle=white;g.stroke()
    g.restore()
    text('北',410,155,23,dark)
    g.fillStyle=dark;g.beginPath()
    g.moveTo(422,178);g.lineTo(409,218);g.lineTo(422,209);g.lineTo(435,218);g.fill()
    g.fillStyle=gold;g.beginPath();g.arc(59,586,14,0,Math.PI*2);g.fill()
    g.strokeStyle=dark;g.lineWidth=3;g.stroke()
    text('当前位置',85,587,26,dark)
    text('中庭示意',342,587,25,dark)
  }else{
    text('D  楼',42,66,38,white)
    g.fillStyle=white;g.fillRect(42,109,415,3)
    text(n+'F',34,271,215,white,750)
    g.fillStyle=gold
    g.beginPath();g.arc(382,405,57,0,Math.PI*2);g.fill()
    for(let j=0;j<4;j++){
      g.beginPath();g.moveTo(0,657)
      for(let i=0;i<=100;i++){
        const x=5*i
        g.lineTo(x,474+j*45+36*Math.cos(x*.012+j*.56)+18*Math.sin(x*.026-j*.86))
      }
      g.lineTo(500,657);g.closePath()
      g.fillStyle=[white,'#b3cebb','#59978e','#284f58'][j];g.fill()
    }
  }
}
export function teachingDetails(scene,grain,evening){
  const {solid,box,pole,line,build}=siteMesh(scene,grain,evening)
  const brass='#c29b5f',ink='#3b4444',chalk='#ffe7bf'
  for(const {x,y,z,level,directory}of wallBays){
    box([x+.008,z],.013,1.386,y+.058,y+2.116,'#895e40')
    for(let k=-10;k<=10;k++){
      box([x+.019,z+.065*k],.015,.049,y+.053,y+2.112,['#b7895e','#bc9269','#ce9b68'][(k+10)%3],0,true)
    }
    box([x+.029,z],.014,1.041,y+.513,y+1.875,ink)
    enamel(scene,[x+.039,z],y+1.194,0,1.007,1.315,(g,w,h)=>{
      g.scale(w/500,h/653)
      board(g,level,directory,x+.93,z)
    })
    solid(slab([x+.04,z],.038,.83),y+1.995,y+2.022,chalk,chalk,'lamp',true)
  }
  // Two retracted leaves on each side of the opening. The visible lower
  // rail stays on top of the actual wall on 2F and flush with the 3F tile.
  for(const {x,y,z,sill} of classrooms) {
    const h=y+(sill?.925:.072)
    for(const off of [-.036,.04]){
      box([x+.515,z+off],1.045,.027,h-.007,h+.012,'#887c65',skew,true)
    }
    if(sill)continue
    for(const s of [-1,1]){
      const a=x+.52+s*.576
      box([a,z],.041,.121,y+.084,y+2.88,ink,skew,true)
      for(const face of [-1,1]){
        const xx=a+.062*s
        for(const dy of [.814,1.153])box([xx,z+face*.081],.024,.106,y+dy,y+dy+.026,brass,skew,true)
        pole([xx,z+face*.127],y+.807,y+1.184,.017,brass,true)
        box([xx,z+face*.076],.074,.019,y+1.339,y+1.383,chalk,skew,true)
      }
    }
  }
  // Match the rails' measured pitch. A narrow strip on the nosing offers a
  // continuous visual cue on the two sections missing from the B1 mesh.
  const at=(u,v)=>[(u-skew*v)/(1+skew*skew),(v+skew*u)/(1+skew*skew)]
  for(const {left,right,foot,dir,h} of flightsInWell){
    for(let k=0;k<9;k++){
      const v=foot+dir*(k*pitch+.041),t=h+(k+1)*rise
      line(at(left+.081,v),at(right-.081,v),.031,t+.001,t+.005,k===0||k===8?brass:ink,true)
      if(k%2===0)for(const u of [left+.15,right-.15]){
        solid(slab(at(u,v),.103,.027,skew),t+.005,t+.009,chalk,chalk,'lamp',true)
      }
    }
  }
  for(const [,,u,v,dir] of roofThresholds)for(let k=0;k<4;k++){
    const x=u+(k+.844)*.28*dir,h=23.75-k*.175
    line(at(x,v-.859),at(x,v+.859),.058,h+.001,h+.008,k%3?'#6a7376':'#c39242',true)
  }
  build()
}
