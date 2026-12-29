import {onVerge} from './outerRoads.js'
import {serviceTrees} from './perimeterPlan.js'
import {trees as gardenTrees} from './southPlan.js'
import { installFins } from './bridgeFinish.js'
import { treeLine } from './treeLine.js'
import * as T from 'three'
import { bankLine as shoreline } from './watercourse.js'
import { crowns, trunks } from './orchard.js'
import atlas from './leaves.webp'
import packed from './branches.bin'

// Use the same surveyed outline for the snow cut, the sloped bank and the ice.
// Triangulation in XZ avoids an additional texture read on every ground pixel.
export function floodplain(scene, ground) {
  const loop = shoreline.map(([x,z])=>new T.Vector2(x,z))
  const outer = [[-650,-772],[-650,628],[750,628],[750,-772]].map(([x,z])=>new T.Vector2(x,z))
  const triangles = T.ShapeUtils.triangulateShape(outer, [loop])
  const verts = [...outer, ...loop].flatMap(p=>[p.x,-.148,p.y])
  const ids = triangles.flatMap(([a,b,c])=>[a,c,b])
  for(let i=0;i<loop.length;i++){
    const tangent=loop[(i+1)%loop.length].clone().sub(loop[(i+loop.length-1)%loop.length]).normalize()
    const x=loop[i].x+tangent.y*1.27,z=loop[i].y-tangent.x*1.27
    const j=4+i, k=4+(i+1)%loop.length, n=loop.length
    verts.push(x,-.8,z)
    ids.push(j,k,k+n,j,k+n,j+n)
  }
  const span=new T.BufferGeometry()
  span.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  span.setAttribute('sport',new T.Uint8BufferAttribute(new Uint8Array(verts.length/3),1))
  span.setIndex(ids)
  span.computeVertexNormals()
  const snow=new T.Mesh(span,ground)
  snow.receiveShadow=true
  scene.add(snow)
  const ice=new T.BufferGeometry()
  const bed=loop.flatMap(p=>[p.x,-.798,p.y])
  const faces=T.ShapeUtils.triangulateShape(loop,[]).flatMap(([a,b,c])=>[a,c,b])
  ice.setAttribute('position',new T.Float32BufferAttribute(bed,3))
  ice.setAttribute('sport',new T.Uint8BufferAttribute(new Uint8Array(bed.length/3).fill(6),1))
  ice.setIndex(faces)
  ice.computeVertexNormals()
  const water=new T.Mesh(ice,ground)
  water.receiveShadow=true
  scene.add(water)
  return [snow,water]
}

const colours={1147:0xb38b63,1148:0x69856d,1149:0x638552,1150:0x779284,1151:0x78936e,816:0x728767,818:0x546f60,3:0x6a5648}
export function groves(scene) {
  installFins(scene)
  const leaves=new T.TextureLoader().load(atlas)
  leaves.colorSpace=T.SRGBColorSpace
  leaves.anisotropy=4
  const mat=new T.MeshLambertMaterial({map:leaves,alphaTest:.39,side:T.DoubleSide,vertexColors:true})
  const b=packed.slice().buffer, head=new Uint32Array(b), shapes=new Map()
  for(let i=0;i<head.length;){
    const kind=head[i++],count=head[i++], geo=new T.BufferGeometry()
    const stream=new T.InterleavedBuffer(new Float32Array(b,i*4,count*5),5)
    i+=count*5
    geo.setAttribute('position',new T.InterleavedBufferAttribute(stream,3,0))
    geo.setAttribute('uv',new T.InterleavedBufferAttribute(stream,2,3))
    const values=new Float32Array(count*3)
    const warm=new T.Color(colours[kind]), frost=new T.Color(0xe5eff2)
    // A frosted outer crown and a darker canopy interior, stable in both light settings.
    for(let j=0;j<count;j++) {
      const y=stream.array[j*5+1]+.5
      const sample=(Math.sin(Math.floor(j/6)*37.818)+1)*.5
      warm.clone().lerp(frost,kind===3?0:Math.max(0,y-.5)*(.21+sample*.72))
        .multiplyScalar(.58+.67*y+sample*.25).toArray(values,3*j)
    }
    geo.setAttribute('color',new T.BufferAttribute(values,3))
    geo.computeVertexNormals()
    shapes.set(kind,geo)
  }
  const lots=new Map()
  const plant=(kind,x,y,z,w,h,d,r)=>{
    const id=kind*10000+Math.floor(x/90)*20+Math.floor(z/90)
    if(!lots.has(id))lots.set(id,{kind,items:[]})
    const pose=new T.Matrix4().makeRotationY(r)
    pose.scale(new T.Vector3(w,h,d)).setPosition(x,y,z)
    lots.get(id).items.push(pose)
  }
  let cursor=0
  for(const [x,y,z,w,h,kind] of crowns) {
    const wild=kind===816||kind===818
    const [tx,tz]=wild?trunks[cursor++]:[x,z]
    if(!onVerge(tx,tz))continue
    const turn=Math.sin(tx*7+tz*3)*Math.PI
    if(wild){
      const top=y+h*.39
      plant(3,tx,top*.5-.1,tz,w*.62,top+.2,w*.62,turn)
    }
    plant(kind,x,y,z,w,h,w,turn)
  }
  for(const [kind,x,z,w,h,l,y] of treeLine){
    if(!onVerge(x,z))continue
    const turn=Math.sin(x*7+z*3)*Math.PI,top=y+h*.39
    plant(3,x,top*.5-.1,z,w*.62,top+.2,l*.62,turn)
    plant(kind,x,y,z,w,h,l,turn)
  }
  for(const [j,[x,z]] of serviceTrees.entries()){
    plant(j%3?816:818,x,4.13+.41*Math.sin(j*3.4),z,4.74,4.25,4.41,j*.94)
  }
  for(const [x,z,h,r] of gardenTrees) {
    const kind=Math.cos(x*73+z)>.12?818:816
    plant(kind,x,h*.747,z,2*r,h*.654,2*r,Math.sin(x+z)*2)
  }
  for(const {kind,items} of lots.values()){
    const m=new T.InstancedMesh(shapes.get(kind),mat,items.length)
    items.forEach((pose,j)=>m.setMatrixAt(j,pose))
    m.receiveShadow=true
    m.castShadow=kind>1000
    scene.add(m)
  }
}
