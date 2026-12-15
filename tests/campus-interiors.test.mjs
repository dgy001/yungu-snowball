import test from 'node:test'
import assert from 'node:assert/strict'
import { patches } from '../.cache/patches.js'
import { zones, route } from '../src/campus.js'
import { physics, surface, canStand, blocked } from '../src/motion.js'
import { Game } from '../src/game.js'
import { trail, theatre } from '../src/navigation.js'
import { doors } from '../map/residence/places.js'
import { flight, towers } from '../map/residence/routes.js'
import { residenceHeights } from '../map/residence/floors.js'
import { descents } from '../map/teaching/sublevel.js'
import { parseSpot, spot } from '../src/inspect.js'

const landmark = (name) => zones.find((p) => p.name === name)
function walk(pts, sprint) {
  const [a] = pts
  const p = { x: a.x, z: a.z, y: surface(a.x, a.z, a.y + 0.24), hold: 0, walk: 0, vy: 0 }
  assert.ok(Math.abs(p.y - a.y) < 0.23, 'start ' + JSON.stringify(a))
  const step = (sprint ? 11.8 : 6.35) / 60
  for (const q of pts.slice(1)) {
    const limit = Math.ceil(Math.hypot(q.x - p.x, q.z - p.z) / step) + 85
    for (let t = 0; t < limit; t++) {
      const dx = q.x - p.x,
        dz = q.z - p.z,
        d = Math.hypot(dx, dz)
      if (d < 0.038) break
      const scale = Math.max(d, step)
      physics(p, { x: dx / scale, z: dz / scale, sprint }, 1 / 60, () => {})
      assert.ok(p.y > -6.3, 'fell through a floor')
    }
    assert.ok(
      Math.hypot(q.x - p.x, q.z - p.z) < 0.045,
      'blocked at ' + [p.x, p.y, p.z] + ' toward ' + [q.x, q.y, q.z],
    )
  }
  assert.ok(Math.abs(p.y - pts.at(-1).y) < 0.24, 'elevation ' + p.y + ' at ' + [p.x, p.z])
}
function roundTrip(pts) {
  for (const sprint of [false, true]) {
    walk(pts, sprint)
    walk(pts.slice().reverse(), sprint)
  }
}

test('two residence staircases, six transitions in each direction at both speeds', () => {
  for (const t of towers) for (let level = 0; level < 6; level++) roundTrip(flight(t, level))
})
test('residence corridor, lounge and stair routing on all six upper floors', () => {
  for (const y of residenceHeights.slice(1)) {
    const from = { ...landmark('宿舍客厅'), y }
    for (const [x, z] of [
      [197, 50],
      [160, 19],
      [225, 51],
      [163, 23],
      [212, 55],
    ]) {
      const dest = { x, z, y }
      assert.ok(canStand(x, z, y))
      const path = trail(from, dest)
      assert.ok(path?.length)
      assert.equal(path.at(-1), dest)
    }
  }
})
test('all nine basement staircases connect to the original campus floor', () => {
  for (const steps of descents) roundTrip(steps)
})
test('swing doors and terrace openings have physical clearance', () => {
  let checked = 0
  for (const patch of patches)
    if (/(reading-doors|shared-terraces)/.test(patch.file)) {
      for (const {
        at: [x, h, z],
      } of patch.checks) {
        const y = h - 0.82
        assert.equal(blocked(x, h, z, 0.062), false)
        roundTrip([
          { x, z: z + 1.46, y },
          { x, z: z - 1.46, y },
        ])
        checked++
      }
    }
  assert.equal(checked, 25)
})
test('both theatre aisles and stage steps work without flight', () => {
  for (const [door, aisle, riser] of [
    [-117.5, -118.5, -115.95],
    [-103, -102, -104.72],
  ]) {
    const p = [
      [64, door],
      [59, door],
      [58, aisle],
      [38.5, aisle],
      [38.5, riser],
      [37, riser],
      [30, riser],
    ]
    roundTrip(p.map(([x, z], i) => ({ x, z, y: i === 6 ? -3.7 : i > 2 ? -4.3 : 0 })))
    assert.ok(theatre.path({ x: 64, y: 0.018, z: door }, landmark('剧场舞台')))
  }
})
test('walk real waypoint chains between floors, from the pool and through the parking structure', () => {
  for (const [start, goal] of [
    ['钢琴长廊', '剧场舞台'],
    ['北区地库', '球馆地库'],
    ['北区地库', '教学楼中庭'],
    ['游泳馆', '球馆地库'],
    ['项目工坊', '教学楼中庭'],
    ['多功能厅', '宿舍客厅'],
    ['剧场舞台', '北区地库'],
    ['展陈大厅', '钢琴长廊'],
    ['宿舍客厅', '弹簧教室'],
    ['剧场舞台', '弹簧教室'],
    ['球馆地库', '宿舍客厅'],
    ['教学楼中庭', '弹簧教室'],
    ['弹簧教室', '中庭东南梯'],
    ['宿舍客厅', '食堂'],
  ]) {
    const a = landmark(start),
      b = landmark(goal)
    const path = trail(a, b)
    assert.ok(path, start + ' to ' + goal)
    roundTrip([a, ...path])
  }
})
test('snowballs reach opponents below ground and inspector reproduces the view', () => {
  for (const zone of ['剧场舞台', '北区地库', '球馆地库']) {
    const pos = landmark(zone)
    assert.equal(parseSpot(spot(pos, 0.32, -0.12)).y, pos.y)
    const g = new Game({ seed: 77, zone: zones.indexOf(pos) })
    g.ai = () => ({})
    const [a, b] = g.p
    g.p = [a, b]
    Object.assign(a, { x: pos.x, z: pos.z - 1, y: pos.y, guard: 0 })
    Object.assign(b, { x: pos.x, z: pos.z + 1, y: pos.y, guard: 0 })
    g.launch(a, b)
    for (let i = 0; i < 7; i++) g.tick()
    assert.equal(b.left, g.limit - 1, zone)
  }
})
test('all interior starts and the complete capture rotation', () => {
  assert.deepEqual(
    route.slice().sort((a, b) => a - b),
    zones.map((_, i) => i),
  )
  for (const [zone, p] of zones.entries())
    if (p.level !== undefined) {
      for (const rule of [0, 1])
        for (const club of [0, 4]) {
          const g = new Game({ zone, rule, club, seed: 42 })
          assert.equal(g.p.length, 8)
          for (const a of g.p) {
            assert.ok(canStand(a.x, a.z, a.y, 0.12), p.name + ' player ' + a.id)
            assert.ok(Math.abs(a.y - p.y) < 1.25, p.name + ' elevation ' + a.y)
          }
        }
    }
})

test('residence lounge to the doors, bedroom and desk on each upper storey', () => {
  const [x, z] = landmark('宿舍客厅').start
  const locations = [...doors, [197, 54], [200.06, 57.14], [202.25, 49.21]]
  for (const y of residenceHeights.slice(1)) {
    const start = { x, y, z }
    for (const [dx, dz] of locations) {
      const end = { x: dx, y, z: dz }
      const path = trail(start, end)
      assert.ok(path?.length, 'no doorway route ' + JSON.stringify(end))
      assert.equal(path.at(-1), end)
      roundTrip([start, ...path])
    }
  }
})

test('each floor-specific match spawn can walk or sprint to every floor-specific objective', () => {
  const locations = zones.filter((p) => p.level !== undefined)
  for (const a of locations) {
    const [x, z] = a.start
    const start = { x, z, y: surface(x, z, a.y + 0.36) }
    assert.ok(Math.abs(start.y - a.y) < 0.42, a.name + ' spawned on another level')
    for (const b of locations) {
      const path = trail(start, b)
      assert.ok(path?.length, a.name + ' to ' + b.name)
      assert.equal(path.at(-1), b, 'unexpected endpoint for ' + b.name)
      for (const sprint of [false, true]) walk([start, ...path], sprint)
    }
  }
})

test('residence sliders keep their original jambs and open leaf, on both ends of every floor', () => {
  const [x, z] = landmark('宿舍客厅').start
  for (const y of residenceHeights.slice(1)) {
    const start = { x, y, z }
    for (const [x, z] of [
      [206, 51.7],
      [172.45, 34.39],
    ]) {
      const path = trail(start, { x, y, z })
      assert.ok(path?.length)
      roundTrip([start, ...path])
    }
    for (const [x, z] of [
      [205.22, 52.53],
      [206.9, 52.57],
      [171.4, 34.07],
    ]) {
      assert.equal(canStand(x, z, y), false)
      assert.ok(blocked(x, y + 0.81, z, 0.062))
    }
  }
})

test('indoor steps descend one metre while both outdoor straights stay flat', () => {
  for (const x of [-38, 38]) {
    for (let z = -31; z <= 31; z++) assert.equal(surface(x, z, 0.25), 0.044)
  }
  const west = Array.from({ length: 15 }, (_, i) => 77.75 + i * 0.25)
  const heights = west.map((x) => surface(x, -53, 0.25))
  assert.equal(heights[0], 0.018)
  assert.equal(heights.at(-1), -0.982)
  assert.ok(new Set(heights).size >= 7)
  for (let i = 1; i < heights.length; i++) {
    const step = heights[i - 1] - heights[i]
    assert.ok(step >= 0 && step <= 0.25)
  }
  roundTrip([
    { x: 77.75, z: -53, y: 0.018 },
    { x: 82, z: -53, y: -0.982 },
  ])
  assert.equal(landmark('室内篮球馆').y, -0.982)
  assert.equal(landmark('羽毛球馆').y, -0.982)
})

test('swim in and out from all four pool edges, with both walking and sprinting', () => {
  for (const [x, z, dx, dz] of [
    [130, -17, 1, 0],
    [157, -17, -1, 0],
    [143, -26, 0, 1],
    [143, -8, 0, -1],
  ]) {
    for (const sprint of [true, false]) {
      const p = { x, z, y: surface(x, z, 0.24), vy: 0, hold: 0, walk: 0 }
      const notes = []
      const move = (direction) =>
        physics(p, { x: direction * dx, z: direction * dz, sprint }, 1 / 60, (k) => notes.push(k))
      for (let i = 0; i < 40; i++) move(1)
      assert.equal(p.swimming, true)
      assert.ok(Math.abs(p.y + 0.562) < 0.002)
      assert.deepEqual(notes, ['splash'])
      for (let i = 0; i < 42; i++) move(-1)
      assert.equal(p.swimming, false)
      assert.equal(p.y, 0.018)
    }
  }
})
