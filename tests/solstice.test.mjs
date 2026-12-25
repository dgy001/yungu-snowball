import assert from 'node:assert/strict'
import test from 'node:test'
import {Game,physics,canStand,clear,trail,step,zones} from '../src/game.js'
import {arrive,begins,winterDestination} from '../src/solstice.js'
import {walk,travel} from './walk.mjs'
import {paneHit} from '../map/teaching/winterPlay.js'
import {seats} from '../map/teaching/winterObjects.js'

test('Winter classroom map label is reachable both ways from every regular start, walking and sprinting',()=>{
  assert.equal(zones.length,31)
  for(const origin of zones)for(const sprint of [false,true]){
    travel(origin,winterDestination,sprint)
    travel(winterDestination,origin,sprint)
  }
})

test('All 22 seats, no phantom opponent or timer, full match ends after 90 s',()=>{
  assert.equal(new Set(seats.map(s=>s.x+' '+s.z)).size,22)
  const g=new Game({seed:78,time:0,zone:16})
  arrive(g)
  for(let n=0;n<600;n++)g.tick()
  assert.equal(g.time,Infinity)
  assert.deepEqual(g.p,[g.me])
  for(const [x,z] of begins)assert.ok(canStand(x,z,5.768,.07))
  for(const club of [0,4]){
    const match=new Game({seed:1000+club,time:90,club,zone:16})
    arrive(match,false)
    for(let n=0;n<90/step+3;n++)match.tick()
    assert.equal(match.t,90)
    assert.equal(match.done,true)
    assert.equal(match.p.length,8)
    assert.ok(match.p.some(a=>a.hits>0))
  }
})
test('Solstice room glass stops fast shots both ways. Open door passes them.',()=>{
 const g=new Game({seed:17,time:0})
 arrive(g)
 for(const dir of [1,-1])for(let i=0;i<20;i++)for(const x of [129.948,131.165,132.238,133.6,128.7]){
   const glass=x!==129.948
   const b={x,y:7.572,z:-92.127-dir*(.61+i*.027),vx:0,vy:0,vz:dir*34,owner:g.me,age:0,live:true,ttl:1}
   g.balls=[b]
   for(let j=0;j<3;j++)g.tick()
   assert.equal(g.balls.length,glass?0:1,[dir,x,i])
   if(glass)assert.equal(paneHit(b)?.side,-dir,[dir,x,i,b.z])
 }
})
test('Terrace doorway is traversable in both directions, glass stays solid even in a dash',()=>{
 const y=5.768
 for(const s of [-1,1]){
   const x=129.93,a={x,z:-92.127-1.53*s,y},b={x,z:-92.127+1.53*s,y}
   assert.ok(clear(a,b))
   for(const sprint of [false,true])walk([a,b],sprint)
   const path=trail(a,b)
   assert.ok(path?.length)
   walk([a,...path],false)
   for(const X of [x,132.65]){
     const p={...a,x:X,hold:0,walk:0,vy:0}
     for(let j=0;j<10;j++)physics(p,{z:s,x:0,dash:j===0,sprint:true},step,()=>{})
     assert.equal((p.z+92.127)*s>.85,X===x,'dash '+JSON.stringify([p.x,p.z]))
   }
 }
})

