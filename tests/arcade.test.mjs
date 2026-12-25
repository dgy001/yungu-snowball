import test from 'node:test'
import assert from 'node:assert/strict'
import {arcadeFloor} from '../map/grounds/arcade.js'
import {approaches} from '../map/grounds/starts.js'
import {walk} from './walk.mjs'
import {canStand,surface,clear,blocked,physics} from '../src/motion.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {trail} from '../src/navigation.js'
import {Game} from '../src/game.js'

const point=(x,z,h=0)=>({x,z,y:surface(x,z,h+.22)})
function both(a,b){
  for(const [p,q] of [[a,b],[b,a]]){
    assert.ok(clear(p,q))
    const path=trail(p,q)
    assert.equal(path?.at(-1),q)
    for(const fast of [true,false]){
      walk([p,q],fast)
      walk([p,...path],fast)
    }
  }
}
test('arcade paving follows the four sloped runs and leaves the stairwell and garage intact',()=>{
  // Independent elevations from the source triangles, plus the standard
  // 18 mm foot offset. These samples previously all had the same snow level.
  for(const [x,z,h] of [[12,-143,-.24],[24,-143,-.34],[34,-135.5,-.15],
    [50,-146.5,-.285],[50,-135.5,-.157],[50,-130,-.321],[17,-143,-.24],
    [63,-135.5,-.156],[53,-143.55,-.34],[52,-128.25,-.34],[47,-144,-.34]]){
    assert.ok(Math.abs(arcadeFloor(x,z)-h)<.002)
    const p={...point(x,z),vy:0,walk:0,hold:0}
    assert.ok(Math.abs(p.y-h-.018)<.002)
    assert.equal(levelPixel(stack(x,z),h),'#2a6071eb')
    assert.ok(blocked(x,h-.01,z)&&!blocked(x,h+.84,z))
    for(let i=0;i<60;i++)physics(p,{},1/60,()=>{})
    assert.ok(Math.abs(p.y-h-.018)<.002)
  }
  // A parcel and a Christmas tree are solid at two other low points.
  for(const [x,z] of [[26,-143],[50,-143.55]]){
    assert.equal(arcadeFloor(x,z),-.34)
    assert.ok(blocked(x,.5,z))
    assert.ok(!canStand(x,z,-.322))
  }
  assert.equal(arcadeFloor(7,-121.5),undefined)
  assert.ok(surface(7,-121.5,.2)<-.9)
  assert.ok(Math.abs(surface(17,-143,-4.08)+4.232)<.003)
  for(const [x,z,y]of approaches[10]){
    assert.ok(canStand(x,z,y,.35))
    assert.ok(Math.abs(surface(x,z,y+.19)-y)<.005)
  }
  for(const [x,z,u,v] of [[70,-148,70,-124],[4,-137,84,-137],[11,-124.8,11,-140.9],
    [53,-146.7,53,-135.8],[44,-146.5,44,-125.5],[14.3,-136,14.3,-126.1]]){
    both(point(x,z),point(u,v))
  }
})
test('teaching bays keep their clear approaches after fitting movable furniture',()=>{
  const g=new Game({seed:1842})
  g.p=[g.me]
  for(const [x,z,h,q,d]of [
    [54.308,-172.25,0,0,2.15],[83.148,-115.12,0,1,2.15],
    [-2.449,-193.781,5.8,0,1.5],[-2.482,-176.98,5.8,0,1.5],
    [7.836,-207.969,5.8,1,2.15],[59.519,-177.995,5.8,0,2.15],
    [67.268,-177.198,5.8,1,2.15],[12.556,-104.632,5.8,1,2.15],
    [72.016,-124.114,14.4,0,2.15],[16.865,-99.577,14.4,0,2.15],
    [142.412,-19.806,14.4,0,2.15]]){
    const at=r=>point(x+(q?0:r),z+(q?r:0),h)
    both(at(-d),at(d))
    assert.equal(levelPixel(stack(x,z),h),'#2a6071eb')
    for(const sign of [-1,1]){
      const b={...at(-d*sign),y:h+.84,vx:q?0:34*sign,vz:q?34*sign:0,vy:0,ttl:1,age:0,owner:g.me,live:true}
      g.balls=[b]
      for(let t=2*d/34;t>1e-6;t-=1/60)g.tick({},Math.min(t,1/60))
      assert.ok(g.balls.length===1 && sign*(q?b.z-z:b.x-x)>d-.015)
    }
  }
  // One sightline all the way through the two doors of the seminar room.
  both(point(12.37,-109.53,5.8),point(12.37,-103.84,5.8))
  assert.ok(blocked(11.022,7.17,-106.43))
})
