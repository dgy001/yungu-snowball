import {readFileSync} from 'node:fs'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {occupied,desks} from '../map/teaching/fitOut.js'
import {caseRuns} from '../map/teaching/storagePlan.js'
import {clouds} from '../map/teaching/surveyFittings.js'
import {changes,infill} from '../map/teaching/roomUse.js'
import {stories} from '../map/teaching/washPlan.js'
import {classrooms} from '../src/classrooms.js'
import {learningAreas,titles} from '../map/teaching/learningAreas.js'
import {locationName} from '../map/grounds/location.js'
import {officeThresholds,sideThresholds} from '../map/teaching/thresholds.js'
import {fillLights} from '../map/teaching/ceilingPlan.js'
import {workParts} from '../map/teaching/workrooms.js'
import {workVolumes,footprints} from '../map/teaching/workPlan.js'
import {cases,storageSolids,sizes} from '../map/teaching/storage.js'
import {caseParts} from '../map/teaching/caseParts.js'
import {relocations} from '../map/teaching/doorClearance.js'
import {walk} from './walk.mjs'
import {clear,canStand,surface,blocked,physics} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack,changed} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'

const points=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url)))
const revised=points('workroom-aisles')
const byRoom=new Map(occupied.map(row=>[1000*row[0]+row[1],row]))
const at=(x,h,z)=>({x,z,y:surface(x,z,h+.224)})
const reverseWalk=r=>{
  for(const speed of [false,true]){
    walk(r,speed)
    walk(r.slice().reverse(),speed)
  }
}
test('two west washroom entrances stay open but the internal shortcut is sealed',()=>{
  const north=at(-3.08,5.8,-220.13),south=at(-3.04,5.8,-217.11)
  assert.equal(locationName(at(.074,5.8,-218.56)),'洗手区')
  for(const [p,b]of [[north,south],[south,north]]){
    assert.equal(locationName(p),'卫生间')
    assert.equal(clear(p,b),false)
    const path=trail(p,b)
    assert.equal(path.at(-1),b)
    assert.ok(path.some(point=>point.x> -1.7),'must exit past the public side of the vanity')
    reverseWalk([p,...path])
    for(const sprint of [false,true]){
      const actor={...p,hold:0,walk:0,vy:0}
      for(let i=0;i<52;i++)physics(actor,{x:0,z:Math.sign(b.z-p.z),sprint},1/60,()=>{})
      assert.ok((actor.z+218.5)*(p.z+218.5)>0)
      assert.ok(Math.abs(actor.y-p.y)<.07)
    }
  }
})
test('full height returns at the risers, including the map and projectile samples',()=>{
  const walls=[
    [-3.52,-2.73,5.8,-218.5],[65.5,65.742,5.8,-82.87],[65.5,65.742,18.7,-82.87],
    ...[10.1,14.4,18.7].map(h=>[127.56,128.34,h,-38.53]),
  ]
  for(const [left,right,h,z]of walls){
    for(let x=left;x<right;x+=.036){
      for(let y=.151;y<4.07;y+=.1)assert.ok(blocked(x,h+y,z,.065))
      assert.equal(levelPixel(stack(x,z),h),'#b7dde4e3')
    }
    const key=Math.round(((left+right)/2+50)*4)+1200*Math.round((z+250)*4)
    assert.equal(levelPixel(changed.get(key),h),'#b7dde4e3')
  }
})
test('actual occupied spaces use the intended desks, labels, lights and cabinets',()=>{
  assert.equal(byRoom.size,292)
  assert.equal(occupied.length,byRoom.size)
  assert.equal(changes.length,19)
  assert.equal(infill.length,59)
  for(const [f,i,name,[x,z,u,v],content] of [...changes,...infill]){
    const r=byRoom.get(f*1000+i)
    assert.ok(r)
    const items=r[4].filter(t=>t[0]!=='light')
    assert.deepEqual(items,content)
    assert.ok(items.length>=2)
    if(r[2]==='staff'){
      assert.ok(items.every(([k])=>!desks[k]&&!['lectern','slim','board','cart'].includes(k)))
      assert.ok(items.some(([k])=>['island','settee','conference'].includes(k)))
    }
    assert.ok(r[4].some(t=>t[0]==='light') ||
      fillLights.some(([j,a,b])=>j===f&&x<a&&a<u&&z<b&&b<v),f+'/'+i+' '+name)
  }
  for(const [f,i,k,x,z,u,v,q]of relocations){
    const items=byRoom.get(f*1000+i)[4]
    assert.ok(items.some(([t,a,b,r])=>t===k&&a===u&&b===v&&r===q))
    assert.ok(!items.some(([t,a,b])=>t===k&&a===x&&b===z))
  }
  const all=[...points('teaching-aisles'),...points('wing-aisles'),...revised]
  const names=new Map(learningAreas.map(([f,i,r])=>[1000*f+i,titles[r]]))
  for(const [f,i,label] of [...changes,...infill])names.set(f*1000+i,label)
  names.set(3055,'D421') // Number on the door of the fourth-floor classroom
  for(const [f,i,x,h,z]of all){
    const name=names.get(1000*f+i)??'普通教室'
    assert.equal(locationName(at(x,h,z)),name,f+'-'+i)
  }
  for(const {x,y,z}of classrooms)assert.equal(locationName(at(x,y,z-4.31)),'弹簧教室')
})
test('rendered full-scale fittings have collision geometry and contact with the floor',()=>{
  const stamps=[]
  const kit={detail:()=>{},box:(...a)=>stamps.push(a),tube:(...a)=>stamps.push(a),part:(_, ...a)=>stamps.push(a)}
  for(const k of Object.keys(footprints)){
    stamps.length=0
    workParts(k,1,kit)
    const boxes=[]
    workVolumes(k,(...t)=>boxes.push(t))
    assert.ok(boxes.length && stamps.length>=6,k)
    assert.ok(stamps.some(t=>t[2]-t[5]/2<.055),k)
    for(const t of stamps)assert.ok(t.slice(1,7).every(Number.isFinite),k)
  }
  const list=[]
  cases((...args)=>list.push(args))
  assert.equal(caseRuns.reduce((n,[k,,,,,,c])=>n+(k==='bank'?c:0),0),504)
  assert.equal(list.filter(a=>a[0]==='bank').length,555)
  assert.equal(list.filter(a=>a[0]==='letterDoor').reduce((n,[,s])=>n+(s?2:3),0),1684 + 63)
  assert.equal(list.filter(a=>a[0]==='cubby').length,390)
  assert.equal(list.filter(a=>a[0]==='sill').length,410)
  const runs=list.filter(a=>a[0]==='caseBack')
  const solids=storageSolids()
  assert.equal(runs.length,solids.length)
  for(const [i,[,,x,h,z,q,height,depth,width]]of runs.entries()){
    const box=solids[i], a=(box.min[0]+box.max[0])/2,b=(box.min[2]+box.max[2])/2
    assert.ok(blocked(a,h+height*.58,b,.065))
    assert.equal(levelPixel(stack(a,b),h),'#b7dde4e3')
  }
  for(const [f,i,k,y,items]of occupied.filter(a=>a[2]==='base')){
    assert.ok(items.filter(t=>t[0]==='pupil').length>=8)
    // The two extra-wide rooms span 12.5 m and 16.5 m. Check the actual
    // rear wall and every slot on it, including the far end of the long run.
    const [, ,cx,,cz,,w,d]=clouds.find(t=>t[0]===f&&t[1]===i)
    const stations=caseRuns.filter(([k,g,j])=>k==='cubby'&&g===f&&i===j)
    assert.equal(stations.length,1)
    const [,, ,x,z,q,count]=stations[0]
    // Recessed cupboards may back into the reveal outside the ceiling panel.
    // Their entire usable front must face into the room under that panel.
    const [pitch,depth]=sizes.cubby
    const front=x+Math.cos(q*Math.PI/2)*depth
    assert.ok(Math.abs(cx-front)<w/2 && Math.abs(cz-z)+pitch*count/2<d/2)
    assert.ok(Math.abs(cx-front)<Math.abs(cx-x))
    const columns=list.filter(([s,,u,h,v,r])=>s==='cubby'&&r===q&&Math.abs(y-h)<.07&&
      Math.abs(x-u)<.001&&Math.abs(z-v)<count*.214)
    assert.equal(columns.length,count)
    assert.ok(3*columns.length>=2*items.filter(t=>t[0]==='pupil').length,f+'-'+i)
  }
  for (const k of ['cubby','sill','bank','caseEdge','caseBack']){
    stamps.length=0
    caseParts(k,1,kit)
    assert.ok(stamps.length>=2,k)
  }
})
test('all new and repurposed bays have a two-way walk and sprint path to shared space',()=>{
  assert.equal(revised.length,78)
  assert.deepEqual(revised.map(a=>a.slice(0,2)),[...infill,...changes].map(a=>a.slice(0,2)))
  for(const [f,i,x,h,z]of revised){
    const p=at(x,h,z),y=stories[f]
    const goal=f?{x:66.75,z:-91,y}:{x:24,z:-188,y:.018}
    assert.ok(canStand(x,z,p.y,.34)&&!blocked(x,p.y+.84,z,.065))
    assert.ok(Math.abs(p.y-y)<.23)
    const path=trail(p,goal)
    assert.equal(path?.at(-1),goal,f+'/'+i)
    reverseWalk([p,...path])
  }
})
test('620 surveyed clear runs at openings and approaches remain usable at both speeds',()=>{
  const paths=points('teaching-passages')
  assert.equal(paths.length,620)
  for(const [x,h,z,q,length]of paths){
    const p=d=>at(q?x:x+d,h,q?z+d:z)
    const line=[p(-length),p(length)]
    for(let i=-6;i<=6;i++){
      const t=p(i*length/6)
      assert.ok(Math.abs(t.y-h)<.23 && canStand(t.x,t.z,t.y,.36))
      assert.ok(!blocked(t.x,t.y+.84,t.z,.065))
    }
    reverseWalk(line)
  }
  for(const [x,h,z,q]of [...officeThresholds,...sideThresholds]){
    const p=d=>at(q?x:x+d,h,q?z+d:z)
    const line=[p(-.651),p(.651)]
    assert.ok(clear(...line))
    for(let i=-6;i<=6;i++){
      const t=p(i*.1)
      assert.ok(!blocked(t.x,h+.84,t.z,.065))
    }
    assert.equal(levelPixel(stack(x,z),h),'#2a6071eb')
    reverseWalk(line)
  }
})
