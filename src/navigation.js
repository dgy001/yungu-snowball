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
const coords = (i) => ({ x: (i % stride) - 50, z: Math.floor(i / stride) - 250 })
function straight(a, b) {
  const n = Math.max(1, Math.ceil(len(a, b) * 6))
  for (let i = 1; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    if (!canStand(x, z, surface(x, z, 0.24), 0.44)) return false
  }
  return true
}
refreshEdges(grid, paths, canStand, straight)
export const rooms = schoolRoutes(
  (x, z, y) => canStand(x, z, y, 0.37) && Math.abs(surface(x, z, y + 0.33) - y) < 0.35,
)
export function trail(a, pin) {
  const row = wing(a)
  if (pin && row !== -1 && row === wing(pin)) return rooms.path(a, pin, row)
  if (!pin || pin.y > 1 || Math.abs(a.y) > 1) return null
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
  const row = wing(a)
  const upstairs = p && row !== -1 && row === wing(p)
  if (!p || (!upstairs && (Math.abs(a.y) > 1 || p.y > 1)) || a.out) {
    g.way = null
    return
  }
  const q = g.way
  if (!q || q.pin !== p || q.row !== row || g.t - q.t > 1.75 || len(q, a) > 7) {
    g.way = { row, pin: p, x: a.x, z: a.z, t: g.t, points: trail(a, p) }
  }
  const pts = g.way.points
  if (!pts) return
  if (upstairs) {
    rooms.next(a, pts, p.y)
    return
  }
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
        z = Math.round(a.z) + v - a.z
      if (!cost || cost >= best || !canStand(a.x + x * 0.5, a.z + z * 0.5, 0)) continue
      dx = x
      dz = z
      best = cost
    }
  if (best === Infinity) return null
  const d = Math.hypot(dx, dz) || 1
  return [dx / d, dz / d]
}
