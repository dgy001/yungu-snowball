import {trims} from './fascias.js'
import {stories} from './washPlan.js'

// Flush veneers confined to surveyed opaque returns. No narrowing of the
// passage or new openings. Leave the glazed transoms and sliding panels alone.
export function placeFascias(stage){
  for(const [f,,x,w,h,face,top,a,b]of trims){
    if(face!==null)stage('oakHead',0,x,stories[f]+h,face,0,top-h,w-.043,1)
    for(const [s,depth] of [[-1,a],[1,b]]){
      if(depth!==null)stage('oakJamb',0,x+s*(w/2+.041),stories[f],depth,0,h)
    }
  }
}
export function frameParts(type,id,{box,detail}){
  if(type==='oakHead'){
    box('#d9ad72',0,.5,.002,1,1,.017,1)
    box('#846441',0,.026,.012,1,.046,.009,1)
    box('#f1cd95',0,.046,.018,1,.017,.012,1)
    box('#fee9be',0,.338,.019,.53,.178,.022,7)
    box('#a88356',0,.244,.014,.554,.014,.016,1)
    detail(true)
    for(let i=0;i<3;i++){
      const x=(i-1)*.079
      box(['#d09d52','#658a8c','#697c85'][i],x,.342,.032,.021,.067,.005,7,0,0,.36)
    }
  }else{
    box('#d6aa70',0,.5,0,.055,1,.021,1)
    box('#efd099',0,.501,.012,.033,.997,.011,1)
    box('#888885',0,.025,.018,.055,.05,.009,5)
  }
}
