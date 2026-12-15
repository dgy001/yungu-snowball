// Passages in the three staggered teaching wings. These coordinates are shared
// by the minimap, tests and local pathfinding. The board is to the east.
export const rows = [
  { x: 4.68, y: 5.8, z: -159.38 },
  { x: 4.785, y: 5.8, z: -213.98 },
  { x: 4.68, y: 10.1, z: -153.98 },
]
export const classrooms = rows.flatMap((row, j) =>
  Array.from({ length: 6 }, (_, i) => ({
    row: j,
    x: row.x + i * 8.4,
    y: row.y,
    z: row.z + 0.016 * i,
    sill: j < 2,
  })),
)
export function wing(p) {
  if (p.x < -7.55 || p.x > 60.91) return -1
  return rows.findIndex((r) => Math.abs(p.y - r.y) < 0.42 && p.z > r.z - 13.9 && p.z < r.z + 4.5)
}
// Connect only points with actual headroom and a floor beneath them.
// Shortcuts are validated again from the actor's exact position.
export function schoolRoutes(passable) {
  const graphs = []
  function walk(a, b, y) {
    const n = Math.max(1, Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) * 8))
    for (let i = 1; i <= n; i++) {
      if (!passable(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, y)) return false
    }
    return true
  }
  function graph(row) {
    const points = []
    for (const r of classrooms)
      if (r.row === row) {
        const add = (u, v) => points.push({ x: r.x + u, z: r.z + v, y: r.y })
        for (const side of [-3.2, 3.2]) {
          add(side, 2.24)
          add(side, -0.805)
        }
        add(0, -0.805)
        add(0, -4.3)
        add(0, -7.72)
        add(0, -10.48)
        add(0, 2.24)
        if (!r.sill) {
          add(0.5, 1.71)
          add(0.5, -0.8)
        }
      }
    const edges = points.map(() => [])
    for (let i = 0; i < points.length; i++)
      for (let j = 0; j < i; j++) {
        const a = points[i],
          b = points[j],
          d = Math.hypot(a.x - b.x, a.z - b.z)
        if (d < 10.1 && walk(a, b, a.y)) {
          edges[i].push([j, d])
          edges[j].push([i, d])
        }
      }
    return { points, edges }
  }
  function path(a, b, row) {
    const y = rows[row].y
    if (walk(a, b, y)) return [b]
    const { points, edges } = (graphs[row] ??= graph(row))
    const count = points.length,
      dist = new Float32Array(count).fill(Infinity)
    const prev = new Int16Array(count).fill(-1),
      seen = new Uint8Array(count)
    for (let i = 0; i < count; i++) {
      const p = points[i],
        d = Math.hypot(a.x - p.x, a.z - p.z)
      if (d < 14 && walk(a, p, y)) dist[i] = d
    }
    let end = -1,
      best = Infinity
    for (let k = 0; k < count; k++) {
      let next = -1
      for (let i = 0; i < count; i++)
        if (!seen[i] && dist[i] < best && (next < 0 || dist[i] < dist[next])) next = i
      if (next < 0) break
      seen[next] = 1
      const p = points[next],
        d = Math.hypot(p.x - b.x, p.z - b.z)
      if (d < 14 && d + dist[next] < best && walk(p, b, y)) {
        best = dist[next] + d
        end = next
      }
      for (const [index, w] of edges[next])
        if (!seen[index] && dist[next] + w < dist[index]) {
          dist[index] = dist[next] + w
          prev[index] = next
        }
    }
    if (end < 0) return null
    const result = [b]
    for (let i = end; i >= 0; i = prev[i]) result.unshift(points[i])
    return result
  }
  function next(a, points, y) {
    while (points.length > 1 && walk(a, points[1], y)) points.shift()
    return points[0]
  }
  return { walk, path, next }
}
