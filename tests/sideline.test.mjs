import test from 'node:test'
import assert from 'node:assert/strict'
import {concourse,courtside,glassDoors,sideline} from '../map/sports/sidelinePlan.js'
import {position} from '../map/grounds/landmarkPlan.js'
import {blocked,canStand,surface,clear,physics} from '../src/motion.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {walk} from './walk.mjs'
import {trail} from '../src/navigation.js'

function at(x,z){return {x,z,y:surface(x,z,.274)}}
function lane(a,b,label){
 for(const [p,q] of [[a,b],[b,a]]){
   assert.ok(canStand(p.x,p.z,p.y,.32),label+' start')
   assert.ok(clear(p,q),label+' sight')
   assert.equal(trail(p,q)?.at(-1),q,label+' navigation')
   for(const sprint of [false,true])walk([p,q],sprint)
   for(let j=0;j<=36;j++){
     const t=j/36
     assert.ok(!blocked(p.x+(q.x-p.x)*t,.84+p.y+(q.y-p.y)*t,p.z+(q.z-p.z)*t,.04),label+' throw')
   }
 }
}
test('both leaves of both glazed gallery exits remain open beside their original centre mullions',()=>{
 assert.equal(glassDoors.length,2)
 for(const mid of glassDoors){
   assert.ok(blocked(67.25,1.05,mid,.035),'glass mullion')
   for(const dz of [-.773,.773]){
     const z=mid+dz
     lane(at(64.5,z),at(71.75,z),'door '+z)
     assert.notEqual(levelPixel(stack(67.25,z),0),'#b7dde4e3')
   }
 }
 lane(at(71,-71),at(71,-43.5),'gallery')
})
test('four separate team benches, ball racks, score tables and wardrobe have cover and clear sideline runs',()=>{
 assert.equal(new Set(sideline.filter(o=>o.key==='seats').map(s=>s.i)).size,4)
 assert.equal(concourse.length,5)
 for(const s of courtside){
   const what=s.key+' '+s.i+' at '+s.z
   const p=(a,b)=>{const [x,,z]=position(s,a,0,b);return at(x,z)}
   const seat=s.key==='seats'||s.key==='wood'
   const v=seat?.105:.249
   const t=p(0,v)
   assert.ok(blocked(t.x,s.y+(seat?.72:.68),t.z,.04),what+' cover')
   assert.equal(levelPixel(stack(t.x,t.z),s.y),'#b7dde4e3',what+' map')
   assert.ok(!blocked(t.x,s.y+(s.key==='returns'?2.45:1.65),t.z,.025),what+' open above')
   const d=seat?1.46:.79
   lane(p(-d,1.466),p(d,1.466),what)
   const back=p(0,1.613)
   for(const sprint of [false,true]){
     const player={...back,walk:0,hold:0,vy:0}
     const L=Math.hypot(t.x-back.x,t.z-back.z)
     for(let i=0;i<34;i++)physics(player,{x:(t.x-back.x)/L,z:(t.z-back.z)/L,sprint},1/60,()=>{})
     assert.ok(Math.hypot(player.x-back.x,player.z-back.z)<L+.125,what+' player')
   }
 }
})
