import {test} from 'node:test'
import assert from 'node:assert/strict'
import {residenceHeights} from '../map/residence/floors.js'
import {surface,blocked,canStand} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {locationName} from '../map/grounds/location.js'
import {walk} from './walk.mjs'

test('each shared kitchen has a counter, meeting table, overhead track and a gap between them',()=>{
  for(const h of residenceHeights.slice(1)){
    for(const [x,z,y] of [[208.45,57,1.035],[206.82,58.04,.734],[207.76,56.63,.84],[209.75,59.13,.57]]){
      assert.ok(blocked(x,h+y,z,.024),'height '+h+' at '+[x,z])
      assert.equal(levelPixel(stack(x,z),h),'#b7dde4e3')
      assert.ok(!blocked(x,h+1.66,z,.037))
    }
    assert.ok(blocked(208.28,h+2.32,56.32,.04))
    assert.ok(blocked(209.76,h+2.56,56.96,.012))
    assert.ok(!blocked(208.28,h+1.95,56.32,.06))
    assert.equal(locationName({x:205.95,y:h,z:56.38}),'宿舍客厅')
    assert.notEqual(locationName({x:205.95,y:h,z:51.15}),'宿舍客厅')
  }
})
test('all six floors permit two-way travel via both ends of the island and past the four existing chairs',()=>{
  for(const h of residenceHeights.slice(1)){
    const pts=[[204.28,59.2],[205.66,56.38],[206.91,56.37],[206.15,58.87],[208.87,59.25],[209.35,58.41],[209.39,56.13],[209.5,54.75],[212,60.5]]
      .map(([x,z])=>({x,z,y:surface(x,z,h+.18)}))
    for(const q of pts){
      assert.ok(Math.abs(q.y-h)<.10&&canStand(q.x,q.z,q.y,.36),JSON.stringify(q))
      assert.equal(levelPixel(stack(q.x,q.z),h),'#2a6071eb')
    }
    for(const line of [pts,pts.slice().reverse()]){
      for(let i=1;i<line.length;i++){
        const a=line[i-1],b=line[i],steps=trail(a,b)
        assert.equal(steps?.at(-1),b,'no path '+[a.x,a.z,b.x,b.z,h])
        for(const sprint of [false,true])walk([a,...steps],sprint)
      }
    }
  }
})

import {suiteOffset} from '../map/residence/pantry.js'
import {residenceDecks} from '../map/residence/decks.js'
import {deckVisibility} from '../map/teaching/deckVisibility.js'
test('a jump cannot relocate an entire common room to the floor above',()=>{
  for(const [f,y]of residenceHeights.slice(1).entries()){
    for(const eye of [.76,1.26,1.81,2.38]){
      assert.equal(suiteOffset({x:208,y:y+eye,z:57}),y-5.16,f+' at '+eye)
    }
  }
  assert.equal(suiteOffset({x:208,y:1.01,z:57}),null)
  assert.equal(suiteOffset({x:208,y:26,z:57}),null)
  assert.equal(suiteOffset({x:108,y:7,z:-57}),null)
})
test('only continuous dormitory slabs are allowed to hide detail on a different floor',()=>{
  const v=deckVisibility([],residenceDecks)
  for(const h of residenceHeights.slice(1)){
    assert.ok(v.setEye({x:200.31,y:h+.84,z:55})>0)
    assert.ok(v.hidden({min:{x:198.4,y:h-3,z:52.39},max:{x:200,y:h-1.94,z:55.32}}))
    assert.ok(!v.hidden({min:{x:198.4,y:h+.032,z:52.39},max:{x:200,y:h+2.3,z:55.32}}))
  }
})
