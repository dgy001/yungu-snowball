import { residenceHeights, inResidence } from './floors.js'
import {clipsCorner} from './vanityPlan.js'
import { len } from '../../src/core.js'

// The towers turn at different angles. The first flight has an extra landing.
// Points for these two polylines are in horizontal X,Z order.
export const towers = [
  {
    door: [211.96, 60.2],
    lobby: [212.22, 57.3],
    entry: [212.12, 58.985],
    turn: [
      [211.91, 61.94],
      [209.18, 61.985],
      [209.185, 62.855],
      [211.93, 62.75],
      [211.91, 61.94],
    ],
  },
  {
    door: [162.48, 34.88],
    lobby: [164.36, 33],
    entry: [163.54, 33.58],
    turn: [
      [161.18, 35.69],
      [162.64, 37.91],
      [161.88, 38.34],
      [160.43, 36.12],
      [161.18, 35.69],
    ],
  },
]
export const residenceFloor = (p) => {
  if (!inResidence(p.x, p.z) || p.y > 23.45) return -1
  return p.y < 2.65 ? 0 : Math.min(6, Math.max(1, Math.round((p.y - 5.16) / 3.36) + 1))
}
export function flight(tower, lower) {
  const y = residenceHeights[lower],
    top = residenceHeights[lower + 1]
  const start = top - 3.36
  const [a, b, c, d, e] = tower.turn
  const at = ([x, z], y) => ({ x, z, y })
  return [
    ...(lower ? [at(tower.door, y)] : [at(tower.lobby, y), at(tower.entry, y)]),
    at(a, start),
    at(b, start + 1.68),
    at(c, start + 1.68),
    at(d, top),
    at(e, top),
    at(tower.door, top),
  ]
}
// Quarter-metre navigation preserves the narrow curved corridors. Construct
// only the occupied floor and reuse it across agents in the same session.
export function localRoutes(stand, surface) {
  const w = 324,
    h = 236,
    offsets = [1, -1, w, -w]
  const layers = []
  const index = (x, z) => Math.round((x - 152) * 4) + Math.round((z - 11) * 4) * w
  const point = (i, y) => ({ x: 152 + (i % w) * 0.25, z: 11 + Math.floor(i / w) * 0.25, y })
  const open = (x, z, y) => (y<5||!clipsCorner(x,z)) && stand(x, z, y, 0.38) && Math.abs(surface(x, z, y + 0.36) - y) < 0.37
  function create(f) {
    const grid = new Uint8Array(w * h),
      y = residenceHeights[f]
    for (let i = w + 1; i < w * (h - 1); i++) {
      const { x, z } = point(i, y)
      if (i % w && i % w !== w - 1 && open(x, z, y)) grid[i] = 1
    }
    return { grid, prev: new Int32Array(grid.length), queue: new Int32Array(grid.length) }
  }
  function straight(a, b, y) {
    // When shortening quarter-metre paths, reserve the X-only intermediate
    // position used by moveAxis in each direction near slanted partitions.
    const dx=b.x-a.x,dz=b.z-a.z
    if(y>5&&dx&&dz&&Math.min(a.z,b.z)<59&&Math.max(a.z,b.z)>26){
      const n=Math.max(1,Math.ceil(Math.max(Math.abs(dx),Math.abs(dz))/.15))
      for(let j=0;j<n;j++){
        const x=a.x+dx*j/n,z=a.z+dz*j/n
        if(!open(x+dx/n,z,y)||!open(x,z+dz/n,y))return false
      }
    }
    const steps = Math.ceil(10 * len(a, b))
    for (let i = 1; i < steps; i++)
      if (!open(a.x + ((b.x - a.x) * i) / steps, a.z + ((b.z - a.z) * i) / steps, y)) return false
    return true
  }
  function same(a, b, f) {
    const y = residenceHeights[f]
    if (straight(a, b, y)) return [b]
    const { grid, prev, queue } = (layers[f] ??= create(f))
    function snap(p) {
      let best = -1,
        d = 1.2
      const center = index(p.x, p.z)
      for (let dz = -4; dz <= 4; dz++)
        for (let dx = -4; dx <= 4; dx++) {
          const k = center + dz * w + dx
          if (!grid[k]) continue
          const q = point(k, y),
            s = len(q, p)
          if (s < d && straight(p, q, y)) {
            best = k
            d = s
          }
        }
      return best
    }
    const src = snap(a),
      to = snap(b)
    if (src < 0 || to < 0) return null
    prev.fill(-1)
    prev[src] = src
    queue[0] = src
    let count = 1
    for (let j = 0; j < count && prev[to] < 0; j++) {
      const k = queue[j]
      for (const d of offsets) {
        const n = k + d
        if (!grid[n] || prev[n] >= 0) continue
        prev[n] = k
        queue[count++] = n
      }
    }
    if (prev[to] < 0) return null
    const raw = [b]
    for (let k = to; k !== src; k = prev[k]) raw.push(point(k, y))
    raw.push(point(src, y))
    raw.reverse()
    const route = []
    let cursor = a
    for (let j = 0; j < raw.length; ) {
      let end = j
      for (let k = j + 1; k < Math.min(raw.length, j + 90); k++) if (straight(cursor, raw[k], y)) end = k
      cursor = raw[end]
      route.push(cursor)
      j = end + 1
    }
    return route
  }
  function path(a, b) {
    const f = residenceFloor(a),
      g = residenceFloor(b)
    if (f < 0 || g < 0) return null
    if (f === g) return same(a, b, f)
    const score = (t) =>
      Math.hypot(a.x - t.door[0], a.z - t.door[1]) + Math.hypot(b.x - t.door[0], b.z - t.door[1])
    for (const t of [...towers].sort((u, v) => score(u) - score(v))) {
      const stair = []
      for (let i = Math.min(f, g); i < Math.max(f, g); i++)
        stair.push(...flight(t, i).slice(stair.length ? 1 : 0))
      if (f > g) stair.reverse()
      const first = same(a, stair[0], f),
        last = same(stair.at(-1), b, g)
      if (first && last) return [...first, ...stair.slice(1), ...last]
    }
    return null
  }
  function next(a, points) {
    while (points.length > 1 && len(a, points[0]) < 0.135 && Math.abs(a.y - points[0].y) < 0.48)
      points.shift()
    return points[0]
  }
  return { path, next }
}
