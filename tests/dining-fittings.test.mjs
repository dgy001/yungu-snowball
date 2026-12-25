import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Game} from '../src/game.js'
import {blocked,canStand,clear,surface} from '../src/motion.js'
import {levelPixel} from '../src/patch.js'
import {stack} from '../src/terrain.js'
import {trail} from '../src/navigation.js'
import {walk} from './walk.mjs'
import {windows,boothX,seatZ,piers,returnX,returnZ} from '../map/dining/hallPlan.js'
import {displays,screenFaces} from '../map/dining/counterArt.js'
import {installServery} from '../map/dining/replaceServery.js'
import {Mesh,Group,BufferAttribute,BufferGeometry} from 'three'
import {makeTray} from '../map/dining/furniture.js'
const p=(x,z)=>({x,z,y:surface(x,z,.25)})
function reach(a,b,direct=false){
  for(const [s,t] of [[a,b],[b,a]]){
    const pts=trail(s,t)
    assert.equal(pts?.at(-1),t,[s.x,s.z,t.x,t.z].join())
    if(direct)assert.ok(clear(s,t))
    for(const sprint of [true,false]){
      walk([s,...pts],sprint)
      if(direct)walk([s,t],sprint)
    }
  }
}
test('all five pairs of window seats keep a clear route past the backs and to the four outdoor openings',()=>{
  const floor=-96.824
  for(const z of [-96.679,floor,-96.899]){
    for(let x=116.83;x<132.06;x+=.073){
      assert.ok(canStand(x,z,.018,.32),[x,z].join())
      assert.ok(!blocked(x,.84,z,.03))
    }
    reach(p(116.88,z),p(132.04,z),true)
  }
  for(const x of boothX){
    for(const off of [-1.047,0,1.047]){
      const u=x+off
      assert.equal(levelPixel(stack(u,seatZ),0),'#b7dde4e3')
      assert.ok(!canStand(u,seatZ,.018,.32)&&blocked(u,off?.94:.722,seatZ))
      assert.ok(!blocked(u,1.39,seatZ))
    }
    for(const target of [104.14,106.59,112.54,114.99])
      reach(p(x,floor),p(target,-100))
  }
})
test('counter runs stop at the wall recess, and clearance above the serving wells is real',()=>{
  // The two shorter runs retain the original 13 physical sign housings.
  assert.equal(windows.length,13)
  assert.deepEqual(windows.map(p=>Number(p.x.toFixed(2))),
    [85.88,87.75,89.62,91.49,93.93,95.73,97.53,110.82,112.76,114.7,116.64,119.16,121.00])
  for(const {x,z,width}of windows){
    assert.ok(x+width/2<100.45||x-width/2>107.09)
    for(const u of [x-.42,x-.23,x,x+.23,x+.42]){
      assert.ok(blocked(u,1.093,z))
      assert.ok(blocked(u,1.822,z))
      assert.ok(!blocked(u,1.412,z),[u,z].join())
    }
    assert.ok(!canStand(x,z,.018,.45))
  }
  reach(p(83.25,-81.96),p(125.45,-81.96),true)
})
test('both lines of piers and original four cabinets are solid, hollow centres cannot be spawn points',()=>{
  assert.equal(piers.length,12)
  for(const {x,z}of piers){
    for(const h of [.31,.84,1.51,2.78])assert.ok(blocked(x,h,z))
    assert.ok(!canStand(x,z,.018,.32))
    assert.equal(levelPixel(stack(x,z),0),'#b7dde4e3')
  }
  for(const x of returnX){
    assert.ok(blocked(x,.884,returnZ))
    assert.ok(!blocked(x,1.76,returnZ))
  }
})
test('fast throws stop on the seat backs from either side, or clear them overhead',()=>{
  const g=new Game({seed:423})
  g.p=[g.me]
  for(const x of boothX)for(const s of [-1,1])for(const high of [true,false]){
    const b={x:x+1.047-s*.357,y:high?1.494:.999,z:seatZ,vx:34*s,vy:0,vz:0,live:true,ttl:1,age:0,owner:g.me}
    g.balls=[b];g.tick()
    // At 34 m/s the second step reaches the window pier beyond seat 3.
    // First assert the crossing at the seat, then the actual strike point.
    assert.equal(g.balls.length,high?1:0,[x,s,high].join())
    if(high)assert.ok((b.x-x-1.047)*s>.14)
    g.tick()
    if(high&&x===boothX[2]&&s===1){
      assert.equal(g.balls.length,0)
      assert.ok(b.x>125.87&&b.x<126.31)
      continue
    }
    assert.equal(g.balls.length,high?1:0,[x,s,high].join())
    if(!high)assert.ok(Math.abs(b.x-x-1.047)<.368)
  }
})
test('13 old screen faces are replaced together and four specials never cover an adjacent sign',()=>{
  const f=readFileSync(new URL('../map/base/core.glb',import.meta.url)),n=f.readUInt32LE(12)
  const data=JSON.parse(f.toString('utf8',20,20+n))
  const id=data.meshes.find(m=>m.name==='CampusArt').primitives[0].attributes.POSITION
  const a=data.accessors[id],v=data.bufferViews[a.bufferView]
  const pos=new Float32Array(f.buffer,f.byteOffset+n+28+(v.byteOffset||0)+(a.byteOffset||0),3*a.count)
  const signs=new Set()
  for(let i=0;i<pos.length;i+=9){
    const y=pos[i+1],z=pos[i+2]
    if(y<2.12||y>3.26||z< -76.76||z> -76.62||pos[i]<83||pos[i]>127)continue
    const left=Math.min(pos[i],pos[i+3],pos[i+6]),right=Math.max(pos[i],pos[i+3],pos[i+6])
    signs.add(left.toFixed(2))
  }
  assert.equal(signs.size,13)
  // Apply the same face removal as loadCampus. Reading the raw core alone
  // would count the old labels, including the two above the new opening.
  const geo=new BufferGeometry().setAttribute('position',new BufferAttribute(pos,3))
  const art=new Mesh(geo)
  art.name='CampusArt'
  const root=new Group()
  root.add(art)
  installServery(root,new Group())
  const live=art.geometry.getAttribute('position').array
  for(let i=0;i<live.length;i+=9){
    const x=live[i],y=live[i+1],z=live[i+2]
    if(y>=2.12&&y<=3.26&&z>=-76.76&&z<=-76.62&&x>=83&&x<=127)
      assert.fail('legacy sign still drawn at '+[x,y,z])
  }
  assert.equal(displays.length,4)
  const panels=[]
  screenFaces((x,y,z,w,h)=>panels.push([x,w]))
  assert.equal(panels.length,13)
  assert.equal(new Set(panels.map(([x])=>x)).size,13)
  const numbered=panels.filter(([x])=>!displays.includes(x))
  assert.equal(numbered.length,9)
  for(const [cx,w] of numbered){
    const left=cx-w/2,right=cx+w/2
    for(const x of displays)assert.ok(x+.784<left||x-.784>right)
  }
  for(const [x,w]of panels){
    assert.ok(w>1.55&&windows.some(a=>a.x===x))
    assert.ok(x+w/2<=98.45||(x-w/2>=109.83&&x+w/2<=121.94))
  }
})
test('the instanced service trays have a real inner well with the rim outside the place mat',()=>{
  const g=makeTray()
  g.computeBoundingBox()
  assert.equal(g.index.count/3,124)
  assert.ok(g.boundingBox.max.y>.023&&g.boundingBox.max.z<.166)
  const normals=g.attributes.normal.array
  assert.ok(normals.every(Number.isFinite))
})

test('return slots face a usable passage independent of the chair row',()=>{
  for(const x of returnX){
    assert.equal(levelPixel(stack(x,returnZ),0),'#b7dde4e3')
    assert.ok(canStand(x,-96.751,.018,.32)&&!blocked(x,.846,-96.751,.063))
    reach(p(x,-96.751),p(82.52,-88.017))
  }
  // Turn short of the wall that projects into the last .7 m of the passage.
  reach(p(88.04,-96.751),p(96.71,-96.751),true)
  reach(p(88.04,-96.641),p(97.43,-96.641),true)
  assert.ok(!canStand(97.43,-96.751,.018,.32))
  reach(p(88.04,-96.751),p(98.18,-94.34))
})
