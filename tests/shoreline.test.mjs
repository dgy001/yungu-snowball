import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {alignEntry,entryPoint} from '../map/grounds/bridgeEntry.js'
import {bridgeSection,edges,centreline} from '../map/grounds/promenade.js'
import {landing,features,gardens,stairRoute,trees,streetLamps,approach,move,mix,drive} from '../map/grounds/southPlan.js'
import {perimeter} from '../src/core.js'
import {inside,southColumn} from '../map/grounds/southContact.js'
import {locationName} from '../map/grounds/location.js'
import {channel} from '../map/grounds/banks.js'
import {surface,blocked,clear,canStand} from '../src/motion.js'
import {walk} from './walk.mjs'

const floor=([x,z],above=.24)=>({x,z,y:surface(x,z,above)})
const both=points=>{
  for(const sprint of [false,true]){
    walk(points,sprint)
    walk([...points].reverse(),sprint)
  }
}

// Read the real unindexed site chunk, including its two short rail panels.
// A physical walk can pass through a mesh that is absent from the old grid.
test('the two campus-end guard runs flank the new entry instead of crossing the deck',()=>{
  const file=readFileSync(new URL('../map/grounds/site.glb',import.meta.url))
  const end=20+file.readUInt32LE(12),g=JSON.parse(file.toString('utf8',20,end))
  const a=g.meshes[g.nodes.find(m=>m.name==='Campus200').mesh].primitives[0].attributes
  function read(index,Type){
    const item=g.accessors[index],view=g.bufferViews[item.bufferView]
    const start=file.byteOffset+end+8+(item.byteOffset??0)+(view.byteOffset??0)
    return new Type(file.buffer,start,item.count*3)
  }
  const p=read(a.POSITION,Float32Array),c=read(a.COLOR_0,Uint8Array)
  const geometry={attributes:{position:{array:p,count:p.length/3},color:{array:c}},computeBoundingBox(){},computeBoundingSphere(){}}
  function intrusions(){
    let count=0
    for(let i=0;i<p.length;i+=3){
      const hit=bridgeSection(p[i],p[i+2])
      if(hit?.inset>.26&&p[i+1]>hit.top+.057)count++
    }
    return count
  }
  assert.ok(intrusions()>60)
  alignEntry({traverse:f=>f({name:'Campus200',isMesh:true,geometry})})
  assert.equal(intrusions(),0)
  for(const t of [.15,.49,.8])for(const side of [0,1]){
    const [x,z]=entryPoint(t,side)
    assert.ok(blocked(x,.91,z))
    assert.ok(!canStand(x,z,.018))
  }
  for(const s of [.25,.5,.75]){
    const path=[1.16,.92,.68,.43,.2,0].map(t=>floor(entryPoint(t,s)))
    for(let i=1;i<=6;i++){
      const [x,y,z]=edges[0][i],[u,,v]=edges[1][i]
      path.push(floor(mix([x,z],[u,v],s),y+.23))
    }
    assert.ok(clear(path[0],path.at(-1)))
    both(path)
  }
})

test('no holes or obstructions between either skew corner and the walk to the kindergarten',()=>{
  assert.equal(landing.length,19)
  for(const [i,e]of edges.entries())assert.deepEqual(landing[0][i],[e.at(-1)[0],e.at(-1)[2]])
  for(const t of [.19,.5,.81]){
    const line=landing.map(([a,b])=>floor(mix(a,b,t)))
    for(const p of line)assert.ok(p.y>=-.01&&p.y<=.04&&canStand(p.x,p.z,p.y))
    const first=centreline.at(-3)
    both([floor([first[0],first[2]]),...line,...approach.slice(1,-1).map(p=>floor(p))])
  }
})

test('footways skirt both fields, posts and trunks clear the traffic lanes and open water',()=>{
  const fields=features.filter(f=>['turf','play'].includes(f.tone))
  const roads=features.filter(f=>['wood','path','asphalt'].includes(f.tone))
  const [left,right,low,high]=perimeter
  for(const {points} of roads)for(let i=0;i<points.length;i++){
    for(let k=0;k<20;k++){
      const q=mix(points[i],points[(i+1)%points.length],k/20)
      for(const field of fields)assert.ok(!inside(field.points,...q),q.join(','))
    }
  }
  for(const [x,z] of [...trees,...streetLamps.map(l=>l.p)]){
    assert.equal(channel(x,z),undefined)
    for(const patch of [...roads,...fields]){
      for(let i=0;i<8;i++)assert.ok(!inside(patch.points,...move([x,z],i*Math.PI/4,.19)),[patch.tone,x,z].join(','))
    }
    const column=southColumn(x,z)
    assert.ok(column[0]<.76&&column[1]>.76)
    if(x>=left&&x<=right&&z>=low&&z<=high)assert.ok(blocked(x,.76,z))
  }
  for(const [x,z,r] of gardens){
    assert.ok(!blocked(x+r*.78,4.05,z),'open garden')
    assert.equal(locationName(floor([x+.7*r,z])),'四季庭院')
  }
  for(const p of drive.slice(4,-2))assert.equal(locationName(floor(p)),'荆大路')
  assert.equal(locationName(floor([166,-462])),'南侧道路')
  assert.equal(locationName(floor([10,-368])),'幼儿园接送区')
  assert.equal(locationName(floor([-11,-258])),'滨河绿地')
  both(stairRoute)
})
