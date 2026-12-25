import test from 'node:test'
import assert from 'node:assert/strict'
import {blocked,canStand} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {walk} from './walk.mjs'

test('the six pitch goals have a free front and a solid rear net',()=>{
  for(const side of [-1,1])for(const x of [-8,5.5,18.65]) {
    const z=(x===5.5?36.2:35.68)*side
    assert.ok(!blocked(x,.84,34.75*side))
    assert.ok(canStand(x,34.75*side,.044))
    assert.ok(blocked(x,.84,z))
    assert.ok(!canStand(x,z,.044))
    assert.ok(!blocked(x,2.6,z))
  }
})
test('the footpath past the west goal uses a real detour at both speeds',()=>{
  for(const [a,b] of [[-13,-96],[-96,-13]]) {
    const start={x:-8,z:a,y:.044},dest={x:-8,z:b,y:0}
    const path=trail(start,dest)
    assert.equal(path.at(-1),dest)
    assert.ok(path.some(p=>Math.abs(p.x+8)>1))
    for(const fast of [true,false])walk([start,...path],fast)
  }
})
