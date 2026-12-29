import assert from 'node:assert/strict'
import {test} from 'node:test'
import {occupied,axis} from '../map/teaching/fitOut.js'
import {projectRoom} from '../map/teaching/projectTable.js'
import {canStand,blocked,surface} from '../src/motion.js'
import {displayLocation} from '../map/grounds/location.js'
import {walk} from './walk.mjs'

const row=id=>occupied.find(([f,i])=>f*1000+i===id)[4]
function both(x1,z1,x2,z2){
  const ends=[[x1,z1],[x2,z2]].map(([x,z])=>({x,z,y:surface(x,z,6.025)}))
  for(const pair of [ends,ends.toReversed()])for(const fast of [false,true])walk(pair,fast)
}
test('round shelves have clear tiers, curved ends and room for two-way traffic',()=>{
  const furniture=row(1150)
  const count=k=>furniture.filter(a=>a[0]===k).length
  assert.equal(count('softCircle'),2)
  assert.equal(count('roundStack'),3)
  for(const [type,x,z] of furniture){
    if(type==='roundStack'){
      assert.ok(!canStand(x,z,5.8))
      for(const h of [.125,.54,.954])assert.ok(blocked(x,5.8+h,z,.016))
      for(const h of [.125,.54])assert.ok(blocked(x+.671,5.8+h,z,.016))
      for(const h of [.31,.753,.954])assert.ok(!blocked(x+.671,5.8+h,z,.016))
      assert.ok(!blocked(x+.62,5.925,z+.623,.016))
      for(const [u,v] of [[0,1],[1,0],[0,-1],[-1,0]])
        assert.ok(!blocked(x+u*.85,6.58,z+v*.85,.024))
    }
    if(type==='softCircle'){
      assert.ok(blocked(x+.77,6.147,z,.02))
      assert.ok(!blocked(x+.77,6.391,z,.02))
      assert.ok(blocked(x+.21,6.4,z,.02))
    }
  }
  both(54.34,-104.09,54.34,-99.87)
  both(38.92,-114.61,38.92,-111.05)
})
test('oval corners stay open in the sample classroom, with the original two specialist rooms independent',()=>{
  assert.deepEqual(occupied.filter(([f,i])=>projectRoom(f,i)).map(([f,i])=>1000*f+i),[1052])
  const work=row(1052).filter(a=>a[0]==='lab')
  assert.equal(work.length,4)
  for(const [,x,z,q] of work){
    const [u,v]=axis[q]
    const hit=(a,b,h)=>blocked(x+u*a-v*b,5.8+h,z+v*a+u*b,.015)
    assert.ok(hit(.37,.42,.82))
    assert.ok(!hit(.471,.77,.82))
    assert.ok(hit(0,.35,.922))
    assert.ok(hit(.338,.55,.21))
    assert.ok(!hit(.338,.55,1.187))
    assert.equal(displayLocation({x,y:5.768,z}),'实验教室 · 模拟布置')
  }
  for(const id of [4040,4051])assert.equal(row(id).filter(a=>a[0]==='lab').length,8)
  both(9.09,-138.676,9.09,-132.87)
  both(6.122,-135.627,12.982,-135.627)
})
