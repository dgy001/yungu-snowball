import * as T from 'three'
import {filmedSign} from './corridorPlan.js'
import {trims} from './fascias.js'
import {officeRails,upperWing} from './upperPlan.js'
import {stories} from './washPlan.js'
const face=new T.PlaneGeometry()
const cream='#f7f3e8',silver='#b5bfbe',graphite='#303637'
export const schoolTypes=new Set(['researchRail','journal','upperSign','pinStrip','planningBoard'])
export function schoolDetails(place){
  for(const [f,i,x,w,h,face,top] of trims){
    if((f===3&&i===55)||face==null||!upperWing(f,i)||top-h<.51)continue
    place('upperSign',filmedSign(f,i)===undefined?f-1:4+filmedSign(f,i),x,stories[f]+h+.34*(top-h),face,0)
  }
  for(const [index,[x,z,q,w,h]]of officeRails.entries())
    place(index<2?'pinStrip':'planningBoard',index%4,x,14.4+h,z,q,1,1,w)
}
export function schoolParts(type,v,{box,part,tube,detail}){
  if(type==='upperSign'){
    box('#ddba87',0,.029,.033,.554,.278,.026,1)
    part(face,cream,0,.031,.049,.457,.268,1,v>=4?396+v:308+v)
  }else if(type==='journal'){
    const a=.041*Math.sin(v*3.14+1.66)
    box('#b1ad9f',-.013,2.814,0,.014,.299,.302,0,a)
    part(face,cream,-.023,2.821,0,.285,.292,1,312+v,0,-Math.PI/2,a)
    box('#7d7772',-.041,2.957,0,.043,.038,.078,5)
  }else if(type==='researchRail'){
    box('#c99c64',-.011,2.019,0,.044,1.049,3.271,1)
    part(face,cream,-.038,2.02,0,3.219,.993,1,300+v,0,-Math.PI/2)
    detail(true)
    for(let i=0;i<5;i++){
      const z=-.456+i*.441
      box('#efe9d8',-.046,2.384,z,.013,.017,.367,1)
      box(i%2?'#b64b2b':'#d59435',-.057,2.395,z,.018,.022,.018)
    }
  }else{
    const planning=type==='planningBoard'
    box(silver,.007,0,0,.024,1.114,1,5)
    box(planning?'#638383':'#86a5aa',.024,.0,0,.019,1.071,.987,2)
    for(const s of [-1,1]){
      box('#e1bf95',.046,s*.556,0,.036,.029,1.022,1)
      box('#d3ad82',.046,0,s*.502,.035,1.126,.013,1)
    }
    if(planning)part(face,cream,.037,.004,0,.937,.946,1,300+v,0,Math.PI/2)
    else for(let i=0;i<5;i++){
      const z=(i-2)*.186,y=.059*Math.sin(i*11.94+v)
      part(face,cream,.042,y,z,.164,.782,1,312+(v*5+i)%16,0,Math.PI/2,(i-2)*.017)
      box('#cc8a47',.053,y+.364,z,.021,.027,.044)
    }
    if(!planning)for(const s of [-1,1])box(graphite,.057,s*.506,0,.026,.007,1)
  }
}
