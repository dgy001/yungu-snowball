import {bark as cedarBark,ridge} from './festivalMaterials.js'
import * as T from 'three'
import {paths,clearings,cabins} from './festivalPaths.js'
import {dice,mesh,surface,smooth} from './festivalTree.js'
const {sin,cos,PI}=Math
const up=new T.Vector3(0,1,0)

// The same strips used for movement form the top of each branch. Extend
// their undersides into the trunk with load-bearing roots and splintered ribs.
export function village(parent,lights,relief,leaf) {
  const scene=new T.Group(),rnd=dice(518225)
  parent.add(scene)
  const box=new T.BoxGeometry(),log=new T.CylinderGeometry(.86,1,1,9)
  const warm=new T.MeshBasicMaterial({color:0xffdf91})
  warm.color.multiplyScalar(2.45)
  const cedar=new T.MeshLambertMaterial({side:T.DoubleSide,emissive:0x0c0a0c})
  const bins=new Map(),temp=new T.Object3D()
  function part(geo,mat,color,p,scale,rotation){
    const key=geo.uuid+mat.uuid
    if(!bins.has(key))bins.set(key,{geo,mat,batch:[]})
    temp.position.set(...p);temp.scale.set(...scale)
    if(rotation.isQuaternion)temp.quaternion.copy(rotation)
    else temp.rotation.set(...rotation,'YXZ')
    temp.updateMatrix()
    bins.get(key).batch.push([temp.matrix.clone(),new T.Color(color)])
  }
  const timber=0x70432c,ink=0x392720,rime=0xb2c6d4
  function stick(a,b,r,color=timber,mat=cedar){
    const d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),l=d.length()
    const q=new T.Quaternion().setFromUnitVectors(up,d.normalize())
    part(log,mat,color,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],[r,l+.05*r,r],q)
  }
  function lamp(x,y,z,r=.087){
    part(log,cedar,ink,[x,y+.143,z],[r*1.41,.055,r*1.41],[0,0,0])
    part(log,warm,0xffffff,[x,y,z],[r,.251,r],[0,0,0])
    part(box,cedar,rime,[x,y+.185,z],[r*2.16,.046,r*2.16],[0,.16,0])
    lights.push([x,y,z,r*1.63,.65,0])
  }
  const rock=[],c=[],idx=[],uv=[],p=[],d=[],face=[],tex=[]
  function deck(q,u,v,f=.7) {
    p.push(q.x,q.y-.008,q.z)
    const n=.87+.24*rnd()
    d.push((.156+.37*f)*n,(.097+.42*f)*n,(.065+.52*f)*n)
    tex.push(u,v)
    return p.length/3-1
  }
  function bark(x,y,z,u,v,f) {
    rock.push(x,y,z);uv.push(u,v)
    const m=f*(.7+rnd()*.48)
    c.push(.93*m,.76*m,.55*m)
    return rock.length/3-1
  }
  function pipe(points,w,shade=1) {
    const n=13
    let last=null
    for(let i=0;i<points.length;i++){
      const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(i+1,points.length-1)]
      const dir=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
      let x=last?last.clone():new T.Vector3(.69,.07,.68)
      x.addScaledVector(dir,-x.dot(dir)).normalize()
      const z=new T.Vector3().crossVectors(dir,x);last=x
      const t=i/(points.length-1),r=w*(1-.75*t**1.3)
      for(let k=0;k<=n;k++){
        const a=k/n*2*PI
        const v=x.clone().multiplyScalar(cos(a)).addScaledVector(z,sin(a))
        const h=r*(.98+.106*sin(5*a+3*t)+.062*cos(3*a-4*t))
        const j=bark(p[0]+h*v.x,p[1]+h*v.y,p[2]+h*v.z,3*k/n,.58*i,shade*(.7+v.y*.29+.2*cos(a*5)))
        if(k&&i)idx.push(j-n-2,j-n-1,j,j-n-2,j,j-1)
      }
    }
  }
  for(const {kind,route,depth} of paths){
    let prior,walk=0
    const rim=kind==='limb'
    const rails=[null,null]
    for(let i=0;i<route.length;i++){
      const a=route[i]
      if(prior)walk+=Math.hypot(a.x-prior.x,a.z-prior.z)
      const along=walk*.18
      const j=deck(a.left,0,along,.76)
      deck(a.right,1,along,.76)
      if(i)face.push(j-2,j-1,j,j,j-1,j+1)
      for(let k=0;k<=12;k++){
        const t=k*PI/12
        const h=Math.sin(t)
        const w=a.w*cos(t)*(1+h*(.06+.11*sin(k*5+i*.67)))
        const y=a.y-.015-h*depth*(1+.161*sin(k*5+i*.45)+.061*rnd())
        const q=bark(a.x+w*a.nx,y,a.z+w*a.nz,k*.15,along,.84-.32*h+.23*sin(k*3))
        if(i&&k)idx.push(q-14,q-13,q,q-14,q,q-1)
      }
      if(i%4===0||i===route.length-1){
        for(let side=0;side<=1;side++){
          const q=side?a.right:a.left
          // Leave the joins open. A rail across a landing incorrectly
          // tells the player that an otherwise continuous path is closed.
          const opening=clearings.some(p=>Math.abs(p.y-a.y)<1.36&&
            Math.hypot(p.x-a.x,p.z-a.z)<Math.max(3.89,p.r+.1))
          if(opening){rails[side]=null;continue}
          const s=[q.x,q.y+.63,q.z]
          if(rails[side])stick(rails[side],s,.038,0x815537)
          rails[side]=s
          stick([q.x,q.y-.24,q.z],[q.x,q.y+.77,q.z],.084,ink)
          if(i%8===0||kind==='root')lamp(q.x,q.y+.84,q.z,.077)
        }
      }
      if((kind==='vine'||kind==='girdle')&&i%7===0){
        const r=Math.hypot(a.x,a.z),u=a.x/r,v=a.z/r
        pipe(Array.from({length:10},(_,k)=>{
          const t=k/9,b=r*(.5+.55*t)
          return [b*u+v*1.3*sin(t*PI),a.y-1.11-6.8*(1-t)**1.61,b*v-u*1.3*sin(t*PI)]
        }),1.94)
      }
      if(rim&&i===0){
        const end=route.at(-1)
        pipe(Array.from({length:18},(_,j)=>{
          const t=j/17,f=.5+.46*t
          return [a.x*(1-f)+end.x*f,end.y-2-3*(1-t)**2,a.z*(1-f)+end.z*f]
        }),2.25)
      }
      prior=a
    }
  }
  for(const o of clearings){
    const base=deck(o,.5,.5,.18)
    for(let i=0;i<=o.rim.length;i++){
      const a=o.rim[i%o.rim.length]
      const j=deck(a,.5+(a.x-o.x)/o.r*.5,.5+(a.z-o.z)/o.r*.5,.92)
      // Keep junctions and their root approaches open.
      p[3*j+1]+=.027
      if(i)face.push(base,j-1,j)
      for(let k=0;k<=6;k++){
        const f=1-(k/6)**2.4
        const q=bark(o.x+(a.x-o.x)*f,o.y-.02-(k/6)*o.r*.59,o.z+(a.z-o.z)*f,i*.21,k*.15,1-.12*k)
        if(i&&k)idx.push(q-8,q-7,q,q-8,q,q-1)
      }
      if(o.r>5&&i%5===0&&Math.hypot(a.x,a.z)>Math.hypot(o.x,o.z)-2.6){
        stick([a.x,a.y-.21,a.z],[a.x,a.y+.9,a.z],.109,ink)
        lamp(a.x,a.y+.96,a.z,.103)
      }
    }
  }
  const needles=[],needlesUV=[],needleColor=[],ni=[]
  function spray(x,y,z,a,len,width,drop,shade){
    const dx=sin(a),dz=cos(a),k=needles.length/3
    for(let j=0;j<=2;j++)for(const side of [-1,1]){
      const f=j*.5,w=side*width*(1-f*.39)
      needles.push(x+dx*len*f+w*dz,y-drop*f-len*.126*sin(f*PI)+side*width*.31,z+dz*len*f-w*dx)
      needlesUV.push(.5+.5*side,f)
      const m=shade*(.57+.49*f)
      needleColor.push(m*.63,m*.97,m*.88)
      if(j&&side===1){
        const h=k+j*2
        ni.push(h-2,h-1,h,h,h-1,h+1)
      }
    }
  }
  const random=dice(4177)
  function fir(x,y,z,h){
    const n=h>12?91:46
    stick([x,y-.68,z],[x,y+h*.94,z],h*.041,0x472419)
    for(let k=0;k<n;k++){
      const f=k/n,l=(1-f)*h*(.38+random()*.44)+.085
      const a=k*2.39996
      spray(x,y+f*h,z,a,l,l*.45,l*(.15+random()*.33)-.041*h,.62+random()*.98)
    }
  }
  for(const o of clearings){
    if(o.r<5)continue
    const a=Math.atan2(o.x,o.z)
    for(let j=0;j<12;j++){
      const b=a+(j%2?1:-1)*(.99+random()*.93),r=o.r*(.86+.18*random())
      const x=o.x+r*sin(b),z=o.z+r*cos(b)
      fir(x,o.y-.21,z,2.41+random()*4.12)
    }
    for(let j=0;j<234;j++){
      const u=random()*6.28,x=o.x+o.r*.96*sin(u),z=o.z+o.r*.96*cos(u)
      const len=.41+random()*3.19
      spray(x,o.y-.087-random(),z,u,len,.59*len,len*(.7+random()),.36+random()*.85)
      if(j%3===0)lights.push([x+.26*sin(u),o.y-1.24-random()*1.84,z+.26*cos(u),.043,.66,0])
    }
  }
  mesh(scene,surface(needles,ni,needleColor,needlesUV),new T.MeshLambertMaterial({
    side:T.DoubleSide,map:leaf,vertexColors:true,alphaTest:.34,emissive:0x031611,fog:false}),false)

  // Heavy buttresses and loose cords taper into the fractured turf.
  for(let i=0;i<19;i++){
    const a=2*PI*i/19+.094*rnd(),r=14.4+rnd()*10.23,h=5+16*rnd()
    if(Math.abs(sin(a))<.27)continue
    // Keep the central arena open on foot beyond the low root tips.
    pipe(Array.from({length:18},(_,k)=>{
      const t=k/17,d=8.4+(r-8.4)*t,dir=a+.071*sin(6*t+i)
      return [d*sin(dir),-1.46+h*(1-t)**5.5,d*cos(dir)]
    }),1.63+rnd()*.6)
  }
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96,fog:false,
    map:cedarBark,normalMap:ridge,emissive:0x090807})
  mesh(scene,surface(rock,idx,c,uv),material,false)
  const floor=new T.MeshStandardMaterial({vertexColors:true,roughness:.92,side:T.DoubleSide,
    bumpMap:relief,bumpScale:1.12,emissive:0x12141c})
  floor.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 grain=texture2D(bumpMap,vBumpMapUv).rgb;
    float drift=abs(vBumpMapUv.x-.5)*1.54+grain.b*.63;
    vec3 wood=vec3(.18,.095,.055)*(.32+1.21*grain.r);
    vec3 frost=diffuseColor.rgb*(.76+.47*grain.g);
    diffuseColor.rgb=mix(wood,frost,smoothstep(.311,.76,drift));
    diffuseColor.rgb*=.52+.67*grain.r;
  `)
  mesh(scene,surface(p,face,d,tex),floor,false)
  // Open gable porches. Wooden ribs, window muntins, seats, amber sconces
  // and the snow cap are batched by material instead of making per-house lights.
  for(const {x,y,z,a} of cabins){
    const to=(u,v,w)=>[x+cos(a)*u+sin(a)*w,y+v,z-sin(a)*u+cos(a)*w]
    const plank=(u,v,w,h,b,l,col=timber,tilt=0,lit=false)=>
      part(box,lit?warm:cedar,col,to(u,v,w),[h,b,l],[0,a,tilt])
    for(const sign of [-1,1]){
      const r=sign
      for(let k=0;k<11;k++){
        for(const j of [-1,1]){
          if(k>=4&&k<9)plank(r*2.67,.119+k*.24,j*2.08,.22,.235,.99,k%2?timber:0x663524)
        }
        if(k<4||k>=9)plank(r*2.67,.119+k*.24,0,.22,.235,5.12,k%2?timber:0x663524)
      }
      for(const w of [-2.43,-.86,.86,2.43])plank(r*2.67,1.34,w,.27,2.71,.114,ink)
      plank(r*2.68,1.54,0,.246,.072,4.45)
      plank(r*2.26,.48,.34,.56,.122,3.48,0x925e38)
      for(const w of [-1.21,1.8])plank(r*2.26,.25,w,.51,.51,.102)
      plank(r*1.61,3.75,0,4.27,.294,6.62,0x311d1a,-r*.687)
      plank(r*1.61,3.937,0,4.29,.152,6.61,rime,-r*.687)
      for(const w of [-3.13,0,2.61])plank(r*1.46,3.63,w,3.89,.22,.17,timber,-r*.687)
      for(const w of [-2.7,.1,2.19])lamp(...to(r*2.47,1.99,w),.124)
      for(let i=0;i<12;i++){
        const f=i/12,q=to(r*f*3.17,4.96-2.61*f,-3.36)
        part(log,warm,i%4?0xffc669:0xff5235,q,[.05,.111,.05],[0,0,0])
        lights.push([...q,.089,.56,0])
      }
      plank(r*1.52,.72,2.46,1.65,1.21,.11,0x97442d)
      for(const u of [.68,1.61,2.54])plank(r*u,1.9,2.52,.091,2.46,.21,ink)
    }
    for(let k=0;k<4;k++)plank(0,k*.21+.105,2.56,5.43,.204,.19)
    for(let k=0;k<10;k++)plank(0,2.65+k*.219,2.56,5.42-.481*k,.213,.18)
    for(const v of [.88,1.65,2.48])plank(0,v,2.5,5.28,.095,.216)
    // Exposed ridge, battens and a cluster of split logs at the porch.
    for(let k=0;k<8;k++){
      const w=-3.2+.896*k
      for(const r of [-1,1])plank(r*1.61,4.016,w,4.29,.052,.13,0xe8ecec,-r*.687)
    }
    plank(0,5.31,0,.223,.18,6.77,ink)
    plank(-1.76,4.68,1.25,.56,2.76,.57,0x65433b)
    plank(-1.76,6.07,1.25,.74,.112,.73,rime)
    for(let k=0;k<9;k++){
      const h=k%3,v=Math.floor(k/3)
      stick(to(1.24+.217*h,.095+.185*v,1.32),to(1.24+.217*h,.095+.185*v,2.26),.113,0x97582d)
    }
    plank(0,2.48,-2.53,5.56,.27,.34,ink)
    plank(0,3.57,-.56,.071,1.78,.079,ink)
    plank(0,2.68,-.56,.43,.66,.43,0xffcd86,0,true)
    lamp(...to(0,2.51,-.56),.22)
  }
  for(const {geo,mat,batch} of bins.values()){
    const obj=new T.InstancedMesh(geo,mat,batch.length)
    batch.forEach(([m,col],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,col)})
    obj.receiveShadow=true
    scene.add(obj)
  }
  return (time,top)=>{
    const v=smooth(100.,199.,top)
    scene.visible=v>.001
    scene.scale.x=scene.scale.z=.098+.902*v
    scene.position.y=-5.4*(1-v)
  }
}
