import test from 'node:test'
import assert from 'node:assert/strict'
import {waterSheet,paintWaves} from '../map/sports/waterSheet.js'
import {fitnessFloor,equipment,exerciseBays} from '../map/sports/fitnessPlan.js'
import {clusters} from '../map/teaching/concertRig.js'
import {canStand,blocked,surface} from '../src/motion.js'
import {trail} from '../src/navigation.js'
import {stack} from '../src/terrain.js'
import {levelPixel} from '../src/patch.js'
import {locationName} from '../map/grounds/location.js'
import {walk} from './walk.mjs'

test('swimming slopes and their repeat border stay inside the unused atlas rectangle',()=>{
  const raw=waterSheet()
  const size=Math.sqrt(raw.length/4)
  let calls=0
  paintWaves({
    createImageData(w,h){return {w,h,data:new Uint8ClampedArray(4*w*h)}},
    putImageData({w,h,data},x,y){
      assert.ok(x>=1532&&x+w<=1792&&y>=1810&&y+h<=2080)
      const pad=(w-size)/2
      assert.ok(pad>=8&&w===h)
      let lo=255,hi=0
      for(let j=0;j<h;j++)for(let i=0;i<w;i++){
        const ix=4*(j*w+i),u=(j+size-pad)%size,v=(i+size-pad)%size
        for(let k=0;k<4;k++)assert.equal(data[ix+k],raw[4*(u*size+v)+k])
        lo=Math.min(lo,data[ix]);hi=Math.max(hi,data[ix])
      }
      assert.ok(hi-lo>155)
      ++calls
    }
  })
  assert.equal(calls,1)
})

const at=(x,z)=>({x,z,y:surface(x,z,fitnessFloor+.18)})
test('both gym gallery ends and the walkway beside the windows connect at either gait',()=>{
  const points=[at(86.32,-75.46),at(95.77,-76.47),at(102.73,-74.75),at(111.71,-76.56),at(120,-75.65),at(126.86,-75.23)]
  for(const p of points){
    assert.ok(canStand(p.x,p.z,p.y,.36))
    assert.ok(Math.abs(p.y-fitnessFloor)<.06)
    const inside=p.x>92.72&&p.x<117.91
    assert.equal(locationName(p),inside?'体能训练区':'教学走廊')
  }
  for(const path of [points,[...points].reverse()]){
    const walkTo=(a,b)=>{
      const steps=trail(a,b)
      assert.equal(steps?.at(-1),b)
      for(const sprint of [true,false])walk([a,...steps],sprint)
    }
    walkTo(path[0],path.at(-1))
    for(let i=1;i<path.length;i++)walkTo(path[i-1],path[i])
  }
})

test('suspended objects and equipment lie on their own floors with the required open space beneath',()=>{
  for(const [k,,x,z]of equipment){
    const u=x+(k==='cable'?-.25:0),v=z+(k==='cable'?.817:0)
    assert.ok(blocked(u,fitnessFloor+(k==='press'?.465:.787),v,.035))
    assert.equal(levelPixel(stack(u,v),fitnessFloor),'#b7dde4e3')
    assert.ok(!blocked(u,fitnessFloor+2.57,v,.061))
  }
  for(const x of exerciseBays){
    assert.ok(blocked(x,9.166,-75.636,.026))
    assert.ok(!blocked(x,8.71,-75.636,.028))
  }
  for(const [x,z]of clusters){
    assert.ok(blocked(x,4.69,z,.021))
    assert.ok(!blocked(x,2.57,z,.097))
  }
  assert.equal(locationName({x:97,y:surface(97,-55,0),z:-55}),'室内篮球馆')
})

