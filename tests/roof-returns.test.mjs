import test from 'node:test'
import assert from 'node:assert/strict'
import {gunzipSync} from 'node:zlib'
import {readFileSync} from 'node:fs'
import {surface,blocked,canStand} from '../src/motion.js'
import {Game} from '../src/game.js'
import {stack} from '../src/terrain.js'
import {stack as original} from '../src/land.js'
import {trail} from '../src/navigation.js'
import {roofPixel} from '../map/teaching/roofThresholds.js'
import {shortSymbols} from '../map/teaching/stepMarks.js'
import {walk} from './walk.mjs'

// .067 outdoor stairs and the matching .068 apron. RF and the lower
// roof share a footprint at other levels. Sample without rounding X/Z.
const exits=[[125.474,-67.933,-1],[72.474,-33.516,1]]
const local=([u,v,sign],s,t,h)=>{
  const k=.0019446
  u+=s*sign;v+=t
  return {x:(u-k*v)/(1+k*k),z:(v+k*u)/(1+k*k),y:h+.018}
}
const close=(a,b)=>assert.ok(Math.abs(a-b)<.002,[a,b].join())
test('the two sides of a riser inside one map cell retain different heights',()=>{
  for(const [x,z,h] of [[-4.5,-160.385,.82855],[-4.5,-160.41,.99426],[7.3424,-122.094,-.8897]]){
    close(surface(x,z,h+.33),h+.018)
    assert.ok(canStand(x,z,h+.018,.39))
    assert.ok(blocked(x,h,z,.025))
    assert.ok(!blocked(x,h+.858,z,.05))
  }
})
test('northeast patch contains four upwards-facing treads with two handrails',()=>{
  const raw=gunzipSync(readFileSync(new URL('../map/teaching/roofReturn.bin',import.meta.url)))
  const at=[8,12,16].map(i=>raw.readFloatLE(i)),n=raw.readUInt32LE(4)
  assert.equal(raw.readUInt32LE(0),1)
  assert.equal(n,142)
  assert.equal(raw.length,26+25*n)
  const areas=[0,0,0,0],posts=new Set()
  for(let i=0;i<n;i++){
    const [a,b,c]=[0,1,2].map(j=>at.map((q,d)=>q+.001*raw.readInt16LE(26+18*i+6*j+2*d)))
    if(i>=46){
      for(const [x,y,z]of[a,b,c])if(y>24.76)posts.add(Math.sign(z-x*.0019446+67.933))
      continue
    }
    if(Math.abs(a[1]-b[1])>.001||Math.abs(a[1]-c[1])>.001)continue
    const up=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2])
    if(up<=0)continue
    const j=Math.round((23.75-a[1])/.175)
    assert.ok(j>=0&&j<=3)
    close(a[1],23.75-.175*j)
    const u=(a[0]+b[0]+c[0]+.0019446*(a[2]+b[2]+c[2]))/3
    assert.ok(Math.abs(u-(125.474-j*.28-.14))<.14)
    areas[j]+=up*.5
  }
  for(const area of areas)close(area,.28*1.9)
  assert.equal(posts.size,2)
})
test('both doors have supported treads, openings, solid posts and roof-only map entries',()=>{
  const entries=shortSymbols(5,-1,false,false)
  assert.deepEqual(entries.map(r=>r.id),['courtReturn','southReturn'])
  assert.ok(shortSymbols(4,-1,false,false).every(r=>!r.id.endsWith('Return')))
  for(const door of exits){
    for(const t of [0,.48,-.48])for(let i=0;i<=4;i++)for(const q of [.03,.14,.25]){
      const {x,z,y}=local(door,.28*i+q,t,23.75-.175*i)
      close(surface(x,z,y+.27),y)
      assert.ok(canStand(x,z,y,.39))
      assert.ok(blocked(x,y-.018,z))
      assert.ok(!blocked(x,y+.84,z,.05))
      assert.equal(roofPixel(stack(x,z)),'#2a6071eb')
    }
    for(const t of [-.915,.915])for(const s of [.14,.42,.69,.98]){
      const {x,z}=local(door,s,t,0),cap=24.81-.625*s
      assert.ok(blocked(x,cap-.021,z,.02))
      assert.equal(blocked(x,cap-.38,z,.02),s!==.69)
      assert.ok(!canStand(x,z,cap-.91,.39))
    }
  }
  assert.ok(canStand(74,-34.35,23.018,.505))
})
function guide(a,b){
  const path=trail(a,b)
  assert.equal(path?.at(-1),b)
  assert.ok(path.every(p=>!p.air))
  for(const sprint of [false,true])walk([a,...path],sprint)
}
test('both RF returns support direct walking, sprinting and navigation all the way to 5F',()=>{
  const starts=[{x:127.59,z:-69.73,y:18.7},{x:68.67,z:-33.63,y:18.7}]
  for(const [j,door] of exits.entries()){
    for(const d of [0,-.16,.16,-.31,.31,-.45,.45]){
      const pts=[local(door,-.94,d,23.75),local(door,2.02,d,23.05)]
      for(const [a,b] of [pts,pts.toReversed()]){
        for(const fast of [true,false])walk([a,b],fast)
        guide(a,b)
      }
    }
    for(const b of [local(door,2.02,0,23.05),local(door,.72,0,23.4),{x:70,y:23.018,z:-57}]){
      guide(starts[j],b)
      guide(b,starts[j])
    }
  }
})
test('an actual fast throw strikes both thin rails but clears the openings',()=>{
  const g=new Game({seed:122325});g.p=[g.me]
  for(const door of exits)for(const dir of [-1,1])for(const off of [0,.067,.108]){
    for(const [s,drop,hit]of [[.14,.4,true],[.42,.4,true],[.98,.4,true],[.7,.015,true],[.7,.45,false]]){
      const p=local(door,s,dir*off,0)
      const ball={...p,y:24.81-.625*s-drop,vx:-.0019446*34*dir,vz:34*dir,
        vy:0,owner:g.me,live:true,age:0,ttl:1}
      g.balls=[ball]
      for(let i=0;i<3&&g.balls.length;i++)g.tick({},1/60)
      assert.equal(!g.balls.length,hit,[door[0],dir,off,s,drop].join())
    }
  }
})
test('preserve the original 1.428 m door opening and keep both jambs solid',()=>{
  for(const d of exits)for(const dir of [-1,1])for(const t of [.62,.705,.73,.81]){
    const {x,z}=local(d,-.5,t*dir,23.75)
    assert.equal(blocked(x,24.59,z),t>.714,[x,z,t].join())
    assert.ok(blocked(x,23.73,z))
    // The positive side of the south opening sits directly over a
    // wall on 5F. Preserve both that wall and the clear area beside it.
    function below(col){
      const spans=[]
      for(let i=0;i<col.length;i+=2){
        if(col[i]>=22.4||col[i+1]<17)continue
        spans.push(Math.max(17,col[i]),Math.min(22.4,col[i+1]))
      }
      return spans
    }
    assert.deepEqual(below(stack(x,z)),below(original(x,z)))
    assert.equal(blocked(x,19.54,z),d===exits[1]&&dir===1&&t<=.73)
  }
})
