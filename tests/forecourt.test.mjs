import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { gunzipSync } from 'node:zlib'
import { Game } from '../src/game.js'
import { canStand, blocked, clear, surface } from '../src/motion.js'
import { stack } from '../src/terrain.js'
import { levelPixel } from '../src/patch.js'
import { trail } from '../src/navigation.js'
import { locationName } from '../map/grounds/location.js'
import { onResidencePaving } from '../map/residence/paving.js'
import { walk } from './walk.mjs'

test('residence curved forecourt follows the original pavers, with no buried or unsupported strips',()=>{
  // Read the packaged vertices independently of the collision runs.
  const raw=gunzipSync(readFileSync(new URL('../map/residence/forecourt.bin',import.meta.url)))
  assert.equal(raw.readUInt32LE(0),1)
  const n=raw.readUInt32LE(4), px=raw.readFloatLE(8),py=raw.readFloatLE(12),pz=raw.readFloatLE(16)
  const covered=new Set()
  assert.equal(n,1101)
  let area=0
  for(let i=0;i<n;i++){
    const v=[0,1,2].map(j=>{
      const k=26+i*18+6*j
      assert.ok(Math.abs(py+raw.readInt16LE(k+2)/1000-.07)<.0006)
      return [px+raw.readInt16LE(k)/1000,pz+raw.readInt16LE(k+4)/1000]
    })
    const [[x,z],[u,w],[a,b]]=v
    const det=(u-x)*(b-z)-(w-z)*(a-x)
    area+=Math.abs(det)*.5
    if(Math.abs(det)<1e-7)continue
    for(let j=Math.ceil(Math.min(z,w,b)*4);j<=Math.max(z,w,b)*4;j++)
      for(let k=Math.ceil(Math.min(x,u,a)*4);k<=Math.max(x,u,a)*4;k++){
        const r=((k/4-x)*(b-z)-(j/4-z)*(a-x))/det
        const s=((j/4-z)*(u-x)-(k/4-x)*(w-z))/det
        if(r>=0&&s>=0&&r+s<=1)covered.add([k/4,j/4].join(','))
      }
  }
  assert.ok(Math.abs(area-60.77)<.07,area)
  assert.equal(covered.size,980)
  for(const xy of covered){
    const [x,z]=xy.split(',').map(Number)
    assert.ok(onResidencePaving(x,z),xy)
    assert.ok(Math.abs(surface(x,z,.22)-.088)<.002,xy)
    assert.ok(canStand(x,z,.088,.39),xy)
    assert.ok(blocked(x,.065,z)&&!blocked(x,.928,z),xy)
    assert.equal(levelPixel(stack(x,z),.125),'#2a6071eb',xy)
    assert.equal(locationName({x,y:.088,z}),'宿舍外廊',xy)
  }
  for(const [x,z]of [[175,28],[168.25,52.5],[181.75,37],[193,44],[194.5,66]]){
    assert.ok(covered.has([x,z].join(',')),[x,z].join(','))
  }
  // No new span over the adjoining grass, asphalt or tree beds.
  for(const [x,z]of [[174,26.5],[185,30],[160,54],[168,49]])
    assert.equal(onResidencePaving(x,z),false,[x,z].join(','))
})

const p=(x,z)=>({x,z,y:surface(x,z,.21)})
test('walk, run, route and throw across the forecourt in both directions',()=>{
  const g=new Game({seed:208})
  g.p=[g.me]
  for(const [x,z,X,Z]of [[173,27.9,178,28.25],[179,36.2,183.5,36.2],[190.5,44,196,44],[166.5,53.25,170.25,53.25]]){
    const a=p(x,z),b=p(X,Z)
    for(const [start,end] of [[a,b],[b,a]]){
      const path=trail(start,end)
      assert.equal(path?.at(-1),end)
      assert.ok(clear(start,end))
      for(const fast of [false,true]){
        walk([start,end],fast)
        walk([start,...path],fast)
      }
      const dx=end.x-start.x,dz=end.z-start.z,d=Math.hypot(dx,dz)
      const ball={...start,y:.9,vy:0,vx:34*dx/d,vz:34*dz/d,ttl:1,age:0,owner:g.me,live:true}
      g.balls=[ball]
      for(let t=d/34;t>1e-6;t-=1/60)g.tick({},Math.min(t,1/60))
      assert.ok(g.balls.length===1&&Math.hypot(ball.x-end.x,ball.z-end.z)<.025)
    }
  }
})
