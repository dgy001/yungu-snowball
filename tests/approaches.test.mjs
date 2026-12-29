import {test} from 'node:test'
import assert from 'node:assert/strict'
import {zones, obstacles} from '../src/campus.js'
import {approaches} from '../map/grounds/starts.js'
import {centreline} from '../map/grounds/promenade.js'
import {locationName} from '../map/grounds/location.js'
import {obstacleLookup} from '../map/grounds/obstacleLookup.js'
import {trail} from '../src/navigation.js'
import {blocked,canStand,surface} from '../src/motion.js'
import {walk} from './walk.mjs'
function pair(a,b){
  for(const [p,q] of [[a,b],[b,a]]){
    const route=trail(p,q)
    assert.ok(route?.length,'No path '+JSON.stringify([p,q]))
    assert.equal(route.at(-1),q)
    for(const sprint of [false,true])walk([p,...route],sprint)
  }
}

test('all 31 approach banks have 18 usable sites and two-way routes to the target at both speeds',()=>{
  assert.equal(approaches.length,zones.length)
  assert.equal(zones.length,31)
  for(const [i,bank] of approaches.entries()){
    assert.equal(bank.length,18,zones[i].name)
    for(const [x,z,y] of bank){
      assert.ok(canStand(x,z,y) && !blocked(x,y+.85,z))
      assert.ok(Math.abs(surface(x,z,y+.22)-y)<.235)
      pair({x,y,z},zones[i])
    }
  }
})
test('the 49 measured bridge sections, the underpass and plaza tiers are distinct walking layers',()=>{
  const curve=centreline.map(([x,y,z])=>({x,y,z}))
  assert.equal(curve.length,49)
  for(const p of curve){
    assert.ok(Math.abs(surface(p.x,p.z,p.y+.13)-p.y)<.145)
    assert.equal(locationName(p),'滨河步桥')
    assert.ok(!blocked(p.x,p.y+.84,p.z))
  }
  for(const sprint of [false,true]){
    walk(curve,sprint)
    walk(curve.slice().reverse(),sprint)
  }
  const a={x:77,z:-271,y:-.78},b={x:88,z:-271,y:-.78}
  // The old crossing, now open water, must still be traversable. No
  // invisible railing, floating deck, or forced detour to the new bridge.
  const oldA={x:120.75,z:-231,y:-.732},oldB={x:120.75,z:-222,y:-.732}
  assert.equal(locationName(oldA),'滨河冰面')
  assert.equal(trail(oldA,oldB)?.length,1)
  pair(oldA,oldB)
  assert.ok(!blocked(120.75,1.38,-226.25))
  assert.equal(locationName(a),'滨河冰面')
  assert.equal(trail(a,b)?.length,1)
  pair(a,b)
  pair(curve[0],curve.at(-1))
  pair(curve[24],{x:105,y:.018,z:-136})
  const c={x:106,y:.018,z:-133}, d={x:124.75,y:1.018,z:-133}
  assert.equal(trail(c,d)?.length,1)
  assert.equal(locationName(d),'中心广场')
  pair(c,d)
  assert.ok(blocked(82,1.35,-271))
  assert.ok(!blocked(82,.10,-271))
  assert.ok(!blocked(82,2.23,-271))
  assert.ok(!blocked(120.75,.10,-226.25))
  assert.ok(!blocked(120.75,2.23,-226.25))
})
test('spatial lookup retains the edge of every Christmas obstacle, including ball margins',()=>{
  const near=obstacleLookup(obstacles)
  for(const o of obstacles)for(let i=0;i<32;i++) {
    const a=i*Math.PI/16, r=o.r+.5
    assert.ok(near(o.x+Math.cos(a)*r,o.z+Math.sin(a)*r).includes(o))
  }
})
