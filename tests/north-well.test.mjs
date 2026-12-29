import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshBasicMaterial,DoubleSide,Raycaster,Vector3} from 'three'
import {northGeometry} from '../map/teaching/northMesh.js'
import {blocked,surface,canStand,clear} from '../src/motion.js'
import {stack} from '../src/terrain.js'
import {trail} from '../src/navigation.js'
import {stairSymbols,stairName} from '../map/teaching/stairPlan.js'
import {walk} from './walk.mjs'

// From the exterior, through the two intact door frames. Coordinates are
// surveyed independently of the navigation nodes and generated mesh.
const path=[
  [83.49,-166.92,-.122],[83.49,-164.59,0],[83.49,-160.42,-1.433],
  [82.14,-160.42,-1.433],[82.14,-164.53,-2.867],[83.55,-164.53,-2.867],
  [83.55,-160.46,-4.25],[80.27,-160.32,-4.25]
].map(([x,z,y])=>({x,y,z}))
test('the north door reaches B1 via both returns without detouring to the courtyard',()=>{
  for(const route of [path,path.toReversed()]){
    const a=route[0],b=route.at(-1),guide=trail(a,b)
    assert.equal(guide?.at(-1),b)
    assert.ok(guide.every(p=>p.x>79.9&&p.x<84.6&&!p.air))
    for(const p of route.slice(2,-2)){
      assert.ok(guide.some(q=>Math.hypot(q.x-p.x,q.z-p.z,q.y-p.y)<.26))
      assert.equal(stairName(p),'教学楼地库侧梯')
    }
    for(const sprint of [true,false]){
      walk(route,sprint)
      walk([a,...guide],sprint)
    }
  }
  for(const lower of [false,true]){
    const marks=stairSymbols(0,-1,lower).filter(m=>m.id==='B9')
    assert.equal(marks.length,1)
    assert.ok(Math.abs(marks[0].entry.y-(lower?-4.25:0))<.01)
  }
})
test('the two new runs support feet and snowballs on the same visible stones',()=>{
  const mesh=new Mesh(northGeometry(),new MeshBasicMaterial({side:DoubleSide}))
  let checked=0
  for(const [x,start,dir,h]of [[82.14,-163.644,1,-2.866667],[83.55,-161.261,-1,-1.433333]]){
    for(let i=0;i<9;i++)for(const side of [-.36,0,.36])for(const edge of [.024,.14,.256]){
      const z=start+dir*(.28*i+edge),y=h+(i+1)*4.3/30
      const at=x+side,foot=surface(at,z,y+.24)
      const ray=new Raycaster(new Vector3(at,y+.885,z),new Vector3(0,-1,0),0,1.1)
      const hit=ray.intersectObject(mesh)[0]
      assert.ok(hit&&hit.face.normal.y>.999&&Math.abs(hit.point.y-y)<.002)
      assert.ok(Math.abs(foot-y-.018)<.002)
      assert.ok(canStand(at,z,foot,.39)&&!blocked(at,foot+.84,z,.052))
      assert.ok(blocked(at,y,z,.05))
      assert.equal(stairName({x:at,y:foot,z}),'教学楼地库侧梯')
      checked++
    }
  }
  assert.equal(checked,162)
})
test('north well preserves the basement under the landing, walls and the original lower stairs',()=>{
  for(const [x,z]of [[83.53,-160.5],[82.14,-160.56],[83.08,-159.68]]){
    assert.ok(Math.abs(surface(x,z,-3.88)+4.232)<.01)
    assert.ok(Math.abs(surface(x,z,-1.2)+1.415)<.01)
    assert.ok(blocked(x,-1.5,z,.02))
    assert.ok(!blocked(x,-3.4,z,.045))
  }
  for(const x of [83.25,83.55,83.85]){
    assert.ok(clear({x,y:0,z:-166.47},{x,y:0,z:-164.46}))
    assert.ok(!blocked(x,.84,-163.81,.05))
  }
  assert.ok(blocked(82.14,.84,-163.55,.035))
  assert.ok(blocked(81.34,-1.74,-162,.04))
  assert.ok(!blocked(82.13,-2.15,-163.68,.05))
  for(let i=0;i<9;i++){
    const z=-161.26-.28*i,y=-4.3+(i+1)*4.3/30
    assert.ok(Math.abs(surface(83.55,z,y+.21)-y-.018)<.01)
    assert.ok(!blocked(83.55,y+.84,z,.045))
  }
  for(let x=81.35;x<84.31;x+=.068)for(let z=-164.45;z<-159.05;z+=.069){
    const col=stack(x,z)
    for(let j=1;j<col.length;j++)assert.ok(col[j]>=col[j-1],JSON.stringify({x,z,col}))
  }
})
