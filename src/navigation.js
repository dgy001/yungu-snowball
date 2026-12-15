import { diningZ, diningEdges } from '../map/dining/thresholds.js'
import { sportLevel, courtAt, inPool } from '../map/sports/levels.js'
import { upstairs } from './links.js'
import { aperture, cellarLevel, descents, sublevelRoutes } from '../map/teaching/sublevel.js'
import { hallRoutes, inTheatre, gates } from '../map/teaching/theatre.js'
import { localRoutes, residenceFloor } from '../map/residence/routes.js'
import { wing, schoolRoutes } from './classrooms.js'
import { len } from './core.js'
import { canStand, surface } from './motion.js'
import { refreshEdges } from './terrain.js'
// A shared flow field lets the group follow a moving player through ground-level passages.
import { grid, paths } from './paths.js'
const stride = 300
const cell = (x, z) => Math.round(x + 50) + Math.round(z + 250) * stride
function directions(goal, paths = grid) {
  const dist = new Uint16Array(grid.length),
    queue = new Int32Array(grid.length)
  const start = cell(goal.x, goal.z)
  let back = 0
  for (let r = 0; r <= 6 && !back; r++)
    for (let i = -r; i <= r; i++)
      for (let j = -r; j <= r; j++) {
        const s = start + j * stride + i
        if (paths[s]) {
          dist[s] = 1
          queue[back++] = s
        }
      }
  for (let h = 0; h < back; h++) {
    const at = queue[h],
      bits = paths[at]
    for (let j = 0; j < 4; j++) {
      if (!(bits & (1 << j))) continue
      const k = at + [1, stride, -1, -stride][j]
      if (!dist[k]) {
        dist[k] = dist[at] + 1
        queue[back++] = k
      }
    }
  }
  return dist
}
// Player navigation follows the same walls as movement. Only join corners if
// all samples along the shortcut have clearance at ground level.
const coords = (i) => {
  const x = (i % stride) - 50,
    z = diningZ(x, Math.floor(i / stride) - 250)
  return { x, z, y: courtAt(x, z) || inPool(x, z) ? surface(x, z, 0.24) : 0 }
}
function straight(a, b) {
  const n = Math.max(1, Math.ceil(len(a, b) * 6))
  for (let i = 1; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    const y = surface(x, z, 0.24)
    if ((y < -0.44 && !courtAt(x, z) && !inPool(x, z)) || !canStand(x, z, y, 0.44)) return false
    if (
      n > 10 &&
      (!canStand(x + 0.05, z, y, 0.44) ||
        !canStand(x - 0.05, z, y, 0.44) ||
        !canStand(x, z + 0.05, y, 0.44) ||
        !canStand(x, z - 0.05, y, 0.44))
    )
      return false
  }
  return true
}
refreshEdges(
  grid,
  paths,
  (x, z, y) => canStand(x, z, y) && (!aperture(x, z) || surface(x, z, 0.24) > -0.44),
  straight,
  diningZ,
  diningEdges,
)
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
  for (const steps of [...descents].sort((p, q) => score(p) - score(q))) {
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
export function trail(a, pin) {
  if (!pin) return null
  if (a.y > 1 || pin.y > 1) {
    const floor = wing(a)
    if (floor !== -1 && floor === wing(pin)) {
      const room = rooms.path(a, pin, floor)
      if (room) return room
    }
    return upperPath(a, pin)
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
function groundPath(a, pin) {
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
    ((a.y < -0.4 && !sportLevel(a)) ||
      a.y > 1 ||
      (p.y < -0.4 && !sportLevel(p)) ||
      p.y > 1 ||
      g.way?.row === 'indoor')
  ) {
    const q = g.way
    const pts = q?.points
    let offRoute = false
    if (pts?.length && g.t - q.t > 1.2) {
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
      g.way = { row: 'indoor', pin: p, t: g.t, x: a.x, z: a.z, points: trail(a, p) }
    }
    const points = g.way.points
    if (points)
      while (
        points.length > 1 &&
        len(a, points[0]) < 0.4 &&
        Math.abs(a.y - (points[0].y ?? 0)) < 0.65
      )
        g.way.prev = points.shift()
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
  while (pts.length > 1 && len(a, pts[0]) < 1.55 && straight(a, pts[1])) pts.shift()
}
export function routeGround(g, a, dest) {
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
        x = Math.round(a.x) + u - a.x,
        z = diningZ(Math.round(a.x) + u, Math.round(a.z) + v) - a.z
      if (!cost || cost >= best || !canStand(a.x + x * 0.5, a.z + z * 0.5, 0)) continue
      dx = x
      dz = z
      best = cost
    }
  if (best === Infinity) return null
  const d = Math.hypot(dx, dz) || 1
  return [dx / d, dz / d]
}
