import test from 'node:test'
import assert from 'node:assert/strict'
import {occupied,axis} from '../map/teaching/fitOut.js'
import {seniorDesk} from '../map/teaching/upperPlan.js'
import {roomTiles,density} from '../map/teaching/bakedRooms.js'
import {locationName} from '../map/grounds/location.js'
import {blocked,surface,canStand} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {walk} from './walk.mjs'

test('the lightmap leaves a two pixel border around each floor and desktop projection',()=>{
  const used=[]
  for (const [f,l,t,r,b,x,y,flip] of roomTiles){
    assert.ok(f>=0&&f<=4&&r>l&&b>t)
    const w=Math.ceil((flip?b-t:r-l)*density),h=Math.ceil((flip?r-l:b-t)*density)
    assert.ok(x>=2&&y>=2&&x+w+2<1056&&y+h+2<1416)
    assert.ok(!used.some(([a,c,d,e])=>d>=x-2&&e>=y-2&&a<=x+w+2&&c<=y+h+2))
    used.push([x-2,y-2,x+w+2,y+h+2])
  }
  const covered=(f,x,z)=>roomTiles.some(([k,l,t,r,b])=>k===f&&x>=l&&x<=r&&z>=t&&z<=b)
  for(const [f,i,role,,items]of occupied)for(const [kind,x,z]of items){
    if(kind!=='pupil'||role!=='base')continue
    // The winter classroom retains its separate shadow camera.
    assert.equal(covered(f,x,z),!(f===1&&i===82),[f,i,x,z].join('/'))
  }
})

test('both monitor faces, drawers, and raised laptop lids stop snowballs on the occupied level',()=>{
  let count=0,laptops=0
  for(const [f,i,role,y,list]of occupied)for(const [kind,x,z,turn]of list){
    const [u,v]=axis[turn]
    const at=(a,b,h)=>blocked(x+u*a-v*b,y+h,z+u*b+v*a,.035)
    if(kind==='island'){
      const name=locationName({x,y,z})
      if(f===1&&i===150)assert.equal(name,'阅读区') // library service desk
      else assert.ok(['办公区','办公研讨区','教师研讨区'].includes(name),[f,i,role,name].join('/'))
      for(const s of [-1,1]){
        assert.ok(at(s*.239,-s*.149,1.03))
        assert.ok(at(s*.36,s*.617,.436))
        assert.ok(!at(s*.239,-s*.149,1.45))
      }
      count++
    }else if(kind==='pupil'&&[0,2].includes(seniorDesk(f,i,x,z))){
      assert.ok(at(.33,-.31,.887))
      assert.ok(!at(.33,-.31,1.19))
      assert.equal(levelPixel(stack(x+u*.33+v*.31,z+v*.33-u*.31),y),'#b7dde4e3')
      laptops++
    }
  }
  // Account for every original desk. The eight in the reclassified rooms must
  // have clear centres and sight lines on both former monitor faces.
  const removed=[
    [1,2.038,-152.25,1],[1,2.038,-149.92,1],[1,79.37,-163.27,0],[3,79.37,-163.27,0],
    [2,129.16,-44.214,0],[2,132.21,-44.203,2],[4,129.19,-44.22,0],[4,132.273,-44.225,2]
  ]
  // Two provisional office islands in L4-West-C01 are now superseded
  // by the school's published classroom layout. Test both former monitors.
  const converted=[[68.87,-70.52],[71.38,-69.925]]
  assert.equal(count+removed.length+converted.length,54)
  for(const [x,z]of converted){
    assert.equal(locationName({x,y:14.4,z}),'小组教室')
    for(const side of [-1,1]){
      assert.ok(!blocked(x+.149*side,15.43,z+.239*side,.035))
      assert.ok(!blocked(x+.617*side,14.836,z+.36*side,.035))
    }
    assert.ok(canStand(x,z,14.4,.36))
  }
  for(const [f,x,z,q]of removed){
    const [u,v]=axis[q],y=surface(x,z,[0,5.8,10.1,14.4,18.7][f]+.21)
    assert.equal(locationName({x,y,z}),x<10?'资料区':x<100?'窗边等候区':'共享学习区')
    assert.ok(canStand(x,z,y,.36),[f,x,z])
    for(const s of [-1,1]){
      assert.ok(!blocked(x+s*(u*.239+v*.149),y+1.03,z+s*(v*.239-u*.149),.035))
      assert.ok(!blocked(x+s*(u*.36-v*.617),y+.436,z+s*(v*.36+u*.617),.035))
    }
  }
  assert.ok(laptops>=120)
})

test('senior hall, classroom and office aisles have distinct labels and two-way routes',()=>{
  for(const [x,z,title,a,b,other]of [
    [29.38,-109.85,'办公区',29.57,-100.58,'办公区'],
    [110.36,-79.22,'普通教室',111.6,-76.18,'教学走廊'],
    [85.41,-75.12,'教学走廊',111.6,-76.18,'教学走廊']
  ]){
    const pair=[[x,z,title],[a,b,other]].map(([x,z,name])=>{
      const p={x,z,y:surface(x,z,14.623)}
      assert.equal(locationName(p),name)
      assert.ok(canStand(x,z,p.y,.36))
      return p
    })
    for(const [a,b] of [pair,[...pair].reverse()]){
      const route=trail(a,b)
      assert.equal(route?.at(-1),b)
      for(const fast of [true,false])walk([a,...route],fast)
    }
  }
})
