import {entrance,reception,streets,island} from './perimeterPlan.js'
import {plantBanks,lightStrip} from './roofPlantPlan.js'
import {banksAndStreets,bridgePlan,backdrop} from './atlasBanks.js'
import {features,steps,stairX,court,pitchTurn,slab,contour,skyEdge,disc,trees,turfPatches,playground,move} from './southPlan.js'
import {tilt,mapState} from './atlasLayout.js'

const layers=[]
function southSheet(upper){
  const c=document.createElement('canvas')
  c.width=1200;c.height=1176
  const ctx=c.getContext('2d')
  ctx.scale(4,4);ctx.translate(50,500)
  function shape(points,fill,edge,w=.35) {
    ctx.beginPath()
    for(const [x,z] of points)ctx.lineTo(x,z)
    ctx.closePath()
    if(fill){ctx.fillStyle=fill;ctx.fill()}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=w;ctx.stroke()}
  }
  shape([[16,-492],[-29,-325],[-36,-296],[84,-281],[102,-295],[107,-329],[157,-459]],'#23505a')
  for(const points of turfPatches)shape(points,'#487b69')
  const colors={asphalt:'#375766',wood:'#bd9359',path:'#52727c',play:'#bf956a',
    turf:'#71a992',floor:'#83afb0',glass:'#a9c9cd',pier:'#d1eaeb',goal:'#ffffff',
    planter:'#649886',step:'#fad381',hand:'#335465'}
  for(const f of features) {
    if(f.tone==='glass' && f.base>.1)continue
    if(colors[f.tone])shape(f.points,colors[f.tone])
  }
  for(const [x,z,,r] of trees)shape(disc([x,z],r*.76,8),'#417462','#749f8a',.17)
  shape(slab(move(playground,pitchTurn,-11.65),4.31,38.83,pitchTurn),'#5482ac')
  shape(slab(court,32,24,pitchTurn),null,'#e2f1d4',.31)
  shape(disc(court,3.9),null,'#e2f1d4',.27)
  shape(contour(0),null,'#d6eff0',.61)
  if(upper)shape(skyEdge,'#d7b074','#f9da91',.44)
  else shape(skyEdge,'#e7b97822','#eac689ac',.37)
  for(const step of steps)shape(slab([stairX,step.z],2.7,step.depth*.65),'#ffd482')
  return c
}
function gatePlan(ctx){
  function path(pts,w,tone){
    ctx.strokeStyle=tone;ctx.lineWidth=w
    ctx.beginPath()
    for(const [x,z] of pts)ctx.lineTo(x,z)
    ctx.stroke()
  }
  ctx.lineCap='butt';ctx.lineJoin='round'
  for(const [pts,w] of streets){
    path(pts,w+.71,'#b2c9ccb0')
    path(pts,w,'#496370')
    if(w<10){
      ctx.setLineDash([1.94,3.26])
      path(pts,.22,'#fbd790')
      ctx.setLineDash([])
    }
  }
  path(island,1.79,'#608a76')
  const {x,z,span}=entrance
  const {x:u,z:v}=reception
  path([[x-span/2,z],[x+span/2,z]],2.45,'#74ccb67d')
  path([[u,v-5.12],[u,v+5.12]],6.24,'#74ccb67d')
  for(const sign of [-1,1]){
    ctx.fillStyle='#fcdb80'
    ctx.fillRect(x+sign*span/2-.597,z-1.15,1.194,2.3)
    ctx.fillRect(u-3.198,v+5.46*sign-.77,6.396,1.54)
  }
}
// Do not paint 4F rooms under a walker on a 14 m high green roof.
// The stepped roofs meet at different levels along the courtyard.
function greenPlan(ctx,planted,upper){
  if(planted){
    ctx.lineWidth=.445;ctx.strokeStyle='#adcdcb'
    for(const [x,z,w,d,fill] of [
      [-8.23,-218.36,58.63,15.36,'#568877'],[-8.23,-203,10.18,35.7,'#568877'],
      [50.4,-216,22.66,13.09,'#8caa80'],[54.49,-202.91,18.57,35.6,'#8caa80'],
      [-8.23,-167.31,81.29,19.28,'#8caa80'],[1,-148.03,17.37,24.3,'#679e7d'],
      [73.1,-167,12.37,18.97,'#679e7d'],[67,-148.03,18.47,24.3,'#679e7d'],
      [4.13,-123.73,78.83,26.11,'#84af94']
    ]){
      ctx.fillStyle=fill;ctx.fillRect(x,z,w,d);ctx.strokeRect(x,z,w,d)
    }
    const {x,z,w,d}=lightStrip
    ctx.fillStyle='#b6c8c9';ctx.fillRect(x-w/2,z-d/2,w,d)
  }
  for(const {x,z,w,d} of plantBanks)if(z> -100?upper:planted){
    ctx.fillStyle='#193e4c';ctx.fillRect(x-w/2,z-d/2,w,d)
  }
}
export function drawSite(ctx,s,b,large,planted,upper,lower){
  ctx.save();ctx.scale(s,s);ctx.translate(50,250)
  banksAndStreets(ctx)
  if(large||b.z<=-156){
    const index=+(b.z< -350&&b.y>3.1)
    layers[index]??=southSheet(index)
    ctx.drawImage(layers[index],-50,-500,300,294)
    bridgePlan(ctx,b)
  }
  if(!lower&&(large||b.z>61||b.x< -14))gatePlan(ctx)
  if(planted||upper)greenPlan(ctx,planted,upper)
  ctx.restore()
}
export function atlasBase(ctx,w,h,f) {
  ctx.fillStyle='#071c28ed';ctx.fillRect(0,0,w,h)
  ctx.save()
  ctx.beginPath()
  ctx.roundRect(f.left,f.top,f.right-f.left,f.bottom-f.top,14)
  ctx.clip()
  ctx.fillStyle='#102f3c'
  ctx.fillRect(f.left,f.top,f.right-f.left,f.bottom-f.top)
  ctx.strokeStyle='#86b4c212'
  ctx.lineWidth=1
  ctx.beginPath()
  const d=50*f.scale
  for(let x=f.ox%d;x<f.right;x+=d){ctx.moveTo(x,f.top);ctx.lineTo(x,f.bottom)}
  for(let y=f.oy%d;y<f.bottom;y+=d){ctx.moveTo(f.left,y);ctx.lineTo(f.right,y)}
  ctx.stroke()
  ctx.save()
  ctx.translate(f.ox,f.oy)
  ctx.rotate(tilt)
  ctx.save();ctx.scale(f.scale,f.scale);backdrop(ctx);ctx.restore()
  ctx.translate(-50*f.scale,-250*f.scale)
}
export function compass(ctx,x,y,bearing,r=12){
  const dx=Math.cos(bearing),dy=Math.sin(bearing)
  ctx.save();ctx.translate(x,y);ctx.rotate(bearing)
  ctx.beginPath();ctx.moveTo(r,0);ctx.lineTo(-r*.6,r*.53);ctx.lineTo(-r*.24,0);ctx.lineTo(-r*.6,-r*.53);ctx.closePath()
  ctx.fillStyle='#ffdf7c';ctx.strokeStyle='#102531';ctx.lineWidth=2.4
  ctx.stroke();ctx.fill();ctx.restore()
  ctx.font='bold '+(r>10?14:10)+'px Arial'
  ctx.textAlign='center';ctx.fillStyle='#fff7df';ctx.strokeStyle='#102531';ctx.lineWidth=2.6
  ctx.strokeText('N',x+dx*(r+7),y+dy*(r+7)+(r>10?5:3))
  ctx.fillText('N',x+dx*(r+7),y+dy*(r+7)+(r>10?5:3))
}
// Undo world rotation for labels, leaving the clip active. All decisions
// about label positions are shared by pointer, keyboard and touch controls.
export function atlasText(ctx,f,labels,g) {
  ctx.restore()
  ctx.font='600 11px Outfit, "PingFang SC", sans-serif'
  for(const [a,z,name,angle]of [[-64,-152,'荆 大 路',Math.PI/2],[82,104.5,'灯 彩 街',0]]){
    const [x,y]=f.project(a,z)
    ctx.save();ctx.translate(x,y);ctx.rotate(tilt+angle-Math.PI)
    ctx.textAlign='center';ctx.fillStyle='#a0bfcc';ctx.fillText(name,0,3);ctx.restore()
  }
  for(const {px,py,x,y,area,nearby}of labels) {
    const hot=area===g.pin||area===mapState.highlight
    ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(x,y)
    ctx.lineWidth=hot?1.8:1
    ctx.strokeStyle=hot?'#ffdc79':'#aecdd6bf';ctx.stroke()
    ctx.beginPath();ctx.arc(px,py,hot?4.5:2.4,0,Math.PI*2)
    ctx.fillStyle=hot?'#ffda67':'#bde9e6';ctx.fill()
    if(nearby.length>1){
      ctx.beginPath();ctx.arc(px,py,5.6,0,Math.PI*2)
      ctx.lineWidth=1.3;ctx.strokeStyle=ctx.fillStyle;ctx.stroke()
    }
  }
  for(const {area,x,y,size,hw,major} of labels.slice().reverse()){
    const hot=area===g.pin||area===mapState.highlight
    const tag=area.name.endsWith('号门')||area.name==='幼儿园门口'
    ctx.fillStyle=hot?'#fbd76b':tag?'#137866':major?'#0b2938e8':'#0b2938ca'
    ctx.beginPath();ctx.roundRect(x-hw,y-size*.5-2,hw*2,size+5,4);ctx.fill()
    ctx.font=(major?'700 ':'600 ')+size+'px Outfit,"PingFang SC",sans-serif'
    ctx.fillStyle=hot?'#113648':area===g.area&&g.rule?'#ffe086':major?'#fbffff':'#d8edf3'
    ctx.textAlign='center';ctx.fillText(area.name,x,y+size*.348)
  }
  // Map is north up, while the small radar turns with the player's sightline.
  compass(ctx,f.right-27,f.top+36,-Math.PI/2,13)
  const length=f.scale>4?10:f.scale>2?20:50
  const X=f.left+18,Y=f.bottom-16
  ctx.font='600 12px Outfit,sans-serif'
  ctx.textAlign='left';ctx.fillStyle='#d5e9ed'
  ctx.fillText(length+' m',X,Y-8)
  ctx.fillRect(X,Y,length*f.scale,1.5)
  for(const x of [X,X+length*f.scale])ctx.fillRect(x,Y-4,1.5,6)
  ctx.restore()
}
