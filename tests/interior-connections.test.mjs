import test from 'node:test'
import assert from 'node:assert/strict'
import {occupied,axis,furnished} from '../map/teaching/fitOut.js'
import {writingWall} from '../map/teaching/ceilings.js'
import {stories,local} from '../map/teaching/washPlan.js'
import {displayRuns,printers} from '../map/teaching/studioPlan.js'
import {blocked,surface,canStand,clear} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {walk} from './walk.mjs'

const here=(x,h,z)=>({x,y:surface(x,z,h+.215),z})
const usable=(p,h)=>Math.abs(p.y-h)<.22&&canStand(p.x,p.z,p.y,.36)&&!blocked(p.x,p.y+.84,p.z,.065)
function verifyWalk(path) {
  for(const sprint of [false,true]){
    walk(path,sprint)
    walk([...path].reverse(),sprint)
  }
}

test('no bypass behind the curved west counter, including paths around the ends of the new wall',()=>{
  // A single line test can miss a dog-leg behind a service shaft. Sample a
  // complete footprint from both sides, without entering the public lobby.
  const h=5.8, lobby=here(.074,h,-218.56)
  assert.ok(usable(lobby,h))
  for(const s of [-1,1]){
    const src=here(-3.05,h,-218.5+1.45*s)
    assert.ok(usable(src,h))
    const path=trail(src,lobby)
    assert.equal(path?.at(-1),lobby)
    verifyWalk([src,...path])
    const visited=new Set(), work=[[0,0]]
    for(let i=0;i<work.length;i++){
      const [a,b]=work[i],key=a*1000+b
      if(visited.has(key))continue
      visited.add(key)
      const x=src.x+a*.0625,z=src.z+b*.0625
      if(x< -8.16||x> -1.71||z< -222.75||z> -213.38)continue
      const p=here(x,h,z)
      if(!usable(p,h))continue
      assert.ok(s*(z+218.5)>0,'interior connection '+[x,z])
      for(const u of [-1,1])work.push([a+u,b],[a,b+u],[a+u,b+s],[a+u,b-s])
    }
    assert.ok(visited.size>180)
  }
})
test('the lectern and teaching face lie on the same side of all partitions',()=>{
  let n=0
  // Preserve every old partition sightline after the six lectern removals.
  // The current conference table to screen lines are verified independently.
  const prior=furnished.filter(([f,i])=>[1061,1069,2059,2069,4010,4011].includes(f*1000+i))
  assert.equal(prior.length,6)
  for(const [f,i,,h,l] of [...occupied,...prior]) {
    const t=l.find(a=>a[0]==='lectern'||a[0]==='instructor')
    const b=l.find(a=>a[0]==='board')
    if(!b||!t)continue
    const [,shift,offset]=writingWall(f,i)||[1.6,0,0],[u,v]=axis[b[3]]
    const start={x:b[1]+u*(offset-.48)-v*shift,y:h+.824,z:b[2]+v*(offset-.48)+u*shift}
    const end={x:t[1],y:h+.824,z:t[2]}
    assert.ok(clear(start,end)&&clear(end,start),'sightline '+[f,i])
    n++
  }
  assert.ok(n>=131)
})
test('every pottery bay and printer is reachable from the common floor and intercepts throws',()=>{
  let n=0
  for(const row of [...displayRuns,...printers]){
    const [f,i,x,z,q,count]=row,h=stories[f]
    const tech=printers.includes(row)
    const goal=f?{x:66.75,z:-91,y:h}:{x:24,z:-188,y:.018}
    for(let j=0;j<count;j++){
      const at=(d)=>{const [a,b]=local(x,z,q,d,(j+.5-count/2)*.79);return here(a,h,b)}
      const point=at(.993), inside=at(.279)
      assert.ok(usable(point,h),'space '+[f,i,j])
      const p=trail(point,goal)
      assert.equal(p?.at(-1),goal,'no route '+[f,i,j])
      verifyWalk([point,...p])
      assert.ok(blocked(inside.x,h+(tech?.63:1.73),inside.z,.06))
      assert.equal(levelPixel(stack(inside.x,inside.z),h),'#b7dde4e3')
      n++
    }
  }
  assert.ok(n>110)
})
