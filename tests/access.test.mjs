import {test} from 'node:test'
import assert from 'node:assert/strict'
import {walk} from './walk.mjs'
import {surface,canStand,clear,blocked} from '../src/motion.js'
import {Game} from '../src/game.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {towers,flight} from '../map/residence/routes.js'
import {banks,landing,nearLift} from '../map/residence/liftPlan.js'
import {meetings} from '../map/teaching/meetingPlan.js'
import {occupied} from '../map/teaching/fitOut.js'
import {locationName} from '../map/grounds/location.js'
import {wallBowls,basins} from '../map/teaching/theatreWash.js'
const foot=(x,z,y=0)=>({x,z,y:surface(x,z,y+.22)})
function both(p) {
 for(const route of [p,[...p].reverse()])for(const fast of [false,true])walk(route,fast)
}
test('Seven landings per tower open onto a walkable stair lobby at the selected elevation',()=>{
 for(const [i,b]of banks.entries())for(let f=0;f<7;f++){
   const {x,z,y}=landing(i,f),p=foot(x,z,y)
   assert.ok(canStand(x,z,p.y,.36)&&Math.abs(p.y-y)<.15)
   assert.deepEqual(nearLift(p),{bank:i,floor:f})
   assert.equal(nearLift({...p,flying:true}),undefined)
   assert.equal(nearLift({...p,x:b.x-Math.cos(b.angle),z:b.z-Math.sin(b.angle)}),undefined)
   const tower=towers[i], [u,v]=f?tower.door:tower.lobby,q=foot(u,v,y)
   const path=trail(p,q)
   assert.equal(path?.at(-1),q)
   both([p,...path])
   if(f!==6)both(flight(tower,f))
 }
})
test('Original door frames, rear servery aisles and the four north entries pass on foot and in navigation',()=>{
 const routes=[]
 for(const x of [104.14,106.59,112.54,114.99])for(const a of [-.12,0,.12])routes.push([x+a,-99.9,x+a,-92.54])
 for(const z of [-90.485,-87.97,-85.235])routes.push([73.2,z,78,z])
 for(const x of [76.96,77.16,77.36])routes.push([x,-98.83,x,-95.41])
 for(const x of [100.48,106.778,125.74])routes.push([x,-79.9,x,-74.74])
 routes.push([105.72,-77.67,106.86,-77.67],[124.17,-74.7,124.17,-71.64],
 [127.19,-74.25,127.19,-71.93],[133.35,-73.83,136.4,-73.83])
 for(const [x,z,u,v]of routes){
   const p=foot(x,z),q=foot(u,v)
   assert.ok(clear(p,q),[x,z,u,v].join('/'))
   both([p,q])
   for(const [a,b]of [[p,q],[q,p]]){
    const path=trail(a,b)
    assert.equal(path?.at(-1),b,[x,z,u,v].join('/'))
    both([a,...path])
   }
 }
})
test('Kitchen openings remain clear on the map and pass a fast throw in either direction',()=>{
 const g=new Game({seed:527});g.p=[g.me]
 for(const [x,z]of [[100.48,-76.4],[106.778,-76.4],[125.74,-76.4],[77.16,-96.83]]){
  assert.equal(levelPixel(stack(x,z),0),'#2a6071eb')
  for(const s of [-1,1]){
   const ball={x,y:.79,z:z-s*.94,vx:0,vy:0,vz:s*34,live:true,ttl:1,age:0,owner:g.me}
   g.balls=[ball]
   for(let i=0;i<4;i++)g.tick()
   assert.equal(g.balls.length,1,[x,z,s].join('/'))
   assert.ok((ball.z-z)*s>.9)
  }
 }
 // The ends of the earlier counters now belong to the east and central aisles.
 for(const x of [125.24,107.52]){
   const a=foot(x,-77.46),b=foot(x,-75.47)
   assert.ok(!blocked(x,.8,-76.4,.054))
   assert.ok(clear(a,b)&&clear(b,a))
   both([a,b])
 }
 for(const [x,z]of [[121.92,-76.4],[126.13,-76.4],[106.35,-76.71],[109.94,-76.4],[77.87,-96.8],[98.4,-76.4],[100.98,-76.4]]){
  assert.ok(blocked(x,.8,z,.054),[x,z].join('/'))
 }
})
test('Meeting rooms have a shared tabletop and display instead of pupils or a teacher station',()=>{
 const rows=occupied.filter(r=>r[2]==='meeting')
 assert.equal(rows.length,meetings.size)
 for(const [f,i,,y,items]of rows){
  assert.ok(items.some(([t])=>t==='presentation'))
  assert.ok(!items.some(([t])=>['pupil','lectern','board','instructor'].includes(t)))
  assert.equal(items.filter(([k])=>k==='meeting').length,meetings.get(f*1000+i)[3])
  const [,u,v,turn]=items.find(([k])=>k==='presentation')
  const face={x:u-.15*Math.cos(turn*Math.PI/2),y:y+.73,z:v-.15*Math.sin(turn*Math.PI/2)}
  for(const [t,x,z]of items)if(t==='meeting'){
    const seat={x,y:y+.57,z}
    assert.ok(clear(seat,face)&&clear(face,seat),'meeting view '+[f,i,x,z])
    assert.equal(locationName({x,y,z}),'会议室')
    assert.ok(blocked(x,y+.736,z))
  }
 }
 for(const [f,x,z]of basins)assert.ok(blocked(x,1.5+4.3*f+.735,z+.249))
 for(const [f,x,z]of wallBowls)assert.ok(blocked(x,1.5+4.3*f+.58,z+.156))
})
