import {stairPlaces} from '../map/teaching/lowSteps.js'
import {winterDestination} from '../src/solstice.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { frame, hit, layout, north, mapRegion, magnify, mapState, targets } from '../map/grounds/atlasLayout.js'
import { findPlaces, landmarks, placeDetail } from '../map/grounds/destinations.js'
import { locationName, displayLocation } from '../map/grounds/location.js'
import { changes, infill, estimatedLayout } from '../map/teaching/roomUse.js'
import { zones } from '../src/campus.js'
import { canStand, surface } from '../src/motion.js'
import { trail } from '../src/navigation.js'
import { walk } from './walk.mjs'

test('north-up atlas, visible labels and click targets stay together after zoom',()=>{
  const places=[...landmarks,...zones]
  for(const [w,h] of [[1360,806],[390,844],[844,390],[320,568]]){
    for(const section of ['all','main','south']){
      mapRegion(section)
      const a=frame(w,h),[u,v]=a.project(...north)
      assert.ok(v<a.oy&&Math.abs(u-a.ox)<1e-6)
      const choices=layout(a,places)
      assert.ok(choices.length>=5)
      for(const {x,y,area,hw} of choices){
        assert.ok(x-hw>=a.left-.01&&x+hw<=a.right+.01&&y>a.top&&y<a.bottom)
        assert.equal(hit(choices,x,y),area)
      }
      const [q,r]=section==='main'?[83,-92]:[71,-422]
      const [x,y]=a.project(q,r)
      magnify(w,h,1.3,x,y)
      const [x1,y1]=frame(w,h).project(q,r)
      assert.ok(Math.hypot(x-x1,y-y1)<.001)
      assert.equal(mapState.zoom,1.3)
      const zoomed=layout(frame(w,h),places)
      for(const l of zoomed)assert.equal(hit(zoomed,l.x,l.y),l.area)
    }
  }
  mapRegion()
  assert.equal(placeDetail(zones[7]),'风雨球场 · 屋面')
  assert.equal(placeDetail(zones[24]),'剧场 · 舞台层')
  assert.equal(placeDetail(zones[16]),'宿舍 · 2F')
})
test('every additional destination lands on the named layer and is accessible from the plaza both ways',()=>{
  assert.equal(landmarks.length,16)
  for(const p of landmarks){
    assert.equal(locationName(p),p.name==='云谷幼儿园'?'幼儿园门廊':p.name)
    assert.ok(canStand(p.x,p.z,p.y))
    assert.ok(Math.abs(surface(p.x,p.z,p.y+.24)-p.y)<.003)
    for(const [a,b] of [[zones[6],p],[p,zones[6]]]){
      const path=trail(a,b)
      assert.equal(path?.at(-1),b,p.name)
      assert.ok(path.every(x=>!x.air))
      for(const fast of [false,true])walk([a,...path],fast)
    }
  }
})
test('provisional room layouts are disclosed and cannot overwrite the signed D421 doorway',()=>{
  const all=[...changes,...infill]
  assert.equal(all.length,78)
  for(const row of all){
    const [f,,name,[a,b,c,d]]=row
    const p={x:(a+c)/2,y:[0,5.8,10.1,14.4,18.7][f],z:(b+d)/2}
    assert.equal(estimatedLayout(p),row)
    assert.equal(locationName(p),name)
    assert.equal(displayLocation(p),name+' · 模拟布置')
    assert.doesNotMatch(name,/教师|办公室|办公区|资料区/)
  }
  const signed=landmarks.find(p=>p.name==='D421')
  assert.equal(estimatedLayout(signed),undefined)
  assert.equal(displayLocation(signed),'D421')
  assert.notEqual(displayLocation({...signed,y:10.143}),'D421')
})

test('32 enclosed activity rooms keep their own name through the last bay and the approach outside stays a corridor',()=>{
  // Previously mislabelled points from a 26.5 cm walkable grid. Keep the
  // samples separate from the run-time room and furniture data.
  const roomPoints=[
    [16.81,-204.381,0,'阅读区'],
    [59.255,-191.138,0,'共享学习区'],
    [8.914,-156.921,0,'共享工位'],
    [47.139,-152.876,0,'研讨区'],
    [67.219,-82.59,0,'研讨区'],
    [43.977,-204.065,0,'创作区'],
    [71.644,-207.069,5.8,'研讨区'],
    [3.813,-207.464,5.8,'会议室'],
    [12.656,-146.965,5.8,'创作区'],
    [13.495,-122.295,5.8,'会议室'],
    [84.229,-122.822,5.8,'会议室'],
    [83.945,-113.942,5.8,'学习区'],
    [26.748,-106.91,5.8,'阅读区'],
    [68.915,-45.637,5.8,'会议室'],
    [59.98,-172.456,5.8,'实验区'],
    [68.657,-209.647,10.1,'研讨区'],
    [143.113,-18.194,10.1,'研讨区'],
    [66.866,-190.939,10.1,'实验区'],
    [43.086,-153.491,14.4,'学习区'],
    [72.44,-128.484,14.4,'共享工位'],
    [72.692,-117.864,14.4,'共享工位'],
    [72.755,-98.514,14.4,'共享工位'],
    [12.115,-138.701,14.4,'研讨区'],
    [59.954,-172.258,14.4,'学习区'],
    [60.014,-193.588,14.4,'创作区'],
    [110.574,-28.294,14.4,'学习区'],
    [12.476,-98.319,18.7,'研讨区'],
    [133.714,-58.429,18.7,'实验区'],
    [85.374,-28.603,18.7,'创作区'],
    [102.174,-29.644,18.7,'研讨区'],
    [147.353,-16.604,18.7,'研讨区'],
    [77.139,-36.314,18.7,'实验区'],
  ]
  for(const [x,z,h,label] of roomPoints){
    const y=surface(x,z,h+.23)
    assert.ok(Math.abs(y-h)<.3&&canStand(x,z,y))
    assert.equal(locationName({x,y,z}),label)
    assert.equal(displayLocation({x,y,z}),label+' · 模拟布置')
  }
  for(const [x,z,h] of [[14.425,-141.302,5.8],[14.23,-137.33,5.8],[49.735,-157.973,0],
    [57.42,-175.616,5.8],[123.7,-47.14,18.7],[48,-151.91,14.4],[123.9,-32.8,14.4]]){
    const y=surface(x,z,h+.23)
    assert.ok(Math.abs(y-h)<.3&&canStand(x,z,y))
    assert.equal(displayLocation({x,y,z}),'教学走廊')
  }
})

test('dots, touch margins, stacked floors and map controls remain distinct after scaling',()=>{
  const places=[...landmarks,...zones,winterDestination,...stairPlaces]
  for(const [w,h] of [[390,844],[320,568],[810,1080],[820,495],[844,390],[1360,806],[1440,900],[1900,1250]]){
    for(const region of ['all','main','south'])for(const z of [1,1.42,1.75,2.4]){
      mapRegion(region)
      mapState.zoom=z
      const f=frame(w,h),tags=layout(f,places,null,zones[6])
      const {right,left,top,bottom,small}=f
      const tools=[[right-27,top+30,15,23],[left+62,bottom-22,56,16],[right-27,bottom-74,23,68]]
      if(small)tools.push([left+105,top+19,102,15])
      for(const t of tags){
        assert.equal(hit(tags,Math.round(t.px),Math.round(t.py)),t.area)
        assert.deepEqual(targets(tags,t.x,t.y),[t.area])
        assert.ok(!tools.some(([x,y,a,b])=>Math.abs(t.px-x)<=a+2&&Math.abs(t.py-y)<=b+2))
      }
    }
  }
  for(const pin of [landmarks[4],landmarks[5]]){
    mapRegion('south')
    const f=frame(1360,806),tags=layout(f,places,pin,zones[6])
    const q=tags.find(t=>t.area===pin)
    assert.deepEqual(new Set(targets(tags,q.px,q.py)),new Set(landmarks.slice(4,6)))
    assert.equal(hit(tags,q.x,q.y),pin)
  }
  mapRegion()
})

test('current names precede descriptions and historical searches lead to the corrected landmark',()=>{
  const places=[...landmarks,...zones,winterDestination,...stairPlaces]
  for(const p of places)assert.equal(findPlaces(places,p.name)[0],p)
  for(const [query,name] of [
    ['Ｄ４２１','D421'],['1号门','1 号门'],['二号门','2 号门'],['Gate2','2 号门'],
    ['北侧林地','中心广场'],['D 楼西梯','D 楼东梯'],['东广场','滨河西广场'],
    ['多功能厅','多功能厅舞台'],['北区地库','教学楼地库'],['北岸栈道','滨河草地'],
  ])assert.equal(findPlaces(places,query)[0]?.name,name)
  assert.deepEqual(findPlaces(places,'不存在的门牌'),[])
  assert.equal(findPlaces(places,'').length,50)
})
