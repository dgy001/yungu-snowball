import * as T from 'three'

// The original architectural meshes are unindexed triangles. Retain raw colour,
// UV and finish streams at every new edge, including texture coordinates.
function split(poly, k, limit, d) {
  const inside = [],
    outside = []
  let a = poly.at(-1),
    da = (a[k] - limit) * d
  for (const b of poly) {
    const db = (b[k] - limit) * d
    if ((da > 0 && db < 0) || (da < 0 && db > 0)) {
      const p = a.map((x, i) => x + ((b[i] - x) * da) / (da - db))
      inside.push(p)
      outside.push(p)
    }
    if (db >= 0) inside.push(b)
    if (db <= 0) outside.push(b)
    a = b
    da = db
  }
  return [inside, outside]
}
export function carve(geometry, op) {
  const { min, max } = op
  if (!geometry.boundingBox) geometry.computeBoundingBox()
  if (!geometry.boundingBox.intersectsBox(new T.Box3(new T.Vector3(...min), new T.Vector3(...max))))
    return geometry
  const { position } = geometry.attributes
  const attrs = Object.entries(geometry.attributes).sort(
    ([a], [b]) => Number(b === 'position') - Number(a === 'position'),
  )
  if (geometry.index || attrs.some(([, v]) => v.isInterleavedBufferAttribute))
    throw Error('Only flat campus geometry can be cut')
  const take = (i) =>
    attrs.flatMap(([, v]) => Array.from(v.array.subarray(i * v.itemSize, (i + 1) * v.itemSize)))
  const indices = [],
    extra = []
  const planes = [0, 2, 1].flatMap((k) => [
    [k, min[k], 1],
    [k, max[k], -1],
  ])
  const p = position.array
  for (let i = 0; i < position.count; i += 3) {
    let hit = true
    for (let k = 0; k < 3; k++) {
      const a = i * 3 + k
      if (
        Math.min(p[a], p[a + 3], p[a + 6]) >= max[k] ||
        Math.max(p[a], p[a + 3], p[a + 6]) <= min[k]
      ) {
        hit = false
        break
      }
    }
    if (!hit) {
      indices.push(i, i + 1, i + 2)
      continue
    }
    let poly = [take(i), take(i + 1), take(i + 2)]
    for (const plane of planes) {
      const [keep, out] = split(poly, ...plane)
      for (let j = 2; j < out.length; j++) extra.push(out[0], out[j - 1], out[j])
      poly = keep
      if (poly.length < 3) break
    }
  }
  if (indices.length === position.count) return geometry
  const result = new T.BufferGeometry()
  let offset = 0
  for (const [key, attr] of attrs) {
    const size = attr.itemSize,
      source = attr.array
    const out = new source.constructor((indices.length + extra.length) * size)
    let dst = 0
    for (const i of indices) for (let k = 0; k < size; k++) out[dst++] = source[i * size + k]
    for (const vert of extra)
      for (let k = 0; k < size; k++) {
        const val = vert[offset + k]
        out[dst++] = attr.normalized ? Math.round(val) : val
      }
    result.setAttribute(key, new T.BufferAttribute(out, size, attr.normalized))
    offset += size
  }
  return result
}
export function piece({ min, max, color, finish = 'paint' }) {
  const size = max.map((x, i) => x - min[i])
  const geo = new T.BoxGeometry(...size).toNonIndexed()
  geo.translate(...min.map((x, i) => x + size[i] / 2))
  const rgb = color
    .slice(1)
    .match(/../g)
    .map((c) => parseInt(c, 16))
  const appearance = { paint: 10, wood: 12, metal: 15, light: 11, glass: 20, stone: 16, deck: 17 }[finish]
  const count = geo.attributes.position.count
  const colors = new Uint8Array(count * 3),
    fin = new Uint8Array(count * 4)
  for (let i = 0; i < count; i++) {
    colors.set(rgb, 3 * i)
    fin.set([appearance, 0, 204, 0], 4 * i)
  }
  geo.setAttribute('color', new T.BufferAttribute(colors, 3, true))
  geo.setAttribute('_finish', new T.BufferAttribute(fin, 4, true))
  const m = new T.Mesh(geo)
  m.name = finish === 'glass' ? 'GlassPatch' : 'CampusPatch'
  return m
}
// Only a complete pane may slide. A trim piece or a neighbouring pane can
// overlap the selection box, so no intersection-based clipping is used.
function slidePane(root, { min, max, offset }, edited) {
  const bounds = new T.Box3(new T.Vector3(...min), new T.Vector3(...max))
  let match
  root.traverse((m) => {
    if (!m.isMesh || !m.name.startsWith('Glass')) return
    const g = m.geometry
    if (!g.boundingBox) g.computeBoundingBox()
    if (!bounds.intersectsBox(g.boundingBox.clone().translate(m.position))) return
    const v = g.attributes.position.array
    const faces = []
    for (let j = 0; j < v.length; j += 9) {
      let inside = true
      for (let i = j; i < j + 9; i += 3) {
        const x = v[i],
          y = v[i + 1] + m.position.y,
          z = v[i + 2]
        if (x < min[0] || x > max[0] || y < min[1] || y > max[1] || z < min[2] || z > max[2]) {
          inside = false
          break
        }
      }
      if (inside) faces.push(j)
    }
    if (!faces.length) return
    if (match || faces.length !== 12 || g.index) throw Error('Ambiguous sliding pane at ' + min)
    match = { m, faces }
  })
  if (!match) throw Error('Missing sliding pane at ' + min)
  const { m, faces } = match
  // Leave any other storeys sharing this geometry untouched.
  if (!edited.has(m)) {
    m.geometry = m.geometry.clone()
    edited.add(m)
  }
  const g = m.geometry
  const position = g.attributes.position
  for (const start of faces)
    for (let i = start; i < start + 9; i += 3) {
      position.array[i] += offset
      position.array[i + 2] += 0.068
    }
  position.needsUpdate = true
  g.computeBoundingBox()
  g.computeBoundingSphere()
}
export function applyGeometry(root, ops) {
  const edited = new Set()
  for (const op of ops) if (op.type === 'slide') slidePane(root, op, edited)
  const cuts = ops.filter((o) => o.type === 'cut'),
    empty = []
  if (cuts.length)
    root.traverse((m) => {
      if (!m.isMesh || !m.geometry.getAttribute('_finish')) return
      for (const cut of cuts) {
        const offset = m.position.y
        const at = ([x, y, z]) => [x, y - offset, z]
        const next = carve(m.geometry, offset ? { min: at(cut.min), max: at(cut.max) } : cut)
        if (next !== m.geometry && next.attributes.normal) next.deleteAttribute('normal')
        m.geometry = next
        if (!m.geometry.attributes.position.count) {
          empty.push(m)
          break
        }
      }
    })
  for (const m of empty) m.removeFromParent()
  for (const op of ops) if (op.type === 'box') root.add(piece(op))
}
