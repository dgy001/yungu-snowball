import test from 'node:test'
import assert from 'node:assert/strict'
import { gunzipSync } from 'node:zlib'
import { readFileSync } from 'node:fs'
import { zones } from '../src/campus.js'
import { canStand, surface, blocked, clear } from '../src/motion.js'
import { stack } from '../src/terrain.js'
import { trail } from '../src/navigation.js'
import { parseSpot,spot } from '../src/inspect.js'
import { levelPixel } from '../src/patch.js'
import { locationName } from '../map/grounds/location.js'
import { planHeight } from '../map/sports/levels.js'
import { rainPoint } from '../map/sports/rainFloor.js'
import { walk } from './walk.mjs'

const flat=(x,z)=>({x,z,y:.018})
const court=(u,v,h=-1.25)=>{
  const [x,z]=rainPoint(u,v)
  return {x,z,y:h+.018}
}
function both(a,b,nav=false){
  for(const [p,q] of [[a,b],[b,a]]){
    const label=JSON.stringify([p,q])
    assert.ok(canStand(p.x,p.z,p.y,.37),label)
    assert.ok(Math.abs(surface(p.x,p.z,p.y+.22)-p.y)<.05,label)
    const pts=nav ? trail(p,q) : [q]
    assert.equal(pts?.at(-1),q,label)
    for(const sprint of [false,true])walk([p,...pts],sprint)
  }
}
const covered=zones.find(z=>z.name==='风雨球场')
const dining=zones.find(z=>z.name==='食堂')
test('court paint and eight glass boards have their original heights with no raised copy',()=>{
  const buf=gunzipSync(readFileSync(new URL('../map/sports/rain.bin',import.meta.url)))
  let pos=4, blue=0, boards=0, lines=0
  const panels=new Set()
  for(let i=0;i<buf.readUInt32LE(0);i++){
    const n=buf.readUInt32LE(pos),flags=buf[pos+16],count=buf[pos+17]
    const origin=[4,8,12].map(k=>buf.readFloatLE(pos+k))
    const scale=flags&16?.005:.001
    pos+=18
    assert.equal(count,1)
    assert.equal(buf.readFloatLE(pos),0)
    pos+=4
    for(let j=0;j<n;j++){
      const k=pos+n*18+j*7
      if(buf[k+3]!==33&&!(flags&65))continue
      for(let v=0;v<3;v++){
        const pt=pos+18*j+6*v
        const y=origin[1]+buf.readInt16LE(pt+2)*scale
        if(flags&1){
          const x=origin[0]+buf.readInt16LE(pt)*scale
          const z=origin[2]+buf.readInt16LE(pt+4)*scale
          assert.ok(y>1.635&&y<2.71,'backboard '+y)
          const u=x*.992114+z*.125338,v=z*.992114-x*.125338
          const col=[119.37,137.47].find(c=>Math.abs(u-c)<1.02)
          const row=[-8.36,17.24,24.24,49.84].find(c=>Math.abs(v-c)<.22)
          assert.ok(col&&row,'board '+[u,v])
          panels.add([col,row].join())
          boards++
        } else if(flags&64){
          assert.ok(Math.abs(y+1.237)<.001)
          lines++
        } else {
          // Green aprons have a 255 mm substrate as well as the top face.
          assert.ok((Math.abs(y+1.505)<.002||y>=-1.26)&&y< -1.23,'old surface '+y)
          if(buf[k+2]>buf[k+1])blue++
        }
      }
    }
    pos+=25*n
  }
  assert.equal(pos,buf.length)
  assert.equal(panels.size,8)
  assert.ok(blue>=48&&boards>=24)
  assert.equal(lines,6980*3)
})
test('surveyed landings, west ramp and three fence gates admit players in both directions',()=>{
  for(const u of [76.3,88.3,102,117,128.7,138.6,142.6])
    both(court(u,u>135?-13.92:-16,0),u<109?court(u,-11.96,-1.25*5/6):court(u,-9.7))
  for(const v of [-8.2,7.4,22.3])both(court(69.6,v,0),court(73.85,v))
  for(const v of [2.4,4.9,6.9,13.2,18,25,29,36,38,40])
    both(court(150.3,v,0),court(144.7,v))
  both(court(72.45,54.1,0),court(72.45,25.7))
  for(const [u,v,a,b]of [[72.45,25.7,79.4,25.7],[77.58,25.64,77.58,30.8],[107,-8.35,113.44,-8.35]]){
    const p=court(u,v),q=court(a,b)
    assert.ok(clear(p,q))
    both(p,q)
  }
  assert.ok(blocked(130.25,-.43,4.5),'retaining wall next to north steps')
  assert.equal(planHeight(33,0),0)
  assert.equal(surface(33,0,.2),.044)
  assert.equal(surface(87,-54,.2),-.982)
})
test('court routes, mini-map, copied positions and net heights use the occupied layer',()=>{
  for(const [u,v] of [[119,5],[127,16],[134,42],[112,46],[80,1],[89,12],[104,14],[95,40],[88,31]]){
    const p=court(u,v)
    assert.equal(locationName(p),'风雨球场')
    assert.equal(planHeight(p.x,p.z),-1.25)
    assert.equal(parseSpot(spot(p,1,0)).y,-1.232)
    assert.notEqual(levelPixel(stack(p.x,p.z),-1.25),'#b7dde4e3')
    both(p,covered,true)
  }
  for(const [u,v] of [[83,8.25],[99,8.25],[109.37,12],[74.57,9],[89,27.9]]){
    const {x,z}=court(u,v)
    assert.ok(blocked(x,-.53,z,.04))
    assert.equal(levelPixel(stack(x,z),-1.25),'#b7dde4e3')
  }
  const {x,z}=court(83,41.15)
  assert.ok(!blocked(x,-.43,z)&&blocked(x,.83,z)&&!blocked(x,1.55,z))
})
test('dining screens stop shots, admit high throws and leave a route around each end',()=>{
  for(const x of [84.9,89,95,96.16,102.3,108.45,112,116.5,118.9,120.2,121.9]){
    assert.ok(!canStand(x,-83.5,.018))
    assert.ok(blocked(x,.84,-83.5)&&!blocked(x,1.38,-83.5))
    assert.equal(levelPixel(stack(x,-83.5),0),'#b7dde4e3')
    both(flat(x,-82),flat(x,-84.28),true)
  }
  for(const x of [82,97.5,99.31,106.2,114.35,125.44,128]){
    const p=flat(x,-82),q=flat(x,-84.28)
    assert.ok(clear(p,q))
    both(p,q)
  }
})
test('the widened window aisle connects with all four north leaves and the west corridor',()=>{
  for(const z of [-97.14,-97,-96.83,-96.61])both(flat(117,z),flat(132.02,z))
  for(const x of [104.14,106.59,112.54,114.99])both(flat(x,-101),flat(126,-96.93),true)
  for(const z of [-90.485,-87.86,-85.235])both(flat(72,z),dining,true)
  both(flat(78,-99),dining,true)
  both(flat(107.5,-82.1),flat(106.6,-97))
  for(const [x,z]of [[103,-78.375],[85.5,-94.5],[134.94,-82]])assert.ok(blocked(x,.84,z))
})
