import {shoulder,extension,elevation} from './festival.js'
import {cambium,tendrils} from './festivalRoots.js'
import cluster from './solstice/silverFir.bin'
import {bark as timber, ridge, pine} from './festivalMaterials.js'
import {village} from './festivalVillage.js'
import * as T from 'three'

const {sin,cos,PI} = Math, turn=2*PI
export const starY = 452.7
export const smooth = (a,b,t) => {
  const f=Math.min(1,Math.max(0,(t-a)/(b-a)))
  return f*f*(3-2*f)
}
export function dice(s) {
  return () => ((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)
}
export function mesh(parent,geo,mat,cast=true) {
  const o=new T.Mesh(geo,mat)
  o.castShadow=cast
  o.receiveShadow=true
  parent.add(o)
  return o
}
export function surface(pos,idx,colors,uv) {
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  if (colors) g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  if (uv) g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if (idx) g.setIndex(idx)
  g.computeVertexNormals()
  return g
}
// The sampled positions and branch topology come from Fir Tree 01, tree A.
// Cluster positions have a 1/64 m step. Two independent visibility values
// represent exposure to the sun and to the diffuse upper hemisphere.
function conifer(parent,lights,rnd,phase){
  const info=new DataView(cluster.buffer,cluster.byteOffset,cluster.byteLength)
  const n=info.getUint32(0,true), m=info.getUint32(4,true), faces=info.getUint32(8,true)
  const crown=new T.Group()
  parent.add(crown)
  const p=new Float32Array(m*3)
  for(let k=0;k<m*3;k++)p[k]=info.getInt16(12+n*10+2*k,true)/64
  const index=new Uint16Array(faces)
  for(let i=0;i<faces;i++)index[i]=info.getUint16(12+n*10+m*6+2*i,true)
  const branches=new T.BufferGeometry()
  branches.setAttribute('position',new T.BufferAttribute(p,3))
  branches.setIndex(new T.BufferAttribute(index,1))
  branches.computeVertexNormals()
  const sprout=`
    uniform vec2 phase;
    vec3 emerge(vec3 pos,vec3 stem) {
      float d=length(stem.xz);
      float lengthwise=clamp((phase.x-stem.y+23.)/96.,0.,1.);
      float spread=smoothstep(0.,1.,lengthwise+smoothstep(391.,447.,phase.x));
      float weight=min(1.,d*.055);
      float hang=(1.-spread)*d*.29;
      vec3 world=pos;
      // Outlying needles must wait for their supporting bough to extend.
      float reach=smoothstep(80.,139.,phase.x);
      world.xz*=mix(.038,.159,reach)+mix(.49,.841,reach)*spread;
      world.y-=.5*hang*reach;
      world.y+=weight*(.34*sin(.093*stem.y+phase.y*1.31+stem.z*.068)
        +.19*sin(phase.y*1.73+stem.x*.104));
      world.xz*=1.+0.76*smoothstep(109.,252.,stem.y);
      world.y+=max(0.,world.y-${shoulder.toFixed(1)})*${extension-1};
      return world;
    }`
  const branch=mesh(crown,branches,new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{phase},
    vertexShader:sprout+`
    varying float key,showBranch;
    void main(){
      key=max(.0,dot(normal,normalize(vec3(1.,.47,.31))));
      showBranch=phase.x-position.y;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(emerge(position,position),1.);
    }`,
    fragmentShader:`varying float key,showBranch;
      void main(){
        if(showBranch<0.)discard;
        gl_FragColor=vec4(vec3(.044,.024,.013)*(.34+.92*key),1.);
        #include <colorspace_fragment>
      }`
  }),false)
  branch.frustumCulled=false
  const geo=new T.InstancedBufferGeometry()
  const points=[],tris=[],uv=[]
  for(let k=0;k<2;k++){
    const base=k*6
    for(let j=0;j<3;j++){
      for(let side of [-1,1]){
        const h=j*.5
        points.push(k?0:side,h,k?side:0)
        uv.push(.5+.5*side,h)
      }
      if(j){
        const v=base+j*2
        tris.push(v-2,v-1,v,v,v-1,v+1)
      }
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(tris)
  const place=[],sky=[]
  for(let i=0;i<n;i++){
    const k=i*10+12
    const x=info.getInt16(k,true)/64,y=info.getInt16(k+2,true)/64,z=info.getInt16(k+4,true)/64
    const r=Math.hypot(x,z),sun=info.getUint8(k+6),top=info.getUint8(k+7)
    for(let j=0;j<3;j++){
      if(j===1&&y>392.)continue
      if(j===2&&y>221.)continue
      const t=j===0?0:j===1?2.291:4.32
      const b=j===0?1:j===1?.93:1.12
      const u=(x*cos(t)+z*sin(t))*b,v=(z*cos(t)-x*sin(t))*b
      const h=j===0?y:j===1?y*.951+8.:y*.721+33.
      const e=info.getUint8(k+9)
      place.push(u,h,v,rnd()*6.283)
      sky.push(sun,top,info.getUint8(k+8),e)
      if(top>86 && r>10 && rnd()<.49){
        const w=rnd()
        lights.push([u*1.036,h-2.47,v*1.036,.61+.69*w**3,.22+rnd()*.68,0])
        if(w>.9)for(let j=0;j<4;j++)
          lights.push([u+.42*j,h-2-j*1.21,v+.19*j,.31,.39,0])
      }
    }
  }
  geo.setAttribute('stem',new T.InstancedBufferAttribute(new Float32Array(place),4))
  geo.setAttribute('light',new T.InstancedBufferAttribute(new Uint8Array(sky),4,true))
  const mat=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{phase,needles:{value:pine}},alphaToCoverage:false,
    vertexShader:sprout+`
      attribute vec4 stem,light;
      varying vec2 leafUV;
      varying vec3 tint;
      varying float visibleLeaf,snow;
      void main(){
        leafUV=uv;
        float r=length(stem.xz);
        float s=stem.w;
        vec2 axis=normalize(stem.xz+.01);
        vec3 b=normalize(vec3(axis.x+.92*sin(s),-.52+1.32*light.w+.21*cos(s),axis.y+.86*cos(s)));
        vec3 side=normalize(cross(b,vec3(.17,1.,.28)));
        vec3 up=cross(side,b);
        float f=position.y;
        float size=(.62+light.z*.71)*(.73+.47*abs(cos(s*2.71)));
        vec3 v=stem.xyz+size*(b*((f-.28)*10.5)+
          (side*position.x+up*position.z)*(3.36+1.34*f)-vec3(0.,1.74*f*f,0.));
        v.y+=max(0.,93.-v.y)*.84*(1.-smoothstep(51.,75.,r));
        float warm=pow(light.x,1.18)*(.65+.35*light.w);
        tint=(vec3(.051,.085,.129)*(.16+.91*light.y)+vec3(.612,.417,.213)*warm)*
          (.72+.45*f)*(.74+.48*light.w);
        snow=smoothstep(.58,1.,light.y)*smoothstep(.54,1.,light.w);
        visibleLeaf=phase.x-stem.y;
        float birth=smoothstep(-.1,11.9,visibleLeaf);
        v=mix(stem.xyz,v,birth);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(emerge(v,stem.xyz),1.);
      }`,
    fragmentShader:`
      uniform sampler2D needles;
      varying vec2 leafUV;
      varying vec3 tint;
      varying float visibleLeaf,snow;
      void main(){
        vec4 twig=texture2D(needles,leafUV,-.48);
        if(visibleLeaf<0.||twig.a<.196)discard;
        vec3 fir=mix(twig.rgb*vec3(.624,.91,1.46),vec3(.47,.516,.571),snow*.54);
        gl_FragColor=vec4(fir*tint*2.62+vec3(.001,.003,.004),1.);
        #include <colorspace_fragment>
      }`
  })
  geo.boundingSphere=new T.Sphere(new T.Vector3(0,509,0),531)
  mesh(crown,geo,mat,false)
  return crown
}

// A fluted trunk with deep buttresses, fine vertical grooves, and snow in
// the bark. Uniform vertex spacing near ground keeps the ridges in profile.
function bole(root,rnd,phase){
  const p=[],idx=[],c=[],uv=[]
  const n=236
  for(let i=0;i<=118;i++){
    const u=i/118,y=-1.6+u**2.14*446.8
    for(let j=0;j<=n;j++){
      const a=j/n*turn
      const flute=cos(11*a+.03*y), fold=sin(40*a+.19*y+.76*flute)
      const k=.045*flute+.026*fold+.027*sin(27*a+.44*cos(.38*y))
      const r=(10.26-.0225*y)*(1+k)+(.71+.67*flute)*Math.exp(-y*.29)*.71
      p.push(sin(a)*r,y,cos(a)*r)
      const tone=(.64+.17*flute+.16*fold+.21*rnd())
      c.push(.95*tone,.81*tone,.69*tone)
      uv.push(12*j/n+.061*sin(9*a+y*.81)+.146*sin(3*a+y*.33),y*.097+.029*sin(13*a+y))
      if(i&&j){
        const q=i*(n+1)+j
        idx.push(q-n-2,q-n-1,q,q-n-2,q,q-1)
      }
    }
  }
  const bark=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,fog:false,
    side:T.DoubleSide,map:timber,normalMap:ridge,normalScale:new T.Vector2(1.46,1.46)})
  bark.onBeforeCompile=s=>{
    s.uniforms.phase=phase
    s.vertexShader='uniform vec2 phase;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float h=phase.x-position.y;
      float f=smoothstep(-.3,12.,h);
      transformed.xz*=.013+.987*f;
      transformed.xz+=vec2(.49,-1.65)*(1.-f);
      transformed.y+=max(0.,position.y-${shoulder.toFixed(1)})*${extension-1};
    `)
    s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 fleck=texture2D(map,vMapUv*vec2(4.17,4.3)+.39).rgb;
      diffuseColor.rgb*=.41+3.33*fleck.r;
      diffuseColor.rgb+=vec3(.28,.384,.49)*smoothstep(.29,.47,fleck.g)*(1.-smoothstep(.0,.19,vMapUv.y));
    `)
  }
  const bole=mesh(root,surface(p,idx,c,uv),bark)
  bole.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,485,0),500)
  return bole
}

function finial(root){
  // Narrow rays of textured gold, recessed facets and a bright central lens.
  const p=[],c=[]
  const ray=(i,r,h)=>[r*sin(i*PI/5),r*cos(i*PI/5),h]
  for(let i=0;i<10;i++){
    const r=i%2?3.52:12.6
    const q=i%2?12.6:3.52
    for(const k of [-1,1]){
      p.push(0,0,k*3.12,...ray(i,r,0),...ray(i+1,q,0))
      const tint=i%2?1:.28
      c.push(1,.83,.44,tint,.52*tint,.13*tint,tint,.77*tint,.34*tint)
    }
  }
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    metalness:.68,roughness:.18,emissive:0xffb45b,fog:false})
  const q=mesh(root,surface(p,null,c),mat,false)
  q.position.y=elevation(starY)
  q.rotation.y=-1.38
  return q
}

export function firTree(parent,lights) {
  const root=new T.Group(),rnd=dice(681042),phase={value:new T.Vector2()}
  parent.add(root)
  const stem=bole(root,rnd,phase)
  cambium(root,phase)
  const vines=tendrils(root,phase)
  const homes=village(root,lights,ridge,pine)
  const first=lights.length
  const foliage=conifer(root,lights,rnd,phase)
  for(let i=first;i<lights.length;i++){
    const bulb=lights[i]
    const spread=1+0.76*smooth(109,252,bulb[1]+2.47)
    bulb[0]*=spread
    bulb[2]*=spread
    bulb[3]*=1+.29*(spread-1)
  }
  const crown=finial(root)
  lights.push([0,starY,0,4.6,.5,1])
  return (time,height,lit,clock)=>{
    const top=447+height
    root.visible=top>.08
    const count=Math.min(118,Math.ceil(118*Math.pow((top+1.6)/446.8,1/2.14)))
    stem.geometry.setDrawRange(0,count*236*6)
    stem.scale.x=stem.scale.z=.25+.75*smooth(5.,31.,top)
    vines(top)
    homes(time,top)
    phase.value.set(top,clock)
    foliage.visible=top>88
    crown.visible=time>21.48
    crown.scale.setScalar(1.88*(.04+.96*smooth(21.48,23.61,time)))
    crown.material.emissiveIntensity=.14+1.49*lit
    stem.castShadow=top>1
  }
}
