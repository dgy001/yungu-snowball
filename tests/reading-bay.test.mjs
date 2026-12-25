import test from 'node:test'
import assert from 'node:assert/strict'
import {surface,canStand,clear,blocked,physics} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {arrival} from '../map/grounds/arrival.js'
import {locationName} from '../map/grounds/location.js'
import {pageCentres,lowWallRuns} from '../map/teaching/folioPlan.js'
import {walk} from './walk.mjs'
function at(x,z,h=5.8){
 const y=surface(x,z,h+.28)
 assert.ok(Math.abs(h-y)<.33&&canStand(x,z,y,.35)&&!blocked(x,y+.84,z,.059),[x,y,z].join(','))
 return {x,y,z}
}
function through(a,b,limit=20){
 for(const [s,d]of [[a,b],[b,a]]){
   const path=trail(s,d)
   assert.equal(path?.at(-1),d)
   assert.ok(path.length<=limit,JSON.stringify(path))
   for(const sprint of [true,false])walk([s,...path],sprint)
 }
}
const colour=(x,z,h=5.8)=>levelPixel(stack(x,z),h)
test('learning centre has a real through-opening in the reading pod, below the paper installation',()=>{
 const a=at(24.768,-112.5),b=at(30.841,-112.5),c=at(27,-112.5)
 assert.equal(locationName(c),'学习中心阅读区')
 assert.equal(locationName(at(26.978,-109.524)),'学习中心阅读区')
 assert.equal(locationName(at(23.06,-112.5,7.43)),'学院中心楼梯')
 through(a,b,1)
 through(c,at(24.54,-115.76,10.1),13)
 through(c,at(20.341,-104.81))
 assert.ok(clear(a,b)&&clear(b,a))
 for(let x=25.3;x<30.84;x+=.057)assert.ok(!blocked(x,6.64,-112.5,.081))
 assert.equal(colour(27,-112.5),'#2a6071eb')
 for(const z of [-111.5,-113.5]){
   assert.ok(blocked(27,6.67,z,.063))
   assert.equal(colour(27,z),'#b7dde4e3')
 }
 assert.ok(blocked(27,7.71,-112.5,.051))
 assert.ok(!blocked(27,7.206,-112.5))
 assert.equal(pageCentres.length,36)
 for(const [x,y,z]of pageCentres){
   assert.ok(x>25.60&&x<28.265&&z> -114.20&&z< -109.50)
   assert.ok(y>8.4&&y<13.374&&!blocked(x,y,z,.104))
 }
})
test('bookwalls stop before both original reveals and the switchback lane is clear',()=>{
 for(const [u,v,z]of lowWallRuns){
   const x=(u+v)*.5,b=z+(z<-115?.21:-.21)
   assert.equal(colour(x,b),'#b7dde4e3')
   assert.ok(blocked(x,7.005,b,.015))
 }
 for(const x of [31.57,34.948]){
   const a=at(x,-116.015),b=at(x,-118.128)
   through(a,b,1)
   assert.ok(clear(a,b)&&clear(b,a))
   through(a,at(31.1,-112.45))
 }
 through(at(23.06,-115.76),at(33.002,-115.729))
 through(at(24.792,-112.468),at(33.004,-111.785))
 for(const [x,z]of [[26.73,-114.55],[28.606,-112.14],[26.751,-109.14]]){
   assert.equal(colour(x,z,10.1),'#b7dde4e3')
   assert.ok(blocked(x,10.845,z))
 }
})
test('bookmarks made before a cushion was added stay on the same floor',()=>{
 let n=0,raised=0
 for(let x=25.25;x<=34.5;x+=.25)for(let z=-115.5;z<=-109.25;z+=.25){
   const h=surface(x,z,6.08)
   if(h<5.687||!canStand(x,z,h,.35)||blocked(x,h+.84,z,.019))continue
   const p={...arrival({x,y:5.768,z}),vy:0,hold:0,walk:0}
   for(let j=0;j<24;j++)physics(p,{},1/60,()=>{})
   assert.deepEqual([p.x,p.y,p.z],[x,h,z])
   n++;if(h>5.8)raised++
 }
 assert.ok(n>600&&raised>240,n+' / '+raised)
 for(const p of [at(26.978,-109.524),at(27,-112.5),at(24.54,-115.76,10.1),{x:27,y:11.592,z:-112.5}])
   assert.deepEqual(arrival(p),p)
})
