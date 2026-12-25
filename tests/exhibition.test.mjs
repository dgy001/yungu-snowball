import {test} from 'node:test'
import assert from 'node:assert/strict'
import {blocked,canStand,surface} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {walk} from './walk.mjs'
import {exhibits,northEntry,atriumPanels,terraceY} from '../map/teaching/exhibitionPlan.js'
import {locationName} from '../map/grounds/location.js'

const point=([x,z,h])=>{
  const y=surface(x,z,h+.192)
  assert.ok(Math.abs(h-y)<.20&&canStand(x,z,y,.35)&&!blocked(x,y+.84,z,.058),[x,y,z].join())
  return {x,y,z}
}
test('entry, four gallery levels, narrow stair, return and upper passage all connect in both directions',()=>{
  const central=[[66.71,-196.11,.375],[66.71,-196.82,.75],[66.71,-197.7,1.125],
    [66.71,-198.68,1.5],[66.71,-199.51,1.5]]
  const pts=[...northEntry,...central,[60,-197,0],[66,-193,0],[60.72,-199.75,5.8],[56.4,-197,0],
    [71.5,-192.66,0],[61.64,-201.5,4.5],[71,-196.9,.625],[68.13,-198.92,1.5],
    [69.57,-196.01,.375],[68.65,-199.64,1.5]].map(point)
  for(const t of central)assert.equal(locationName(point(t)),'阶梯展厅')
  for(const a of pts)for(const b of pts)if(a!==b){
    const path=trail(a,b)
    assert.equal(path?.at(-1),b,JSON.stringify([a,b]))
    for(const run of [false,true])walk([a,...path],run)
  }
  for(const line of [northEntry,[[66.71,-194,0],...central]])for(const run of [false,true]){
    const route=line.map(point)
    walk(route,run)
    walk(route.toReversed(),run)
  }
})
test('exhibition pieces stand wholly on the surveyed terraces and agree with snowball and map collisions',()=>{
  assert.ok(exhibits.length>=13)
  for(const [kind,index,x,z,y,q,w,d,h]of exhibits){
    for(const a of [-.497,.497])for(const b of [-.497,.497])
      assert.equal(terraceY(x+a*(q?d:w),z+b*(q?w:d)),y,kind+index)
    assert.ok(blocked(x,y+h*.51,z,.042)&&blocked(x,y+h-.055,z,.035))
  }
  assert.ok(!canStand(65.6,-199.5,1.518))
  assert.equal(levelPixel(stack(65.6,-199.5),1.5),'#b7dde4e3')
  assert.notEqual(levelPixel(stack(66.7,-199.5),1.5),'#b7dde4e3')
  assert.ok(!blocked(66.7,2.35,-199.5,.04))
  for(const [x,z]of atriumPanels)assert.ok(blocked(x,9.726,z,.032))
  assert.ok(blocked(62.6,2.4,-202.69))
  assert.ok(!blocked(71.5,.84,-193,.044))
})
