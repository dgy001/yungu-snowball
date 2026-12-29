import {basins} from './theatreWash.js'
import {insideReadingBay} from './folioPlan.js'
import {inClub} from './clubPlan.js'
import {onClubStair} from './clubRoute.js'
import {commons} from './commonsPlan.js'
import {learningAreas,titles} from './learningAreas.js'
import {classrooms} from '../../src/classrooms.js'
import {changes,infill,roomUses} from './roomUse.js'
import { stations, profiles, stories } from './washPlan.js'
import { clouds } from './surveyFittings.js'
import { galleries } from './ceilingPlan.js'

// Use the footprint on the occupied floor before falling back to a distant
// landmark. No school room numbers or subjects are inferred from a desk.
const byFloor=stories.map(()=>[])
// The last bay already has desks in the source mesh. Its missing label
// previously fell through to the generic indoor corridor.
byFloor[0].push([42.804,-169.335,1,0,0,8.2,4.03,'普通教室'])
for(const [f,x,z]of basins)byFloor[f].push([x,z,0,1,0,1.76,.79,'洗手区'])
for(const [f,x,z,q,i] of stations){
  const [width]=profiles[i]
  const c=Math.cos(q*Math.PI*.5),s=Math.sin(q*Math.PI*.5)
  // On the east wing stop at the first urinal partition, immediately
  // behind the two positions at the trough. Do not label the next row.
  const reach=i===0?3.82:i===1?3.05:i===7?1.18:2.46
  byFloor[f].push([x,z,c,s,-reach,.04,width,'洗手区'])
}
// The southern approach enters through a curved screen. Its outside
// face is public circulation. Clip the inside return to the door jamb,
// then join the passage behind the basin to the two rows of stalls.
for(const f of [1,2,3]){
  byFloor[f].push([75.91,-154.87,1,0,0,1.42,1.47,'卫生间'])
  byFloor[f].push([74.16,-156.59,1,0,0,3.18,.62,'卫生间'])
}
// The floor-specific wall runs include the circulation between stall rows.
const washroomWalls=[
  [[-8.12,-228.8,-2.25,-218.32]],
  [[-8.11,-222.73,-1.78,-213.43],[-8.07,-152.64,0.42,-148.44],[71.83,-165.45,77.46,-161.46],[77.18,-158.97,84.47,-153.46],[59.11,-90.36,65.77,-76.65]],
  [[-8.14,-159.26,-4.76,-148.42],[71.91,-165.47,77.38,-161.48],[77.18,-158.97,84.47,-153.43],[59.09,-85.22,64.09,-73.86],[127.35,-41.36,134.8,-34.58]],
  [[-8.09,-159.33,-4.72,-148.45],[71.97,-165.47,77.36,-161.51],[77.28,-158.97,84.45,-153.31],[59.17,-85.2,64.05,-73.85],[127.35,-41.36,134.8,-34.58]],
  [[59.18,-90.36,65.75,-76.63],[127.35,-41.36,134.8,-34.58]],
]
for(const [f,walls] of washroomWalls.entries())for(const [x,z,u,v] of walls){
  byFloor[f].push([x,(z+v)/2,1,0,0,u-x,(v-z)/2,'卫生间'])
}
for(const [f,,label,[x,z,u,v]]of [...changes,...infill]){
  byFloor[f].push([x,(z+v)/2,1,0,0,u-x,(v-z)/2,label])
}
for(const [f,i,x,,z,,w,d] of clouds){
  if(roomUses.has(1000*f+i))continue
  // In the two wings above the sport hall the ceiling stops before the
  // window and the door reveal. Use the inner wall faces instead.
  const bay=f===2 ? [105,108,109].indexOf(i) : f===3 ? [56,57,58].indexOf(i) : -1
  if(bay>=0){
    byFloor[f].push([84.34+8.4*bay,-33.01+.016*bay,1,0,0,8.198,4.587,'普通教室'])
    continue
  }
  byFloor[f].push([x,z,1,0,-w/2,w/2,d/2,'普通教室'])
}
for(const room of classrooms){
  const floor=stories.indexOf(room.y)
  byFloor[floor].push([room.x,room.z-4.3,1,0,-4.09,4.09,4.211,'弹簧教室'])
}
// A single survey rectangle often ended at a column or the first change
// in the glazing line. Add returns inside the same walls, on that floor
// only. The room's activity follows its use if the furniture changes later.
const returns=new Map([
  [1086,[[131.197,-74.893,134.372,-73.143]]],
  [2046,[[72.574,-149.024,75.647,-148.061]]],
  [2117,[[67.438,-22.822,70.372,-20.076]]],
  [4010,[[66.41,-105.336,67.578,-103.267]]],
  [4051,[[102.325,-13.599,108.849,-13.009]]],
  [1023,[[59.317,-177.278,62.783,-174.122]]],
  [14,[[15.022,-211.478,17.28,-205.94]]],
  [2114,[[149.397,-18.96,156.481,-16.406]]],
  [2127,[[149.399,-16.131,156.446,-14.361]]],
  [2160,[[128.96,-22.58,133.6,-21.809]]],
  [3066,[[76.046,-22.832,92.864,-13.823],[77.662,-13.826,92.404,-12.913],
         [105.501,-13.925,125.672,-13.004],[117.824,-13.023,125.668,-11.974]]],
  [4006,[[21.775,-113.893,36.309,-110.835],[26.01,-114.286,32.682,-113.881]]],
  [4008,[[42.548,-110.837,53.748,-108.131]]],
  [4014,[[81.999,-88.675,84.374,-83.672]]],
  [4043,[[149.534,-18.975,156.47,-16.392],[151.096,-22.614,156.47,-18.973]]],
  [4056,[[149.534,-16.141,156.47,-14.449]]],
  [4170,[[128.96,-22.58,133.6,-21.809]]],
])
for(const [f,i,role,x,z,u,v]of learningAreas){
  const id=1000*f+i
  if(roomUses.has(id))continue
  for(const [a,b,c,d]of [[x,z,u,v],...returns.get(id)??[]]){
    byFloor[f].push([a,(b+d)/2,1,0,0,c-a,(d-b)/2,titles[role]])
  }
}
for(const {f,label,rect:[x,z,u,v]}of commons){
  byFloor[f].push([x,(z+v)/2,1,0,0,u-x,(v-z)/2,label])
}
// The high wing has a different slab height. A nearby ground-level point
// must not label its galleries as a garage or the third-floor courtyard.
for(const [f,x,z,u,v,tag] of [
  [1,92.714,-77.879,117.914,-72.697,'体能训练区'],
  [3,.35,-153.515,71.76,-150.926,'教学走廊'],
  [3,-2.87,-162.87,.35,-148,'教学走廊'],
  [3,55.05,-205.51,58.95,-153.61,'教学走廊'],
  [3,50.56,-205.53,57.13,-202.88,'教学走廊'],
  [3,59,-202.85,69.4,-198.67,'教学走廊'],
  [3,68.24,-205.44,72.03,-165.3,'教学走廊'],
  [2,19.74,-102.375,47.62,-97.914,'阅读区'],
  [2,47.63,-103.505,59.35,-101.994,'教学走廊'],
])byFloor[f].push([x,(z+v)/2,1,0,0,u-x,(v-z)/2,tag])
// The shared extension outside the folding glass is part of the gallery.
for(const {x,y,z}of classrooms){
  byFloor[stories.indexOf(y)].push([x,z+1.902,1,0,-4.18,4.18,1.976,'弹簧教室外廊'])
}
for(const [f,x,z,q,l,w] of galleries){
  byFloor[f].push([x,z,q?0:1,q?1:0,-l/2,l/2,w/2,'教学走廊'])
}
export function teachingLabel(p){
  if(p.z> -2||p.x>165||p.x< -11||p.z< -235)return
  if(insideReadingBay(p))return '学习中心阅读区'
  if(onClubStair(p))return '学院中心楼梯'
  if(Math.abs(p.y-5.8)<1.58&&inClub(p.x,p.z))return '旸谷学院中心'
  const f=stories.findIndex(h=>Math.abs(p.y-h)<1.58)
  if(f<0)return
  for(const [x,z,c,s,min,max,span,name]of byFloor[f]){
    const dx=p.x-x,dz=p.z-z
    const u=c*dx+s*dz
    if(u>=min&&u<=max&&Math.abs(c*dz-s*dx)<=span)return name
  }
}
