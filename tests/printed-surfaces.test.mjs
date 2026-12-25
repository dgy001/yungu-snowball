import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {BufferAttribute} from 'three'
import {registerPrints,sheetWidth,sheetHeight,paperRects} from '../map/grounds/campusRects.js'

test('44 unchanged prints have native aspect, no tile contact and bounded texture size',()=>{
  assert.equal(paperRects.length,44)
  assert.ok(sheetWidth*sheetHeight<3072*3072*1.03)
  for(const [i,[x,y,w,h]] of paperRects.entries()){
    assert.ok(x>=7&&y>=7&&x+w+7<=sheetWidth&&y+h+7<=sheetHeight)
    for(const [u,v,a,b]of paperRects.slice(0,i))assert.ok(x+w+14<=u||u+a+14<=x||y+h+14<=v||v+b+14<=y)
  }
  for(const [idx,w,h] of [[6,1100,230],[16,1460,168],[22,1400,505],[15,1030,515]])assert.deepEqual(paperRects[idx].slice(2),[w,h])
})

test('the old GLB print triangles and curved blinds stay in the same tile, retaining orientation',()=>{
  const bytes=readFileSync(new URL('../map/base/core.glb',import.meta.url))
  const n=bytes.readUInt32LE(12),g=JSON.parse(bytes.toString('utf8',20,n+20))
  const a=g.accessors[g.meshes.find(m=>m.name==='CampusArt').primitives[0].attributes.TEXCOORD_0]
  const v=g.bufferViews[a.bufferView]
  const src=new Float32Array(bytes.buffer,bytes.byteOffset+28+n+(v.byteOffset||0)+(a.byteOffset||0),a.count*2)
  const uv=new BufferAttribute(src.slice(),2)
  registerPrints(uv)
  assert.equal(uv.count,1630*3)
  const seen=new Set()
  for(let i=0;i<uv.count;i+=3){
    const ix=Math.floor(src[i*2]*8),iy=Math.floor(src[i*2+1]*8)
    const id=ix+8*iy
    const [x,y,w,h]=paperRects[id]
    seen.add(id)
    for(let k=i;k<i+3;k++){
      const u=(uv.getX(k)*sheetWidth-x-.5)/(w-1),v=(uv.getY(k)*sheetHeight-y-.5)/(h-1)
      assert.ok(u>=-.0001&&v>=-.0001&&u<=1.0001&&v<=1.0001)
      assert.ok(Math.abs(ix*384+u*379+2.5-src[k*2]*3072)<.002)
      assert.ok(Math.abs(iy*384+v*379+2.5-src[k*2+1]*3072)<.002)
    }
  }
  assert.equal(seen.size,44)
})
