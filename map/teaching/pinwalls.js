import {upperWing} from './upperPlan.js'
import {portfolio} from './portfolio.js'
import * as T from 'three'
import {classrooms} from '../../src/classrooms.js'
import {caseRuns} from './storagePlan.js'
import {roomUses} from './roomUse.js'
import {stories} from './washPlan.js'
import {rearWalls} from './surveyFittings.js'

const sheet=new T.PlaneGeometry()
const fabric=['#93adad','#b9a785','#8aa6b7','#b0aab4']
const edge='#dec09b', steel='#a3adb1'
export function pinwalls(stage){
  for(const [j,{x,y,z}] of classrooms.entries()){
    stage('pinWall',j%4,x-3.633,y,z-4.31,2,1,1,1)
    stage('folderStrip',j%3,x+3.625,y,z-4.31,0,1,1,.921)
    stage('sideInfo',j%4,x+3.625,y,z-4.31,0)
  }
  // The actual solid wall may end short of the cupboards or have a door at
  // either end. Clip the display to the overlap with each measured wall.
  for(const [k,f,i,x,z,q,n] of caseRuns){
    if(k!=='cubby'||roomUses.has(f*1000+i))continue
    const width=n*.428
    const wall=rearWalls.find(([g,j,a,,b,s,l])=>f===g&&j===i&&Math.abs(a-x)<.14&&
      (s+2)%4===q&&Math.abs(b-z)<(width+l)*.5)
    if(!wall)continue
    const [,,cx,,cz,s,l]=wall
    const lo=Math.max(z-width*.5,cz-l/2)+.05
    const hi=Math.min(z+width*.5,cz+l/2)-.05
    if(hi-lo>1.84)stage(upperWing(f,i)?'researchRail':'projectRail',(i+f)%4,cx,stories[f],(lo+hi)/2,s,1,1,(hi-lo)/3.27)
  }
}
export function pinParts(type,v,{box,part,detail}){
  // Planes face local -X. Their backing and a rolled paper edge catch the
  // light independently of the printed atlas, even at a grazing angle.
  const base=fabric[v]
  function paper(t,z,y,w,h,a=0,x=-.047){
    box('#796f64',x+.003,y-.006,z+.006,.003,h,w,0,a)
    part(sheet,'#fff',x,y,z,w,h,1,86+t,0,-Math.PI/2,a)
    detail(true)
    box(v%2?'#396781':'#a6523e',x-.004,y+h*.436,z,.015,.019,.019,5)
    detail(false)
  }
  if(type==='pinWall'||type==='projectRail'){
    portfolio(v,{box,part,detail},type==='pinWall')
  }else if(type==='sideInfo'){
    for(const s of [-1,1]){
      box(s===1?base:'#c79864',-.011,1.622,s*2.877,.034,1.619,.979,2)
      for(const t of [-1,1])for(let k=0;k<2;k++)
        paper((v+(s+1)*3+k*4+(t+1))%16,s*2.877+t*.224,1.281+k*.694,.386,.557,.017*t)
    }
  }else if(type==='folderStrip'){
    // Two rows of document sleeves below the board in the exchange video.
    box('#638a99',-.017,.332,0,.035,.574,4.43,2)
    for(const sign of [-1,1]){
      box(steel,-.045,.33+sign*.286,0,.026,.016,4.451,5)
      box(steel,-.043,.33,sign*2.216,.022,.575,.013,5)
    }
    for(let row=0;row<2;row++){
      const y=.197+row*.271
      for(let j=0;j<12;j++){
        const z=(j-5.5)*.362
        box('#5b8193',-.039,y-.011,z,.014,.228,.347,7)
        box('#fbfaf3',-.051,y,z,.012,.217,.319,7)
        box('#d1dcd8',-.062,y-.091,z,.012,.034,.331,7)
        detail(true)
        box(['#85a6af','#cb8561','#83a187'][(j+row+v)%3],-.058,y+.068,z-.061,.004,.017,.134)
        for(let k=0;k<3;k++)box('#b0b5b0',-.059,y+.025-.025*k,z,.003,.006,.222-k*.034)
        detail(false)
      }
    }
  }
}
