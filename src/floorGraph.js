// Lazy 25 cm graph of a single walkable surface. The height limit keeps the
// search on the desired level even where the same stair crosses itself.
export function floorGraph(stand, surface, left, north, width, height, treadLimit, depth) {
  const count = width * height
  const parent = new Int32Array(count),
    queue = new Int32Array(count)
  const at = (x, z) => Math.round((x - left) * 4) + Math.round((z - north) * 4) * width
  const here = (x, z) => surface(x, z, treadLimit(x,z))
  const steps = [1, -1, width, -width]
  // Evaluate a cell once. A short trip should not require a survey of an entire storey.
  const levels = new Int16Array(count)
  const point = (k) => ({
    x: left + (k % width) * 0.25,
    z: north + Math.floor(k / width) * 0.25,
    y: (levels[k] - 128) / 8 + 0.018,
  })
  function open(k) {
    if (k <= width || k >= count - width || !(k % width) || k % width === width - 1) return false
    if (levels[k]) return levels[k] > 0
    const x = left + (k % width) * 0.25,
      z = north + Math.floor(k / width) * 0.25,
      y = here(x, z)
    levels[k] =
      y > treadLimit(x,z) - depth && stand(x, z, y, 0.35) ? 128 + Math.round((y - 0.018) * 8) : -1
    return levels[k] > 0
  }
  function line(a, b) {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) * 12))
    let prev = a.y
    for (let i = 1; i <= n; i++) {
      const x = a.x + ((b.x - a.x) * i) / n,
        z = a.z + ((b.z - a.z) * i) / n
      const y = here(x, z)
      if (y < treadLimit(x,z) - depth || Math.abs(prev - y) > 0.38 || !stand(x, z, y, 0.35)) return false
      prev = y
    }
    return Math.abs(b.y - prev) < 0.42
  }
  function snap(p) {
    const i = at(p.x, p.z)
    let best = -1,
      d = 1.26
    for (let z = -5; z <= 5; z++)
      for (let x = -5; x <= 5; x++) {
        const k = i + z * width + x
        if (!open(k)) continue
        const q = point(k)
        const gap = Math.hypot(p.x - q.x, p.z - q.z, p.y - q.y)
        if (gap < d && line(p, q)) {
          d = gap
          best = k
        }
      }
    return best
  }
  function path(a, b) {
    if (line(a, b)) return [b]

    const start = snap(a),
      end = snap(b)
    if (start < 0 || end < 0) return null
    parent.fill(-1)
    parent[start] = start
    queue[0] = start
    let n = 1
    for (let j = 0; j < n && parent[end] < 0; j++) {
      const k = queue[j]
      for (const delta of steps) {
        const h = k + delta
        if (parent[h] >= 0 || !open(h) || Math.abs(levels[k] - levels[h]) > 3) continue
        parent[h] = k
        queue[n++] = h
      }
    }
    if (parent[end] < 0) return null
    const raw = [b],
      result = []
    for (let j = end; j !== start; j = parent[j]) raw.push(point(j))
    raw.push(point(start))
    let q = a
    for (let i = raw.length - 1; i >= 0; ) {
      let k = i
      for (let tag = 1; tag <= 64 && i >= tag; tag *= 2) {
        if (!line(q, raw[i - tag])) break
        k = i - tag
      }
      while (k > 0 && k > i - 72 && line(q, raw[k - 1])) k--
      q = raw[k]
      result.push(q)
      i = k - 1
    }
    return result
  }
  return { path }
}
