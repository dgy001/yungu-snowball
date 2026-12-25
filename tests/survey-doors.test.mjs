import {test} from 'node:test'
import assert from 'node:assert/strict'
import {walk} from './walk.mjs'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {blocked,clear,surface,canStand} from '../src/motion.js'
import {Game} from '../src/game.js'
import {occupied} from '../map/teaching/fitOut.js'
import {locationName} from '../map/grounds/location.js'
import {roundWindows} from '../map/teaching/surveyDoors.js'
const at=(x,z,y=0)=>({x,z,y:surface(x,z,y+.24)})
test('Surveyed porthole leaves: walk, run, path, map, shots and solid parked sides',()=>{
 const g=new Game({seed:215})
 g.p=[g.me]
 assert.equal(roundWindows.length,8)
 for(const [x,z,s]of roundWindows){
  const a=at(x,z-.79),b=at(x,z+1.23)
  assert.equal(levelPixel(stack(x,z),0),'#2a6071eb')
  assert.ok(blocked(x+s*.458,.94,z+.59))
  assert.ok(blocked(x,2.41,z-.04))
  for(const [p,q]of [[a,b],[b,a]]){
   assert.ok(clear(p,q))
   const path=trail(p,q)
   assert.equal(path?.at(-1),q)
   for(const fast of [false,true]){walk([p,q],fast);walk([p,...path],fast)}
   const v=Math.sign(q.z-p.z)
   const ball={x,z:z-v*.94,y:.83,vx:0,vy:0,vz:34*v,ttl:1,age:0,owner:g.me,live:true}
   g.balls=[ball]
   for(let i=0;i<4;i++)g.tick()
   assert.ok(g.balls.length===1&&(ball.z-z)*v>.9,'shot '+[x,z,v])
  }
 }
})
test('Three C10 rooms have the published 24 double desks and 35 independent chairs',()=>{
 const rooms=occupied.filter(r=>r[2]==='seminar')
 assert.equal(rooms.length,3)
 for(const [,i,,y,all]of rooms){
  assert.equal(all.filter(p=>p[0]==='c10Desk').length,8)
  assert.equal(all.filter(p=>p[0]==='c10Chair').length,i===49?11:12)
  assert.ok(!all.some(p=>['island','group','study','sofa','conference'].includes(p[0])))
  for(const [type,x,z]of all)if(type.startsWith('c10')){
    assert.equal(locationName({x,y,z}),'小组教室')
    assert.ok(blocked(x,y+(type==='c10Desk'?.724:.39),z))
    assert.ok(!canStand(x,z,y,.25))
    assert.ok(!blocked(x,y+1.17,z))
    assert.equal(levelPixel(stack(x,z),y),'#b7dde4e3')
  }
 }
 assert.equal(locationName({x:46.904,y:.018,z:-169.335}),'普通教室')
 for(const [x,z]of [[76.879,-28.295],[83.179,-28.283]])assert.ok(blocked(x,16.955,z))
})
