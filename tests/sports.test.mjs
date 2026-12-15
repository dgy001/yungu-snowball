import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, zones, surface, clear, canStand, step } from '../src/game.js'
import { hoops, swish } from '../map/sports/hoops.js'
import { inPool, waterY, sportLevel } from '../map/sports/levels.js'

function match(name) {
  const events = []
  const g = new Game({
    seed: 12025,
    zone: zones.findIndex((z) => z.name === name),
    emit: (k) => events.push(k),
  })
  g.p = [g.me]
  return { g, events }
}

test('a descending snowball through each deployed rim earns one power-up and no match points', () => {
  assert.equal(hoops.length, 15)
  for (const [i, hoop] of hoops.entries()) {
    const inside = i < 7,
      side = inside && i >= 4
    const x = hoop.x + (side ? -6 : 0),
      z = hoop.z + (side ? 0 : i % 2 === (inside ? 0 : 1) ? -6 : 6)
    const { g, events } = match(inside ? '室内篮球馆' : '风雨球场')
    const a = g.me
    Object.assign(a, { x, z, y: surface(x, z, 0.24) })
    if (inside) assert.equal(hoop.y - -1, 3.05)
    assert.ok(canStand(x, z, a.y))
    assert.ok(clear(a, { ...hoop, y: hoop.y - 0.62 }))
    for (let k = 0; k < 2; k++) {
      g.tick({ toss: { ...hoop, hoop } })
      for (let n = 0; n < 88; n++) g.tick()
      assert.equal(events.filter((e) => e === 'basket').length, 1)
      assert.ok(a.blizzard > 0 && a.blizzard < 5)
      assert.equal(a.score, 0)
      assert.equal(g.balls.length, 0)
    }
  }
})

test('rim checks reject a rising ball, a wide miss and an earlier crossing', () => {
  const rim = hoops[0]
  const at = { ...rim, rim, vy: -4, vx: 0, vz: 0 }
  assert.ok(swish(at, step))
  for (const change of [{ vy: 2 }, { x: rim.x + 0.23 }, { y: rim.y - 0.2 }])
    assert.equal(swish({ ...at, ...change }, step), false)
})

test('a swimmer can jump, snowballs splash, and the deck is distinct from the garage', () => {
  const { g, events } = match('游泳馆')
  g.tick()
  const a = g.me
  assert.ok(a.swimming && inPool(a.x, a.z) && sportLevel(a))
  assert.ok(!sportLevel({ ...a, y: -5 }))
  assert.ok(!sportLevel({ ...a, y: 6 }))
  g.tick({ jump: true })
  for (let i = 0; i < 14; i++) g.tick()
  assert.ok(!a.swimming && a.y > waterY)
  for (let i = 0; i < 55; i++) g.tick()
  assert.ok(a.swimming)
  events.length = 0
  g.balls.push({
    owner: a,
    x: 143,
    y: 0.4,
    z: -17,
    vy: -3,
    vx: 0,
    vz: 0,
    ttl: 1,
    live: true,
    age: 0,
  })
  for (let i = 0; i < 30; i++) g.tick()
  assert.equal(g.balls.length, 0)
  assert.deepEqual(events, ['splash'])
})
