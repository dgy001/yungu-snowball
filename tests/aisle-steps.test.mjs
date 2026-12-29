import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {aisleCoordinates} from '../map/teaching/aisleSteps.js'
import {shortSymbols} from '../map/teaching/stepMarks.js'
import {treadCoordinates} from '../map/teaching/treadFinish.js'
import {surface,canStand,blocked} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {walk} from './walk.mjs'

// These points are independently measured on the original .010, .012
// and .013 treads, including the narrow end of the south aisle.
function local(u,v,h){
  const k=.0019446,d=1+k*k
  return {x:(u-k*v)/d,z:(v+k*u)/d,y:h+.018}
}
function support(u,v,h){
  const {x,y,z}=local(u,v,h)
  assert.ok(Math.abs(surface(x,z,y+.22)-y)<.003,[u,v,h].join())
  assert.ok(canStand(x,z,y,.39),[x,y,z].join())
  assert.ok(blocked(x,h,z,.015))
  assert.ok(!blocked(x,h+.84,z,.045))
}
test('both aisle profiles keep the half steps, cross aisle and the two upper stones',()=>{
  for(const v of [-118.833,-101.983])for(const off of [-.48,0,.48]){
    for(const [u,y]of [[39.36,-4.192],[39.66,-4.084],[42.7,-3.292],[46.08,-2.4],
      [47.91,-1.905],[48.19,-1.806],[49.06,-1.707],[50.434,-1.623],[51.523,-1.334],
      [53.629,-.718],[54.86,-.41],[55.2,-.308],[55.58,-.205],[55.91,-.103],[56.31,0]])
       support(u,v+off,y)
  }
  for(const off of [-.48,0,.48]){
    support(126.18,-71.908+off,-5.5)
    support(126.46,-71.908+off,-5.65)
    support(126.73,-71.908+off,-5.8)
  }
})
test('walk and sprint without skirting the projection of a wall into an aisle',()=>{
  for(const c of [-118.833,-101.983,-71.908])for(const d of [-.42,-.16,0,.16,.42]){
    const v=c+d
    const pts=c< -90?[local(38.86,v,-4.3),local(56.94,v,0)]:[local(125.68,v,-5.5),local(127.32,v,-5.8)]
    for(const [a,b] of [pts,pts.toReversed()]){
      const path=trail(a,b)
      assert.equal(path?.at(-1),b)
      assert.ok(path.every(p=>!p.air))
      for(const fast of [false,true]){
        walk([a,b],fast)
        walk([a,...path],fast)
      }
    }
  }
})
test('map and throw paths keep the stair, the wall beside it and the level above distinct',()=>{
  const ids=(...args)=>shortSymbols(...args).map(v=>v.id)
  assert.deepEqual(ids(0,-1,false,true).filter(k=>k.startsWith('aisle')),['aisle0','aisle1'])
  assert.ok(!ids(0,-1,false,false).includes('aisle0'))
  assert.ok(!ids(1,-1,false,false).includes('aisle1'))
  assert.ok(ids(0,-1,true,false,true).includes('eastReturn'))
  assert.ok(!ids(0,-1,true,false,false).includes('eastReturn'))
  // The returns are recessed at the back of the hall. At X=53 the
  // skirting ends at Y=-.20. Take the sidewall readings on its solid part.
  for(const [x,y,z] of [[53,-.11,-101.08],[41,-2.77,-119.57],[41,-2.77,-101.09],[126.6,-4.8,-70.88]]){
    assert.ok(blocked(x,y,z,.041),'wall '+[x,y,z].join())
  }
  // The second floor has a cabinet at X=47 with a top at 6.647 m.
  // The open area next to it must still be the 5.80 m slab.
  assert.ok(blocked(47,6.647,-101.88,.035))
  assert.ok(!canStand(47,-101.88,5.8,.39))
  for(const x of [45,53,54]){
    assert.ok(Math.abs(surface(x,-101.88,6.1)-5.8)<.04)
    assert.ok(canStand(x,-101.88,5.8,.39))
  }
})
test('lighting follows the actual nosings across split faces and points down the garage steps',()=>{
  const raw=gunzipSync(fs.readFileSync(new URL('../map/teaching/auditorium.bin',import.meta.url)))
  let ptr=4
  const left=new Set(),right=new Set(),backs=new Map()
  for(let k=0;k<raw.readUInt32LE(0);k++){
    const count=raw.readUInt32LE(ptr),origin=[4,8,12].map(o=>raw.readFloatLE(ptr+o))
    const scale=(raw[ptr+16]&16)?.005:.001
    ptr+=18+4*raw[ptr+17]
    const p=Float32Array.from({length:9*count},(_,i)=>origin[i%3]+scale*raw.readInt16LE(ptr+i*2))
    const f=new Uint8Array(count*12)
    ptr+=18*count
    for(let i=0;i<count;i++)f[i*12]=raw[ptr+i*7+3]
    ptr+=7*count
    const uv=aisleCoordinates(p,f)
    if(!uv)continue
    for(let i=0;i<count;i++)if(f[12*i]===31){
      const q=uv.slice(i*6,i*6+6)
      if(!q.includes(1))continue
      assert.ok(q.every(v=>v===0||v===1))
      const key=[0,1,2].map(d=>Math.min(...[0,3,6].map(o=>p[i*9+d+o])).toFixed(2)).join(',')
      backs.set(key,1+(backs.get(key)||0))
    }
    for(let i=0;i<count;i++)if(uv[6*i+1]<-.0001){
      const j=i*9
      assert.equal(f[12*i],36)
      assert.ok(Math.abs(p[j+1]-p[j+4])<.002&&Math.abs(p[j+1]-p[j+7])<.002)
      const front=new Set()
      for(let r=0;r<3;r++){
        const u=p[j+3*r]+.0019446*p[j+3*r+2]-uv[6*i+2*r]
        front.add(Math.round(u*100))
      }
      assert.equal(front.size,1)
      const side=p[j+2]<-110?left:right
      side.add([...front][0])
    }
  }
  assert.equal(ptr,raw.length)
  assert.equal(backs.size,375)
  assert.ok([...backs.values()].every(n=>n===2))
  assert.equal(left.size,29)
  assert.deepEqual(left,right)
  const flags=new Uint8Array(12);flags[0]=16
  const uv=treadCoordinates(new Float32Array([126.465,-5.65,-72.387,126.462,-5.65,-70.937,126.712,-5.65,-70.937]),flags)
  assert.ok(uv&&uv[0]>.24&&uv[4]<.001)
})
