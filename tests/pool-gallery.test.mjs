import test from 'node:test'
import assert from 'node:assert/strict'
import {walk} from './walk.mjs'
import {surface,canStand,clear,blocked} from '../src/motion.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {trail} from '../src/navigation.js'
import {poolGallery} from '../map/sports/poolGallery.js'

test('B1 pool perimeter returns to the stair via all three new sides. No shortcut across the basin',()=>{
 const pt=([x,z])=>({x,z,y:surface(x,z,-5.51)})
 const path=[[128.5,-29.2],[125.5,-29.2],[125.5,-27.5],[128.5,-27],[134,-27],[143,-27],[158,-27],[158,-8],[148,-8],[134,-8],[129,-8],[129,-27],[128.5,-27],[125.5,-27.5],[125.5,-29.2],[128.5,-29.2]].map(pt)
 for(const p of path){
  assert.ok(Math.abs(p.y+5.73)<.03&&canStand(p.x,p.z,p.y,.34),JSON.stringify(p))
  assert.equal(levelPixel(stack(p.x,p.z),-5.75),'#2a6071eb')
 }
 for(const route of [path,path.slice().reverse()]){
  for(const fast of [false,true])walk(route,fast)
  for(const [a,b]of [[route[0],route[7]],[route[7],route.at(-1)]]){
    const r=trail(a,b)
    assert.equal(r?.at(-1),b)
    for(const fast of [false,true])walk([a,...r],fast)
  }
 }
 assert.ok(!clear(path[5],path[8]))
 for(const [x,z]of [[143,-25.75],[158,-28.25],[156.5,-17],[148,-9]])assert.ok(blocked(x,-4.91,z),[x,z].join())
 assert.ok(Math.abs(surface(148,-17,.16)+.562)<.01)
 let n=0
 poolGallery((x,z,wall)=>{
   if(!wall){n++;assert.ok(Math.abs(surface(x,z,-5.45)+5.73)<.03)}
   else assert.ok(blocked(x,-4.95,z))
 })
 assert.equal(n,3028)
})
