import test from 'node:test'
import assert from 'node:assert/strict'
import {stories,local} from '../map/teaching/washPlan.js'
import {allFixtures} from '../map/teaching/fixtureRows.js'
import {blocked,canStand,surface,physics,clear} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {walk} from './walk.mjs'

const at=(x,h,z)=>({x,y:surface(x,z,h+.205),z})
const usable=(p,h)=>Math.abs(h-p.y)<.202&&canStand(p.x,p.z,p.y,.34)&&!blocked(p.x,p.y+.84,p.z,.065)
const roundTrip=(start,path)=>{
  for(const speed of [false,true]){
    walk([start,...path],speed)
    walk([start,...path].reverse(),speed)
  }
}
test('all fifteen pairs reach the other entrance via the public side on their own floor',()=>{
  const points=[
    [0,-4.77,-225.97,-5.15,-222.94,p=>p.x> -2.3],
    [1,-3.12,-220.16,-3.12,-217.13,p=>p.x> -1.68],
    ...[1,4].map(f=>[f,62.33,-87.36,61.364,-81.694,p=>p.x>66]),
    ...[2,3].map(f=>[f,62.33,-82.33,60.414,-77.56,p=>p.x>66]),
    ...[2,3,4].map(f=>[f,131.14,-39.276,131.48,-36.862,p=>p.x<127.5]),
    ...[1,2,3].map(f=>[f,74.18,-163.22,79.5,-156.17,p=>p.z> -154.99]),
    [1,-5.27,-151.41,-.317,-149.73,p=>p.z< -152],
    ...[2,3].map(f=>[f,-6.194,-153.818,-6.28,-150.798,p=>p.x> -4.68]),
  ]
  for(const [f,a,b,c,d,outside] of points) {
    const h=stories[f],p=at(a,h,b),q=at(c,h,d)
    assert.ok(usable(p,h)&&usable(q,h),[f,a,c].join())
    for(const [src,dst]of [[p,q],[q,p]]){
      const path=trail(src,dst)
      assert.equal(path?.at(-1),dst)
      assert.ok(path.every(v=>Math.abs(v.y-h)<.22))
      assert.ok(path.some(outside),'shortcut '+[f,a,c,JSON.stringify(path)])
      assert.ok(!clear(src,dst),'line '+[f,a,c])
      roundTrip(src,path)
    }
  }
})
test('a player cannot bypass the rear of the curved second-floor basin at speed or in the air',()=>{
  let n=0
  for(const sign of [-1,1])for(let j=0;j<=16;j++)
    for(const [sprint,jump,dash,lift] of [[0,0,0,0],[1,1,0,0],[1,1,1,0],[1,0,1,0],[1,0,0,1]])
      for(const angle of [-.38,0,.38]){
        const p={...at(-3.93+j*.128,5.8,-218.5+sign*1.316),hold:0,walk:0,vy:0}
        if(!usable(p,5.8))continue
        for(let i=0;i<66;i++){
          physics(p,{x:angle,z:-sign,sprint:!!sprint,jump:!!jump&&!i,dash:!!dash&&!i,lift:!!lift},1/60,()=>{})
          if(p.x> -1.63)break
          // The divider bends around the riser. On the west side the actual
          // internal wall is 75 cm farther south than the new end panel.
          const divider=p.x< -5.08?-217.752:-218.508
          assert.ok((p.z-divider)*sign>-.01,'crossed '+[sign,p.x,p.z,p.y])
        }
        n++
      }
  assert.ok(n>=330)
})
test('the original front rims and every new bay are solid but usable',()=>{
  assert.equal(allFixtures.length,58)
  for(const [j,[f,x,z,q]]of allFixtures.entries()){
    const h=stories[f],goal=f?{x:66.75,y:h,z:-91}:{x:24,y:.018,z:-188}
    const [u,v]=local(x,z,q,-.142,0)
    assert.ok(blocked(u,h+.547,v,.065))
    assert.equal(levelPixel(stack(u,v),h),'#b7dde4e3','map '+j)
    let reachable=false
    for(const lateral of [0,-.056,.056,-.114,.114]){
      for(const d of [.553,.64,.72,.827,.487,.512,.471,.389]){
        const [a,b]=local(x,z,q,d,lateral),p=at(a,h,b)
        if(!usable(p,h))continue
        const route=trail(p,goal)
        if(route?.at(-1)!==goal)continue
        roundTrip(p,route)
        reachable=true
        break
      }
      if(reachable)break
    }
    assert.ok(reachable,'unreachable '+[j,f,x,z])
  }
})
