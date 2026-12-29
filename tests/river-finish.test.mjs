import {test} from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {sides,fins,deckCoordinates,oldApron} from '../map/grounds/footbridge.js'
import {centreline} from '../map/grounds/promenade.js'
import {blocked,canStand,surface} from '../src/motion.js'
import {walk} from './walk.mjs'

test('the recovered boardwalk has continuous cross-board coordinates on 96 deck triangles only',()=>{
  const b=gunzipSync(readFileSync(new URL('../map/grounds/boardwalk.bin',import.meta.url)))
  let p=4,mapped=0,other=0
  for(let j=0;j<b.readUInt32LE(0);j++){
    const n=b.readUInt32LE(p)
    const base=[4,8,12].map(o=>b.readFloatLE(p+o))
    const scale=b[p+16]&16?.005:.001
    p+=18+b[p+17]*4
    const xyz=Float32Array.from({length:n*9},(_,k)=>base[k%3]+b.readInt16LE(p+2*k)*scale)
    p+=n*18
    const flags=new Uint8Array(n*12)
    for(let k=0;k<n;k++)flags[12*k]=b[p+7*k+3]
    p+=n*7
    const uv=deckCoordinates(xyz,flags)
    for(let k=0;k<n;k++)if(flags[12*k]===12){
      const line=uv.subarray(6*k,6*k+6)
      assert.equal(oldApron(xyz,9*k),line[0]===0)
      if(line[0]===0){other++;assert.ok(line.every(v=>v===0));continue}
      mapped++
      for(const i of [0,2,4]){
        assert.ok(line[i]>8&&line[i]<70)
        assert.equal(Math.abs(line[i+1]),1)
      }
    }
  }
  assert.equal(mapped,96)
  assert.equal(other,2)
})

test('stiles stop a snowball and both off-centre paths stay clear at walking and sprint speed',()=>{
  assert.ok(fins.length>750)
  for(const [x,y,z] of fins)for(const h of [.43,.84,1.321])assert.ok(blocked(x,y+h,z))
  for(const side of sides){
    const path=side.map(([u,y,v],i)=>{
      const [a,,b]=centreline[i], x=a+.5*(u-a),z=b+.5*(v-b)
      assert.ok(canStand(x,z,y,.32)&&!blocked(x,y+.84,z))
      return {x,y:surface(x,z,y+.16),z}
    })
    for(const sprint of [false,true]){
      walk(path,sprint)
      walk([...path].reverse(),sprint)
    }
  }
})
