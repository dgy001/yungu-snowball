import { test } from 'node:test'
import assert from 'node:assert/strict'
import { patches } from '../.cache/patches.js'
import { blocked } from '../src/game.js'
import { edits, validate, levelPixel } from '../src/patch.js'
import { piece, carve } from '../src/architecture.js'
const box = { type: 'box', min: [-1, 0, -0.1], max: [1, 2, 0.1], color: '#ab6752' }
const door = { type: 'cut', min: [-0.5, 0.05, -0.2], max: [0.5, 1.6, 0.2] }
test('carve keeps the side panels and lintel with vertex attributes', () => {
  const g = carve(piece(box).geometry, door)
  assert.ok(g.attributes.position.count)
  for (const name of ['color', 'uv', '_finish'])
    assert.equal(g.attributes[name].count, g.attributes.position.count)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i += 3) {
    const u = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3
    const h = (p.getY(i) + p.getY(i + 1) + p.getY(i + 2)) / 3
    assert.ok(Math.abs(u) >= 0.49999 || h < 0.05001 || h > 1.5999)
  }
})
test('modified columns retain the floor, head lintel and closed panel next door', () => {
  const data = edits([box, door], () => [0, 0])
  const center = 250 * 4 * 1200 + 50 * 4
  assert.deepEqual(data.get(center), [0, 0, 1.625, 2])
  assert.deepEqual(data.get(center + 3), [0, 2])
  assert.notEqual(levelPixel(data.get(center), 0), levelPixel(data.get(center + 3), 0))
  assert.equal(edits([{ ...box, solid: false }], () => []).size, 0)
})
test('malformed map edits fail before the build', () => {
  validate({ title: 'a', ops: [box] }, 'demo')
  for (const op of [
    { ...box, min: box.max },
    { ...box, type: 'open' },
    { ...box, colour: 'blue' },
  ])
    assert.throws(() => validate({ title: 'a', ops: [op] }, 'demo'))
})
for (const patch of patches)
  for (const c of patch.checks ?? [])
    test(patch.file + ' / ' + c.at, () => {
      assert.equal(blocked(...c.at), c.blocked, patch.title)
    })
import { parseSpot, spot } from '../src/inspect.js'
test('a shared view restores only finite game coordinates and orientation', () => {
  assert.deepEqual(parseSpot(spot({ x: 21.48, y: 5.768, z: -162 }, -0.35, 0.1)), {
    x: 21.48,
    y: 5.768,
    z: -162,
    start: [21.48, -162, -0.35, 0.1],
  })
  for (const hash of ['#at=0,0,0,0', 'file:///a', '#at=0,0,NaN,0,0', '#at=0,512,0,0,0'])
    assert.equal(parseSpot(hash), null)
})
