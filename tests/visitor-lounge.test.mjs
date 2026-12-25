import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chairs,islands,appliances,worktop} from '../map/teaching/visitorPlan.js'
import {blocked,canStand,surface} from '../src/motion.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {locationName} from '../map/grounds/location.js'
import {trail} from '../src/navigation.js'
import {walk} from './walk.mjs'
test('the service counter and its equipment stop throws on the original curve',()=>{
  for(const [x,z] of worktop){
    assert.ok(blocked(x,.817,z))
    assert.equal(levelPixel(stack(x,z),0),'#b7dde4e3')
  }
  for(const [x,z,,, ,h]of appliances)assert.ok(blocked(x,1.021+.6*h,z))
  for(const [x,z] of [...islands,...chairs]){
    assert.ok(blocked(x,.423,z))
    assert.ok(!canStand(x,z,.018,.315))
  }
})
test('the visitor centre has a two-way continuous aisle, from the entry to the southern glazing',()=>{
  const p=(x,z)=>({x,z,y:surface(x,z,.25)})
  const line=[p(21.41,-119.21),p(21.41,-113.31),p(21.72,-108.41),p(21.96,-101.38)]
  for(const at of line){
    assert.equal(locationName(at),'展陈大厅')
    assert.ok(canStand(at.x,at.z,at.y,.29))
  }
  for(const path of [line,[...line].reverse()]){
    const route=trail(path[0],path.at(-1))
    assert.equal(route?.at(-1),path.at(-1))
    for(const sprint of [false,true]){
      walk(path,sprint)
      walk([path[0],...route],sprint)
    }
  }
})
