import {cut} from './festivalRig.js'
import {startNumbers,lanePitch,firstLine} from '../map/sports/laneMarks.js'
import {turf,grit} from './festivalMaterials.js'
import * as T from 'three'
import {dice,mesh,surface,smooth} from './festivalTree.js'

const {sin,cos,PI,exp}=Math, V=(...p)=>new T.Vector3(...p)

// Local macro rig in millimetres. Each wing is hinged at the thorax,
// with independent forewing and hindwing travel and a flexible trailing edge.
function scales(hind) {
  const c=document.createElement('canvas'),n=1024
  c.width=c.height=n
  const a=c.getContext('2d'),rnd=dice(hind?672:461)
  a.setTransform(n/48,0,0,-n/40,n/2,n)
  const path=str=>new Path2D(str)
  const shape=path(hind ?
    'M 1 2 Q -7 0 -13 5 C -19 9 -24 15 -22 20 Q -22 22 -20 22.5 Q -19 25 -16 25 Q -15 27 -12 26 Q -10 28 -7 26.7 Q -4 27 -2 25.3 Q 2 25 3 21 Q 4 13 1 2 Z':
    'M 1 1 Q 9 6 15 18 C 19 25 22 34 19 36 Q 17 37 13 36.1 Q 10 36.5 8 34.7 Q 5 34.4 3.2 32 Q .4 32 -1 29 Q -3.6 29 -5.6 26 Q -8 25 -8.4 21 C -9 14 -4 5 1 1 Z')
  const paint=a.createRadialGradient(1,4,1,2,6,hind?22:33)
  for(const [u,col] of [[0,'#461d0a'],[.23,'#ab4007'],[.48,'#ed6710'],[.75,'#ffac31'],[1,'#fa8c12']])paint.addColorStop(u,col)
  a.fillStyle=paint
  a.fill(shape)
  a.clip(shape)
  a.lineCap=a.lineJoin='round'
  const ink='#211b1b'
  function stroke(s,w,color=ink){
    a.strokeStyle=color
    a.lineWidth=w
    a.stroke(typeof s==='string'?path(s):s)
  }
  stroke(shape,5.2)
  const veins=hind?[
    'M 0 2 Q -4 8 -10 11 Q -15 11 -22 17',
    'M -1 3 Q -5 11 -6 14 Q -9 18 -12 17 Q -14 15 -10 11',
    'M -7 15 Q -6 19 -8 28','M -5 11 Q 0 18 -2 27','M -12 17 Q -12 21 -14 27',
    'M -13 15 Q -18 16 -22 22','M -13 16 Q -15 20 -19 25','M -8 10 L -17 9',
    'M -5 7 L -15 5','M -17 10 Q -18 12 -18 14' ]:[
    'M 2 3 Q 6 15 12 21 L 19 36','M 4 6 Q 8 10 12 22 Q 11 25 8 23 Q 3 20 1 11 L 1 2',
    'M 7 22 Q 8 27 8 36','M 10 23 Q 11 29 14 37','M 10 19 Q 12 17 19 29',
    'M 5 21 Q 3 24 4 33','M 3 17 Q -.8 18 -.4 32','M 2 14 Q -1 15 -6 28',
    'M 1 12 Q 0 12 -8 20','M 1 9 Q -4 10 -10 17','M 1 6 L -7 12',
    'M 4 7 Q 9 8 17 22']
  for(let i=0;i<veins.length;i++){
    stroke(veins[i],i<2?1.02:.68,'rgba(87,28,7,.38)')
    stroke(veins[i],i<2?.58:.36)
    stroke(veins[i],.063,'#6c4732')
  }
  if(!hind){
    a.fillStyle=ink
    a.fill(path('M -7 26 Q 0 25 5 26 Q 10 30 10 26 Q 13 22 21 31 L 22 39 L 1 38 Z'))
  }
  function oval(x,y,rx,ry,ro,color){
    a.beginPath()
    a.ellipse(x,y,rx,ry,ro,0,PI*2)
    a.fillStyle=color
    a.fill()
  }
  if(!hind)for(const [x,y,r,d,q] of [[-.4,26,.64,1.5,.28],[1.9,27.8,.95,1.45,.21],[5.2,29,1.06,2,-.5],[8.8,30.9,.91,1.54,-.53],[12,29,.87,1.53,-.3],[14.3,26,.58,1.78,-.48],[16.1,27.8,.39,1,-.57],[15,31,.48,.9,0],[6.6,33,.52,.49,0]]){
    oval(x,y,r,d,q,'#f7cb75')
  }
  stroke(shape,2.56)
  for(let w of [1.42,3.27]){
    a.setLineDash([.18+.05*w,1.15+.23*w])
    stroke(shape,w<2?.36:.78,'#fff4c6')
    a.setLineDash([])
    if(w>2)stroke(shape,2.31)
  }
  // Pale paired marginal lunules and thousands of fine radial scale ridges.
  const border=hind?[[-19.8,18],[-18.4,21.7],[-15.7,23.6],[-12.3,24.8],[-9.9,25.2],[-7.4,25.21],[-3.3,24.7]]:
    [[-6.6,22],[-4.6,25.2],[-2.2,26.6],[.1,28.9],[2.16,30.4],[4.92,32.1],[7.66,33.3],[9.84,34.1],[12.68,34.4],[14.76,34.85],[17.6,34.58],[18.43,32.5],[18.08,30.67]]
  for(const [x,y] of border){
    oval(x,y,.26+rnd()*.19,.24+rnd()*.22,.4,'#fff2d4')
    oval(x+.64,y-.42,.19,.24,0,'#f8e1ac')
  }
  for(let i=0;i<780;i++){
    const x=rnd()*44-22,y=rnd()*37
    a.strokeStyle=i%2?'rgba(48,11,4,.089)':'rgba(240,176,74,.105)'
    a.lineWidth=.022+rnd()*.046
    a.beginPath();a.moveTo(x,y);a.lineTo(x*1.18,y*1.24);a.stroke()
  }
  for(let i=0;i<102000;i++){
    const x=rnd()*47-23.5,y=rnd()*39
    a.fillStyle=rnd()<.42?'rgba(255,227,146,.37)':'rgba(39,17,5,.39)'
    a.fillRect(x,y,.021+.058*rnd(),.039+.101*rnd())
  }
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace
  tex.anisotropy=4
  return tex
}
function tube(group,pts,r,mat,segments=10){
  return mesh(group,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),segments,r,6),mat,false)
}
function bead(parent,geometry,mat,x,y,z,rx,ry=rx,rz=rx){
  const q=mesh(parent,geometry,mat,false)
  q.position.set(x,y,z);q.scale.set(rx,ry,rz)
  return q
}

export function swallowtail() {
  const butterfly=new T.Group(), hinge=[]
  const dark=new T.MeshStandardMaterial({color:0x221c19,roughness:.76})
  const cream=new T.MeshBasicMaterial({color:0xffe0a5})
  const eyes=new T.MeshStandardMaterial({color:0x191414,metalness:.18,roughness:.17})
  const grain=new T.SphereGeometry(1,16,12)
  const beadAt=(m,...args)=>bead(butterfly,grain,m,...args)
  const fore=scales(false), hind=scales(true)
  for(let side of [-1,1]){
    for(let rear of [1,0]){
      const skin=new T.MeshBasicMaterial({map:rear?hind:fore,side:T.DoubleSide,alphaTest:.43})
      skin.onBeforeCompile=s=>{
        s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
          vec2 st=vMapUv;
          float papilla=fract(52.982*fract(dot(floor(st*900.),vec2(.06711,.005837))));
          float shaft=sin(st.y*17.+st.x*13.);
          diffuseColor.rgb*=vec3(1.2,1.,.89)*(.71+papilla*.41+.061*shaft);
          diffuseColor.rgb*=.47+.65*smoothstep(.04,.92,st.y);
          diffuseColor.rgb+=vec3(.29,.105,.016)*smoothstep(.52,.96,st.y)*diffuseColor.r;
        `)
      }
      const wing=new T.PlaneGeometry(48,40,28,32)
      const attr=wing.attributes.position
      for(let i=0;i<attr.count;i++){
        const x=attr.getX(i), r=attr.getY(i)+20
        attr.setXYZ(i,x,(1.5*cos(.105*x)+.42*sin(.64*x+.13*r))*r/36,side*r)
      }
      const q=mesh(butterfly,wing,skin,false)
      q.position.set(rear?-1.7:.05,rear?-.4:.04,.51*side)
      hinge.push({q,side,rear})
    }
    for(let k=0;k<3;k++){
      const x=1.63-1.65*k, u=5.15-4.5*k
      tube(butterfly,[[x,0,side*.37],[x-.32,-1.26,side*.82],[u-.72,-1,side*2.3],[u,-3.55,side*2.14],[u+.94,-4.48,side*1.23]],.092,dark,12)
    }
    tube(butterfly,[[3.4,.22,.36*side],[5.5,1.85,1.09*side],[9.4,3.34,3.6*side],[12.7,4.52,4.91*side]],.077,dark,13)
    const end=beadAt(dark,12.82,4.57,side*4.95,.67,.157,.15)
    end.rotation.z=.26
    beadAt(eyes,3.32,.32,side*.88,.936,.88,.49)
    beadAt(cream,3.67,.79,side*1.22,.19,.12,.13)
    for(let k=0;k<5;k++)beadAt(cream,2.15-k*.81,.36*sin(k),side*1.39,.22)
  }
  beadAt(dark,-.12,0,0,3.14,1.56,1.55)
  beadAt(dark,3.23,.13,0,1.43,1.25,1.15)
  for(let k=0;k<10;k++){
    const d=1.14-k*.063,x=-3.15-k*1.01,y=-.14-k*.121
    beadAt(dark,x,y,0,1,d,d)
    beadAt(cream,x+.25,y-.3,d*.95,.29,.116,.097)
  }
  tube(butterfly,[[4,-.38,0],[5,-1.68,.04],[5.32,-3.28,.18],[5.5,-4.64,.043]],.081,dark)
  const rnd=dice(84),p=[]
  for(let i=0;i<1860;i++){
    const a=rnd()*6.28,b=2*rnd()-1,x=b*3.05,r=Math.sqrt(1-b*b)*1.54
    const z=sin(a)*r,y=cos(a)*r,l=.077+rnd()*.15
    p.push(x,y,z,x-.37,y*(1+l),z*(1+l))
  }
  const fuzz=new T.BufferGeometry()
  fuzz.setAttribute('position',new T.Float32BufferAttribute(p,3))
  butterfly.add(new T.LineSegments(fuzz,new T.LineBasicMaterial({color:0x4b3924,transparent:true,opacity:.41})))
  function beat(t,launch,tilt){
    for(const {q,side,rear} of hinge){
      const angle=1.17+.265*cos(t*3.24+.24*rear)+.068*sin(7.3*t)
      const flap=.505+.95*cos(18.1*(t-2.68)-rear*.39)
      q.rotation.x=-side*(angle*(1-launch)+flap*launch+rear*.072)
      q.material.color.setRGB(1.3-.46*rear,.99-.12*rear,.95-.18*rear)
    }
    butterfly.rotation.set(.08+tilt,.32+.058*t,.08+.31*launch,'YXZ')
  }
  return {butterfly,beat}
}

// Keep the macro stage in millimetres. Compress the distant straight into
// the focus range of the lens, using the same eight stencils as the field.
function startLine(scene){
  const arena=new T.Group(),marks=new T.Group()
  scene.add(arena)
  arena.position.set(49,-53,0)
  arena.rotation.y=.32
  arena.scale.setScalar(85)
  startNumbers(marks)
  const paint=marks.children[0]
  paint.position.x-=firstLine
  paint.position.z=-5.43
  paint.position.y=.016
  arena.add(paint)
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{rubber:{value:grit},earth:{value:turf}},
    vertexShader:`varying vec3 pt;
      void main(){pt=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec3 pt;
    uniform sampler2D rubber,earth;
    void main(){
      vec2 p=pt.xz;
      float bend=max(.0,-p.y-10.);
      p.x=sqrt(pow(max(.0,p.x+18.),2.)+bend*bend)-18.;
      float lane=p.x/${lanePitch};
      vec2 uv=p*1.47;
      vec3 fibers=texture2D(earth,uv).rgb;
      vec3 grain=texture2D(rubber,uv*1.29).rgb;
      vec3 n=texture2D(earth,p*.16).rgb;
      float chalk=abs(lane-clamp(floor(lane+.5),0.,8.))*${lanePitch};
      float grout=abs(p.y+6.37);
      float stripe=1.-smoothstep(.021,.05,min(chalk,grout)+.018*(fibers.r-.16));
      vec3 blue=mix(vec3(.014,.09,.284),vec3(.018,.172,.44),grain.g);
      blue*=.77+fibers.g*1.51;
      vec3 c=mix(blue,vec3(.82,.856,.85),stripe);
      if(lane>8.08)c=vec3(.047,.134,.214);
      if(p.x<-.04) {
        c=vec3(.089,.129,.034)*(.4+4.6*fibers.g);
        float border=min(abs(p.x+2.37),abs(p.y+11.84));
        c=mix(c,vec3(.69,.732,.641),1.-smoothstep(.049,.095,border));
      }
      float scuff=texture2D(earth,p*.55+.013*grain.rg).r;
      float crust=.43*grain.g+.41*scuff+.19*grain.r+.34*fibers.g;
      float frost=smoothstep(.468,.646,crust+n.g*.48+.062*(1.-smoothstep(.04,.6,abs(p.x))));
      float sand=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      c*=.72+.42*sand;
      c*=.86+.87*scuff;
      frost*=.46+.54*sand;
      c=mix(c,vec3(.74,.812,.874)*(.56+.67*grain.r),frost*.64);
      c*=.64+.24*grain.g+.06*grain.x;
      c+=vec3(.42,.234,.11)*smoothstep(1.,14.,-p.y)*(.63+.37*grain.x);
      c*=.68+.32*smoothstep(.0,.88,abs(p.x));
      c=mix(c,vec3(.104,.178,.21),smoothstep(15.,32.,-p.y));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`})
  const bed=new T.PlaneGeometry(54,39)
  bed.rotateX(-PI/2);bed.translate(0,0,-15)
  mesh(arena,bed,mat,false)
  // The low rail closes the far bend. A small bank of floodlights stands
  // above the field on the opposite side of the net.
  const bar=new T.BoxGeometry(1,1,1)
  const steel=new T.MeshStandardMaterial({color:0x4b585c,roughness:.42})
  const pearl=new T.MeshStandardMaterial({color:0xdde5ea})
  bead(scene,bar,steel,-50,13,-1620,2850,4.7,3)
  bead(scene,bar,pearl,-50,4,-1620,2850,3.2,3)
  bead(scene,bar,steel,-50,-25,-1620,2850,22,4)
  for(let k=-14;k<=14;k++)bead(scene,bar,steel,94*k,-22,-1620,3,74,3)
  const lamp=new T.MeshBasicMaterial({color:0xffefc7})
  for(const [x,h] of [[-878,338],[439,341]]){
    bead(scene,bar,steel,x,h*.5-29,-1570,7,h+58,6)
    bead(scene,bar,steel,x,h,-1570,96,42,7)
    for(let k=-2;k<=2;k++)for(const j of [-1,1])
      bead(scene,bar,lamp,x+k*18,h+9*j,-1565,13,13,2)
  }
  const pipe=new T.MeshStandardMaterial({color:0xf3f2e5})
  const cord=new T.MeshBasicMaterial({color:0xbcc6ce,transparent:true,opacity:.62})
  const net=new T.Group()
  scene.add(net)
  net.position.set(-712,-54,-1030);net.rotation.y=.26
  net.scale.setScalar(85)
  const rail=new T.BoxGeometry(1,1,1)
  for(const x of [-3.65,3.65]){
    bead(net,rail,pipe,x,1.22,0,.106,2.44,.106)
    tube(net,[[x,.04,-1.5],[x,2.32,-.66],[x,2.44,0]],.044,pipe)
  }
  bead(net,rail,pipe,0,2.44,0,7.4,.108,.108)
  for(let i=1;i<37;i++)tube(net,[[-3.65+i*.197,.06,-1.5],[-3.65+i*.197,1.5,-1.21],[-3.65+i*.197,2.41,-.61]],.009,cord,4)
  for(let k=1;k<=12;k++)bead(net,rail,cord,0,k*.198,-1.5+.062*k,7.3,.015,.015)
}

function garden(scene,rnd){
  const grass=new T.Group()
  scene.add(grass)
  const p=[],colors=[],idx=[],d=[]
  function reed(x,y,z,w,h,bend,tone,crystals){
    if(x>31+z*.33)return
    const phi=rnd()*1.8-.9
    const base=p.length/3
    for(let i=0;i<=11;i++){
      const t=i/11,q=w*(1-t*t), u=x+bend*t*t
      for(let k=-1;k<=1;k++){
        const r=k*q, v=y+h*t-6*t*t
        p.push(u+r*cos(phi),v-Math.abs(r)*.16,z+r*sin(phi)+1.18*sin(t*4))
        const light=tone*(.21+t*.8)*(k===-1?.63:1)
        colors.push(light*.56,light*.76,light*.32)
        if (k>-1&&i){
          const a=base+i*3+k+1
          idx.push(a-4,a-3,a,a-4,a,a-1)
        }
        if(crystals&&rnd()<.64)d.push([u+r,v,z+r*sin(phi),.12+rnd()*.5])
      }
    }
  }
  for(let i=0;i<1200;i++){
    const x=660*(rnd()-.5),z=-4-535*rnd()
    if(Math.abs(x)<55 && z>-95)continue
    reed(x,-55,z,.32+rnd()*1.34,24+rnd()*63,rnd()*46-23,.22+.56*rnd(),i%5===0)
  }
  for(let i=0;i<78;i++){
    const x=(rnd()-.5)*260
    if(Math.abs(x)<49)continue
    reed(x,-56,15+rnd()*82,1.1,36+rnd()*54,rnd()*18-9,.39+.41*rnd(),true)
  }
  for(let i=0;i<4580;i++){
    const z=102-rnd()*476,x=24+z*.33-rnd()*186
    const h=15+rnd()*24
    reed(x,-54,z,.34+1.24*rnd(),h,14*rnd()-7,.26+.53*rnd(),i%13===0)
  }
  mesh(grass,surface(p,idx,colors),new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}),false)
  const ice=new T.MeshStandardMaterial({color:0xf4fdff,metalness:.06,roughness:.45})
  const snow=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),ice,d.length)
  const o=new T.Object3D()
  for(let i=0;i<d.length;i++){
    const [x,y,z,r]=d[i];o.position.set(x,y,z);o.scale.setScalar(r);o.updateMatrix()
    snow.setMatrixAt(i,o.matrix)
  }
  scene.add(snow)
}

function stem(scene,rnd){
  const plant=new T.Group()
  scene.add(plant)
  const straw=new T.MeshStandardMaterial({color:0xb28139,roughness:.68})
  tube(plant,[[-86,-64,-7],[-61,-29,-2],[-41,-11,1],[-17,-3,.2],[2,0,0],[28,2,-1]],.72,straw,48)
  const hair=[],tints=[],chips=[],seeds=[]
  for(let i=0;i<860;i++){
    const f=rnd(),a=i*2.4,x=-34+f*60,y=.014*x-.0058*x*x+1.34*sin(f*2.23)
    const r=1.78+1.72*sin(f*PI)
    const dx=.61+.31*rnd(),dy=.93*sin(a),dz=.89*cos(a)
    const tip=[x+r*dx*1.84,y+r*dy,r*dz]
    seeds.push([...tip,a,.34+.37*rnd()])
    for(let j=0;j<5;j++){
      const len=2+6*rnd()
      hair.push(x+1,y+.6*dy,.6*dz,tip[0]+len,tip[1]+len*dy*.52+rnd(),tip[2]+len*dz*.37)
      const c=.41+.56*rnd()
      tints.push(.19,.084,.012,c,.77*c,.44*c)
    }
    if(sin(a)>.05 || rnd()<.27){
      for(let j=0;j<3;j++)chips.push([tip[0]+rnd()*1.5,tip[1]+rnd()*.58,tip[2]+rnd()*.7-.32,.075+rnd()**2*.61])
    }
  }
  const hairs=new T.BufferGeometry()
  hairs.setAttribute('position',new T.Float32BufferAttribute(hair,3))
  hairs.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  plant.add(new T.LineSegments(hairs,new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.68})))
  const grain=new T.InstancedMesh(new T.SphereGeometry(1,7,6),straw,seeds.length)
  const tmp=new T.Object3D()
  seeds.forEach(([x,y,z,a,r],i)=>{
    tmp.position.set(x-.41,y,z)
    tmp.rotation.set(a-PI*.5,0,.44)
    tmp.scale.set(1.82,r*.91,r*.53)
    tmp.updateMatrix();grain.setMatrixAt(i,tmp.matrix)
    grain.setColorAt(i,new T.Color(0xefcd94).multiplyScalar(.72+.61*rnd()))
  })
  plant.add(grain)
  const frost=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
    new T.MeshStandardMaterial({roughness:.26,color:0xf5fcff}),chips.length)
  chips.forEach(([x,y,z,r],i)=>{
    tmp.position.set(x,y,z)
    tmp.rotation.set(i,5*x,z)
    tmp.scale.set(r,r*1.3,r*.84)
    tmp.updateMatrix();frost.setMatrixAt(i,tmp.matrix)
    frost.setColorAt(i,new T.Color(0xc5e5ff).multiplyScalar(.64+rnd()))
  })
  plant.add(frost)
  const water=new T.ShaderMaterial({
    vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 n;void main(){
      vec3 N=normalize(n);
      float edge=pow(1.-abs(N.z),1.65);
      vec3 c=mix(vec3(.071,.099,.127),vec3(.54,.67,.72),smoothstep(-.29,.81,-N.y));
      c+=vec3(1.,.8,.47)*(1.7*pow(max(0.,dot(N,normalize(vec3(.51,.61,.4)))),19.)+
        2.2*pow(max(0.,dot(N,normalize(vec3(-.6,-.46,.54)))),24.));
      gl_FragColor=vec4(mix(c,vec3(.79,.91,1.2),edge),1.);
      #include <colorspace_fragment>
    }`})
  for(let i=0;i<18;i++){
    const x=59*rnd()-29,r=.29+rnd()**2*1.43
    bead(plant,new T.SphereGeometry(1,14,9),water,x,-.0058*x*x+.57-2.23*(1+cos(.066*x))*.54-r*.62,2.16,r,1.16*r,r)
  }
  return {plant,chips}
}

function sunrise(scene,rnd) {
  const sky=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 ray;void main(){ray=position-cameraPosition;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec3 ray;
      void main(){
        vec3 d=normalize(ray);
        float h=d.y+.16;
        float g=length(d.xy-vec2(.057,.114));
        vec3 color=mix(vec3(.032,.103,.181),vec3(.424,.572,.64),smoothstep(-.018,.36,h));
        color=mix(color,vec3(.091,.18,.24),smoothstep(.36,.93,h));
        color+=vec3(1.,.49,.148)*exp(-g*7.1)*1.45;
        gl_FragColor=vec4(color,1.);
        #include <colorspace_fragment>
      }`})
  mesh(scene,new T.SphereGeometry(3150,36,18),sky,false).renderOrder=-1
  // Distant window frames, reflected sun and specular circles of confusion.
  const volume=new T.BoxGeometry(1,1,1)
  const wall=new T.MeshBasicMaterial({color:0x1a323f}),glass=new T.MeshBasicMaterial({color:0x3c5459})
  for(let k=-4;k<=3;k++){
    if(k===0)continue
    const x=k*360-135,h=135+102*rnd()
    bead(scene,volume,wall,x,h-500,-1890,358,1000,41)
    for(let j=0;j<4;j++){
      for(let b=0;b<5;b++)bead(scene,volume,wall,x+51*b-100,h-j*112-72,-1863,12,49,2)
      const m=rnd()>.76?new T.MeshBasicMaterial({color:0xe09759}):glass
      bead(scene,volume,m,x,h-j*112-72,-1866,254,45,1)
    }
  }
  const dots=[],data=[]
  for(let i=0;i<590;i++){
    const r=140+rnd()*670
    dots.push((rnd()-.5)*2*r,(rnd()-.4)*r*.61,-r)
    data.push(.003+rnd()**3*.049,rnd(),rnd())
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(dots,3))
  geo.setAttribute('state',new T.Float32BufferAttribute(data,3))
  const u={clock:{value:0},size:{value:0}}
  const bokeh=new T.Points(geo,new T.ShaderMaterial({
    uniforms:u,depthWrite:false,transparent:true,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 state;uniform float clock,size;varying vec2 tone;
      void main(){
       vec3 p=position+vec3(1.2*clock,sin(state.z*80.+clock)*1.7,0.);
       gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
       gl_PointSize=size*state.x*.67;
       tone=vec2(state.y,state.z);
      }`,
    fragmentShader:`varying vec2 tone;void main(){
      float d=length(gl_PointCoord-.5)*2.;
      vec3 c=mix(vec3(.38,.76,1.),vec3(1.,.69,.29),smoothstep(.2,.73,tone.x));
      gl_FragColor=vec4(c,(.052+.44*tone.y*tone.y)*(1.-smoothstep(.78,1.,d))*(.62+.51*d*d));
    }`
  }))
  scene.add(bokeh)
  return u
}

function spindrift(scene,chips,rnd){
  const p=[],s=[]
  for(let i=0;i<1120;i++){
    p.push(...(i<448?chips[i].slice(0,3):[(rnd()-.5)*341,124*rnd()-28,54-rnd()*258]))
    s.push(.04+.44*rnd()**3,rnd(),i<448?1:0)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('state',new T.Float32BufferAttribute(s,3))
  const u={clock:{value:0},size:{value:0}}
  const snow=new T.Points(geo,new T.ShaderMaterial({
    uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`attribute vec3 state;uniform float clock,size;varying float light;
      void main(){
        vec3 p=position;float s=state.y;
        float t=clock-1.78-1.05*s;
        if(state.z>.5){
          t=max(0.,t);
          p+=vec3(10.*sin(s*706.)+5.,11.+s*31.-35.*t,14.*cos(s*227.))*t;
        }else{
          p+=vec3(9.+cos(s*633.),-5.+sin(clock*1.2+453.*s),1.)*clock;
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        gl_PointSize=clamp(state.x*size*projectionMatrix[1][1]/gl_Position.w,1.,20.);
        light=(.26+.63*s)*(.85+.45*sin(6.*clock+82.*s));
      }`,
    fragmentShader:`varying float light;
    void main(){
      float d=length(gl_PointCoord-.5)*2.;
      gl_FragColor=vec4(1.,.86,.63,light*(1.-smoothstep(.05,1.,d)));
    }`,
  }))
  scene.add(snow)
  return u
}

// Depth-aware circular aperture. Reject background samples on a sharp
// silhouette and let defocused foreground blades spread over distant detail.
function optics() {
  const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType),
    colorSpace:T.SRGBColorSpace,samples:2})
  const u={image:{value:target.texture},depth:{value:target.depthTexture},
    lens:{value:new T.Vector4()},clock:{value:0},glint:{value:new T.Vector2()}}
  const material=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:u,
    vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
    varying vec2 v;
    uniform sampler2D image,depth;
    uniform float clock;
    uniform vec4 lens;
    uniform vec2 glint;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
    float zAt(vec2 uv){return 1./mix(.5,1./5200.,texture2D(depth,uv).r);}
    float coc(float z){return clamp((1.-lens.z/z)*lens.w,-.031,.027);}
    void main(){
      float z=zAt(v);
      float r=abs(coc(z));
      vec3 l=texture2D(image,v).rgb;
      vec2 px=1./lens.xy;
      float angle=6.283*hash(gl_FragCoord.xy);
      vec2 dir=vec2(cos(angle),sin(angle));
      vec3 acc=l;float norm=1.;
      float m=max(.86*px.y,r);
      for(int i=0;i<44;i++){
        float s=sqrt((float(i)+.35)/44.);
        vec2 q=v+dir*s*m*vec2(lens.y/lens.x,1.);
        float d=zAt(q);
        vec3 c=texture2D(image,q).rgb;
        float w=1.-smoothstep(.021,.052,(z-d)/z)*(1.-smoothstep(.002,.018,abs(coc(d))));
        w*=1.+dot(c,c)*1.29;
        if(d>z*1.16 && r<.0017)w*=.03;
        acc+=c*w;norm+=w;
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      l=acc/norm;
      vec2 sun=(v-glint)*vec2(lens.x/lens.y,1.);
      float halo=exp(-3.7*length(sun));
      // The low sun catches translucent wings and the frosted awns first.
      float amber=smoothstep(.056,.38,l.r-l.b);
      float wing=amber*(1.-smoothstep(42.,108.,abs(z-lens.z)));
      float slit=exp(-13.*abs(sun.x-.46*sun.y));
      float drift=smoothstep(1.68,2.26,clock)*(1.-smoothstep(2.56,3.92,clock));
      float shade=1.-smoothstep(-.13,.08,v.y+.54*v.x-.38-.6*drift);
      l*=mix(vec3(.23,.4,.55),vec3(1.13,.98,.82),max(wing,1.-shade));
      l*=mix(vec3(.34,.51,.72),vec3(1.26,.97,.82),clamp(amber+.8*halo+slit*.54,0.,1.));
      l+=wing*l.r*vec3(.51,.134,.019);
      l+=vec3(1.,.344,.061)*halo*halo*(1.32+slit*.55)*(1.-.77*drift)*(1.-.76*wing);
      l=mix(l*vec3(.64,.917,1.12),l*vec3(1.16,1.038,.88),smoothstep(.05,.79,l.r));
      l*=1.34-1.43*dot(v-.5,v-.5);
      l=l*(1.5+.78*l)/(.97+l*1.36+l*l*.84);
      l=pow(max(l,0.),vec3(1.16,1.13,1.085));
      l+=vec3(.0015,.004,.009);
      float grain=(hash(gl_FragCoord.xy+floor(clock*24.))-.5)*.014;
      gl_FragColor=vec4(l+grain,1.);
      #include <colorspace_fragment>
    }`})
  const screen=new T.Mesh(new T.PlaneGeometry(2,2),material)
  screen.frustumCulled=false
  const dims=new T.Vector2()
  return (renderer,scene,camera,focus,t)=>{
    renderer.getDrawingBufferSize(dims)
    target.setSize(dims.x,dims.y)
    renderer.setRenderTarget(target)
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    u.lens.value.set(dims.x,dims.y,focus,.0093+.048*smooth(.15,1.76,t)*(1-smooth(2.69,4.63,t))+.003*smooth(3.,4.65,t))
    u.clock.value=t
    const s=V(180,370,-3100).project(camera)
    u.glint.value.set(.5+.5*s.x,Math.min(1.24,.5+.5*s.y))
    renderer.render(screen,camera)
  }
}

export const departure=cut.seam
export function meadow(){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,2,5200),rnd=dice(114924)
  const sun=new T.DirectionalLight(0xffd496,4.3)
  sun.position.set(96,39,-140)
  scene.add(sun,new T.HemisphereLight(0xb4dffa,0x706348,0.84))
  const sky=sunrise(scene,rnd)
  startLine(scene)
  garden(scene,rnd)
  const {plant,chips}=stem(scene,rnd)
  const flakes=spindrift(scene,chips,rnd),render=optics()
  const {butterfly,beat}=swallowtail()
  scene.add(butterfly)
  return (r,aspect,t)=>{
    const take=smooth(2.48,2.87,t),flutter=Math.max(0,t-2.73)
    const tremor=Math.exp(-Math.abs(t-1.92)*3.4)*sin(t*49)*.71+.39*take*cos(28*t)*exp(-flutter*2)
    plant.position.y=tremor
    plant.rotation.z=-.036*smooth(1.76,1.93,t)+.036*smooth(1.93,2.32,t)-.024*take
    beat(t,take,-.23*take+.11*sin(7*t)*take)
    const x=-2+18*flutter*flutter+4.3*sin(5*flutter)*take
    const y=8.06+tremor+flutter*(28+9*flutter)+take*(2.97-2.3*cos(13.32*flutter))
    const z=-flutter*flutter*39
    butterfly.position.set(x,y,z)
    const f=smooth(.1,3.01,t), out=smooth(2.67,4.85,t),narrow=Math.max(0,1.46-aspect)
    cam.aspect=aspect
    cam.fov=24.8-1.6*f+8.9*out+24*narrow+7.6*smooth(2.16,2.92,t)*(1-out)
    cam.position.set(33-39*f+66*out,17+13*f+36*out,129-10*f+113*out)
    const enter=1-smooth(.12,2.14,t)
    const wide=smooth(2.83,4.79,t)
    const factor=.89+.13*narrow
    cam.position.x+=factor*(22*enter+3+wide*59)
    cam.position.y+=factor*(55*enter+13+wide*53)
    cam.position.z+=factor*(65*enter+8+wide*56)
    cam.fov+=factor*(5*enter+3+4*narrow)
    cam.lookAt(-5+4*f+x*.88+factor*18*enter,20.9+.68*tremor-10.4*take*(1-smooth(2.8,3.61,t))+(y-8)*(.66+.29*out),z*.84)
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()
    const focus=cam.position.distanceTo(V(x,y+9,z))-2.96-9.7*(1-smooth(.03,.82,t))+1.42*sin(3.2*t)
    sky.clock.value=flakes.clock.value=t
    sky.size.value=flakes.size.value=r.domElement.height
    render(r,scene,cam,focus,t)
  }
}
