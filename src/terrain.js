import { service } from '../map/teaching/fixtures.js'
import { lower } from '../map/teaching/lower.js'
import { tiers } from '../map/teaching/auditorium.js'
import { additions } from '../map/grounds/additions.js'
import { loadResidence } from '../map/residence/floors.js'
import { stack as survey } from './land.js'
import { patches } from '../.cache/patches.js'
import { edits, pointOf } from './patch.js'
export const ops = patches.flatMap((p) => p.ops)
// Carve the original first and add new geometry afterwards. This matches rendering order.
const updated = loadResidence()
// Furniture, benches and court markings can sit beneath the existing roof.
for (const patch of [loadResidence(service), loadResidence(additions), loadResidence(tiers, -6)])
  for (const [key, extra] of patch) {
    const [x, z] = pointOf(key)
    const source = updated.get(key) ?? survey(x, z)
    if (!source.length) {
      updated.set(key, extra)
      continue
    }
    const merged = []
    for (let j = 0, k = 0; j < source.length || k < extra.length; ) {
      const first = k >= extra.length || (j < source.length && source[j] <= extra[k])
      const a = first ? source[j++] : extra[k++]
      const b = first ? source[j++] : extra[k++]
      if (merged.length && a <= merged.at(-1) + 0.125)
        merged[merged.length - 1] = Math.max(b, merged.at(-1))
      else merged.push(a, b)
    }
    if (merged.length !== source.length || merged.some((v, i) => v !== source[i]))
      updated.set(key, merged)
  }
// Keep basement-only edits out of the ground navigation and roof caches.
// Many adjacent cells share the same upper and lower span records.
const cellKey = (x, z) => Math.round((x + 50) * 4) + Math.round((z + 250) * 4) * 1200
export const subfloor = new Map()
function loadLower() {
  const cache = new Map()
  for (const [key, neg] of loadResidence(lower, -8)) {
    const [x, z] = pointOf(key)
    const prev = updated.get(key) ?? survey(x, z)
    if (!prev.length) {
      subfloor.set(key, neg)
      continue
    }
    if (!cache.has(neg)) cache.set(neg, new Map())
    const pairs = cache.get(neg)
    if (!pairs.has(prev)) pairs.set(prev, neg.concat(prev))
    subfloor.set(key, pairs.get(prev))
  }
}
loadLower()
export const changed = edits(
  [...ops.filter((o) => o.type === 'cut'), ...ops.filter((o) => o.type !== 'cut')],
  (x, z) => subfloor.get(cellKey(x, z)) ?? updated.get(cellKey(x, z)) ?? survey(x, z),
)
for (const [key, col] of updated) if (!changed.has(key)) changed.set(key, subfloor.get(key) ?? col)
export function stack(x, z) {
  const key = cellKey(x, z)
  return changed.get(key) ?? subfloor.get(key) ?? survey(x, z)
}
export function updateRoof(texture) {
  if (!changed.size) return
  const image = texture.image,
    c = document.createElement('canvas')
  c.width = image.width
  c.height = image.height
  const ctx = c.getContext('2d')
  ctx.drawImage(image, 0, 0)
  for (const [k, span] of changed) {
    const h = Math.max(0, Math.min(255, Math.round((span.at(-1) ?? -0.125) * 8) + 1))
    ctx.fillStyle = 'rgb(' + h + ',' + h + ',' + h + ')'
    ctx.fillRect(k % 1200, Math.floor(k / 1200), 1, 1)
  }
  texture.image = c
  texture.needsUpdate = true
}
// The ground navigation cache also includes cells next to an edit.
export function refreshEdges(grid, paths, stand, straight) {
  const dirty = new Set()
  const touched = new Set()
  for (const k of changed.keys()) {
    const [x, z] = pointOf(k)
    const cell = Math.round(x) + Math.round(z) * 300
    if (touched.has(cell)) continue
    touched.add(cell)
    for (let i = Math.round(x) - 2; i <= Math.round(x) + 2; i++)
      for (let j = Math.round(z) - 2; j <= Math.round(z) + 2; j++)
        if (i >= -46 && i <= 245 && j >= -245 && j <= 86) dirty.add(i + 50 + (j + 250) * 300)
  }
  for (const i of dirty) {
    grid[i] = paths[i] = 0
    const x = (i % 300) - 50,
      z = Math.floor(i / 300) - 250
    if (!stand(x, z, 0)) continue
    for (const [u, v, bit] of [
      [1, 0, 1],
      [0, 1, 2],
      [-1, 0, 4],
      [0, -1, 8],
    ]) {
      const a = { x, z },
        b = { x: x + u, z: z + v }
      if (!stand(b.x, b.z, 0) || !stand(x + u / 2, z + v / 2, 0)) continue
      grid[i] |= bit
      if (straight(a, b) && straight(b, a)) paths[i] |= bit
    }
  }
}
