import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3,Frustum,PerspectiveCamera,Matrix4} from 'three'
import {wellView} from '../map/teaching/wellView.js'
import {shortFlights,shortSymbols} from '../map/teaching/stepMarks.js'
import {lowRuns,stairPlaces} from '../map/teaching/lowSteps.js'
import {treadCoordinates} from '../map/teaching/treadFinish.js'
import {surface,canStand,blocked} from '../src/motion.js'
import {arrival} from '../map/grounds/arrival.js'
import {spot,parseSpot} from '../src/inspect.js'
import {trail} from '../src/navigation.js'
import {walk} from './walk.mjs'
import {locationName} from '../map/grounds/location.js'

test('open stairwells retain the real lower mesh when seen from above the previous cutoff',()=>{
  const view=wellView(),camera=new PerspectiveCamera(60,1.6,.035,430)
  const box=(x,y,z)=>new Box3(new Vector3(x-.25,y-.1,z-.25),new Vector3(x+.25,y+.1,z+.25))
  for(const [x,z,dx,dz,top] of [
    [37.82,-96.82,4,0,6.23],[35.4,-96.86,-4,0,7.41],[58.42,-71.62,4,0,6.9],
    [9.14,-122.13,-3,0,5.37],[72.41,-164,-3,0,5.37],[-6.52,-158.86,0,-3,5.31],
    [133.27,-29.26,-3,0,3.406],[131.46,-69.74,-2,0,4.3],[60.12,-94.19,1,-2,4.7]
  ]){
    const target=box(x+dx,-1.7,z+dz)
    for(const height of [3.39,3.401,top,24]){
      camera.position.set(x,height,z)
      camera.lookAt(x+dx,-1.7,z+dz)
      camera.updateMatrixWorld()
      const f=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
      view.update(camera.position,f)
      assert.ok(f.intersectsBox(target)&&view.visible(target),[x,z,height].join())
      assert.equal(view.visible(box(180,-4,48)),height<3.4)
    }
    view.update({x,y:5.3,z},{intersectsBox:()=>false})
    assert.equal(view.visible(target),false)
    assert.equal(view.visible(box(x,0,z)),true)
  }
})
test('only the top of a stone step gets its measured, oriented nosing',()=>{
  const f=new Uint8Array(36)
  f[0]=f[12]=16
  const p=new Float32Array([
     7.9,-.297,-122.95,7.9,-.297,-121.01,8.18,-.297,-121.01,
     7.9,-.297,-122.95,7.9,-.445,-122.95,7.9,-.297,-121.01,
     7.9,-.297,-122.95,7.9,-.297,-121.01,8.18,-.297,-121.01
  ])
  const uv=treadCoordinates(p,f)
  assert.ok(uv&&uv[0]<.005&&uv[4]>.27)
  assert.ok(uv[1]<-.27&&uv[1]>-.29)
  assert.ok(uv.slice(6).every(x=>x===0))
})
test('the four stand aisles rise by 155 mm on each of 18 treads and the track stays level',()=>{
  for(const z of [-19.45,-6.45,6.45,19.45]){
    assert.equal(surface(40.5,z,.24),.044)
    for(const offset of [0,-.29,.29])for(let j=0;j<18;j++){
      const x=42+.34*j+.15,h=(j+1)*.155
      assert.ok(Math.abs(surface(x,z+offset,h+.195)-h-.018)<.002,[j,z,offset].join())
      assert.ok(blocked(x,h,z+offset,.015)&&!blocked(x,h+.84,z+offset,.05))
    }
  }
})
test('37 short flights have walkable ends, guidance and physical clearance across the centre and sides',()=>{
  assert.equal(shortFlights.length,37)
  assert.equal(new Set(shortFlights.map(s=>s.id)).size,37)
  for(const {id,points:[a,b]}of shortFlights){
    for(const p of [a,b]){
      const q=arrival(p)
      assert.ok(q&&Math.hypot(q.x-p.x,q.z-p.z)<.01&&canStand(p.x,p.z,p.y,.39),id)
      assert.ok(Math.abs(surface(p.x,p.z,p.y+.192)-p.y)<.088,id)
      assert.ok(!blocked(p.x,p.y+.84,p.z,.052),id)
      assert.ok(parseSpot(spot(p,0,0)),id)
    }
    const yaw=Math.atan2(b.z-a.z,b.x-a.x)
    for(const side of [0,.16,-.16,.27,-.27,.31,-.31]){
      const pts=[a,b].map(p=>({...p,x:p.x-Math.sin(yaw)*side,z:p.z+Math.cos(yaw)*side}))
      for(const [from,to]of [pts,pts.toReversed()]){
        for(const fast of [false,true])walk([from,to],fast)
        if(side===0){
          const route=trail(from,to)
          assert.equal(route?.at(-1),to,id)
          for(const fast of [false,true])walk([from,...route],fast)
        }
      }
    }
  }
})
test('new symbols stay on their own levels, and the booth and stand can be reached from the ground',()=>{
  const ids=(...args)=>shortSymbols(...args).map(s=>s.id)
  assert.equal(ids(0,-1,false,false).length,30)
  assert.equal(ids(0,-1,true,false).length,5)
  assert.deepEqual(ids(1,-1,false,false),[])
  assert.deepEqual(ids(0,0,false,false),[])
  assert.ok(ids(0,-1,false,true).includes('stage1'))
  assert.ok(!ids(0,-1,false,true).includes('gym2'))
  assert.ok(!ids(0,-1,true,false).includes('booth0'))
  for(const d of stairPlaces){
    assert.equal(locationName(d),d.name)
    for(const p of [{x:66.75,y:.018,z:-96},{x:64.3,y:.018,z:-103},...lowRuns.map(r=>r.points.at(-1))]){
      for(const [a,b] of [[p,d],[d,p]]){
        const route=trail(a,b)
        assert.equal(route?.at(-1),b)
        assert.ok(route.every(v=>!v.air))
        for(const fast of [false,true])walk([a,...route],fast)
      }
    }
  }
})

test('an oblique run from the orchestra reaches the stage before cutting across its open side',()=>{
  for(const [x,z] of [[37.5,-108],[36.5,-114.04],[35.1,-110],[38.44,-115.7]]){
    const p={x,z,y:surface(x,z,-4.07)}
    for(const v of [-110.25,-106.75,-115.75]){
      const q={x:30.5,z:v,y:-3.732}
      for(const [a,b] of [[p,q],[q,p]]){
        const path=trail(a,b)
        assert.equal(path?.at(-1),b)
        for(const fast of [true,false])walk([a,...path],fast)
      }
    }
  }
  // The front lip has a real vertical step beside both side flights.
  for(const z of [-105.48,-115.2]){
    assert.ok(surface(33.91,z,-3.42)>-3.78)
    assert.ok(surface(34.12,z,-3.42)<-4.2)
  }
})
