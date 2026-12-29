import {test} from 'node:test'
import assert from 'node:assert/strict'
import {surface,canStand,clear,blocked} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack,parkingLevels} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {locationName} from '../map/grounds/location.js'
import {inTheatre} from '../map/teaching/theatre.js'
import {gearVolumes,racks,taskLights,gearSize} from '../map/grounds/equipmentPlan.js'
import {joists} from '../map/grounds/garageShell.js'
import {walk} from './walk.mjs'

test('B1 construction cutlines are closed for players, sight lines and throws along the measured edges',()=>{
  const walls=[
    [6.4,19.9,x=>-95.379-(x-1.76)*.160/46.3,-4.25],
    [58.23,108.74,x=>-14.872+(x-57.998)*5.496/51.395,-5.75]
  ]
  for(const [l,r,edge,y] of walls){
    for(let x=l;x<=r;x+=.07){
      const z=edge(x)-.12
      for(const h of [.19,.81,1.51,2.32,3.19])assert.ok(blocked(x,y+h,z),[x,y+h,z].join('/'))
      assert.equal(levelPixel(stack(x,z),y),'#b7dde4e3')
      assert.ok(!canStand(x,z,y))
      assert.ok(!clear({x,y,z:z-.56},{x,y,z:z+.56}))
    }
  }
  assert.ok(blocked(84.53,-3.44,-135.8))
})
test('The plaza and covered drive have a solid underside between the basement and grade',()=>{
  for(const [x,z,h] of [[12.1,-96.78,-.37],[22,-97,-.37],[36.42,-96.68,-.37],
    [52.8,-62,-.58],[64,-34,-.58],[61.1,-24,-.58],[62,-17.33,-.58]]){
    assert.ok(blocked(x,h+.066,z),[x,z].join('/'))
    assert.ok(!blocked(x,h-.45,z),[x,z].join('/'))
  }
  for(const z of joists)assert.ok(blocked(54.5,-.726,z))
})
test('Auditorium and north car park share a plan but never floor, route, sign or map layer',()=>{
  for(const z of [-110,-118]){
    const a={x:55,y:surface(55,z,-4.1),z}
    const b={x:75,y:surface(75,z,-4.1),z}
    assert.equal(locationName(a),'教学楼地库')
    assert.equal(inTheatre(a),false)
    assert.equal(locationName({...a,y:0}),'剧场观众席')
    assert.equal(inTheatre({...a,y:0}),true)
    assert.ok(clear(a,b))
    for(const [u,v] of [[a,b],[b,a]]){
      const p=trail(u,v)
      assert.equal(p?.at(-1),v)
      for(const fast of [true,false])walk([u,...p],fast)
    }
  }
  assert.equal(locationName({x:130,y:-5.732,z:-76.5}),'球馆地库')
})
test('All portable K/P equipment is below grade; clearance, map reference and overlaps use the same parts',()=>{
  const boxes=gearVolumes()
  assert.equal(new Set(racks.map(r=>r.at(-1))).size,25)
  assert.equal(boxes.length,62)
  assert.equal(taskLights.length,46)
  for(const [i,[key,x,y,z,q,id]] of racks.entries()){
    assert.ok(boxes[i].max[1]<-2)
    const h=gearSize[key][1]
    assert.ok(blocked(x,y+Math.min(h/2,.84),z),key+' '+id)
    const mapLevel=parkingLevels.get(Math.round(x*4)+200+(Math.round(z*4)+1000)*1200)
    assert.ok(Math.abs(mapLevel-y)<.07)
    assert.equal(levelPixel(stack(x,z),mapLevel),'#b7dde4e3')
    for(const other of boxes.slice(i+1)){
      assert.ok([0,1,2].some(k=>boxes[i].max[k]<=other.min[k]||boxes[i].min[k]>=other.max[k]))
    }
    const d=gearSize[key][2]/2+.69
    const u=x-Math.sin(q*Math.PI/2)*d,v=z+Math.cos(q*Math.PI/2)*d
    const f=surface(u,v,y+.22)
    assert.ok(Math.abs(f-y)<.26&&canStand(u,v,f,.42),[id,key,u,v,f].join('/'))
  }
})
