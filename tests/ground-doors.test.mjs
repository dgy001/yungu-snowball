import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game } from '../src/game.js'
import { zones } from '../src/campus.js'
import { blocked, clear, surface, canStand } from '../src/motion.js'
import { locationName } from '../map/grounds/location.js'
import { arrival } from '../map/grounds/arrival.js'
import { levelPixel } from '../src/patch.js'
import { stack } from '../src/terrain.js'
import { walk, travel } from './walk.mjs'

const gates=[
  [48.78,7.955],[48.78,-7.955],[48.78,14.875],[48.78,-14.875],
  [157.535,20.922],[160.208,19.56],
]
function at([x,z],along=0,side=0) {
  const end=x>150
  const dx=end?.45399:-1,dz=end?.891007:0
  return {x:x+dx*along+dz*side,z:z+dz*along-dx*side,y:end?.143:.044}
}
function ball(g,a,b,h){
  const d=Math.hypot(b.x-a.x,b.z-a.z),v=34/d
  const shot={...a,y:a.y+h,vx:v*(b.x-a.x),vy:0,vz:v*(b.z-a.z),ttl:1,age:0,owner:g.me,live:true}
  g.balls=[shot]
  for(let t=0;t<1/v-1e-8&&g.balls.length;t+=1/60)g.tick({},Math.min(1/60,1/v-t))
  return !!(g.balls.length&&Math.hypot(shot.x-b.x,shot.z-b.z)<.01)
}
test('both directions of four equipment doors and two slanted openings match the model and radar',()=>{
  const g=new Game({seed:2026,zone:0})
  g.p=[g.me]
  for(const gate of gates){
    const [x,z]=gate
    assert.equal(levelPixel(stack(x,z),0),'#2a6071eb',gate.join())
    for(const side of [0,.102,-.102]){
      const pair=[at(gate,-1,side),at(gate,1,side)]
      assert.equal(locationName(pair[1]),x>150?'宿舍门厅':'看台器材间')
      assert.equal(locationName(pair[0]),x>150?'宿舍外廊':'看台外侧步道')
      for(const [a,b] of [pair,pair.toReversed()]){
        for(const sprint of [false,true])walk([a,b],sprint)
        assert.ok(clear(a,b))
        for(const h of [.48,.84,1.47])assert.ok(ball(g,a,b,h),[x,z,h,side].join())
      }
    }
    const hinge=x>150?.381:z===7.955?.423:z===-7.955?.443:.513
    const p=at(gate,.35,hinge)
    assert.ok(blocked(p.x,p.y+.7,p.z,.035))
    const a=at(gate,.35,hinge-.27),b=at(gate,.35,hinge+.23)
    assert.ok(!ball(g,a,b,.76)&&!ball(g,b,a,.76),'open leaf '+gate.join())
  }
})
test('nav enters and leaves the actual doors without cutting through a parked car or a handle',()=>{
  for(const [i,gate] of gates.entries()){
    const inside=at(gate,i===0?.80:i<4?1:.36,i===5?.13:0)
    for(const p of [inside,...(i===5?[at(gate,.683,.13)]:[])]){
      assert.ok(canStand(p.x,p.z,p.y,.35))
      for(const sprint of [false,true]){
        travel(p,zones[0],sprint)
        travel(zones[0],p,sprint)
      }
    }
  }
})
test('sealed grandstand pockets cannot trap a bookmark, seating decks and the driveway below stay intact',()=>{
  for(const [x,z] of [[44,5],[45,0],[45,-8.5],[45,16.5],[46.75,-21.5],[47.75,20.12]]){
    assert.ok(!canStand(x,z,.044),[x,z].join())
    const q=arrival({x,z,y:.044})
    assert.ok(q.x<42&&q.z===z&&canStand(q.x,q.z,q.y,.35))
    assert.equal(surface(q.x,q.z,.15),q.y)
  }
  assert.ok(surface(48.16,12.5,2.97)>2.67)
  assert.ok(surface(47.75,20.12,-2.9)<-4)
})
