// These outlines are static. Keep them in world coordinates so the compass,
// outdoor radar and north-up atlas all use the same bank and bridge curves.
import {bankLine} from './watercourse.js'
import {outerStreets} from './outerRoads.js'
import {edges} from './promenade.js'
import {entryOutline} from './bridgeEntry.js'
import {channel} from './banks.js'

function trace(points,loop=true){
  const path=new Path2D()
  for(const [x,z] of points)path.lineTo(x,z)
  if(loop)path.closePath()
  return path
}
let river,roads,bridge,entry,apron
function prepare(){
  river=trace(bankLine)
  apron=trace([[87,-245],[95,-249],[153,-249],[153,-212],[134,-215],[96,-232],[87,-236]])
  entry=trace(entryOutline)
  bridge=trace(edges[0].concat([...edges[1]].reverse()).map(([x,,z])=>[x,z]))
  roads=outerStreets
    .map(([points,w])=>[trace(points,false),w])
}
export function backdrop(ctx){
  // Fade only the outer context. The play area, paths and floor plans
  // stay at full contrast. Keep the street and stream beyond the parcel.
  for(let i=4;i>=0;i--){
    ctx.fillStyle=i?'#1f414e40':'#1f414e'
    ctx.beginPath()
    ctx.roundRect(-84-6*i,-518-6*i,360+12*i,645+12*i,36+6*i)
    ctx.fill()
  }
}
export function banksAndStreets(ctx){
  if(!river)prepare()
  ctx.fillStyle='#1f414e'
  ctx.fillRect(-50,-500,300,250.1)
  ctx.fill(apron)
  ctx.fillStyle='#406785';ctx.strokeStyle='#73a6b9'
  ctx.lineWidth=.42
  ctx.fill(river);ctx.stroke(river)
  ctx.lineJoin='round'
  for(const [route,w] of roads){
    ctx.lineWidth=w+.91;ctx.strokeStyle='#587a87'
    ctx.stroke(route)
  }
  for(const [route,w] of roads){
    ctx.lineWidth=w;ctx.strokeStyle='#375766'
    ctx.stroke(route)
  }
  ctx.setLineDash([4.2,4.2])
  ctx.lineWidth=.32;ctx.strokeStyle='#87a3a9'
  for(const [route] of roads)ctx.stroke(route)
  ctx.setLineDash([])
}
export function bridgePlan(ctx,p){
  const ice=p.y<-.25&&channel(p.x,p.z)!==undefined
  ctx.fillStyle='#bd9359';ctx.strokeStyle='#f6e1b5';ctx.lineWidth=.35
  ctx.fill(entry);ctx.stroke(entry)
  ctx.strokeStyle='#ffeeae';ctx.lineWidth=.46
  if(ice)ctx.setLineDash([1.8,1.4])
  else {ctx.fillStyle='#e4b36c';ctx.fill(bridge)}
  ctx.stroke(bridge)
}
