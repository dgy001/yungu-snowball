import {bayLights,moveToRail} from './folioPlan.js'
import {inClub} from './clubPlan.js'
import {CylinderGeometry} from 'three'
import {ceilings as labRafts} from './sciencePlan.js'
import { galleries,fillLights,panelWidths } from './ceilingPlan.js'

const floors=[0,5.8,10.1,14.4,18.7]
const wide=new Map(panelWidths.map(([f,i,w,v,s])=>[f*1000+i,[w,v,s]]))
// Stop the outer rails short of the perpendicular end piers. A thin
// upright on the west of the IT room projects into the middle of its board.
for(const key of [2114,3005,4043,1104])wide.get(key)[0]-=.166
wide.set(1151,[1.836,1.512,-.012])
export const writingWall=(f,i)=>wide.get(f*1000+i)

// Two new laboratory rafts already have twenty recessed panels. Move
// the redundant hanging fittings to uncovered bays. Heights are measured
// at both cable ends, so there is no dangling wire or lower-level slab.
export const relocatedLights=[
  // The house tracks displace nine pendants. Serve both pairs of small
  // rooms with flush downlights and light the desk under the return.
  ...[1,2].flatMap(f=>[
    [f,16.345,-113.105,-1,4.087,4.10],[f,17.836,-114.576,-1,4.087,4.10],
    [f,16.157,-99.345,-1,4.087,4.10],[f,17.848,-98.675,-1,4.087,4.10],
  ]),
  [1,24.44,-109.84,-1,2.309,2.321],
  [0,127.47,-65.6,1,3.42,5.6], [0,129.91,-65.6,1,3.42,5.6],
  [0,127.48,-62.48,1,3.42,5.6], [0,129.91,-62.48,1,3.42,5.6],
  [0,128.73,-76.61,1,3.28,5.6],[0,131.28,-76.61,1,3.28,5.6],
  [0,133.32,-76.61,1,3.28,5.6],[1,56,-120.02,1,3.28,4.1],
  ...bayLights,
  // C06 already has linear lamps in the mesh. Its six duplicate
  // fittings now light four uncovered bays on the same level.
  // L1-Room-068 has no slab overhead and receives no pendant.
  [0,109.14,-74.63,1,3.462,5.60],[0,114.15,-74.63,1,3.462,5.60],
  [0,119.16,-74.63,1,3.462,5.60],[0,78.1,-68.4,0,3.456,5.60],
  [0,119.70,-26.75,0,3.462,5.40],[0,123.90,-26.70,0,3.462,5.60],
  // Flush spots between the shop tracks replace pendants whose long
  // cables used to run right through the new slatted ceiling.
  [0,6.212,-102.417,-1,3.468,3.476],[0,9.522,-102.417,-1,3.468,3.476],
  [0,6.212,-100.639,-1,3.468,3.476],[0,9.522,-100.639,-1,3.468,3.476],
]
export const roomFittings=fillLights.filter(([f,x,z])=>
  !moveToRail(f,x,z) &&
  !(f===0&&x>42.65&&x<51&&z> -173.86&&z< -165.25) &&
  !(f===1&&inClub(x,z)) &&
  !(f===0&&x>4.48&&x<10.48&&z> -105.79&&z< -98.15) &&
  (f!==4||!labRafts.some(([l,t,r,b])=>x>l&&x<r&&z>t&&z<b))).concat(relocatedLights)
export function placeLights(stage) {
  for(const [f,x,z,q,length,width,y,unit,top] of galleries){
    const a=length/2.8,b=width/4.5
    const upper=f>=1&&x>76&&((z> -84&&z< -71)||(z> -29&&z< -22))
    stage('gallery',unit+(upper?2:0),x,floors[f]+y,z,q,1,a,b)
    stage('plenum',0,x,floors[f]+y+.015,z,q,top-y+.005,a,b)
  }
  for(const [f,x,z,q,y,top] of roomFittings) {
    if(q===-1)stage('spot',0,x,floors[f]+y,z,0)
    else{
      stage('batten',0,x,floors[f]+y,z,q)
      if(top>y+.06)for(const v of [-.506,.506])
        stage('wire',0,x+(q?v:0),floors[f]+y-.01,z+(q?0:v),q,top-y+.04)
    }
  }
}

// The longitudinal return in the senior hall is circular. Keep its grille
// in true metres even where the last bay and both light strips are narrower.
const ring=new CylinderGeometry(.5,.5,1,40)
function seniorReturn(part,box,detail){
  const disc=(c,y,d,h,m=0)=>part(ring,c,.754,y,0,d,h,d,m)
  box('#efece4',.754,-.143,0,.984,.071,.98)
  disc('#f6f3e9',-.149,.904,.058)
  disc('#b8b6ae',-.184,.849,.016,5)
  disc('#74716b',-.195,.76,.016)
  disc('#e2e0d7',-.206,.688,.033)
  disc('#f6f4ea',-.226,.631,.017)
  detail(true)
  for(let k=-12;k<=12;k++)
    box('#98958b',.754+k*.021,-.237,0,.009,.006,2*Math.sqrt(.298**2-(k*.021)**2))
  for(const s of [-1,1])box('#d0cdc4',.754+s*.131,-.241,0,.013,.007,.476)
  box('#85ad8c',1.053,-.228,.062,.012,.007,.028)
}
export function ceilingParts(type,v,{box,part,tube,rounded,detail}){
  if(type==='gallery'){
    // Long timber fins cross the corridor. Twin diffusers sit between the
    // blades. The two schools have different grilles and return slots.
    const pale=v>=2
    box(pale?'#b49369':'#83664d',0,-.008,0,2.801,.044,4.5,1)
    for(let j=0;j<16;j++){
      const x=(j-7.5)*.175
      const tone=(pale?['#e6c99e','#e8c99f','#e1c49d','#eacfaa','#e4c899']:
                        ['#d9b183','#c9a16e','#d8ae7d','#d5a56f','#d2a470'])[j%5]
      box(tone,x,pale?-.081:-.093,0,pale?.157:.065,pale?.122:.138,4.501,1)
    }
    for(const z of [-1.098,1.098]){
      box(pale?'#e3d3b3':'#786c59',0,pale?-.110:-.136,z,.119,.099,1.615,5)
      box('#faf7ef',0,pale?-.146:-.178,z,.117,.032,1.598)
      box('#fffced',0,pale?-.16:-.197,z,pale?.096:.093,.016,1.552,3)
    }
    if(v===3)seniorReturn(part,box,detail)
    else if(v%2){
      box('#f4f1e9',.754,-.157,0,.873,.116,.887)
      box('#5c5c56',.754,-.218,0,.754,.024,.757)
      box('#fffdf8',.754,-.239,0,.635,.034,.631)
      detail(true)
      for(let j=-11;j<=11;j++)
        box('#b2aea4',.754+j*.0235,-.258,0,.013,.008,.541)
      box('#94b198',1.148,-.219,.249,.015,.01,.041)
    }
  } else if(type==='plenum'){
    box('#ae967c',0,.5,0,2.799,1,4.495,1)
  } else if(type==='batten'){
    box('#adaeaa',0,-.047,0,.159,.101,1.415,5)
    box('#fff8e9',0,-.103,0,.141,.029,1.388,3)
  } else if(type==='spot'){
    tube('#faf9f7',0,-.022,0,.28,.14,5)
    tube('#676660',0,-.094,0,.22,.018)
    tube('#fff8e9',0,-.107,0,.186,.016,3)
  } else if(type==='screenTop'){
    if(!v){
    box('#e9e9e7',-.036,2.814,0,.092,.306,.214,5)
    box('#c1c7c6',-.367,2.901,0,.681,.056,.098,5)
    box('#667076',-.607,2.832,0,.077,.106,.077,5)
    part(rounded,'#eceeeb',-.645,2.739,0,.305,.122,.412)
    box('#313b42',-.728,2.676,.073,.106,.016,.114)
    box('#87b0bf',-.728,2.666,.073,.067,.01,.073,4)
    }
    // The imported clock sits directly over the centre of the board.
    const spacing=v===1?1.36:1.085
    for(const z of [-spacing,spacing]){
      for(const j of [-1,1]){
        const a=z+j*.575
        box('#89969d',-.221,2.652,a,.37,.022,.02,5)
      }
      box('#e8eae5',-.383,2.645,z,.091,.06,1.82,5)
      box('#fff6e3',-.363,2.616,z,.072,.019,1.778,3)
    }
    detail(true)
    if(!v)for(let j=0;j<9;j++)box('#859299',-.8,2.743,-.118+.028*j,.007,.054,.015)
  } else if(type==='speaker'){
    part(rounded,'#b0b7b6',-.098,2.728,0,.162,.332,.213,5)
    box('#858b8b',-.18,2.739,0,.01,.269,.175)
    detail(true)
    for(let j=0;j<19;j++)box('#aab0b0',-.188,2.62+j*.013,0,.007,.006,.157)
    box('#646967',-.178,2.595,0,.011,.015,.048)
  } else if(type==='rail'){
    box('#f0ede6',0,0,0,1,.082,.087,5)
  } else if(type==='air'){
    box('#d1d1ce',0,0,0,1,.28,.522,5)
    box('#bebdbc',0,-.079,-.3,1,.065,.057,5)
    box('#c1c0bd',0,.06,.312,1,.066,.087,5)
    for(const x of [-.44,0,.44])box('#a9aca8',x,0,0,.004,.292,.53,5)
  }
}
