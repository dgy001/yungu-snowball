import {touchesRoofRail} from '../map/teaching/roofThresholds.js'
import {betweenTerraces,changeAtEntry} from '../map/teaching/terraceLinks.js'
import {storeys as heights} from '../map/teaching/stairAccess.js'
import {clubRoute} from '../map/teaching/clubRoute.js'
import { readingRoute } from '../map/teaching/readingRoute.js'
import { towers, residenceFloor } from '../map/residence/routes.js'
import { floorGraph } from './floorGraph.js'
import { stairways } from './stairways.js'
import { len } from './core.js'


const stairs = stairways.map(({ pts }) => pts.map(([x, z, y]) => ({ x, y, z })))
// The two enclosed headhouses are 70 cm above the outside walking
// surface. The last indoor landing still belongs to its own stair.
const outsideRoof=p=>p.y>22.8 && p.y<23.69 && p.x>60 && p.x<149 && p.z> -88 && p.z< -6
const floor = (p) => outsideRoof(p) ? heights.length-1 : heights.findIndex((y) => Math.abs(p.y - y) < 0.44)
const join = (a, b) => (a && b ? [...a, ...b] : null)
export function upstairs(stand, surface, dorm, trail) {
  const levels = new Map()
  let roof
  function path(a, b, h) {
    if(h===heights.at(-1)&&(outsideRoof(a)||outsideRoof(b))){
      // Allow for axis-ordered sprint steps when turning past the
      // handrails. This clearance is for navigation only.
      roof??=floorGraph((x,z,y,r)=>!touchesRoofRail(x,z,y,.14)&&stand(x,z,y,r),
        surface,59,-89,365,337,()=>24.03,1.24)
      return roof.path(a,b)
    }
    if (!levels.has(h))
      levels.set(
        h,
        floorGraph(stand, surface, -10, -234, 704, 940, () => h + 0.28, 0.65),
      )
    return levels.get(h).path(a, b)
  }
  const gallery=readingRoute(stand,surface,path,ordinary)
  const club=clubRoute(stand,surface,path,ordinary)
  return (a,b)=>club(a,b)??gallery(a,b)??ordinary(a,b)
  function ordinary(a,b){
    const da = residenceFloor(a) > 0,
      db = residenceFloor(b) > 0
    if (da && db) return dorm.path(a, b)
    if (da || db) {
      const upper = da ? a : b,
        exit = da ? b : a
      const entrances = towers.map((t) => ({ x: t.lobby[0], z: t.lobby[1], y: 0.143 }))
      const cost = (t) => len(upper, t) + len(exit, t)
      for (const p of entrances.sort((a, b) => cost(a) - cost(b))) {
        const route = da ? join(dorm.path(a, p), trail(p, b)) : join(trail(a, p), dorm.path(p, b))
        if (route) return route
      }
      return null
    }
    const f = floor(a),
      g = floor(b)
    if (f === g && f > 0) {
      const direct=path(a,b,heights[f])
      return direct ?? (f===heights.length-1 ? betweenTerraces(a,b,path) : null)
    }
    const down = f > g,
      high = down ? a : b,
      low = down ? b : a
    if ((low.y > 1 && floor(low) < 0) || floor(high) < 1) return null
    const options = []
    for (const line of stairs) {
      const i = line.findIndex((p) => p.y === heights[Math.max(0, floor(low))])
      const k = line.findIndex((p) => p.y === heights[floor(high)])
      if (i < 0 || k <= i) continue
      const start = i === 0 ? i : i + 1,
        end = k + 1
      if (!line[end]) continue
      const steps = line.slice(start, end + 1)
      const score = len(low, steps[0]) + len(high, steps.at(-1))
      options.push({ score, steps })
    }
    for (const { steps } of options.sort((u, v) => u.score - v.score)) {
      if (down) steps.reverse()
      const first = steps[0],
        last = steps.at(-1)
      const before = f > 0 ? path(a, first, heights[f]) : trail(a, first)
      if (!before) continue
      const after = g > 0 ? path(last, b, heights[g]) : trail(last, b)
      if (after) return [...before, ...steps.slice(1), ...after]
    }
    if (floor(high)===heights.length-1 && floor(low)<=0)
      return changeAtEntry(a,b,ordinary)
    return null
  }
}
