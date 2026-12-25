import test from 'node:test'
import assert from 'node:assert/strict'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {surface,canStand,blocked,clear,physics} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {walk} from './walk.mjs'
import {cabinets} from '../map/residence/vanityPlan.js'
import {residenceHeights} from '../map/residence/floors.js'
import {arrival} from '../map/grounds/arrival.js'

test('the twelve thin partitions stop shots and appear on all six floor maps',()=>{
  assert.equal(cabinets.length,12)
  for(const [,,,,[x,z,u,v]]of cabinets)for(const h of residenceHeights.slice(1)){
    for(let i=0;i<=40;i++){
      const a=x+(u-x)*i/40,b=z+(v-z)*i/40
      for(const dy of [.44,.845,1.78,2.58])assert.ok(blocked(a,h+dy,b,.01),[a,h,b].join())
      assert.equal(levelPixel(stack(a,b),h),'#b7dde4e3')
    }
    const length=Math.hypot(u-x,v-z),nx=(v-z)/length,nz=(x-u)/length
    const line=[-1,1].map(s=>({x:(x+u)/2+s*.532*nx,z:(z+v)/2+s*.532*nz,y:h}))
    assert.equal(clear(...line),false)
    for(const [i,p] of line.entries()){
      p.y=surface(p.x,p.z,h+.25)
      if(Math.abs(p.y-h)>.17||!canStand(p.x,p.z,p.y,.36))continue
      Object.assign(p,{vy:0,walk:0,hold:0})
      for(let j=0;j<12;j++)physics(p,{x:(i?-1:1)*nx,z:(i?-1:1)*nz,sprint:true},1/60,()=>{})
      assert.ok(((p.x-x)*nx+(p.z-z)*nz)*(i?1:-1)>.054)
    }
  }
})
test('the two failed player camera positions now recover on open floor',()=>{
  for(const [x,z] of [[164.138,32.934],[186.402,53.841],[161.564,28.65]]){
    assert.ok(!canStand(x,z,5.268,.35))
    const p=arrival({x,z,y:5.268})
    assert.ok(Math.abs(p.y-5.16)<.18&&canStand(p.x,p.z,p.y,.35))
  }
})
test('all 72 basin clearances remain linked to the residence lounge at both speeds',()=>{
  for(const h of residenceHeights.slice(1))for(const [x,z,q] of cabinets){
    const at=(x,z)=>({x,z,y:surface(x,z,h+.215)})
    const a=at(x+Math.sin(q)*1.077,z+Math.cos(q)*1.077),b=at(206,55.3)
    assert.ok(canStand(a.x,a.z,a.y,.322)&&Math.abs(a.y-h)<.136)
    const p=trail(a,b)
    assert.equal(p?.at(-1),b,'wash '+[x,h,z])
    const back=trail(b,a)
    assert.equal(back?.at(-1),a,'return '+[x,h,z])
    for(const line of [[a,...p],[a,...p].reverse(),[b,...back],[b,...back].reverse()])
      for(const sprint of [false,true])walk(line,sprint)
  }
})
test('all measured reveals pass a player and snowballs through their clear centres',()=>{
  for(const [,,,,[a,b,x,z,lo,hi]] of cabinets){
    const n=Math.hypot(x-a,z-b),r=(x-a)/n,t=(z-b)/n
    for(const h of residenceHeights.slice(1)){
      const path=[]
      for(let j=-4;j<=4;j++){
        const u=x+r*(lo+hi)*.5+t*j*.08,v=z+t*(lo+hi)*.5-r*j*.08
        assert.ok(!blocked(u,h+.84,v,.06))
        path.push({x:u,z:v,y:surface(u,v,h+.21)})
      }
      for(const [p,q]of [[path[0],path[8]],[path[8],path[0]]]){
        assert.ok(clear(p,q))
        for(const speed of [false,true])walk([p,q],speed)
      }
    }
  }
})
