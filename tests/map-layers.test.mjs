// Measured straight lines are independent of the placement tables. Checking
// only a navigable offset would miss a planter in the centre of a doorway.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../src/game.js'
import {walk} from './walk.mjs'
import {canStand, surface, blocked, clear} from '../src/motion.js'
import {levelPixel} from '../src/patch.js'
import {stack, hasPatch} from '../src/terrain.js'
import {trail} from '../src/navigation.js'
import {planHeight} from '../map/sports/levels.js'
import {inGallery} from '../map/sports/recesses.js'
import {occupied} from '../map/teaching/fitOut.js'
const open='#2a6071eb'
function directions(a,b,direct=true){
  for(const [start,end] of [[a,b],[b,a]]){
    const route=trail(start,end)
    assert.equal(route?.at(-1),end,JSON.stringify([a,b]))
    if(direct)assert.ok(clear(start,end))
    for(const fast of [false,true]){
      if(direct)walk([start,end],fast)
      walk([start,...route],fast)
    }
  }
}
const lines=[
  // x, floor, z, travel on Z, free distance each side
  [58.964,0,-75.172,0,2.15],[49.998,0,-219.905,1,1.75],
  [59.736,10.1,-193.370,0,2.15],[17.468,14.4,-99.545,0,1.50],
  [125.05,14.4,-58.737,0,2.15],[125.05,14.4,-64.987,0,2.15],
  [35.511,0,-156.212,1,2.15],[59.749,10.1,-193.656,0,2.15],
  [66.329,10.1,-105.402,1,2.15],[48.188,14.4,-110.789,0,2.15],
  [43.839,18.7,-110.496,1,2.15],[52.389,18.7,-110.479,1,2.15],
]
test('Classroom and common room approaches stay open on axis and pass throws both ways',()=>{
 const g=new Game({seed:20261223})
 g.p=[g.me]
 for(const [x,y,z,q,r] of [...lines,[124,-1,-35.25,0,1.86],[122.75,-1,-11.6,0,1.5]]){
   const at=d=>({x:x+(q?0:d),z:z+(q?d:0),y:y+.018})
   directions(at(-r),at(r))
   assert.equal(levelPixel(stack(x,z),y),open)
   for(const s of [-1,1]){
     const p=at(-s*.94)
     const ball={...p,y:y+.83,vx:q?0:34*s,vy:0,vz:q?34*s:0,ttl:1,age:0,owner:g.me,live:true}
     g.balls=[ball]
     for(let i=0;i<4;i++)g.tick()
     assert.ok(g.balls.length===1 && s*(q?ball.z-z:ball.x-x)>.90,'throw '+[x,y,z,s])
   }
 }
})
test('A leaf cluster cannot project into a clear doorway above the short collision pot',()=>{
 const plants=occupied.flatMap(([,,,h,items])=>items.filter(([t])=>t==='plant').map(([,x,z])=>[x,h,z]))
 for(const [x,y,z,q] of [...lines,[53.077,0,-203.48,0],[12.835,10.1,-135.074,0],
    [135.208,10.1,-18.584,0],[71.815,10.1,-124.307,0],[12.839,10.1,-137.108,0]]){
   for(const [a,h,b]of plants)if(h===y){
     const dx=Math.abs(x-a),dz=Math.abs(z-b)
     assert.ok((q?dz:dx)>1.9||(q?dx:dz)>.82,'leaves in approach '+[x,y,z,a,b])
   }
 }
})
test('A metal service cover beneath the gym preserves the fifth-floor jamb directly above',()=>{
 const x=132.246,z=-39.849
 assert.ok(hasPatch(x,z,-1.2,-.95))
 assert.ok(!hasPatch(x,z,18.75,20.625))
 assert.ok(Math.abs(surface(x,z,.2)+.982)<.04)
 assert.ok(!blocked(x,19.59,z,.065))
 assert.ok(blocked(132.08,19.59,z,.065))
 assert.ok(canStand(132.426,z,18.768))
})
test('The sunken gym returns to grade via the treads, not the snow plane or the garage',()=>{
 const at=(x,z)=>({x,z,y:surface(x,z,.24)})
 for(const [x,z]of [[124.25,-35.25],[122,-31.66],[130,-49.5],[130.3,-39.5],[122.65,-12.05],[133,-53.1]]){
   assert.equal(at(x,z).y,-.982,'gallery '+[x,z])
   assert.ok(!blocked(x,-.142,z,.04))
 }
 for(const [a,b,c,d] of [[117,-35.25,134,-35.25],[120,-34,133.7,-34],
     [122,-31.6,119,-31.6],[122,-31.6,125,-31.6],[123,-35.25,123,-59],
     [115,-11.6,123,-11.6],[123,-11.4,123,-15],[131,-39.6,134,-39.6]]){
    directions(at(a,b),at(c,d))
 }
 for(const z of [-56.8,-53.8,-50.45,-44.5,-40])directions(at(124,z),at(132,z),false)
 assert.ok(!clear(at(124,-49.4),at(127.4,-49.4)))
 for(let x=114.5;x<=135.25;x+=.25)for(let z=-58;z<=-8.25;z+=.25){
   if(!inGallery(x,z))continue
   const {y}=at(x,z),span=stack(x,z)
   if(canStand(x,z,-.982,.37))assert.ok(y>=-1.1,'drop '+[x,z,y])
   const colour=levelPixel(span,planHeight(x,z,span))
   // A wall on this floor can have a traversable parking level under it.
   if(y< -1.1)assert.equal(colour,'#b7dde4e3','wall above garage '+[x,z])
   else if(canStand(x,z,y,.37))assert.equal(colour,open,'map '+[x,z,y])
 }
})
