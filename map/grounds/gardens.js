import * as T from 'three'
import gardenURL from './garden.webp'
import packed from './garden.bin'

// Full indexed plants from the model share 18 source geometries. The far
// pass uses baked elevation and canopy views of each of those very plants.
function distant(lo,hi,tile){
  const pos=[],uv=[],ix=[],axes=[[0,2,1],[1,2,0],[0,1,2]]
  for(const [k,[a,b,c]] of axes.entries()){
    const first=pos.length/3
    for(const [u,v] of [[0,0],[1,0],[0,1],[1,1]]){
      const q=[0,0,0]
      q[a]=(u?hi:lo)[a]
      q[b]=(v?hi:lo)[b]
      q[c]=lo[c]+(hi[c]-lo[c])*(k===2?.636:.5)
      pos.push(...q)
      uv.push((tile%8+.008+.984*u)/8,1-(3*Math.floor(tile/8)+k+.008+.984*(1-v))/9)
    }
    ix.push(first,first+1,first+2,first+2,first+1,first+3)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ix)
  return geo
}
function live(lo,hi,parts){
  let count=0,total=0
  for(const {vertices,faces} of parts){count+=vertices;total+=faces}
  const p=new Float32Array(count*3),color=new Uint8Array(count*3)
  const ix=count>65535?new Uint32Array(total*3):new Uint16Array(total*3)
  let base=0,index=0
  const ice=new T.Color('#deeced'),rgb=new T.Color()
  for(const {v,t,wood,paint,vertices} of parts){
    for(let i=0;i<vertices;i++){
      const dst=(base+i)*3,src=i*3
      for(let k=0;k<3;k++)p[dst+k]=lo[k]+(hi[k]-lo[k])*v[src+k]/65535
      const h=v[src+2]/65535
      const r=Math.hypot(v[src]/65535-.5,v[src+1]/65535-.5,h-.52)
      const snow=wood?0:Math.min(.86,Math.max(0,1.45*h+.44*r-.785))
      rgb.copy(paint).lerp(ice,snow).multiplyScalar(wood?.76+.34*h:.57+.61*r+.28*h)
      color[dst]=Math.min(255,255*rgb.r)
      color[dst+1]=Math.min(255,255*rgb.g)
      color[dst+2]=Math.min(255,255*rgb.b)
    }
    for(let j=0;j<t.length;j++)ix[index++]=base+t[j]
    base+=vertices
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3))
  geo.setAttribute('color',new T.BufferAttribute(color,3,true))
  geo.setIndex(new T.BufferAttribute(ix,1))
  geo.computeVertexNormals()
  return geo
}
export async function gardens(scene){
  const [image,bytes]=await Promise.all([
    new T.TextureLoader().loadAsync(gardenURL),
    new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  ])
  image.colorSpace=T.SRGBColorSpace
  image.anisotropy=4
  const nearMaterial=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
  const farMaterial=new T.MeshLambertMaterial({map:image,alphaTest:.41,side:T.DoubleSide})
  const data=new DataView(bytes)
  let cursor=0
  const u32=()=>{cursor+=4;return data.getUint32(cursor-4,true)}
  const f32=()=>{cursor+=4;return data.getFloat32(cursor-4,true)}
  const data16=n=>{const a=new Uint16Array(bytes,cursor,n);cursor+=n*2;return a}
  const types=u32(),families=[]
  for(let k=0;k<types;k++){
    const amount=u32(),num=u32(),lo=[f32(),f32(),f32()],hi=[f32(),f32(),f32()]
    const pt=new T.Vector3(f32(),f32(),f32())
    const group=[]
    for(let j=0;j<amount;j++){
      const pose=new T.Matrix4().set(...Array.from({length:12},f32),0,0,0,1)
      const c=pt.clone().applyMatrix4(pose),height=(hi[2]-lo[2])*pose.elements[9]
      const radius=Math.max(.92,height*.73)
      group.push({pose,ball:new T.Sphere(c,radius),range:height>3?8.2:5.3})
    }
    const parts=[]
    for(let j=0;j<num;j++){
      const vertices=u32(),faces=u32(),rgb=u32()
      const paint=new T.Color().setRGB((rgb&255)/255,((rgb>>8)&255)/255,((rgb>>16)&255)/255,T.SRGBColorSpace)
      parts.push({vertices,faces,paint,wood:rgb>>>24,v:data16(vertices*3),t:data16(faces*3)})
    }
    function instances(geometry,mat){
      const mesh=new T.InstancedMesh(geometry,mat,amount)
      mesh.frustumCulled=false
      mesh.receiveShadow=true
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
      scene.add(mesh)
      return mesh
    }
    const far=instances(distant(lo,hi,k),farMaterial)
    far.castShadow=true
    families.push({far,group,near:null,create:()=>instances(live(lo,hi,parts),nearMaterial)})
  }
  if(cursor!==bytes.byteLength)throw Error('Garden geometry is incomplete')
  return (p,frustum)=>{
    for(const family of families){
      let a=0,b=0
      for(const {pose,ball,range} of family.group){
        const d=p.distanceToSquared(ball.center)
        if(d>305*305)continue
        if(d<range*range && frustum.intersectsSphere(ball)){
          family.near??=family.create()
          family.near.setMatrixAt(a++,pose)
        }else if(d<38*38||frustum.intersectsSphere(ball)){
          family.far.setMatrixAt(b++,pose)
        }
      }
      if(family.near){
        family.near.count=a
        family.near.visible=a>0
        family.near.instanceMatrix.needsUpdate=a>0
      }
      family.far.count=b
      family.far.visible=b>0
      family.far.instanceMatrix.needsUpdate=b>0
    }
  }
}
