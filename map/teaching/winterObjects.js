import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {panes} from './winterLight.js'
import {occupied,desks,seatZ} from './fitOut.js'

const {sin,cos,PI,abs}=Math
const [, , , floor, items]=occupied.find(([f,i])=>f===1 && i===82)
export const seats=items.filter(i=>i[0]==='pupil').flatMap(([k,x,z])=>
 [-1,1].map(sign=>({x:x+desks[k][3], y:floor+desks[k][2], z:z+sign*seatZ(k), sign})))
export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 return tex
}
export function rand(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const v=(...a)=>new T.Vector3(...a)
const Y=v(0,1,0),unit=new T.BoxGeometry(),sphere=new T.IcosahedronGeometry(.5,1)
const rod=new T.CylinderGeometry(.5,.5,1,7)
function batch(root,shadow){
 const parts=[]
 function add(g,color,x,y,z,w,h,d,rot){
   const m=new T.Matrix4().compose(v(x,y,z),rot||new T.Quaternion(),v(w,h,d))
   const shape=g.index?g.toNonIndexed():g.clone(),c=new T.Color(color)
   shape.applyMatrix4(m);shape.deleteAttribute('uv')
   if(!shape.getAttribute('normal'))shape.computeVertexNormals()
   const count=shape.getAttribute('position').count
   const colors=new Float32Array(count*3)
   for(let i=0;i<count;i++)c.toArray(colors,i*3)
   shape.setAttribute('color',new T.BufferAttribute(colors,3))
   parts.push(shape)
 }
 function line(color,a,b,r){
   const p=v(...a),q=v(...b),center=p.clone().lerp(q,.5),d=p.distanceTo(q)
   add(rod,color,...center.toArray(),r,d,r,new T.Quaternion().setFromUnitVectors(Y,q.sub(p).normalize()))
 }
 function done(){
   const mesh=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.79,side:T.DoubleSide}))
   root.add(mesh)
   if(shadow)shadow.add(new T.Mesh(mesh.geometry,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})))
   parts.length=0
 }
 return {add,line,done}
}
// Folded five-point paper star. Each triangle catches its own light.
function fold(add,x,y,z,r,angle,palette){
 const points=Array.from({length:10},(_,i)=>{
   const a=angle+i*PI/5,k=i%2?.465:1
   return [r*sin(a)*k,r*cos(a)*k,i%2?-r*.084:0]
 })
 for(let i=0;i<10;i++){
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute([0,0,r*.35,...points[i],...points[(i+1)%10]],3))
   add(g,palette[i%2],x,y,z,1,1,1)
 }
}
function garland(root,shadow,lights){
 const {add,line,done}=batch(root,shadow),random=rand(777)
 const gold=['#ffd277','#db8144'],red=['#dc3c22','#871b18'],cream=['#fff8e3','#e5cfa5']
 const hook=[126.88,129.24,131.78,134.25]
 for(let j=0;j<3;j++){
   const start=hook[j],width=hook[j+1]-start
   const point=t=>[start+width*t,8.633-(j===1?.36:.296)*4*t*(1-t),-91.77+.079*sin(t*3.14)]
   for(let i=0;i<22;i++){
     line(0x392e22,point(i/22),point((i+1)/22),.009)
     const [x,y,z]=point((i+.5)/22)
     if(i%2===0){
       line(0x2c2926,[x,y,z],[x,y-.054,z],.021)
       lights.push([x,y-.075,z,.05+random()*.01])
     }
   }
   for(let k=0;k<3;k++){
     const [x,y,z]=point([.218,.527,.808][k])
     const r=.079+random()*.071,h=(j===1?.16:.225)+random()*.34
     line(0x806442,[x,y,z],[x,y-h+r*.44,z],.005)
     fold(add,x,y-h,z,r,random()*.92-.46,[cream,red,gold][(k+j)%3])
   }
 }
 const x=128.55,z=-91.29,y=7.373
 add(new T.CylinderGeometry(.5,.38,1,14),0xb14e2c,x,y+.074,z,.24,.147,.24)
 add(rod,0xe0a271,x,y+.132,z,.25,.036,.25)
 add(rod,0x6c4329,x,y+.367,z,.038,.49,.038)
 for(let i=0;i<100;i++){
   const a=i*2.4,t=i/99,r=(.066+.193*(1-t))*(.71+.29*random()),b=y+.224+t*.45
   const end=[x+cos(a)*r,b-(1-t)*.049,z+sin(a)*r]
   const c=[0x193e35,0x245749,0x477650,0x2f563e][i%4]
   line(c,[x,b+.036,z],end,.038*(1.37-.72*t))
   for(const s of [-1,1])line(c,[x+cos(a)*r*.48,b,z+sin(a)*r*.48],[end[0]+sin(a)*.038*s,end[1]+.042,end[2]-cos(a)*.038*s],.026)
   if(i%5===0)add(sphere,i%3?0xb51e12:0xffba48,...end,.052,.054,.052)
   if(i%6===2)lights.push([...end,.023])
 }
 fold(add,x,y+.767,z,.12,-.1,gold)
 // Piled books under a small paper house on the shelf.
 for(let i=0;i<4;i++){
  add(unit,[0xac3b2c,0x316e7d,0xffbc53,0x344765][i],127.59,y+.022+i*.043,z,.365,.043,.27)
  add(unit,0xffedd3,127.60,y+.021+i*.043,z+.003,.345,.032,.27)
 }
 add(unit,0xc34231,127.58,y+.304,z,.231,.259,.223)
 for(const side of [-1,1]){
   add(unit,0xffedde,127.58+side*.077,y+.445,z,.228,.022,.285,new T.Quaternion().setFromAxisAngle(v(0,0,1),-side*.77))
   add(unit,0xffbd63,127.58+side*.055,y+.323,z+.113,.062,.094,.006)
 }
 // Paper gliders sit between the exercise books and the pencil cup.
 for(const ix of [0,9,12,21]){
  const {x,y,z,sign}=seats[ix]
  for(let i=0;i<4;i++){
    const pt=[[-.115,.006,-.078],[-.101,.018,-.018],[-.088,.060,0],[-.109,.018,.018],[-.115,.006,.078]]
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute([.086,.004,.005,...pt[i],...pt[i+1]],3))
    add(g,[0xfffcf2,0x9aaac7,0xe8e9f5,0xfaf6e2][i],x-.119,y+.003,z-sign*.202,1,1,1)
  }
 }
 done()
}

function frost(root){
 const random=rand(139)
 const map=paint(384,896,(c,w,h)=>{
  const img=c.createImageData(w,h),d=img.data
  for(let i=0;i<w*h;i++){
    const x=i%w,y=i/w|0,k=Math.min(x,w-x,y,(h-y)*.63)
    const edge=Math.max(0,1-k/(21+11*sin(y*.03+x*.023)+random()*15))
    d.set([210,235,255,(edge**2*(.3+random()*.65)+.1*Math.exp(-k/39))*199],i*4)
  }
  c.putImageData(img,0,0)
  c.lineWidth=1.2
  for(let j=0;j<590;j++){
    const x=random()*w,y=random()*h
    if(Math.min(x,w-x,y,h-y)>random()**3*135+9)continue
    c.save();c.translate(x,y);c.rotate(random()*2)
    c.strokeStyle='rgba(240,250,255,'+(.15+random()*.55)+')'
    const r=random()*14+2
    c.beginPath()
    for(let i=0;i<6;i++){
      c.moveTo(0,0);c.lineTo(0,r)
      for(const s of [-1,1]){c.moveTo(0,r*.55);c.lineTo(r*.19*s,r*.75)}
      c.rotate(Math.PI/3)
    }
    c.stroke();c.restore()
  }
 })
 const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false})
 for(let i=0;i<panes.length-1;i++){
   if(i===2)continue
   const m=new T.Mesh(new T.PlaneGeometry(panes[i+1]-panes[i]-.062,2.82),mat)
   m.position.set((panes[i+1]+panes[i])*.5,7.229,-92.072)
   if(i%2)m.rotation.z=PI
   m.renderOrder=4;root.add(m)
 }
}
// One batched draw per volume. Flakes stay outside, warmer flecks only in the shafts.
function outside(root,frozenTree){
  const {add,done}=batch(root),r=rand(21701)
  for(let i=0;i<6;i++){
    if(i===2)continue
    const snow=new T.PlaneGeometry(1,1,34,8),p=snow.attributes.position
    for(let k=0;k<p.count;k++){
      const x=p.getX(k),t=.5+p.getY(k),w=(panes[i+1]-panes[i])
      const z=-t*(.24+.089*sin(x*8+i)+.06*cos(x*19)+.02*r())
      const y=(.102+.024*sin(14*x-i)+.014*sin(x*35+i)+r()*.012)*(1-t*t)*(.84+.16*cos(x*4))
      p.setXYZ(k,x*w,y-.017,z)
    }
    snow.computeVertexNormals()
    add(snow,0xdceeff,(panes[i]+panes[i+1])/2,5.8,-92.134,1,1,1)
  }
  done()
  // Frost on the canopies beyond the edge of the terrace. Neither a new
  // obstacle nor a replacement for the measured trunks at ground level.
  const snow=new T.TextureLoader().load(frozenTree)
  snow.colorSpace=T.SRGBColorSpace
  const material=new T.MeshBasicMaterial({map:snow,side:T.DoubleSide,alphaTest:.4,color:0xe4efff})
  for(const [x,z,h,side] of [[127,-109,9.51,0],[144,-108,10.93,1],[131,-119,10.26,1]]){
    const g=new T.PlaneGeometry(h,h+1.56),uv=g.attributes.uv
    for(let i=0;i<4;i++)uv.setX(i,(uv.getX(i)+side)/2)
    const canopy=new T.Mesh(g,material);canopy.position.set(x,.78+h/2,z);canopy.rotation.y=-.24
    root.add(canopy)
  }
}
function motes(root,lights){
 const random=rand(976),time={value:0},size={value:1},night={value:0}
 const cloud=(mode,n)=>{
   const p=[],seed=[]
   for(let i=0;i<n;i++){
    if(mode===0){p.push(120+random()*21,random()*9,-92.54-random()**1.45*12);seed.push(.012+random()**4*.066,random(),random())}
    if(mode===1){p.push(126.81+random()*6.86,random()*2.25,-91.96+random()*4.8);seed.push(.004+random()*.01,random(),random())}
    if(mode===2){const [x,y,z,d]=lights[i];p.push(x,y,z);seed.push(d,random(),random())}
   }
   const g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('a',new T.Float32BufferAttribute(seed,3))
   const mat=new T.ShaderMaterial({
    uniforms:{time,size,night},defines:{MODE:mode},transparent:true,depthWrite:false,
    blending:mode===0?T.NormalBlending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 a;
      uniform float time,size,night;
      varying float fade;
      void main(){
        vec3 p=position;float t=time;
        fade=1.;
        #if MODE == 0
          p.x+=sin(t*.48+p.y*.6)*.54+sin(t*1.27+a.z*38.)*.21;
          p.y=5.786+mod(p.y-t*(a.y*.95+.53),9.);
          p.z+=sin(t*1.13+a.z*72.)*.18;
          fade=smoothstep(5.79,5.9,p.y)*(.76+.24*sin(t*1.7+a.z*12.));
        #elif MODE == 1
          p.x+=sin(t*.57+a.y*36.)*.148;p.y=6.13+mod(p.y+t*.047,2.25);p.z+=cos(t*.46+a.z*34.)*.122;
          vec2 w=p.xy+vec2(.584,.427)*(p.z+92.11);
          fade=(1.-smoothstep(134.,134.25,w.x))*(1.-smoothstep(8.45,8.65,w.y))*(1.-night)*(.54+.42*sin(t*1.8+a.y*35.));
        #else
          fade=.78+.19*sin(t*1.41+a.z*8.);
        #endif
        vec4 mv=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        float d=max(.04,-mv.z);
        float r=a.x*size*.5*projectionMatrix[1][1]/d;
        #if MODE == 2
          gl_PointSize=clamp(8.5*r,6.,168.);
        #else
          gl_PointSize=clamp(r+1.,1.,33.);
          fade*=smoothstep(.18,1.15,d)*min(r,.97);
        #endif
      }`,
    fragmentShader:`
      varying float fade;
      void main(){
       float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;
       #if MODE == 2
         float f=pow(1.-r,3.)*.24+exp(-r*9.)*.53;
         gl_FragColor=vec4(vec3(1.,.43,.084)*f+vec3(1.,.85,.55)*(1.-smoothstep(.094,.15,r)),fade);
       #elif MODE == 1
         gl_FragColor=vec4(1.,.79,.45,fade*(1.-smoothstep(.28,1.,r)));
       #else
         gl_FragColor=vec4(.97,.992,1.,fade*(1.-smoothstep(.49,1.,r)));
       #endif
       #include <colorspace_fragment>
      }`
   })
   const m=new T.Points(g,mat);m.renderOrder=mode===2?9:3;m.frustumCulled=false;root.add(m)
 }
 cloud(0,3900);cloud(1,320);cloud(2,lights.length)
 return (t,s,d)=>{time.value=t;size.value=s;night.value=+!!d}
}
export function winterObjects(scene,shadow,frozenTree){
 const root=new T.Group(),lights=[]
 scene.add(root)
 garland(root,shadow,lights);frost(root)
 const animate=motes(root,lights)
 outside(root,frozenTree)
 return {root,lights,update(cam,t,h,dusk){
   root.visible=Math.abs(cam.position.x-130.6)<26&&Math.abs(cam.position.z+89)<26&&Math.abs(cam.position.y-7.3)<8
   if(root.visible)animate(t,h,dusk)
 }}
}

