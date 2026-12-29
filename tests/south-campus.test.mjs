import test from 'node:test'
import assert from 'node:assert/strict'
import { canStand, surface, blocked, clear } from '../src/motion.js'
import { parseSpot,spot } from '../src/inspect.js'
import { locationName } from '../map/grounds/location.js'
import { trail, updateTrail } from '../src/navigation.js'
import { zones } from '../src/campus.js'
import { walk } from './walk.mjs'
import { stairRoute } from '../map/grounds/southPlan.js'
import { channel } from '../map/grounds/banks.js'
import { centreline } from '../map/grounds/promenade.js'

const entry={x:70,z:-388,y:.018},sky={x:71,z:-422,y:4.218}
const yard={x:71,z:-422,y:-.122}, gate={x:-13,z:-367,y:-.017}
const pitch={x:-1,z:-335,y:-.031},track={x:43.6,z:-335,y:-.047}
const anchor={x:66,z:-312,y:.018}
function both(a,b){
  for(const [u,v] of [[a,b],[b,a]]){
    const path=trail(u,v)
    assert.equal(path?.at(-1),v,'no path from '+JSON.stringify(u)+' to '+JSON.stringify(v))
    for(const fast of [false,true])walk([u,...path],fast)
  }
}
test('same continuous campus, including both sides of the river and both courtyard levels',()=>{
  for(const [p,name] of [[gate,'幼儿园门口'],[pitch,'幼儿园小球场'],[track,'幼儿园活动场'],
    [sky,'天空之城'],[entry,'幼儿园门廊'],[yard,'四季庭院'],[anchor,'滨河步桥']]){
    assert.equal(locationName(p),name)
    assert.ok(canStand(p.x,p.z,p.y))
    assert.ok(Math.abs(surface(p.x,p.z,p.y+.22)-p.y)<.025)
    assert.equal(parseSpot(spot(p,1,0)).z,p.z)
    assert.ok(!blocked(p.x,p.y+.84,p.z))
  }
  assert.equal(parseSpot('#at=71,0,-499,0,0'),null)
  assert.ok(blocked(71,4.08,-422))
  assert.ok(!blocked(71,.84,-422))
  assert.ok(!blocked(71,5.04,-422))
  assert.ok(!canStand(56,-389,.018))
  assert.ok(blocked(56,.84,-389))
  assert.ok(clear({x:70,y:0,z:-377},{x:70,y:0,z:-400}))
  for(const [a,b]of [[zones[6],sky],[gate,sky],[yard,sky],[track,entry],[anchor,pitch],
    [pitch,gate],[anchor,entry],[entry,yard],[yard,gate]])both(a,b)
})
test('the guide follows the bridge and the platform stair, not the ice or a free flight',()=>{
  const g={me:zones[6],pin:sky,t:0}
  updateTrail(g)
  assert.ok(g.way.points.every(p=>!p.air))
  for(const [x,y,z]of centreline){
    assert.ok(g.way.points.some(p=>Math.abs(p.x-x)<.01&&Math.abs(p.z-z)<.01&&Math.abs(p.y-y)<.045))
  }
  assert.equal(g.way.points.at(-1),sky)
  for(const p of stairRoute.slice(1,-1)){
    assert.ok(g.way.points.includes(p))
    assert.ok(Math.abs(surface(p.x,p.z,p.y+.23)-p.y)<.025)
  }
  for(const fast of [false,true]){
    walk(stairRoute,fast)
    walk(stairRoute.slice().reverse(),fast)
  }
})
test('two branches have continuous sloping ice without shadow floors',()=>{
  for(const [x,z] of [[77,-271],[111,-281],[126,-340],[158,-447]]){
    const h=channel(x,z)
    assert.ok(h<-.65,[x,z,h].join(','))
    assert.ok(Math.abs(h+.018-surface(x,z,-.47))<.01)
    assert.equal(locationName({x,y:h+.018,z}),'滨河冰面')
    assert.ok(blocked(x,h-.012,z))
    assert.ok(!blocked(x,.04,z))
  }
  assert.equal(channel(71,-422),undefined)
})
