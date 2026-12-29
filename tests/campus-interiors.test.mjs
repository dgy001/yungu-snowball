import { locationName } from '../map/grounds/location.js'
import { stack } from '../src/terrain.js'
import { levelPixel } from '../src/patch.js'
import {walk,travel} from './walk.mjs'
import { classrooms } from '../src/classrooms.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { patches } from '../.cache/patches.js'
import { zones, route } from '../src/campus.js'
import { physics, surface, canStand, blocked, clear } from '../src/motion.js'
import { Game } from '../src/game.js'
import { trail, theatre } from '../src/navigation.js'
import { doors } from '../map/residence/places.js'
import { flight, towers } from '../map/residence/routes.js'
import { residenceHeights } from '../map/residence/floors.js'
import { descents } from '../map/teaching/sublevel.js'
import { parseSpot, spot } from '../src/inspect.js'

const landmark = (name) => zones.find((p) => p.name === name)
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
    assert.ok(theatre.path({ x: 64, y: 0.018, z: door }, landmark('多功能厅舞台')))
  }
})
test('walk real waypoint chains between floors, from the pool and through the parking structure', () => {
  for (const [start, goal] of [
    ['钢琴长廊', '多功能厅舞台'],
    ['教学楼地库', '球馆地库'],
    ['教学楼地库', '教学楼中庭'],
    ['游泳馆', '球馆地库'],
    ['项目工坊', '教学楼中庭'],
    ['宿舍活动厅', '宿舍客厅'],
    ['多功能厅舞台', '教学楼地库'],
    ['展陈大厅', '钢琴长廊'],
    ['宿舍客厅', '弹簧教室'],
    ['多功能厅舞台', '弹簧教室'],
    ['球馆地库', '宿舍客厅'],
    ['教学楼中庭', '弹簧教室'],
    ['弹簧教室', '中庭西北梯'],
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
  for (const zone of ['多功能厅舞台', '教学楼地库', '球馆地库']) {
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

const atFloor = ([x, z]) => ({ x, z, y: surface(x, z, 0.24) })

test('dining entrances work in both directions with the display, frames and tables in place', () => {
  roundTrip(
    [
      [66.5, -82.1],
      [70, -82.1],
    ].map(atFloor),
  )
  for (const z of [-90.485, -87.86, -85.235]) {
    for (const offset of [-0.25, 0, 0.25]) {
      const passage = [
        [73, z + offset],
        [78, z + offset],
      ].map(atFloor)
      assert.ok(clear(...passage))
      roundTrip(passage)
    }
  }
  // Two signs are against the fixed panels. Turn on the gallery side.
  for (const end of [-89.45, -86.4, -89.185, -86.535]) {
    const passage = [
      [73, end],
      [74.75, end],
      [74.75, -87.86],
      [78, -87.86],
    ].map(atFloor)
    assert.ok(clear(passage[2], passage[3]))
    roundTrip(passage)
  }
  for (const [x, aisle] of [
    [104.14, 106.59],
    [106.59, 106.59],
    [112.54, 114.99],
    [114.99, 114.99],
  ]) {
    const passage = [
      [x, -100],
      [x, -97.15],
      [aisle, -97.15],
      [aisle, -94],
    ].map(atFloor)
    assert.ok(clear(passage[0], passage[1]))
    roundTrip(passage)
  }
})

test('dining windows, jambs, display and gallery wall stop players and snowballs', () => {
  for (const [x, z, dx, dz] of [
    [67.83, -81, 0.55, 0],
    [75.83, -81, 1, 0],
    [75.83, -89.35, 1.18, 0],
    [75.83, -88.43, 0.52, 0],
    [75.83, -87.26, 0.52, 0],
    [75.386, -89.185, 1.02, 0],
    [75.384, -86.535, 1.02, 0],
    [134.94, -82, 1, 0],
    [108.14, -98.17, 0, 1],
    [105.36, -98.17, 0, 1],
  ]) {
    assert.equal(canStand(x, z, 0), false, [x, z].join())
    for (const h of [0.84, 1.8]) assert.ok(blocked(x, h, z, 0.062), [x, h, z].join())
    for (const dir of [1, -1]) {
      const a = atFloor([x - dir * dx, z - dir * dz])
      const b = atFloor([x + dir * dx, z + dir * dz])
      assert.equal(clear(a, b), false, [x, z].join())
      assert.ok(canStand(a.x, a.z, a.y), JSON.stringify(a))
      for (const sprint of [false, true]) {
        const p = { ...a, vy: 0, hold: 0, walk: 0 }
        for (let i = 0; i < 35; i++)
          physics(p, { x: dir * Math.sign(dx), z: dir * Math.sign(dz), sprint }, 1 / 60, () => {})
        assert.ok(dir * ((p.x - x) * dx + (p.z - z) * dz) < 0, [x, z, dir, sprint].join())
      }
    }
  }
  assert.ok(blocked(107.18, 2.43, -98.17))
})

test('dining routes cross the gallery directly and use the north doors for the lawn', () => {
  const hall = atFloor([107.5, -86])
  for (const [end, limit] of [
    [[71, -81], 50],
    [[140, -82], 75],
  ]) {
    const dest = atFloor(end)
    for (const [a, b] of [
      [hall, dest],
      [dest, hall],
    ]) {
      const path = trail(a, b)
      assert.ok(path?.length)
      assert.equal(path.at(-1), b)
      let length = 0,
        prev = a
      for (const pt of path) {
        length += Math.hypot(pt.x - prev.x, pt.z - prev.z)
        prev = pt
      }
      assert.ok(length < limit, 'detour ' + length)
      if (dest.x > 130) assert.ok(path.some((p) => p.z < -98.17))
      for (const sprint of [false, true]) walk([a, ...path], sprint)
    }
  }
})

test('fast snowballs burst on thin dining glass at different starting distances but clear the doors', () => {
  const g = new Game({ seed: 301, zone: zones.indexOf(landmark('食堂')) })
  g.p = [g.me]
  for (const dir of [1, -1])
    for (let i = 0; i < 24; i++) {
      for (const [z, glass] of [
        [-88.56, true],
        [-87.26, true],
        [-87.86, false],
        [-81, true],
        [-85.235, false],
        [-90.485, false],
      ]) {
        const b = {
          x: 75.84 - dir * (0.7 + i * 0.025),
          y: 0.84,
          z,
          vx: dir * 34,
          vy: 0,
          vz: 0,
          owner: g.me,
          age: 0,
          live: true,
          ttl: 1,
        }
        g.balls = [b]
        for (let n = 0; n < 4; n++) g.tick()
        assert.equal(g.balls.length, glass ? 0 : 1, [dir, z, i].join())
        if (glass) assert.ok(Math.abs(b.x - 75.84) < 0.25, JSON.stringify([b.x, dir, z, i]))
      }
    }
})

test('both ends of the residence retain three narrow passages per side on six floors', () => {
  for (const y of residenceHeights.slice(1)) {
    for (const [x, z, u, v] of [
      [157.45, 24.26, 0.883, -0.469],
      [157.567, 21.774, 0.883, -0.469],
      [158.17, 24.51, 0.349, 0.937],
      [223.929, 58.127, 0.141, 0.99],
      [225.865, 56.558, 0.141, 0.99],
      [223.32, 57.68, 0.963, -0.268],
    ]) {
      roundTrip([-0.56, 0.56].map((d) => ({ x: x + d * v, y, z: z - d * u })))
      assert.equal(blocked(x, y + 0.84, z), false)
    }
    for (const [x, z] of [
      [157.567, 21.774],
      [225.865, 56.558],
      [223.27, 56.25],
    ]) {
      const start = { ...landmark('宿舍客厅'), y }
      const path = trail(start, { x, y, z })
      assert.ok(path?.length)
      roundTrip([start, ...path])
    }
  }
})

test('the original teaching street walls block sight and the routes use the real side passages', () => {
  for (const [x, z] of [
    [-4.5, -148.4],
    [-4.5, -156.4],
    [28.5, -151.42],
    [28.5, -157.25],
    [28.5, -165.33],
    [28.5, -173.93],
    [44, -151.4],
    [44, -157.25],
    [45, -165.3],
    [45, -173.9],
    [41, -95.8],
  ]) {
    assert.equal(blocked(x, 0.84, z), true)
    assert.equal(canStand(x, z, 0), false)
    assert.equal(clear({ x, y: 0, z: z - 0.65 }, { x, y: 0, z: z + 0.65 }), false)
  }
  for (const [start, end] of [
    [
      [-4.5, -144],
      [-4.5, -158.25],
    ],
    [
      [28.5, -140],
      [28.5, -180],
    ],
    [
      [44, -140],
      [44, -178],
    ],
    [
      [51, -81],
      [66.5, -81],
    ],
  ]) {
    const a = atFloor(start),
      b = atFloor(end)
    const path = trail(a, b)
    assert.ok(path?.length > 1)
    roundTrip([a, ...path])
  }
})

test('thrown snowballs hit the fixed glass and sills, but cross the open panes and doors', () => {
  const g = new Game({ seed: 330, zone: zones.indexOf(landmark('弹簧教室')) })
  g.p = [g.me]
  function check(x, y, z, solid) {
    assert.equal(blocked(x, y, z, 0.025), solid, [x, y, z].join())
    for (const dir of [-1, 1])
      for (const distance of [0.65, 1.01]) {
        const b = {
          x,
          y,
          z: z - dir * distance,
          vx: 0,
          vy: 0,
          vz: dir * 34,
          owner: g.me,
          age: 0,
          live: true,
          ttl: 1,
        }
        g.balls = [b]
        for (let frame = 0; frame < 3; frame++) g.tick()
        assert.equal(g.balls.length, solid ? 0 : 1, [x, y, z, dir, distance].join())
      }
  }
  const gallery = patches.find((p) => p.file.endsWith('/shared-terraces.json'))
  assert.equal(gallery.ops.filter((o) => o.type === 'slide').length, 20)
  for (const {
    at: [x, h, z],
  } of gallery.checks) {
    for (const u of [-0.92, 0, 0.92]) check(x + u, h + 0.31, z, u !== 0)
  }
  check(3.12, 10.5, -216.486, true)
  for (const { x, y, z, row } of classrooms) {
    for (const d of [-3.2, 0.5, 3.2, 1.53, 2.44])
      check(x + d, y + 1.42, z, d === 1.53 || d === 2.44)
    for (const d of [0, 1.8, -1.8]) check(x + d, y + 0.83, z - 8.6, d !== 0)
    check(x + 0.5, y + 0.45, z, row !== 2)
  }
})
import { nets,planHeight } from '../map/sports/levels.js'
import { updateTrail } from '../src/navigation.js'

test('badminton nets block players and strikes at the mesh, leaving the lower gap and aisle open',()=>{
  const y=-.982, game=new Game({seed:27,zone:20})
  game.p=[game.me]
  for(const [x,z0,z1] of nets){
    const z=(z0+z1)/2
    assert.ok(!canStand(x,z,y))
    assert.equal(levelPixel(stack(x,z),planHeight(x,z)),'#b7dde4e3')
    const a={x:x-1.25,y,z}, b={x:x+1.25,y,z}
    for (const [start,end] of [[a,b],[b,a]]) {
      const path=trail(start,end)
      assert.ok(path?.length>1)
      for(const sprint of [false,true]) walk([start,...path],sprint)
    }
    for(const sign of [-1,1]) for(const h of [-.51,.13,.86]) {
      const shot={x:x-sign*.88,y:h,z,vx:sign*34,vy:0,vz:0,ttl:1,age:0,live:true,owner:game.me}
      game.balls=[shot]
      for(let f=0;f<3;f++)game.tick()
      assert.equal(game.balls.length,h===.13?0:1)
    }
  }
  for(const x of [93.18,108.84]){
    const z=-21.9
    roundTrip([{x:x-1,y,z},{x:x+1,y,z}])
    assert.ok(clear({x:x-1,y:-.5,z},{x:x+1,y:-.5,z}))
  }
  assert.equal(planHeight(20,0),0)
  assert.equal(planHeight(91,-55),-1)
  assert.equal(planHeight(143,-17),-.58)
  assert.equal(locationName({x:224.96,y:.143,z:54.75}),'宿舍洗衣房')
})

test('indoor players walk outside before a marked climb, crossing and landing on a roof',()=>{
  for(const [i,j] of [[11,2],[2,11],[7,30],[30,7],[2,7],[7,2]]){
    for(const sprint of [false,true]) travel(zones[i],zones[j],sprint)
  }
  const g={me:{...zones[11]},pin:zones[2],t:0}
  updateTrail(g)
  assert.ok(g.way.points.length>3)
  const climb=g.way.points.findIndex(p=>p.air==='rise')
  for(let i=0;i<climb;i++){
    Object.assign(g.me,g.way.points[0])
    updateTrail(g)
  }
  assert.equal(g.way.points[0].air,'rise')
  g.me.y=29
  g.me.flying=true
  updateTrail(g)
  assert.equal(g.way.points[0].air,'cross')
  Object.assign(g.me,{x:g.pin.x,z:g.pin.z})
  updateTrail(g)
  assert.equal(g.way.points[0].air,'land')
})
