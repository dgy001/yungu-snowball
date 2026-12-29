import {test} from 'node:test'
import assert from 'node:assert/strict'
import {where} from '../map/grounds/where.js'
import {landmarks,placeDetail} from '../map/grounds/destinations.js'
import {guidedRoute} from '../map/grounds/roofs.js'
import {frame,layout,hit,mapRegion} from '../map/grounds/atlasLayout.js'
import {oval} from '../map/grounds/southPlan.js'
import {winterDestination} from '../src/solstice.js'
import {trail,updateTrail} from '../src/navigation.js'
import {canStand,surface} from '../src/motion.js'
import {zones} from '../src/campus.js'
import {travel} from './walk.mjs'

const at=(x,z,top=Infinity)=>({x,z,y:surface(x,z,top)})
test('map and radar identify the occupied storey independently of the closest starting pin',()=>{
  for(const [p,name] of [
    [{x:21.48,y:5.768,z:-157.25},'弹簧教室外廊 · 2F'],
    [{x:5.24,y:10.143,z:-151.69},'弹簧教室外廊 · 3F'],
    [landmarks[4],'天空之城 · 2F'],[landmarks[5],'四季庭院 · 1F'],[landmarks[11],'D421 · 4F'],
    [zones[16],'宿舍客厅 · 2F'],[zones[17],'宿舍活动厅 · 1F'],[zones[11],'食堂 · 1F'],
    [zones[18],'室内篮球馆 · 下沉层'],[zones[7],'球馆屋顶 · RF'],[zones[29],'教学楼地库 · B1'],
    [zones[24],'多功能厅舞台 · 舞台层'],[at(160,26),'宿舍屋面 · RF'],
    [at(89.16,-84.43),'教学楼屋面 · RF'],[at(63.7,-190.75),'绿化屋面 · RF'],
    [at(...oval(.5,1.28),8.52),'幼儿园环廊 · 3F'],
  ])assert.equal(where(p),name)
  assert.equal(placeDetail(winterDestination),'教学楼 · 2F · 节日布置')
  assert.equal(where(winterDestination),'普通教室 · 2F')
})
test('the player arrow, compass, metre bar and touch controls retain their own space',()=>{
  const choices=[...landmarks,...zones,winterDestination]
  for(const [w,h] of [[320,568],[390,844],[844,390],[1360,806]]){
    for(const area of ['all','main','south']){
      mapRegion(area)
      const f=frame(w,h),me=area==='south'?landmarks[5]:zones[6]
      const [px,py]=f.project(me.x,me.z)
      const tags=layout(f,choices,area==='south'?landmarks[4]:landmarks[11],me)
      for(const {x,y,hw,hh,area}of tags){
        assert.ok(Math.abs(x-px)>hw+10||Math.abs(y-py)>hh+10)
        assert.ok(x+hw<f.right-46||y+hh<f.bottom-146||y-hh>f.bottom-7)
        assert.ok(x+hw<f.right-39||y-hh>f.top+51)
        assert.equal(hit(tags,x,y),area)
      }
    }
  }
  mapRegion()
})
test('the fourth-floor green deck returns over the real high sill and needs no flight',()=>{
  for(const p of [at(30,-214),at(48.38,-206.52,14.75),at(49.85,-206.52,14.81)]){
    for(const [a,b]of [[p,zones[6]],[zones[6],p]]){
      const path=guidedRoute(a,b,trail)
      assert.equal(path?.at(-1),b)
      assert.ok(!path.some(p=>p.air))
      assert.ok(path.some(p=>p.x>50&&p.x<53&&Math.abs(p.z+206.52)<.35&&Math.abs(p.y-14.4)<.24))
      for(const fast of [false,true])travel(a,b,fast)
    }
  }
})
test('free-flight roof landings return to a walkable surface before resuming the route',()=>{
  const plaza=zones[6],sky=landmarks[4]
  for(const [p,q] of [
    [at(63.7,-190.75),plaza],[at(9.42,-140.02),plaza],[at(160,26),plaza],
    [at(89.16,-84.43),plaza],[at(...oval(.5,1.28),4.4),sky],
    [at(...oval(13.5,18.39),8.6),sky],[at(...oval(24.5,1.28)),sky],
  ]){
    const g={me:{...p},pin:q,t:0}
    updateTrail(g)
    const first=g.way.points?.filter(p=>p.air)??[]
    assert.deepEqual(first.map(s=>s.air),['rise','cross','land'],JSON.stringify(p))
    const end=first.at(-1)
    assert.ok(canStand(end.x,end.z,end.y,.35))
    for(const fast of [true,false])travel(p,q,fast)
  }
})
