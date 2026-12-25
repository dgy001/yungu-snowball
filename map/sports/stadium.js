import * as T from 'three'
import { startNumbers } from './laneMarks.js'
import lanes from './lanes.bin'

// Only the old stand graphics remain on their original axes. Preserve the
// gameplay nets as a group, registered to the pitch and its painted lines.
export async function surveyStadium(root) {
  const replaced = []
  const oldGround = new Set(['Track','Lawn','Turf','Lanes','Apron','PitchLines','Field_Structures','Field_Stand'])
  root.traverse(o=>{
    if(!o.isMesh) return
    if(oldGround.has(o.name)) replaced.push(o)
    if(o.name.startsWith('Field_Sign_') && parseInt(o.name.substring(11))>=85) replaced.push(o)
    if(o.name==='Goals') {
      o.geometry.scale(.8625,1,1)
      o.geometry.translate(5.5,0,0)
      o.geometry.computeBoundingSphere()
      o.geometry.computeBoundingBox()
    }
  })
  if (!replaced.some(m=>m.name==='Track')) throw Error('Missing track base')
  for(const m of replaced) m.removeFromParent()
  root.userData.trees=[]
  startNumbers(root)
  const stream = new Blob([lanes]).stream().pipeThrough(new DecompressionStream('gzip'))
  const raw = await new Response(stream).arrayBuffer()
  const view = new DataView(raw)
  for(let pos=0;pos<raw.byteLength;) {
    const kind=view.getUint32(pos,true), n=view.getUint32(pos+4,true)
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(raw,pos+8,n*3),3))
    geo.setAttribute('sport',new T.Uint8BufferAttribute(new Uint8Array(n).fill(kind),1))
    geo.computeVertexNormals()
    const m=new T.Mesh(geo)
    m.name='StadiumPaint'+kind
    m.receiveShadow=true
    root.add(m)
    pos+=8+12*n
  }
}
