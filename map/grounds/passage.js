import { floorGraph } from '../../src/floorGraph.js'
import { channel } from './banks.js'

// A metre graph misses narrow paths between courtyard plantings and between
// badminton nets. Use the same quarter-metre flight of samples as the rooms.
// Ice is a separate layer, with a ceiling test at the underside of the bridge.
const strips=[
  [151,-2,83,37,.35,.78],
  [76,-34,52,26,-.43,1.01],
  [88,-245,57,32,-.48,.62],
  // Narrow ground-floor returns lost in the one-metre street graph.
  [58,-99,11,4,.24,.54],
  [99,-80,12,5,.24,.54],
  // Offset openings in the east gallery turn twice through a screen wall.
  // The 1 m street graph misses the half-metre turns in the vestibules.
  [113,-65,23,58,.20,1.34],
]
const inside=([x,z,w,d,ceiling,depth],p)=>
  p.x>x+.25&&p.x<x+w-.25&&p.z>z+.25&&p.z<z+d-.25&&
  p.y<=ceiling+.03&&p.y>=ceiling-depth
export function localPassage(stand,surface){
  const maps=new Map()
  return (a,b,ice=false)=>{
    const area=ice ? strips[2] : strips.find(s=>inside(s,a)&&inside(s,b))
    if(!area || !inside(area,a)||!inside(area,b))return null
    const [x,z,w,d,h,depth]=area
    if(!maps.has(area))maps.set(area,floorGraph(stand,surface,x,z,4*w,4*d,()=>h,depth))
    return maps.get(area).path(a,b)
  }
}
export const underBridge=p=>inside(strips[2],p)&&channel(p.x,p.z)!==undefined
