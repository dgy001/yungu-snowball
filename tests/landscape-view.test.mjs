import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { retainLandscape,westStreet,westWidth,onVerge } from '../map/grounds/outerRoads.js'
import {outerIce} from '../map/grounds/watercourse.js'

import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {siteVisibility} from '../map/grounds/siteMesh.js'
import {shadeLayer} from '../map/teaching/deckVisibility.js'

test('the site has independent eye and sun bounds, including rotated signs and instanced trees',()=>{
  const site=new T.Group()
  const sign=new T.Mesh(new T.PlaneGeometry(1,2))
  sign.userData.range=40
  sign.rotation.y=Math.PI/2
  sign.position.set(70,5,-340)
  const trees=new T.InstancedMesh(new T.BoxGeometry(2,5,2),undefined,2)
  trees.setMatrixAt(0,new T.Matrix4().makeTranslation(50,3,-330))
  trees.setMatrixAt(1,new T.Matrix4().makeTranslation(90,3,-312))
  trees.castShadow=true
  site.add(sign,trees)
  const update=siteVisibility(site,shadeLayer)
  const eye=new T.Vector3(73,5,-339)
  const all={intersectsBox:()=>true},none={intersectsBox:()=>false}
  const single=new T.Box3().setFromCenterAndSize(new T.Vector3(90,4,-311),new T.Vector3(2,2,2))
  update(eye,all,none,null)
  assert.ok(sign.visible&&trees.visible&&!trees.castShadow&&trees.layers.isEnabled(0))
  update(eye,none,single,null)
  assert.ok(!sign.visible&&trees.visible&&trees.castShadow&&trees.layers.isEnabled(shadeLayer))
  update(eye,all,none,b=>b.min.y<6)
  assert.ok(!trees.visible&&!sign.visible)
  update(eye.setX(65),all,none,null)
  assert.ok(!sign.visible&&trees.visible&&trees.layers.isEnabled(0))
  update(eye.setX(112),all,none,null)
  assert.ok(!sign.visible)
})

test('the street across the west bank no longer crosses a second archived carriageway or an old building',()=>{
  const bytes=gunzipSync(readFileSync(new URL('../map/grounds/skyline.bin',import.meta.url)))
  const input=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
  const saved=new Set()
  for(let i=0;i<bytes.length;){
    const id=input.getUint32(i,true),size=input.getUint32(i+4,true)*9
    const xyz=new Float32Array(bytes.buffer,bytes.byteOffset+i+8,size)
    i+=8+size*4
    const filtered=retainLandscape(id,xyz)
    assert.equal(filtered.length%9,0)
    if([867,879,882,883,893].includes(id)){
      saved.add(id)
      assert.ok(filtered.length>0&&filtered.length<size)
      let jingda=false,dengcai=false
      for(let j=0;j<filtered.length;j+=3){
        const x=filtered[j],z=filtered[j+2]
        if(x<0&&z< -210)jingda=true
        if(x>310&&z>90)dengcai=true
        assert.ok(x<226||z>86,[id,x,z].join())
      }
      assert.ok(jingda&&dengcai)
    }
    if([223,866,1190].includes(id)){
      assert.ok(filtered.length>0&&filtered.length<size)
      for(let j=2;j<filtered.length;j+=3)assert.ok(filtered[j]>200)
    }
  }
  assert.equal(saved.size,5)
  assert.ok(westStreet.some(([x,z])=>outerIce(x,z)!==undefined))
  for(let i=1;i<westStreet.length;i++){
    const [x,z]=westStreet[i-1],[u,v]=westStreet[i]
    for(let j=0;j<=100;j++){
      const t=j/100
      if(z+t*(v-z)<86)assert.ok(x+t*(u-x)-westWidth*.54>245)
    }
  }
})

test('street trees stay on the verge even where the old row crossed the new bank',()=>{
  for(const [x,z] of [[263.785,78.531],[262.659,67.987],[261.568,57.477],[260.411,46.993],[259.288,36.471],
    [249.696,85.987],[259.482,85.991],[289.22,-3.813],[258.193,26.014],[254.001,17.57],[276,78]]){
    assert.equal(onVerge(x,z),false)
  }
  for(const [x,z] of [[225,83],[-82,-150],[307,78],[271,-40],[224,141]])assert.equal(onVerge(x,z),true)
})
