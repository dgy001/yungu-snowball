// Floor 1. Doorways are open across x=102.98–107.75 and 111.38–116.15.
// The raised window sill begins east of the next pier. Only this run can
// take the two-person booths in the school fly-through (02:08–02:17).
export const boothX=[119.717,122.067,124.417,128.216,130.566]
export const seatZ=-97.7, seatWidth=.64
// The exported return units overlap the end tables by 12–15 cm. Fit
// three units in the west bay and one in the east bay. Keep the surveyed
// passage across x=92.354–93.920 in front of the original pier.
export const originalX=[90.1115,92.3615,94.6115,96.8615]
export const returnX=[88.342,89.842,91.342,95.485]
export const returnScale=x=>x<92?.95:1
export const returnZ=-97.667
export const oldReturnZ=i=>-96.4275+i*.004375
export const cabinetCuts=originalX.flatMap(x=>[
  {type:'cut',min:[x-.899,.009,-96.801],max:[x+.899,1.454,-96.439]},
  // Preserve the table edges, chair backs and feet in the two shared cells.
  {type:'cut',min:[x-.899,.8,-96.33],max:[x+.899,1.454,-95.911]}
])
// The coarse cells touched both the old cabinet toe kick and the end
// of the chair row. Only clear surveyed gaps between the chairs.
for (const [a,b] of [[89.59,90.11],[91.93,92.4],[94.31,94.79],[96.72,97.86]])
  cabinetCuts.push({type:'cut',min:[a,.008,-96.33],max:[b,.817,-95.909]})
export {drift,windows,worktops} from './servingPlan.js'
// Measured faces of the two lines of piers. The first north pier is
// offset. The end piers have no projecting 18 mm facing panels.
export const piers=[
  [84.337,-83.621],[92.737,-83.605],[101.137,-83.588],[109.537,-83.572],[117.937,-83.556],[126.337,-83.537],
  [84.253,-92.021],[92.753,-92.005],[101.153,-91.988],[109.553,-91.972],[117.953,-91.956],[126.353,-91.937]
].map(([x,z],i)=>({x,z,dark:i%6===1||i%6===4,depth:i%6===5?.4:.418}))
// The tour shows an oak screen in line with the front row of piers.
// The spans are fitted to this floor. Leave gaps at the transverse aisles
// and keep the window recesses, mullions and the serving queue independent.
// Offset the 194 mm core slightly to the servery side of each 800 mm
// pier so the original chairs still have an approach on the dining side.
export const screens=[
  [84.737,92.337],[93.137,96.59],
  [101.537,104.655],[108.062,109.137],[109.937,113.205],
  [115.815,117.537],[118.337,122.17]
].map(([a,b])=>({a,b,x:(a+b)/2,z:-83.5}))
export function hallVolumes(){
  const out=[]
  const solid=(x,z,w,d,y,h)=>out.push({type:'collider',min:[x-w/2,y,z-d/2],max:[x+w/2,h,z+d/2]})
  for(const {x,z}of piers)solid(x,z,.716,.716,.012,3.55)
  for(const {a,b,x,z}of screens)solid(x,z,b-a,.194,.005,1.064)
  for(const x of returnX)solid(x,returnZ+.035,1.55*returnScale(x),.673,.009,1.338)
  for(const x of boothX){
    for(const s of [-1,1]){
      solid(x+s*.829,seatZ,.617,seatWidth,0,.488)
      solid(x+s*1.047,seatZ,.189,seatWidth,.448,1.105)
    }
    solid(x,seatZ,.756,.613,.687,.754)
    solid(x,seatZ,.102,.11,0,.699)
  }
  return out
}
