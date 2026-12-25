// Run after tools/prepare.mjs when the campus shell changes. Nothing here
// is needed to play. Source of occlusion: the actual assembled campus, with
// patches applied and before distance culling. No camera or panorama baked in.
import {build} from 'esbuild'
import {mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {Vector3} from 'three'
import {volume} from '../map/grounds/glassField.js'

export async function loadShell(){
  const dir=mkdtempSync(join(tmpdir(),'campus-shell-'))
  const bundle=join(dir,'layout.mjs')
  try {
    await build({
      entryPoints:[fileURLToPath(new URL('../src/world.js',import.meta.url))],
      platform:'node',format:'esm',bundle:true,outfile:bundle,
      loader:{'.webp':'empty','.jpg':'empty','.png':'empty'},
      plugins:[{name:'geometry-only',setup(b){
        b.onLoad({filter:/\.(glb|bin)$/},({path})=>({
          contents:"import {readFileSync} from 'node:fs';import {gzipSync} from 'node:zlib';const raw=readFileSync("+JSON.stringify(path)+");export default "+(path.endsWith('.glb')?"gzipSync(raw,{level:0})":"raw")
        }))
        b.onLoad({filter:/campusPaper\.js$/},()=>({contents:'export function loadPaper(){};export function applyPaper(){}'}))
        b.onLoad({filter:/laneMarks\.js$/},()=>({contents:'export function startNumbers(){}'}))
      }}]
    })
    globalThis.self=globalThis
    globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
    const {loadCampus}=await import(pathToFileURL(bundle))
    const {scene}=await loadCampus({add(){}})
    scene.updateMatrixWorld(true)
    return scene
  }finally{
    rmSync(dir,{recursive:true,force:true})
  }
}

// Project a face onto its dominant plane. Wall and soffit silhouettes are
// recorded, never a window, a curtain, a tree or furniture hardware. Test
// four sub-texels per cell so that long, thin pieces survive diagonal cuts.
export function raster(scene,size,origin,cell) {
  const [w,h,d]=size, pitch=[1,w,w*h]
  const occupied=new Uint8Array(w*h*d)
  const t=[new Vector3(),new Vector3(),new Vector3()]
  const base=new Vector3(...origin)
  let faces=0
  function fill(a,b,c,u,v,r) {
    const x=a[u],y=a[v],z=a[r],i=b[u]-x,j=b[v]-y,k=c[u]-x,l=c[v]-y
    const q=1/(i*l-j*k),gain=b[r]-z,loss=c[r]-z
    const left=Math.max(0,Math.floor(Math.min(x,b[u],c[u]))),right=Math.min(size[u],Math.ceil(Math.max(x,b[u],c[u])))
    const top=Math.max(0,Math.floor(Math.min(y,b[v],c[v]))),end=Math.min(size[v],Math.ceil(Math.max(y,b[v],c[v])))
    if(left>=right||top>=end)return
    faces++
    for(let row=top+.25;row<end;row+=.5){
      const dy=row-y,offset=Math.floor(row)*pitch[v]
      for(let col=left+.25;col<right;col+=.5){
        const dx=col-x
        const s=(dx*l-dy*k)*q,f=(i*dy-j*dx)*q
        if(s<0||f<0||s+f>1)continue
        const depth=Math.floor(z+s*gain+f*loss)
        if(depth>=0&&depth<size[r])occupied[offset+Math.floor(col)*pitch[u]+depth*pitch[r]]=1
      }
    }
  }
  const v=new Vector3(),n=new Vector3(),a=[],b=[],c=[]
  scene.traverse(o=>{
    if(!o.isMesh||!o.name.startsWith('Campus')||o.name==='CampusArt')return
    const bay=o.userData.bay
    if(bay?.linen||bay?.trim||bay?.orchard||bay?.smallParts||bay?.underground)return
    const {position}=o.geometry.attributes, ix=o.geometry.index
    const count=ix?ix.count:position.count
    for(let i=0;i<count;i+=3){
      for(let j=0;j<3;j++)t[j].fromBufferAttribute(position,ix?ix.getX(i+j):i+j).applyMatrix4(o.matrixWorld)
      if(Math.max(t[0].y,t[1].y,t[2].y)<.45)continue
      n.subVectors(t[1],t[0]).cross(v.subVectors(t[2],t[0]))
      if(n.lengthSq()<.095)continue
      for(let j=0;j<3;j++)t[j].sub(base).multiplyScalar(1/cell)
      t[0].toArray(a);t[1].toArray(b);t[2].toArray(c)
      const x=Math.abs(n.x),y=Math.abs(n.y),z=Math.abs(n.z)
      if(y>=x&&y>=z)fill(a,b,c,0,2,1)
      else if(x>=z)fill(a,b,c,1,2,0)
      else fill(a,b,c,0,1,2)
    }
  })
  return {occupied,faces}
}

// Exact separable squared Euclidean transform on the voxel centres.
// Lower envelope of parabolas; the runtime samples a conservative distance
// from this field and never rebuilds the grid or uses a second camera.
export function distances(occupied,size,cell) {
  const [w,h,d]=size, n=Math.max(...size)
  const data=new Float32Array(occupied.length)
  for(let i=0;i<data.length;i++)data[i]=occupied[i]?0:1e6
  const sites=new Int32Array(n),edges=new Float64Array(n+1),line=new Float32Array(n)
  function filter(offset,step,count){
    let k=0
    sites[0]=0;edges[0]=-Infinity;edges[1]=Infinity
    for(let q=0;q<count;q++)line[q]=data[offset+step*q]
    for(let q=1;q<count;q++){
      let cross
      for(;;){
        const r=sites[k]
        cross=((line[q]+q*q)-(line[r]+r*r))/(2*(q-r))
        if(cross>edges[k])break
        k--
      }
      sites[++k]=q;edges[k]=cross;edges[k+1]=Infinity
    }
    k=0
    for(let q=0;q<count;q++){
      while(edges[k+1]<q)k++
      data[offset+step*q]=(q-sites[k])**2+line[sites[k]]
    }
  }
  for(let k=0;k<d;k++){
    for(let j=0;j<h;j++)filter(k*w*h+j*w,1,w)
    for(let i=0;i<w;i++)filter(k*w*h+i,w,h)
  }
  for(let j=0;j<h*w;j++)filter(j,w*h,d)
  const bytes=new Uint8Array(data.length)
  for(let i=0;i<bytes.length;i++)bytes[i]=Math.min(127,Math.floor(8*cell*Math.sqrt(data[i])))
  return bytes
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const scene=await loadShell()
  const {size,cell,origin}=volume
  const {occupied,faces}=raster(scene,size,origin,cell)
  const voxels=occupied.reduce((total,x)=>total+x,0)
  if(voxels<500000||faces<10000)throw Error('Incomplete campus shell')
  const bytes=distances(occupied,size,cell)
  const packed=gzipSync(bytes,{level:8})
  writeFileSync(new URL('../map/grounds/skyField.bin',import.meta.url),packed)
  console.log({faces,voxels,packed:packed.length})
}
