import { doorWings } from '../grounds/groundDoors.js'
import { floorGraph } from '../../src/floorGraph.js'

// Ground floor, northern teaching wings. Some 0.9 m doorways and desk aisles
// have no clear metre-grid line. Search the same 25 cm cells as upstairs,
// then rejoin the outdoor network in the atrium or the east passage.
const lobby = [[24,-188],[56,-181],[56,-160],[0,-184]].map(([x,z])=>({x,z,y:.018}))
const inside = p => p.x >= -10 && p.x <= 86 && p.z >= -233 && p.z <= -100 && Math.abs(p.y) < .34
const distance = (a,b) => Math.hypot(a.x-b.x,a.z-b.z)

export function teachingAisles(stand,surface,street) {
  let floor
  return function connect(a,b) {
    const from = inside(a), to = inside(b)
    if (!from && !to) return null
    floor ??= floorGraph(stand,surface,-11,-235,408,552,()=>.26,.62)
    if (from && to) return floor.path(a,b)
    const cost = p => distance(a,p) + distance(p,b)
    for (const p of lobby.slice().sort((u,v)=>cost(u)-cost(v))) {
      const outside = from ? street(p,b) : street(a,p)
      if (!outside) continue
      const local = from ? floor.path(a,p) : floor.path(p,b)
      if (local) return from ? local.concat(outside) : outside.concat(local)
    }
    return null
  }
}

// Both side wings of the gym have openings which fall between the metre
// grid lines. Connect locally to the same landing used by the street graph.
// Never connect across the sunken sports floor, or through dining glass.
export function sideAisles(stand,surface,street) {
  const wings=[
    ...doorWings,
    [57,-96,16,19,[[71.5,-81],[72,-91]]],
    [124,-84,14,26,[[132.25,-67.5],[131.5,-69.5]]],
  ]
  const inWing=([x,z,w,h],p)=>p.x>x+.35&&p.x<x+w-.35&&p.z>z+.35&&p.z<z+h-.35&&Math.abs(p.y)<.27
  const graphs=new Map()
  function path(area,a,b){
    const [x,z,w,h]=area
    if(!graphs.has(area))graphs.set(area,floorGraph(stand,surface,x,z,w*4,h*4,()=>.257,.57))
    return graphs.get(area).path(a,b)
  }
  return function connect(a,b){
    const from=wings.find(w=>inWing(w,a)),to=wings.find(w=>inWing(w,b))
    if(!from&&!to)return null
    if(from===to)return path(from,a,b)
    const exits=(area,p)=>area?area[4].map(([x,z])=>({x,z,y:surface(x,z,.25)})):[p]
    for(const l of exits(from,a))for(const r of exits(to,b)){
      const through=street(l,r)
      if(!through)continue
      const first=from?path(from,a,l):[],last=to?path(to,r,b):[]
      if(first&&last)return [...first,...through,...last]
    }
    return null
  }
}
