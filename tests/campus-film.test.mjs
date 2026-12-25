import { test } from 'node:test'
import assert from 'node:assert/strict'
import { surface } from '../src/motion.js'
import { locationName } from '../map/grounds/location.js'
import { zones } from '../src/campus.js'

test('wayfinding stays on the occupied storey, including the two halls above the pool and theatre',()=>{
  const leaks=[]
  for(const [x,h,z,bad] of [
    [138.48,18.7,-11.2,'游泳馆'],[138,14.4,-15,'游泳馆'],
    [52.42,14.4,-117.10,'屋顶花园'],[45.83,14.4,-118.7,'屋顶花园'],
    [39.46,18.7,-113.6,'屋顶花园'],[40,10.1,-119,'空中庭院'],
    [-4.33,10.1,-203.84,'空中庭院'],[63.44,5.8,-157.9,'弹簧教室'],
    [69,5.8,-107.945,'弹簧教室'],[53,5.8,-118,'弹簧教室'],
    [21.43,5.8,-103.60,'弹簧教室'],[53.61,5.8,-210.86,'弹簧教室'],
    [125.2,14.4,-35.5,'中庭东南梯'],[128.56,0,-65.21,'食堂'],
  ]){
    const p={x,z,y:surface(x,z,h+.2)},actual=locationName(p)
    if(!actual||actual===bad)leaks.push([x,h,z,actual])
  }
  assert.deepEqual(leaks,[])
  for(const zone of zones){
    const [x,z]=zone.start??[zone.x,zone.z]
    // The spring start is outside the door. The first step through
    // the folding section should enter the teaching footprint.
    const expected=zone.name==='弹簧教室'?'弹簧教室外廊':zone.name
    assert.equal(locationName({x,y:zone.y,z}),expected,zone.name)
  }
})
import { blocked,canStand } from '../src/motion.js'
import { trail } from '../src/navigation.js'
import { walk } from './walk.mjs'
import { levelPixel } from '../src/patch.js'
import { stack } from '../src/terrain.js'
import { commons } from '../map/teaching/commonsPlan.js'
import { readingPlant } from '../map/teaching/readingCeiling.js'
const point=([x,z],y)=>({x,z,y:surface(x,z,y+.19)})
function both(a,b){
  for(const [u,v] of [[a,b],[b,a]]){
    const route=trail(u,v)
    assert.equal(route?.at(-1),v,JSON.stringify([u,v]))
    for (const run of [false,true])walk([u,...route],run)
  }
}
test('both directions of the reading aisles stay open around upholstered seating and the accessible stair',()=>{
  const a=point([58.69,-108.19],5.8)
  for(const dest of [[68.25,-103],[65.5,-100.5],[64.86,-102.08],[63,-99.45],[71,-104]]){
    const b=point(dest,5.8)
    assert.ok(canStand(b.x,b.z,b.y,.34))
    assert.ok(Math.abs(b.y-5.8)<.13)
    both(a,b)
  }
})
test('each furnished bay has a physical entrance, a clear interior, correct level and a path back',()=>{
  assert.ok(commons.length>=15)
  for(const {y,door,inside,label} of commons){
    const a=point(door,y),b=point(inside,y)
    for (const pt of [a,b]){
      assert.ok(Math.abs(pt.y-y)<.14 && canStand(pt.x,pt.z,pt.y,.34))
      assert.equal(blocked(pt.x,pt.y+.84,pt.z,.064),false)
    }
    both(a,b)
    assert.equal(locationName(b),label)
  }
})
test('reading window has a lower sill and two reveals but its centre admits a throw and its neighbour stops one',()=>{
  const x=63.853,h=5.8
  for(const [z,open]of [[-103.824,true],[-102.869,false],[-104.79,false],[-106.18,false]]){
    assert.equal(blocked(x,h+1.17,z,.04),!open,z+' aperture')
    assert.ok(blocked(x,h+.32,z),z+' sill')
  }
  assert.ok(blocked(x,h+2.10,-103.824))
  assert.equal(levelPixel(stack(x,-106.18),h),'#b7dde4e3')
  assert.notEqual(levelPixel(stack(62.28,-105.75),h),'#b7dde4e3')
})
test('reading ducts and grilles stay overhead on their own two storeys',()=>{
  for(const {k,f,x,y,z,h}of readingPlant){
    const level=[0,5.8,10.1][f]
    assert.ok(y-level>=2.54 && y+h-level<=4.101,k+' at '+x+' '+z)
    if(k==='trunk'||k==='windowFins')assert.ok(blocked(x,y+.157,z),k+' '+x+' '+z)
  }
})
