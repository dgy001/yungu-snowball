import test from 'node:test'
import assert from 'node:assert/strict'
import {surface,canStand,blocked} from '../src/motion.js'
import {rainPoint,rainGrade} from '../map/sports/rainFloor.js'
import {walk} from './walk.mjs'
import {readingTrace} from '../map/teaching/readingStair.js'
import {clubTrace} from '../map/teaching/clubRoute.js'

function check(x,z,h){
  const y=surface(x,z,h+.238),label=JSON.stringify({x,z,h,y})
  assert.ok(Math.abs(y-h-.018)<.002,label)
  assert.ok(canStand(x,z,y,.45)&&!blocked(x,y+.84,z,.045),label)
  assert.ok(blocked(x,h,z,.025),label)
}
test('the four rotated banks follow the original tread fronts and the wider seat returns',()=>{
  // First and last nosings measured in Mesh_RevisionSteps_042.
  for(const [axis,span,start,end]of [
    [1,[76.274,88.374,102.074],-14.4586,-11.8006],
    [1,[117.074,128.724,138.624,142.624],-13.3741,-11.5063],
    [0,[-8.202,7.398,22.298],70.6426,73.2288],
    [0,[6.74,18.14,29.23,39.78],149.0495,146.8943],
  ])for(const middle of span)for(const off of [-.38,0,.38]){
    for(let i=0;i<5;i++)for(const t of [.075,.5,.91]){
      const s=start+(end-start)*(i+t)/5,b=middle+off
      const [x,z]=axis?rainPoint(b,s):rainPoint(s,b)
      const y=-1.25*(i+1)/6
      assert.ok(Math.abs(rainGrade(x,z)-y)<.001,[s,b].join())
      check(x,z,y)
    }
  }
  for(const [u,v,h]of [[72.04,-13.34,-5/6],[72.68,-12.31,-5/6],
    [98,-13.42,-5/12],[98,-13.37,-5/6],[148.2,12.4,-5/12],[148.16,12.4,-5/6]]){
    const [x,z]=rainPoint(u,v)
    check(x,z,h)
  }
  // The east return meets a solid edge at V=11.8. Both tiers remain
  // at their own elevations as the player's shoulder reaches the curb.
  for(const [u,h]of [[148.2,-5/12],[148.16,-5/6]]){
    const [x,z]=rainPoint(u,12)
    assert.ok(Math.abs(surface(x,z,h+.238)-h-.018)<.002)
    assert.ok(!canStand(x,z,h+.018,.45))
  }
  assert.equal(surface(40,0,.21),.044)
})
test('library and club stairs resolve both sides of each nosing, with a round trip on foot',()=>{
  const k=.0019446
  for(const [start,n,base,q] of [[50.274,16,5.8,29],[41.874,11,5.8+17*4.3/29,29],
    [34.074,14,10.1,30],[25.774,14,12.25,30]]){
    for(let i=0;i<n;i++)for(const t of [.04,.25]){
      const u=start-i*.28-t,z=start>37 ? -119.82+(u-51.87)*.107 : -119.744+(u-36.42)*.0953
      check(u-k*z,z,base+(i+1)*4.3/q)
    }
  }
  for(const [x,start,dir,n,offset]of [[23.06,-115.383,1,16,0],[24.54,-111.463,-1,11,17]])
    for(let j=0;j<n;j++)for(const t of [.03,.245])check(x,start+k*x+dir*(.28*j+t),5.8+(offset+j+1)*4.3/29)
  for(const line of [clubTrace,readingTrace.map(([x,z,y])=>({x,y,z}))])
    for(const fast of [false,true])for(const path of [line,line.toReversed()])walk(path,fast)
})
