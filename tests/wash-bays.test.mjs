import {test} from 'node:test'
import assert from 'node:assert/strict'
import {occupied} from '../map/teaching/fitOut.js'
import {locationName} from '../map/grounds/location.js'
import {fitWashrooms} from '../map/teaching/washrooms.js'
import {allFixtures} from '../map/teaching/fixtureRows.js'
import {cubicles} from '../map/teaching/washPlan.js'
import {blocked,canStand,clear,surface} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {walk} from './walk.mjs'

// Floor, local id, open area, former counter line, inward unit vector.
// Sample the actual 11 erroneous counter runs independently of the new plan.
const bays=[
 [2,201,80.75,-163,80.71,-165.33,0,1],[2,202,80.75,-150.75,81.30,-153.29,0,1],
 [1,201,81,-163.25,80.71,-165.33,0,1],[1,202,80.75,-150.75,81.30,-153.29,0,1],
 [3,201,81,-163.25,80.71,-165.33,0,1],[3,202,80.75,-150.75,81.30,-153.29,0,1],
 [2,209,62.5,-87.5,62.28,-89.76,0,1],[3,209,62.5,-87.5,62.28,-89.76,0,1],
 [1,43,4,-151.25,.77,-151.13,1,0],[2,98,130.4,-43,130.67,-45.43,0,1],
 [4,36,130.4,-43,130.67,-45.63,0,1]
]
const heights=[0,5.8,10.1,14.4,18.7]
const pos=(f,x,z)=>({x,y:surface(x,z,heights[f]+.213),z})
const draws=[]
fitWashrooms((...args)=>draws.push(args))
function both(points){
  for(const sprint of [false,true]){
    walk(points,sprint)
    walk([...points].reverse(),sprint)
  }
}
test('adjacent rooms have dry furniture and all eleven invented vanities are absent',()=>{
  assert.equal(draws.filter(a=>a[0]==='wash').length,15)
  for(const [f,id,x,z,u,v,dx,dz] of bays){
    const p=pos(f,x,z), h=heights[f]
    const expected={201:'窗边等候区',202:'走廊休息区',209:'阅读角',43:'书柜区',98:'共享学习区',36:'共享学习区'}[id]
    assert.equal(locationName(p),expected,f+'-'+id)
    const items=occupied.find(a=>a[0]===f&&a[1]===id)[4].filter(([k])=>k!=='light')
    assert.ok(items.length>=2)
    for(const [k,a,b]of items){
      assert.ok(['gallerySeat','lounge','windowBox','settee','tea','console','library','plant'].includes(k))
      assert.equal(locationName({x:a,y:h,z:b}),expected)
      assert.ok(blocked(a,h+(k==='lounge'||k==='tea'?.411:.322),b,.052),[f,id,k].join('/'))
    }
    assert.ok(!draws.some(([k,,a,y,b])=>k==='wash'&&Math.hypot(a-u,b-v,h-y)<2))
    for(const t of [-.74,0,.74]){
      const a=pos(f,u+1.25*dx+t*dz,v+1.25*dz-t*dx)
      assert.ok(canStand(a.x,a.z,a.y,.36),[f,id,t].join('/'))
      assert.equal(levelPixel(stack(a.x,a.z),h),'#2a6071eb')
      assert.ok(clear(p,a),[f,id,t].join('/'))
      both([p,a])
    }
    const goal={x:66.75,z:-91,y:h}, path=trail(p,goal)
    assert.equal(path?.at(-1),goal)
    both([p,...path])
  }
  assert.equal(locationName(pos(3,130.4,-43)),'创作区')
  assert.equal(locationName(pos(3,29.38,-109.85)),'共享工位')
  assert.equal(locationName(pos(2,78.023,-156.26)),'卫生间')
})
test('door markers face the actual jambs and leave both former sign sites clear',()=>{
  assert.equal(draws.filter(a=>a[0]==='washMarker').length,6)
  assert.ok(!draws.some(a=>a[0]==='washSign'))
  for(const f of [1,2,3]){
    const h=heights[f]
    for(const [x,z,k]of [[75.03,-161.435,0],[75.444,-153.557,1]]){
      assert.ok(draws.some(([t,v,a,y,b])=>t==='washMarker'&&v===k&&Math.hypot(a-x,b-z,y-h-1.52)<.012))
      assert.ok(blocked(x,h+1.52,z,.05))
    }
    for(const [x,z]of [[72.59,-160.22],[74.99,-151.39]]){
      for(const y of [.84,2.55])assert.ok(!blocked(x,h+y,z,.065))
      const a=pos(f,x-.57,z),b=pos(f,x+.57,z)
      assert.ok(clear(a,b))
      both([a,b])
    }
  }
})
test('stall rows take priority over distant taps, including the east end on three floors',()=>{
  assert.equal(cubicles.length,104)
  assert.equal(allFixtures.length,58)
  for(const [f,x,z]of [...cubicles,...allFixtures]){
    assert.equal(locationName({x,y:heights[f],z}),'卫生间',[f,x,z])
  }
  for(const f of [2,3,4]){
    for(const x of [131.16,131.81])assert.equal(locationName(pos(f,x,-38.07)),'卫生间')
    assert.equal(locationName(pos(f,130.92,-37.24)),'洗手区')
  }
  for(const f of [1,2,3]){
    const h=heights[f]
    for(const [x,z]of [[74.18,-162.22],[76.52,-153.65],[75.5,-156.25],[78.5,-156.25]]){
      const p=pos(f,x,z)
      assert.equal(locationName(p),'卫生间')
      assert.ok(canStand(x,z,p.y,.36))
      assert.equal(levelPixel(stack(x,z),h),'#2a6071eb')
    }
    assert.equal(locationName(pos(f,74.51,-151.28)),'教学走廊')
    assert.equal(locationName(pos(f,75.42,-157.55)),'洗手区')
    // Staying on the corridor side of both partitions cannot throw into a stall.
    for(const [x,z,u,v]of [[76.33,-163.18,79.51,-163.18],[81.43,-156.4,81.43,-151.43]]){
      assert.ok(!clear(pos(f,x,z),pos(f,u,v)))
    }
    for(const [x,z,u,v]of [[73.78,-159.91,74.18,-163.22],[74.51,-151.28,79.5,-156.17]]){
      const a=pos(f,x,z),b=pos(f,u,v),path=trail(a,b)
      assert.equal(path.at(-1),b)
      assert.ok(path.every(p=>Math.abs(p.y-h)<.22))
      both([a,...path])
    }
  }
})
test('both original approaches to the curved lobby remain direct on 2F, 3F and 4F',()=>{
  for(const f of [1,2,3]){
    for(const [x,z,u,v] of [[71.29,-160.12,80.75,-163],[71.4,-151.39,80.75,-150.75]]){
      const a=pos(f,x,z),b=pos(f,u,v)
      const path=trail(a,b)
      assert.equal(path.at(-1),b)
      let last=a,total=0
      for(const step of path){
        total+=Math.hypot(last.x-step.x,last.z-step.z)
        last=step
      }
      assert.ok(total<12)
      for(const sprint of [false,true]){
        walk([a,...path],sprint)
        walk([a,...path].reverse(),sprint)
      }
    }
  }
})
