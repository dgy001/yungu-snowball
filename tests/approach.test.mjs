import test from 'node:test'
import assert from 'node:assert/strict'
import {arrival} from '../map/grounds/arrival.js'
import {canStand,blocked,clear,physics,surface} from '../src/motion.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {trail} from '../src/navigation.js'
import {walk} from './walk.mjs'

test('old B1 links cannot spawn in the air behind the pool gallery or under its floor',()=>{
  for(const [x,y,z] of [[144.8,-5.76,-30.15],[143,-5.75,-28.15],[143,-5.75,-16.25],[134.85,-5.8,-94.35]]) {
    assert.ok(surface(x,z,y+.35)<-7)
    const p=arrival({x,y,z})
    assert.ok(p && p.y>=-6.08 && p.y<=-5.37)
    assert.ok(canStand(p.x,p.z,p.y,.35))
    assert.ok(Math.hypot(p.x-x,p.z-z)<=12)
    Object.assign(p,{vy:0,hold:0,walk:0})
    const h=p.y
    for(let t=0;t<90;t++)physics(p,{},1/60,()=>{})
    assert.equal(p.y,h)
    assert.deepEqual(arrival(p),{x:p.x,y:h,z:p.z})
  }
  assert.equal(arrival({x:156,y:-6.97,z:-178}),null)
})
test('C10 curtains stop the camera at the fabric and keep the clear window bay between them',()=>{
  for(const x of [43.85,44.5,45.25,48.25,48.8,49.61]){
    assert.ok(blocked(x,.84,-173.28,.015))
    assert.equal(levelPixel(stack(x,-173.25),0),'#b7dde4e3')
    assert.ok(canStand(x,-172.81,.018,.35))
    const p={x,y:.018,z:-172.81,vy:0,hold:0,walk:0}
    for(let i=0;i<38;i++)physics(p,{z:-1},1/60,()=>{})
    assert.ok(p.z>-173.22)
  }
  // The short internal return at x=49.25 is a separate solid panel.
  assert.ok(!canStand(49.25,-172.81,.018,.35))
  assert.ok(blocked(49.25,.84,-173.28,.015))
  assert.ok(!blocked(46.5,.84,-173.25,.015))
  assert.ok(blocked(46.5,.84,-174,.015))
})
test('clear both sides of the door beyond the sill, including the chair backs',()=>{
  // [x,z,level,axis,minimum straight approach on each side]
  for(const [x,z,h,q,m] of [
    [66.587,-208.554,5.8,1,2.15],[12.744,-139,5.8,0,2.15],
    [79.288,-33,5.8,1,2.15],[12.915,-124.426,5.8,0,2.15],
    [72.774,-56.234,10.1,0,2.15],[72.774,-62.434,10.1,0,2.15],
    [2.129,-208.177,10.1,1,2.15],[65.513,-174.598,10.1,0,1.75],
    [52.013,-154.281,10.1,1,2.15],[12.859,-147.258,10.1,0,1.75],
    [119.38,-28.749,18.7,1,2.15],
  ]){
    const at=t=>({x:x+(q?0:t),z:z+(q?t:0),y:h+.018})
    for(const d of [-m,m]){
      const a=at(d),b=at(-d)
      assert.ok(clear(a,b),[x,z])
      assert.equal(trail(a,b)?.at(-1),b)
      for(const run of [false,true])walk([a,b],run)
    }
    assert.equal(levelPixel(stack(x,z),h),'#2a6071eb')
    for(let i=-12;i<=12;i++){
      const p=at(m*i/12)
      assert.ok(!blocked(p.x,h+.84,p.z,.03),[x,z,i])
    }
  }
})

import {loungeGlass} from '../map/residence/loungeGlass.js'
import {Game} from '../src/game.js'
test('four curved lounge entrances give way to the open leaves without removing the fixed glazing',()=>{
  const g=new Game({seed:4567})
  g.p=[g.me]
  const shot=(a,b)=>{
    const dx=b.x-a.x,dz=b.z-a.z,t=Math.hypot(dx,dz)/34
    g.balls=[{...a,y:a.y+.84,vx:dx/t,vz:dz/t,vy:0,ttl:1,age:0,owner:g.me,live:true}]
    for(let left=t;left>1e-8&&g.balls.length;left-=1/60)g.tick({},Math.min(left,1/60))
    return !!g.balls.length
  }
  assert.equal(loungeGlass.length,24)
  for(const [x,z,u,v]of loungeGlass){
    const m=(x+u)/2,n=(z+v)/2
    assert.ok(blocked(m,.98,n,.02))
    assert.equal(levelPixel(stack(m,n),.125),'#b7dde4e3')
    const p=s=>({x:m+s*(v-z),y:.143,z:n-s*(u-x)})
    for(const s of [-1,1])assert.ok(!shot(p(s),p(-s)))
  }
  const pos=(x,z)=>({x,z,y:surface(x,z,.36)})
  // The third opening aligns with the aisle beside the billiards tables.
  for(const [x,z,u,v]of [[170.013,54.691,172.735,51.362],[176.587,59.345,178.821,55.671],
    [184.968,63.565,186.669,59.616],[191.329,65.694,192.465,61.547]]){
    const p=pos(x,z),q=pos(u,v)
    assert.equal(levelPixel(stack((x+u)/2,(z+v)/2),.125),'#2a6071eb')
    for(const [a,b]of [[p,q],[q,p]]){
      const path=trail(a,b)
      assert.equal(path?.at(-1),b)
      for(const sprint of [false,true]){walk([a,b],sprint);walk([a,...path],sprint)}
      assert.ok(shot(a,b))
    }
  }
})
