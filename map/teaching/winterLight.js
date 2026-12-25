import * as T from 'three'

import {clouds,drapes} from './surveyFittings.js'
// A shared daylight rig. Use only the compact bays with surveyed glazing.
// Put the camera AND that room's own casters in window coordinates.
const bays=clouds.filter(([f,i,x,y,z,q,w,d])=>w<8.55&&d<9&&
 drapes.some(([l,n,u,v,t])=>l===f&&i===n&&t<z-3.8)).map(([f,i,x,y,z,q,w,d])=>{
 const original=f===1&&i===82
 return {x,y,z,w,d,original,parts:[],offset:new T.Vector3(130.645-x,5.8-y,-87.829-z)}
})
export function remember(type,geometry,list){
 if(['sheet','linear','soffit','reveal','hatch','grille','wire','spot','batten','gallery','plenum','air','overhead'].includes(type))return
 const groups=new Map()
 for(const m of list){
   const a=m.elements
   const bay=bays.find(b=>Math.abs(a[12]-b.x)<b.w*.5+.125&&Math.abs(a[14]-b.z)<b.d*.5+.20&&a[13]>b.y-.16&&a[13]<b.y+3.35)
   if(!bay)continue
   if(!groups.has(bay))groups.set(bay,[])
   groups.get(bay).push(m)
 }
 for(const [bay,local] of groups)bay.parts.push({geometry,local})
}
export const sun=[.584,.427,-1]
export const panes=[126.845,128.08,129.315,130.555,131.79,133.018,134.245]
const v=new T.Vector3()
export function roomLight(renderer,scene){
 const depth=new T.DepthTexture(2048,2048,T.UnsignedIntType)
 const map=new T.WebGLRenderTarget(2048,2048,{depthTexture:depth,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const mirror=new T.WebGLRenderTarget(500,310,{depthBuffer:true})
 const daylight=new T.OrthographicCamera(-6.35,6.35,4.34,-4.34,.05,31)
 daylight.position.set(130.65,7.37,-87.85).addScaledVector(new T.Vector3(...sun),12)
 daylight.lookAt(130.65,7.37,-87.85);daylight.updateMatrixWorld()
 const stage=new T.Scene()
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,color:0x99948a})
 const lightless=new T.MeshBasicMaterial({color:0xffffff,colorWrite:false,side:T.DoubleSide})
 const holiday=new T.Group(), props=new T.Group()
 stage.add(holiday,props)
 let active=null
 function furnish(b){
   // Only one set of instancing buffers and one cached pair of textures.
   for(const mesh of props.children)mesh.dispose()
   props.clear()
   props.position.copy(b.offset)
   for(const {geometry,local} of b.parts){
     const mesh=new T.InstancedMesh(geometry,mat,local.length)
     mesh.frustumCulled=false
     local.forEach((m,i)=>mesh.setMatrixAt(i,m))
     props.add(mesh)
   }
   holiday.visible=b.original
   active=b
 }
 const panels=new T.BoxGeometry()
 const bar=(x,y,z,w,h,d,color=0x141c25)=>{
  const q=new T.Mesh(panels,new T.MeshBasicMaterial({color}));q.position.set(x,y,z);q.scale.set(w,h,d);stage.add(q);return q}
 for(const x of panes)bar(x,7.35,-92.104,.065,3.22,.105)
 bar(127.27,7.43,-91.84,.73,3.22,.124,0x52535a)
 bar(128.97,7.43,-91.84,.38,3.22,.124,0x52535a)
 bar(130.63,8.88,-92.134,8.43,.40,.235)
 bar(130.63,5.822,-92.08,8.43,.062,.084)
 bar(130.63,7.63,-93.85,8.48,.065,.055)
 bar(130.63,7.55,-83.54,8.39,3.54,.14,0x4f4230)
 for(const x of [126.43,134.89])bar(x,7.55,-87.85,.16,3.74,8.83,0x75695b)
 const matView=new T.PerspectiveCamera(),under=new T.Vector3()
 const last={x:0,y:0,z:0,p:new T.Quaternion(),fov:-1}, matrix=new T.Matrix4().multiplyMatrices(daylight.projectionMatrix,daylight.matrixWorldInverse)
 const uniforms={
  wsDepth:{value:depth},wsMirror:{value:mirror.texture},wsWorld:{value:new T.Matrix4()},wsStrength:{value:0},wsDusk:{value:0},
  wsLight:{value:matrix},wsT:{value:0},wsDir:{value:new T.Vector3(...sun)}
 }
 const ceiling=[bar(130.62,9.15,-87.9,8.43,.13,8.65,0x454345)]
 for(let i=0;i<3;i++)ceiling.push(bar(130.62,8.918,-87.829+(i-1)*2.769,5.94,.064,.129,0xd9c6ad))
 let frame=0
 function update(cam,t,night) {
  const pos=cam.position
  let bay, a=0
  for(const b of bays){
    const edge=Math.min(b.w*.5+.11-Math.abs(pos.x-b.x),b.d*.5+.14-Math.abs(pos.z-b.z))
    if(edge<-.35||pos.y<b.y||pos.y>b.y+3.35)continue
    const strength=T.MathUtils.smoothstep(edge,-.35,.45)*(1-T.MathUtils.smoothstep(pos.y-b.y,2.88,3.35))
    if(strength>a){a=strength;bay=b}
  }
  uniforms.wsStrength.value=a
  uniforms.wsDusk.value=night?1:0
  uniforms.wsWorld.value.copy(cam.matrixWorld)
  if(!bay)return
  const off=bay.offset,x=pos.x+off.x,y=pos.y+off.y,z=pos.z+off.z
  uniforms.wsWorld.value.setPosition(x,y,z)
  uniforms.wsT.value=t
  if(active!==bay){
   furnish(bay)
   last.fov=-1
   ceiling.forEach(q=>q.visible=false)
   stage.overrideMaterial=lightless
   renderer.setRenderTarget(map);renderer.render(stage,daylight);renderer.setRenderTarget(null)
   stage.overrideMaterial=null;stage.background=new T.Color('#ffefd0')
   ceiling.forEach(q=>q.visible=true)
  }
  if(last.fov===cam.fov&&last.x===x&&last.y===y&&last.z===z&&last.p.angleTo(cam.quaternion)<.0008)return
  if(++frame%2===0&&last.fov===cam.fov&&last.p.angleTo(cam.quaternion)<.075&&Math.abs(x-last.x)+Math.abs(z-last.z)<.10)return
  Object.assign(last,{x,y,z,fov:cam.fov});last.p.copy(cam.quaternion)
  under.set(x,11.6-y,z);v.set(0,0,-1).applyQuaternion(cam.quaternion);v.y*=-1
  matView.position.copy(under)
  matView.up.set(0,-1,0).applyQuaternion(cam.quaternion);matView.up.y*=-1
  matView.lookAt(under.clone().add(v))
  matView.projectionMatrix.copy(cam.projectionMatrix)
  renderer.setRenderTarget(mirror);renderer.render(stage,matView);renderer.setRenderTarget(null)
 }
 return {update,uniforms,stage:holiday,festive:()=>active?.original}
}

export const lightGLSL = /* glsl */`
uniform mat4 wsWorld,wsLight;
uniform sampler2D wsDepth,wsMirror;
uniform vec3 wsDir;
uniform float wsStrength,wsT,wsDusk;
float hash12(vec2 q){vec3 v=fract(q.xyx*vec3(.1031,.11369,.13787));v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
float swell(vec2 p){
 vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
 return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+1.),f.x),f.y);
}
float within(float x,float a,float b,float r){return smoothstep(a-r,a+r,x)*(1.-smoothstep(b-r,b+r,x));}
float beam(vec3 q){
 vec2 w=q.xy+wsDir.xy*(q.z+92.11);
 return within(w.x,126.91,134.24,.025)*within(w.y,5.816,8.645,.025);
}
float seeSun(vec3 q,vec3 n){
 vec3 v=(wsLight*vec4(q+n*.006,1.)).xyz*.5+.5;
 float f=0.;vec2 d=vec2(.00045,0.);
 float bias=.00014+.00028*(1.-clamp(dot(n,normalize(wsDir)),0.,1.));
 for(int i=0;i<10;i++){
  f+=step(v.z-bias,texture2D(wsDepth,v.xy+d*(.69+float(i)*.184)).r);
  d=mat2(-.73737,.67549,-.67549,-.73737)*d;
 }
 return f*.1;
}
float constantLight(vec3 q){
 vec3 v=(wsLight*vec4(q,1.)).xyz*.5+.5;
 return beam(q)*step(v.z-.00013,texture2D(wsDepth,v.xy).x);
}
vec3 afternoon(vec3 color,vec3 p,vec3 n,vec2 uv){
 vec3 eye=wsWorld[3].xyz,world=(wsWorld*vec4(p,1.)).xyz;
 vec3 N=normalize(mat3(wsWorld)*n),D=normalize(world-eye),L=normalize(wsDir);
 float daylight=1.-wsDusk*.966;
 float room=within(world.x,126.34,134.97,.22)*within(world.y,5.57,9.27,.13)*within(world.z,-92.36,-83.50,.23);
 float rnd=hash12(gl_FragCoord.xy);
 float lum=dot(color,vec3(.26,.63,.11));
 float dist=length(p);
 vec3 src=color;
 float mu=clamp(dot(D,L),0.,1.);
 vec3 sunColor=vec3(1.,.595,.231);
 if(room>.001){
  float fromPane=clamp((world.z+92.105)*.12,0.,1.);
  float face=max(0.,dot(N,L));
  float floorLevel=within(world.y,5.732,5.865,.008)*smoothstep(.82,.974,N.y);
  float wall=step(.9,abs(N.x)+abs(N.z))*(1.-floorLevel);
  float glint=pow(max(0.,dot(reflect(D,N),L)),25.);
  float skyLight=(.47+.53*max(0.,dot(N,normalize(vec3(0.,.44,-1.)))))*exp(-fromPane*2.36);
  float screen=beam(world);
  float visible=screen>0.&&face>.001?seeSun(world,N)*screen:0.;
  float woodGrain=swell(world.xz*vec2(2.8,156.))*.48+swell(world.xz*vec2(.135,41.))*.52;
  float grain=swell((world.xz+world.y)*45.);
  float halo=smoothstep(.9,1.,lum)*smoothstep(8.33,8.81,world.y);
  vec3 ambient=mix(vec3(.174,.229,.338),vec3(.073,.114,.214),wsDusk);
  vec3 bounce=vec3(.14,.075,.035)*(.41+.59*max(0.,-N.y))*(1.-fromPane*.74);
  ambient+=skyLight*vec3(.214,.268,.329)+bounce;
  ambient+=vec3(.025,.022,.018)*(.2+grain);
  ambient+=smoothstep(7.03,8.53,world.y)*vec3(.034,.019,.012);
  // Cool blue from the open terrace, pools of warm light from the ceiling strips.
  float underLamp=exp(-pow(abs(mod(world.z+87.764+1.39,2.78)-1.39),2.)*.83);
  ambient=mix(ambient,vec3(.13,.148,.264)+skyLight*vec3(.04,.13,.285)+vec3(.213,.127,.036)*underLamp*(.35+.65*max(N.y,0.)),wsDusk);
  float stringGlow=exp(-1.7*length(vec2(world.z+91.7,world.y-8.30)));
  ambient+=vec3(1.,.49,.082)*stringGlow*(.54+.78*wsDusk);
  ambient*=mix(.91,1.07,woodGrain);
  // Warm cut light and the cool fill from the courtyard are kept separate.
  vec3 shade=src*ambient;
  shade+=src*vec3(1.05,.9,.69)*halo*mix(.40,1.27,wsDusk);
  vec3 albedo=mix(src,pow(max(src,vec3(.00001)),vec3(.63)),.53);
  vec3 radiance=albedo*sunColor*(.20+max(0.,face)*3.16);
  radiance+=sunColor*glint*.38;
  shade+=radiance*visible*daylight;
  shade+=albedo*sunColor*.22*smoothstep(.0,.24,face)*screen*daylight;
  shade+=vec3(.003,.005,.009)*(1.-lum);
  if(floorLevel>.001){
    vec2 st=world.xz;
    float damp=smoothstep(.43,.8,swell(st*1.5)*.5+swell(st*.83+9.)*.36+grain*.14);
    float shine=pow(1.-max(0.,-D.y),3.);
    vec2 m=vec2(uv.x,1.-uv.y);
    float rough=.0028+.0068*(1.-damp);
    m+=rough*vec2(grain-.5,woodGrain-.47)*1.52;
    vec3 refl=vec3(0.);
    vec2 d=vec2(.37,.88);
    for(int j=0;j<9;j++){refl+=texture2D(wsMirror,m+d*vec2(.62,1.47)*rough*(.31+float(j)*.195)).rgb;d=mat2(-.73737,.67549,-.67549,-.73737)*d;}
    float r=.042+.23*shine+.13*damp;
    vec3 gleam=refl/9.*(vec3(1.19,.934,.68)+daylight*sunColor*.29);
    float grid=min(abs(fract((st.x-.06)/.8)-.5),abs(fract((st.y-.04)/.8)-.5));
    float joint=1.-smoothstep(.0009,.0038+fwidth(grid),grid);
    vec3 tile=mix(shade,gleam,r)*(.877+.15*grain+.065*swell(st*vec2(.57,29.)));
    tile*=1.-.19*joint;
    tile+=visible*sunColor*(.09+shine*.54)*daylight;
    shade=mix(shade,tile,floorLevel);
  }
  // Lamps are self-luminous. Keep the print on the whiteboard readable.
  shade+=max(vec3(0.),src-vec3(.82,.77,.69))*.43*halo;
  shade=mix(shade,src*.75,smoothstep(134.40,134.60,world.x)*within(world.y,6.45,7.99,.17)*.62);
  color=mix(src,shade,room);
 }
 // Openings reveal a separate exterior exposure.
 float rz=(-92.085-eye.z)/min(-.0001,D.z);
 vec2 win=eye.xy+rz*D.xy;
 float seen=within(win.x,126.76,134.285,.065)*within(win.y,5.62,8.83,.08)*step(.0,rz)*step(-.001,-D.z);
 if(world.z< -92.13 && seen>.0){
   float fog=1.-exp(-max(0.,dist-rz)*.044);
   vec3 ice=mix(src*vec3(.87,.93,1.06),vec3(.56,.68,.82),fog*.245);
   float cloud=smoothstep(.03,.36,D.y)*smoothstep(.20,.47,lum);
   ice=mix(ice,mix(vec3(1.,.785,.54),vec3(.284,.432,.635),smoothstep(.0,.72,D.y)),cloud*.32);
   ice+=sunColor*(.075*pow(mu,11.)+.695*pow(mu,117.)+2.65*pow(mu,930.))*daylight;
   vec3 blue=src*vec3(.204,.286,.61)+vec3(.019,.03,.07);
   blue+=vec3(.16,.058,.024)*pow(mu,10.);
   color=mix(color,mix(ice,blue,wsDusk),seen);
 }
 // Integrate thin scattering only along the part of this ray in the room.
 if(daylight>.05){
  float a=0.,len=min(10.,dist);
  vec3 inv=sign(D)/max(abs(D),vec3(.00001));
  vec3 farEdge=max((vec3(126.46,5.70,-92.103)-eye)*inv,(vec3(134.84,9.01,-83.61)-eye)*inv);
  len=max(0.,min(len,min(farEdge.x,min(farEdge.y,farEdge.z))));
  for(int i=0;i<10;i++){
    vec3 q=eye+D*((float(i)+rnd)*len*.10);
    a+=constantLight(q);
  }
  color+=sunColor*daylight*(a*.1)*len*(.012+.041*pow(mu,7.));
  color+=daylight*sunColor*pow(mu,24.)*.092*(.22+.78*seen);
 }
 color=color/(1.+max(color-vec3(.37),vec3(0.))*.69);
 // Local tone curve. Keep chroma in the brightest band of sunlight.
 color=mix(vec3(dot(color,vec3(.27,.66,.07))),color,1.128);
 color=max(vec3(0.),color-vec3(.005,.004,.001));
 return mix(src,color,wsStrength);
}

`

