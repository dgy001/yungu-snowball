import test from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { clear, canStand, surface } from '../src/motion.js'
import { trail } from '../src/navigation.js'
import { locationName } from '../map/grounds/location.js'
import { approaches } from '../map/grounds/starts.js'
import { arrival } from '../map/grounds/arrival.js'
import { walk } from './walk.mjs'

// Deliberately use the measured opening centres, not the bounds of the
// furniture being tested. Both used to require sidestepping or jumping.
for (const [id, x, z, y, dx, dz] of [
  ['B1-West-R02', 7.688, -106.72, -4.3, 0, 1],
  ['L2-West-Link-R01', 12.749, -141.302, 5.8, 1, 0],
]) test(id + ' keeps a straight walk, sprint, guide and throw in both directions', () => {
  const g = new Game({seed: 7, zone: 1})
  g.p = [g.me]
  const point = d => {
    const X = x + dx*d, Z = z + dz*d
    return {x: X, z: Z, y: surface(X, Z, y+.24)}
  }
  for (const sign of [-1, 1]) {
    const a = point(-2.15*sign), b = point(2.15*sign)
    assert.ok(clear(a, b))
    for (const sprint of [false, true]) walk([a, b], sprint)
    const path = trail(a, b)
    assert.equal(path?.length, 1)
    walk([a, ...path], true)
    for (const height of [.84, 1.52]) {
      const ball = {...a, y:a.y+height, vx:dx*34*sign, vz:dz*34*sign, vy:0,
                    ttl:1, age:0, owner:g.me, live:true}
      g.balls = [ball]
      for(let t=0; t<4.3/34-1e-8; t+=1/60) g.tick({}, Math.min(1/60,4.3/34-t))
      assert.equal(g.balls.length, 1)
      assert.ok(Math.hypot(ball.x-b.x, ball.z-b.z)<.01)
    }
  }
})

test('classrooms keep one name from the inner wall to the glazing and door reveal', () => {
  const rooms = [
    [17.76, -228.529, 25.96, -219.954, 0, '创作教室'],
    [42.96, -228.48, 51.16, -219.905, 0, '创作教室'],
    [17.604, -173.929, 25.804, -165.354, 0, '阅读教室'],
    [4.45, -139.815, 13.725, -132.113, 5.8, '实验教室'],
    [128.589, -63.427, 134.876, -54.827, 5.8, '自习教室'],
    [128.572, -54.627, 134.859, -45.827, 5.8, '小组教室'],
    [128.556, -45.627, 134.841, -37.627, 5.8, '阅读教室'],
    [59.487, -216.347, 67.687, -207.772, 10.1, '阅读教室'],
    [67.303, -63.747, 72.774, -54.947, 10.1, '小组教室'],
    [67.286, -54.747, 72.757, -46.147, 10.1, '小组教室'],
    [84.34, -37.597, 92.536, -28.423, 10.1, '普通教室'],
    [92.741, -37.581, 100.936, -28.407, 10.1, '普通教室'],
    [101.14, -37.565, 109.336, -28.39, 10.1, '普通教室'],
    [84.34, -37.597, 92.538, -28.424, 14.4, '普通教室'],
    [92.74, -37.581, 100.938, -28.408, 14.4, '普通教室'],
    [101.139, -37.565, 109.338, -28.391, 14.4, '普通教室'],
  ]
  for(const [l,n,r,s,h,name] of rooms){
    let count = 0
    for(let x=l+.24;x<r-.17;x+=.265)for(let z=n+.24;z<s-.17;z+=.265){
      const y = surface(x,z,h+.23)
      if (Math.abs(y-h)>.3 || !canStand(x,z,y)) continue
      ++count
      assert.equal(locationName({x,y,z}), name, [x,y,z].join(','))
    }
    assert.ok(count>200, name+' has lost too much floor space')
  }
})

test('distinguish the front court, plaza, stage, seats and rear gallery even at the same level',()=>{
  for(const [x,z,y] of approaches[5]) assert.equal(locationName({x,y,z}),'宿舍前院')
  for(const [x,y,z,label] of [
    [112,.018,-136,'中心广场'], [215,.143,68,'宿舍附房'],
    [27.1,-3.732,-110.3,'多功能厅舞台'], [59.5,.018,-112.25,'剧场观众席'],
    [63.115,.018,-117.5,'剧场后廊'], [63.115,1.268,-109.445,'剧场控制室'], [21.48,5.768,-163.5,'弹簧教室'],
  ]) assert.equal(locationName({x,y,z}),label)
  const old={x:63.115,y:.018,z:-109.445}
  assert.equal(canStand(old.x,old.z,old.y),false)
  assert.deepEqual(arrival(old),{...old,y:1.268})
  let hits=0,booth=0
  for(let z=-119;z<=-101.5;z+=.25) for(let x=61.75;x<=64.25;x+=.25) {
    if(z>=-114&&z<=-106.5){
      assert.ok(!canStand(x,z,.018),'no floor under booth at '+[x,z])
      const p=arrival({x,y:.018,z})
      assert.equal(locationName(p),'剧场控制室')
      assert.ok(canStand(p.x,p.z,p.y))
      booth++
      continue
    }
    const y=surface(x,z,.25)
    if(Math.abs(y)>.15||!canStand(x,z,y))continue
    const name = locationName({x,y,z})
    if(name==='剧场后廊') hits++
    else assert.match(name,/梯/)
  }
  assert.equal(booth,341)
  assert.ok(hits>180&&hits+booth>=540,[hits,booth].join())
})
