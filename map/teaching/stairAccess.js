// Give an occupied stair its own two exits. A player's current height is
// often between the floors that the corridor graph knows how to search.
import {stairways} from '../../src/stairways.js'
import {descents} from './sublevel.js'
import {towers,flight} from '../residence/routes.js'
export const storeys=[0,5.8,10.1,14.4,18.7,23.75]
export const flights=[]
function add(id,points,kind){
  const a=points[0],b=points.at(-1)
  const x=points.map(p=>p.x),z=points.map(p=>p.z)
  // The west exit crosses a raised landing before it drops into 5F.
  // The B1 drain at the bottom of the plaza is 30 cm below the deck.
  const h=points.map(p=>p.y)
  flights.push({id,points,kind,from:a.y,to:b.y,
    low:Math.min(...h)-(kind==='basement'?.4:.14),high:Math.max(...h)+.15,
    x0:Math.min(...x)-.9,x1:Math.max(...x)+.9,z0:Math.min(...z)-.9,z1:Math.max(...z)+.9})
}
for(const {id,pts} of stairways){
  const all=pts.map(([x,z,y])=>({x,z,y}))
  for(let i=1;i<storeys.length;i++){
    const first=all.findIndex(v=>v.y===storeys[i-1])
    const last=all.findIndex(v=>v.y===storeys[i])
    if(first<0||last<=first)continue
    // The additional point on the arrival floor is on the landing,
    // past the last riser, before the turn to the next flight.
    add(id,all.slice(first?first+1:first,last+2),'teaching')
  }
}
for(const [i,line]of descents.entries())add('B'+i,line,'basement')
for(const [i,tower]of towers.entries())for(let j=0;j<6;j++)add('T'+i,flight(tower,j),'dorm')

function nearRun(p,stand,surface){
  if(!p||p.flying||p.swimming||Math.abs(p.y)<.235)return null
  let best=null,score=1
  for(const run of flights){
    const {from,to,x0,x1,z0,z1,points}=run
    if(p.y<run.low||p.y>run.high||Math.abs(p.y-from)<.216||Math.abs(p.y-to)<.216||
      p.x<x0||p.x>x1||p.z<z0||p.z>z1)continue
    // Project onto the occupied leg, not the other side of the railing.
    for(let j=1;j<points.length;j++){
      const a=points[j-1],b=points[j],dx=b.x-a.x,dz=b.z-a.z
      const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)))
      const x=a.x+dx*t,z=a.z+dz*t,offset=Math.hypot(p.x-x,p.z-z)
      if(offset>.86||offset>=score)continue
      const y=surface(x,z,a.y+(b.y-a.y)*t+.63)
      const cost=offset+1.5*Math.abs(y-p.y)
      if(cost>=score||Math.abs(y-p.y)>.39)continue
      // A landing can sit next to another space on the same level.
      // Require the short lateral approach to stay on solid, open floor.
      let ok=true,last=p.y
      const n=Math.max(1,Math.ceil(offset/.095))
      for(let s=1;s<=n;s++){
        const u=p.x+(x-p.x)*s/n,v=p.z+(z-p.z)*s/n,h=surface(u,v,last+.39)
        if(Math.abs(h-last)>.42||!stand(u,v,h,.43)){ok=false;break}
        last=h
      }
      if(ok&&Math.abs(last-y)<.13){
        score=cost
        best={run,point:{x,y,z},index:j-1+t}
      }
    }
  }
  return best
}
function between(points,i,j){
  return i<=j?points.slice(Math.floor(i)+1,Math.ceil(j)):
    points.slice(Math.floor(j)+1,Math.ceil(i)).reverse()
}
// Stop on the intended side of a nosing. A location immediately after
// a step can be within the arrival tolerance of the *previous* height.
// Approach it from 5 cm inside the destination cell, never past a rail.
function arrival(p,stand,surface){
  const inside=v=>Math.max(Math.round(v*4)/4-.07,Math.min(Math.round(v*4)/4+.07,v))
  const x=inside(p.x),z=inside(p.z)
  if(x===p.x&&z===p.z)return []
  const y=surface(x,z,p.y+.2)
  if(Math.abs(y-p.y)>.105||!stand(x,z,y,.39))return []
  return [{x,z,y}]
}
function gates(p,hit){
  if(!hit)return [{end:p,way:[],distance:0}]
  const {run:{points},point,index}=hit
  return [0,points.length-1].map(i=>{
    const end=points[i],way=[point,...between(points,index,i),end]
    let distance=0,prev=p
    for(const q of way){
      distance+=Math.hypot(q.x-prev.x,q.z-prev.z,q.y-prev.y)
      prev=q
    }
    return {end,way,distance}
  })
}
export function onStairs(a,b,stand,surface,ordinary){
  const left=nearRun(a,stand,surface),right=nearRun(b,stand,surface)
  if(!left&&!right)return null
  const finish=right?[...arrival(b,stand,surface),b]:[b]
  if(left&&left.run===right?.run)
    return [left.point,...between(left.run.points,left.index,right.index),right.point,...finish]
  const exits=[]
  for(const l of gates(a,left))for(const r of gates(b,right)){
    const d=Math.hypot(l.end.x-r.end.x,l.end.z-r.end.z)
    exits.push({l,r,cost:d+3*Math.abs(l.end.y-r.end.y)+l.distance+r.distance})
  }
  for(const {l,r}of exits.sort((a,b)=>a.cost-b.cost)){
    const middle=ordinary(l.end,r.end)
    if(middle)return [...l.way,...middle,...(right?[...r.way.slice(0,-1).reverse(),...finish]:[])]
  }
  return null
}
