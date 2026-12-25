import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {desks,furnished} from '../map/teaching/fitOut.js'
import {wings} from '../map/teaching/wings.js'
import {thresholds} from '../map/teaching/thresholds.js'
import {trail} from '../src/navigation.js'
import {surface,blocked,canStand} from '../src/motion.js'
import {walk} from './walk.mjs'

const points=JSON.parse(readFileSync(new URL('./wing-aisles.json',import.meta.url)))
test('each planned learning space has seats and overhead light',()=>{
  assert.equal(furnished.length,233)
  for(const [f,i,role,,items] of furnished) {
    const seats=items.reduce((n,[type])=>n+(type==='pupil'?2:desks[type]?4:0),0)
    assert.ok(seats>=(role==='base'?16:2),f+'-'+i+' seats '+seats)
    assert.ok(items.some(([k])=>k==='light'),f+'-'+i+' lighting')
    // East room on the second floor already contains the model's green board.
    if (f!==1||i!==82) assert.ok(items.some(([k])=>['board','slim','cart'].includes(k)),f+'-'+i+' board')
  }
})
test('additional wing aisles connect to shared space at both speeds',()=>{
  assert.equal(points.length,91)
  assert.deepEqual(points.map(p=>p.slice(0,2)),wings.map(p=>p.slice(0,2)))
  for(const [f,i,x,h,z] of points){
    const a={x,z,y:surface(x,z,h+.22)}, b=f?{x:66.75,z:-91,y:[0,5.8,10.1,14.4,18.7][f]}:{x:24,z:-188,y:.018}
    assert.ok(Math.abs(a.y-h)<.235 && canStand(x,z,a.y) && !blocked(x,a.y+.84,z))
    const route=trail(a,b)
    assert.equal(route?.at(-1),b,f+'-'+i)
    for(const sprint of [false,true]){
      walk([a,...route],sprint)
      walk([a,...route].reverse(),sprint)
    }
  }
})
test('surveyed jamb clearances pass the player and a snowball in either direction',()=>{
  assert.deepEqual(thresholds,[ // Library reveal plus all eleven original wing doorways.
    [34.931,5.8,-116.89,1],
    ...[-187.375,-185.385].map(z=>[-2.398,5.8,z,0]),
    ...[-62.87,-55.36,-54.06,-46.36].map(z=>[129.23,5.8,z,0]),
    [70.878,10.1,-207.79,1],
    ...[-71.57,-64.83,-62.82,-55.83].map(z=>[72.764,14.4,z,0]),
  ])
  for(const [x,y,z,q] of thresholds){
    const route=[-.78,.78].map(t=>({x:q?x:x+t,z:q?z+t:z,y}))
    for(let n=-6;n<=6;n++)
      assert.ok(!blocked(q?x:x+n/10,y+.84,q?z+n/10:z,.065),JSON.stringify([x,z,n]))
    for(const sprint of [false,true]){
      walk(route,sprint)
      walk(route.slice().reverse(),sprint)
    }
  }
})
