import {readingEdge,readingCases,baffles,stripLights} from './readingStair.js'
import * as THREE from 'three'
// The sequence at 03:51–03:57 shows an open, mostly empty maple stack,
// a single line of reading lights higher up and pairs at the wider end.
// The model has two changes of headroom and two independent glazed returns.
export const stairTypes=new Set(['stepCase','stepBase','folioSet','stepFin','stepBacking','stepLine','stepAC'])
const yaw=Math.atan(.10716)*2/Math.PI
const sleeve=new THREE.PlaneGeometry()
export function stageBookStair(place){
  for(const [i,{x,z,w,y,h,rows,foot}] of readingCases.entries()){
    // The axis of the stacks is parallel to the surveyed oblique wall.
    const X=x+.018,Z=z-.17
    if(y-foot>.001)place('stepBase',0,X,foot,Z,yaw,y-foot,w)
    for(let j=0;j<rows;j++){
      const shelf=y+h*j/rows
      place('stepCase',0,X,shelf,Z,yaw,h/rows,w)
      if(((i*83+j*37+i*j*7)%31<6 && j<7)||(!j&&i%4===2))
        place('folioSet',(i*7+j)%4,X,shelf+.025,Z,yaw,1,w)
    }
  }
  for(const [a,b,h] of baffles){
    const n=Math.round((b-a)/.163)
    const pitch=(b-a)/n
    for(let i=0;i<n;i++){
      const x=a+pitch*(i+.5)
      const end=readingEdge(x)-.019
      place('stepFin',0,x,h-.209,(end-122.95)/2,0,1,1,end+122.95)
    }
    const panels=Math.ceil((b-a)*.8)
    for(let k=0;k<panels;k++){
      const x=a+(k+.5)*(b-a)/panels,end=readingEdge(x)-.012
      const rise=h>15?.318:.08
      place('stepBacking',0,x,h-.046,(end-122.965)/2,0,rise,(b-a)/panels+.001,end+122.965)
    }
    for(const x of stripLights)if(x>a&&x<b){
      const mid=(readingEdge(x)-.153-122.92)*.5
      for(const s of (x>35?[-1,1]:[0]))
        place('stepLine',0,x,h-.226,mid+s*1.112,0,1,1,x>35?1.34:1.528)
    }
  }
  for(const [x,y]of [[40.486,14.19],[28.86,18.228]]){
    place('stepAC',0,x,y-.292,(readingEdge(x)-123.073)*.5,0)
  }
}
export function stairParts(type,v,{box,part,detail}){
  if(type==='stepFin'){
    box('#c78e57',0,.091,0,.058,.185,1,1)
    box('#eab774',0,.002,0,.06,.009,1,1)
  }else if(type==='stepBacking'){
    box('#765033',0,.5,0,1,1,1,1)
  }else if(type==='stepLine'){
    box('#746658',0,.045,0,.168,.087,1,5)
    box('#fff1cb',0,.005,0,.132,.011,.976,3)
  }else if(type==='stepAC'){
    box('#e5e1d7',0,.074,0,.938,.114,.938)
    box('#464749',0,.016,0,.866,.022,.866,5)
    box('#f4f2e7',0,.008,0,.745,.034,.745)
    box('#827f78',0,-.01,0,.568,.009,.568,5)
    for(let i=-8;i<=8;i++)box('#c9c3b6',0,-.017,i*.031,.554,.011,.011)
  }else if(type==='stepBase'){
    box('#bd874e',0,.5,.005,.998,1,.302,1)
    box('#936137',0,.063,-.148,.997,.126,.019,1)
  }else if(type==='stepCase'){
    box('#d6a46f',0,.5,.149,1,1,.029,1)
    box('#bd8146',0,.074,0,.996,.067,.318,1)
    box('#e8ba80',0,.095,0,.994,.033,.322,1)
    box('#f7d7a2',0,.072,-.164,.998,.073,.012,1)
    for(const s of [-1,1])box('#edc892',.49*s,.5,0,.018,1,.332,1)
    // A darker reveal against the back board gives each open cubby depth.
    box('#a66e3c',0,.914,.119,.981,.167,.029,1)
    box('#ecc08a',0,.985,0,.982,.03,.316,1)
  }else if(type==='folioSet'){
    const colours=['#ca5543','#266692','#47777a','#e8d199','#328aaf','#55444f']
    if(v%2){
      for(let i=0;i<3+v;i++){
        const h=.204+((i*7+v)%5)*.018,x=(i-2)*.043+.13
        box(colours[(i+v)%6],x,h/2+.017,-.005,.04,h,.184,7)
        box('#eee1c8',x,.078,-.099,.034,.021,.005)
      }
    }else{
      const x=v?.218:-.18
      box('#755645',x,.166,-.023,.263,.298,.051,7)
      part(sleeve,'white',x,.166,-.051,.26,.295,1,234+v,0,Math.PI)
      detail(true)
      for(let i=0;i<3;i++)box(colours[i+v],-x,.039+.037*i,.024,.264,.034,.174,7)
    }
  }
}
