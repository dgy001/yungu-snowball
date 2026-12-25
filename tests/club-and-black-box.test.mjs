import test from 'node:test'
import assert from 'node:assert/strict'
import {nookDoors} from '../map/teaching/angledNooks.js'
import {clubItems,clubCassettes} from '../map/teaching/clubPlan.js'
import {rigRows,blackBoxItems} from '../map/teaching/blackBoxPlan.js'
import {occupied} from '../map/teaching/fitOut.js'
import {locationName} from '../map/grounds/location.js'
import {onClubStair} from '../map/teaching/clubRoute.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {canStand,surface,blocked,clear} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {walk} from './walk.mjs'
function at(x,z,y=5.8){
  const p={x,y:surface(x,z,y+.213),z}
  assert.ok(Math.abs(y-p.y)<.17&&canStand(x,z,p.y,.35)&&!blocked(x,p.y+.84,z,.02),JSON.stringify(p))
  return p
}
function both(a,b,limit=26){
  for(const [u,v] of [[a,b],[b,a]]){
    const path=trail(u,v)
    assert.equal(path?.at(-1),v,JSON.stringify([u,v]))
    assert.ok(path.length<=limit,'unexpected detour '+JSON.stringify(path))
    for(const sprint of [false,true])walk([u,...path],sprint)
  }
}
test('Yanggu keeps a clear window approach, a cross aisle, an open front and low floor cushions',()=>{
  const c=at(20.34,-104.812)
  assert.equal(locationName(c),'旸谷学院中心')
  for(const [x,z] of [[19.86,-98.68],[15.145,-104.96],[20.45,-99.52],[19.574,-110.027],[25.807,-111.61],[24.464,-99.69],[14.883,-109.946],[14.89,-102.804]])both(c,at(x,z))
  assert.equal(clubItems.filter(([k])=>k==='pad').length,7)
  for(const [k,x,z]of clubItems){
    if(k==='pad'){
      assert.ok(!blocked(x,6.05,z,.084)&&!blocked(x,6.61,z))
      assert.ok(canStand(x,z,5.768,.35))
    }
    if(['bench','water','stack','rack','cube','bean','table'].includes(k)){
      const h=k==='table'?.718:k==='bean'?.22:.362
      assert.ok(blocked(x,5.8+h,z,.042),k+x)
    }
  }
  for(const [x,z] of clubCassettes)assert.ok(blocked(x,9.45,z))
  assert.equal(levelPixel(stack(17.161,-107.153),5.8),'#b7dde4e3')
  assert.ok(!blocked(20.25,6.82,-107.15,.059))
})
test('the original switchback is usable in both directions including targets on either flight',()=>{
  const foot=at(23.06,-115.76),head=at(24.54,-115.76,10.1)
  const half=at(23.13,-110.32,8.36)
  assert.equal(locationName(half),'学院中心楼梯')
  assert.ok(!onClubStair(at(23.13,-110.32,5.8)))
  both(foot,head,8)
  both(at(20.081,-105.7),head,12)
  both(foot,half,6)
  both(half,head,6)
  // Both source meshes put these treads at 7.43103 and 9.06207 m, before foot clearance.
  const low=at(23.06,-112.5,7.43),high=at(24.54,-112.8,9.06207+.018)
  assert.ok(Math.abs(low.y-(7.43103+.018))<.002)
  assert.ok(Math.abs(high.y-(9.06207+.018))<.002)
  both(low,high,6)
  const path=trail(head,foot)
  assert.ok(path.every(p=>p.x<25.25&&p.x>22.39&&p.z< -109.24&&p.z> -116.1))
})
test('four diagonal doorways pass a sprint and a throw on axis but not at a jamb or above the head',()=>{
 for(const h of [5.8,10.1])for(const [x,z,s] of nookDoors){
   const left=at(x-.693,z+.693*s,h),right=at(x+.693,z-.693*s,h)
   assert.ok(clear(left,right))
   both(left,right,2)
   both(at(16.784,z-.83*s,h),at(20.33,-104.45,h))
   assert.equal(levelPixel(stack(x,z),h),'#2a6071eb')
   assert.ok(blocked(x,h+2.178,z))
   for(const a of [-.316,.316]){
     assert.ok(blocked(x+a,h+.796,z+a*s))
     assert.equal(levelPixel(stack(x+a,z+a*s),h),'#b7dde4e3')
   }
   for(let i=-13;i<=13;i++)assert.ok(!blocked(x+i*.042,h+.84,z-i*.042*s,.05))
 }
})
test('the black box keeps the north entry, east return and entire rehearsal floor clear',()=>{
 const row=occupied.find(([f,i])=>1000*f+i===3022)
 assert.equal(row[2],'blackBox')
 assert.deepEqual(row[4],blackBoxItems)
 const centre=at(59.25,-107,14.4),a=at(54.92,-117.56,14.4),b=at(68.75,-99.25,14.4)
 assert.equal(locationName(centre),'黑盒剧场')
 assert.notEqual(locationName(a),'黑盒剧场')
 for(const pair of [[a,b],[a,centre],[centre,b],[at(52.12,-114.36,14.4),at(65.81,-99.583,14.4)]])both(...pair)
 for(let x=52.52;x<66.12;x+=.247)for(let z=-114.012;z<-99.45;z+=.248){
   assert.ok(!blocked(x,15.24,z,.063)&&canStand(x,z,14.393,.35),x+','+z)
 }
 for(const [k,x,z] of blackBoxItems){
    if(k==='monitor'||k==='case'||k==='mixer'||k==='pa'){
      const up=k==='monitor'?.29:k==='case'?.506:k==='pa'?1.85:.848
      assert.ok(blocked(x,14.4+up,z,.042))
      assert.equal(levelPixel(stack(x,z),14.4),'#b7dde4e3')
    }
 }
 for(const x of rigRows)assert.ok(blocked(x,17.662,-110.112))
 assert.ok(!blocked(54.901,15.34,-99.12))
 assert.ok(blocked(54.901,15.34,-98.104))
})
