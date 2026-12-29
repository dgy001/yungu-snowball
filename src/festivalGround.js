import {cut} from './festivalRig.js'
import * as T from 'three'
import {settledPitch} from './festivalRubble.js'
import {dice,mesh,surface,smooth} from './festivalTree.js'
import {fieldOpening} from './materials.js'
import {turf,grit,earth,loam,fibres} from './festivalMaterials.js'
const X=22.36,Z=32.7
const {sin,cos,abs,PI}=Math
// Two lips share the exact same survey samples prior to rupture. The
// displacement is evaluated on the turf, exposed strata, grass and roots.
// In particular, the camera can look into the gap all the way to the toe.
const deform=`
uniform float moment;
attribute vec4 slip;
varying vec3 vEarth;
varying vec3 vAt;
varying vec3 type;
varying float compression;
float ease(float x){x=clamp(x,.0,1.);return x*x*(3.-2.*x);}
vec3 deform(vec3 p,vec4 joint){
  float d=length(p.xz);
  float x=p.x,z=p.z;
  float t=moment-5.-d*.052-.094*sin(x*.95+z*.31)-.094*cos(z*.86);
  float onset=ease(t*3.24);
  float thrust=ease(.53*(t-.48));
  float load=ease(.64*(t-1.28));
  float settle=ease((t-3.1)*.49);
  float r=joint.w;
  float kink=.76+.19*sin(1.14*x-.41*z)+.11*cos(2.17*z+.4*x);
  float soft=1.-smoothstep(2.,20.6,d);
  float push=(.109*onset+(1.17+soft*1.19)*thrust+1.22*load)*joint.z*kink;
  float slipOut=push*(1.-.31*settle);
  vec3 m=vec3(slipOut*joint.x,0.,slipOut*joint.y);
  float heave=1.34+.64*sin(x*.42-z*.51)+.43*sin(z*.68-x*.131);
  float lift=soft*(.39*thrust+load*heave)*1.37;
  float flex=joint.z*(.067*onset+(.17+soft*.92)*(thrust+1.16*load))*kink;
  flex*=.89+.68*joint.y+.18*sin(x*1.51);
  float hit=max(.0,t-.66);
  float spring=sin(hit*7.26)*exp(-hit*1.21)*joint.z*soft;
  m.y=(lift+flex)*(1.-.51*settle)+spring*.49;
  m.xz+=p.xz/(1.+d)*soft*(1.18*load+2.3*thrust);
  compression=joint.z*r*onset;
  return p+m*r;
}
`
const vertexShader=deform+`
  void main(){
    vEarth=position;
    vAt=deform(position,slip);
    type=color;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(vAt,1.);
  }`
const fragmentShader=`
  uniform sampler2D turf,stone,earth,dirt,fibres;
  uniform float moment,dusk;
  varying vec3 vEarth,vAt,type;
  varying float compression;
  void main(){
    vec2 uv=vEarth.xz;
    vec2 tile=uv*vec2(.229,.263)+.34;
    vec3 base=texture2D(turf,tile).rgb;
    vec3 gn=texture2D(stone,tile).rgb*2.-1.;
    vec3 N=normalize(cross(dFdx(vAt),dFdy(vAt)));
    float top=smoothstep(.941,.999,type.r);
    vec2 side=vec2(uv.x*.36+sin(uv.y)*.11,vEarth.y*.24+.26*sin(uv.x*.78));
    vec3 material=texture2D(earth,side).rgb;
    vec3 rock=texture2D(dirt,side).rgb*2.-1.;
    vec3 root=texture2D(fibres,uv*.164+vEarth.y*.25).rgb;
    float depth=max(.0,-vEarth.y);
    float mixup=smoothstep(.045,.224,depth+root.g*.24);
    vec3 soil=mix(root.ggg*.51,material*.88,mixup)*vec3(.72,.57,.39);
    soil*=.22+.78*exp(-depth*.97);
    vec3 ground=base*.89*vec3(.84,.956,.71)+gn.y*.012;
    ground*=.63+.82*texture2D(turf,tile*3.21+.17).g;
    float ridge=texture2D(turf,uv*.057).g;
    float snow=smoothstep(.09,.19,.84*ridge+root.g*.214+.09*(gn.y+gn.x)+.083*base.g);
    snow*=.81+.15*gn.z;
    ground=mix(ground,vec3(.58,.663,.709),snow);
    float paint=1.-smoothstep(.056,.095,min(abs(uv.y),abs(length(uv)-8.16))+.035*gn.x);
    ground=mix(ground,vec3(.52,.593,.56),paint*.9);
    vec3 albedo=mix(soil,ground,top);
    if(type.g>.5){
      albedo=vec3(.095,.114,.046)*(.57+type.b);
      albedo=mix(albedo,vec3(.65,.76,.81),snow*.57+smoothstep(.932,.99,type.b)*.36);
      N=vec3(.26,.95,.24);
    }
    N=normalize(N+mix(vec3(rock.x,rock.y,.0),vec3(gn.x,0.,gn.y),top)*.76);
    vec3 sun=normalize(vec3(1.,mix(.73,.31,dusk),.38));
    float shade=1.-.66*compression*(1.-top*.72);
    float diffuse=clamp(dot(sun,N),0.,1.);
    diffuse=mix(diffuse,.32+.17*gn.x,top*.67*(1.-compression));
    vec3 sky=mix(vec3(.291,.379,.456),vec3(.162,.197,.241),dusk);
    vec3 key=mix(vec3(.995,.883,.714),vec3(1.12,.737,.38),dusk);
    // The fold ahead of the camera blocks the low sun before the dust hits.
    float cutoff=smoothstep(5.74,8.24,moment);
    float shadow=smoothstep(.01,3.5,vAt.y+1.34*sin(uv.x*.44)+.86*cos(uv.y*.51));
    float seam=vAt.z-.32*vAt.x+vAt.y*.44;
    float slit=.15+.82*exp(-pow(abs(seam-7.4)*1.08,2.))+.54*exp(-pow(abs(seam-.2)*.46,2.));
    float power=slit*(1.-cutoff*(1.-shadow)*.79);
    vec3 light=albedo*(sky+key*diffuse*1.73*power)*shade;
    light+=vec3(.043,.038,.026)*snow*pow(max(.0,dot(N,sun)),8.);
    gl_FragColor=vec4(max(vec3(0.),light),1.);
    #include <colorspace_fragment>
  }`
function faults(group,uniforms,rnd){
  const mat=new T.ShaderMaterial({vertexColors:true,side:T.DoubleSide,uniforms,vertexShader,fragmentShader})
  const p=[],c=[],q=[],idx=[]
  function point(x,y,z,a,b,h,w,cap,blade=0,tone=0) {
    p.push(x,y,z);c.push(cap,blade,tone)
    q.push(a,b,h,w)
    return p.length/3-1
  }
  const count=382
  const line=Array.from({length:count+1},(_,i)=>{
    const x=X*(2*i/count-1)
    const main=-.233*x+.64*sin(x*.826)+.33*cos(x*1.86)+.135*sin(6.6*x)+.153*(rnd()-.5)
    return [x,-Z,main-13+3.1*sin(x*.267)+.57*sin(1.17*x)+.16*rnd(),
      main-4.8-.23*x+.7*sin(x*.43)-.3*cos(x*3.2)-.16*rnd(),main,
      main+6.35-.19*x+.87*cos(.56*x)+.29*cos(2.56*x)+.123*rnd(),
      main+15.3+.28*x-1.36*cos(.57*x)+.31*sin(2.96*x)+.21*rnd(),Z]
  })
  for(let k=1;k<=6;k++){
    const segments=k===1||k===6?38:53
    const n=segments+15
    for(let i=0;i<=count;i++){
      const row=line[i],x=row[0],z0=row[k],z1=row[k+1]
      const shift=sin(k*3.84)
      for(let j=-7;j<=segments+7;j++){
        const f=Math.max(0,Math.min(1,j/segments)),z=z0+(z1-z0)*f
        const side=f<.5?1:-1
        const d=Math.min(f,1-f)*(z1-z0)
        const r=Math.min(X-abs(x),Z-abs(z))
        const pin=smooth(.0,1.67,r)
        const edge=(1-smooth(.0,2.34,d))*(k===3||k===4?1:.59)
        const depth=Math.max(0,-j,j-segments)
        const h=depth*(1.61+.116*sin(.91*x))
        const cap=depth===0?1:0
        const u=cap?x:x+.156*(rnd()-.5)
        const v=cap?z:z+side*.36*sin(h*1.65)
        const noise=.024*sin(4.23*x+z)*sin(3.3*z)+.014*rnd()+.012*cos(x*7.19)
        const a=.42*shift+.21*sin(x*.53),b=side*(.56+.33*cos(k*.71)+.12*sin(x*1.8))
        const y=.036+noise*pin-h
        const index=point(u,y,v,a,b,edge,pin,cap)
        if(i&&j> -7)idx.push(index-n-1,index-n,index,index-n-1,index,index-1)
      }
    }
  }
  // Root filaments, loose blades and frost spears attached to the same lip.
  for(let j=0;j<28600;j++){
    const i=Math.floor((.009+.393*rnd())*count),row=line[i]
    const x=row[0]+.11*rnd(),z=-x*.23+10.41*(rnd()-.5)
    let k=1
    while(k<6&&row[k+1]<z)k++
    const side=z>.5*(row[k]+row[k+1])?-1:1
    const edge=(1-smooth(.0,2.34,Math.min(z-row[k],row[k+1]-z)))*(k===3||k===4?1:.59)
    const a=.42*sin(k*3.84)+.21*sin(x*.53),b=side*(.56+.33*cos(k*.71)+.12*sin(x*1.8))
    const pin=smooth(.0,1.67,X-abs(x))
    const w=.0017+rnd()*.0045,h=.029+rnd()*.072
    const v=point(x,.023,z-w,a,b,edge,pin,1,1,.12)
    point(x,.023,z+w,a,b,edge,pin,1,1,.12)
    point(x-.053*rnd(),h+.036,z+.066*rnd()-.033,a,b,edge,pin,1,1,.61+rnd()*.41)
    idx.push(v,v+1,v+2)
  }
  const g=surface(p,idx,c)
  g.setAttribute('slip',new T.Float32BufferAttribute(q,4))
  const bank=mesh(group,g,mat,false)
  bank.frustumCulled=false
}

function eject(group,rnd) {
  // Secondary debris is emitted along the two advancing lips, rather than
  // simultaneously from one point. Long fragments tumble and fall back.
  const n=1850,parts=[],o=new T.Object3D()
  const geo=new T.IcosahedronGeometry(1,0)
  const mat=new T.MeshStandardMaterial({color:0x977857,roughness:1,flatShading:true,map:fibres})
  const stones=new T.InstancedMesh(geo,mat,n)
  stones.frustumCulled=false
  for(let i=0;i<n;i++){
    const x=-18.36+rnd()*26,z=-.24*x+sin(x*.91)+2.8*(rnd()-.5)
    const force=1-smooth(6.,21.,Math.hypot(x,z))
    const r=(.012+.167*rnd()**5)*(.23+force)
    const v=2.2+force*(6.6+9.53*rnd())+rnd()*1.4
    const u=5.87+2.21*rnd()+.89*rnd()**3+abs(x)*.052
    parts.push({x,z,r,v,u,dx:(rnd()-.65)*v*.77,dz:(rnd()-.5)*v,spin:rnd()*9})
    stones.setColorAt(i,new T.Color().setScalar(.49+1.47*rnd()))
  }
  group.add(stones)
  return time=>{
    let k=0
    for(const {x,z,r,v,u,dx,dz,spin} of parts) {
      const t=time-u
      if(t<0)continue
      const h=t*(v-t*4.905)
      if(h<0)continue
      o.position.set(x+dx*t,.19+h,z+dz*t)
      o.scale.set(r*(1.35+.61*cos(x)),r*(.31+.25*sin(z)),r*(.91+.42*sin(z*x)))
      o.rotation.set(t*spin,z-t*6,t*5+x)
      o.updateMatrix()
      stones.setMatrixAt(k++,o.matrix)
    }
    stones.count=k
    stones.instanceMatrix.needsUpdate=true
  }
}
export function rupture(root,turfMaterial){
  const ground=new T.Group(),rnd=dice(20161225)
  root.add(ground)
  const uniforms={moment:{value:0},dusk:{value:1}}
  for(const [key,t] of Object.entries({turf,stone:grit,earth,dirt:loam,fibres}))uniforms[key]={value:t}
  faults(ground,uniforms,rnd)
  const fly=eject(ground,rnd)
  const pit=mesh(ground,new T.PlaneGeometry(2*X+1,2*Z+1),new T.MeshBasicMaterial({color:0x0b0a08}),false)
  pit.rotation.x=-PI*.5;pit.position.y=-4.6
  // Change from the moving lips to the surveyed aftermath on the
  // first reverse angle. Both skip and a late join land here too.
  const debris=new T.Group()
  root.add(debris)
  return (time,dusk)=>{
    if(time>=9.4&&!debris.children.length)settledPitch(debris,root.parent,turfMaterial)
    debris.visible=time>=cut.fall
    ground.visible=time>=cut.seam&&time<cut.fall
    fieldOpening.value=debris.visible?2:+ground.visible
    if(!ground.visible)return
    uniforms.moment.value=time;uniforms.dusk.value=+dusk
    fly(time)
  }
}
