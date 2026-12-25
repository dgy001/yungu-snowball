// Fly-through 03:24–03:57. A dark exposed ceiling over the books, followed
// by a slatted window gallery. The two slab undersides are at 9.90/14.20 m.
// Local offsets are chosen between the hangers of the existing luminaires.
import {stories} from './washPlan.js'
export const readingPlant=[]
export const libraryTypes=new Set(['trunk','branch','readingSpot','cassette','windowFins','shelfLight'])
function place(k,f,x,z,dy,w,d,h,q=0,v=0){
  readingPlant.push({k,f,x,z,y:stories[f]+dy,w,d,h,q,v})
}
for(const f of [1,2]){
  const a=f===1?34.854:29.92,b=66.98
  const runs=f===1?[-110.74,-102.74]:[-110.43,-106.51]
  const xs=f===1?[37.78,43.76,49.75,55.72,61.45]:[32.48,38.49,44.52,50.52,56.61,60.48,63.752]
  // Use two trunk ducts at a time, joined in bays, rather than repeating
  // independent pieces over every table. Service returns are above them.
  const sections=Math.ceil((b-a)/5.64),length=(b-a)/sections
  for(const z of runs){
    for(let j=0;j<sections;j++){
      const x=a+(j+.5)*length
      place('trunk',f,x,z,3.578,length,.57,.267)
    }
  }
  for(const [j,x]of xs.entries()){
    const front=f===1?-113.62:-113.52,back=f===1?-98.64:-102.85
    place('branch',f,x,(front+back)/2,3.87,.294,back-front,.231,1)
    for(const [t,z]of runs.entries()){
      if((j+t)%2===1)place('cassette',f,x,z,3.254,.863,.863,.34)
      else for(const s of [-1,1])place('readingSpot',f,x+s*.592,z-.471,3.297,.131,.131,.302)
    }
  }
  for(let i=0;i<6;i++){
    const left=51.246,right=67.325,span=(right-left)/6
    place('windowFins',f,left+(i+.5)*span,-121.357,3.677,span,3.964,.415)
    // Continue the fins to the glazing return. The existing gallery panel
    // fills part of the first span. Leave the old panel and its lamps intact.
    if(i===0||i>=3||f===2)place('windowFins',f,left+(i+.5)*span,-118.174,3.677,span,2.403,.415,0,1)
  }
}
// Uplights and angled lamps on the south book wall, clear of the returns
// at each column. Clips sit on the top fillets of the tall book frames.
for(const x of [38.18,46.578,54.923,63.23]){
  place('shelfLight',1,x,x>60?-98.492:-98.409,2.597,7.061,.239,.109)
}
export function readingSolids(){
  return readingPlant.map(({x,y,z,w,h,d})=>({
    type:'collider',min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]
  }))
}
export function stageLibrary(stage){
  for(const {k,x,y,z,w,d,q,v}of readingPlant){
    stage(k,v,x,y,z,q,1,k==='trunk'?w/5.6:k==='branch'?d/12:k==='windowFins'?w/2.68:1,k==='windowFins'?d/3.964:1)
  }
}
export function readingParts(k,v,{box,tube,detail,rounded,part}){
  if(k==='windowFins'){
    box('#715039',0,.345,0,2.68,.143,3.963,1)
    for(let j=0;j<16;j++){
      const x=(j-7.5)*.1675
      box(['#d69a53','#dfa763','#d49756','#e1ad73'][j%4],x,.144,0,.066,.285,3.961,1)
      box('#f0bf83',x,.003,0,.067,.009,3.962,1)
    }
    for(const z of [-1.52,1.49])box('#97623b',0,.246,z,2.679,.069,.048,1)
    return
  }
  if(k==='trunk'){
    box('#a39989',0,.131,0,5.598,.262,.563,5)
    // The grey strip and the clipped straps on the folded seam are visible
    // from a child's eye height. Secondary fasteners use the near mesh.
    for(const s of [-1,1]){
      box('#73695b',0,.062,s*.281,5.597,.031,.012,5)
      box('#817667',0,.121,s*.449,5.6,.062,.064,5)
    }
    for(let i=-2;i<=2;i++){
      const x=i*1.12
      box('#71695b',x,.128,0,.043,.278,.581,5)
      if(i%2)continue
      box('#665f51',x,.049,0,.039,.038,1.069,5)
      for(const s of [-1,1])box('#5a5953',x,.282,s*.513,.017,.489,.017,5)
    }
    detail(true)
    for(const s of [-1,1])box('#c5b9ab',0,.014,s*.258,5.589,.016,.018,5)
    return
  }
  if(k==='branch'){
    box('#827768',0,.119,0,11.999,.238,.295,5)
    box('#625c53',0,.009,.167,12,.032,.059,5)
    for(let i=-3;i<=3;i++)box('#72695d',i*1.712,.116,0,.037,.246,.307,5)
    return
  }
  if(k==='readingSpot'){
    tube('#524e43',0,.237,0,.028,.165,5)
    tube('#dddbd1',0,.082,0,.134,.166,5)
    tube('#3a3b3b',0,.004,0,.114,.015,5)
    tube('#fff2d4',0,-.004,0,.09,.012,3)
    return
  }
  if(k==='cassette'){
    box('#847d72',0,.228,0,.628,.224,.638,5)
    part(rounded,'#f4ebda',0,.072,0,.872,.136,.874,0)
    box('#534e47',0,.016,0,.742,.049,.738)
    box('#e6ded2',0,-.008,0,.609,.036,.609)
    for(const t of [-1,1])box('#cabfae',0,-.012,t*.357,.701,.024,.029,5)
    detail(true)
    for(let n=-10;n<=10;n++)box('#b9ac9c',n*.025,-.027,0,.014,.01,.524)
    box('#88c091',.382,.002,.352,.03,.008,.017,4)
    return
  }
  if(k==='shelfLight'){
    box('#9c602e',0,.035,0,7.061,.095,.229,1)
    box('#edb362',0,.014,-.104,7.061,.086,.042,1)
    box('#ffdb91',0,-.011,-.062,7.016,.025,.038,3)
    for(const s of [-1,1])box('#946135',s*3.51,-.013,.076,.039,.084,.072,1)
  }
}
