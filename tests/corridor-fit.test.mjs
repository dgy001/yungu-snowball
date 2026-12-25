import test from 'node:test'
import assert from 'node:assert/strict'
import {corridorDisplay,caps} from '../map/teaching/corridorPlan.js'
import {corridorUV} from '../map/teaching/corridorArt.js'
import {corridorParts} from '../map/teaching/corridorParts.js'
import {cases} from '../map/teaching/storage.js'
import {entranceUnits} from '../map/teaching/entryPlan.js'
import {blocked,canStand,clear,surface} from '../src/motion.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {walk} from './walk.mjs'
import {trail} from '../src/navigation.js'
const visits=[],units=[]
corridorDisplay((...a)=>visits.push(a))
entranceUnits((...a)=>units.push(a))
const at=(x,z)=>({x,z,y:surface(x,z,14.59)})
const app=(k)=>visits.filter(([type])=>type===k)
test('paired oak returns on the D wing follow the surveyed pivots and do not close any door',()=>{
  assert.equal(app('hallHead').length,5)
  for(let j=0;j<5;j++){
    const a=92.725+8.4*j,z=-77.45+.016*j
    const {x,y,w,d}=caps[j]
    assert.ok(Math.abs(a-x)<.002&&w<1.09&&w>1&&d>.88&&d<.92)
    for(const dx of [-.35,0,.35]){
      assert.ok(blocked(a+dx,y+2.56,z))
      assert.ok(!blocked(a+dx,y+2.56,z+.52))
    }
    for(const s of [-1,1]){
      const door=a+1.05*s
      const entry=at(door,-79.02+.016*j),outer=at(door,-75.71)
      assert.ok(canStand(entry.x,entry.z,entry.y,.36))
      assert.equal(levelPixel(stack(door,z),14.4),'#2a6071eb')
      assert.ok(!blocked(door,y+.85,z,.094))
      for(const [start,end] of [[entry,outer],[outer,entry]]){
        assert.ok(clear(start,end))
        const path=trail(start,end)
        assert.equal(path?.at(-1),end)
        for(const fast of [true,false]){
          walk([start,end],fast)
          walk([start,...path],fast)
        }
      }
    }
  }
})
test('one class header, thirty fitted panels, and individual rather than floating locker papers',()=>{
  const doors=[]
  cases((name,v,x,y,z,q,h,w,d)=>{if(name==='letterDoor')doors.push([x,y,z,q,d])})
  assert.equal(app('classNews').length,30)
  assert.equal(app('classNews').filter(([,v])=>v===0).length,1)
  assert.ok(app('lockerWork').length>=35)
  for(const [k,v,x,y,z,q,h,w,d] of app('lockerWork')){
    assert.ok(doors.some(([a,b,c,r,t])=>a===x&&r===q&&Math.abs(c-z-.468)<.001&&Math.abs(t-d)<.001&&y>b&&y<b+1.78))
    assert.ok(blocked(x,y,z+.08))
  }
  for(const [type,v,x,y,z] of app('classNews')){
    const pier=units.find(([k,,a,b,c])=>k==='pierCase'&&x===a&&y===b&&z===c)
    assert.ok(pier)
    assert.equal(app('shelfBooks').some(([,,a,b,c])=>x===a&&y===b&&z===c),pier[1]===1)
  }
  const used=new Set()
  for(const [type,v] of visits) {
    corridorParts(type,v,{box:()=>{},rounded:0,detail:()=>{},part:(_p,_c,_x,_y,_z,_w,_h,_d,m)=>{
      if(m>=400)used.add(m-400)
    }})
  }
  assert.ok(used.has(0)&&used.has(1)&&used.has(2)&&used.has(3)&&used.size>=30)
  for(const id of used)for(const u of [0,1])for(const v of [0,1])
    assert.ok(corridorUV(id,u,v).every(t=>t>0&&t<1))
})
