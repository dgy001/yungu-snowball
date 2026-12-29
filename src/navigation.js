import {alignEndDoors} from '../map/grounds/groundDoors.js'
import { southRoutes, beyondSurvey } from '../map/grounds/southRoute.js'
import { aroundFir, throughFir } from './festival.js'
import {localStairs} from '../map/teaching/lowRoutes.js'
import {lowSection} from '../map/teaching/lowSteps.js'
import {onStairs} from '../map/teaching/stairAccess.js'
import {onExhibit} from '../map/teaching/exhibitionPlan.js'
import {exhibitionRoute} from '../map/teaching/exhibitionRoute.js'
import { localPassage, underBridge } from '../map/grounds/passage.js'
import { shortLanding, terraceRoute } from '../map/teaching/landingsLocal.js'
import { onWalk } from '../map/grounds/promenade.js'
import { teachingAisles, sideAisles } from '../map/teaching/aisles.js'
import { coords, straight, groundPoint } from '../map/grounds/walkways.js'
import { roofAt, roofRoute, guidedRoute } from '../map/grounds/roofs.js'
import {rainGrade} from '../map/sports/rainFloor.js'
import { sportLevel } from '../map/sports/levels.js'
import { upstairs } from './links.js'
import { cellarLevel, campusDescents, sublevelRoutes } from '../map/teaching/sublevel.js'
import { hallRoutes, inTheatre, gates } from '../map/teaching/theatre.js'
import { localRoutes, residenceFloor } from '../map/residence/routes.js'
import { wing, schoolRoutes } from './classrooms.js'
import { len } from './core.js'
import { canStand, surface } from './motion.js'
// A shared flow field lets the group follow a moving player through ground-level passages.
import { grid, paths } from '../.cache/edges.js'
const stride = 300
const cell = (x, z) => Math.round(x + 50) + Math.round(z + 250) * stride
function directions(goal, paths = grid) {
  const dist = new Uint16Array(grid.length),
    queue = new Int32Array(grid.length)
  const start = cell(goal.x, goal.z)
  // A diner standing beside a pier can round to a grid point inside the
  // screen, or on its opposite side. Seed the route on the accessible side.
  const checkEnd=paths!==grid && goal.x>=75 && goal.x<=135 && goal.z>=-99 &&
    goal.z<=-76 && Math.abs(goal.y)<.45
  let back = 0
  for (let r = 0; r <= 6 && !back; r++)
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        const s = start + j * stride + i
        if (paths[s] && (!checkEnd || (r<=2 && straight(coords(s),goal)))) {
          dist[s] = 1
          queue[back++] = s
        }
      }
  for (let h = 0; h < back; h++) {
    const at = queue[h],
      bits = paths[at]
    for (let j = 0; j < 4; j++) {
      const k = at + [1, stride, -1, -stride][j]
      // The cost field grows from the goal. On a step or a sloping bank
      // only an edge leading back to this cell can shorten the route.
      if (paths===grid ? !(bits & (1 << j)) : !(paths[k] & (1 << (j ^ 2)))) continue
      if (!dist[k]) {
        dist[k] = dist[at] + 1
        queue[back++] = k
      }
    }
  }
  return dist
}
export const dormRoutes = localRoutes(canStand, surface)
export const rooms = schoolRoutes(
  (x, z, y) => canStand(x, z, y, 0.37) && Math.abs(surface(x, z, y + 0.33) - y) < 0.35,
)
export const theatre = hallRoutes(canStand, surface)
export const lowerRoutes = sublevelRoutes(canStand, surface)
function staircase(a, b) {
  const rising = cellarLevel(a),
    top = rising ? b : a,
    bottom = rising ? a : b
  if (Math.abs(top.y) > 0.55 && !sportLevel(top)) return null
  const score = (r) => len(r[0], top) + len(r.at(-1), bottom)
  for (const steps of [...campusDescents].sort((p, q) => score(p) - score(q))) {
    const approach = rising ? groundPath(steps[0], top) : groundPath(top, steps[0])
    if (!approach) continue
    const basement = rising
      ? lowerRoutes.path(bottom, steps.at(-1))
      : lowerRoutes.path(steps.at(-1), bottom)
    if (!basement) continue
    return rising
      ? [...basement, ...steps.slice(0, -1).reverse(), ...approach]
      : [...approach, ...steps.slice(1), ...basement]
  }
  return null
}
const upperPath = upstairs(canStand, surface, dormRoutes, trail)
const exhibit=exhibitionRoute(canStand,surface,findTrail)
const lowRoutes=localStairs(canStand,surface,trail)
const travelSouth=southRoutes(canStand,surface,trail)
export function trail(a,pin){
  if(a.fir)return aroundFir(a,trail({...a,fir:false},pin))
  if(!pin)return null
  if(beyondSurvey(a)||beyondSurvey(pin))return travelSouth(a,pin)
  if(lowSection(a)||lowSection(pin))return lowRoutes(a,pin)
  if(onExhibit(a)||onExhibit(pin))return exhibit(a,pin)
  const path=onStairs(a,pin,canStand,surface,findTrail)??findTrail(a,pin)??terraceRoute(a,pin,trail)
  return alignEndDoors(a,path,straight)
}
function findTrail(a, pin) {
  if (!pin) return null
  const roof=roofAt(a)
  if (roof || roofAt(pin)) return roof && roof===roofAt(pin) ? roofRoute(roof,a,pin) : null
  if ((a.y > 1 && !onWalk(a)) || (pin.y > 1 && !onWalk(pin))) {
    const floor = wing(a)
    if (floor !== -1 && floor === wing(pin)) {
      const room = rooms.path(a, pin, floor)
      if (room) return room
    }
    return upperPath(a, pin) ?? shortLanding(a,pin)
  }
  const inside = inTheatre(a),
    toHall = inTheatre(pin)
  if (inside && toHall) return theatre.path(a, pin)
  if (cellarLevel(a) && cellarLevel(pin)) return lowerRoutes.path(a, pin)
  if ((!inside && cellarLevel(a)) || (!toHall && cellarLevel(pin))) return staircase(a, pin)
  if ((inside || toHall) && (pin.y < -0.25 || a.y < -0.25)) {
    const inner = inside ? a : pin,
      outer = inside ? pin : a
    if (Math.abs(outer.y) > 1 && !sportLevel(outer)) return null
    for (const gate of [...gates].sort((a, b) => len(outer, a) - len(outer, b))) {
      const innerPath = inside ? theatre.path(inner, gate) : theatre.path(gate, inner)
      if (!innerPath) continue
      const outerPath = inside ? groundPath(gate, outer) : groundPath(outer, gate)
      if (outerPath) return inside ? [...innerPath, ...outerPath] : [...outerPath, ...innerPath]
    }
    return null
  }
  if (pin && residenceFloor(a) >= 0 && residenceFloor(pin) >= 0) {
    const local = dormRoutes.path(a, pin)
    if (local) return local
  }
  return groundPath(a, pin)
}
const passage = localPassage(canStand,surface)
const wings = sideAisles(canStand,surface,streetPath)
const groundAisle = (a,b) => streetPath(a,b) ?? wings(a,b)
const aisles = teachingAisles(canStand,surface,groundAisle)
function groundPath(a, pin) {
  if(underBridge(a)&&underBridge(pin)){
    const ice=passage(a,pin,true)
    if(ice)return ice
  }
  return groundAisle(a,pin) ?? passage(a,pin) ?? aisles(a,pin)
}
function streetPath(a, pin) {
  if (straight(a, pin)) return [pin]
  const cost = directions(pin, paths)
  let cur = cell(a.x, a.z),
    start = cur,
    score = Infinity
  for (let i = -2; i <= 2; i++)
    for (let j = -2; j <= 2; j++) {
      const n = start + i * stride + j
      if (!cost[n]) continue
      const p = coords(n),
        s = cost[n] + len(a, p) * 1.3
      if (s < score && straight(a, p)) {
        score = s
        cur = n
      }
    }
  if (!isFinite(score)) return null
  const raw = [coords(cur)]
  while (cost[cur] > 1) {
    const next = [1, stride, -1, -stride]
      .map((d, i) => (paths[cur] & (1 << i) ? cur + d : -1))
      .filter((k) => cost[k] === cost[cur] - 1)
      .sort((i, j) => len(coords(i), pin) - len(coords(j), pin))[0]
    if (next === undefined) return null
    raw.push(coords(next))
    cur = next
  }
  if (len(raw.at(-1), pin) > 2.2 || !straight(raw.at(-1), pin)) return null
  raw.push(pin)
  let prev = a
  const result = []
  for (let i = 0; i < raw.length; ) {
    let j = i
    if (!straight(prev, raw[j])) return null
    while (j + 1 < raw.length && j - i < 40 && straight(prev, raw[j + 1])) j++
    result.push(raw[j])
    prev = raw[j]
    i = j + 1
  }
  return result
}
export function updateTrail(g) {
  const a = g.me,
    p = g.pin
  if (
    p &&
    !a.out &&
    (beyondSurvey(a) || beyondSurvey(p) || lowSection(a) || lowSection(p) || (a.y < -0.4 && !sportLevel(a)) ||
      a.y > 1 ||
      (p.y < -0.4 && !sportLevel(p)) ||
      p.y > 1 ||
      g.way?.row === 'indoor')
  ) {
    const q = g.way
    const pts = q?.points
    let offRoute = false
    if (pts?.length && !(pts[0].air && a.flying) && g.t - q.t > 1.2) {
      const start = q.prev || q,
        dest = pts[0],
        u = dest.x - start.x,
        v = dest.z - start.z
      const t = Math.max(
        0,
        Math.min(1, ((a.x - start.x) * u + (a.z - start.z) * v) / (u * u + v * v || 1)),
      )
      offRoute = Math.hypot(a.x - start.x - t * u, a.z - start.z - t * v) > 2.25
    }
    if (
      !q ||
      q.pin !== p ||
      q.row !== 'indoor' ||
      offRoute ||
      (!pts && g.t - q.t > 1.5 && len(q, a) > 0.6)
    ) {
      g.way = { row: 'indoor', pin: p, t: g.t, x: a.x, z: a.z, points: guidedRoute(a, p, trail) }
    }
    const points = g.way.points
    while (points?.length>1) {
      const q=points[0], d=len(a,q)
      const reached=q.air==='rise' ? a.y>=q.y-.3 :
        q.air==='cross' ? d<.9 :
        q.air==='land' ? d<1.5 && !a.flying && Math.abs(a.y-q.y)<.65 :
        d<.4 && Math.abs(a.y-(q.y ?? 0))<.65
      if (!reached) break
      g.way.prev=points.shift()
    }
    return
  }
  if (!p || a.out) {
    g.way = null
    return
  }
  const q = g.way
  if (!q || q.pin !== p || q.row !== 'ground' || g.t - q.t > 1.75 || len(q, a) > 7) {
    g.way = { row: 'ground', pin: p, x: a.x, z: a.z, t: g.t, points: trail(a, p) }
  }
  const pts = g.way.points
  if (!pts) return
  while (pts.length > 1 && len(a, pts[0]) < 1.55 && (!a.fir || !throughFir(a,pts[1],.29)) && straight(a, pts[1])) pts.shift()
}
export function routeGround(g, a, dest) {
  if(beyondSurvey(a)||beyondSurvey(dest)){
    let path=a.southPath
    if(!path||len(path,dest)>2||g.t>path.until)
      path=a.southPath={x:dest.x,z:dest.z,until:g.t+1.4,points:trail(a,dest)}
    const pts=path.points
    if(!pts?.length)return null
    while(pts.length>1&&len(a,pts[0])<.39)pts.shift()
    const d=Math.max(.1,len(a,pts[0]))
    return [(pts[0].x-a.x)/d,(pts[0].z-a.z)/d]
  }
  if (!g.path || len(g.path, dest) > 4 || g.t > g.path.until) {
    g.path = { x: dest.x, z: dest.z, until: g.t + 1.8, dist: directions(dest) }
  }
  const dist = g.path.dist
  const k = cell(a.x, a.z)
  let best = Infinity,
    dx = 0,
    dz = 0
  for (let u = -1; u <= 1; u++)
    for (let v = -1; v <= 1; v++) {
      const cost = dist[k + u + v * stride],
        next=groundPoint(Math.round(a.x)+u, Math.round(a.z)+v),
        x=next.x-a.x, z=next.z-a.z
      if (!cost || cost>=best)continue
      if(rainGrade(a.x,a.z)!==undefined || rainGrade(next.x,next.z)!==undefined){
        if(!straight(a,next))continue
      }else if(!canStand(a.x + x * .5, a.z + z * .5, 0)) continue
      dx = x
      dz = z
      best = cost
    }
  if (best === Infinity) return null
  const d = Math.hypot(dx, dz) || 1
  return [dx / d, dz / d]
}
