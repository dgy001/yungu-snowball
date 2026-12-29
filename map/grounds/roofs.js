import {airLeg,leaveRoof} from './freeLandings.js'
// The membrane over the outdoor courts has curved spans. The load-bearing
// trusses below it, the roof itself and the courts are three separate levels.
import { floorGraph } from '../../src/floorGraph.js'
import { canStand, surface } from '../../src/motion.js'

const areas = [
  { name:'屋顶花园', x:8,z:-128,w:58,d:36, bottom:23,top:24.12, deck:[36,-112], outside:[36,-127], height:27 },
  { name:'球馆屋顶', x:68,z:0,w:82,d:68, bottom:7.4,top:14.5, deck:[100,33], outside:[65,33], height:14 },
]
export function roofAt(p) {
  return areas.find(r=>p.y>r.bottom && p.y<r.top && p.x>r.x && p.x<r.x+r.w && p.z>r.z && p.z<r.z+r.d)
}
export function roofRoute(r,a,b) {
  r.graph ??= floorGraph(canStand,surface,r.x,r.z,r.w*4,r.d*4,()=>r.top,r.top-r.bottom)
  return r.graph.path(a,b)
}

// Ground-only searches must never route bots through a ceiling. Player
// guidance connects two real walking paths with a marked open-air segment.
export function guidedRoute(a,b,walk) {
  return connected(a,b,walk)??leaveRoof(a,b,(p,q)=>connected(p,q,walk))
}
function connected(a,b,walk) {
  const start=roofAt(a), end=roofAt(b)
  if (start===end) return walk(a,b)
  const at=([x,z])=>({x,z,y:surface(x,z)})
  const from=at(start ? start.deck : end.outside)
  const to=at(end ? end.deck : start.outside)
  const before=walk(a,from), after=walk(to,b)
  if (!before || !after) return null
  const y=start && end ? 32 : (start || end).height
  return [...before, ...airLeg(from,to,y),
    ...after.filter(p=>Math.hypot(p.x-to.x,p.z-to.z)>.02)]
}
