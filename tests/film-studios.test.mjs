import test from 'node:test'
import assert from 'node:assert/strict'
import {occupied} from '../map/teaching/fitOut.js'
import {specialistRooms} from '../map/teaching/specialistPlan.js'
import {blocked,canStand,surface,clear} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {locationName} from '../map/grounds/location.js'
import {walk} from './walk.mjs'

const at=(x,z,h=14.4)=>({x,z,y:surface(x,z,h+.224)})
test('specialist fit replaces all generic furniture, overhead lights and labels together',()=>{
  for(const [id,x,h,z,title] of [[3150,61.5,14.4,-211,'形体舞蹈室'],[3153,64.5,14.4,-180,'音乐教室'],[15,36.25,0,-207.5,'科学教室']]){
    const spec=specialistRooms.get(id)
    const row=occupied.find(([f,i])=>f*1000+i===id)
    assert.equal(row[4],spec.items)
    const p=at(x,z,h)
    assert.ok(canStand(p.x,p.z,p.y,.36))
    assert.equal(locationName(p),title)
    assert.ok(blocked(x,h+spec.soffit+.027,z,.02))
    assert.equal(blocked(x,h+2.843,z,.055),false)
  }
  assert.ok(specialistRooms.get(3153).items.some(([k])=>k==='acousticPiano'))
  assert.equal(specialistRooms.get(15).items.filter(([k])=>k==='powerReel').length,6)
})
test('both sides of the dance vestibule and instrument entrances stay open under the door swing',()=>{
  for(const [x,z,q]of [[57.997,-203.967,1],[70.518,-202.847,1],[59.634,-184.366,0],[59.616,-175.067,0]]){
    const ends=[-1.036,1.036].map(v=>at(q?x:x+v,q?z+v:z))
    for(const p of [ends,[...ends].reverse()]){
      assert.ok(clear(...p))
      for(const sprint of [false,true])walk(p,sprint)
    }
  }
  for(const x of [56.721,59.071]){
    const ends=[-1,1].map(v=>at(x+v*.783,-204.75))
    for(const p of [ends,[...ends].reverse()])for(const sprint of [false,true])walk(p,sprint)
  }
})
test('a child can cross the open dance floor and reach both groups of instruments at either speed',()=>{
  for(const [a,b] of [
    [at(53.54,-214.21),at(70.42,-207.02)],
    [at(57.99,-202.558),at(70.521,-202.124)],
    [at(58.58,-184.38),at(66.389,-183.251)],
    [at(58.46,-175.126),at(65.51,-176.765)],
    [at(31.674,-212.39,0),at(36.265,-207.535,0)],
  ]){
    for(const [u,v]of [[a,b],[b,a]]){
      const path=trail(u,v)
      assert.equal(path?.at(-1),v,JSON.stringify([u,v]))
      for(const sprint of [false,true])walk([u,...path],sprint)
    }
  }
})
test('large instruments and worktops stop snowballs and appear on the correct mini-map',()=>{
  for(const [x,y,z,h] of [[68.876,14.4,-182.954,.93],[65.312,14.4,-174.303,.592],
                          [33.531,0,-209.114,.725],[32.097,0,-207.39,.719],[52.05,14.4,-214.94,1.47]]){
    assert.ok(blocked(x,y+h,z,.031),[x,y,z].join(','))
    assert.equal(levelPixel(stack(x,z),y),'#b7dde4e3',[x,y,z].join(','))
  }
  assert.equal(blocked(33.531,1.633,-209.114,.054),false)
  assert.ok(blocked(33.531,3.173,-209.114,.052))
})
