// The stair symbols are derived from the same landings as the walking
// routes. The club and the book stair have dedicated routing graphs.
import {flights,storeys} from './stairAccess.js'
import {clubTrace} from './clubRoute.js'
import {readingTrace} from './readingStair.js'
import {residenceHeights} from '../residence/floors.js'
const reading=readingTrace.map(([x,z,y])=>({x,y,z}))
const extras=[
  {id:'club',points:clubTrace,kind:'teaching',from:5.8,to:10.1},
  {id:'reading',points:reading,kind:'teaching',from:5.8,to:14.4},
]
function plan(h,dorm=false,lower=false){
  const out=[]
  for(const {id,points,kind,from,to} of [...flights,...extras]){
    const down=kind==='basement',tower=kind==='dorm'
    if(lower&&!down)continue
    if(!lower){
      if(down){if(h!==0||dorm)continue}
      else if(dorm!==tower || h!==from&&h!==to)continue
    }
    const arrival=lower||h===to
    const path=arrival&&!down&&id!=='reading' ? points.slice(-4) : points
    out.push({id,points:path,down,arrival,entry:arrival?points.at(-1):points[0]})
  }
  return out
}
const levels=storeys.map(h=>plan(h))
const dorms=residenceHeights.map(h=>plan(h,true))
const underground=plan(-1,false,true)
export function stairSymbols(floor,dorm,lower,bookLanding=false){
  if(lower)return underground
  if(dorm>=0)return dorms[dorm]
  if(bookLanding&&floor===2)return readingLanding
  return levels[floor]
}
// The 3F wall behind the reading stair is solid. Draw the route when on
// the stair itself, but never mark a third entrance there.
const readingLanding=[...levels[2],{id:'reading',points:reading,entry:null}]
export function onUpperDeck(p){
  return !p.flying && p.y>21.23 && p.y<24.37 &&
    p.x>60 && p.x<149 && p.z> -88 && p.z< -6
}
const titles={
  N:'教学楼东梯',D:'D 楼东梯',E:'中庭西北梯',NE:'教学中庭南梯',SE:'教学中庭北梯',
  court:'中庭西南梯',south:'中庭东北梯',west:'学习中心东梯',
  T0:'宿舍西梯',T1:'宿舍东梯',
  B0:'连廊东梯',B1:'连廊西梯',B2:'体育馆东梯',B3:'教学楼东梯',B4:'教学中庭北梯',
  B5:'剧场侧梯',B6:'D 楼东梯',B7:'中庭西南梯',B8:'中庭西北梯',B9:'教学楼地库侧梯'
}
// Limit a stair name to the occupied run. Different flights pass above
// one another, often directly above a corridor or the garage.
export function stairName(p){
  if(p.flying||p.swimming)return
  let best=.79,name
  for(const f of flights){
    if(p.x<f.x0||p.x>f.x1||p.z<f.z0||p.z>f.z1||p.y<f.low||p.y>f.high)continue
    // Stop at the threshold: an approach beyond it may belong to a sink
    // or a corridor. Keep a half-step of tolerance on a flat landing.
    const limit=Math.abs(p.y-f.from)<.215||Math.abs(p.y-f.to)<.215 ? .505 : .79
    for(let i=1;i<f.points.length;i++){
      const a=f.points[i-1],b=f.points[i],x=b.x-a.x,z=b.z-a.z
      const t=Math.min(1,Math.max(0,((p.x-a.x)*x+(p.z-a.z)*z)/(x*x+z*z||1)))
      const dy=Math.abs(a.y+(b.y-a.y)*t-p.y)
      if(dy>.51)continue
      const d=Math.hypot(p.x-a.x-t*x,p.z-a.z-t*z,dy)
      if(d<best&&d<limit){best=d;name=titles[f.id]}
    }
  }
  return name
}
