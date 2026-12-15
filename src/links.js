import { towers, residenceFloor } from '../map/residence/routes.js'
import { floorGraph } from './floorGraph.js'
import { stairways } from './stairways.js'
import { len } from './core.js'

const heights = [0, 5.8, 10.1, 14.4, 18.7]
const stairs = stairways.map(({ pts }) => pts.map(([x, z, y]) => ({ x, y, z })))
const floor = (p) => heights.findIndex((y) => Math.abs(p.y - y) < 0.44)
const join = (a, b) => (a && b ? [...a, ...b] : null)
export function upstairs(stand, surface, dorm, trail) {
  const levels = new Map()
  function path(a, b, h) {
    if (!levels.has(h))
      levels.set(
        h,
        floorGraph(stand, surface, -10, -234, 704, 940, () => h + 0.28, 0.65),
      )
    return levels.get(h).path(a, b)
  }
  return (a, b) => {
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
    if (f === g && f > 0) return path(a, b, heights[f])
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
    return null
  }
}
