import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {towerCoordinates} from '../map/residence/treadSurface.js'
import {treadCoordinates} from '../map/teaching/treadFinish.js'

// Read original (ungrouped) corners and the floor transforms, as in model.js.
function inspect(asset,mapper,check){
  const raw=gunzipSync(readFileSync(new URL('../map/'+asset+'.bin',import.meta.url)))
  let start=4
  for(let piece=0;piece<raw.readUInt32LE(0);piece++){
    const count=raw.readUInt32LE(start)
    const flags=raw[start+16],copies=raw[start+17],unit=flags&16?.005:.001
    const origin=[4,8,12].map(j=>raw.readFloatLE(start+j))
    start+=18+copies*4
    const kinds=new Uint8Array(count*12)
    let stairs=false
    for(let i=0;i<count;i++){
      const kind=raw[start+18*count+i*7+3]
      kinds[i*12]=kind
      if(kind===16)stairs=true
    }
    if(stairs){
      const pos=Float32Array.from({length:count*9},(_,i)=>origin[i%3]+unit*raw.readInt16LE(start+i*2))
      const uv=mapper(pos,kinds)
      if(uv)for(let i=0;i<count;i++){
        if(!uv[6*i+1])continue
        assert.equal(kinds[12*i],16)
        const tri=[0,1,2].map(j=>{
          const n=3*i+j
          return [...pos.slice(3*n,3*n+3),uv[2*n],-uv[2*n+1]]
        })
        const [a,b,c]=tri
        assert.ok((b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])>0)
        for(const [,h,,d,depth]of tri){
          assert.ok(Math.abs(h-a[1])<.002)
          assert.ok(d>=-.001&&d<=depth+.001)
        }
        check(tri,copies)
      }
    }
    start+=25*count
  }
  assert.equal(start,raw.length)
}
test('every portion of the seven restored stones shares the same nosing, including the D return',()=>{
  let all=0,splits=0
  inspect('teaching/treads',treadCoordinates,tri=>{
    all++
    if(Math.abs(tri[0][0]-60)>1.1 || Math.abs(tri[0][2]+95)>.4)return
    for(const [x,,z,d,depth]of tri){
      assert.ok(Math.abs(depth-.28)<.001)
      assert.ok(Math.abs(z-.0019446*x-d+95.083)<.002)
    }
    splits++
  })
  assert.equal(splits,5)
  assert.equal(all,17)
})
test('both residence stairwells keep each nose on the downhill edge on every repeated floor',()=>{
  const corners=new Map()
  let n=0,shared=0
  inspect('residence/rooms',towerCoordinates,(tri,copies)=>{
    n+=copies
    for(const [x,y,z,d,depth] of tri){
      const key=[x,y,z].join(',')
      if(corners.has(key)){
        shared++
        assert.ok(Math.abs(d-corners.get(key))<.002,'edge crosses a diagonal at '+key)
      }
      corners.set(key,d)
      assert.ok(Math.abs(depth-(y<1.8?.258:.209))<.004)
      if(Math.abs(y-.283)<.001){
        if(x>190)assert.equal(d<.02,z<59.18)
        else assert.equal(d<.02,x-.65*z>141.1)
      }
    }
  })
  // Each tower has nine entry steps and 6 pairs of 9 steps.
  assert.equal(n,2*2*(9+6*18))
  assert.equal(shared,2*2*(9+2*18))
})
