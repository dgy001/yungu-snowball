import * as T from 'three'
import {paint,rand,seats} from './winterObjects.js'
import {storedPhoto} from '../../src/postcard.js'
import {panes} from './winterLight.js'
const {sin,cos,PI,abs,hypot,min,max}=Math
const {clamp,smoothstep}=T.MathUtils
const glassZ=-92.127,random=rand(823)
export function paneHit(b){
 if(abs(b.z-glassZ)>.31||b.y<5.868||b.y>8.63||abs(b.vz)<.05)return
 const dt=(glassZ-b.z)/b.vz
 if(abs(dt)>.073)return
 const x=b.x+b.vx*dt,y=b.y+b.vy*dt
 const i=panes.findIndex((p,i)=>i!==2&&x>p+.032&&x<panes[i+1]-.032)
 if(i<0||y<5.86||y>8.62)return
 return {x,y,side:-Math.sign(b.vz),left:panes[i]+.022,right:panes[i+1]-.022}
}
const local=(x,z)=>x>126.5&&x<134.8&&z>-99.75&&z< -83.65
export const indoors=b=>local(b.x,b.z)&&b.z>=glassZ&&b.y>5.6&&b.y<8.39
function splatter(){
 return paint(384,384,c=>{
  function dab(x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()
  }
  const water=c.createRadialGradient(192,192,29,192,192,153)
  water.addColorStop(0,'#46658dcc');water.addColorStop(.62,'#49638884');water.addColorStop(1,'#52698200')
  c.fillStyle=water;c.fillRect(0,0,384,384)
  for(let i=0;i<1080;i++){
    const a=random()*PI*2,r=4+169*random()**2.6
    const x=192+cos(a)*r,y=192+sin(a)*r
    const s=(random()**2*23+3)*(1-r/185)**2
    dab(x+1,y+s*.32,s*1.18,'#4563889c')
    dab(x,y,s,i%4?'#e0eefe':'#f9ffff')
    dab(x,y-s*.28,s*.71,'#ffffff82')
  }
  for(let j=0;j<36;j++){
    const a=random()*PI*2,r=80+random()*99
    dab(192+cos(a)*r,192+sin(a)*r,random()*5+1,'#f4fbffde')
  }
 })
}
function impacts(root,sound){
 const textures=[splatter(),splatter(),splatter()]
 const clumps=new T.InstancedMesh(new T.DodecahedronGeometry(),new T.MeshStandardMaterial({color:0xedf9ff,roughness:.9,emissive:0x95add2,emissiveIntensity:.66}),192)
 clumps.count=0;clumps.frustumCulled=false;root.add(clumps)
 const shards=[],o=new T.Object3D()
 const marks=Array.from({length:13},(_,i)=>{
   const m=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:textures[i%3],side:T.DoubleSide,transparent:true,depthWrite:false}))
   m.visible=false;m.renderOrder=7;root.add(m);return m
 })
 let head=0
 function hit(b,cam){
   const hit=paneHit(b)
   if(!hit)return false
   const {x,y,side,left,right}=hit,dist=hypot(cam.position.x-x,cam.position.y-y,cam.position.z-glassZ)
   if(dist<19)sound.play('pane',min(1,5/max(1,dist)))
   const m=marks[head++%marks.length],radius=b.charged?.49:.37
   const s=min(radius,max(.09,min(right-x,x-left)*1.28),max(.1,8.65-y))
   m.position.set(clamp(x,left+s*.69,right-s*.69),y,glassZ+side*.029)
   m.visible=true;m.material.opacity=1;m.userData={age:0,y,s}
   m.scale.setScalar(s*2);m.rotation.z=random()*.65-.325
   for(let j=0;j<67;j++){
     const theta=j*2.399,r=(.64+random()*3.9)*(b.charged?1.32:1),adhere=j%6===0
     shards.push({x,y,z:glassZ+side*.038,vx:adhere?0:cos(theta)*r+b.vx*.041,vy:adhere?0:sin(theta)*r+1.08,
       vz:adhere?0:side*(.13+random()*2.4),size:.009+.048*random()**2,age:0,adhere,duration:adhere?2.4+random():.57+random()*.37})
   }
   if(shards.length>192)shards.splice(0,shards.length-192)
   return true
 }
 function tick(dt){
   for(const m of marks)if(m.visible){
     const q=m.userData;q.age+=dt
     m.material.opacity=.96*(1-smoothstep(q.age,4,16))
     const thaw=smoothstep(q.age,.42,12)
     m.position.y=max(5.876+q.s*.63,q.y-.22*thaw)
     m.scale.set(q.s*2*(1-.35*thaw),q.s*2*(1+.18*thaw),1)
     if(q.age>=16)m.visible=false
   }
   let j=0
   for(let i=shards.length-1;i>=0;i--){
     const q=shards[i];q.age+=dt
     if(q.age>=q.duration){shards.splice(i,1);continue}
     q.vy-=dt*(q.adhere?.346:11.85)
     q.x+=q.vx*dt;q.z+=q.vz*dt;q.y+=q.vy*dt
     if(q.y<5.82){q.y=5.82;q.vx*=.34;q.vy*=-.21;q.vz*=.34}
     const s=q.size*(1-(q.age/q.duration)**2)
     o.position.set(q.x,q.y,q.z);o.scale.set(s,q.adhere?s*1.8:.82*s,s*.89)
     o.rotation.set(q.x+q.age*9,q.age*15,q.z);o.updateMatrix()
     clumps.setMatrixAt(j++,o.matrix)
   }
   clumps.count=j;if(j)clumps.instanceMatrix.needsUpdate=true
 }
 return {hit,tick,clear(){for(const m of marks)m.visible=false;shards.length=clumps.count=0},
  stats:()=>({snow:clumps.count,impacts:marks.filter(m=>m.visible).length})}
}
function tread(){
 return paint(160,272,c=>{
   c.translate(80,136)
   for(let i=0;i<8;i++){
    const w=[27,40,45,44,37,30,31,26][i],y=i*28-108
    c.lineCap='round'
    for(const s of [-1,1]){
     c.beginPath();c.moveTo(6*s,y+7);c.lineTo(w*s,y-5)
     c.lineWidth=16;c.strokeStyle='#caccd4';c.stroke()
    }
   }
   for(let j=0;j<560;j++){
     const x=random()*126-63,y=random()*250-125
     c.globalCompositeOperation=random()>.56?'destination-out':'source-over'
     c.fillStyle='rgba(250,255,255,'+random()*.84+')'
     c.beginPath();c.arc(x,y,random()*4,0,PI*2);c.fill()
   }
 })
}
function tracks(root){
 const map=tread(),data=[],o=new T.Object3D(),supply=[]
 const layers=[0x13253a,0xffffff].map((color,j)=>{
   const m=new T.InstancedMesh(new T.PlaneGeometry(.206,.319),new T.MeshBasicMaterial({map,color,transparent:true,depthWrite:false}),72)
   m.count=0;m.frustumCulled=false;m.renderOrder=4+j;root.add(m)
   return m
 })
 function print(b,angle,side,skip){
   if(!local(b.x,b.z)||b.y<5.56||b.y>5.814)return false
   const inside=b.z>=glassZ
   if(!inside)supply[b.id]=1
   if(skip||hypot(b.vx,b.vz)<.17)return true
   const snow=supply[b.id]??.44
   const x=b.x+cos(angle)*side*.097,z=b.z-sin(angle)*side*.097
   data.push({age:0,snow,inside,angle:angle+PI-side*.106,x,y:inside?5.805:b.y+.045,z})
   if(data.length>72)data.shift()
   if(inside)supply[b.id]=snow*.784
   return true
 }
 function tick(dt){
   for(const f of data)f.age+=dt
   while(data.length&&data[0].age>=32)data.shift()
   for(let j=0;j<2;j++){
    const m=layers[j];let i=0
    for(const f of data){
      const ratio=j?f.snow*(f.inside?1:.46)*(1-smoothstep(f.age,2,16)):(1-smoothstep(f.age,8,32))*(f.inside?.77:1)
      if(ratio<.042)continue
      o.rotation.set(-PI/2,f.angle,0,'YXZ')
      o.position.set(f.x,f.y+j*.002,f.z)
      const s=Math.sqrt(ratio)
      o.scale.set(s*(j?.97:1.12),.61+.39*s,1);o.updateMatrix()
      m.setMatrixAt(i++,o.matrix)
    }
    m.count=i;if(i)m.instanceMatrix.needsUpdate=true
   }
 }
 return {tick,print,clear(){data.length=supply.length=0;tick(0)},stats:()=>({footprints:data.length,snowOnBoot:supply[0]})}
}

// A wool scarf falls over the curved chair back. A small stitched label faces the aisle.
function wool(root,ours){
 const w=192,h=768
 const map=paint(w,h,c=>{
   c.fillStyle=ours?'#c3201d':'#245672';c.fillRect(0,0,w,h)
   for(const y of [73,113,592,635]){
     c.fillStyle=ours?'#ffd683':'#ddd9ba';c.fillRect(0,y,w,22)
     c.fillStyle=ours?'#88372c':'#40847a';c.fillRect(0,y+22,w,6)
   }
   for(let i=0;i<w;i+=6)for(let j=0;j<h;j+=9){
     c.strokeStyle='rgba(255,220,163,'+(.08+.36*random())+')'
     c.lineWidth=1.8;c.beginPath();c.moveTo(i,j);c.lineTo(i+3,j+6);c.lineTo(i+6,j);c.stroke()
   }
   if(ours){
     c.fillStyle='#fff8dd';c.fillRect(12,228,168,61);c.fillStyle='#51281e'
     c.font='bold 35px "PingFang SC",sans-serif';c.textAlign='center';c.fillText('我的座位',96,272)
   }
 })
 const mesh=new T.PlaneGeometry(.152,.72,24,68),attr=mesh.attributes.position
 const curve=new T.CatmullRomCurve3([[.055,-.319],[.033,-.19],[.025,-.058],[.003,.015],[-.027,.03],[-.058,.012],[-.073,-.086],[-.095,-.231],[-.115,-.378]].map(([x,y])=>new T.Vector3(x,y,0)))
 for(let i=0;i<attr.count;i++){
  const z=-attr.getX(i),t=clamp(.5-attr.getY(i)/.72,0,1),p=curve.getPointAt(t)
  attr.setXYZ(i,p.x+.0045*sin(z*145+t*9)+.004*sin(z*74+t*10),p.y-z*z*.94+.003*sin(z*87+t*23),z+.054*sin(t*3.3)-.025)
 }
 mesh.computeVertexNormals()
 const m=new T.Mesh(mesh,new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:.96}))
 const tassel=new T.CylinderGeometry(.002,.004,.045,5)
 for(let i=0;i<18;i++){
   const tip=new T.Mesh(tassel,m.material)
   tip.position.fromBufferAttribute(attr,attr.count-23+i);tip.position.y-=.02;tip.rotation.z=random()*.38-.19
   m.add(tip)
 }
 m.position.set(-.626,.113,0)
 root.add(m);return m
}
function personal(root){
 const key='yungu.solstice.seat.1'
 let mine=-1,hover=-1,saved=false
 try{
   const v=JSON.parse(localStorage.getItem(key))
   if(v)mine=seats.findIndex(s=>s.x===v.x&&s.z===v.z)
   saved=mine>=0
 }catch{}
 const peg=new T.Group();wool(peg,true)
 root.add(peg)
 const c=new T.Group();root.add(c);wool(c,false)
 const note=new T.Mesh(new T.PlaneGeometry(.184,.141),new T.MeshBasicMaterial({polygonOffset:true,polygonOffsetFactor:-1}))
 note.rotation.set(-PI/2,-PI/2+.083,0,'YXZ')
 peg.add(note)
 function placeCard(){
   const data=storedPhoto()
   note.visible=!!data
   if(!data)return
   note.material.map?.dispose()
   const tex=new T.TextureLoader().load(data)
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
   note.material.map=tex;note.material.needsUpdate=true
 }
 placeCard()
 function place(){
   peg.visible=mine!==-1
   if(mine>=0){
     peg.position.copy(seats[mine])
     note.position.set(.178,.004,-seats[mine].sign*.177)
   }
   c.position.copy(seats[mine===3?13:3])
 }
 place()
 const spot=new T.Mesh(new T.RingGeometry(.026,.034,36),new T.MeshBasicMaterial({transparent:true,depthWrite:false,color:0xffc049,side:T.DoubleSide}))
 root.add(spot);spot.rotation.x=-PI/2;spot.visible=false
 const front=new T.Vector3()
 function pick(cam,on,t){
   let best=1e5;hover=-1;spot.visible=false
   if(!on||!indoors(cam.position))return
   const p=cam.position,d=cam.getWorldDirection(front)
   if(d.y>.026)return
   seats.forEach((s,i)=>{
    const x=s.x-p.x,z=s.z-p.z,y=s.y+.02-p.y
    const dot=x*d.x+y*d.y+z*d.z
    if(dot<.12||dot>2.19)return
    const error=hypot(x-dot*d.x,y-dot*d.y,z-dot*d.z)
    const score=error+.032*dot
    if(error<min(.325,.105+.16*dot)&&score<best){hover=i;best=score}
   })
   if(hover!==-1){
     spot.visible=true;spot.position.copy(seats[hover]);spot.position.y+=.034
     spot.scale.setScalar(1.05+.13*sin(t*4))
   }
 }
 function choose(){
   if(hover<0)return '对准一张课桌，再按 G'
   mine=hover===mine?-1:hover;place()
   try{
     if(mine<0)localStorage.removeItem(key)
     else localStorage.setItem(key,JSON.stringify(seats[mine]))
     saved=true
   }catch{saved=false}
   return mine<0?'已收好围巾':saved?'下次来，认准红围巾':'红围巾已放好 · 仅本次有效'
 }
 return {choose,pick,placeCard,hasCard:()=>note.visible,at:()=>hover,mine:()=>mine}
}
export function winterPlay(root,sound){
 const glass=impacts(root,sound),feet=tracks(root),seat=personal(root)
 return {glass,feet,seat,reset(){glass.clear();feet.clear()},
   frame(cam,dt,t,on){glass.tick(dt);feet.tick(dt);seat.pick(cam,on,t)},
   info:()=>({...glass.stats(),...feet.stats(),target:seat.at(),mine:seat.mine()})}
}

