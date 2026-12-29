import test from 'node:test'
import assert from 'node:assert/strict'
import {locationName} from '../map/grounds/location.js'
import {occupied,desks,sides,seatZ} from '../map/teaching/fitOut.js'
import {local} from '../map/teaching/washPlan.js'
import {commons} from '../map/teaching/commonsPlan.js'
import {learningAreas,titles} from '../map/teaching/learningAreas.js'
import {infill,changes} from '../map/teaching/roomUse.js'
import {blocked,canStand,surface,clear} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {walk} from './walk.mjs'
import {readFileSync} from 'node:fs'
import {Group} from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {refitBacks} from '../map/teaching/springPlan.js'
import {pairRooms,pairPieces} from '../map/teaching/publishedPairs.js'

test('the far end of a room, the open gallery and the upstairs returns have distinct uses',()=>{
  for(const [x,y,z,title]of [
    [154.923,10.1,-26.676,'创作区'],[154.923,14.4,-26.676,'实验区'],
    [154.923,18.7,-26.676,'材料间'],[154.786,18.7,-23.837,'备料间'],
    [43.59,14.4,-158.01,'学习区'],[48,14.4,-151.91,'教学走廊'],
    [23.6,14.4,-155.61,'创作区'],[24.5,14.4,-152.55,'教学走廊'],
    [20.44,18.7,-102.77,'阅读区'],[81.545,14.4,-16.735,'共享学习区'],
    [29.89,14.4,-107.8,'共享工位'],[64.8,5.8,-175.46,'资料间'],
    [69.8,5.8,-175.65,'研讨间'],[61.15,5.8,-176.56,'共享学习区'],
    [71.71,5.8,-71.77,'创作区'],[71.71,5.8,-74.17,'教学走廊'],
  ])assert.equal(locationName({x,y,z}),title,[x,y,z].join('/'))
})
test('desk seat centres stay inside the activity even where an old ceiling box covered less than one row',async()=>{
  const names=new Map([...learningAreas.map(([f,i,k])=>[1000*f+i,titles[k]]),
    ...[...changes,...infill].map(([f,i,label])=>[1000*f+i,label])])
  names.set(3055,'D421') // Number on the door of the fourth-floor classroom
  let n=0
  for(const [f,i,,y,items]of occupied){
    const id=1000*f+i
    for(const [k,a,b,q]of items){
      if(k==='c10Chair'){
        assert.equal(locationName({x:a,y,z:b}),names.get(id))
        n++
      }
      if(k==='pupil' && pairRooms.has(id)){
        // These are separate C10 components. The old .322 spacing is not
        // the position of the actual seats in the published groups.
        pairPieces(a,b,q,(piece,x,z)=>{
          if(piece!=='c10Chair')return
          assert.equal(locationName({x,y,z}),names.get(id)??'普通教室',[id,x,z].join('/'))
          n++
        })
        continue
      }
      if(!desks[k])continue
      const [w,,,offset]=desks[k]
      for(const s of sides(k))for(const t of [-1,1]){
        const [x,z]=local(a,b,q,offset+s*(w/2+.138),t*seatZ(k))
        assert.equal(locationName({x,y,z}),names.get(id)??'普通教室',[id,x,z].join('/'))
        n++
      }
    }
  }
  // 218 speculative places were displaced by the school's smaller groups.
  // Include every modelled seat, not only the procedural ones. Read the
  // same anchor faces as the renderer, rather than adding a fixed allowance.
  assert.equal(n,3437)
  const model=new Group()
  for(const floor of ['2f','3f']){
    const data=readFileSync(new URL('../map/teaching/'+floor+'.glb',import.meta.url))
    const parsed=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'')
    model.add(parsed.scene)
  }
  const anchors=refitBacks(model)
  assert.equal(anchors.length,432)
  for(const [x,y,z,q] of anchors){
    const sign=q===1?1:-1
    // The backs face away from their respective desk.
    assert.equal(locationName({x,y,z:z-sign*.17}),'弹簧教室')
    n++
  }
  assert.equal(n,3869)
  assert.ok(n>=3632)
})
test('two surveyed empty doorways connect at walking and sprint speeds without cutting the side walls',()=>{
  for(const [x,y,z]of [[-2.356,0,-190.399],[70.111,10.1,-17.646]]){
    const ends=[-.76,.76].map(u=>({x:x+u,y,z}))
    for(const pair of [ends,ends.slice().reverse()]){
      assert.ok(clear(...pair))
      for(const sprint of [false,true])walk(pair,sprint)
    }
    for(const sign of [-1,1]){
      assert.ok(blocked(x,y+.84,z+sign*.681,.065))
      assert.equal(levelPixel(stack(x,z+sign*.681),y),'#b7dde4e3')
    }
    assert.equal(levelPixel(stack(x,z),y),'#2a6071eb')
  }
})
test('each new small room also connects to the common space on the same floor',()=>{
  for(const key of ['northFiles','northCurve','arcFiles','northPlanning','southGlass0','southGlass1','southernReturn','materials','preparation']){
    const {inside:[x,z],y,f}=commons.find(a=>a.key===key)
    const p={x,y:surface(x,z,y+.211),z}
    const goal=f?{x:66.75,z:-91,y}:{x:24,z:-188,y:.018}
    for(const [a,b]of [[p,goal],[goal,p]]){
      const path=trail(a,b)
      assert.equal(path?.at(-1),b,key)
      for(const sprint of [false,true])walk([a,...path],sprint)
    }
  }
})
test('gym jamb, benches, book windows and craft cabinets match shots and map geometry',()=>{
  assert.ok(canStand(130.25,-62.51,.018,.34))
  for(const [x,y,z,hit]of [
    [130.70,.84,-62.51,false],[130.96,.84,-62.51,true],
    [128.82,.37,-61.46,true],[128.82,.84,-61.46,false],
    [101.62,15.64,-19.06,false],[100.716,15.64,-19.06,true],
    [75.33,7.46,-68.37,true],[51.842,20.1,-115.949,true],
  ])assert.equal(blocked(x,y,z,.049),hit,[x,y,z].join('/'))
  assert.equal(levelPixel(stack(128.82,-61.46),0),'#b7dde4e3')
  assert.equal(levelPixel(stack(130.25,-62.51),0),'#2a6071eb')
})
