import {test} from 'node:test'
import assert from 'node:assert/strict'
import {blocked,canStand,clear,surface} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {locationName} from '../map/grounds/location.js'
import {readingCases,readingTrace,baffles} from '../map/teaching/readingStair.js'
import {walk} from './walk.mjs'
function spot(x,z,h){
  const y=surface(x,z,h+.18)
  assert.ok(Math.abs(y-h)<.214 && canStand(x,z,y,.35),'bad starting point '+[x,y,z])
  assert.ok(!blocked(x,y+.84,z,.067))
  return {x,y,z}
}
function travel(from,to){
  const path=trail(from,to)
  assert.ok(path?.at(-1)===to,'unconnected '+JSON.stringify([from,to]))
  for(const run of [false,true])walk([from,...path],run)
  return path
}
test('learning centre has real 2F to 4F treads, also in reverse, and two passing lanes',()=>{
  const centre=readingTrace.map(row=>spot(...row))
  for(const pt of centre)assert.equal(locationName(pt),'学习中心书梯')
  for(const lane of [centre,[spot(52.1,-121.32,5.8),spot(37.65,-122.858,10.1)],
          [spot(36.65,-121.94,10.1),spot(21.6,-122.244,14.4)]]){
    for(const pts of [lane,lane.toReversed()])
      for(const run of [true,false])walk(pts,run)
  }
  // CampusScene and ygmodel agree at this XY. Avatar feet sit 18 mm above the top.
  const westFlight=spot(31.608,-120.891,11.53333+.018)
  assert.ok(Math.abs(westFlight.y-(11.53333+.018))<.002)
  const probes=[...centre,spot(38.73,-120.72,10.1),spot(36.65,-122.13,10.1),
    westFlight,spot(56.25,-119,5.8),spot(55,-114,5.8),
    spot(17,-116,14.4),spot(55,-114,14.4),spot(21.6,-122.24,14.4),
    spot(52.24,-121.2,5.8),spot(41.08,-109.3,5.8),spot(42,-106,10.1),spot(59.214,-119.36,10.1)]
  for(const a of probes)for(const b of probes)if(a!==b){
    const route=travel(a,b)
    if(a===probes[11]&&b===probes[13]){
      assert.ok(route.some(k=>k.x>34&&k.x<40&&k.z< -119))
      assert.ok(route.length<12)
    }
  }
})
test('3F landing is separated from the stacks at the same height. Routes use a real exit',()=>{
  const landing=spot(36.65,-119.744,10.1),hall=spot(42,-116.5,10.1)
  assert.ok(!clear(landing,hall))
  for(const [u,v]of [[landing,hall],[hall,landing]]){
    const steps=travel(u,v)
    assert.ok(steps.some(q=>q.y<6.1||q.y>14.1))
  }
  assert.ok(blocked(43,10.87,-106)) // table, not an aisle
  assert.ok(!canStand(43,-106,10.143,.35))
})
test('bookcase fronts, plinths, stair tiles and suspended panels stop throws at their physical elevation',()=>{
  assert.equal(readingCases.length,37)
  for(const {x,y,z,h,foot}of readingCases){
    assert.ok(h>.32&&y>=foot)
    for(const u of [foot+.143,y+h*.61,y+h-.079])assert.ok(blocked(x,u,z-.21,.045),[x,u,z])
  }
  for(const [a,b,y] of baffles){
    for(let x=a+.22;x<b;x+=.56)assert.ok(blocked(x,y-.139,-121.52,.031))
  }
  assert.equal(levelPixel(stack(36.75,-118.75),10.1),'#b7dde4e3')
  assert.notEqual(levelPixel(stack(36.75,-120),10.1),'#b7dde4e3')
})
