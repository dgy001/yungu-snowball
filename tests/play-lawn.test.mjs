import {test} from 'node:test'
import assert from 'node:assert/strict'
import {blocked,canStand,surface} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {locationName} from '../map/grounds/location.js'
import {walk} from './walk.mjs'
const at=(x,z)=>({x,z,y:surface(x,z,10.565)})
const inHut=at(95.5,-60.25)
function across(a,b,straight=false){
  for(const [p,q] of [[a,b],[b,a]]){
    assert.ok(canStand(p.x,p.z,p.y,.32))
    const way=straight?[q]:trail(p,q)
    assert.equal(way?.at(-1),q,JSON.stringify({p,q}))
    for(const sprint of [false,true])walk([p,...way],sprint)
  }
}
test('wooden playhouse has a walkable porch and two open sides with unblocked throws',()=>{
  assert.equal(locationName(inHut),'空中庭院')
  assert.ok(Math.abs(inHut.y-10.39)<.033)
  for(const p of [at(95.5,-58.25),at(93.5,-60.25),at(97.5,-60.25)]){
    across(p,inHut,true)
    across(p,inHut)
    for(let i=0;i<=36;i++) {
      const f=i/36
      assert.ok(!blocked(p.x+f*(inHut.x-p.x),p.y+.84+f*(inHut.y-p.y),p.z+f*(inHut.z-p.z),.026))
    }
  }
  across(at(97,-57),inHut)
})
test('a snowball meets the timber, flies through the rear slot and passes below the eaves',()=>{
  assert.ok(blocked(95.5,11.08,-61.25))
  assert.ok(!blocked(95.5,11.44,-61.25,.024))
  assert.ok(blocked(95.5,11.861,-61.25))
  for(const x of [94.5,96.5]){
    assert.ok(blocked(x,11.04,-59.25))
    assert.ok(blocked(x,12.189,-60.25))
    assert.ok(!blocked(x,11.781,-60.25))
    assert.equal(levelPixel(stack(x,-59.25),10.125),'#b7dde4e3')
    assert.equal(levelPixel(stack(x,-60.25),10.125),'#2a6071eb')
  }
  assert.ok(!blocked(95.5,12.247,-60.25))
  assert.ok(blocked(95.5,12.71,-60.25))
})
test('timber A-frame has no solid invisible sheet between its ends',()=>{
  assert.ok(blocked(108.25,11.41,-60.75))
  assert.ok(blocked(109.75,10.535,-60.5))
  assert.ok(!blocked(109.75,11.056,-60.5))
  assert.ok(blocked(109.75,12.052,-60.5))
  across(at(109.25,-58.5),at(109.25,-62.25),true)
})
