// Fixed sample lines in metres, taken from the source mesh, not derived
// from the routes that the current implementation happens to return.
import test from 'node:test'
import assert from 'node:assert/strict'
import {blocked,canStand,clear,physics,surface} from '../src/motion.js'
import {Game} from '../src/game.js'
import {edits,levelPixel,pointOf} from '../src/patch.js'
import {stack,changed,subfloor,hasPatch} from '../src/terrain.js'
import {trail} from '../src/navigation.js'
import {locationName} from '../map/grounds/location.js'
import {bedroomGlass} from '../map/residence/bedroomGlass.js'
import {residenceHeights} from '../map/residence/floors.js'
import {rainPoint,rainGrade} from '../map/sports/rainFloor.js'
import {banks} from '../map/dining/servingPlan.js'
import {walk} from './walk.mjs'

const floorColour='#2a6071eb',solidColour='#b7dde4e3'
const spot=(x,z,h)=>({x,z,y:surface(x,z,h+.235)})
function route(a,b,direct=true){
  for(const [u,v]of [[a,b],[b,a]]){
    const path=trail(u,v)
    assert.equal(path?.at(-1),v,'navigation '+[u.x,u.z,v.x,v.z])
    if(direct)assert.ok(clear(u,v),'line of sight '+[u.x,u.z])
    for(const fast of [false,true]){
      if(direct)walk([u,v],fast)
      walk([u,...path],fast)
    }
  }
}
function launch(g,a,b){
  const d=Math.hypot(b.x-a.x,b.z-a.z)
  const ball={...a,y:a.y+.84,vx:34*(b.x-a.x)/d,vy:0,vz:34*(b.z-a.z)/d,ttl:1,age:0,owner:g.me,live:true}
  g.balls=[ball]
  for(let t=0;t<d/34-1e-8&&g.balls.length;t+=1/60)g.tick({},Math.min(1/60,d/34-t))
  return g.balls.length===1&&Math.hypot(ball.x-b.x,ball.z-b.z)<.01
}
test('upstairs cuts and boxes cannot erase deep walls or move an untouched roof',()=>{
  const col=[-7.25,-.25,0,0,5.625,8.125,31.875,32.5]
  const result=edits([{type:'cut',min:[1,5.75,1],max:[1,7.875,1]},
    {type:'collider',min:[1,9,1],max:[1,9.25,1]}],()=>col)
  assert.deepEqual([...result.values()][0],[-7.25,-.25,0,0,5.625,5.75,7.875,8.125,9,9.25,31.875,32.5])
  for(const z of [-19,-18.75,-18.5,-18.25]){
    assert.ok(blocked(118,-4.96,z))
    assert.equal(levelPixel(stack(118,z),-5.75),solidColour)
    assert.equal(levelPixel(stack(118,z),5.8),floorColour)
    assert.equal(hasPatch(118,z,-5.8,-3.8),false)
    assert.equal(hasPatch(118,z,5.6,5.8),true)
  }
  let checked=0
  for(const [key,prev]of subfloor){
    if(prev[0]>=-6||!changed.has(key))continue
    const [x,z]=pointOf(key)
    for(let i=0;i<prev.length&&prev[i]<-6;i+=2){
      if(hasPatch(x,z,prev[i],prev[i+1]))continue
      const now=stack(x,z)
      assert.ok(now.some((a,j)=>!(j%2)&&a<=prev[i]+.065&&now[j+1]>=prev[i+1]-.065),'deep span lost '+[x,z])
      checked++
    }
  }
  assert.ok(checked>14000)
})
test('court columns are solid at snowball height above the sunken floor',()=>{
  const g=new Game({seed:272});g.p=[g.me]
  for(const [x,z,q]of [[105,-32.7,1],[100.55,-33.25,0],[118.25,-37.55,0],[117.45,-32.65,0]]){
    assert.ok(blocked(x,-.16,z,.025))
    const [a,b]=[-.82,.82].map(s=>({x:x+(q?0:s),z:z+(q?s:0),y:-.982}))
    assert.ok(!clear(a,b)&&!launch(g,a,b)&&!launch(g,b,a))
    assert.equal(levelPixel(stack(x,z),-1),solidColour)
  }
  assert.equal(surface(33,0,.24),.044)
  const [x,z]=rainPoint(76.13,55.25)
  assert.equal(rainGrade(x,z),-1)
  assert.equal(surface(x,z,.22),-.982)
  assert.equal(rainGrade(...rainPoint(76.13,53.95)),-1.25)
})
test('six floors of swung glass stop throws but the independent bedroom openings admit players and throws',()=>{
  assert.equal(bedroomGlass.length,12)
  const g=new Game({seed:433});g.p=[g.me]
  for(const y of residenceHeights.slice(1))for(const [i,[x,z,w,t]]of bedroomGlass.entries()){
    const m=Math.hypot(w-x,t-z),tx=(w-x)/m,tz=(t-z)/m
    const p=(u,v)=>({x:x+tx*u+tz*v,z:z+tz*u-tx*v,y:y+.018})
    const d=[.404,-.394,.414,-.394,.423,-.44,.402,-.433,.409,-.414,.414,-.407][i]
    const a=p(m-.51,d),b=p(m+.72,d)
    route(a,b)
    const c=p(m/2,-.58),e=p(m/2,.58)
    assert.ok(!clear(c,e)&&!launch(g,c,e)&&!launch(g,e,c),'glass '+[x,y,z])
    assert.ok(launch(g,a,b)&&launch(g,b,a),'door '+[x,y,z])
    assert.equal(levelPixel(stack((x+w)/2,(z+t)/2),y),solidColour)
    for(const s of [-1,1]){
      const p0=p(m/2,-s*.455)
      if(!canStand(p0.x,p0.z,y,.37))continue
      const actor={...p0,vy:0,hold:0,walk:0}
      for(let n=0;n<5;n++)physics(actor,{x:s*tz,z:-s*tx,sprint:true},1/60,()=>{})
      assert.ok(s*((actor.x-x)*tz-(actor.z-z)*tx)<0,'crossed panel '+[x,y,z])
    }
  }
})
test('residence pavement supports the player without raising the nearby grass or upstairs',()=>{
  for(const [x,z] of [[199.85,62.85],[229.65,48.65],[165.05,13.85],[223.85,44.65]]){
    const p=spot(x,z,.065)
    assert.ok(Math.abs(p.y-.083)<.002)
    assert.equal(locationName(p),'宿舍外廊')
    assert.ok(canStand(x,z,p.y,.37))
  }
  assert.equal(surface(206,18,.2),-.14+.018)
  assert.equal(surface(55.65,56.65,.24),.128)
  route(spot(199.85,62.85,.065),spot(198.96,62.99,.065))
})
test('restored gate piers and fencing allow travel through the actual gate bays',()=>{
  for(const [x,z]of [[-40.3,-77.05],[-40.3,-74],[-40.3,-189],[-40.1,37.65],[37.05,78.15],[43.26,78.34]]){
    assert.ok(blocked(x,.86,z,.03)&&!canStand(x,z,.04,.37),'fence '+[x,z])
  }
  for(const z of [-207,-202,-93,-90,-84])route(spot(-41.65,z,0),spot(-38.9,z,0))
})
test('classroom centre lines and tight corner returns stay open up to the actual wall',()=>{
  for(const [x,h,z,q,m]of [[53.077,0,-203.48,0,1.2],[124.488,5.8,-33,1,2.15],
    [70.889,0,-214.444,1,1.75],[72.843,0,-36.406,0,.62],[-3.764,10.1,-212.661,0,.62],
    [72.26,10.1,-147.992,0,2.15],[24.628,14.4,-154.334,1,2.15],
    [129.203,10.1,-40.832,0,.62],[129.203,14.4,-40.91,0,.62],[129.203,18.7,-40.91,0,.62]]){
    const line=s=>({x:x+(q?0:s),z:z+(q?s:0),y:h+.018})
    route(line(-m),line(m))
    assert.equal(levelPixel(stack(x,z),h),floorColour)
  }
  for(const [x,h,z]of [[-2.86,10.1,-212.66],[130.12,10.1,-40.832],[130.12,14.4,-40.91],
    [130.12,18.7,-40.91],[71.9,0,-36.406],[53.077,0,-203.94],[124.03,5.8,-32.67]]){
    assert.ok(blocked(x,h+.84,z)&&!canStand(x,z,h+.018,.37))
  }
})
test('the short servery and western boards leave the original east and west entrances clear',()=>{
  assert.equal(banks.at(-1).right,121.94)
  route(spot(124.17,-71.37,0),spot(124.17,-76.4,0))
  route(spot(73,-87.86,0),spot(76.82,-87.86,0))
  for(const z of [-89.18,-86.54])assert.ok(blocked(75.38,.84,z))
  assert.equal(levelPixel(stack(75.38,-87.86),0),floorColour)
})
test('all five short ground and raised links also work with guidance, at the correct elevation',()=>{
  for(const [x,y,z]of [[63.022,0,-97.41],[106.474,0,-77.693],[104.824,0,-77.679],
     [50.674,14.4,-206.471],[13.708,19.25,-121.536]]){
    route({x:x-2.15,y:y+.018,z},{x:x+2.15,y:y+.018,z})
  }
  const p=spot(86.25,-125.6,0)
  assert.equal(locationName(p),'东侧连廊')
  assert.equal(levelPixel(stack(p.x,p.z),0),floorColour)
  assert.equal(levelPixel([0,0,10.125,10.25],0),null)
})
