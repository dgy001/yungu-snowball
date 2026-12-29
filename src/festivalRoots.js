import {shoulder,extension} from './festival.js'
import * as T from 'three'
import {bark,ridge,earth} from './festivalMaterials.js'
import {dice,mesh,surface} from './festivalTree.js'

const {sin,cos,PI}=Math, tau=PI*2
// Cylindrical sweeps along curved, diverging leaders. Taper and lobes belong
// to the wood, so they stay attached as each fork bends out of the bundle.
export function cambium(wood,limit) {
  const rnd=dice(12841)
  const points=[],faces=[],tint=[],uv=[],core=[]
  function lead(nodes,base,width,lag,variance=.27,n=16){
    const guide=new T.CatmullRomCurve3(nodes.map(a=>new T.Vector3(...a)))
    const frames=guide.computeFrenetFrames(base,false)
    const span=guide.getLength()
    const wound=rnd()*tau
    for(let j=0;j<=base;j++){
      const u=(j/base)**(width>2.5?1.43:1)
      const k=Math.round(base*u)
      const center=guide.getPointAt(u),X=frames.normals[k],Y=frames.binormals[k]
      const taper=.012+.99*(1-u**1.56)**.85
      const radius=width*taper*(1+.084*sin(16*u+wound)+.033*sin(42*u+wound))
      for(let i=0;i<=n;i++){
        const a=i/n*tau
        const f=1+variance*(.52*sin(4*a+6*u)+.28*cos(11*a-5*u)+.39*cos(7*a+9*u+wound))
        const r=radius*f,d=r*cos(a),e=r*sin(a)
        points.push(center.x+d*X.x+e*Y.x,center.y+d*X.y+e*Y.y,center.z+d*X.z+e*Y.z)
        const tone=(.51+.73*(f-.67)+.21*rnd())*(.68+.52*u)
        tint.push(tone*.872,tone*.799,tone*.746)
        core.push(center.x,center.y,center.z,lag)
        uv.push((i/n)*Math.max(1,Math.round(width*1.74))+.051*cos(5*u+a*3),span*u*.167+wound)
        if(i&&j){
          const k=points.length/3-1
          faces.push(k-2-n,k-1-n,k,k-2-n,k,k-1)
        }
      }
    }
  }
  const radial=(a,r,y)=>[sin(a)*r,y,cos(a)*r]
  for(let i=0;i<14;i++){
    const a=i*2.3999+.11*rnd(),side=(i%2?1:-1),r=35+53*rnd()
    const h=72+25*rnd(),peak=135+rnd()*69,lag=-.57+8.8*rnd()
    const bend=.59*side,base=4.2+2.06*rnd()
    const path=[
      radial(a-.52*side,base,-9),
      radial(a-.28*side,base+.62,h*.29),
      radial(a,7.23,h*.66),
      radial(a+.32*bend,12.1,h+5),
      radial(a+.56*bend,r*.62,Math.max(96,h+.28*(peak-h))),
      radial(a+bend,r*.69+2,peak*.94),
      radial(a+.78*bend,r,peak)]
    lead(path,186,2.83+2.38*rnd(),lag,.37,32)
    for(let k=0;k<4;k++){
      const b=a+side*(.28+.41*rnd()),d=r*(.69+.32*rnd())
      const q=[path[2],path[3],radial(b,d*.58,Math.max(94.,h*1.19)),radial(b+.156,d*.844,h+33+7*rnd()),radial(b+.21,d,peak*.99)]
      lead(q,24,.72+1.17*rnd(),lag+13)
      const at=q[2]
      const fall=Math.min(at[1]-87,14+24*rnd())
      lead([at,[at[0]+1,at[1]-fall*.35,at[2]-.7],[at[0]-.31,at[1]-fall,at[2]+1]],11,.061+.192*rnd(),lag+19,.16,6)
    }
  }
  for(let i=0;i<24;i++){
    const a=i*tau/24
    const d=7.8+1.36*rnd(),height=12.+56*rnd()
    lead([radial(a+.073,10.21,-4),radial(a,d,.5),radial(a+.061,8.77,height*.31),
      radial(a-.06,8.81,height*.68),radial(a-.17,8.34,height)],36,1.17+1.22*rnd(),2.7+rnd()*8,.29,17)
  }
  const geo=surface(points,faces,tint,uv)
  geo.setAttribute('leader',new T.Float32BufferAttribute(core,4))
  const mat=new T.MeshStandardMaterial({vertexColors:true,map:bark,normalMap:ridge,
    roughness:.92,normalScale:new T.Vector2(1.63,1.63),side:T.DoubleSide,fog:false})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.limit=limit
    shader.uniforms.earth={value:earth}
    shader.vertexShader='varying float crust,remaining; attribute vec4 leader; uniform vec2 limit;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float rise=limit.x;
      float h=leader.y;
      float head=rise-leader.w;
      remaining=head-h;
      float width=smoothstep(-1.4,5.8,remaining);
      float fan=smoothstep(-18.,54.,head-h);
      float above=smoothstep(62.,113.,h);
      vec3 stem=leader.xyz;
      float f=smoothstep(-.7,7.7,head);
      stem.xz*=mix(.18,1.,f)*mix(1.,.31+.69*fan,above);
      stem.y=min(h,head)-.32*max(0.,h-head);
      transformed=stem+(position-leader.xyz)*sqrt(width);
      float soil=smoothstep(-.3,8.,rise);
      transformed.xz*=mix(.46,1.,soil);
      // Reserve the spiral between the leader and the balustrade.
      float len=length(transformed.xz);
      float limitR=11.36-.015*h+smoothstep(74.,94.,h)*45.;
      transformed.xz*=min(1.,limitR/max(.01,len));
      float flow=smoothstep(11.,26.,rise)*(1.-smoothstep(63.,134.,rise));
      float strain=smoothstep(3.,39.,h);
      transformed.xz*=1.+flow*(.16+.183*strain)*(.52+.47*sin(12.*leader.w));
      transformed.xz+=flow*strain*vec2(1.6*sin(.087*h+leader.w),2.14*cos(.103*h+leader.w));
      float raw=sqrt(width)*smoothstep(-.1,3.2,rise)*(1.-smoothstep(18.,50.,rise));
      transformed.y+=raw*.32*(cos(2.8*position.x+.63*position.z)+.53*sin(5.6*position.z));
      transformed.xz+=raw*.17*vec2(sin(2.7*position.y+.6*position.z),cos(1.8*position.y+.4*position.x));
      transformed.y-=1.34*(1.-smoothstep(.0,1.7,rise));
      transformed.xz*=1.+0.76*smoothstep(109.,252.,h);
      transformed.y+=max(.0,transformed.y-${shoulder.toFixed(1)})*${extension-1};
      crust=(1.-smoothstep(1.,9.,head-h))*(1.-smoothstep(12.,47.,rise));
    `)
    shader.fragmentShader='uniform sampler2D earth;varying float crust,remaining;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      if(remaining< -1.4)discard;
      vec3 soil=texture2D(earth,vMapUv*1.8).rgb;
      diffuseColor.rgb=mix(diffuseColor.rgb,soil*vec3(.61,.42,.33),smoothstep(.05,.76,crust+soil.g*.26));
    `)
  }
  mesh(wood,geo,mat,false).frustumCulled=false
}

// Hanging roots lifted by the leading shoots. Each cable has a short
// anchored section and a loose tip that falls progressively behind the wood.
export function tendrils(parent,phase){
  const rnd=dice(81944),p=[],c=[],uv=[],f=[],state=[]
  function cable(a,r,lag,l,w,side){
    const bend=(rnd()-.38)*.65
    const turns=2.3+rnd()*3.8
    const wind=side*rnd(),n=5
    let x=.0,y=.0,z=.0
    for(let i=0;i<=19;i++){
      const u=i/19, radius=w*(1-u*.985)
      const b=a+bend*u+.056*wind*sin(turns*3*u)
      const arc=Math.sin(Math.PI*Math.pow(u,.64)*.72)
      const d=(.12+arc*.86)*r+wind*sin(6.72*u)
      x=sin(b)*d+.178*(rnd()-.5)
      y=l*(sin(u*Math.PI)*.48-.876*u)-lag+.426*cos(u*turns*1.6)+.14*(rnd()-.5)
      z=cos(b)*d+.215*(rnd()-.5)
      for(let j=0;j<=n;j++){
        const q=j*tau/n,h=radius*(.8+.35*rnd())
        p.push(x+cos(q)*h,y+sin(q+b)*h*.53,z+sin(q)*h)
        const m=.36+.46*rnd()
        c.push(.67*m,.55*m,.45*m)
        uv.push(j/n,u*l*.54)
        state.push(u,a,lag,r)
        if(i&&j){
          const k=p.length/3-1
          f.push(k-n-2,k-n-1,k,k-n-2,k,k-1)
        }
      }
    }
  }
  for(let j=0;j<43;j++){
    const a=j*2.4+.13*rnd(),r=9.67+6.47*rnd()
    const lag=1.96+rnd()**2*18.41,l=5.6+22*rnd()
    const w=.14+.481*rnd(),side=rnd()>.5?1:-1
    cable(a,r,lag,l,w,side)
    for(let i=0;i<6;i++)cable(a+.178*(rnd()-.5),r+1.6*rnd(),lag+.64*rnd(),l*(.69+.4*rnd()),w*(.051+.15*rnd()),side)
  }
  const geo=surface(p,f,c,uv)
  geo.setAttribute('lineData',new T.Float32BufferAttribute(state,4))
  const mat=new T.MeshStandardMaterial({map:earth,side:T.DoubleSide,vertexColors:true,roughness:.99,fog:false})
  mat.onBeforeCompile=shader=>{
    shader.uniforms.height=phase
    shader.vertexShader='uniform vec2 height;attribute vec4 lineData;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float head=height.x;
      float freeEnd=lineData.x,angle=lineData.y;
      float reach=head-lineData.z;
      float swell=smoothstep(-1.,14.,reach);
      float drag=smoothstep(8.,78.,reach);
      transformed.xz*=mix(.133,.727,swell)+.62*drag;
      transformed.y+=head-1.86;
      transformed.y-=freeEnd*drag*lineData.w;
      transformed.xz+=freeEnd*freeEnd*drag*vec2(sin(angle+height.y*3.3),cos(angle+height.y*3.3))*1.68;
      transformed.xz*=1.-smoothstep(90.,174.,head);
    `)
  }
  const vines=mesh(parent,geo,mat,false)
  vines.frustumCulled=false
  return top=>{vines.visible=top>1.3&&top<174}
}
