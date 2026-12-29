import {projectRoom,leg,ovalContact,whiteTop} from './projectTable.js'
import {pairRooms,classroomPairs,pairPieces,deskLift} from './publishedPairs.js'
import {westGroup,publishedGroup,componentHits} from './surveyLayout.js'
import {meetings,meetingLayout} from './meetingPlan.js'
import {fittedRoomSolids} from './roomFittings.js'
import {workCaseSolids} from './worksPlan.js'
import {bayVolumes} from './folioPlan.js'
import {clubSolids} from './clubPlan.js'
import {corridorSolids} from './corridorPlan.js'
import {exhibitionSolids} from './exhibitionPlan.js'
import {specialistRooms,specialistSolids,instrumentSizes,specialistVolumes} from './specialistPlan.js'
import {officeRails,seniorDesk,deskSupplies} from './upperPlan.js'
import {volume} from './storage.js'
import {readingSolids} from './readingCeiling.js'
import {readingVolumes} from './readingStair.js'
import {visitorSolids} from './visitorPlan.js'
import {fitnessVolumes} from '../sports/fitnessPlan.js'
import {arrangeRoom} from './openRooms.js'
import {commonVolume,specialSizes,commonsSolids} from './commonsPlan.js'
import {storageChanges,scienceKind,scienceSolids,benchSolids} from './sciencePlan.js'
import {sharedLayout,sharedPiece} from './sharedRooms.js'
import {returnVolumes} from './caseReturns.js'
import {readingLayout,stacks,roundVolumes} from './learningCentre.js'
import {interiorAisles} from './interiorAisles.js'
import {studioContents,studioSolids} from './studioPlan.js'
import {arrangeTables} from './tableGroups.js'
import {lowSolids} from './springPlan.js'
import {entranceSolids,clearClassDoor} from "./entryPlan.js"
import {keepDoorsOpen} from './doorClearance.js'
import {actualRooms} from './roomUse.js'
import {footprints,workVolumes} from './workPlan.js'
import {keepItem,storageSolids} from './storage.js'
import {classroomCeilings,ceilingVolumes} from './roomLighting.js'
import {furnitureVolumes} from './galleryFurniture.js'
import { washSolids } from './washPlan.js'
import { writingWall } from './ceilings.js'
import { spaces } from './spaces.js'
import { wings } from './wings.js'

// All placements feed the renderer, collision columns, routes and map.
export const furnished = [...spaces, ...wings].map(([f,i,r,y,items])=>
  [f,i,r,y,keepDoorsOpen(f,i,items.filter(([kind],j)=>keepItem(f,i,j,kind)))])

// Model-local X points towards the front wall. Share these dimensions with
// the renderer. Individual seats leave gaps between rows and under the tops.
export const desks = {
  meeting:[1.16,1.616,.761,0],
  pupil: [.59, 1.30, .731, .19],
  group: [1.10, 1.40, .735, 0],
  lab: [...whiteTop,0],
  art: [1.14, 1.74, .778, 0],
  study: [1.08, 1.71, .744, 0],
}
export const seatZ = type => type === 'pupil' ? .322 : type === 'group' ? .347 : .404
export const sides = type => type === 'pupil' ? [-1] : [-1,1]
export const axis = [[1,0],[0,1],[-1,0],[0,-1]]
// The pinboard next to a wide teaching wall must stop at its frame.
// Keep the actual panel width in the placement used by both meshes and hits.
function pinWidths(f,i,items){
  const wall=writingWall(f,i)
  const board=items.find(v=>v[0]==='board')
  if(!wall||!board)return items
  const [half,shift]=wall, [,a,b,q]=board, [dx,dz]=axis[q]
  return items.map(item=>{
    const [type,x,z,r]=item
    if(type!=='pin'||q!==r||Math.abs(dx*(x-a)+dz*(z-b))>.28)return item
    const dist=Math.abs(dx*(z-b)-dz*(x-a)-shift)
    const width=Math.min(1,(dist-half-.042)/1.057)
    if(f===4&&i===8)return ['pin',x,z+.23,r,.548]
    return [type,x,z,r,width]
  })
}
export const occupied=actualRooms(furnished).map(([f,i,r,y,l])=>{
  if(westGroup.has(f*1000+i))return [f,i,'seminar',y,publishedGroup(f*1000+i,l)]
  if(r==='talk'&&meetings.has(f*1000+i))return [f,i,'meeting',y,meetingLayout(f*1000+i,l)]
  if(r==='side')return [f,i,r,y,l]
  const special=specialistRooms.get(f*1000+i)
  if(special)return [f,i,special.role,y,special.items]
  const items=interiorAisles(f,i,studioContents(f,i,clearClassDoor(f,i,l)))
  const [kind,parts]=sharedLayout(f,i,r,storageChanges(f,i,items))
  const key=f*1000+i
  if(pairRooms.has(key)) {
    const role=r==='base'?'base':'lesson'
    return [f,i,role,y,pinWidths(f,i,classroomPairs(key,parts))]
  }
  return [f,i,kind,y,pinWidths(f,i,arrangeRoom(f,i,readingLayout(f,i,kind,r==='base'?arrangeTables(f,i,parts):parts)))]
})
function localBox(target,x,y,z,q){
  const [dx,dz]=axis[q]
  return (a,b,w,d,lo,hi)=>{
    const cx=x+dx*a-dz*b,cz=z+dz*a+dx*b
    const rx=(dx?w:d)*.5,rz=(dx?d:w)*.5
    target.push({type:'collider',min:[cx-rx,y+lo,cz-rz],max:[cx+rx,y+hi,cz+rz]})
  }
}
export function layoutSolids(fine) {
  const result = washSolids().concat(fittedRoomSolids(),workCaseSolids(),bayVolumes(),clubSolids(),corridorSolids(),specialistSolids(),readingSolids(),fitnessVolumes(),visitorSolids(),exhibitionSolids(),readingVolumes(),commonsSolids(),scienceSolids(),returnVolumes(fine),furnitureVolumes(),ceilingVolumes,storageSolids(),studioSolids(),entranceSolids(),lowSolids())
  for(const [x,z,q,w,h] of officeRails)volume(result,x,14.4,z,q,.027,0,.055,w,h-.556,h+.556)
  for (const [f,i,role,y,items] of occupied) {
    if(specialistRooms.has(f*1000+i))continue
    const panel=writingWall(f,i)
    for (const [type,x,z,turn,span] of items) {
      const pair=type==='pupil'&&pairRooms.has(f*1000+i)
      const oval=type==='lab'&&projectRoom(f,i)
      const target=fine&&(pair||oval||type==='roundStack'||type==='softCircle'||type==='c10Desk'||type==='c10Chair')?fine:result
      const box = localBox(target,x,y,z,turn)
      if(pair){
        pairPieces(x,z,turn,(piece,u,v,q)=>{
          componentHits(piece,localBox(target,u,y,v,q))
        })
        deskSupplies(seniorDesk(f,i,x,z),(a,b,w,d,lo,hi)=>box(a,b,w,d,lo+deskLift,hi+deskLift))
        continue
      }
      const variant=sharedPiece(role,type)
      const science=scienceKind(f,i)
      if(science&&type==='light')continue
      if(type==='c10Desk'||type==='c10Chair')componentHits(type,box)
      else if(science&&type==='lab')benchSolids(science,box)
      else if(variant==='bookTrolley'||variant==='mediaUnit'){
        box(0,0,.492,1.087,.065,.976)
        box(0,-.247,.33,.248,.971,1.061)
      }else if(type==='roundStack'||type==='softCircle'){
        roundVolumes(type,box)
      }else if (stacks[type]){
        const [w,h,pitch]=stacks[type]
        box(0,0,w,pitch*(span??1),0,h)
      }else if(specialSizes[type])commonVolume(type,span,box)
      else if(instrumentSizes[type])specialistVolumes(type,span,box)
      else if (footprints[type]) workVolumes(type,box)
      else if (desks[type]) {
        const [w,d,h,u] = desks[type]
        if(oval)ovalContact(box)
        else box(u,0,w-.05,d-.05,h-.105,h)
        for (const side of sides(type)) for (const j of [-1,1]) {
          const edge=u+side*(w*.5+.138), dz=j*seatZ(type), rise=h-.735
          box(edge,dz,.35,.354,.394+rise,.473+rise)
          box(edge+side*.184,dz,.058,.36,.455+rise,h+.092)
          if(oval)box(u+side*leg[0],j*leg[1],.052,.052,0,h-.08)
          else box(u+side*(w*.5-.068),j*(d*.5-.082),.03,.03,0,h-.08)
        }
        if(variant==='oakTable'){
          box(0,0,.135,1.115,h+.364,h+.446)
          for(const s of [-1,1])box(0,s*.462,.024,.024,h,h+.373)
        }
        if(type==='pupil')deskSupplies(seniorDesk(f,i,x,z),box)
        if (type==='pupil')
          for (const j of [-1,1]) box(u+w*.5-.068,j*(d*.5-.082),.03,.03,0,h-.08)
      } else if (type==='locker'||type==='shelf') {
        box(0,0,.395,1.72*(span??1),0,type==='shelf'?1.57:.926)
      } else if(type==='lowCase') {
        box(0,0,.36,1.72*span,0,.74)
      } else if(type==='pot'){
        box(0,0,.16,.16,1.482,1.713)
      } else if (type==='plant') {
        box(0,0,.38,.38,0,.593)
      } else if (type==='sofa') {
        box(0,0,.87,1.73,0,.452)
        box(-.352,0,.15,1.73,.448,.934)
        for (const j of [-1,1]) box(0,.799*j,.84,.111,.44,.646)
      } else if (type==='board') {
        if(panel)box(panel[2]-.054,panel[1],.113,panel[0]*2,.65,2.43)
        else box(-.046,0,.061,3.2,.805,2.205)
      } else if (type==='lectern') {
        box(0,0,.49,1.09,.03,.935)
        box(0,0,.56,1.15,.92,.985)
        box(-.075,-.129,.05,.38,.985,1.20)
      } else if (type==='slim'||type==='cart'||type==='pin') {
        box(-.05,0,.074,type==='pin'?2.113*(span??1):2.08,1.002,2.10)
        if(type==='cart') for(const j of [-1,1]) {
          box(0,j*.799,.055,.048,.1,1.46)
          box(0,j*.799,.505,.051,.024,.124)
        }
      } else if (type==='light'&&!classroomCeilings.has(1000*f+i)) {
        box(0,0,.218,1.94,3.07,3.18)
      }
    }
  }
  return result
}
