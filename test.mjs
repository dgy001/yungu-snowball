import assert from 'node:assert/strict'
import { Game, surface, zones, step, houses, blocked, ground, perimeter } from './src/game.js'
let games = 0,
  points = 0,
  totalTicks = 0
const scores = []
for (const club of [0, 1, 2, 3, 4, 5]) {
  const g = new Game({ club })
  assert.equal(g.teams[0].name, houses[club])
  assert.equal(g.teamCount, club < 4 ? 4 : 2)
  assert.equal(g.p.filter((p) => !p.team).length, club < 4 ? 2 : 4)
  const [p, q] = g.p,
    friend = g.p[g.teamCount]
  p.guard = q.guard = friend.guard = 0
  g.point(p, friend, false)
  assert.equal(friend.left, 3)
  g.point(p, q, false)
  g.point(friend, q, true)
  assert.equal(q.left, 1)
  assert.equal(g.teams[0].score, 0)
  g.point(p, q, false)
  g.point(p, q, false)
  assert.equal(g.teams[0].score, 1)
  assert.equal(q.out, 1.95)
  for (let j = 0; j < 118; j++) g.tick()
  assert(q.guard > 0)
  g.point(p, q, false)
  assert.equal(q.left, 3)
}
let finishCount = 0
const unlimited = new Game({
  time: 0,
  emit: (k) => {
    if (k === 'end') finishCount++
  },
})
unlimited.tick()
assert(!unlimited.done)
unlimited.finish()
unlimited.finish()
assert.equal(finishCount, 1)
assert.equal(unlimited.time, Infinity)
const capture = new Game({ rule: 1, club: 4 })
capture.ai = () => ({})
for (const a of capture.p) {
  a.x = 5 + a.id * 2
  a.z = 19
}
Object.assign(capture.me, { x: 20, z: 0 })
for (let i = 0; i < 60; i++) capture.tick()
assert.equal(capture.teams[0].score, 1)
Object.assign(capture.p[1], { x: 20, z: 2 })
for (let i = 0; i < 60; i++) capture.tick()
assert.equal(capture.teams[0].score, 1)
assert.equal(capture.teams[1].score, 0)
assert.equal(capture.control, -1)
assert(blocked(15, 1, -7.3))
assert(Math.abs(surface(44, 13) - 1.39) < 0.02)
assert(surface(36, -112) > 23)
assert(surface(36, -112, 0.2) < 0.2)
assert.equal(blocked(36, 5.7, -112), true)
assert.equal(blocked(36, 1, -112), false)
// Walk the actual ground route into the northern courtyard, no jumps or shortcuts.
const walk = new Game({ seed: 32 })
walk.p = walk.p.slice(0, 1)
let maxHeight = 0
for (const [x, z] of [
  [-8, -13],
  // The original west goal sits across x=-8. Keep both endpoints and
  // walk around the outside post instead of walking through the net.
  [-8, -32],
  [-9.75, -34],
  [-9.75, -37],
  [-8, -39],
  [-8, -96],
  [-1, -104],
  [-1, -182],
  [3, -186],
  [10, -186],
  [16, -187],
  [22, -188],
]) {
  for (let i = 0; i < 1000; i++) {
    const a = walk.me,
      d = Math.hypot(x - a.x, z - a.z)
    if (d < 0.19) break
    walk.tick({ x: (x - a.x) / d, z: (z - a.z) / d })
    maxHeight = Math.max(maxHeight, a.y)
  }
  assert(
    Math.hypot(x - walk.me.x, z - walk.me.z) < 0.2,
    JSON.stringify([x, z, walk.me.x, walk.me.z]),
  )
}
assert(maxHeight < 1.2)
console.log('Track to inner court by foot', walk.t.toFixed(2), 's')
// Cross the old boundaries in both directions. Descend and land on each landmark.
const fly = new Game({ seed: 819, time: 300 })
fly.p = fly.p.slice(0, 1)
for (const i of [8, 2, 10, 1, 6, 3, 4, 5, 7, 9, 0]) {
  const a = fly.me,
    z = zones[i]
  for (let k = 0; k < 190; k++) fly.tick({ lift: true, jump: k === 0 })
  assert(a.y > 34, 'Unable to rise before ' + z.name + ' ' + [a.x, a.y, a.z])
  for (let k = 0; k < 1000; k++) {
    const d = Math.hypot(z.x - a.x, z.z - a.z)
    if (d < 0.16) break
    fly.tick({ lift: true, x: (z.x - a.x) / d, z: (z.z - a.z) / d })
  }
  assert(Math.hypot(a.x - z.x, a.z - z.z) < 0.17)
  for (let k = 0; k < 340; k++) fly.tick({})
  assert(Math.abs(a.y - z.y) < 0.3, 'Wrong landing at ' + z.name + ' ' + [a.x, a.y, a.z])
  assert(!a.flying && Math.abs(a.y - ground(a)) < 0.04)
}
console.log('Outdoor landings in one game', fly.t.toFixed(2), 's')
// Keep fighting after travelling to a distant location.
const roam = new Game({ time: 160, seed: 29 })
const target = zones[1]
for (let k = 0; k < 1200; k++) {
  const a = roam.me,
    dist = Math.hypot(target.x - a.x, target.z - a.z)
  if (dist < 0.17) break
  roam.tick({
    jump: k === 0,
    lift: true,
    x: k < 190 ? 0 : (target.x - a.x) / dist,
    z: k < 190 ? 0 : (target.z - a.z) / dist,
  })
}
for (let i = 0; i < 1020; i++) roam.tick({ auto: true })
assert(Math.hypot(roam.me.x - target.x, roam.me.z - target.z) < 25)
assert(roam.p.filter((p) => Math.hypot(p.x - target.x, p.z - target.z) < 30).length >= 5)
assert(roam.me.toss > 0)
const high = new Game({ zone: 2, rule: 1, seed: 32 })
high.p = high.p.slice(0, 1)
Object.assign(high.me, { x: 36, y: -0.12, z: -112 })
for (let k = 0; k < 120; k++) high.tick()
assert.equal(high.teams[0].score, 0)
for (let k = 0; k < 120; k++) high.tick({ lift: true })
assert(high.me.y < 5, 'ceiling collision')
const rotating = new Game({ rule: 1, seed: 31, time: 45 * zones.length })
const visited = new Set()
while (!rotating.done) {
  rotating.tick()
  if (rotating.t % 45 > 33 && rotating.t % 45 < 34) {
    const dest = rotating.area
    const count = rotating.p.filter(
      (p) => p.id && Math.hypot(p.x - dest.x, p.z - dest.z) < 20 && Math.abs(p.y - dest.y) < 4,
    ).length
    if (count >= 4) visited.add(rotating.zone)
  }
}
assert.equal(visited.size, zones.length)
console.log('AI reached all rotating control points')

for (const zone of [0, 1, 2])
  for (const rule of [0, 1])
    for (const club of [0, 5])
      for (const level of [0, 1, 2]) {
        let end = 0
        const limit = [2, 3, 5][level],
          time = [60, 90, 120][level]
        const g = new Game({
          zone,
          rule,
          club,
          limit,
          time,
          level,
          seed: 11376 + games,
          emit: (k, a, b) => {
            if (k === 'touch') assert.notEqual(a.team, b.team)
            if (k === 'save' || k === 'point') assert.equal(b.left, 0)
            if (k === 'end') end++
          },
        })
        const [l, r, u, d] = perimeter
        let i = 0
        while (!g.done) {
          const me = g.me
          const dir = Math.atan2(g.area.z - me.z, g.area.x - me.x)
          g.tick({
            x: Math.cos(dir) * 0.8 + Math.sin(i * 0.025) * 0.35,
            z: Math.sin(dir) * 0.8 + Math.cos(i * 0.016) * 0.35,
            auto: true,
            jump: i % 197 === 0,
            catchBall: i % 180 === 0,
            dash: i % 359 === 0,
          })
          i++
          for (const a of g.p) {
            assert(
              a.x >= l && a.x <= r && a.z >= u && a.z <= d && Number.isFinite(a.y),
              'outside ' + zone + ': ' + [a.x, a.y, a.z],
            )
            assert(a.left >= 0 && a.left <= limit)
            assert.equal(!!a.out, !a.left)
          }
          if (i > time / step + 2) throw Error('no finish')
        }
        assert.equal(end, 1)
        assert.equal(g.t, time)
        const sum = (list, k) => list.reduce((s, b) => s + b[k], 0)
        assert.equal(sum(g.p, 'score'), sum(g.p, 'off'))
        assert(sum(g.p, 'score') > 0)
        if (!rule) {
          for (let n = 0; n < g.teamCount; n++)
            assert.equal(
              g.teams[n].score,
              sum(
                g.p.filter((p) => p.team === n),
                'score',
              ),
            )
        } else assert(sum(g.teams, 'score') <= time)
        assert(
          g
            .standings()
            .every((t) => t.rank === 1 + g.teams.filter((b) => b.score > t.score).length),
        )
        if (level === 1)
          scores.push([
            zones[zone].name,
            rule,
            club,
            g.teams.map((t) => t.score).join('/'),
            g.me.score,
            g.me.off,
          ])
        totalTicks += i
        points += sum(g.p, 'score')
        games++
      }
console.table(scores)
console.log({ games, totalTicks, points, result: 'PASS' })

// Close-range abilities, cover, charge use and recovery, without random AI.
{
  const g = new Game({ club: 0, zone: 0, seed: 74, limit: 5 }),
    [a, b, c, d, friend, far] = g.p
  g.ai = () => ({})
  g.p = g.p.slice(0, 6)
  g.bells = []
  for (const [p, x, z] of [
    [a, 9, -3.1],
    [b, 7, -3.1],
    [c, 15, -3.1],
    [d, 8, -1],
    [friend, 8, -5],
    [far, -6, -3],
  ]) {
    Object.assign(p, { x, z, y: 0.044, guard: 0, out: 0, wait: 0 })
  }
  for (let i = 0; i < 3; i++) g.point(a, b, false)
  assert.equal(a.wave, 3)
  assert.equal(a.blizzard, 5)
  assert(a.charged)
  g.avalanche()
  assert.equal(a.wave, 0)
  assert.equal(b.left, 0)
  assert.equal(c.left, 5, 'fort must block wave')
  assert.equal(d.left, 3)
  assert.equal(far.left, 5)
  assert.equal(friend.left, 5)
  assert.equal(a.score, 1)
  g.avalanche()
  assert.equal(d.left, 3)
  g.launch(a, d)
  assert(g.balls[0].charged)
  assert(!a.charged)
  g.impact(g.balls[0], d)
  assert.equal(d.left, 2)
  assert.equal(friend.left, 5)
  g.balls.length = 0
  g.point(d, a, false)
  assert.equal(a.left, 4)
  for (let j = 0; j < 213; j++) g.tick({ auto: true, visibleTarget: null })
  assert.equal(a.toss, 1, 'no automatic throwing outside the field of view')
  assert.equal(a.left, 5)
  assert.equal(a.combo, 0)
  assert.equal(g.teams[0].score, 1)
}
{
  const g = new Game({ zone: 1, seed: 151, limit: 5 })
  const a = g.me
  g.p = [a]
  g.bells = []
  const to = { x: a.x + 3, y: 2, z: a.z }
  for (let i = 0; i < 32; i++) g.tick({ toss: to })
  assert.equal(a.toss, 3)
  assert.equal(a.burst, 0)
  for (let j = 0; j < 120; j++) g.tick()
  assert.equal(a.burst, 3)
}
console.log('Snow wave, charge, recovery, visibility and quick throws passed')
import { lookController } from './src/look.js'
import { stairways } from './src/stairways.js'
function walkRoute(route, sprint = false) {
  const game = new Game({ time: 0, seed: 2234 })
  const a = game.me
  game.p = [a]
  const [sx, sz, sy] = route[0]
  Object.assign(a, { x: sx, z: sz, y: sy === undefined ? surface(sx, sz, 0.4) : sy + 0.067 })
  for (const [x, z, y] of route.slice(1)) {
    for (let frame = 0; frame < 850; frame++) {
      const d = Math.hypot(x - a.x, z - a.z)
      if (d < 0.068) break
      const factor = Math.max(d, (sprint ? 11.8 : 6.35) * step)
      game.tick({ x: (x - a.x) / factor, z: (z - a.z) / factor, sprint })
    }
    assert(Math.hypot(x - a.x, z - a.z) < 0.1, 'Walking obstacle ' + [x, z, a.x, a.z, a.y])
    if (y !== undefined) assert(Math.abs(a.y - y) < 0.68, 'Wrong tread ' + [x, z, y, a.y])
    assert(!a.flying)
  }
  assert(Math.abs(a.y - (route.at(-1)[2] ?? 0)) < 0.26)
}
for (const { id, pts } of stairways) {
  for (const sprint of [false, true]) {
    walkRoute(pts, sprint)
    walkRoute([...pts].reverse(), sprint)
  }
  console.log('Walked and ran up and down', id)
}
// The old shortcuts at z=-81 and x=135 crossed a full-height glass panel
// and an exterior window. Keep the same destinations via the surveyed doors.
// Preserve all route endpoints and go around the west return wall.
const throughGallery = [
  [58, -75],
  [66.5, -81],
  [66.5, -82.1],
  [70, -82.1],
]
const intoDining = [
  [70, -85.235],
  [78, -85.235],
  [78, -81],
]
for (const p of [
  [
    [26.5, -72],
    [26.5, -89],
    [51, -89],
    [51, -81],
    ...throughGallery.slice(0, 3),
    [69.5, -82.1],
    [69.5, -81],
    [69.5, -96],
    [66.75, -96],
  ],
  [
    [47, -81],
    ...throughGallery,
    ...intoDining,
    [82, -81],
    [82, -82.1],
    [128, -82.1],
    [128, -82],
    [115, -82],
    [115, -99],
    [136, -99],
    [138, -84],
    [140, -82],
  ],
  [
    [28.5, -140],
    [24, -142],
    [2, -148],
    [1, -156],
    [-1, -156],
    [-1, -183],
    [17, -183],
    [18, -183],
    [28, -181],
    [28.5, -180],
    [26, -186],
  ],
  [
    [44, -140],
    [50, -150],
    [55, -151],
    [55, -164],
    [56, -164],
    [56, -186],
    [48, -182],
    [44, -178],
  ],
  // The original tree bed beside the east straight crosses z=-26 at x=44.
  [[36, -26], [46, -29], [52, -27], [57, -26], [57, -81], ...throughGallery, ...intoDining, [82, -81]],
  [
    [-4.5, -144],
    [-1, -149],
    [-1, -157],
    [-4.5, -158.25],
  ],
  [
    [69, -81],
    [70, -81],
    ...intoDining,
    [82, -81],
    [82, -82.1],
    [107.5, -82.1],
    [106.6, -97],
    [106.6, -99],
    [107.5, -107],
  ],
]) {
  walkRoute(p)
  walkRoute([...p].reverse())
}
console.log('Seven two-way walking routes passed')
for (let i = 11; i < 15; i++) {
  const a = new Game({ zone: i }).me
  assert(!blocked(a.x, a.y + 0.74, a.z))
}
for (const rate of [30, 60, 120]) {
  let x = 0,
    y = 0
  const opt = { sensitivity: 100 },
    controller = lookController(opt)
  const eye = {
    turn(dx, dy) {
      x += dx
      y += dy
    },
  }
  for (let i = 0; i < rate; i++) {
    controller.pointer(450 / rate, 10 / rate)
    controller.update(1 / rate, eye)
  }
  assert(Math.abs(x - 450 * 0.00265) < 1e-6 && Math.abs(y - 0.021) < 1e-6)
  controller.reverse()
  for (let i = 0; i < rate; i++) controller.update(1 / rate, eye)
  assert(Math.abs(x - 450 * 0.00265 - Math.PI) < 1e-6)
  const before = x
  opt.sensitivity = 150
  controller.pointer(-120, 0)
  controller.update(1 / rate, eye)
  assert(Math.abs(x - before + 120 * 0.00265 * 1.5) < 1e-6)
  for (let i = 0; i < rate; i++) controller.update(1 / rate, eye)
  assert(Math.abs(x - before + 120 * 0.00265 * 1.5) < 1e-6)
}
console.log('Look, quick turn, sensitivity and zero drift passed')
import { trail } from './src/game.js'
for (const [u, v] of [
  [0, 11],
  [11, 0],
  [0, 12],
  [0, 13],
  [0, 1],
  [1, 0],
  [10, 1],
  [11, 12],
  [1, 11],
  [12, 1],
]) {
  const a = new Game({ zone: u, seed: 42 }).me
  const path = trail(a, zones[v])
  assert(path?.length, 'ground navigation ' + u + ' to ' + v)
  walkRoute([[a.x, a.z], ...path.map((p) => [p.x, p.z])])
}
console.log('Ten ground navigation routes passed')
// Each classroom joins an indoor gallery to a real terrace on the same level.
// Both doors, the central sliding pane and the original terrace are usable.
for (let row = 0; row < 3; row++)
  for (let i = 0; i < 6; i++) {
    const x = 4.68 + 0.105 * (row === 1) + i * 8.4,
      y = row === 2 ? 10.1 : 5.8,
      z = [-159.38, -213.98, -153.98][row] + 0.016 * i
    const p = (a, b) => [x + a, z + b, y]
    const passages = [-3.2, 3.2].map((dx) => [
      p(dx, 1.8),
      p(dx, -0.805),
      p(0, -0.805),
      p(0, -10.48),
    ])
    passages.push([p(0.5, 1.8), p(0.5, -0.84), p(0, -2), p(0, -10.48)])
    for (const route of passages)
      for (const sprint of [true, false]) {
        walkRoute(route, sprint)
        walkRoute([...route].reverse(), sprint)
      }
    assert(blocked(x + 2.59, y + 1.5, z), 'missing fixed glazing')
    assert(!blocked(x + 0.79, y + 1.5, z), 'sliding window blocked')
    assert(!blocked(x, y + 0.73, z - 8.6), 'terrace door blocked')
  }
console.log('18 classrooms, 12 original sills, 216 walk/run checks including return journeys')
import { classrooms } from './src/classrooms.js'
for (const r of classrooms) {
  const a = { x: r.x, z: r.z - 10.48, y: r.y }
  const b = {
    x: r.row === 0 ? zones[15].x : 21.48,
    z: r.row === 0 ? zones[15].z : r.z + 2.24,
    y: r.y,
  }
  for (const [u, v] of [
    [a, b],
    [b, a],
  ]) {
    const route = trail(u, v)
    assert(route, 'No route through ' + JSON.stringify(r))
    walkRoute([u, ...route].map(({ x, z, y }) => [x, z, y]))
  }
}
console.log('36 indoor navigation routes passed')
for (const path of [
  [
    [-6.5, -158.2, 5.8],
    [-6.5, -157.1, 5.8],
    [60.5, -157.1, 5.8],
  ],
  [
    [60.5, -157.1, 5.8],
    [56, -157.1, 5.8],
    [56, -199.75, 5.8],
    [60.72, -199.75, 5.8],
  ],
]) {
  walkRoute(path)
  walkRoute([...path].reverse())
}
for (const club of [0, 5])
  for (const rule of [0, 1]) {
    const g = new Game({ zone: 15, club, rule, seed: 123, time: 25 })
    for (const a of g.p) {
      assert(!blocked(a.x, a.y + 0.64, a.z))
      assert(trail(a, g.area), 'Classroom start disconnected')
    }
    let volley = 0
    for (let k = 0; k < 1500; k++) {
      g.tick({ auto: true })
      if (g.balls.length) volley++
    }
    assert(volley > 40, 'Indoor encounter did not start')
  }
console.log('Classroom starts, routes and snowball encounters passed for both rules and team sizes')
