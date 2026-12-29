import {PerspectiveCamera,Vector3} from 'three'
import {rise,flight,campusView,cut,advanceCamera} from '../src/festivalRig.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {Game,step,blocked,clear,moveAxis,trail} from '../src/game.js'
import {centre,shoulder,elevation,overlook,duration,gathering,inReveal,advanceReveal,onPitch,insideFir,throughFir,trunkRadius,treetop} from '../src/festival.js'
import {Round} from '../src/round.js'
import {Match} from '../src/network.js'
import {packFrame,unpackFrame} from '../src/wire.js'

const player=(x,z)=>({x,z,y:.044,vy:0})
const local=()=>new Game({seed:1225,zone:0,cinematics:true})

test('the fifth player must be on the track or turf, including the two bends',()=>{
  assert.ok(onPitch(player(centre,71.65)))
  assert.ok(onPitch(player(centre,-71.65)))
  assert.ok(onPitch(player(38.9,0)))
  assert.ok(!onPitch(player(39,0)))
  assert.ok(!onPitch(player(centre,-71.8)))
  assert.ok(!onPitch(player(32,68)))
  const g=local()
  g.p.length=5
  assert.ok(gathering(g))
  for (const state of [{out:1},{absent:true},{flying:true},{swimming:true},{y:2},{vy:3},{x:-30}]){
    const p={...g.p[4]}
    Object.assign(g.p[4],state)
    assert.ok(!gathering(g),JSON.stringify(state))
    g.p[4]=p
  }
  g.p.pop()
  assert.ok(!gathering(g))
})

test('only one showing per round, no movement, combat or timer loss, skip converges',()=>{
  const g=local(),skip=local()
  for(const game of [g,skip]){
    game.tick()
    assert.ok(inReveal(game))
    Object.assign(game.me,player(centre,0))
  }
  const frozen=g.p.map(a=>[a.x,a.y,a.z,a.guard,a.cool])
  const t=g.t
  const n=Math.round(duration/step)
  for(let i=0;i<n-1;i++)g.tick({x:1,dash:true,jump:true,toss:g.p[1]})
  assert.equal(g.t,t)
  assert.deepEqual(g.p.map(a=>[a.x,a.y,a.z,a.guard,a.cool]),frozen)
  assert.equal(g.balls.length,0)
  assert.ok(inReveal(g))
  g.tick()
  advanceReveal(skip,duration)
  assert.equal(g.firTime,duration)
  assert.equal(g.t,t)
  assert.deepEqual(g.p,skip.p)
  assert.ok(!insideFir(g.me.x,g.me.y,g.me.z,.29))
  assert.ok(g.p.every(a=>a.fir))
  g.tick()
  assert.ok(g.t>t && !inReveal(g))
  assert.ok(gathering(g))
  assert.equal(local().firTime,-1)
})

test('trunk collision, sight and a navigable detour are scoped to the active round',()=>{
  const offset=trunkRadius(0)+2
  const a=player(centre-offset,0),b=player(centre+offset,0)
  assert.ok(clear(a,b))
  assert.ok(!blocked(centre,1,0,.05))
  a.fir=true
  assert.ok(!clear(a,b))
  assert.ok(blocked(centre,1,0,.05,true))
  assert.ok(blocked(centre,46,0,.05,true))
  assert.ok(blocked(centre,412,0,.05,true))
  assert.ok(!blocked(centre,treetop+1,0,.05,true))
  const path=trail(a,b)
  assert.ok(path?.length>1)
  let prev=a
  for(const p of path){
    assert.ok(!throughFir(prev,p,.29))
    prev=p
  }
  assert.equal(prev,b)
  for(let i=0;i<85;i++)moveAxis(a,a.x+.1,0)
  const edge=centre-trunkRadius(.044)-.29
  assert.ok(a.x<=edge && a.x>edge-.101)
  const g=local()
  g.tick()
  advanceReveal(g,duration)
  g.enter(g.me,false)
  assert.ok(g.me.fir && !insideFir(g.me.x,g.me.y,g.me.z,.29))
})

test('a real room needs five people, syncs the camera through the wire and supports late arrival',()=>{
  const members=Array.from({length:5},(_,id)=>({id,name:'player'+id}))
  let frame
  const room=new Round(0,members.slice(0,4),msg=>frame=packFrame(msg),50,0)
  const client=new Match(room.start(2))
  room.advance(.25)
  assert.equal(frame.state.firTime,-1)
  room.sync(members)
  room.advance(.25)
  client.apply(unpackFrame(frame,client.game.bells).state,[],()=>{})
  assert.ok(inReveal(client.game))
  assert.ok(client.game.online)
  const t=frame.state.time
  for(let i=0;i<35;i++)room.advance(.25)
  const late=new Match(room.start(4))
  assert.equal(late.game.firTime,frame.state.firTime)
  assert.equal(frame.state.time,t)
  while(room.sim.game.firTime<duration && room.sim.frame<(duration+1)*60)room.advance(.25)
  room.advance(.25)
  client.apply(unpackFrame(frame,client.game.bells).state,[],()=>{})
  assert.ok(client.game.p.every(a=>a.fir))
  assert.equal(client.game.firTime,duration)
  assert.ok(frame.state.time>t)
})

test('other start areas and a solo visitor never start a phantom scene',()=>{
  const g=new Game({seed:52,zone:16,cinematics:true})
  g.tick()
  assert.equal(g.firTime,-1)
  const walk=local()
  walk.p=[walk.me]
  walk.tick()
  assert.equal(walk.firTime,-1)
})

import {paths,ascent,cabins,woodFloor,woodHit,shelterHit,trunkX} from '../src/festivalPaths.js'
import {physics,ground} from '../src/motion.js'
const walk=(a,m)=>physics(a,m,step,()=>{})
function follow(a,points,sprint=true){
  for(const p of points){
    const x=p.x+centre
    let left=140
    while(Math.hypot(x-a.x,p.z-a.z)>.14 && left--){
      const l=Math.hypot(x-a.x,p.z-a.z)
      walk(a,{x:(x-a.x)/l,z:(p.z-a.z)/l,sprint})
    }
    assert.ok(left>=0,'blocked approaching '+[x,p.y,p.z])
    assert.ok(Math.abs(p.y-a.y)<.48,'vertical seam at '+[p.y,a.y])
    assert.ok(Math.abs(ground(a)-a.y)<.09,"off ground "+[a.x,a.y,a.z,ground(a),a.vy,p.y])
  }
}

test('a player can walk from the goal to the uppermost porch and back without jumping or flying',()=>{
  for(const sprint of [true,false]){
    const g=local()
    g.tick()
    advanceReveal(g,duration)
    const a=g.me
    assert.equal(centre,trunkX)
    assert.ok(a.z>34)
    const route=[...paths[0].route,...ascent,...paths.at(-1).route]
    follow(a,route,sprint)
    assert.ok(a.y>81&&!a.flying)
    follow(a,route.reverse(),sprint)
    assert.ok(a.y<.16)
  }
})

test('the original match remains flat and the two approaches and seven living limbs are continuous',()=>{
  const g=local()
  const q=paths[0].route[12]
  assert.ok(ground(player(q.x+centre,q.z))<.09)
  assert.equal(paths.filter(p=>p.kind==='limb').length,7)
  for(const {route} of paths){
    const p=route[0],a={...g.me,x:p.x+centre,y:p.y,z:p.z,fir:true}
    follow(a,route)
    follow(a,[...route].reverse(),false)
  }
})

test('land from above, walk inside each porch, stop at its rear wall and shoot into the timber',()=>{
  const g=local()
  assert.equal(cabins.length,5)
  for(const h of cabins){
    const u=Math.sin(h.a),v=Math.cos(h.a)
    const x=centre+h.x,z=h.z,y=h.y
    assert.ok(woodHit(x,y-.25,z)&&!woodHit(x,y+.9,z))
    assert.ok(shelterHit(x+2.54*u,y+1,z+2.54*v))
    assert.equal(woodFloor(x,z,y+.25),y)
    assert.ok(woodFloor(x,z,y+7)>y+5)
    assert.equal(blocked(x,y-.07,z,.04,true),true)
    const a={...g.me,x:x-4.18*u,y:y+8.9,z:z-4.18*v,vy:-9,flying:true,fir:true}
    for(let i=0;i<115;i++)walk(a,{})
    assert.ok(!a.flying&&Math.abs(a.y-y)<.01)
    for(let i=0;i<99;i++)walk(a,{x:u,z:v})
    assert.ok(Math.abs(a.y-y)<.01)
    const d=(a.x-x)*u+(a.z-z)*v
    assert.ok(d>1.94&&d<2.41,'wall failed at '+[h.y,d])
    for(let i=0;i<49;i++)walk(a,{x:-u,z:-v})
    assert.ok(Math.hypot(a.x-x,a.z-z)>2.73)
  }
})

test('no crossbar above the return point, lift into the branches and glide back to grass',()=>{
  const g=local()
  g.tick()
  advanceReveal(g,duration)
  const a=g.me
  for(let i=0;i<247;i++)walk(a,{lift:true,jump:!i})
  assert.ok(a.y>81&&a.flying)
  for(let i=0;i<690;i++)walk(a,{})
  assert.ok(a.y<.1&&!a.flying)
  for(let i=0;i<178;i++)walk(a,{z:-1})
  assert.ok(a.y>5.9&&a.y<6.5)
})

const screenings = [21/9,16/9,1,9/20]
function projection(aspect,t) {
  const k=Math.max(0,Math.min(1,(aspect-.54)/1.05)),n=1-k*k*(3-2*k)
  const {x,y,z,dx,dy,dz,near,fov,roll}=flight(t,n)
  const cam=new PerspectiveCamera(fov,aspect,near,2870)
  cam.position.set(centre+x,y,z)
  cam.lookAt(centre+x+dx,y+dy,z+dz)
  cam.rotateZ(roll)
  cam.updateMatrixWorld()
  return (h,z=0)=>new Vector3(centre,h,z).project(cam)
}

test('camera motion stays continuous within each shot and growth never reverses',()=>{
  const cuts=[...Object.values(cut),duration]
  for(const narrow of [0,.5,1]){
    for(let k=0;k<cuts.length-1;k++){
      const start=cuts[k],end=cuts[k+1]
      let previous=flight(start,narrow),trunk=rise(start)
      for(let i=1;start+i/120<end;i++){
        const t=start+i/120,v=flight(t,narrow)
        assert.ok(Object.values(v).every(Number.isFinite))
        assert.ok(v.y>v.near && v.fov>=45 && v.fov<96)
        assert.ok(Math.hypot(v.x-previous.x,v.z-previous.z,v.y-previous.y)<1.31)
        assert.ok(Math.abs(v.roll-previous.roll)<.01)
        assert.ok(Math.abs(v.fov-previous.fov)<.14)
        const a=new Vector3(v.dx,v.dy,v.dz),b=new Vector3(previous.dx,previous.dy,previous.dz)
        assert.ok(a.angleTo(b)<.011)
        assert.ok(rise(t)>=trunk && rise(t)-trunk<.42)
        previous=v
        trunk=rise(t)
      }
      assert.ok(rise(end)>=trunk && rise(end)-trunk<.42)
    }
    assert.equal(rise(duration),0)
  }
})

test('camera prediction cannot expose another cut or the settled surface ahead of the server',()=>{
  for(const edge of [cut.fall,cut.vault,cut.sky,overlook,duration]){
    for(const dt of [.003,1/60,.185,1.5]){
      const t=edge-.016
      const p=advanceCamera(t,t-.001,dt)
      assert.ok(p>=t && p<edge)
      if(edge===duration)continue
      const next=advanceCamera(edge,p,dt)
      assert.ok(next>=edge && next<=edge+.049)
    }
  }
  assert.equal(advanceCamera(8.7,7.9,1/60),8.7)
})

test('turf heave pitches up, reverse follows the rising tip and the runners recede',()=>{
  for(const aspect of screenings){
    assert.ok(flight(cut.seam).dy<-.8 && flight(cut.fall-.01).dy>.7)
    const span=t=>{
      const project=projection(aspect,t)
      const v=project(.044,-16).sub(project(.044,16))
      return Math.hypot(v.x*aspect,v.y) // Distances in screen heights, independent of roll.
    }
    assert.ok(span(cut.fall)>2*span(cut.vault-.01))
    for(let t=cut.fall;t<cut.vault;t+=1/120){
      const camera=flight(t)
      assert.ok(camera.dy<0 && Math.abs(camera.y-2-(447+rise(t)))<1e-7)
      const foot=projection(aspect,t)(.044)
      assert.ok(Math.abs(foot.x)<.27 && Math.abs(foot.y)<.21 && Math.abs(foot.z)<1)
    }
    assert.ok(flight(cut.vault).dy>0)
  }
})

test('the upper crown clears the cloud deck without stretching the walkable timber',()=>{
  for(const y of [0,34,82,shoulder]){
    assert.equal(elevation(y),y)
    assert.equal(trunkRadius(y),10.56-.023*y)
  }
  assert.ok(treetop>960)
  assert.ok(Math.abs(trunkRadius(elevation(300))-(10.56-.023*300))<1e-9)
  assert.ok(insideFir(centre,950,0))
  assert.ok(!insideFir(centre,treetop+1,0))
})

test('as the cloud bank passes, the star and both tips of its vertical rays stay on screen',()=>{
  assert.ok(overlook>23.75 && duration-overlook>=5)
  assert.equal(rise(overlook),0)
  for(const aspect of screenings){
    for(let t=22.91;t<overlook;t+=1/120){
      const project=projection(aspect,t)
      for(const offset of [-24,24]){
        const p=project(elevation(452.7)+offset)
        assert.ok(Math.abs(p.x)<.55 && p.y>.2 && p.y<.91 && Math.abs(p.z)<1)
      }
    }
  }
})

test('the last shot clears the boughs, banks over the field and keeps both broken bends in frame',()=>{
  for(const aspect of screenings){
    for(let t=overlook;t<duration;t+=1/120){
      const project=projection(aspect,t)
      for(const z of [-71,0,71]){
        const p=project(.044,z)
        assert.ok(Math.abs(p.x)<.77 && Math.abs(p.y)<.82 && Math.abs(p.z)<1)
      }
    }
  }
  const first=campusView(overlook),end=campusView(duration)
  assert.ok(first.y>end.y && end.y>103 && end.roll-first.roll>.61)
  assert.ok(first.x+28<end.x && first.z<end.z)
})
import {subsidence,survey,nx,nz,step as pitchStep,X,Z} from '../src/festivalFaults.js'

test('faults sever the painted straight and bends, stop at the outer kerb and spare both ramps',()=>{
  const {displace,damage}=survey()
  let east=0,west=0,north=0,south=0
  for(let i=0;i<nx*nz;i++){
    const x=i%nx*pitchStep-X,z=Math.floor(i/nx)*pitchStep-Z
    const d=Math.hypot(x,Math.max(0,Math.abs(z)-36.5)*.95)
    if(d>=33.41){
      assert.equal(displace[i],0)
      assert.equal(damage[i],0)
      continue
    }
    assert.ok(displace[i]>=-.198 && displace[i]<=1.89)
    if(Math.abs(x)<2.9 && Math.abs(Math.abs(z)-32)<5)assert.equal(displace[i],0)
    if(damage[i]<.6 || d<24)continue
    if(z< -55)north++
    if(z>55)south++
    if(x>24)east++
    if(x< -24)west++
  }
  for(const region of [east,west,north,south])assert.ok(region>85)
})

test('walking, sprinting and reversing cross the damaged track without entering the cellar',()=>{
  const g=local()
  g.tick()
  advanceReveal(g,duration)
  for(const p of g.p)assert.ok(Math.abs(p.y-ground(p))<.026)
  for(const [x,z,u,v] of [[-27,-62,-27,62],[28,-62,28,62],[-30,21,30,21],[-30,42,30,42]]){
    for(const sprint of [true,false])for(const dir of [1,-1]){
      const dx=dir*Math.sign(u-x),dz=dir*Math.sign(v-z)
      const a={...g.me,...player(centre+(dir===1?x:u),dir===1?z:v)}
      a.y=ground(a)
      const dist=Math.hypot(x-u,z-v)
      let hi=0,lo=0,progress=0
      for(let j=0;j<dist*11 && progress<dist-.1;j++){
        walk(a,{x:dx,z:dz,sprint})
        progress=(a.x-centre-(dir===1?x:u))*dx+(a.z-(dir===1?z:v))*dz
        assert.ok(a.y>=-.16 && a.y>=ground(a)-.026)
        hi=Math.max(hi,a.y);lo=Math.min(lo,a.y)
      }
      assert.ok(progress>=dist-.1,'blocked at '+[a.x,a.y,a.z])
      assert.ok(hi>.85 && lo<-.08)
    }
  }
})

test('a thrown ball hits the settled lip only in the affected round, and reconnects see the same floor',()=>{
  const x=-21.5,z=-14.5
  const point=player(x,z)
  assert.equal(ground(point),.044)
  assert.ok(!blocked(x,.69,z,.05))
  assert.ok(blocked(x,.69,z,.05,true))
  const h=.044+subsidence(x,z)
  assert.ok(h>.87 && !blocked(x,h+.3,z,.05,true))
  const g=local()
  g.tick()
  Object.assign(g.p[1],point)
  Object.assign(g.p[2],{x:centre+11.93,y:-7.23,z:-12.19})
  advanceReveal(g,duration)
  assert.equal(g.p[1].y,h)
  assert.equal(g.p[2].y,-7.23)
  const late={...point,fir:true}
  assert.equal(ground(late),h)
  assert.equal(ground(point),.044)
  assert.ok(!local().me.fir)
})
