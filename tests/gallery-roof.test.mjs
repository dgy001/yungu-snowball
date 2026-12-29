import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {stack} from '../src/terrain.js'
import {surface,canStand,blocked} from '../src/motion.js'
import {classrooms} from '../src/classrooms.js'
import {wallBays} from '../map/teaching/galleryDetails.js'
import {plantBanks,lightStrip} from '../map/grounds/roofPlantPlan.js'
import {locationName} from '../map/grounds/location.js'
import {walk} from './walk.mjs'

function cross(x,y,z,reach,alongX=false){
  const pair=[-reach,reach].map(t=>({x:x+(alongX?t:0),y,z:z+(alongX?0:t)}))
  for(const sprint of [false,true])for(const line of [pair,pair.toReversed()])walk(line,sprint)
}
test('classroom returns have twelve raised sills and six flush openings for feet and low throws',()=>{
  const game=new Game({seed:27,zone:20})
  game.p=[game.me]
  assert.equal(classrooms.filter(r=>r.sill).length,12)
  assert.equal(classrooms.length,18)
  for(const {x,y,z,sill} of classrooms){
    const centre=x+.5
    if(!sill)cross(centre,y,z,1.36)
    assert.equal(canStand(centre,z,y,.36),!sill)
    for(const sign of [-1,1])for(const h of [.45,1.43]){
      const shot={x:centre,y:y+h,z:z-.81*sign,vx:0,vy:0,vz:sign*34,ttl:1,age:0,live:true,owner:game.me}
      game.balls=[shot]
      for(let j=0;j<3;j++)game.tick()
      assert.equal(game.balls.length,sill&&h<.91?0:1,JSON.stringify({x,y,z,h,sign}))
    }
  }
})
test('the six shallow bays end at real walls and retain an unobstructed gallery',()=>{
  assert.equal(wallBays.length,6)
  for(const {x,y,z} of wallBays){
    assert.ok(blocked(x-.066,y+.84,z,.052),[x,y,z].join())
    assert.ok(!blocked(x+.49,y+.84,z,.05))
    cross(x+1.43,y,z,1.36)
  }
})
test('roof plant shares its support, stops throws and leaves aisles clear across every bank',()=>{
  for(const {x,y,z,w,d,h} of plantBanks){
    for(const dx of [0,w*.46,-w*.46]){
      assert.ok(blocked(x+dx,y+.58,z,.035))
      assert.ok(!canStand(x+dx,z,y,.28))
      assert.ok(Math.abs(stack(x+dx,z).at(-1)-y-h)<.075)
    }
    for(const sign of [-1,1]){
      const next=z+sign*(d/2+.815)
      const py=surface(x,next)
      assert.ok(Math.abs(py-y)<.067)
      assert.equal(locationName({x,y:py,z:next}),z< -100?'绿化屋面':'教学楼屋面')
      cross(x,py,next,w*.5+.31,true)
    }
  }
  const {x,y,z,h}=lightStrip
  assert.ok(Math.abs(surface(x,z)-y-h)<.055)
  assert.equal(locationName({x,y:surface(x,z),z}),'绿化屋面')
})
import {entrance,reception} from '../map/grounds/perimeterPlan.js'
import {canopyPiers,plantRooms} from '../map/grounds/southPlan.js'
test('gate openings admit players while piers, headers and the southern equipment stop throws',()=>{
  const {x,z,span}=entrance
  cross(x,.055,z,2.22)
  cross(-37.71,-.122,reception.z,2.05,true)
  assert.ok(blocked(x,4.5,z,.03))
  assert.ok(!blocked(x,3.76,z,.03))
  for(const k of [-1,1]){
    assert.ok(blocked(x+span*k/2,.89,z,.023))
    assert.ok(blocked(reception.x+k*2.742,4.08,reception.z,.035))
  }
  assert.ok(blocked(-13,3.83,-367,.035))
  assert.ok(!blocked(-13,2.08,-367,.035))
  assert.ok(blocked(70.35,5.17,-380.2,.032))
  assert.ok(!blocked(70.35,1,-380.2,.032))
  for(const [x,z]of canopyPiers)assert.ok(blocked(x,4.81,z,.03))
  for(const {p:[x,z]}of plantRooms){
    assert.ok(blocked(x,13.09,z,.03))
    assert.ok(!blocked(x,14.18,z,.03))
    assert.equal(locationName({x,y:13.688,z}),'幼儿园屋面')
  }
})
