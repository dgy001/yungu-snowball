// Run node tools/bake-envelopes.mjs after a new building export.
// Purely geometric: no authored viewpoints or textures baked into the distances.
import {readFileSync,writeFileSync} from 'node:fs'
import {gunzipSync,gzipSync} from 'node:zlib'
import {pathToFileURL} from 'node:url'
import {liningMask,recovered} from '../map/residence/linings.js'

const sources = {
  rooms:'residence', linings:'residence', indoor:'sports', rain:'sports',
  grounds:'grounds', edges:'grounds', finishes:'grounds',
  teaching:'teaching', fixtures:'teaching',
}
// Retain the complete surfaces, including narrow end panels, vertical
// blinds, jambs and reveals which would fragment under a face-area test.
const dorm = new Set([0xb6b8b4,0xecece9,0x566065,0xe6e4df,0xb9aa93,0xbabdba,
  0xebe9e1,0xebebe4,0xc0aa8e,0xd6d6cd,0xcacac4,0xe3e4de,0xe5e3db,0xe4e5e0,
  0x25282a,0xa6a8a2,0xbbc1bc,0xb6b4ad,0x649296,0xe7eae6])
const plaster = new Set([0xe5e3db,0xe5e4de,0xe1e0d9,0x495052])

function retain(name,rgb,area,span,faces,surface) {
  const density=area/faces
  if(name==='linings')return plaster.has(rgb)
  if(name==='rooms')return dorm.has(rgb) ||
    (area>.46 && span>.65 && density>.046) ||
    (area>3.1 && span>1.5 && density>.018) ||
    (rgb===0xa99f90 && surface>.004) ||
    (span>.46 && area>.30 && density>.021 && surface>.005)
  if(name==='teaching'||name==='indoor'||name==='fixtures')
    return (area>=.46 && span>.66 && density>.034) || (area>1.8 && span>1.4 && density>.011)
  if(name==='rain')return surface>.005 || (area>.33 && span>.86 && density>.009)
  if(name==='edges')return surface>.01 || (area>.23 && span>.52 && density>.012)
  return (area>.38 && span>1.1 && density>.012) || surface>.017
}

// Resolve connected components in the export's quantised coordinates. Never
// join nearby but distinct objects, nor keep isolated screws in a wall tier.
function select(name,id,bytes,offset,n,flags,copies) {
  const meta=offset+18*n
  const mask=name==='rooms'?liningMask(id,n,copies):null
  const scale=flags&16?.005:.001
  const parent=new Int32Array(n)
  const ids=[],rgb=[],vertex=new Map()
  function root(i){
    while(i!==parent[i]){
      parent[i]=parent[parent[i]]
      i=parent[i]
    }
    return i
  }
  for(let i=0;i<n;i++){
    const c=meta+7*i,color=bytes.readUIntBE(c,3)
    if(mask?.[i] || (name==='rooms' && copies===6 && recovered.has(color))) continue
    // This packet already uses the full building draw range.
    if(name==='rooms' && bytes[c+3]===16)return
    const face=ids.length
    ids.push(i);rgb.push(color);parent[face]=face
    for(let v=0;v<3;v++){
      const key=bytes.readUIntLE(offset+i*18+v*6,6)
      const prev=vertex.get(key)
      if(prev===undefined)vertex.set(key,face)
      else parent[root(face)]=root(prev)
    }
  }
  if(!ids.length)return
  const p=new Float64Array(9)
  const parts=new Map(),areas=new Float32Array(ids.length)
  for(let i=0;i<ids.length;i++){
    const r=root(i)
    if(!parts.has(r))parts.set(r,{lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity],n:0,area:0})
    const part=parts.get(r)
    for(let j=0;j<9;j++){
      const k=j%3,w=bytes.readInt16LE(offset+ids[i]*18+2*j)*scale
      p[j]=w
      part.lo[k]=Math.min(part.lo[k],w)
      part.hi[k]=Math.max(part.hi[k],w)
    }
    const a=p[3]-p[0],b=p[4]-p[1],c=p[5]-p[2],x=p[6]-p[0],y=p[7]-p[1],z=p[8]-p[2]
    areas[i]=Math.hypot(b*z-c*y,c*x-a*z,a*y-b*x)*.5
    part.area+=areas[i]
    part.n++
  }
  const bits=Buffer.alloc(Math.ceil(ids.length/8))
  let kept=0
  for(let i=0;i<ids.length;i++){
    const {lo,hi,area,n}=parts.get(root(i))
    const span=Math.max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2])
    if(retain(name,rgb[i],area,span,n,areas[i])){
      bits[i>>3]|=1<<(i&7)
      kept++
    }
  }
  if(!kept)return
  const header=Buffer.alloc(name.length+7)
  header[0]=name.length
  header.write(name,1,'ascii')
  header.writeUInt16LE(id,name.length+1)
  header.writeUInt32LE(ids.length,name.length+3)
  return {header,bits,kept}
}

export function bake(){
  const result=[Buffer.from('VOL1')],counts={}
  for(const [name,folder] of Object.entries(sources)){
    const b=gunzipSync(readFileSync(new URL('../map/'+folder+'/'+name+'.bin',import.meta.url)))
    const n=b.readUInt32LE(0)
    let p=4
    counts[name]=0
    for(let i=0;i<n;i++){
      const faces=b.readUInt32LE(p),flags=b[p+16],copies=b[p+17]
      p+=18+copies*4
      // Leave glass and below-grade groups to their own specialised passes.
      if((flags&6) && !(flags&33)){
        const record=select(name,i,b,p,faces,flags,copies)
        if(record){
          counts[name]+=record.kept*copies
          result.push(record.header,record.bits)
        }
      }
      p+=25*faces
    }
    if(p!==b.length)throw Error('Unexpected bay layout: '+name)
  }
  return {bytes:Buffer.concat(result),counts}
}

if(process.argv[1] && pathToFileURL(process.argv[1]).href===import.meta.url){
  const {bytes,counts}=bake()
  const dest=new URL('../map/grounds/envelopes.bin',import.meta.url)
  writeFileSync(dest,gzipSync(bytes,{level:9}))
  console.log('Indexed triangles by source:',counts)
}
