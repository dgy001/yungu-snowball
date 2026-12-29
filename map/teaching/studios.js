import {projectRoom,leg} from './projectTable.js'
import {readingIsland} from './readingIslands.js'
import {roomSight,roomBand} from './roomSight.js'
import {closeToWall} from './planters.js'
import {drawComponent} from './surveyLayout.js'
import {wetMillwork} from './theatreWash.js'
import {meetingSection} from './sharedParts.js'
import {shopBounce} from './shopLight.js'
import {shopOverhead,shopTypes,storeParts} from './shopParts.js'
import {exhibitionGlow} from './exhibitionLight.js'
import {stageExhibition,exhibitionParts,exhibitTypes} from './exhibitionParts.js'
import {stairBounce} from './stairLight.js'
import {stageBookStair,stairParts,stairTypes} from './stairParts.js'
import {fitnessTypes,fitnessParts} from '../sports/fitnessParts.js'
import {stageFitness} from '../sports/fitnessPlan.js'
import {modelLessons} from './modelClass.js'
import {pairRooms,pairPieces,deskLift} from './publishedPairs.js'
import {seniorDesk} from './upperPlan.js'
import {groupWork} from './groupWork.js'
import {corridorUV} from './corridorArt.js'
import {corridorTypes,corridorParts} from './corridorParts.js'
import {corridorDisplay} from './corridorPlan.js'
import {upperUV} from './upperSchoolArt.js'
import {schoolDetails,schoolParts,schoolTypes} from './schoolDetails.js'
import {specialistRooms,instrumentSizes} from './specialistPlan.js'
import {setSpecialists} from './specialistRooms.js'
import {movementParts,movementTypes} from './movementParts.js'
import {ensembleParts,ensembleTypes} from './ensembleParts.js'
import {discoveryParts,discoveryTypes} from './discoveryParts.js'
import {interiorUV,objectLight} from './bakedRooms.js'
import {movementMirror} from './movementLight.js'
import {stageLibrary,readingParts,libraryTypes} from './readingCeiling.js'
import {libraryBounce} from './libraryLight.js'
import {readingPrint} from './readingPrints.js'
import {stageCommons,commonsParts} from './commonsParts.js'
import {specialSizes} from './commonsPlan.js'
import {scienceKind,stageScience} from './sciencePlan.js'
import {scienceTypes,scienceParts} from './scienceParts.js'
import {pierFurniture} from './galleryFurniture.js'
import {hallParts} from './hallParts.js'
import {sharedTypes,sharedParts} from './sharedParts.js'
import {sharedPiece} from './sharedRooms.js'
import {stageReturns,returnParts} from './caseReturns.js'
import {bookParts} from './bookParts.js'
import {stacks,stackParts} from './learningCentre.js'
import bookURL from './shelves.webp'
import {refitPorcelain} from './refit.js'
import {placeFascias,frameParts} from './frames.js'
import {fixtureParts} from './sanitaryParts.js'
import {stageStudios,gridRooms,kilnRooms,displayRuns,printers} from './studioPlan.js'
import {studioTypes,studioParts} from './studioParts.js'
import {pinParts,pinwalls} from './pinwalls.js'
import {entranceUnits} from './entryPlan.js'
import {entryParts} from './entryDetails.js'
import {footprints} from './workPlan.js'
import {remember} from './winterLight.js'
import {workParts} from './workrooms.js'
import {cases} from './storage.js'
import {caseParts} from './caseParts.js'
import {portfolioArt} from './portfolio.js'
import veneerURL from './oak.webp'
import viewsURL from './mirrorViews.webp'
import {installDetails,studyParts} from './studyDetails.js'
import {classroomCeilings} from './roomLighting.js'
import {addGallery,galleryParts,galleryArt} from './gallery.js'
import {washMarker,fitWashrooms,sanitary,addWetShadows} from './washrooms.js'
import {classArt} from './classArt.js'
import {lowUnits,lowRuns,refitBacks} from './springPlan.js'
import {cantilever,springBack} from './seating.js'
import {ceilingParts,placeLights,writingWall} from './ceilings.js'
import {classrooms} from '../../src/classrooms.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import workURL from '../../src/winterArt.jpg'
import { occupied as furnished, desks, seatZ, sides, axis } from './fitOut.js'
import housesURL from './houseArt.webp'
import artURL from './boards.webp'

// One static prototype per layout and palette. Coordinates stay in metres.
// Distant desks still have seats and backs. Only stationery, fittings and
// small surface details can disappear on the other side of the courtyard.
const chrome='#8a979d', frame='#39454c', chalk='#eeeae1', ash='#c28d59'
const seat=['#47788a','#687f62','#ba703c','#4c6279','#ca9745','#817275']
const cloth=['#355363','#567375','#a26840','#576992']
const spines=['#904126','#b7cfc2','#47636a','#839075','#223d52','#e4ae4f','#8d5941','#eee1bf','#9eacaa']
const block=new T.BoxGeometry()
const rounded=new RoundedBoxGeometry(1,1,1,1,.08)
const cylinder=new T.CylinderGeometry(.5,.5,1,10)
const ellipse=new T.CylinderGeometry(.5,.5,1,44)
const pot=new T.CylinderGeometry(.5,.393,1,16)
const leaf=new T.SphereGeometry(.5,7,4)
const warm=1, weave=2, lamp=3, bright=4, alloy=5
const pressed=new T.BoxGeometry()
const vector=new T.Vector3(),normal=new T.Vector3(),point=new T.Object3D(),tint=new T.Color()
function prototype(type,variant,detail,components,distant=false) {
  const positions=[],normals=[],colors=[],uv=[],indices=[]
  let fine=false
  const index=variant*7+3, fabric=seat[variant%seat.length]
  function part(shape,color,x,y,z,w,h,d,finish=0,rx=0,ry=0,rz=0) {
    if(fine!==detail)return
    const offset=positions.length/3
    point.position.set(x,y,z)
    point.scale.set(w,h,d)
    point.rotation.set(rx,ry,rz,'YXZ')
    point.updateMatrix()
    tint.set(color)
    const {position:p,normal:n,uv:st}=shape.attributes
    const matrix=new T.Matrix3().getNormalMatrix(point.matrix)
    for(let i=0;i<p.count;i++){
      vector.fromBufferAttribute(p,i).applyMatrix4(point.matrix)
      normal.fromBufferAttribute(n,i).applyNormalMatrix(matrix)
      positions.push(vector.x,vector.y,vector.z)
      normals.push(normal.x,normal.y,normal.z)
      const shade=(.87+.13*normal.y)*(.8+.2*Math.min(1,Math.max(.01,vector.y)*2.6))
      colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
      if(finish>=400){
        const [s,t]=corridorUV(finish-400,st.getX(i),1-st.getY(i))
        uv.push(63+s,t)
      }else if(finish>=300){
        const [sx,sy]=upperUV(finish-300,st.getX(i),1-st.getY(i))
        uv.push(61+sx/1024,.5-sy/2048)
      }else if(finish>=200){
        const t=finish-200,x=st.getX(i),y=1-st.getY(i)
        if(t>=32)uv.push(62+((t%8)+.02+.96*x)/8,.25-(Math.floor((t-32)/8)+.02+.96*y)*.125)
        else uv.push(62+((t%4)+.015+.304*x)/4,1.-(Math.floor(t/4)+.02+.96*y)*.09375)
      }else if(finish>=128){
        uv.push(41.25,finish-128)
      }else if(finish===1){
        // Prefer the longest side. Upright panels and the unit-height
        // cabinet / door shells keep vertical grain after instancing.
        uv.push(1,h>=Math.max(w,d)*.965?1:(w>d?0:2))
      }else if(finish>=110){
        const t=finish-110,x=st.getX(i),y=1-st.getY(i)
        if(t>=8&&t<12)uv.push(61.003+.994*x,.75-((t-8)+.037+.926*y)/32)
        else uv.push(61+((t%4)+.013+.974*x)/4,(t<8?1-Math.floor(t/4)*.125:.625)-(.014+.972*y)/8)
      }else if(finish===8){
        uv.push(8.01+.96*st.getX(i),st.getY(i))
      }else if(finish>=86){
        const tile=finish-86
        const x=st.getX(i),y=1-st.getY(i)
        if(tile<16)uv.push(60.5+(tile%4+.016+.968*x)*.125,1.-(Math.floor(tile/4)+.011+.978*y)*.1875)
        else uv.push(60.502+.496*x,.25-(tile-16+.024+.952*y)*.0625)
      }else if(finish>=70){
        const t=finish-70
        uv.push(60+((t%4)+.016+.968*st.getX(i))*.125,.5-(Math.floor(t/4)+.016+.968*(1-st.getY(i)))*.125)
      }else if(finish>=60){
        uv.push(60.001+.498*st.getX(i),1.-((finish-60)+.011+.978*(1-st.getY(i)))*.0625)
      }else if(finish>=56){
        const s=st.getX(i),t=st.getY(i)
        if(finish===56)uv.push(50.002+.324*s,.002+.163*t)
        else uv.push(50.331+.663*s,(finish===57?.085:.0015)+.08*t)
      }else if(finish>=54){
        uv.push(50.0+((finish-54)+.015+.97*st.getX(i))*.5,1/6+(.004+.192*st.getY(i))*5/6)
      }else if(finish>=50){
        uv.push(50.007+.986*st.getX(i),1.-((finish-50)+.017+.966*(1-st.getY(i)))/6)
      }else if(finish>=40){
        uv.push(finish+(finish===41?.25:Math.max(0,st.getX(i)*.111)),st.getY(i))
      }else if(finish===34){
        uv.push(30.002+.996*st.getX(i),.002+.454*st.getY(i))
      }else if(finish>=30){
        uv.push(30+((finish-30)+.004+.992*st.getX(i))*.25,.464+.532*st.getY(i))
      }else if(finish>=20){
        const tile=finish-18
        uv.push(20+((tile%4)+.019+.962*st.getX(i))*.25,
           1-(Math.floor(tile/4)+.021+.958*(1-st.getY(i)))*.5)
      }else if(finish>=10){
        const tile=finish-10
        uv.push(10+((tile%2)+.004+.992*st.getX(i))*.5,
          1-(Math.floor(tile/2)+.008+.984*(1-st.getY(i)))*.25)
      }else uv.push(finish,0)
    }
    const ix=shape.index
    for(let i=0;i<(ix?ix.count:p.count);i++)indices.push(offset+(ix?ix.getX(i):i))
  }
  const box=(...args)=>part(block,...args)
  const tube=(c,x,y,z,r,h,f=0)=>part(cylinder,c,x,y,z,r,h,r,f)
  function reading(x,h,z,num){
    for(let i=0;i<num;i++){
      const a=(i+variant)*.086-.2
      part(pressed,spines[(index+i*2)%9],x,h+.014,z,.254,.028,.188,0,0,a)
      box('#eee2c2',x+.004,h+.014,z,.253,.019,.189,0,0,a)
      h+=.029
    }
  }
  function plant(x,y,z,s) {
    part(pot,variant%2?'#bc7151':'#d1cab8',x,y+.289*s,z,.443*s,.578*s,.443*s)
    tube('#503727',x,y+.578*s,z,.427*s,.014*s)
    tube('#d2a579',x,y+.537*s,z,.45*s,.03*s)
    for(let j=0;j<16;j++){
      const compact=type==='plant'&&variant>=8
      const angle=j*2.4, l=s*(.55+.064*(j%6)), a=compact ? .17+j*.022 : .37+j*.051
      const m=Math.sin(a)*l*.43
      part(leaf,['#315439','#567649','#658248','#829552'][j%4],x+m*Math.sin(angle),y+.55*s+l*.426*Math.cos(a),z+m*Math.cos(angle),.188*s,l,.046*s,0,a,angle,.12)
    }
  }
  const kit={box,part,rounded,tube,distant,detail:v=>fine=v}
  if(type==='c10Desk'||type==='c10Chair')drawComponent(components[type],type==='c10Chair',part)
  else if(type==='pairedWork')groupWork(variant,kit)
  else if(type==='meeting')meetingSection(variant,kit)
  else if(desks[type]) {
    const [w,d,h,u]=desks[type],isLab=type==='lab',isPC=type==='study', isGroup=type==='group'
    const oval=isLab&&variant>=3
    const top=isLab?'#a3acab':isPC?'#ecedeb':type==='art'?'#e1ba88':'#f4f3ed'
    const steel=isLab?'#6d7f83':isPC?'#ecece8':'#9ca3a5'
    const shared=type==='pupil'||isGroup
    if(oval){
      box('#687b80',u,h-.094,0,.747,.064,1.134,alloy)
      part(ellipse,'#456466',u,h-.046,0,w-.016,.034,d-.016,5)
      part(ellipse,'#eef0e4',u,h-.016,0,w,.033,d,7)
    }else{
      box(steel,u,h-.079,0,w-.175,.076,d-.17,alloy)
      box(shared?'#c69d73':'#b99770',u,h-.021,0,w,.041,d,warm)
      box(top,u,h-.004,0,w+.003,.009,d+.002,shared?7:type==='art'?warm:0)
    }
    if(shared)box('#b2987b',u,h-.019,0,w+.004,.043,.006)
    for(const s of [-1,1]) for(const k of [-1,1]){
      const x=u+s*(oval?leg[0]:w/2-.068),z=k*(oval?leg[1]:d/2-.082)
      box(steel,x,h*.5-.032,z,.041,h-.071,.041,alloy,0,0,s*.047)
      fine=true
      box('#38434a',x+s*.015,.027,z,.055,.052,.058)
      box(steel,x-s*.094,h-.176,z,.028,.266,.029,alloy,0,0,s*.79)
      if(isLab&&k===1)box(steel,x,.185,0,.03,.044,oval?2*leg[1]:d-.143,alloy)
      if(shared)box(steel,x-s*(w*.25-.025),.05,z,w*.5-.044,.039,.042,alloy)
      fine=false
    }
    for(const s of sides(type)) for(const k of [-1,1]){
      const x=u+s*(w/2+.138),z=k*seatZ(type)
      const tone=shared?['#737977','#596e78','#777e7d'][variant%3]:isPC?'#394249':isLab?'#4b5a62':'#767b78'
      cantilever(kit,x,z,s,h-.735,tone,isPC)
    }
    fine=true
    if(type==='pupil'){
      // Exercise book, bottle, bag hanging against the back of the seat.
      box('#cfbfa9',u,h+.001,0,w,.002,.006)
      if(variant===0||variant===4){
        const z=-.322
        part(rounded,cloth[index%4],-.462,.477,z,.111,.337,.268,weave)
        box('#424954',-.464,.631,z,.117,.024,.253,weave)
        part(rounded,'#ad714b',-.52,.422,z,.028,.134,.213,weave)
        box('#e6c6a0',-.538,.47,z,.004,.008,.193)
        box(chrome,-.542,.459,z+.062,.009,.03,.01,alloy)
        box('#e8ded0',-.526,.551,z,.005,.032,.054)
        for(const side of [-1,1])box(frame,-.433,.698,z+side*.091,.071,.182,.023,weave)
      }
      if(variant!==1&&variant<3){
        tube(variant?'#46707c':'#b85f32',u+.143,h+.103,.517,.075,.206,alloy)
        tube(frame,u+.143,h+.22,.517,.068,.032,alloy)
        tube('#c0bbb0',u+.143,h+.199,.517,.076,.012,alloy)
        tube('#35393c',u+.143,h+.015,.517,.077,.023)
      }
    }
    if(isLab){
      box('#374e51',0,h+.07,0,.145,.14,d*.88,alloy)
      for(const z of [-.52,.5]){
        box('#bbc5c7',0,h+.148,z,.115,.025,.275,alloy)
        for(const s of [-1,1]){
          tube(s>0?'#8aa3b4':'#dfac66',s*.315,h+.073,z,.092,.146)
          tube(chalk,s*.315,h+.15,z,.096,.041)
          tube(frame,s*.315,h+.197,z,.057,.054,alloy)
        }
      }
      for(let i=0;i<5;i++)tube(spines[(i+variant)%9],-.28,h+.092,-.16+.064*i,.036,.184)
      box(ash,-.28,h+.068,-.03,.092,.074,.39,warm)
    }else if(isPC){
      for(const side of [-1,1]){
        const x=.092*side,z=side*.394
        box(frame,x,h+.257,z,.039,.346,.582,alloy)
        box('#2c505f',x+side*.021,h+.26,z,.006,.311,.548,bright)
        for(let j=0;j<6;j++)box(j%2?'#9bd2d3':'#eec38a',x+side*.025,h+.36-j*.024,z+.125-j*.009,.003,.008,.116+j*.018,bright)
        box(chrome,x,h+.083,z,.024,.153,.064,alloy)
        box(chrome,x,h+.01,z,.162,.014,.217,alloy)
        box('#3f4d58',.352*side,h+.012,z,.139,.019,.413)
        for(let k=0;k<4;k++)box('#596771',.352*side+.026*k-.039,h+.023,z,.019,.005,.4)
      }
      plant(.164,h,-.69,.266)
    }else if(type!=='pupil'||variant<3){
      reading(u-(w>.6?.28:.06),h,variant%2?.31:-.42,1+variant%3)
      box('#faf7ec',u+(w>.6?.212:0),h+.003,variant%2?-.45:.317,.283,.006,.201,0,0,-.11)
      const paperX=u+(w>.6?.212:0),paperZ=variant%2?-.45:.317
      for(let line=0;line<7;line++){
        const off=.071-line*.023
        box(line?'#a0b9c4':'#b07360',paperX-off*.11,h+.0068,paperZ+off,.223,.0008,.00167,0,0,-.11)
      }
      box('#1d4555',u+(w>.6?.24:0),h+.012,variant%2?-.43:.34,.177,.011,.014,0,0,-.39)
      if(isGroup) {
        box('#f6eddf',u,h+.001,0,.01,.003,d)
        box('#b89975',u,h+.002,0,w,.003,.009)
      }
      if(type==='art'||variant%3===1){
        tube('#98acb1',u,h+.068,.036,.104,.136,alloy)
        for(let j=0;j<7;j++)box(spines[j],u+.023*Math.sin(j),h+.154,.036+.029*Math.cos(j),.012,.19+.018*(j%4),.012,0,.11*Math.sin(j),0,j*.061-.2)
      }else if(type!=='pupil')plant(0,h,0,.308)
    }
  }else if(type==='locker'||type==='shelf'){
    const high=type==='shelf',h=high?1.57:.926
    box('#4d4945',0,.054,0,.337,.105,1.65)
    box('#a1724e',-.191,h/2,0,.026,h-.07,1.72,warm)
    for(const j of [-1,1])box('#cc9b69',0,h*.5,j*.854,.411,h,.029,warm)
    const rows=high?4:2,dy=(h-.105)/rows
    for(let j=0;j<=rows;j++)box('#e4bc8c',0,.092+j*dy,0,.416,.036,1.72,warm)
    for(let j=0;j<3;j++){
      const z=(j-1)*.56
      box('#c6915d',0,h*.5,z-.277,.39,h-.089,.022,warm)
      if(!high){
        box(variant%2?'#e4ddd1':'#c8a078',.195,h*.5+.04,z,.035,h-.142,.549,warm)
        box(frame,.223,h-.16,z+.185,.028,.035,.08,alloy)
      }
    }
    fine=true
    if(high){
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        const z=(k-1)*.56, base=.114+j*dy
        if((j+k+index)%5===0){
          box(fabric,.042,base+.116,z,.295,.23,.448,weave)
          box('#dbd7bf',.191,base+.141,z,.012,.047,.111)
        }else for(let i=0;i<7;i++){
          const t=(j*13+i*3+k*5+index)%17
          const b=.196+.0072*t
          box(spines[(t+k+i)%9],.02+.005*(i%3),base+b/2,z-.207+i*.064,.29,b,.061)
          box(chalk,.173+.005*(i%3),base+.05,z-.207+i*.064,.018,.022,.05)
        }
      }
    }else{
      plant(0,h,.54,.476)
      reading(.018,h,-.28,3)
      if(variant%2===0)reading(-.01,h,.08,2)
    }
  }else if(type==='plant')plant(0,0,0,1)
  else if(type==='sofa'){
    const c=cloth[variant%4]
    box('#77563d',0,.093,0,.758,.14,1.52,warm)
    part(rounded,c,0,.233,0,.853,.279,1.72,weave)
    part(rounded,c,-.355,.62,0,.171,.64,1.69,weave,0,0,.11)
    for(const s of [-1,1]){
      part(rounded,c,0,.408,.37*s,.736,.107,.721,weave)
      part(rounded,c,0,.501,.805*s,.844,.286,.104,weave)
    }
    fine=true
    part(rounded,variant%2?'#dfaa51':'#a5bfbc',-.132,.645,-.4,.174,.4,.406,weave,.18,0,.29)
    reading(.098,.471,.471,1)
  }else if(type==='lectern'){
    box(frame,0,.052,0,.487,.092,1.051,alloy)
    box('#e4c49b',0,.513,0,.493,.86,1.086,warm)
    box('#c59a69',-.245,.492,0,.015,.787,.944,warm)
    box('#f4ecdc',0,.959,0,.575,.052,1.171,warm)
    box('#465557',-.076,1.10,-.129,.028,.22,.374,alloy,0,0,.13)
    box('#4b7986',-.057,1.105,-.129,.007,.193,.338,bright,0,0,.13)
    box('#cdd0cf',.047,.994,-.129,.233,.017,.374,alloy)
    fine=true
    for(let j=0;j<18;j++)box('#d6b080',-.26,.492,(j-8.5)*.052,.023,.754,.038,warm)
    box('#222c39',.025,1.004,-.129,.129,.006,.321)
    reading(.018,.987,.228,2)
    tube('#628b7f',-.105,1.082,.455,.086,.195,alloy)
    tube(frame,-.105,1.186,.455,.092,.028,alloy)
  }else if(type==='shade'){
    studyParts('folds',variant,kit)
  }else if(type==='clock'){
    const disc=new T.CylinderGeometry(.5,.5,1,32)
    part(disc,frame,-.018,2.571,0,.393,.066,.393,alloy,0,0,Math.PI/2)
    part(disc,chalk,-.055,2.571,0,.359,.018,.359,0,0,0,Math.PI/2)
    disc.dispose()
    fine=true
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      box(frame,-.068,2.571+.147*Math.cos(a),.147*Math.sin(a),.01,.029,.009,0,a)
    }
    box(frame,-.073,2.617,-.027,.013,.114,.012,0,-.53)
    box(frame,-.076,2.571,.068,.013,.012,.144)
    box('#da634b',-.084,2.554,.038,.009,.007,.15,0,.42)
  }else if(type==='pin'){
    box('#c69767',-.021,1.58,0,.058,1.016,2.113,warm)
    box(['#697c73','#a48261','#6c8191'][variant],-.054,1.58,0,.017,.956,2.051,weave)
    const paper=new T.PlaneGeometry(.396,.439)
    for(let j=0;j<4;j++){
      const a=(j-1.5)*.475,h=1.58+.087*Math.sin(j*3+index),r=.081*Math.sin(index+j*4)
      box('#f4edda',-.072,h,a,.012,.481,.416,0,r)
      part(paper,'#ffffff',-.08,h,a,1,1,1,20+(j+variant*2)%6,0,-Math.PI/2,r)
      box(['#ecd28f','#b7462b','#e2e0d0'][j%3],-.091,h+.205,a,.015,.033,.077,0,.11*(j-2))
    }
    paper.dispose()
  }else if(type==='slim'||type==='cart'){
    box(frame,-.02,1.555,0,.063,1.067,2.072,alloy)
    const front=new T.PlaneGeometry(2.02,1.01)
    part(front,'#ffffff',-.054,1.555,0,1,1,1,10+variant,0,-Math.PI/2)
    front.dispose()
    box(chrome,-.075,1.014,0,.134,.04,2.064,alloy)
    if(type==='cart')for(const z of [-.799,.799]){
      box(chrome,.018,.722,z,.053,1.312,.05,alloy)
      box(frame,0,.084,z,.505,.071,.062,alloy)
      for(const x of [-.205,.205])tube(frame,x,.026,z,.058,.052)
    }
  }else if(type==='rostrum'){
    // Skin the imported podium, leaving the stock collision footprint intact.
    box('#bc976e',-.301,.489,0,.027,.937,1.347,1)
    box('#eee8dc',-.318,.524,0,.013,.796,1.22)
    for(const k of [-1,1])box('#d4b28c',-.322,.523,k*.612,.015,.812,.043,1)
    box('#b89a72',-.328,.914,0,.021,.051,1.266,1)
    box('#e8e2d4',0,1.061,0,.743,.037,1.462)
    for(const k of [-1,1])box('#b4885c',-.317,.547,k*.619,.024,.036,.038,5)
    fine=true
    reading(.094,1.081,.357,2)
    tube('#859895',.083,1.165,-.537,.091,.176,5)
    for(let j=0;j<5;j++)box(spines[j],.076,1.244,-.572+j*.016,.01,.17,.012,0,0,0,-.13+j*.04)
  }else if(type==='trimWall'){
    // Existing riser under the sliding board at the east end.
    box('#e0c198',-.05,.324,0,.078,.649,1.997,1)
    box('#ad957c',-.095,.044,0,.016,.081,2.,5)
    for(const k of [-2,-1,0,1,2])box('#b59a7b',-.091,.349,k*.334,.009,.589,.006)
  }else if(type==='teachingWall'){
    // Unit half-width. Keep the depth fixed as the two side panels expand.
    box('#dfc3a1',-.013,1.551,0,.065,1.76,1.999,1)
    box('#cb945e',-.053,1.551,0,.023,1.698,1.983,6)
    box('#f0e6d5',-.063,.661,0,.158,.048,2.003,5)
    box('#8b857c',-.138,.683,0,.018,.025,2.003,5)
    for(const s of [-1,1]){
      box('#b07a49',-.067,1.552,s*.861,.006,1.689,.004,6)
      box('#faeee0',-.068,1.606,s*.834,.009,.402,.135)
      box('#cf8966',-.077,1.76,s*.834,.007,.036,.119)
      for(let l=0;l<5;l++)
        box('#92a2a4',-.077,1.675-l*.045,s*.834,.006,.009,.107-.007*l)
      box('#8b6e47',-.071,1.971,s*.835,.013,.024,.018)
    }
  }else if(type==='boardNotes'){
    const sheet=new T.PlaneGeometry(3.77,1.033)
    part(sheet,'#fff',0,0,0,1,1,1,50+variant,0,-Math.PI/2)
    sheet.dispose()
    for(let i=0;i<4;i++)box(spines[1+i],-.027,-.59,.45+i*.124,.022,.023,.101)
  }else if(type==='writable'){
    box('#aaaaa5',-.073,1.546,0,.034,1.737,2.001,5)
    box('#f2f2eb',-.096,1.546,0,.016,1.697,1.984,7)
    const panel=new T.PlaneGeometry(1.967,1.676)
    part(panel,'#ffffff',-.107,1.546,0,1,1,1,50+variant,0,-Math.PI/2)
    panel.dispose()
    for(const s of [-1,1])box('#ece9e3',-.096,1.539+s*.866,0,.055,.029,2.011,5)
    box('#575f5d',-.129,.716,-.641,.054,.053,.122)
    for(let j=0;j<4;j++)box(spines[1+j],-.123,.714,.35+.097*j,.027,.027,.076)
  }else if(type==='springFace'){
    const panel=new T.PlaneGeometry(4.625,1.842)
    part(panel,'#fff',-.007,1.59,0,1,1,1,50+variant,0,-Math.PI/2)
    panel.dispose()
  }else if(type==='board'){
    box('#63767a',-.028,1.505,0,.061,1.426,3.248,alloy)
    box('#f3eddc',-.064,1.505,0,.025,1.365,3.18)
    const panel=new T.PlaneGeometry(3.15,1.341)
    part(panel,'#ffffff',-.081,1.505,0,1,1,1,10+variant,0,-Math.PI/2)
    panel.dispose()
    box(chrome,-.115,.81,0,.157,.042,3.24,alloy)
    fine=true
    for(let j=0;j<4;j++)box(spines[j],-.131,.847,.78+j*.179,.024,.024,.147)
    box(frame,-.123,.852,-1.162,.066,.042,.148)
  }else if(type==='houseLine'){
    // The arch is fixed to the wall above the board. Every pennant
    // has its own pair of wooden pegs and a folded lower edge.
    const height=z=>2.88+.082*z*z
    const flag=new T.PlaneGeometry(.358,.506,6,2)
    const p=flag.attributes.position
    for(let i=0;i<p.count;i++)p.setZ(i,.016*Math.cos(32*p.getX(i))*(.31-p.getY(i)))
    flag.computeVertexNormals()
    for(let i=0;i<12;i++){
      const z=(i-5.5)*.25
      box('#946836',-.092,height(z),z,.012,.012,.262,0,-Math.atan(.164*z))
    }
    for(const z of [-1.5,1.5])box(chrome,-.055,height(z),z,.125,.044,.044,alloy)
    for(let i=0;i<4;i++){
      const z=(i-1.5)*.66,h=height(z)
      part(flag,chalk,-.108,h-.243,z,1,1,1,30+i,0,-Math.PI/2,-.09*z)
      for(const k of [-1,1])box(ash,-.12,height(z+k*.119),z+k*.119,.034,.068,.025,warm)
    }
    flag.dispose()
  }else if(type==='light'){
    box(variant?'#353c42':'#e8e8e4',0,3.146,0,.219,.079,1.955,alloy)
    box(variant?'#37383a':'#e1dfdb',0,3.117,0,.212,.046,1.95)
    for(const s of [-1,1])box('#959b9b',0,3.194,s*.767,.047,.035,.047,5)
    box('#fff8eb',0,3.099,0,.188,.025,1.91,lamp)
  }else if(type==='wire')box('#696d73',0,.5,0,.011,1,.011,alloy)
  else if(['china','serviceBack','returnTile'].includes(type))fixtureParts(type,variant,kit)
  else if(['wetReturn','recessBasin','washEntry'].includes(type))wetMillwork(type,variant,kit,washMarker)
  else if(type==='washMarker')washMarker(variant,kit)
  else if(['wash','bowl','returnFrame','roll','cove','sconce'].includes(type))sanitary(type,variant,kit)
  else if(exhibitTypes.has(type))exhibitionParts(type,variant,kit)
  else if(stairTypes.has(type))stairParts(type,variant,kit)
  else if(libraryTypes.has(type))readingParts(type,variant,kit)
  else if(shopTypes.has(type))storeParts(type,variant,kit)
  else if(type==='readingPrint')readingPrint(variant,kit)
  else if(specialSizes[type])commonsParts(type,variant,kit)
  else if(corridorTypes.has(type))corridorParts(type,variant,kit)
  else if(schoolTypes.has(type))schoolParts(type,variant,kit)
  else if(movementTypes.has(type))movementParts(type,variant,kit)
  else if(discoveryTypes.has(type))discoveryParts(type,kit)
  else if(ensembleTypes.has(type))ensembleParts(type,kit)
  else if(scienceTypes.has(type))scienceParts(type,variant,kit)
  else if(sharedTypes.has(type))sharedParts(type,variant,kit)
  else if(fitnessTypes.has(type))fitnessParts(type,variant,kit)
  else if(studioTypes.has(type))studioParts(type,variant,kit)
  else if(footprints[type]||type==='overhead')workParts(type,variant,kit)
  else if(type==='roundStack'||type==='softCircle')readingIsland(type,kit,variant)
  else if(['oakFrame','bookRow','bookCrown','easel'].includes(type))bookParts(type,variant,kit)
  else if(type==='collection'||type==='pierBoard')hallParts(type,variant,kit)
  else if(type==='oakHead'||type==='oakJamb')frameParts(type,variant,kit)
  else if(type==='oakLeaf'||type==='pierCase')entryParts(type,variant,kit)
  else if(type==='pot')plant(0,0,0,.364)
  else if(['pinWall','projectRail','sideInfo','folderStrip'].includes(type))pinParts(type,variant,kit)
  else if(type==='springBack')springBack(kit)
  else if(type==='returnBay'||type==='returnUnit')returnParts(type,variant,kit)
  else if(['lowBay','caseEdge','caseBack','bank','letterDoor','sill','cubby'].includes(type))caseParts(type,variant,kit)
  else if(type==='bench'||type==='display'||type==='guide')galleryParts(type,variant,kit)
  else if(['soffit','reveal','grille','hatch','linear','folds','artRail','sheet'].includes(type))studyParts(type,variant,kit)
  else ceilingParts(type,variant,kit)
  if(!indices.length)return null
  const g=new T.BufferGeometry()
  for(const [id,values,size] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
    g.setAttribute(id,new T.Float32BufferAttribute(values,size))
  g.setIndex(indices)
  g.computeBoundingSphere()
  return g
}
function finish(tex,evening) {
  // A linear, neutral sheet of scanned oak, shared by all joinery.
  const books=new T.TextureLoader().load(bookURL)
  books.colorSpace=T.SRGBColorSpace
  books.anisotropy=6
  const veneer=new T.TextureLoader().load(veneerURL)
  veneer.wrapS=veneer.wrapT=T.RepeatWrapping
  veneer.anisotropy=4
  const reflections=new T.TextureLoader().load(viewsURL)
  reflections.colorSpace=T.SRGBColorSpace
  reflections.generateMipmaps=false
  reflections.minFilter=T.LinearFilter
  const houses=new T.TextureLoader().load(housesURL)
  houses.colorSpace=T.SRGBColorSpace
  houses.anisotropy=6
  const art=new T.TextureLoader().load(artURL)
  art.colorSpace=T.SRGBColorSpace
  art.anisotropy=6
  const paper=new T.TextureLoader().load(workURL)
  paper.colorSpace=T.SRGBColorSpace
  paper.anisotropy=4
  const lessons=classArt(),gallery=galleryArt(),work=portfolioArt()
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.65})
  mat.onBeforeCompile=s=>{
    s.uniforms.deskFlux={value:tex.daylight}
    s.uniforms.mirrorViews={value:reflections}
    s.uniforms.workArt={value:work}
    s.uniforms.gallery={value:gallery}
    s.uniforms.lessons={value:lessons}
    s.uniforms.housesArt={value:houses}
    s.uniforms.paperArt={value:paper}
    s.uniforms.displayBoards={value:art}
    s.uniforms.bookArt={value:books}
    s.uniforms.veneer={value:veneer}
    s.uniforms.fabricNoise={value:tex.ice}
    s.uniforms.dusk=evening
    const header='varying vec3 studioP; varying vec3 oakAxis;varying vec2 card; varying float leg;\n'
    s.vertexShader=header+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      card=uv;
      oakAxis=normalize(uv.y<.5?instanceMatrix[0].xyz:uv.y<1.5?instanceMatrix[1].xyz:instanceMatrix[2].xyz);
      leg=position.y;
      studioP=(instanceMatrix*vec4(position,1.)).xyz;
    `)
    s.fragmentShader=header+interiorUV+'uniform sampler2D deskFlux,mirrorViews,gallery,workArt,lessons,housesArt,paperArt,displayBoards,bookArt,veneer,fabricNoise;uniform float dusk;\n'+
      s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        float finish=floor(card.x+.001);
        vec3 w=abs(normalize(cross(dFdx(studioP),dFdy(studioP))));
        vec2 p=w.y>.64?studioP.xz:w.z>.64?studioP.xy:studioP.zy;
        float grain=texture2D(fabricNoise,p*2.7).b;
        if(finish==1.) {
          vec3 dir=abs(oakAxis);
          float a=dot(studioP,dir);
          float b=dot(studioP,abs(cross(w,dir)));
          // The end face still needs two independent coordinates.
          vec2 sheet=dot(w,dir)>.77?p:vec2(b,a);
          vec2 grainUV=sheet*vec2(.87,.655);
          float fiber=texture2D(veneer,grainUV).r-.651;
          diffuseColor.rgb*=vec3(.956,.934,.914)+fiber*vec3(1.05,1.29,1.49);
        }
        if(finish==2.)diffuseColor.rgb*=.79+.38*grain;
        if(finish==6.)diffuseColor.rgb*=.75+.52*grain;
        if(finish==7.)diffuseColor.rgb*=.898+.113*grain;
        if(finish==9.)diffuseColor.rgb*=.85+.24*grain;
        if(finish==8.){
          vec2 xy=vec2((card.x-8.49)/.96,card.y+.127);
          float rad=length(xy);
          float th=atan(xy.x,xy.y);
          float band=clamp(floor((rad-.50)/.173),0.,2.);
          float width=17.+6.*band;
          vec2 cut=vec2((fract(th*width+.5*band+.5)-.5)*rad/width,(rad-.584-.173*band)*.219);
          // Ventilation perforations, with an antialiased rim. Let the
          // actual desks show through them rather than painting black bars.
          float d=length(cut);
          float r=.009+.002*band;
          float fade=smoothstep(.008,.035,fwidth(rad));
          if(abs(xy.x)<.397&&abs(th)<.97&&d<r*(1.-fade*.94))discard;
          if(abs(xy.x)<.395&&abs(th)<.97)diffuseColor.rgb*=.62+.38*smoothstep(r,r+.004+fwidth(d),d);
          diffuseColor.rgb*=.91+.11*grain+.105*card.y;
        }
        if(finish==40.){
          vec2 localCell=abs(fract(p/.6+.5)-.5);
          vec2 seam=1.-smoothstep(vec2(.0008),vec2(.0015)+fwidth(p)*1.4,localCell);
          diffuseColor.rgb*=1.-.052*max(seam.x,seam.y);
         }else if(finish>=63.)diffuseColor.rgb=texture2D(workArt,vec2((card.x-62.)*.5,card.y)).rgb;
        else if(finish>=62.)diffuseColor.rgb=texture2D(bookArt,vec2(card.x-62.,card.y)).rgb*.81;
        else if(finish>=61.)diffuseColor.rgb=texture2D(workArt,vec2((card.x-61.)*.5,card.y)).rgb;
        else if(finish>=60.)diffuseColor.rgb=texture2D(gallery,vec2(card.x-60.,card.y)).rgb;
        else if(finish>=50.)diffuseColor.rgb=texture2D(lessons,vec2(card.x-50.,card.y)).rgb;
        else if(finish==41.){
          // One small, first-hit panorama per mirror. No exterior environment
          // map or screen-space feedback: a wall in front of the probe wins.
          vec3 face=normalize(cross(dFdx(studioP),dFdy(studioP)));
          vec3 ray=reflect(normalize(studioP-cameraPosition),face);
          float index=floor(card.y+.5);
          // Correct the nearby facing wall for the player's low eye height.
          // Elsewhere the mirror keeps the unmodified first-hit hemisphere.
          if(index<8. && ray.x>.16){
            float floor1=step(3.5,index);
            vec3 hit=studioP+ray*((mix(.757,.497,floor1)-studioP.x)/ray.x);
            float centre=mix(-224.94,-218.93,floor1);
            if(abs(hit.z-centre)<mix(2.48,2.52,floor1) && hit.y>floor1*5.8 && hit.y<floor1*5.8+3.05){
              float k=mod(index,4.);
              float dx=abs(k-1.5)>1.?1.:0.;
              vec3 probe=vec3(mix(-3.042+.189*dx,-2.498+.335*dx,floor1),
                              1.54+5.8*floor1,mix(-224.53,-218.55,floor1)+(1.5-k)*mix(.6155,.6235,floor1));
              ray=normalize(hit-probe);
            }
          }
          vec2 field=vec2(atan(ray.x,ray.z)*.159154943+.5,.5-asin(clamp(ray.y,-1.,1.))*.318309886);
          vec2 tile=vec2(mod(index,8.),floor(index/8.));
          vec2 uv=(tile+clamp(field,vec2(.002,.004),vec2(.998,.996)))/vec2(8.,6.);
          vec3 silver=texture2D(mirrorViews,vec2(uv.x,1.-uv.y)).rgb;
          diffuseColor.rgb=silver*vec3(.954,1.025,1.086)+vec3(.014,.017,.018)+.004*grain;
        }else if(finish==42.||finish==43.){
          vec2 t=vec2(fract(card.x)/.111,leg)*19.25;
          vec2 cell=floor(t);
          float rand=fract(sin(dot(cell,vec2(34.647,19.322)))*143.456);
          float level=clamp(.055+.926*pow(max(leg,0.)/2.78,1.61)+.55*(rand-.5),.04,1.);
          vec3 tile=finish==42.?mix(vec3(.044,.068,.255),vec3(.505,.796,.881),level):
            mix(vec3(.332,.074,.107),vec3(.912,.696,.59),level);
          vec2 dist=min(fract(t),1.-fract(t));
          vec2 joint=smoothstep(vec2(.004),vec2(.037)+fwidth(t)*.42,dist);
          float g=mix(min(joint.x,joint.y),.895,smoothstep(.16,.85,max(fwidth(t.x),fwidth(t.y))));
          diffuseColor.rgb=mix(vec3(.858,.84,.81),tile,.43+.57*g)*(.71+.18*grain+.10*rand);
        }else if(finish==46.){
          vec2 shellUV=vec2(fract(card.x)/.111,card.y);
          vec2 edges=min(shellUV,1.-shellUV);
          float rim=smoothstep(.026,.046,min(edges.x,edges.y));
          vec2 yarn=abs(fract(shellUV*vec2(83.,99.))-.5);
          float fade=smoothstep(.24,.95,84.*max(fwidth(shellUV.x),fwidth(shellUV.y)));
          if(rim>.9&&max(yarn.x,yarn.y)<.29*(1.-fade))discard;
          diffuseColor.rgb=vec3(.021,.026,.033)*(1.+rim*(1.46+.91*grain));
        }else if(finish==44.){
          float h=2.72-leg;
          float x=fract(card.x)/.111;
          float phase=cos(card.y*6.2831853);
          float spot=exp(-3.68*h)*pow(.5+.5*phase,3.1-.93*min(h,2.));
          float seam=1.-smoothstep(.006,.035+fwidth(x)*4.,abs(fract(x*11.5)-.5));
          diffuseColor.rgb=vec3(.424,.385,.354)*(.92+.12*grain-.12*seam)*(.66+.34*smoothstep(.22,1.21,leg));
          diffuseColor.rgb+=vec3(1.,.925,.827)*spot*1.87;
        }else if(finish>=30.)diffuseColor.rgb=texture2D(housesArt,vec2(card.x-30.,card.y)).rgb;
        else if(finish>=20.)diffuseColor.rgb=texture2D(paperArt,vec2(card.x-20.,card.y)).rgb;
        else if(finish>=10.)diffuseColor.rgb=texture2D(displayBoards,vec2(card.x-10.,card.y)).rgb;
        float fy=studioP.y<5.66?0.:clamp(floor((studioP.y-5.66)/4.3)+1.,1.,4.);
        vec2 fluv=(vec2(mod(fy,3.),floor(fy/3.))+(studioP.xz+vec2(11.,235.))/vec2(176.,236.))/vec2(3.,2.);
        vec3 incident=texture2D(deskFlux,vec2(fluv.x,1.-fluv.y)).rgb;
        float sky=incident.g*(1.-dusk*.9);
        float shade=.765+.235*smoothstep(.0,.16,leg);
        if(finish<10.&&finish!=3.&&finish!=4.) {
           float chair=.84+.16*smoothstep(.13,.755,leg);
           shade*=(.821+.19*incident.b+.21*sky)*chair;
           diffuseColor.rgb*=vec3(1.+.04*sky,1.+.087*sky,1.+.143*sky);
        }
        if(finish==40.){
          // Cooler edge near a window. The cove stays slightly darker in the corners.
          shade=1.;
          diffuseColor.rgb*=vec3(.892,.918,.963)*(.869+.12*incident.b+.123*sky);
        }
        diffuseColor.rgb*=shade;
        totalEmissiveRadiance=vec3(1.,.89,.72)*diffuseColor.rgb*
          (finish==40.?1.04:finish==3.?5.9:finish==4.?1.37:finish>=50.?.46:finish==41.?.552:finish>=42.?.52:finish>=10.?.55:finish==7.?.44:.288+.163*dusk);
        if(finish<10. && finish!=3. && finish!=4.) {
          totalEmissiveRadiance+=diffuseColor.rgb*(.168*incident.b+.27*sky*sky)*(.61+.39*w.y);
        }
        ${libraryBounce}
        ${stairBounce}
        ${exhibitionGlow}
        ${shopBounce}
        ${movementMirror}
        ${objectLight}
      `).replace('#include <lights_fragment_begin>',T.ShaderChunk.lights_fragment_begin.replace(
        'getDirectionalLightInfo( directionalLight, directLight );',
        `getDirectionalLightInfo( directionalLight, directLight );
         #if UNROLLED_LOOP_INDEX == 0
          directLight.color*=deskSun;
         #endif`))
      .replace('#include <opaque_fragment>',`
        if(deskSun<1. && finish!=3. && finish!=4.){
          vec3 bright=max(outgoingLight-.6,vec3(0.));
          outgoingLight-=bright*bright/(bright+vec3(.414));
        }
        #include <opaque_fragment>`)
      .replace('#include <roughnessmap_fragment>',
        'float roughnessFactor=finish==1.?.46:finish==5.?.34:finish==7.?.31:finish>=41.&&finish<=43.?.24:finish==2.?.91:.68;')
      .replace('#include <metalnessmap_fragment>','float metalnessFactor=finish==5.?.39:0.;')
  }
  return mat
}

// Reuse buffers. Frustum and floor tests run per instance, never per screw.
// One draw call per active prototype, even with dozens of rooms in sight.
export function studios(scene,tex,evening,campus,components){
  const groups=new Map(), material=finish(tex,evening)
  function stage(type,v,x,y,z,q,scale=1,sx=1,sz=1) {
    if(type==='plant'&&closeToWall(x,y,z))v=8+(v%2)
    const key=type+v
    if(!groups.has(key))groups.set(key,{type,v,list:[]})
    const m=new T.Matrix4().makeRotationY(-q*Math.PI*.5).setPosition(x,y,z)
    m.scale(new T.Vector3(sx,scale,sz))
    groups.get(key).list.push(m)
  }
  placeLights(stage)
  modelLessons(stage)
  fitWashrooms(stage,refitPorcelain(campus))
  placeFascias(stage)
  addGallery(stage)
  pierFurniture(stage)
  stageStudios(stage)
  stageScience(stage)
  setSpecialists(stage)
  schoolDetails(stage)
  corridorDisplay(stage)
  shopOverhead(stage)
  stageCommons(stage)
  stageFitness(stage)
  stageLibrary(stage)
  stageBookStair(stage)
  stageExhibition(stage)
  cases(stage)
  stageReturns(stage)
  lowUnits(stage)
  pinwalls(stage)
  for(const [x,y,z,q] of refitBacks(campus))stage('springBack',0,x,y,z,q)
  entranceUnits(stage)
  installDetails(stage)
  for(const [i,r] of classrooms.entries()){
    stage('springFace',(i+1)%4,r.x+3.617,r.y,r.z-4.31,0)
    stage('screenTop',1,r.x+3.634,r.y+.052,r.z-4.31,0)
    for(const s of [-1,1])stage('speaker',0,r.x+3.69,r.y+.084,r.z-4.31+s*2.84,0)
  }
  for(const [f,i,role,y,items] of furnished){
    if(specialistRooms.has(f*1000+i))continue
    const wall=writingWall(f,i), pc=role==='study'
    const science=scienceKind(f,i)
    const attached=f===1&&i===82
    const atelier=gridRooms.has(1000*f+i)
    const choices=attached?[...items,['board',134.8,-87.72,0]]:items
    let j=i*17+f*11
    for(const [kind,x,z,q,h1,h2] of choices) {
      if(kind==='light'&&(science||classroomCeilings.has(1000*f+i)))continue
      if(kind==='island'&&f===1&&[20,22,24,26,27].includes(i)){
        stage(kind,3+(i%3),x,y,z,q)
        continue
      }
      if(kind==='lab'&&projectRoom(f,i)){
        stage(kind,3+(j++%3),x,y,z,q)
        continue
      }
      if(science&&kind==='lab'){
        stage(science,0,x,y,z,q)
        continue
      }
      if(atelier&&kind==='light'){
        stage('taskLight',0,x,y,z,q)
        continue
      }
      const subject=role==='lab'?[1,2,3,7][i%4]:role==='art'?4:role==='read'?5:role==='talk'?6:(i+f)%8
      const v=kind==='light'?Number(pc):['board','slim','cart'].includes(kind)?subject:kind==='clock'?0:kind==='plant'?i%2:(j++ + 2*i)%3
      const [u,t]=axis[q]
      const piece=sharedPiece(role,kind)
      if(piece!==kind){
        stage(piece,(i+f+v)%3,x,y,z,q,1,1,kind==='study'&&piece==='forumTable'?1.22:kind==='group'&&piece==='oakTable'?.82:1)
        continue
      }
      if(kind==='board' && wall){
        const [half,shift,offset]=wall
        const a=x+offset*u-t*shift,b=z+offset*t+u*shift
        const width=Math.min(2.52,.693*half)
        stage('teachingWall',0,a,y,b,q,1,1,half)
        if(role==='base'&&half>2.04){
          stage('folderStrip',(f+i)%3,a,y,b,q,1,1,Math.min(1.13,half*.337))
        }
        if(attached){
          stage('trimWall',0,a-.039,y,b,q,1,1,half)
          stage('rostrum',0,132.894,y,-87.726,0)
        }
        if(atelier&&half>=1.91){
          stage('pullDown',kilnRooms.has(1000*f+i)?0:1,a,y,b,q,1,1,Math.min(3.62,1.73*half))
          stage('pendant',1,a-u*2.21,y,b-t*2.21,q)
        }else{
          const projector=role==='base'&&!attached
          stage('writable',attached?0:(f+i)%4,a,y,b,q,1,1,width)
          stage('screenTop',projector?2:0,a,y,b,q,1,1,Math.min(1,half*.46))
          if(projector)stage('pendant',0,a-u*2.12,y,b-t*2.12,q)
        }
        if(half>2.18)for(const s of [-1,1]){
          stage('speaker',0,a-t*s*half*.83,y,b+u*s*half*.83,q)
        }
        continue
      }
      if(kind==='clock'&&wall)continue
      if(kind==='pupil'){
        const desk=seniorDesk(f,i,x,z)
        if(pairRooms.has(f*1000+i)){
          pairPieces(x,z,q,(piece,u,v,r)=>stage(piece,0,u,y,v,r))
          // North wing groups also have workbooks, but no assigned screens.
          const work=desk<0?[3,5,1,4][(j+f)%4]:desk
          stage('pairedWork',work,x,y+deskLift,z,q)
          continue
        }
        if(desk>=0){
          stage(kind,3+v,x,y,z,q)
          stage('pairedWork',desk,x,y,z,q)
          continue
        }
      }
      if(kind==='c10Desk'||kind==='c10Chair')stage(kind,0,x,y,z,q)
      else if(instrumentSizes[kind])stage(kind,0,x,y,z,q)
      else if(stacks[kind])stackParts(stage,kind,x,y,z,q,h1,j)
      else if(kind==='pot')stage('pot',v,x,y+1.482,z,q)
      else if(kind==='lowCase')stage('locker',v,x,y,z,q,.8,.91,h1)
      else if(kind==='shelf'||kind==='locker'||kind==='pin')stage(kind,v,x,y,z,q,1,1,h1??1)
      else stage(kind,v,x,y,z,q)
      if(kind==='board' && (role==='read'||role==='art'))stage('houseLine',0,x,y,z,q)
      if(kind==='light'){
        stage('wire',0,x+t*.77,y+3.17,z-u*.77,q,h1-3.155)
        stage('wire',0,x-t*.77,y+3.17,z+u*.77,q,h2-3.155)
        if(pc&&!(f===2&&i===150)&&Math.min(h1,h2)>3.7){
          stage('air',0,x,y+3.51,z,q+1,1,1.953,1)
          for(const a of [-1,1])stage('wire',0,x+t*.602*a,y+3.63,z-u*.602*a,q,Math.max(.04,(a>0?h1:h2)-3.61))
        }
      }
    }
  }
  const noShadow=new Set(['sheet','linear','soffit','reveal','hatch','grille','wire','spot','batten','gallery','plenum','air','overhead','light','clock','pin','boardNotes','writable','springFace','houseLine','washMarker','readingPrint','trimWall','teachingWall','springBack'])
  const packets=[]
  for(const {type,v,list} of groups.values()){
    for(const detail of [false,true]){
      const geo=prototype(type,v,detail,components)
      if(!geo)continue
      remember(type,geo,list)
      const rule=roomSight(type,detail,stairTypes.has(type)||exhibitTypes.has(type))
      function batch(g,cast=false){
        const mesh=new T.InstancedMesh(g,material,list.length)
        mesh.name='Teaching_'+type
        mesh.frustumCulled=false
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        mesh.castShadow=cast
        mesh.receiveShadow=true
        scene.add(mesh)
        return mesh
      }
      const mesh=batch(geo,!noShadow.has(type))
      const distant=rule.cloth?batch(prototype(type,v,false,components,true),false):null
      const centers=list.map(m=>geo.boundingSphere.clone().applyMatrix4(m))
      geo.computeBoundingBox()
      const boxes=list.map(m=>geo.boundingBox.clone().applyMatrix4(m))
      packets.push({centers,boxes,mesh,distant,list,detail,rule})
    }
  }
  const updateShadows=deskShadows(scene)
  function upload(mesh,count){
    mesh.visible=count>0
    mesh.count=count
    if(!count)return
    mesh.instanceMatrix.clearUpdateRanges()
    mesh.instanceMatrix.addUpdateRange(0,count*16)
    mesh.instanceMatrix.needsUpdate=true
  }
  return (p,frustum,hidden)=>{
    updateShadows(p,frustum)
    for(const {centers,boxes,mesh,distant,list,detail,rule} of packets){
      let count=0,far=0
      for(let i=0;i<list.length;i++){
        const ball=centers[i],band=roomBand(rule,detail,p,ball.center)
        if(!band || !frustum.intersectsSphere(ball) || (hidden && hidden(boxes[i])))continue
        if(band===2)distant.setMatrixAt(far++,list[i])
        else mesh.setMatrixAt(count++,list[i])
      }
      upload(mesh,count)
      if(distant)upload(distant,far)
    }
  }
}

// A single transparent draw for soft contact on the current floor. The plane
// stays within the room, depth-tested, and fades out before the next storey.
function deskShadows(scene){
  const stamps=[]
  for(const [f,i,,y,items] of furnished)for(const [kind,x,z,q,span] of items){
    if(kind==='pupil'&&pairRooms.has(f*1000+i)){
      pairPieces(x,z,q,(piece,u,v)=>{
        const desk=piece==='c10Desk'
        const m=new T.Matrix4().makeScale(desk?.94:.69,1,desk?1.44:.66).setPosition(u,y+.009,v)
        stamps.push([new T.Sphere(new T.Vector3(u,y,v),1.2),m])
      })
      continue
    }
    const d=desks[kind]
    const stack=stacks[kind]
    const extent=stack?[stack[0],stack[2]*(span??1)]:d?[kind==='pupil'?1.11:1.92,d[1]]:specialSizes[kind]??instrumentSizes[kind]??footprints[kind]??({
      c10Desk:[1.18,.64],c10Chair:[.416,.448],shelf:[.46,1.7*(span??1)], lowCase:[.4,1.7*span], locker:[.46,1.7*(span??1)],sofa:[.91,1.78],plant:[.42,.42],lectern:[.58,1.21]
    })[kind]
    if(!extent)continue
    const [w,h]=q%2?[extent[1],extent[0]]:extent
    const m=new T.Matrix4().makeScale(w+.42,1,h+.42).setPosition(x,y+.009,z)
    stamps.push([new T.Sphere(new T.Vector3(x,y,z),1.8),m])
  }
  for(const [f,,x,z,q,n] of [...displayRuns,...printers]){
    const w=n*.79, y=f?1.5+4.3*f:0,[u,v]=axis[q]
    const m=new T.Matrix4().makeRotationY(-q*Math.PI*.5).scale(new T.Vector3(1.13,1,w+.25))
      .setPosition(x+u*.31,y+.014,z+v*.31)
    stamps.push([new T.Sphere(new T.Vector3(x,y,z),w*.51),m])
  }
  for(const {x,y,z,n,pitch,d} of lowRuns){
    stamps.push([new T.Sphere(new T.Vector3(x,y,z),n*pitch*.54),
      new T.Matrix4().makeScale(d+.38,1,n*pitch+.48).setPosition(x+d*.5,y+.012,z)])
    for(const u of [-1,1])for(const v of [-1,0,1]){
      const a=x+3.64+(v===0?2.36:2.23)*u,b=z+1.94*v
      stamps.push([new T.Sphere(new T.Vector3(a,y,b),1.41),
        new T.Matrix4().makeScale(1.87,1,2.11).setPosition(a,y+.011,b)])
    }
  }
  const contact=(x,y,z,q,w,d)=>{
    const [a,b]=q%2?[d,w]:[w,d]
    const m=new T.Matrix4().makeScale(a+.36,1,b+.48).setPosition(x,y+.01,z)
    stamps.push([new T.Sphere(new T.Vector3(x,y,z),d*.57+.3),m])
  }
  stageExhibition(null,contact)
  cases(null,contact)
  pierFurniture(null,contact)
  stageReturns(null,contact)
  stageScience(null,contact)
  setSpecialists(null,contact)
  stageCommons(null,contact)
  stageFitness(null,contact)
  entranceUnits((k,v,x,y,z,q,h,w,d)=>{
    const leaf=k==='oakLeaf'
    const u=leaf?.204:w+.188,t=leaf?d+.12:.593
    stamps.push([new T.Sphere(new T.Vector3(x,y,z),1.16),
      new T.Matrix4().makeScale(u,1,t).setPosition(x,y+.011,z+(leaf?d*.5:.191))])
  })
  addWetShadows(stamps)
  const material=new T.ShaderMaterial({
    vertexShader:`varying vec2 p;
      void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 p;
      void main(){vec2 a=abs(p);float d=length(max(a-.46,0.));
        float edge=1.-smoothstep(0.,.54,d);
        gl_FragColor=vec4(.077,.058,.043,.23*edge);}`,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  })
  const mesh=new T.InstancedMesh(new T.PlaneGeometry().rotateX(-Math.PI/2),material,stamps.length)
  mesh.frustumCulled=false
  mesh.name='Classroom_contact'
  mesh.renderOrder=-2
  scene.add(mesh)
  return (p,frustum)=>{
    let n=0
    for(const [sphere,m] of stamps){
      const dy=p.y-sphere.center.y
      if(dy<0||dy>4.3||p.distanceToSquared(sphere.center)>900||!frustum.intersectsSphere(sphere))continue
      mesh.setMatrixAt(n++,m)
    }
    mesh.count=n
    mesh.visible=n>0
    if(n){
      mesh.instanceMatrix.clearUpdateRanges()
      mesh.instanceMatrix.addUpdateRange(0,n*16)
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}
