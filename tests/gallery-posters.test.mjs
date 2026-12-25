import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {BufferGeometry, BufferAttribute, Mesh, Group} from 'three'
import {separateBoards} from '../map/dining/displayAisle.js'

// Exercise both GLB sources. CampusArt has no _finish and would be missed
// by an architecture-only selection, leaving a print in the door opening.
function load(path,name){
  const bytes=readFileSync(new URL('../map/'+path,import.meta.url))
  const n=bytes.readUInt32LE(12)
  const g=JSON.parse(bytes.toString('utf8',20,20+n))
  const {POSITION}=g.meshes.find(m=>m.name===name).primitives[0].attributes
  const a=g.accessors[POSITION],v=g.bufferViews[a.bufferView]
  assert.equal(a.componentType,5126)
  assert.equal(v.byteStride??12,12)
  const pos=new Float32Array(bytes.buffer,bytes.byteOffset+n+28+(v.byteOffset||0)+(a.byteOffset||0),3*a.count)
  const m=new Mesh(new BufferGeometry().setAttribute('position',new BufferAttribute(pos.slice(),3)))
  m.name=name
  return m
}
test('posters and frames move together at the dining doors without modifying any neighbouring vertices',()=>{
  const g=new Group()
  g.add(load('base/core.glb','CampusArt'),load('dining/hall.glb','Campus203'))
  const before=g.children.map(m=>m.geometry.attributes.position.array.slice())
  separateBoards(g)
  for(const [j,m]of g.children.entries()){
    const array=m.geometry.attributes.position.array
    const counts=[0,0]
    for(let i=0;i<array.length;i+=3){
      if(before[j][i+2]===array[i+2])continue
      const x=array[i],y=array[i+1],z=array[i+2]
      assert.ok(before[j][i]>=74.92&&before[j][i]<=75.31&&y>0&&y<2.28)
      assert.ok(Math.abs(x-before[j][i]-.27)<.00001)
      const side=z< -88?0:1
      const delta=z-[-89.185,-86.535][side]
      assert.ok(Math.abs(delta)<(j?.503:.418))
      assert.ok(Math.abs(delta-(before[j][i+2]-[-88.4565,-87.2865][side]))<.00001)
      for(const centre of [-90.485,-87.86,-85.235])assert.ok(Math.abs(z-centre)>.79)
      counts[side]++
    }
    assert.deepEqual(counts,j?[126,126]:[6,6])
  }
})

import {alignReturnUnits} from '../map/dining/cabinetMeshes.js'
import {returnX,returnScale,returnZ,originalX,oldReturnZ} from '../map/dining/hallPlan.js'
test('each return unit moves with its original door and guide rails, leaving the chairs untouched',()=>{
  const group=new Group()
  group.add(load('dining/hall.glb','Campus203'),load('dining/hall.glb','CampusDining'))
  const saved=group.children.map(m=>m.geometry.attributes.position.array.slice())
  alignReturnUnits(group)
  for(const [j,m]of group.children.entries()){
    const was=saved[j],now=m.geometry.attributes.position.array
    const counts=[0,0,0,0]
    for(let i=0;i<now.length;i+=3){
      assert.equal(now[i+1],was[i+1])
      if(now[i]===was[i]){if(now[i+2]!==was[i+2])assert.fail('changed table');continue}
      const slot=originalX.findIndex(x=>Math.abs(x-was[i])<.78)
      assert.ok(slot>=0)
      assert.ok(Math.abs(now[i]-returnX[slot]-(was[i]-originalX[slot])*returnScale(returnX[slot]))<.00001)
      assert.ok(Math.abs(now[i+2]-returnZ-was[i+2]+oldReturnZ(slot))<.00001)
      assert.ok(was[i+1]>(j?.869:.005)&&was[i+1]<(j?.911:1.332))
      counts[slot]++
    }
    assert.deepEqual(counts,Array(4).fill(j?36:156))
  }
})
