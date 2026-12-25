import test from 'node:test'
import assert from 'node:assert/strict'
import { canStand, surface, blocked, physics, clear } from '../src/motion.js'
import { levelPixel } from '../src/patch.js'
import { stack } from '../src/terrain.js'
import { trail } from '../src/navigation.js'
import { walk } from './walk.mjs'

const openings=[
  [35,-118],[30.5,-119.5],[83.75,-26],[83.5,-17.5],[118.25,-18],
  [118.25,-11.5],[125,-9.5],[64.5,-101,10.1],
  [72.5,-38.5,10.1],[72.5,-38.5,14.4],[72.5,-38.5,18.7],[-1.25,-166,14.4],
]
test('slotted floors bear weight and stop a falling snowball in the actual walking grid',()=>{
  for(const [x,z,h=5.8] of openings){
    const y=surface(x,z,h+.24),at=[x,z,h].join(',')
    assert.ok(Math.abs(y-h)<.084,at+' has no floor: '+y)
    assert.ok(blocked(x,h-.079,z,.014),at)
    assert.equal(levelPixel(stack(x,z),h),'#2a6071eb',at)
    const p={x,z,y:h+.15,hold:0,walk:0,vy:0}
    assert.ok(canStand(x,z,y,.32),at)
    for(let i=0;i<42;i++)physics(p,{},1/60,()=>{})
    assert.equal(p.y,y,at)
  }
})
test('both library doorways, the teaching wall and the cabinet aisle are walkable at either speed',()=>{
  for(const [x,z,a,b]of [[34.95,-116.22,34.95,-119.47],[30.51,-120.45,30.51,-119.5],[83.5,-20.5,83.5,-17.5],[118.25,-20.5,118.25,-17.75],[31.57,-116,31.57,-118.1]]){
    const q={x,z,y:5.768},r={x:a,z:b,y:5.768}
    for(const [s,t]of [[q,r],[r,q]]){
      assert.ok(clear(s,t))
      assert.equal(trail(s,t)?.at(-1),t)
      for(const speed of [false,true])walk([s,t],speed)
    }
  }
})
test('lift landing doors and original skylight remain solid, stair openings remain open',()=>{
  for(const h of [-4.3,0,5.8,10.1,14.4,18.7]){
    const p={x:8.43,z:-116.75,y:surface(8.43,-116.75,h+.28),hold:0,walk:0,vy:0}
    assert.ok(blocked(7.186,h+.84,p.z,.012),'landing '+h)
    assert.equal(levelPixel(stack(7.186,p.z),h),'#b7dde4e3')
    for(let i=0;i<60;i++)physics(p,{x:-1,z:0,sprint:true},1/60,()=>{})
    assert.ok(p.x>7.18&&Math.abs(p.y-h)<.22,JSON.stringify(p))
  }
  assert.ok(blocked(-6.75,14.41,-168.25))
  for(const [x,z,h] of [[23.5,-112,10.1],[60.25,-93.25,14.4],[64.5,-201.75,5.8],[133,-69,5.8]])
    assert.ok(!blocked(x,h-.041,z),'preserve stair '+[x,z,h])
})
