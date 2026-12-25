import test from 'node:test'
import assert from 'node:assert/strict'
import { levelPixel } from '../src/patch.js'
import { stack } from '../src/terrain.js'
import { blocked, clear, physics, canStand, surface } from '../src/motion.js'
import { trail } from '../src/navigation.js'
import { walk } from './walk.mjs'
import { workCases } from '../map/teaching/worksPlan.js'
import { frames } from '../map/teaching/landings.js'
import { stairways } from '../src/stairways.js'

test('the five gallery cases are solid from plinth to light and leave a running lane',()=>{
 assert.equal(new Set(workCases.map(a=>a[0])).size,5)
 for(const [kind,x,h,z,w,d]of workCases){
   const a=x+d-.091,b=x+d+.875
   for(const side of [-.39,0,.39]){
     for(const y of [.32,1.15,1.93,2.255])assert.ok(blocked(a,h+y,z+side*w),kind)
     assert.equal(levelPixel(stack(a,z+side*w),h),'#b7dde4e3',kind)
     assert.ok(!blocked(b,h+.84,z+side*w),kind)
   }
   const y=surface(b,z,h+.235)
   const actor={x:b,z,y,walk:0,vy:0,hold:0}
   for(let i=0;i<23;i++)physics(actor,{x:-1,z:0,sprint:true},1/60,()=>{})
   assert.ok(actor.x>x+d-.102&&Math.abs(y-actor.y)<.06,kind)
   const ends=[-1,1].map(s=>({x:b,z:z+s*(w*.5+.176),y}))
   for(const [u,v] of [ends,ends.slice().reverse()]){
     assert.ok(clear(u,v),kind)
     assert.ok(canStand(u.x,u.z,u.y,.338),kind)
     assert.equal(trail(u,v)?.at(-1),v,kind)
     for(const sprint of [true,false])walk([u,v],sprint)
   }
 }
})
test('stair prints follow five different flight families, all existing landings are passable',()=>{
 assert.equal(new Set(frames.map(f=>f.s)).size,5)
 for(const {pts}of stairways){
   const path=pts.map(([x,z,y])=>({x,z,y}))
   for(const sprint of [false,true]){
     walk(path,sprint)
     walk(path.slice().reverse(),sprint)
   }
 }
})
