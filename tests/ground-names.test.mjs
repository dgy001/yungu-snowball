import { test } from 'node:test'
import assert from 'node:assert/strict'
import { zones } from '../src/campus.js'
import { approaches } from '../map/grounds/starts.js'
import { locationName } from '../map/grounds/location.js'
import { canStand, surface } from '../src/motion.js'
import { mainBank } from '../map/grounds/watercourse.js'
import { onPitch } from '../src/festival.js'

test('outdoor names stop at the surveyed lane, the banks and the edges of the covered court',()=>{
  for(const [x,z,name] of [
    [38.8,0,'田径场'],[39.1,0,'田径场外沿'],
    [5.5,-71.58,'南弯道'],[5.5,-71.78,'田径场外沿'],
    [5.5,71.58,'北弯道'],[5.5,71.78,'田径场外沿'],
    [66.19,-36.387,'体育馆外侧步道'],[48,-63,'田径场外沿'],
    [91,34,'风雨球场'],[154,-44,'滨河西广场'],[215,-63,'滨河林地'],
    [107,-211,'滨河草地'],[190,-15,'滨河绿地'],[190,12,'宿舍前院'],
  ]){
    const p={x,z,y:surface(x,z,.42)}
    assert.equal(locationName(p),name,JSON.stringify(p))
  }
  for(const i of [0,1,4,5,8,9,23])
    for(const [x,z,y] of approaches[i])assert.equal(locationName({x,z,y}),zones[i].name)
  assert.ok(mainBank(-211)>118&&mainBank(-211)<122)
})
test('no standable metre outside the race-track ellipse borrows a race start name',()=>{
  let count=0
  for(let z=-107;z<=85;z++)for(let x=-46;x<=159;x++){
    const y=surface(x,z,1.07)
    if(y<-.48||!canStand(x,z,y))continue
    const p={x,z,y}
    if(['田径场','南弯道','北弯道'].includes(locationName(p))){
      assert.ok(onPitch({...p,y:.044,vy:0}),[x,y,z].join())
      count++
    }
  }
  assert.ok(count>7500)
})
