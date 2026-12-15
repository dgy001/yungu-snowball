import { stack as survey } from './land.js'
import { patches } from '../.cache/patches.js'
import { edits, pointOf } from './patch.js'
export const ops = patches.flatMap((p) => p.ops)
// Carve the original first and add new geometry afterwards. This matches rendering order.
export const changed = edits(
  [...ops.filter((o) => o.type === 'cut'), ...ops.filter((o) => o.type !== 'cut')],
  survey,
)
export const stack = changed.size
  ? (x, z) => changed.get(Math.round((x + 50) * 4) + Math.round((z + 250) * 4) * 1200) ?? survey(x, z)
  : survey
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
  for (const k of changed.keys()) {
    const [x, z] = pointOf(k)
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
