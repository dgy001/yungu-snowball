import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { spaces } from '../map/teaching/spaces.js'
import { trail } from '../src/navigation.js'
import { canStand, surface, blocked } from '../src/motion.js'
import { walk } from './walk.mjs'

const points=JSON.parse(readFileSync(new URL('./teaching-aisles.json',import.meta.url)))
const atrium={x:24,z:-188,y:.018}
const dining={x:107.5,z:-86,y:.018}
function traverse(a,b) {
  const route=trail(a,b)
  assert.ok(route?.length,'Unreachable '+JSON.stringify([a,b]))
  assert.equal(route.at(-1),b)
  for (const sprint of [false,true]) {
    const path=[a,...route]
    walk(path,sprint)
    walk(path.reverse(),sprint)
  }
}

test('every furnished room has a walkable aisle to a common area on its own floor',()=>{
  assert.deepEqual(points.map(([f,i])=>[f,i]),spaces.map(([f,i])=>[f,i]))
  assert.equal(points.length,142)
  for (const [floor,,x,h,z] of points){
    const a={x,y:surface(x,z,h+.22),z}
    assert.ok(Math.abs(a.y-h)<.25 && canStand(x,z,a.y))
    assert.equal(blocked(x,a.y+.84,z),false)
    traverse(a,floor ? {x:66.75,z:-91,y:h} : atrium)
  }
})
test('both northern classroom rows join the exterior route in either direction',()=>{
  for (const [floor,i,x,,z] of points) if (!floor && [1,3,18,26,30,32,46,47].includes(i)) {
    const a={x,z,y:surface(x,z,.22)}
    traverse(atrium,a)
    traverse(a,dining)
    traverse(dining,a)
  }
})
