import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {trail} from '../src/navigation.js'
import {surface,blocked,canStand,clear} from '../src/motion.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {leaves,niches} from '../map/teaching/leafPlan.js'
import {entranceUnits,rehang} from '../map/teaching/entryPlan.js'
import {stories} from '../map/teaching/washPlan.js'
import {caseRuns} from '../map/teaching/storagePlan.js'
import {allStorage} from '../map/teaching/storage.js'
import {bankLayout} from '../map/teaching/hallStorage.js'
import {occupied} from '../map/teaching/fitOut.js'
import {walk} from './walk.mjs'

const point=(f,x,z)=>({x,y:surface(x,z,stories[f]+.21),z})
const destination=f=>f?{x:66.75,y:stories[f],z:-91}:{x:24,y:.018,z:-188}
const usable=(p,f)=>canStand(p.x,p.z,p.y,.36)&&Math.abs(p.y-stories[f])<.22&&!blocked(p.x,p.y+.84,p.z,.065)
function roundTrip(path){
  for(const speed of [true,false]){
    walk(path,speed)
    walk(path.slice().reverse(),speed)
  }
}
function reachable(p,goal){
  const path=trail(p,goal)
  assert.equal(path?.at(-1),goal,JSON.stringify(p))
  roundTrip([p,...path])
}
test('88 door approaches remain clear up to a metre inside the room',()=>{
  // Independent snapshot of the centre lines. The six wider and original
  // timber entrances are also tested even though no new leaf was placed.
  const gates=JSON.parse(readFileSync(new URL('./classroom-entries.json',import.meta.url)))
  assert.equal(gates.length,88)
  assert.equal(leaves.length,82)
  assert.equal(niches.length,30)
  assert.equal(rehang.length,57)
  for(const [f,i,k,a,b,kind,x,z,q]of rehang){
    const items=occupied.find(r=>r[0]===f&&r[1]===i)[4]
    assert.ok(!items.some(([t,u,v])=>k===t&&u===a&&v===b))
    assert.ok(items.some(([t,u,v,r])=>kind===t&&u===x&&v===z&&q===r))
  }
  for(const [f,i,x,z,s] of gates){
    const at=d=>point(f,x,z+s*d)
    const inside=at(-.943),outside=at(1.236)
    for(let j=-10;j<=12;j++){
      const p=at(j*.096)
      assert.ok(usable(p,f),'blocked '+[f,i,x,p.z])
      assert.equal(levelPixel(stack(x,p.z),stories[f]),'#2a6071eb')
    }
    assert.ok(clear(inside,outside)&&clear(outside,inside))
    roundTrip([inside,outside])
    reachable(inside,destination(f))
  }
  let n=0
  entranceUnits((type,v,x,y,z)=>{
    const front=z+(type==='oakLeaf'?.54:.239),h=type==='oakLeaf'?.84:.56
    assert.ok(blocked(x,y+h,front,.045))
    assert.equal(levelPixel(stack(x,front),y),'#b7dde4e3')
    n++
  })
  assert.equal(n,112)
})
test('all original 504 supports and all 679 locker columns: walk, run, map and every door',()=>{
  let n=0,supports=0,doors=0
  for(const row of allStorage){
    const [type,f,i,x,z,q,count]=row
    if(type!=='bank')continue
    assert.ok(q===1||q===3)
    const sign=q===3?-1:1, goal=destination(f)
    const {columns,pitch,low}=bankLayout(f,i,x,count)
    const heights=low?[.263,.669]:[.316,.84,1.331]
    const probes=new Set()
    for(let j=0;j<columns;j++)probes.add(x+(j+.5-columns/2)*pitch)
    doors+=heights.length*columns
    n+=columns
    if(caseRuns.includes(row)){
      supports+=count
      for(let j=0;j<count;j++)probes.add(x+(j+.5-count/2)*.435)
    }
    for(const [j,a]of [...probes].entries()){
      const at=d=>point(f,a,z+sign*d)
      let ok=false
      for(const d of [.95,1.23,.865,1.076,1.352]){
        const p=at(d)
        if(!usable(p,f))continue
        const path=trail(p,goal)
        if(path?.at(-1)!==goal)continue
        // The .46 m cabinet is rasterised onto every intersecting .25 m
        // cell. Looking up the floor *inside* this solid can return the
        // storey below. Aim at the face on the player's storey instead.
        const edge={x:a,y:p.y,z:z+sign*.711}
        if(!clear(p,edge)||!clear(edge,p))continue
        for(const h of heights){
          // Walk a ray from eye height right into every door.
          // Reject anything in front of the outermost occupied cell or a
          // missing impact. Check the inner sample separately below.
          let hit=null
          for(let t=d;t>.35;t-=.01){
            const height=p.y+.84+(stories[f]+h-p.y-.84)*(d-t)/(d-.46)
            if(blocked(a,height,z+sign*t,.046)){hit=t;break}
          }
          assert.ok(hit!==null&&hit<=.711&&hit>=.449,'locker impact '+[f,i,j,h,hit])
        }
        roundTrip([p,...path])
        ok=true
        break
      }
      assert.ok(ok,'unreachable '+[f,i,a,z])
      for(const h of heights)assert.ok(blocked(a,stories[f]+h,z+sign*.36,.046))
      assert.equal(levelPixel(stack(a,z+sign*.33),stories[f]),'#b7dde4e3')
      if(low)assert.ok(!blocked(a,stories[f]+1.331,z+sign*.367,.046),'blocked above a low bank '+[f,i,a,z])
    }
  }
  assert.equal(supports,504)
  assert.equal(n,679)
  assert.equal(doors,1684 + 63)
})
