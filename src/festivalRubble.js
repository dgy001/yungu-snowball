import * as T from 'three'
import {X,Z,nx,nz,step,survey,subsidence,faults} from './festivalFaults.js'
import {earth,fibres} from './festivalMaterials.js'
import {trunkX} from './festivalPaths.js'
import {mesh,dice} from './festivalTree.js'

// Flatten the real lane and field markings once, not the grass. Their
// coordinates are then displaced with the sheared slabs under the paint.
function surveyPaint(scene) {
  const c=document.createElement('canvas')
  c.width=X*48;c.height=Z*48
  const ctx=c.getContext('2d')
  ctx.scale(24,24)
  ctx.translate(X-trunkX,Z)
  for(const kind of [5,7,8]){
    ctx.fillStyle=kind===5?'#f00':kind===7?'#0f0':'#f00'
    ctx.beginPath()
    scene.traverse(o=>{
      if(o.name!=='StadiumPaint'+kind)return
      const p=o.geometry.attributes.position.array
      for(let i=0;i<p.length;i+=9){
        ctx.moveTo(p[i],p[i+2]);ctx.lineTo(p[i+3],p[i+5]);ctx.lineTo(p[i+6],p[i+8]);ctx.closePath()
      }
    })
    ctx.fill()
  }
  // Hairline splits leave one edge of a plate and die out on the adjacent
  // slab. The blue channel is unused by the white and amber field lines.
  const random=dice(592781)
  ctx.lineJoin='bevel'
  ctx.lineCap='round'
  ctx.strokeStyle='#0000ff'
  const fissure=(x,z,u,v,w)=>{
    ctx.beginPath()
    ctx.moveTo(x,z)
    for(let j=0;j<7;j++){
      const d=(random()-.5)*.178
      x+=u/7+d*v
      z+=v/7-d*u
      ctx.lineTo(x,z)
    }
    ctx.lineWidth=w
    ctx.stroke()
  }
  for(const path of faults)for(let k=2;k<path.length;k+=3){
    const [x,z]=path[k],t=path[k-2]
    const a=Math.atan2(z-t[1],x-t[0])+(.84+random()*1.03)*(random()>.5?1:-1)
    const length=.86+random()**2*4.5,dx=Math.cos(a)*length,dz=Math.sin(a)*length
    fissure(x+trunkX,z,dx,dz,.032+.087*random())
    if(random()>.42)fissure(x+trunkX+dx*.51,z+dz*.51,dx*.28-dz*.46,dz*.35+dx*.43,.036)
  }
  const map=new T.CanvasTexture(c)
  map.flipY=false
  map.anisotropy=8
  return map
}
export function settledPitch(group,scene,turf){
  const {displace,damage,lateral}=survey()
  const verts=new Float32Array(nx*nz*3),uv=new Float32Array(nx*nz*2)
  const indices=new Uint32Array((nx-1)*(nz-1)*6)
  let q=0
  for(let i=0;i<nx*nz;i++){
    const x=i%nx*step-X,z=Math.floor(i/nx)*step-Z
    verts[3*i]=x
    verts[3*i+1]=.032+displace[i]
    verts[3*i+2]=z
    uv[2*i]=(x+X-lateral[2*i])/(X*2)
    uv[2*i+1]=(z+Z-lateral[2*i+1])/(Z*2)
    if(i%nx===nx-1||i>=nx*(nz-1))continue
    indices[q++]=i;indices[q++]=i+nx;indices[q++]=i+1
    indices[q++]=i+1;indices[q++]=i+nx;indices[q++]=i+nx+1
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(new T.BufferAttribute(indices,1))
  geo.setAttribute('position',new T.BufferAttribute(verts,3))
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setAttribute('sport',new T.BufferAttribute(damage,1))
  geo.computeVertexNormals()
  const map=surveyPaint(scene)
  const mat=turf.clone()
  mat.defines={...mat.defines,TORN_PITCH:1}
  mat.customProgramCacheKey=()=> 'settled-sports-field'
  mat.onBeforeCompile=(s,r)=>{
    turf.onBeforeCompile(s,r)
    s.uniforms.pitchLines={value:map}
    s.uniforms.faultSoil={value:earth}
    s.uniforms.strands={value:fibres}
  }
  const pitch=mesh(group,geo,mat,false)
  pitch.name='Settled pitch'
  pieces(group,mat)
  aggregate(group)
}

// Pieces of detached turf and blue track have a thin painted upper skin,
// dark fractured sides and an exposed underside. Each fragment samples the
// height of its own bank. Its shell stays close to the traversable surface.
function pieces(group,mat){
  const {displace,damage,lateral}=survey(),random=dice(8412)
  const p=[],uv=[],sport=[],index=[]
  const vertex=(x,y,z,w,dx,dz)=>{
    p.push(x,y,z)
    uv.push((x+X-dx)/(2*X),(z+Z-dz)/(2*Z))
    sport.push(w)
    return sport.length-1
  }
  const H=(x,z)=>.032+subsidence(x+trunkX,z)
  const samples=[]
  for(let i=0;i<displace.length;i++){
    if(damage[i]>.055 || displace[i]>.12)samples.push(i)
  }
  for(let j=0;j<7200;j++){
    const i=samples[Math.floor(samples.length*random())]
    const x=i%nx*step-X,z=Math.floor(i/nx)*step-Z
    const height=displace[i]+.032
    const size=.046+.693*random()**2.04
    if(Math.hypot(x,Math.max(0,Math.abs(z)-36.5)*.95)+size>33.09)continue
    if(Math.abs(x)<3.58 && Math.abs(Math.abs(z)-32)<6)continue
    const skin=height>.07 && random()>.28
    const tint=skin ? .013+.069*random() : .28+random()*.46
    const ux=lateral[2*i]+.39*(random()-.5)
    const uz=lateral[2*i+1]+.39*(random()-.5)
    const n=4+Math.floor(random()*3),a=random()*6.28
    const aspect=.38+random()*.64
    const slopeX=(H(x+.34,z)-H(x-.34,z))/.68+.51*(random()-.5)
    const slopeZ=(H(x,z+.34)-H(x,z-.34))/.68+.51*(random()-.5)
    const bed=height+Math.min(.194,size*(.13+.44*random()))
    const centre=vertex(x,bed,z,tint,ux,uz)
    for(let k=0;k<n;k++){
      const r=size*(.74+.54*random()),b=a+6.283*(k+.42*random())/n
      const u=r*Math.sin(b),v=r*Math.cos(b)*aspect
      const ground=H(x+u,z+v)
      const lip=Math.min(ground+.284,bed+u*slopeX+v*slopeZ-.106*r*random())
      vertex(x+u,lip,z+v,tint,ux,uz)
      vertex(x+u,lip,z+v,.27,ux,uz)
      vertex(x+u*.91,Math.min(ground-.03,lip-size*.54),z+v*.91,.57,ux,uz)
      const A=centre+1+3*k,B=centre+1+3*((k+1)%n)
      index.push(centre,A,B,A+1,A+2,B+1,B+1,A+2,B+2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(index)
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('sport',new T.Float32BufferAttribute(sport,1))
  geo.computeVertexNormals()
  mesh(group,geo,mat,false)
}

// Broken aggregate ranges from fine grains of rubber to lumps of frozen
// sub-base. The large pieces lean into the slope rather than floating.
function aggregate(group){
  const rnd=dice(27237),{damage,displace}=survey()
  const geo=new T.IcosahedronGeometry(1,0)
  const pos=geo.attributes.position
  const tint=[]
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const d=.81+.22*Math.sin(13*x+23*z+3*y)
    pos.setXYZ(i,x*d,y*(.8+.32*d),z*d)
    const tone=.46+.38*y+.21*d
    tint.push(tone,tone,tone)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({flatShading:true,roughness:1,vertexColors:true})
  const stones=new T.InstancedMesh(geo,mat,11600)
  const transform=new T.Object3D(),color=new T.Color()
  let j=0
  for(let i=0;i<damage.length && j<stones.count;i++){
    if(damage[i]<.014 && displace[i]<.055)continue
    if(rnd()>.132)continue
    const x=(i%nx)*step-X,z=Math.floor(i/nx)*step-Z
    if(Math.abs(x)<3.6 && Math.abs(Math.abs(z)-32)<6)continue
    const a=rnd(),sz=.037+.196*a*a*a
    const k=rnd()
    const dirt=k<.42 ? 0x674635 : k<.6 ? 0x846c59 : k<.8 ? 0x453730 : k<.91 ? 0x948477 : 0xbab3a2
    color.setHex(dirt).multiplyScalar(.75+.69*rnd())
    transform.position.set(x,.033+displace[i],z)
    transform.scale.set(sz*(.69+rnd()),sz*(.34+rnd()*.72),sz*.82)
    transform.rotation.set(.28-rnd()*.56,rnd()*6.28,rnd()*.73-.34)
    transform.updateMatrix()
    stones.setMatrixAt(j,transform.matrix)
    stones.setColorAt(j++,color)
  }
  stones.count=j
  stones.receiveShadow=true
  group.add(stones)
}
