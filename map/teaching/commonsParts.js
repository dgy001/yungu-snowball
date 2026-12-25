import {readingPrints} from './recesses.js'
import {shopUnits} from './shopPlan.js'
import {bayParts} from './readingBays.js'
import * as T from 'three'
import {commons, extent} from './commonsPlan.js'
import {stacks,stackParts} from './learningCentre.js'

// Match the two-sided blue book window visible at 03:42–03:45. Its open
// centre is genuine negative space on both the mesh and the collision grid.
const blue='#174aaf', dark='#113678', sky='#4374cc', honey='#e1b47b'
const chalk='#eee8dc', rail='#4c5156', stone='#878982'
const ink=['#fac959','#25385c','#d77452','#81a997','#efe7bc','#276688','#d0aa88','#784443']
const disc=new T.CylinderGeometry(.49,.5,1,22)
const puff=new T.SphereGeometry(.5,20,9)
const leather=new T.SphereGeometry(.5,12,9)
const hoop=new T.TorusGeometry(.5,.009,4,28)
const face=new T.PlaneGeometry()
const core=new Set(['returnCart','returnDesk','windowSeat','sportsRack'])
export function stageCommons(stage,contact){
  if(!contact)for(const print of readingPrints)stage('readingPrint',...print)
  let j=0
  for(const {y,items} of commons)for(const [k,x,z,q,n] of items){
    if(contact){
      const [w,d]=extent(k,n)
      contact(x,y,z,q,w,d)
    }else if(shopUnits[k]) stage(k,n,x,y,z,q)
    else if(stacks[k]) stackParts(stage,k,x,y,z,q,n,j++)
    else stage(k,core.has(k)?0:(j++%(k==='plant'?2:3)),x,y,z,q)
  }
}
export function commonsParts(k,v,{box,rounded,part,tube,detail}){
  const pad=(...a)=>part(rounded,...a)
  if(['cubes','crossSeat','shellChair','discTable'].includes(k))return bayParts(k,v,{box,part,tube,rounded,detail})
  if(k==='windowSeat'){
    box('#3c3935',0,.027,0,.696,.054,2.046)
    box(blue,0,.248,0,.782,.42,2.104,7)
    for(let i=0;i<2;i++){
      pad(i?blue:'#2855b1',0,.481,(i-.5)*.862,.744,.094,.857,2)
      for(const s of [-1,1]){
        box(dark,.39*s,.243,(i-.5)*1.041,.013,.382,1.028,7)
        box(blue,.399*s,.243,(i-.5)*1.041,.016,.371,1.019,7)
      }
    }
    for(const s of [-1,1]){
      box(blue,0,1.246,s*.962,.782,1.578,.181,7)
      pad('#234ea8',0,1.261,s*.864,.739,1.476,.036,2)
      for(const r of [-1,1]){
        box(sky,r*.391,1.255,s*.874,.009,1.527,.011,7)
        box(dark,r*.391,1.252,s*1.047,.011,1.558,.012)
      }
    }
    box(blue,0,2.092,0,.784,.166,2.106,7)
    for(const s of [-1,1])box(dark,.39*s,2.01,0,.015,.007,1.732)
    // Concealed reading light with brass channel, not a screen.
    box('#e9d29e',0,2.003,0,.042,.015,1.36,5)
    box('#fff1d8',0,1.994,0,.029,.006,1.325,3)
    detail(true)
    for(let i=0;i<2;i++){
      const h=.506+i*.033,z=.555-i*.042
      box(ink[2+i],-.006,h+.034,z,.284,.032,.192,0,0,.13+i*.19)
      box(chalk,-.005,h+.034,z,.286,.022,.189,0,0,.13+i*.19)
    }
    return
  }
  if(k==='windowBench'){
    box('#8e7155',0,.042,0,.517,.081,2.078)
    box('#a88764',-.284,.234,0,.041,.315,2.114,1)
    for(const t of [.09,.38])box(honey,0,t,0,.63,.033,2.125,1)
    for(let j=-2;j<=2;j++)box('#edc78e',0,.234,j*.524,.63,.266,.031,1)
    for(const s of [-1,1])pad(['#c2b399','#77a9aa','#d5aa41'][v],0,.437,s*.53,.629,.087,1.052,2)
    for(let j=0;j<4;j++){
      const z=(j-1.5)*.524
      if((j+v)%3===1) {
        box('#f5f0e6',.032,.219,z,.442,.218,.434,7)
        box('#6d706b',.255,.261,z,.006,.041,.114,5)
      }else{
        box('#795235',.03,.136,z,.38,.043,.42,1)
        detail(true)
        for(let i=0;i<6;i++){
          const h=.148+.017*((j+v+i*5)%4)
          box(ink[(i+j+v)%8],.089,.158+h/2,z-.182+i*.056,.224,h,.054)
          box(chalk,.202,.191,z-.182+i*.056,.004,.023,.04)
        }
        detail(false)
      }
    }
    return
  }
  if(k==='roundPouf'){
    const tone=['#f3bd24','#88bfc4','#d8ded7'][v]
    part(disc,'#575450',0,.021,0,.571,.041,.571)
    part(disc,tone,0,.218,0,.722,.348,.722,2)
    part(puff,tone,0,.382,0,.714,.148,.714,2)
    part(hoop,tone,0,.387,0,.716,.716,.622,2,Math.PI/2)
    box('#a0927f',.349,.227,0,.024,.045,.076,2)
    return
  }
  if(k==='sportsRack'){
    const metal=5
    for(const s of [-1,1])for(const t of [-1,1]){
      box('#3c4952',s*.308,.68,t*.936,.036,1.236,.036,metal)
      part(disc,'#272f36',s*.307,.062,t*.926,.124,.047,.124,0,Math.PI/2)
    }
    for(let j=0;j<3;j++){
      const y=.161+.396*j
      for(const t of [-1,1]){
        box('#6b757d',0,y,t*.946,.659,.042,.054,metal)
        box('#9cabb3',.261*t,y+.071,0,.028,.142,1.909,metal)
        box('#394451',.072*t,y,0,.036,.043,1.922,metal)
      }
      for(let i=0;i<7;i++){
        const z=(i-3)*.262
        if((i*3+j)%8===3)continue
        const tone=j===0?'#edebd3':j===1?'#c16a36':'#ddb343'
        part(leather,tone,.037,y+.121,z,.237,.237,.237,2)
        detail(true)
        for(const t of [0,1.571])part(hoop,j===1?'#3f3329':'#295c90',.037,y+.121,z,.236,.236,.237,0,.23+i,t,.17*j)
        detail(false)
      }
    }
    for(const s of [-1,1])box('#45647b',0,1.311,s*.929,.708,.038,.053,metal)
    return
  }
  const cart=k==='returnCart'
  const width=cart?1.01:2.097,dep=cart?.621:.85,h=cart?.692:.82
  // Low return cart and adjacent book checkout. Shelves on the staff side
  // of the counter, small reader on the pupil's side.
  for(const t of [-1,1])for(const s of [-1,1]){
    part(disc,rail,(dep*.5-.081)*t,.079,(width*.5-.108)*s,.152,.047,.152,5,Math.PI/2)
  }
  box(rail,0,.118,0,dep-.009,.075,width-.012,5)
  box(cart?blue:'#626365',dep*.5-.027,h*.5+.06,0,.052,h-.09,width,7)
  for(const s of [-1,1]){
    box(cart?blue:'#72716e',0,h*.5+.066,s*(width*.5-.023),dep,h-.086,.042,7)
    box(sky,dep*.5+.003,h*.5+.063,s*(width*.5-.088),.012,h-.156,.022)
  }
  box(stone,0,h,0,dep,.045,width,5)
  if(cart){
    for(const s of [-1,1])box(blue,0,.881,s*.486,dep,.415,.038,7)
    box(blue,0,1.061,0,.633,.042,1.019,7)
    box(blue,.305,.761,0,.027,.111,1,7)
  }else{
    box('#d1b594',0,.865,0,.98,.066,2.125,1)
    box(blue,.431,.796,.319,.054,.658,.568,7)
    box(blue,.266,1.147,.319,.381,.069,.573,7)
    box(rail,-.176,1.047,-.502,.036,.328,.042,5)
    pad('#252a2b',-.186,1.225,-.512,.064,.368,.604,5,0,0,-.102)
    box('#89aec0',-.221,1.23,-.512,.008,.331,.563,4,0,0,-.102)
    pad('#374048',.109,.926,-.284,.252,.058,.345,5)
    pad('#59808a',.109,.956,-.284,.162,.005,.219,4)
    box('#6cc6a7',.308,1.109,.32,.057,.009,.369,3)
  }
  detail(true)
  for(let k=0;k<2;k++){
    const sign=k?-1:1,base=cart?.719:.9
    for(let j=0;j<4-k;j++){
      const z=cart?sign*.253:.75*sign
      const angle=.11*Math.sin(j*13.4+k)
      box(ink[(k+j*3)%8],.008,base+j*.043+.02,z,.284,.042,.196,0,0,angle)
      box('#fbefd1',.009,base+j*.043+.02,z,.286,.032,.191,0,0,angle)
    }
  }
}
