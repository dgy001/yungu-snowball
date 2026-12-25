import test from 'node:test'
import assert from 'node:assert/strict'
import { Simulation } from '../server/simulation.js'
import { step } from '../src/game.js'

const options = { seed: 12025, zone: 0 }

test('independent inputs, fixed ticks, one-shot actions and snapshot acknowledgements', () => {
  const sim = new Simulation(options)
  for (let id = 0; id < 8; id++) sim.control(id, true)
  assert.ok(sim.input(6, { seq: 1, id: 0, jump: true, score: 500, x: Infinity }))
  assert.ok(sim.input(6, { seq: 2, look: 2 }))
  assert.equal(sim.input(6, { seq: 1, look: 3 }), false)
  sim.input(0, { seq: 0, look: 1, dash: true })
  const frames = []
  sim.advance(1, (s) => frames.push(JSON.parse(JSON.stringify(s))))
  assert.equal(frames.length, 20)
  assert.equal(frames.at(-1).frame, 60)
  const p = frames[0].players
  assert.equal(p[6].ack, 2)
  assert.equal(p[6].score, 0)
  assert.equal(p[6].look, 2)
  assert.ok(p[6].vy > 7 && !p[6].dash)
  assert.ok(p[0].dash && !p[0].vy)
  assert.equal(p[0].look, 1)
  assert.equal(frames.at(-1).players[6].vy, 0)
})

test('a nonzero human can throw immediately, heal and use a team-relative wave', () => {
  const sim = new Simulation(options), g = sim.game
  for (const p of g.p) sim.control(p.id, true)
  const [enemy, a, , , , ally] = g.p
  for (const [p, dx] of [[enemy, 0], [a, 2], [ally, 4]]) {
    Object.assign(p, { x: enemy.x + dx, y: enemy.y, z: enemy.z, guard: 0 })
  }
  a.wave = 3
  a.left = 2
  g.tick(new Map([[1, { wave: true, toss: enemy }]]))
  assert.equal(a.left, 3)
  assert.equal(a.wave, 0)
  assert.equal(enemy.left, 1)
  assert.equal(ally.left, 3)
  assert.equal(a.toss, 1)
  assert.equal(a.wind, 0)
  assert.equal(a.burst, 2)
})

test('AI takes over seat zero and yields without retaining pending commands', () => {
  const sim = new Simulation(options)
  sim.control(0, true)
  sim.input(0, { seq: 5, look: 3 })
  sim.control(0, false)
  assert.equal(sim.input(0, { seq: 6 }), false)
  sim.advance(step)
  const a = sim.game.p[0]
  assert.ok(a.bot && a.aiTime > 0)
  sim.control(0, true)
  sim.advance(step)
  assert.equal(a.target, null)
  assert.notEqual(a.look, 3)
  assert.equal(sim.snapshot().players[0].ack, -1)
})

for (const club of [0, 4]) for (const rule of [0, 1]) {
  test(`deterministic independent matches: club ${club}, rule ${rule}`, () => {
    const a = new Simulation({ ...options, club, rule, time: 5 })
    const b = new Simulation({ ...options, club, rule, time: 5 })
    a.control(3, true)
    b.control(3, true)
    a.advance(5)
    assert.equal(b.frame, 0)
    for (let i = 0; i < 50; i++) b.advance(0.1)
    assert.equal(a.frame, 300)
    assert.ok(a.game.done)
    assert.deepEqual(a.snapshot(), b.snapshot())
  })
}

import { Match } from '../src/network.js'

test('jitter buffer follows server frames, not arrival times; reconciliation is visual only', () => {
  const sim = new Simulation(options)
  sim.control(3,true)
  const s = sim.snapshot()
  const startX = s.players[3].x
  const shot = {owner:0, x:1, y:1, z:0, age:step}
  s.balls = [shot]
  const match = new Match({id:3, options, mode:0, state:s})
  const next = structuredClone(s)
  next.frame = 3
  next.players[3].x += 0.3
  next.players[0].x += 0.6
  next.balls[0].age += 3*step
  next.balls[0].x += 1
  match.apply(next,[],()=>{})
  match.cursor = 1.5
  match.interpolate(match.lastRender)
  assert.ok(Math.abs(match.game.p[match.slot(0)].x - s.players[0].x - 0.3)<1e-6)
  assert.equal(match.game.balls[0].x,1.5)
  match.render(step, () => assert.ok(match.game.me.x > startX && match.game.me.x < startX+0.3))
  assert.equal(match.game.me.x,next.players[3].x)
})
