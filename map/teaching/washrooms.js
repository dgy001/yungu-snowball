import {placeTheatreWash} from './theatreWash.js'
import {markers} from './washMarkers.js'
import {fixtures,allFixtures,serviceBack} from './fixtureRows.js'
import {thresholds} from './stallClearance.js'
import {stallBays} from './surveyFittings.js'
import * as T from 'three'
import {stations,stories,profiles,depthAt,cubicles,local} from './washPlan.js'

// Sweep the cross section of the solid-surface counter around the supported
// arc. All geometry (including the recessed trough) has a real side profile.
function surface(width,n,profile,depth,materialScale=1){
  const p=[],uv=[],ix=[],k=profile.length
  let length=0
  for(let i=0;i<=n;i++){
    const z=width*(2*i/n-1),v=depth(z)
    if(i)length+=Math.hypot(width*2/n,v-depth(z-2*width/n))
    for(let j=0;j<k;j++){
      const [x,y]=profile[j]
      p.push(v+x,y,z)
      uv.push(length/materialScale,y)
      if(j&&i){
        const a=i*k+j-k-1
        ix.push(a,a+k,a+k+1,a,a+k+1,a+1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix)
  g.computeVertexNormals()
  return g
}
function oval(){
  const path=new T.Shape()
  path.moveTo(-.5,-.44)
  path.absarc(0,-.44,.5,Math.PI,2*Math.PI,false)
  path.lineTo(.5,.44)
  path.absarc(0,.44,.5,0,Math.PI,false)
  path.closePath()
  return new T.ExtrudeGeometry(path,{depth:.052,steps:1,bevelEnabled:true,bevelThickness:.009,bevelSize:.009,bevelSegments:2,curveSegments:12})
}
const lens=oval()
const trim=new T.CylinderGeometry(.5,.5,1,28)
const ovalBowl=new T.LatheGeometry([[0,.124],[.11,.108],[.151,.215],[.199,.34],[.20,.385],[.19,.411],[.145,.408],[.144,.363],[.103,.268],[0,.24]].map(([x,y])=>new T.Vector2(x,y)),24)
const chrome='#93a0a5',white='#f6f6ef'
export function fitWashrooms(stage,installed=new Set(fixtures.keys())){
  placeTheatreWash(stage,stories)
  for(const [f,x,z,q,kind]of markers)stage('washMarker',kind,x,stories[f]+1.52,z,q)
  const [x,z,w]=serviceBack
  stage('serviceBack',0,x,0,z,0,1,1,w)
  for(const [j,[f,x,z,q,d=1]]of allFixtures.entries())if(j>=fixtures.length||installed.has(j))stage('china',0,x,stories[f],z,q,1,d,1)
  for(const s of [-1,1])stage('returnTile',+(s>0),-3.027,stories[1],-218.5085+s*.102,s>0?0:2)
  for(const [id,[f,x,z,q]] of stations.entries())stage('wash',id,x,stories[f],z,q)
  for(const [idx,side,w,depth,h] of stallBays){
    const [f,x,z,q]=cubicles[idx],y=stories[f]
    const [a,b]=local(x,z,q,-.782,side*w)
    stage('roll',side,a,y,b,q)
    const gate=thresholds[idx]
    const [u,v]=local(gate.x,gate.z,q,-.023,0)
    if(depth)stage('returnFrame',0,u,y,v,q)
    const [ax,az]=local(x,z,q,-.746,0)
    stage('cove',0,ax,y,az,q)
    // A small overhead rail and a true diffuser light the individual stall.
    stage('sconce',0,ax,y+2.617,az,q,Math.max(.17,h-2.612))
  }
  for(const [f,x,z,q] of cubicles)stage('bowl',0,x,stories[f],z,q)
}
export function addWetShadows(stamps){
  const stamp=(x,y,z,w,l)=>{
    const m=new T.Matrix4().makeScale(w,1,l).setPosition(x,y+.014,z)
    stamps.push([new T.Sphere(new T.Vector3(x,y,z),1.48),m])
  }
  for(const [f,x,z,,d=1]of allFixtures)stamp(x,stories[f],z,.73,.72*d)
  for(const [f,x,z,q]of cubicles){
    const [a,b]=local(x,z,q,-.415,0)
    stamp(a,stories[f],b,q%2?.71:.92,q%2?.92:.71)
  }
  for(const [f,x,z,q,i]of stations){
    const [,w,n,d]=profiles[i]
    for(let j=0;j<n;j++){
      const t=(2*j+1-n)*w/n
      const [a,b]=local(x,z,q,depthAt(i,t)-.31,t)
      stamp(a,stories[f],b,.94,.94)
    }
  }
}
export function sanitary(type,id,{box,part,tube,rounded,detail}){
  if(type==='roll'){
    // A wall-mounted roll, bracket and a small coat hook. The passed side is
    // the measured partition, not a regular row inferred from the bowl pitch.
    part(rounded,'#e6e4da',0,.869,-id*.06,.23,.144,.13,7)
    box('#817f7c',0,.83,-id*.002,.211,.18,.018,5)
    box('#fffdf7',0,.791,-id*.082,.102,.086,.021)
    detail(true)
    box('#777976',0,.854,-id*.129,.093,.035,.01,5)
    box('#292e30',0,.852,-id*.136,.039,.011,.008)
    part(trim,chrome,.056,1.588,-id*.022,.058,.047,.058,5,Math.PI/2)
    box('#a9aaa5',.056,1.606,-id*.044,.012,.05,.013,5)
    return
  }
  if(type==='sconce'){
    for(const s of [-1,1])box('#b1b1ad',s*.298,.5,0,.012,1,.012,5)
    return
  }
  if(type==='cove'){
    box('#ecebe5',0,2.602,0,.831,.068,.137)
    box('#fff6e4',0,2.564,0,.81,.019,.116,3)
    return
  }
  if(type==='returnFrame'){
    box('#88918f',0,1.965,0,.061,.048,.896,5)
    for(const k of [-1,1]){
      box('#a9aba8',-.011,1.053,k*.309,.028,1.817,.021,5)
      box('#adaeab',-.012,.164,k*.368,.022,.026,.134,5)
      tube('#a9aca9',.017,.089,k*.389,.035,.155,5)
      tube('#8a908b',.017,.016,k*.389,.088,.029,5)
    }
    detail(true)
    for(const y of [.401,1.689]){
      box('#8c908d',-.019,y,-.344,.029,.092,.087,5)
      tube('#b9b6ac',-.028,y,-.299,.026,.124,5)
    }
    part(trim,'#818786',-.024,1.094,.368,.078,.039,.078,5,0,0,Math.PI*.5)
    part(trim,'#d6d4c9',-.047,1.094,.368,.066,.01,.066,5,0,0,Math.PI*.5)
    box('#4f9a84',-.054,1.095,.368,.007,.015,.039)
    return
  }
  if(type==='bowl'){
    part(rounded,white,-.142,.478,0,.229,.623,.443,7)
    part(ovalBowl,white,-.429,0,0,1.24,1,1,7)
    part(rounded,'#dcdedc',-.411,.133,0,.306,.269,.28,7)
    part(trim,'#9fbec9',-.418,.249,0,.237,.012,.19)
    detail(true)
    const rim=new T.TorusGeometry(.177,.018,6,26)
    part(rim,'#efefeb',-.43,.412,0,1.261,1.039,.78,7,Math.PI/2)
    rim.dispose()
    part(trim,chrome,-.135,.796,0,.065,.017,.052,5)
    box('#838988',-.258,.649,0,.01,.033,.054,5)
    return
  }
  if(type!=='wash')return
  const i=stations[id][4]
  const mirrorIndex=stations.slice(0,id).reduce((n,v)=>n+profiles[v[4]][2],0)
  const [full,w,n,d]=profiles[i],wall=z=>depthAt(i,z)
  function sweep(c,profile,half=w,mat=7,offset=0,segments=32){
    const g=surface(half,segments,profile,t=>wall(t+offset))
    if(mat===44){
      // World-space spacing of the downlights along this wall. Keep the
      // vertical panel joints independent of the footprint of the beams.
      const pos=g.attributes.position,uv=g.attributes.uv
      for(let j=0;j<pos.count;j++)
        uv.setY(j,pos.getZ(j)/Math.min(.82,w*.65)+(n-2)*.5)
    }
    part(g,c,0,0,offset,1,1,1,mat)
    g.dispose()
  }
  const head=2.72
  sweep('#bea993',[[-.009,.01],[-.009,head]],w,44)
  // Solid end cheeks carry through to the tile return. Small, almost
  // flush reveals around the mirrored panel keep it clear of the wall.
  for(const side of [-1,1]){
    const half=(full-w)/2,offset=(w+half)*side
    sweep(white,[[-.044,.006],[-.044,head]],half,side<0?42:43,offset,20)
    sweep(white,[[-.046,.008],[-.046,.08]],half,5,offset,20)
    sweep(white,[[-.05,head-.03],[-.05,head]],half,7,offset,20)
    const z=side*(w+.014)
    box('#d7cccc',wall(z)-.034,head*.5,z,.065,head,.032)
    if(half>.29){
      const at=offset+.09*side,x=wall(at)
      const a=Math.atan((wall(at+.02)-wall(at-.02))/.04)
      part(rounded,'#474747',x-.151,1.087,at,.187,.298,.338,5,0,a)
      part(rounded,side===-1?'#966340':'#f6efdd',x-.22,1.087,at,.137,.268,.31,0,0,a)
      part(trim,'#453b33',x-.298,1.041,at,.045,.018,.047,0,0,0,Math.PI/2)
      box('#eeeee6',x-.219,.919,at,.016,.067,.087)
    }
  }
  // Integrated backsplash, rounded apron and inner channel. Separate
  // lip and base surfaces avoid interpolating normals across a hard fold.
  sweep(white,[[.012,.473],[-d+.036,.473],[-d+.009,.481],[-d,.504],[-d,.795],[-d+.011,.812],[-d+.027,.821],[-d+.07,.821]])
  sweep('#eeefe7',[[-d+.07,.821],[-d+.085,.81],[-d+.103,.71],[-d+.131,.685],[-.235,.685],[-.20,.71],[-.183,.816],[-.168,.821],[-.053,.821],[-.029,.846],[-.029,.956],[-.011,.963],[.016,.963]])
  sweep('#c8c7bb',[[-d+.012,.498],[-d+.012,.505]])
  for(const sign of [-1,1]){
    const z=sign*(w-.021)
    part(rounded,white,wall(z)-d/2,.651,z,d-.012,.341,.066,7)
    part(rounded,white,wall(z)-.159,.885,z,.292,.139,.064,7)
    const k=z*.681
    tube('#777371',wall(k)-.235,.411,k,.058,.145,5)
    part(trim,'#898884',wall(k)-.129,.353,k,.054,.251,.054,5,0,0,Math.PI/2)
    // Dark reveal underneath the moulded edge.
    part(rounded,'#dbd8cf',wall(z)-.101,.621,z,.178,.231,.079,7)
  }
  const spacing=(2*w)/n, mirror=Math.min(.478,spacing*.69)
  for(let j=0;j<n;j++){
    const z=(j+.5-n/2)*spacing
    const x=wall(z)-.072
    const a=Math.atan((wall(z+.022)-wall(z-.022))/.044)
    const at=(depth)=>[x-depth*Math.cos(a),z+depth*Math.sin(a)]
    for(const [rim,t,mat,c] of [[1.036,0,5,'#858479'],[1,.015,128+mirrorIndex+j,'#ffffff']]){
      const [u,v]=at(t)
      part(lens,c,u,1.54,v,mirror*rim,.49*rim,.41,mat,0,a-Math.PI/2)
    }
    const [tx,tz]=at(.04)
    tube(chrome,tx,.901,tz,.047,.17,5)
    tube('#b4babb',tx,.826,tz,.07,.013,5)
    const [ax,az]=at(.119)
    part(rounded,chrome,ax,.986,az,.197,.043,.051,5,0,a)
    const [bx,bz]=at(.188)
    tube('#627374',bx,.954,bz,.034,.034,5)
    tube('#909997',wall(z)-d*.593,.687,z,.051,.008,5)
    if(j<n-1){
      const u=z+spacing/2
      part(rounded,'#efede6',wall(u)-.072,1.156,u,.109,.219,.089,7)
      box('#888985',wall(u)-.13,1.175,u,.008,.076,.022)
    }
    detail(true)
    tube('#282e33',wall(z)-d*.593,.693,z,.032,.006)
    tube('#282e33',bx,.936,bz,.024,.005)
    box('#454e4b',tx-.024,.927,tz,.014,.018,.019,5)
    detail(false)
  }
  if(i<2){
    const a=w*.76,x=wall(a)-.138
    part(rounded,'#dedf8a',x,.847,a,.129,.049,.145,2,0,.31)
    box('#dddcc3',x-.029,.871,a,.085,.009,.128,2,0,.25)
  }
  // A dedicated dropped soffit with real recessed apertures. Sealed top
  // and shadow line above the mosaic, no stray light geometry in the hall.
  const radial=i<2?1.68:.774
  sweep('#f7f5ef',[[.025,head],[-radial,head]],full,7)
  sweep('#f2f2ed',[[-radial,head],[-radial,head+.138],[-radial,head+.16],[.025,head+.16]],full,7)
  for(const side of [-1,1])box('#eae8e0',wall(side*full)-radial/2,head+.078,side*full,radial,.157,.024)
  for(let j=0;j<Math.max(n-1,1);j++){
    const z=(j-(n-2)/2)*Math.min(.82,w*.65)
    const x=wall(z)-.426
    tube('#f6f6f2',x,head-.008,z,.118,.021,7)
    tube('#fff2d9',x,head-.019,z,.083,.012,3)
  }
}

const disc=new T.CylinderGeometry(.5,.5,1,32)
export function washMarker(kind,{part,box}){
  const porcelain='#fff9e9',edge='#ae9369',dark=kind?'#974956':'#275873'
  const round=(x,y,d,w,c)=>part(disc,c,x,y,0,d,w,d,0,0,0,Math.PI/2)
  round(.012,0,.453,.031,edge)
  round(.03,0,.424,.011,dark)
  round(.039,.107,.064,.008,porcelain)
  const paint=(y,z,h,w,r=0)=>box(porcelain,.039,y,z,.008,h,w,4,r)
  paint(.018,0,.088,.085)
  for(const s of [-1,1]){
    paint(-.082,s*.026,.111,.029)
    paint(.009,s*.061,.116,.024,-(kind?.32:.115)*s)
  }
  if(kind)for(let n=0;n<10;n++)paint(.019-.009*n,0,.012,.077+.007*n)
}
