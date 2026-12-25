import {roofDoors} from './roofThresholds.js'
import {seatAisles,eastReturn} from './aisleSteps.js'
import {courtSteps} from '../sports/stairMarks.js'
import {lowRuns} from './lowSteps.js'

// These short flights are already joined by the hall, parking and court
// graphs. Show the descent where the player stands, never through a slab.
const pair=([x,z,y,u,v,h])=>[{x,z,y},{x:u,z:v,y:h}]
const stage=[
  [33.6,-104.79,-3.682,35.25,-104.79,-4.282],
  [33.6,-115.90,-3.682,35.25,-115.90,-4.282],
].map((run,i)=>({id:'stage'+i,name:'剧场舞台侧梯',points:pair(run)}))
const lower=[
  [24.55,-104.11,-3.732,24.55,-105.88,-4.232],
  [24.55,-116.62,-3.732,24.55,-114.8,-4.232],
  [63.44,-85.42,-4.232,61.72,-85.42,-4.857],
  [85.1,-90.29,-4.232,85.1,-86.94,-5.482],
].map((run,i)=>({id:'b1return'+i,name:i<2?'剧场后侧台阶':'地库连接梯',points:pair(run)}))
function mark({id,name,points},down=true){
  return {id,name,points,entry:points[0],down,short:true}
}
const surface=lowRuns.filter(s=>s.section!=='service').map(s=>mark(s,false))
const lowerMap=[...lower.map(s=>mark(s)),...lowRuns.filter(s=>s.section==='service').map(s=>mark(s,false))]
const general=[...surface,...courtSteps.map(s=>mark(s))]
const theatre=[...surface,...stage.map(s=>mark(s)),...seatAisles.map(s=>mark(s))]
const roofSymbols=roofDoors.map(r=>mark(r))
const sportsLower=[...lowerMap,mark(eastReturn)]
export const shortFlights=[...lowRuns,...courtSteps,...stage,...lower]
export function shortSymbols(floor,dorm,basement,hall,sportsBasement=false){
  if(basement)return sportsBasement?sportsLower:lowerMap
  if(dorm<0&&floor===5)return roofSymbols
  if(dorm>=0||floor!==0)return []
  return hall?theatre:general
}
