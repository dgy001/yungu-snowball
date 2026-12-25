import test from 'node:test'
import assert from 'node:assert/strict'
import { stations, profiles, cubicles, local, stories, depthAt } from '../map/teaching/washPlan.js'
import { thresholds } from '../map/teaching/stallClearance.js'
import { fitWashrooms } from '../map/teaching/washrooms.js'
import { placeLights, ceilingParts } from '../map/teaching/ceilings.js'
import { galleries, fillLights } from '../map/teaching/ceilingPlan.js'
import { installDetails, studyParts } from '../map/teaching/studyDetails.js'
import { clouds } from '../map/teaching/surveyFittings.js'
import { furnished } from '../map/teaching/fitOut.js'
import { locationName } from '../map/grounds/location.js'
import { surface, canStand, blocked } from '../src/motion.js'
import { levelPixel } from '../src/patch.js'
import { stack, changed } from '../src/terrain.js'
import { trail } from '../src/navigation.js'
import { walk } from './walk.mjs'

const point=(x,z,h)=>({x,z,y:surface(x,z,h+.20)})
function traverse(p,h) {
  const goal=h?{x:66.75,y:h,z:-91}:{x:24,y:.018,z:-188}
  const path=trail(p,goal)
  assert.ok(Math.abs(p.y-h)<.21 && canStand(p.x,p.z,p.y),JSON.stringify(p))
  assert.ok(!blocked(p.x,p.y+.84,p.z,.065))
  assert.equal(path?.at(-1),goal,JSON.stringify(p))
  for(const sprint of [false,true]){
    walk([p,...path],sprint)
    walk([p,...path].reverse(),sprint)
  }
}
test('each basin position has a two-way approach and a solid, mapped counter',()=>{
  assert.equal(stations.length,15)
  let count=0
  for(const [f,x,z,q,i] of stations){
    const h=stories[f], [,w,n,d]=profiles[i]
    for(let j=0;j<n;j++){
      const t=(j+.5-n/2)*2*w/n
      const [u,v]=local(x,z,q,depthAt(i,t)-d/2,t)
      assert.ok(blocked(u,h+.72,v,.065))
      assert.equal(levelPixel(stack(u,v),h),'#b7dde4e3')
      const distance=i===6 && j===1?.45:.65
      const p=point(...local(x,z,q,depthAt(i,t)-d-distance,t),h)
      assert.equal(locationName(p),'洗手区',JSON.stringify(p))
      traverse(p,h)
      count++
    }
  }
  assert.equal(count,43)
})
test('each original upper stall passes a centre shot and stops both jamb shots',()=>{
  assert.equal(thresholds.length,104)
  for(const [i,g] of thresholds.entries()){
    const [f,x,z,q]=cubicles[i]
    const [a,b]=local(x,z,q,-.14,0)
    assert.ok(blocked(a,g.y+.58,b,.05))
    for(const t of [-.346,0,.346]){
      const [u,v]=local(g.x,g.z,g.q,-.009,t)
      assert.equal(blocked(u,g.y+.84,v,.065),t!==0,'frame '+i)
      assert.equal(levelPixel(stack(u,v),g.y),t?'#b7dde4e3':'#2a6071eb')
    }
    const key=Math.round((g.x+50)*4)+1200*Math.round((g.z+250)*4)
    assert.equal(levelPixel(changed.get(key),g.y),'#2a6071eb','map '+i)
    for(let n=-5;n<=5;n++){
      const [u,v]=local(g.x,g.z,g.q,n*.059,0)
      assert.ok(!blocked(u,g.y+.84,v,.065),'clear '+i)
      assert.ok(canStand(u,v,g.y+.018),'width '+i)
    }
    assert.ok(Math.abs(g.y-stories[f])<=.063)
  }
})
test('104 stall interiors link to a common area at both speeds in both directions',()=>{
  for(const [i,g] of thresholds.entries()){
    const at=(d,t=0)=>point(...local(g.x,g.z,g.q,-d,t),g.y)
    // The northwest corner returns in front of bay 94. Stay inside the
    // 40 cm channel past that corner, without removing any of the wall.
    const t=i===94?.088:0, line=[at(-.341,t),at(.525,t)]
    for(const sprint of [false,true]){
      walk(line,sprint)
      walk([...line].reverse(),sprint)
    }
    const p=(i===91||i===93)?at(-.22,.041):line[0]
    assert.equal(locationName(p),'卫生间','bay '+i)
    traverse(p,stories[cubicles[i][0]])
  }
})
test('the renderer actually stages long lights, gallery strips and washroom lighting',()=>{
  const placed=[]
  const stage=(...a)=>placed.push(a)
  installDetails(stage)
  placeLights(stage)
  fitWashrooms(stage)
  const by=kind=>placed.filter(([k])=>k===kind)
  const lit=by('linear')
  assert.equal(lit.length,153)
  const base=furnished.filter(a=>a[2]==='base')
  assert.equal(base.length,49)
  for(const [f,i] of base){
    const [, ,x,h,z,,width,depth,slab]=clouds.find(a=>a[0]===f&&a[1]===i)
    const lines=lit.filter(([,,u,y,v])=>Math.abs(u-x)<width/2&&Math.abs(v-z)<depth/2&&Math.abs(y-h-3.24)<.01)
    assert.ok(slab>3.24 && lines.length>=3,'room '+f+' '+i)
    for(const [,,u,,v,,,span] of lines){
      assert.ok(Math.abs(u-x)+span/2<width/2)
      assert.ok(blocked(u,h+3.12,v))
    }
  }
  assert.equal(by('gallery').length,505)
  assert.equal(by('gallery').length,by('plenum').length)
  assert.equal(by('spot').length+by('batten').length,1944)
  assert.equal(by('sconce').length,104)
  assert.equal(by('cove').length,by('bowl').length)
  for(const f of stories.keys()){
    assert.ok(galleries.some(a=>a[0]===f))
    assert.ok(fillLights.some(a=>a[0]===f&&a[6]))
  }
  for(const [fn,k,n] of [[ceilingParts,'gallery',2],[ceilingParts,'batten',1],[ceilingParts,'spot',1],[studyParts,'linear',1]]){
    let emissions=0
    const box=(...a)=>{if(a[7]===3)emissions++}
    const tube=(...a)=>{if(a[6]===3)emissions++}
    fn(k,0,{box,tube,detail:()=>{}})
    assert.equal(emissions,n,k)
  }
  assert.equal(locationName({x:78.023,y:10.143,z:-156.26}),'卫生间')
  assert.equal(locationName({x:80.32,y:10.143,z:-156.066}),'卫生间')
  assert.equal(locationName({x:.074,y:5.768,z:-218.56}),'洗手区')
  assert.equal(locationName({x:127.5,y:5.768,z:-87.75}),'普通教室')
  assert.equal(locationName({x:133.35,y:5.768,z:-80.865}),'教学走廊')
})
