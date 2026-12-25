// The high school film, 00:57–00:58 and 02:23. Position along this
// measured run is approximate. Only the two legible door numbers are used.
// The room index is internal. Do not assign new names to navigation or AI.
import {leaves,niches} from './leafPlan.js'
import {stories,local} from './washPlan.js'
import {upperWing} from './upperPlan.js'
import {allStorage} from './storage.js'
import {bankLayout} from './hallStorage.js'
const pair=new Map([[40,0],[41,1]])
export function filmedSign(f,i){
  return f===3?pair.get(i):undefined
}
export const panelStyle=(f,i)=>f===3&&i===40?0:
  upperWing(f,i)?1+(f*3+i)%3:4+(i+f)%2

// 01:37–01:40 reverse shot: the paired leaves are parked against the
// cheeks of a single beech return. Fit a closed head between the surveyed
// hinge lines, with the two numbers facing in opposite directions.
// Keep the glass transoms and the full width of both door openings clear.
export const caps=niches.flatMap(([f,i,j,x])=>{
  if(f!==3||i<38||i>42)return []
  const adjacent=(k,side)=>leaves.find(([g,n,,,s])=>g===f&&k===n&&side===s)
  const [,,,z,,left,w]=adjacent(i,1)
  const [,,,z2,,right,w2]=adjacent(j,-1)
  const faces=[filmedSign(f,i)??2,filmedSign(f,j)??2]
  return [{i,x:(right+left)/2,y:stories[f],z:Math.max(z,z2)+.013,
    d:Math.min(w,w2)-.026,w:right-left+.042,variant:faces[0]*3+faces[1]}]
})
// The only explicit name in baseline campus.names is L4-South-C01.
const southSigns=[[76.879,-28.295],[83.179,-28.283]]
export function corridorSolids(){
  const out=[]
  const add=(x,y,z,w,h,d)=>out.push({type:'collider',min:[x-w/2,y,z],max:[x+w/2,y+h,z+d]})
  for(const [x,z]of southSigns)add(x,16.845,z,.676,.221,.046)
  for(const {x,y,z,d,w} of caps)add(x,y+2.157,z,w,1.035,d)
  // Top half of the class bulletin above the two open shelf bays.
  for(const [f,i,,x,z,w] of niches){
    add(x,stories[f]+.77,z+.041,w,1.352,.031)
  }
  return out
}
export function corridorDisplay(place){
  for(const [x,z]of southSigns)place('southNumber',0,x,16.955,z,0)
  for(const {x,y,z,d,w,variant} of caps)place('hallHead',variant,x,y,z,0,1,w,d)
  for(const [f,i,,x,z,w] of niches){
    place('classNews',panelStyle(f,i),x,stories[f],z,0,1,w)
    if((i+f)%3===1&&!(f===3&&i===40))
      place('shelfBooks',0,x,stories[f],z,0,1,w)
  }
  // Groups of actual displays, not a fresh overlay on every window.
  // The sign goes on a cabinet door, never bridges two adjacent doors.
  for(const [kind,f,i,x,z,q,n] of allStorage){
    if(kind!=='bank'||q!==3||x<83||x>135||z< -80||z> -71||f<1)continue
    const {pitch,columns,low,height}=bankLayout(f,i,x,n)
    const featured=f===3&&[952,831,954].includes(i)
    const scale=low?1:height/1.642, step=(low?.407:.515)*scale
    const sheets=featured?Math.floor(columns*.59):Math.ceil(columns*.104)
    for(let j=0;j<sheets;j++){
      const k=(j*(columns%5===0?3:5)+Math.floor(x)+i+f)%columns
      if(j&&k===(Math.floor(x)+i+f)%columns)break
      const tier=low?1:(j+f+i)%2+1
      const [a,b]=local(x,z,q,.468,(k+.5-columns/2)*pitch)
      const y=stories[f]+(low?.059:.067)*scale+step*(tier+.49)
      const id=(i+j*7+f+Math.floor(x)+Math.floor(j/7)*4)%8
      place('lockerWork',id,a,y,b,q,step,1,pitch)
    }
  }
}
