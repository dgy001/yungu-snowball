import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {flights} from '../map/teaching/stairAccess.js'
import {galleries} from '../map/teaching/ceilingPlan.js'
import {aperture} from '../map/teaching/sublevel.js'
import {canStand,blocked,surface,physics} from '../src/motion.js'
import {stack} from '../src/terrain.js'
import {trail} from '../src/navigation.js'
import {stairSymbols,stairName,onUpperDeck} from '../map/teaching/stairPlan.js'
import {readingTrace} from '../map/teaching/readingStair.js'
import {clubTrace} from '../map/teaching/clubRoute.js'
import {walk} from './walk.mjs'

// Independent samples on the original horizontal faces, including both
// ends of the broad gym return. Do not pick replacement points at runtime.
const sites=[
  [8.5,-122,-.297],[59,-71.5,-.295],
  [34.75,-96.75,-.293],[38.25,-97,-.293],[60,-94.75,-.297],
  [71.75,-164,-.297],[132,-35.25,-.286],[132,-36.5,-.286],[132,-33,-.286],
]
test('the floor to basement seam has geometry, support and clearance for a throw',()=>{
  const raw=gunzipSync(readFileSync(new URL('../map/teaching/treads.bin',import.meta.url)))
  const count=raw.readUInt32LE(0)
  let start=4
  const triangles=[]
  for(let i=0;i<count;i++){
    const n=raw.readUInt32LE(start),o=[4,8,12].map(v=>raw.readFloatLE(start+v))
    assert.equal(raw[start+17],1)
    assert.equal(raw.readFloatLE(start+18),0)
    start+=22
    for(let j=0;j<n;j++){
      const triangle=[0,1,2].map(k=>o.map((coord,m)=>coord+raw.readInt16LE(start+18*j+6*k+2*m)*.001))
      triangles.push(triangle)
      assert.equal(raw[start+n*18+7*j+3],16)
    }
    start+=25*n
  }
  assert.equal(start,raw.length)
  assert.equal(triangles.length,19)
  for(const [x,z,h]of sites){
    assert.ok(triangles.some(t=>{
      if(t.some(p=>Math.abs(p[1]-h)>.001))return false
      const edge=t.map(([u,,v],i)=>{
        const [a,,b]=t[(i+1)%3]
        return (x-u)*(b-v)-(z-v)*(a-u)
      })
      return edge.every(n=>n>=-.000001)||edge.every(n=>n<=.000001)
    }),'missing visible tread '+[x,z])
    const y=surface(x,z,.25)
    assert.ok(Math.abs(y-h-.018)<.001,[x,z,y,h].join(','))
    assert.ok(canStand(x,z,y,.45))
    assert.ok(blocked(x,h,z,.025))
    assert.ok(!blocked(x,y+.84,z,.06))
  }
  assert.equal(aperture(60,-94.53),true)
  assert.equal(aperture(60,-94.27),false)
  assert.equal(aperture(38,-97),false)
  assert.ok(Math.abs(surface(38,-97,.24)+.122)<1e-7)
  assert.ok(Math.abs(surface(25.5,-96.75,-3.8)+4.607)<1e-7)
  assert.ok(stack(59,-71.5).includes(-5.75))
})

test('E return has no gallery backing across the last steps or the rail',()=>{
  const edge=128.514
  let count=0
  for(const [f,x,z,q,l,w] of galleries){
    const dx=(q?w:l)/2,dz=(q?l:w)/2
    if(f!==1||x+dx<126.4||x-dx>134.4||z+dz< -32.28||z-dz> -30.43)continue
    assert.ok(x+dx<edge,'ceiling projects into stair E')
    count++
  }
  assert.equal(count,1)
  for(const z of [-31.82,-31.35,-30.91]){
    const pts=[{x:133.34,z,y:8.02},{x:127.12,z,y:10.1}]
    for(const route of [pts,pts.toReversed()])for(const fast of [true,false])walk(route,fast)
  }
  // Mid-return rail cap y=9.965..10.115, z=-30.475 in the live mesh.
  assert.ok(blocked(130.5,10.04,-30.48,.035),'retain centre rail')
  assert.ok(!blocked(130.5,9.7,-30.33,.035),'keep the opening between rails')
})

test('the newly indexed stair cores connect the right floors in both directions',()=>{
  for(const [a,b,turn] of [
    [[132.18,0,-67.72],[127.59,5.8,-67.72],[133.48,3.625,-69.73]],
    [[132.38,0,-31.35],[127,5.8,-31.25],[127.27,1.45,-29.32]],
    [[70.82,10.1,-33.63],[68.67,14.4,-33.63],[68.67,12.33,-39.92]],
    [[12.03,14.4,-122.11],[15.33,18.7,-118.39],[5.8,16.697,-120.02]],
    [[127.59,18.7,-69.73],[127.59,23.75,-67.72],[133.48,21.148,-67.72]]
  ]){
    const ends=[a,b].map(([x,y,z])=>({x,y,z}))
    for(const [start,end] of [ends,ends.toReversed()]){
      const route=trail(start,end)
      assert.equal(route?.at(-1),end)
      assert.ok(route.some(p=>Math.hypot(p.x-turn[0],p.y-turn[1],p.z-turn[2])<.32))
      for(const fast of [false,true])walk([start,...route],fast)
    }
  }
})

test('intermediate destinations stay on the occupied side of each landing',()=>{
  const trace=(a,b)=>{
    const path=trail(a,b)
    assert.equal(path?.at(-1),b,'no guidance '+JSON.stringify([a,b]))
    for(const fast of [false,true])walk([a,...path],fast)
  }
  assert.equal(flights.length,50)
  let sampled=0
  for(const {points,from,to} of flights){
    const a=points[0],b=points.at(-1)
    const start={...a,y:surface(a.x,a.z,a.y+.24)}
    const player={...start,walk:0,vy:0,hold:0},step=6.35/60
    const stops=[]
    let dist=0
    for(const q of points.slice(1)){
      for(let j=0;j<300;j++){
        const {x,y,z}=player,dx=q.x-x,dz=q.z-z,d=Math.hypot(dx,dz)
        if(d<.035)break
        physics(player,{x:dx/Math.max(step,d),z:dz/Math.max(step,d)},1/60,()=>{})
        assert.ok(Math.abs(player.y-y)<.515)
        assert.ok(!blocked(player.x,player.y+.84,player.z,.03))
        dist+=Math.hypot(player.x-x,player.z-z)
        if(dist>.93&&Math.min(Math.abs(player.y-from),Math.abs(player.y-to))>.24){
          dist=0
          stops.push({x:player.x,y:player.y,z:player.z})
        }
      }
      assert.ok(Math.hypot(q.x-player.x,q.z-player.z)<.036)
    }
    assert.ok(Math.abs(player.y-to)<.249&&Math.hypot(b.x-player.x,b.z-player.z)<.09)
    const end={x:player.x,y:player.y,z:player.z}
    assert.ok(stops.length)
    for(let i=0;i<stops.length;i++){
      for(const next of [start,end,...(i?[stops[i-1]]:[])]){
        trace(stops[i],next)
        trace(next,stops[i])
      }
      sampled++
    }
  }
  assert.ok(sampled>=590)
})

test('the two upper terraces transfer at a connected floor without a phantom ground flight',()=>{
  const south={x:71.64,z:-33.63,y:23.75},north={x:127.59,z:-67.72,y:23.75}
  for(const p of [north,{x:66.75,z:-96,y:0},{x:70.58,z:-95.9,y:-4.25},{x:211.96,z:60.2,y:11.88}]){
    for(const [a,b] of [[p,south],[south,p]]){
      const route=trail(a,b)
      assert.equal(route?.at(-1),b,'stairs via another landing '+JSON.stringify([a,b]))
      assert.ok(route.some(t=>Math.abs(t.y-21.087)<.01 && t.x>68&&t.x<71))
      if(p===north){
        assert.ok(route.some(t=>t.y===18.7))
        assert.ok(route.every(t=>t.y>18.35))
      }else{
        assert.ok(route.some(t=>t.x>65&&t.x<75&&t.z> -41&&t.z< -31&&Math.abs(t.y-5.8)<.2))
      }
      assert.ok(route.every(t=>!t.air))
      for(const fast of [false,true])walk([a,...route],fast)
    }
  }
})

test('draw stair mouths on the levels where they open, including the roof and dorms',()=>{
  const ids=(...args)=>stairSymbols(...args).map(s=>s.id)
  assert.equal(ids(0,-1,false).filter(k=>k.startsWith('B')).length,10)
  assert.equal(ids(0,-1,true).length,10)
  assert.deepEqual(ids(5,-1,false),['court','south'])
  assert.deepEqual(ids(6,6,false),['T0','T1'])
  assert.equal(ids(0,-1,false).includes('south'),false)
  assert.ok(!ids(1,-1,false).includes('west'))
  assert.ok(ids(2,-1,false).includes('west'))
  for(const f of [1,2])assert.ok(ids(f,-1,false).includes('club'))
  for(const f of [1,3])assert.ok(ids(f,-1,false).includes('reading'))
  assert.ok(!ids(2,-1,false).includes('reading'))
  assert.equal(stairSymbols(2,-1,false,true).find(s=>s.id==='reading').entry,null)
  const south={x:71.64,z:-33.63,y:23.75}
  assert.ok(onUpperDeck(south))
  assert.ok(!onUpperDeck({...south,y:18.77}))
  assert.ok(!onUpperDeck({...south,flying:true}))
  assert.equal(stairName(south),'中庭西南梯')
  assert.equal(stairName({x:133.48,z:-69.73,y:3.643}),'中庭东北梯')
  assert.equal(stairName({x:11,z:-121.97,y:5.8}),undefined)
})

test('both sides of every surveyed stair centreline stay usable on foot and at speed',()=>{
  const other=[{id:'club',points:clubTrace},{id:'book',points:readingTrace.map(([x,z,y])=>({x,z,y}))}]
  let tested=0
  for(const {id,points}of [...flights,...other]){
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i]
      if(Math.abs(b.y-a.y)<.35)continue
      const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz)
      for(const offset of (id==='club'?[0,-.12,.12,-.22,.22]:[0,-.12,.12])){
        const lane=[a,b].map(p=>({x:p.x-dz*offset/length,z:p.z+dx*offset/length,y:p.y}))
        for(const [from,to] of [lane,lane.toReversed()]){
          const y=surface(from.x,from.z,from.y+.24)
          assert.ok(Math.abs(y-from.y)<.31 && canStand(from.x,from.z,y,.504),id+' entry '+[from.x,from.y,from.z])
          for(const fast of [true,false])walk([{...from,y},to],fast)
        }
      }
      tested++
    }
  }
  assert.ok(tested>=115)
})

test('wall returns stop a throw beside the original treads and leave the adjacent stair open',()=>{
  for(const [x,z,y,wallX,wallZ] of [
    [24.76,-111.51,8.469,25.21,-111.51],
    [162.55,37.55,6.844,162.877,37.55],
    [211,61.98,5.668,211,61.496],
  ]){
    const h=surface(x,z,y+.19)
    assert.ok(Math.abs(h-y-.018)<.176)
    assert.ok(canStand(x,z,h,.4)&&!blocked(x,h+.84,z,.045))
    assert.ok(blocked(wallX,h+.84,wallZ,.04),'missing side protection '+[wallX,wallZ])
  }
})
