import { features, local, stairX, stairZ, stairWidth, stairEnds, steps, rise,
         court, pitchTurn, playground } from './southPlan.js'

// Exact point-in-polygon within a 4 m spatial index. This avoids aliasing
// negative Z onto the 1,200-column survey or voxelising the curved rails.
const near=new Map()
export const zoneKey=(x,z)=>Math.floor(x/4)+128*Math.floor(z/4)
export function inside(points,x,z) {
  let hit=false
  for(let i=0,j=points.length-1;i<points.length;j=i++){
    const a=points[i], b=points[j]
    if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))hit=!hit
  }
  return hit
}
for(const part of features.filter(f=>f.solid).sort((a,b)=>a.base-b.base)){
  const xs=part.points.map(v=>v[0]), zs=part.points.map(v=>v[1])
  const l=Math.min(...xs),r=Math.max(...xs),n=Math.min(...zs),s=Math.max(...zs)
  const item={...part,l,r,n,s}
  for(let x=Math.floor(l/4);x<=Math.floor(r/4);x++)
    for(let z=Math.floor(n/4);z<=Math.floor(s/4);z++){
      const key=x+128*z
      if(!near.has(key))near.set(key,[])
      near.get(key).push(item)
    }
}
const empty=[]
const contains=(part,x,z)=>x>=part.l&&x<=part.r&&z>=part.n&&z<=part.s&&inside(part.points,x,z)
export function streetAt(x,z){
  const group=near.get(zoneKey(x,z))
  if(group)for(const part of group)if(part.road&&contains(part,x,z))return part.road
}
export function southColumn(x,z){
  const group=near.get(zoneKey(x,z))
  if(!group)return empty
  const col=[]
  for(const part of group) {
    if(!contains(part,x,z))continue
    if(col.length && part.base<=col.at(-1)+.009)
      col[col.length-1]=Math.max(col.at(-1),part.top)
    else col.push(part.base,part.top)
  }
  return col
}

export function stairHere({x,z,y}){
  return Math.abs(x-stairX)<stairWidth/2&&z<stairZ && z>stairEnds[1].z-.18&&y<rise+.25
}
export function grade(x,z) {
  if(Math.abs(x-stairX)>stairWidth/2||z>stairZ+.001||z<stairEnds[1].z-.25)return
  return steps.find(s=>z>=s.z-s.depth/2)?.top??rise
}
export function inCourt(x,z,p,w,d){
  const a=x-p[0], b=z-p[1]
  return Math.abs(a*Math.cos(pitchTurn)+b*Math.sin(pitchTurn))<w/2 &&
    Math.abs(b*Math.cos(pitchTurn)-a*Math.sin(pitchTurn))<d/2
}
export function southName(p) {
  const {x,y,z}=p
  if(z>-245)return
  if(y>14.3)return '校园上空'
  if(Math.hypot(x+13,z+367)<5.6)return '幼儿园门口'
  const road=streetAt(x,z)
  if(road)return road
  if(stairHere(p))return '幼儿园平台楼梯'
  if(inCourt(x,z,court,37.6,30.8))return '幼儿园小球场'
  if(inCourt(x,z,playground,28,39))return '幼儿园活动场'
  if(x>111+Math.max(0,-z-316)*.36)return '滨河林地'
  if(z>-291)return '滨河绿地'
  if(z> -324 && x>61 && x<73)return '幼儿园桥头'
  if(x< -24+Math.max(0,-z-356)*.27)return '路侧绿地'
  const [u,v]=local(x,z)
  if((u/49)**2+(v/41)**2<1.01){
    if(y>12.25)return '幼儿园屋面'
    if((u/28)**2+(v/20)**2<1)return y>3.7?'天空之城':'四季庭院'
    return y<1.5&&(Math.abs(x-71)<7&&z>-402 || Math.abs(z+422)<6&&x<46)?
      '幼儿园门廊':'幼儿园环廊'
  }
  return '云谷幼儿园'
}
