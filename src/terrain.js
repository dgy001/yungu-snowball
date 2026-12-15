import { sportsFloor } from '../map/sports/levels.js'
import { formerWalls } from '../map/teaching/openings.js'
import { fabric } from '../map/teaching/fabric.js'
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
for (const [key, span] of edits(formerWalls, survey)) updated.set(key, span)
// Furniture, benches and court markings can sit beneath the existing roof.
for (const patch of [
  loadResidence(fabric),
  loadResidence(service),
  loadResidence(additions),
  loadResidence(tiers, -6),
])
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
sportsFloor((x, z, top, prop) => {
  const key = cellKey(x, z)
  const source = subfloor.get(key) ?? updated.get(key) ?? survey(x, z)
  const col = []
  let floor = top
  if (prop && prop[0] <= top + 0.22) floor = Math.max(top, prop[1])
  for (let i = 0; i < source.length; i += 2) {
    const lo = source[i],
      hi = source[i + 1]
    if (hi < -1.07 || (lo < -1.06 && hi < -0.05) || hi > 2.22) col.push([lo, hi])
  }
  col.push([top, floor])
  if (prop && prop[0] > top + 0.22) col.push(prop)
  col.sort((a, b) => a[0] - b[0])
  const merged = []
  for (const [lo, hi] of col) {
    if (merged.length && lo <= merged.at(-1))
      merged[merged.length - 1] = Math.max(hi, merged.at(-1))
    else merged.push(lo, hi)
  }
  updated.set(key, merged)
  subfloor.delete(key)
})
// A sliding pane stays solid on its parallel track, in front of the fixed pane.
const movedGlass = ops
  .filter((o) => o.type === 'slide')
  .map(({ min, max, offset }) => {
    const z = (min[2] + max[2]) / 2 + 0.068
    return {
      type: 'collider',
      min: [min[0] + offset, min[1], z - 0.013],
      max: [max[0] + offset, max[1], z + 0.013],
    }
  })
const isOpening = (o) => o.type === 'cut' || o.type === 'slide'
export const changed = edits(
  [...ops.filter(isOpening), ...movedGlass, ...ops.filter((o) => !isOpening(o))],
  (x, z) => subfloor.get(cellKey(x, z)) ?? updated.get(cellKey(x, z)) ?? survey(x, z),
)
// Rounding corrections for baked geometry must never override authored edits.
const patched = new Set(changed.keys())
export const hasPatch = (x, z) => patched.has(cellKey(x, z))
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
  const pixels = ctx.getImageData(0, 0, c.width, c.height)
  for (const [k, span] of changed) {
    const h = Math.max(0, Math.min(255, Math.round((span.at(-1) ?? -0.125) * 8) + 1))
    const i = k * 4
    pixels.data[i] = pixels.data[i + 1] = pixels.data[i + 2] = h
    pixels.data[i + 3] = 255
  }
  ctx.putImageData(pixels, 0, 0)
  texture.image = c
  texture.needsUpdate = true
}
// The ground navigation cache also includes cells next to an edit.
export function refreshEdges(grid, paths, stand, straight, waypointZ, extraEdges) {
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
  extraEdges((x, z) => dirty.add(x + 50 + (z + 250) * 300))
  for (const i of dirty) {
    grid[i] = paths[i] = 0
    const x = (i % 300) - 50,
      row = Math.floor(i / 300) - 250,
      z = waypointZ(x, row)
    if (!stand(x, z, 0)) continue
    for (const [u, v, bit] of [
      [1, 0, 1],
      [0, 1, 2],
      [-1, 0, 4],
      [0, -1, 8],
    ]) {
      const a = { x, z },
        b = { x: x + u, z: waypointZ(x + u, row + v) }
      if (!stand(b.x, b.z, 0) || !stand(x + u / 2, (z + b.z) / 2, 0)) continue
      grid[i] |= bit
      if (straight(a, b) && straight(b, a)) paths[i] |= bit
    }
  }
}
