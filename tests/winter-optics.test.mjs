import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import { rows, windowGrid, windowLight } from '../src/windowLight.js'
import { residenceHeights } from '../map/residence/floors.js'
import { garlandLight } from '../src/garlandLight.js'
import { weatherNoise } from '../src/iceSky.js'
import { bloom } from '../src/bloom.js'
import { inPool, waterY } from '../map/sports/levels.js'

const {data,width,height} = windowGrid().image
function candidates(x,y,z) {
  const k = 4*((Math.floor((z+250)/2)*height+Math.floor(y+4))*width+Math.floor((x+50)/2))
  return [...data.slice(k,k+4)].filter(Boolean).map(id=>rows[id-1])
}
test('each dorm lounge uses its own balcony, including after a jump', () => {
  for (const h of residenceHeights.slice(1)) {
    for (const offset of [.81, 1.45, 2.35]) {
      const windows = candidates(204.28,h+offset,59.2)
      assert.deepEqual(windows.map(w=>w.floor),[h])
    }
  }
  for (const [x,y,z] of [[204.28,.84,59.2],[7,.884,2.25],[40,-3.39,-154]]) {
    assert.deepEqual(candidates(x,y,z),[])
  }
  // The classroom is now part of the same atlas and never borrows a
  // window from the dormitory, dining room or hallway.
  const room = candidates(127.5,6.608,-87.75)
  assert.ok(room.some(r=>r.centre.x===130.645))
  assert.ok(room.every(r=>r.classroom))
})

test('parallel rays stay on one pane texel, casters beyond the window are clipped', () => {
  for (const q of [[204.28,5.983,59.2],[133.35,6.61,-80.865],[132,.28,-11.15],[107,.85,-86]]) {
    assert.ok(candidates(...q).length>0)
  }
  assert.equal(rows.filter(r=>r.classroom).length,40)
  for (const row of rows) {
    const {centre, direction, matrix, reach, normal} = row
    const project = t => centre.clone().addScaledVector(direction, -t / direction.dot(normal)).applyMatrix4(matrix)
    for (const t of [.04, reach*.35, reach*.97]) {
      const coord = project(t)
      assert.ok(Math.abs(coord.x) < 1e-6 && Math.abs(coord.y) < 1e-6)
      assert.ok(coord.z > -1 && coord.z < 1)
    }
    assert.ok(project(-.1).z < -1)
    assert.ok(project(reach+.01).z > 1)
  }
})

test('neighbouring cells keep a shared opening throughout every projected beam', () => {
  for (const r of rows) {
    for (const u of [-.499,-.18,0,.239,.499]) for (const t of [.04,.5,1.9,3.1,5.4,7.9,13,18,24]) {
      if(t>=r.reach) continue
      const p=r.centre.clone().addScaledVector(r.right,u*r.width)
        .addScaledVector(r.direction,-t/r.direction.dot(r.normal))
      p.y+=.49*r.height
      if(p.y<r.floor) continue
      assert.ok(candidates(p.x,p.y,p.z).includes(r))
    }
  }
})

test('all dining doors and their seats share the same projection from both sides', () => {
  const north=rows.find(r=>r.centre.z===-98.29)
  const west=rows.find(r=>r.centre.x===76.25)
  for (const x of [104.14,106.59,112.54,114.99]) {
    for (let z=-99.36;z< -94;z+=.03) assert.ok(candidates(x,.84,z).includes(north))
  }
  for (const z of [-90.485,-87.86,-85.235]) {
    for (let x=73;x<77.25;x+=.03) assert.ok(candidates(x,.84,z).includes(west))
  }
  assert.ok(candidates(107,.78,-86).includes(north))
})

function harness() {
  const scene=new T.Scene(), previous={}
  const bg=new T.Color('blue')
  scene.background=bg
  let current=previous
  const renderer={
    getRenderTarget:()=>current,
    setRenderTarget:t=>{current=t},
    shadowMap:{enabled:true},autoClear:true,
    clear:()=>{},
  }
  function restored() {
    assert.equal(current,previous)
    assert.equal(scene.background,bg)
    assert.equal(scene.overrideMaterial,null)
    assert.equal(scene.matrixWorldAutoUpdate,true)
    assert.equal(renderer.autoClear,true)
    assert.equal(renderer.shadowMap.enabled,true)
  }
  return {scene,renderer,restored}
}

test('one static shadow tile per window, even with no camera in the building', () => {
  for (const compact of [false,true]) {
    const pass=windowLight(compact)
    const {scene,renderer,restored}=harness()
    const glass = new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({transparent:true}))
    const hidden = new T.Mesh()
    hidden.visible = false
    scene.add(glass,hidden)
    const tiles=[]
    renderer.render=(scene,camera)=>{
      const current=renderer.getRenderTarget()
      assert.equal(glass.visible,false)
      assert.equal(scene.background,null)
      assert.ok(scene.overrideMaterial.isMeshDepthMaterial)
      assert.equal(current.depthTexture.compareFunction,T.LessEqualCompare)
      assert.equal(current.depthTexture,pass.uniforms.paneMap.value)
      assert.equal(camera,rows[tiles.length].camera)
      const {x,y,z:w,w:h}=current.viewport
      assert.ok(x>=0 && x+w<=current.width && y>=0 && y+h<=current.height)
      assert.ok(tiles.every(t=>x>=t.x+t.w || y>=t.y+t.h || x+w<=t.x || y+h<=t.y))
      const uv=pass.uniforms.paneData.value.image.data.slice(16*tiles.length+12,16*tiles.length+16)
      const expected=[x/current.width,y/current.height,w/current.width,h/current.height]
      assert.ok(uv.every((v,i)=>Math.abs(v-expected[i])<1e-6))
      tiles.push({x,y,w,h})
    }
    pass.bake(renderer,scene)
    assert.equal(tiles.length,rows.length)
    assert.equal(glass.visible,true)
    assert.equal(hidden.visible,false)
    restored()
    renderer.render=()=>{throw Error('interrupted draw')}
    assert.throws(()=>pass.bake(renderer,scene),/interrupted draw/)
    restored()
    assert.equal(glass.visible,true)
    assert.equal(hidden.visible,false)
  }
})

test('a roof garland illuminates its own deck without brightening the courtyard below', () => {
  const {data,width,height} = garlandLight([31,26,-117],[.9]).image
  const at = y => data[(66*height+Math.floor((y+4)/2))*width+40]
  assert.ok(at(25)>at(19))
  assert.equal(at(0),0)
  assert.deepEqual(weatherNoise().image.data,weatherNoise().image.data)
})

test('sunken halls admit window light through the snow cutout and keep solid casters', () => {
  const {scene,renderer,restored}=harness()
  const sheet = new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshBasicMaterial())
  sheet.material.userData.groundSheet=true
  const post = new T.Mesh(new T.BoxGeometry(.2,3,.2),new T.MeshBasicMaterial())
  scene.add(sheet,post)
  const halls=new Set()
  for (const q of [[87,-.14,-54],[96,-.14,-26]]) {
    const row=candidates(...q).find(r=>r.floor===-1)
    assert.ok(row)
    halls.add(row.camera)
  }
  assert.equal(halls.size,2)
  let draws=0
  renderer.render=(scene,camera)=>{
    if(halls.has(camera)) draws++
    assert.equal(sheet.visible,false)
    assert.equal(post.visible,true)
  }
  windowLight(false).bake(renderer,scene)
  assert.equal(draws,2)
  assert.equal(sheet.visible,true)
  assert.equal(post.visible,true)
  restored()
})

test('populate desk and chair instances before drawing each window shadow', () => {
  const {scene,renderer,restored}=harness()
  const contacts=new T.Mesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({transparent:true}))
  scene.add(contacts)
  let frame=0,prepared=null
  const populate=(eye,frustum)=>{
    assert.equal(prepared,null)
    const row=rows[frame]
    assert.equal(eye,row.centre)
    assert.ok(frustum.containsPoint(eye.clone().addScaledVector(row.direction,-1)))
    assert.ok(!frustum.containsPoint(eye.clone().addScaledVector(row.direction,.5)))
    contacts.visible=true
    prepared=row
  }
  renderer.render=(scene,camera)=>{
    assert.equal(contacts.visible,false)
    assert.equal(prepared.camera,camera)
    frame++
    prepared=null
  }
  windowLight(false).bake(renderer,scene,populate)
  assert.equal(contacts.visible,true)
  assert.equal(frame,rows.length)
  restored()
})

test('recess window projects the original slant of sunlight into the aisle', () => {
  const row=rows.find(r=>r.classroom && r.centre.x===130.645 && Math.abs(r.floor-5.768)<.001)
  const direction=new T.Vector3(.584,.427,-1).normalize()
  assert.ok(row.direction.distanceTo(direction)<1e-6)
  const chair=new T.Vector3(129.2,6.48,-87.75)
  const ground=chair.clone().addScaledVector(direction,(row.floor-chair.y)/direction.y)
  const fromChair=chair.clone().applyMatrix4(row.matrix)
  const fromGround=ground.clone().applyMatrix4(row.matrix)
  assert.ok(Math.abs(fromChair.x)<1 && Math.abs(fromChair.y)<1)
  assert.ok(Math.abs(fromChair.x-fromGround.x)<1e-6)
  assert.ok(Math.abs(fromChair.y-fromGround.y)<1e-6)
  assert.ok(fromChair.z < fromGround.z)
})

test('the two high pool windows project onto the water before the far deck', () => {
  const openings = rows.filter(r => r.pool)
  assert.equal(openings.length, 1)
  const [pane] = openings
  assert.ok(pane.centre.y - pane.height/2 > 5.8)
  assert.ok(pane.centre.y + pane.height/2 < 8.7)
  assert.ok(pane.floor <= waterY)
  // Follow light from both sides of the pier through the cells used by
  // the shaft pass, floating particles, and the final surface shader.
  for (const x of [140.01, 141.83, 144.26, 147.74, 149.15]) {
    const opening = pane.centre.clone().setX(x)
    const water = opening.clone().addScaledVector(pane.direction,
      (waterY - opening.y)/pane.direction.y)
    assert.ok(inPool(water.x, water.z))
    for (let j=1; j<=32; j++) {
      const p = opening.clone().lerp(water, j/32)
      assert.ok(candidates(p.x,p.y,p.z).includes(pane))
      const uv = p.applyMatrix4(pane.matrix)
      assert.ok(Math.max(Math.abs(uv.x), Math.abs(uv.y), Math.abs(uv.z)) < 1)
    }
    assert.ok(!candidates(water.x,10.1,water.z).includes(pane))
  }
})

test('highlight buffers follow the active canvas across odd resizes and touch scaling', () => {
  for (const compact of [false, true]) {
    const quad = {}, graded = new T.WebGLRenderTarget(), pixel = {value:new T.Vector2()}
    const finish = bloom(quad, new T.OrthographicCamera(), '', graded, pixel, compact)
    for (const [w,h] of [[1280,720],[847,391],[391,847]]) {
      graded.setSize(w,h)
      pixel.value.set(1/w,1/h)
      const passes=[]
      let current=graded
      finish({
        setRenderTarget(t) { current=t },
        render({material:m}) {
          // Never sample the same render target currently being drawn.
          for (const {value} of Object.values(m.uniforms)) {
            if (value?.isTexture && current) assert.notEqual(value,current.texture)
          }
          if (m.uniforms.extract) {
            assert.equal(m.uniforms.image.value,passes.length ? passes.at(-1).texture : graded.texture)
            assert.equal(m.uniforms.extract.value,passes.length===0)
          }
          if (!current) {
            assert.equal(m.uniforms.tDiffuse.value,graded.texture)
            assert.equal(m.uniforms.resolution,pixel)
            assert.equal(m.uniforms.diffusion.value,passes.at(-1).texture)
          }
          passes.push(current)
        },
      },new T.Vector2(w,h))
      const scale=compact ? 3 : 2
      assert.equal(passes[0].width,Math.ceil(w/scale))
      assert.equal(passes.at(-2).height,Math.ceil(h/(2*scale)))
      assert.equal(passes.at(-1),null)
    }
  }
})
