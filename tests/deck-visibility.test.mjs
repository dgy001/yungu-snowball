import test from 'node:test'
import assert from 'node:assert/strict'
import {deckVisibility} from '../map/teaching/deckVisibility.js'
import {deckFaces} from '../map/teaching/deckFaces.js'

const box=(x,y,z,X,Y,Z)=>({min:{x,y,z},max:{x:X,y:Y,z:Z}})
test('the full box must lie in the shadow of one intact deck',()=>{
  const slab=[5,-2,-3,2,3]
  const v=deckVisibility([], [slab])
  assert.equal(v.setEye({x:0,y:6,z:0}),1)
  assert.ok(v.hidden(box(-1,2,1,1,4,2)))
  for(const visible of [
    box(1,1,1,4,4,3),box(-1,4,1,1,5,2),box(0,7,0,1,8,1),
    box(-5,3,1,1,4,2),box(-1,2,-8,1,4,2),box(-1,2,1,1,4,8)
  ])assert.ok(!v.hidden(visible))
  assert.equal(v.setEye({x:0,y:4,z:0}),1)
  assert.ok(v.hidden(box(-1,6,-1,1,8,1)))
  assert.ok(!v.hidden(box(0,5,0,1,6,1)))
  assert.equal(v.setEye({x:0,y:4.9,z:0}),0)
  assert.ok(!v.hidden(box(-1,6,-1,1,8,1)))
  assert.equal(v.setEye({x:2.01,y:6,z:0}),0)
  for(const type of ['slide','cut']){
    const u=deckVisibility([{type,min:[1.9,4.95,-1],max:[4,5.5,2]}],[slab])
    assert.equal(u.setEye({x:0,y:6,z:0}),0)
  }
})

test('for every measured floor, all eight corners project onto the same opaque rectangle',()=>{
  assert.ok(deckFaces.length>=200)
  for(const slab of deckFaces){
    const [h,x0,z0,x1,z1]=slab
    assert.ok(x1>x0&&z1>z0)
    const v=deckVisibility([], [slab])
    for(const side of [-1,1]){
      const p={x:.15*x0+.85*x1,y:h+side*.84,z:.6*z0+.4*z1}
      assert.equal(v.setEye(p),1)
      const o=box(x0,h-side*1.7-.4,z0,x1,h-side*1.7+.4,z1)
      assert.ok(v.hidden(o))
      for(const x of [o.min.x,o.max.x])for(const y of [o.min.y,o.max.y])for(const z of [o.min.z,o.max.z]){
        const f=(h-p.y)/(y-p.y),u=p.x+f*(x-p.x),w=p.z+f*(z-p.z)
        assert.ok(f>0&&f<1&&x0<u&&u<x1&&z0<w&&w<z1)
      }
      o.max.x=x1+10*(x1-x0)
      assert.ok(!v.hidden(o))
    }
  }
})
