import {test} from 'node:test'
import assert from 'node:assert/strict'
import {canStand,blocked,surface,clear} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {Game} from '../src/game.js'
import {locationName} from '../map/grounds/location.js'
import {walk} from './walk.mjs'

const pt=(x,z)=>({x,z,y:surface(x,z,.24)})
function traverse(a,b,direct=false){
  for(const [p,q] of [[a,b],[b,a]]){
    const route=trail(p,q)
    assert.equal(route?.at(-1),q,JSON.stringify([p,q]))
    if(direct)assert.ok(clear(p,q),JSON.stringify([p,q]))
    for(const sprint of [false,true]){
      walk([p,...route],sprint)
      if(direct)walk([p,q],sprint)
    }
  }
}
test('the sports gallery and the centre dining door share a straight, two-way aisle past the display feet',()=>{
  for(const z of [-88.15,-88.04,-87.991,-87.886,-87.86]){
    for(let x=65.13;x<82.02;x+=.055){
      const p=pt(x,z)
      assert.ok(canStand(x,z,.018,.32)&&Math.abs(p.y-.018)<.03&&!blocked(x,.84,z,.048),JSON.stringify(p))
    }
    traverse(pt(65.13,z),pt(82.01,z),true)
  }
})
test('the sports gallery lounge remains accessible from all three dining doors',()=>{
  assert.equal(locationName(pt(71.25,-87.97)),'体育展廊')
  for(const [x,z]of [[60.36,-86.21],[61.1,-86.156],[62.17,-85.83],[62.36,-88.244],[65.76,-87.794],[67.12,-88.02]]){
    const p=pt(x,z)
    assert.equal(locationName(p),'展廊休息区')
    for(const d of [-90.485,-88,-85.235]){
      assert.notEqual(levelPixel(stack(75.85,d),0),'#b7dde4e3')
      traverse(p,pt(79.14,d))
    }
  }
})
test('shop fittings, the glass and the dining displays stop snowballs and agree with the map',()=>{
  for(const [x,z,h] of [[10.362,-100.1,1.52],[6.24,-100.04,1.41],[8.777,-100.41,1.22],
    [9.51,-101.06,.81],[9.62,-99.79,.76],[6.105,-103.13,.78],[5.51,-105.45,1.57],
    [10.09,-104.74,.91],[9.67,-98.88,.85],[75.386,-89.185,.96],[75.384,-86.535,.96],[75.386,-88.84,.96],[75.384,-86.42,.96]]){
    assert.ok(blocked(x,h,z,.057)&&!canStand(x,z,0,.32),[x,z,h].join())
    assert.equal(levelPixel(stack(x,z),0),'#b7dde4e3')
  }
  assert.ok(blocked(10.36,2.86,-102.86))
  assert.ok(!blocked(10.36,1.98,-102.86))
})
test('the shop is inside the visitor centre and opens onto both the lounge and the side aisle',()=>{
  for(const [x,z]of [[7.394,-102.747],[7.23,-99.741],[8.46,-105.24],[5.314,-102.73],
    [9.47,-102.63],[7.178,-103.325],[7.396,-102.246],[7.71,-100.69]]){
    const p=pt(x,z)
    assert.equal(locationName(p),'品牌商店')
    assert.ok(canStand(x,z,p.y,.32)&&!blocked(x,.84,z,.07))
    for(const b of [pt(21.41,-113.31),pt(21.96,-101.38),pt(8.52,-106.91),pt(11.25,-103)]){
      traverse(p,b)
    }
  }
  for(const x of [8.45,8.61,8.78])traverse(pt(x,-107.08),pt(x,-102.76),true)
  for(const z of [-103.111,-102.771,-102.331])traverse(pt(7.258,z),pt(12.32,z),true)
})
test('fast throws cross both openings but hit the sidelight, end displays and retail glass from either side',()=>{
  const game=new Game({seed:144})
  game.p=[game.me]
  for(const side of [1,-1])for(const [x,z,hit]of [
    [10.362,-102.58,false],[10.362,-99.508,true],[75.11,-88.03,false],
    [75.386,-89.185,true],[75.384,-86.535,true],[75.83,-88,false],[75.83,-81,true],
    [75.84,-87.26,true],[75.84,-88.56,true],[75.84,-90.485,false],[75.84,-85.235,false]]){
    for(let i=0;i<12;i++){
      const b={x:x-side*(.344+i*.021),y:1.875,z,vx:34*side,vy:0,vz:0,live:true,ttl:1,age:0,owner:game.me}
      game.balls=[b]
      for(let n=0;n<2;n++)game.tick()
      assert.equal(game.balls.length,hit?0:1,[x,z,side,i].join())
      if(hit)assert.ok(Math.abs(x-b.x)<.33,[x,z,side,i,b.x].join())
    }
  }
})
test('the three missing slab segments have a visible surface and retain the basement layer',()=>{
  for(const z of [-88.84,-88.136,-84.11])for(const x of [65.812,66.3,66.85]){
    assert.equal(surface(x,z,.25),.018)
    assert.ok(stack(x,z).some(y=>y< -3.75))
  }
})
