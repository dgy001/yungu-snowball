// Pipe the finished ground-floor surfaces to foodLight.py. This is a build
// input only — the web game never ships the duplicate triangle stream.
import fs from 'node:fs'
import {Group,BufferGeometry,BufferAttribute,Mesh,BoxGeometry} from 'three'
import {separateBoards} from '../map/dining/displayAisle.js'
import {alignReturnUnits} from '../map/dining/cabinetMeshes.js'
import {alignDiningSets} from '../map/dining/entryClearance.js'
import {installServery} from '../map/dining/replaceServery.js'
import {hallVolumes} from '../map/dining/hallPlan.js'
import {applyGeometry} from '../src/architecture.js'
const root=new Group(),fit=new Group()
const read=p=>JSON.parse(fs.readFileSync(p,'utf8'))
function touches(a,b){
  return b[0]>69 && a[0]<136 && b[1]>.008 && a[1]<3.2 && b[2]>-100.6 && a[2]<-72.6
}
function layer(group,path){
  const src=fs.readFileSync(path),n=src.readUInt32LE(12)
  const glb=JSON.parse(src.toString('utf8',20,n+20))
  for(const item of glb.meshes){
    if(!item.name?.startsWith('Campus'))continue
    for(const part of item.primitives){
      const a=glb.accessors[part.attributes.POSITION],v=glb.bufferViews[a.bufferView]
      if(!touches(a.min,a.max))continue
      if(a.componentType!==5126||part.indices!=null||(v.byteStride??12)!==12)throw Error('Expected flat positions '+item.name)
      const data=new Float32Array(src.buffer,src.byteOffset+n+28+(v.byteOffset||0)+(a.byteOffset||0),a.count*3)
      // All source layers in the game carry absolute positions.
      const geo=new BufferGeometry()
      geo.setAttribute('position',new BufferAttribute(data,3))
      geo.setAttribute('_finish',new BufferAttribute(new Uint8Array(a.count),1))
      const m=new Mesh(geo)
      m.name=item.name
      group.add(m)
    }
  }
}
for(const file of Object.keys(read('tools/base.json')))layer(root,file)
layer(fit,'src/ygmodel/l1-servery.glb')
separateBoards(root)
alignReturnUnits(root)
alignDiningSets(root)
installServery(root,fit)
applyGeometry(root,read('map/dining/gallery-link.json').ops)
for(const {min,max} of hallVolumes()){
  const [x,y,z]=max.map((v,i)=>v-min[i])
  const b=new BoxGeometry(x,y,z).toNonIndexed()
  b.translate(min[0]+x/2,min[1]+y/2,min[2]+z/2)
  root.add(new Mesh(b))
}
root.traverse(m=>{
  if(!m.isMesh)return
  const p=m.geometry.attributes.position.array,out=[]
  for(let i=0;i<p.length;i+=9){
    if(Math.max(p[i+1],p[i+4],p[i+7])<.009||Math.min(p[i+1],p[i+4],p[i+7])>2.72||
       Math.max(p[i],p[i+3],p[i+6])<69||Math.min(p[i],p[i+3],p[i+6])>136||
       Math.max(p[i+2],p[i+5],p[i+8])< -100.6||Math.min(p[i+2],p[i+5],p[i+8])> -72.6)continue
    for(let j=i;j<i+9;j++)out.push(p[j])
  }
  if(out.length)process.stdout.write(Buffer.from(new Float32Array(out).buffer))
})
