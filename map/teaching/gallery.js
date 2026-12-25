import {projects} from './projectArt.js'
import {paperStudies} from './paperStudies.js'
import * as T from 'three'
import {seats} from './galleryFurniture.js'
import {galleries} from './ceilingPlan.js'

export function addGallery(stage){
  for(const [f,x,z,display] of seats){
    stage('bench',0,x,1.5+4.3*f,z,1)
    if(display)stage('display',(f+Math.floor(x/8.4))%3,x,1.5+4.3*f,z,1)
  }
  for(const [f,x,z,q,,,h,unit] of galleries) {
    if(f<1||Math.abs(x-118.98)>.22||z< -82||z> -73||q||unit)continue
    stage('guide',f,x,1.5+4.3*f+h,z,0)
  }
}

export function galleryArt(){
  const c=document.createElement('canvas')
  c.width=2048;c.height=2048
  const g=c.getContext('2d')
  g.lineCap=g.lineJoin='round'
  for(let j=0;j<8;j++){
    g.save()
    g.translate(0,j*128)
    const ink='#312923'
    g.fillStyle='#fff2d9'
    g.fillRect(0,0,1024,128)
    for(let k=0;k<2;k++){
      const left=k===0,e=left?0:1024,sg=left?1:-1
      g.beginPath()
      g.moveTo(e,0);g.lineTo(e+sg*136,0);g.lineTo(e+sg*92,128);g.lineTo(e,128);g.closePath()
      g.fillStyle='#a47344';g.fill()
      g.save();g.translate(left?55:968,64)
      if(left)g.rotate(j%2?-Math.PI*.5:Math.PI*.5)
      g.strokeStyle='#f9ecd3';g.lineWidth=7
      g.beginPath();g.moveTo(0,31);g.lineTo(0,-30);g.lineTo(-25,-4)
      g.moveTo(0,-30);g.lineTo(25,-4);g.stroke()
      g.restore()
    }
    g.fillStyle=ink
    g.font='650 68px "Helvetica Neue",sans-serif'
    g.fillText((2+Math.floor(j/2))+'F',157,86)
    g.fillStyle='#af916b';g.fillRect(284,21,2,87)
    g.textAlign='left'
    g.fillStyle=ink
    g.font='600 34px "PingFang SC",sans-serif'
    g.fillText('教室',332,59)
    g.textAlign='right'
    g.fillText(j%2?'楼梯   洗手间':'教学连廊',848,59)
    g.font='500 20px "Helvetica Neue",sans-serif'
    g.fillText(j%2?'Stairs    Restrooms':'Connecting gallery',848,89)
    g.textAlign='left'
    g.fillText('Classrooms',332,89)
    g.restore()
  }
  paperStudies(g)
  projects(g)
  const t=new T.CanvasTexture(c)
  t.colorSpace=T.SRGBColorSpace
  t.anisotropy=8
  return t
}
export function galleryParts(type,v,{box,part,rounded,detail}){
  const frame='#424340'
  if(type==='bench'){
    box('#c4b4a0',-.026,.452,0,.042,.89,6.984)
    box('#968f86',-.055,.496,0,.024,.766,6.93)
    box('#d4c5ae',-.064,.085,0,.048,.144,6.96)
    box('#c59d72',-.065,.926,0,.107,.05,6.99,1)
    for(const j of [-1,0,1])box('#8a694b',-.386,.408,j*.153,.143,.071,2.41,1)
    for(const i of [-.983,0,.983]){
      for(const u of [-.59,-.173])box(frame,u,.196,i,.044,.383,.042,5)
      box(frame,-.384,.366,i,.46,.036,.054,5)
      box(frame,-.384,.035,i,.46,.038,.054,5)
    }
    detail(true)
    for(const k of [-1,1]){
      box('#dedbd0',-.081,.381,k*2.69,.018,.134,.245)
      for(const j of [-1,1])box('#313233',-.092,.381,k*2.69+j*.052,.012,.077,.083)
    }
  } else if(type==='display'){
    box('#c69f74',-.03,1.652,0,.067,1.348,3.835,1)
    box(['#b68c64','#808b88','#9c9587'][v],-.067,1.652,0,.017,1.278,3.764,6)
    const img=new T.PlaneGeometry(.492,.385)
    for(let j=0;j<6;j++){
      const t=(j-2.5)*.591
      const y=1.68+.132*Math.cos(j*3.1+v)
      box('#87684b',-.077,y-.039,t+.022,.014,.542,.533,1,.017*(j-2))
      box('#fbf8ed',-.087,y,t,.008,.55,.532,0,.017*(j-2))
      part(img,'white',-.104,y+.033,t,1,1,1,20+(j+v*2)%6,0,-Math.PI/2,.017*(j-2))
      box(j%2?'#ce5948':'#dcbd7d',-.11,y+.267,t,.026,.037,.035)
      detail(true)
      for(let l=0;l<2;l++)box(l?'#abb2ae':'#7d8e87',-.113,y-.191-l*.041,t-.066,.004,.012,.311-.11*l)
      detail(false)
    }
    img.dispose()
  } else if(type==='guide'){
    const print=new T.PlaneGeometry(2.41,.354)
    for(const k of [-1,1])box('#787674',0,-.322,k*.882,.021,.371,.021,5)
    box('#aa895e',0,-.638,0,.103,.37,2.43,1)
    part(print,'#fff',-.056,-.638,0,1,1,1,60+(v-1)*2,0,-Math.PI/2)
    part(print,'#fff',.056,-.638,0,1,1,1,61+(v-1)*2,0,Math.PI/2)
    print.dispose()
  }
}
