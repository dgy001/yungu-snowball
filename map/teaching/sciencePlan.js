// The drone tour at 00:58–01:17 gives two distinct furniture families.
// Match the two fifth-floor rooms by their openings and glazing. The local
// mesh ids are not school numbers. Never stamp a single school room id here.
import {volume} from './storage.js'
import {stories} from './washPlan.js'
export const scienceKind=(f,i)=>f===4?(i===40?'optics':i===51?'chemistry':''):''
export const hoods=Array.from({length:4},(_,j)=>[100.013-1.24*j,-22.357,1])
export const baseUnits=[110.21,111.43,112.65,113.87,115.09,116.31].map(x=>[x,-37.402,1])
export const ceilings=[
  // The south face has oblique glazing and a stepped recess on the north.
  // Stop the raft before the piers and keep the borrowed lights exposed.
  [105.39,-37.112,122.034,-28.803],
  [92.97,-21.843,109.048,-14.361],
]
export const services=[
  ...[95.38,99.26,102.74,106.62].map(x=>[x,-17.75]),
]
export const ceilingLevel=3.344
export function storageChanges(f,i,items){
  if(!scienceKind(f,i))return items
  return items.filter(([k,x,z])=>!(k==='pin'&&i===51&&z< -22))
}
export function stageScience(stage,contact){
  const h=stories[4]
  for(const [kind,list,depth,w]of [['hood',hoods,.748,1.24],['windowLab',baseUnits,.475,1.22]]){
    for(const [x,z,q]of list){
      if(contact)contact(x,h,z+depth/2,q,depth,w)
      else stage(kind,0,x,h,z,q)
    }
  }
  if(contact)return
  for(const [l,t,r,b] of ceilings){
    const x=(l+r)*.5,z=(t+b)*.5,w=r-l,d=b-t
    stage('soffit',0,x,h+ceilingLevel,z,0,.147,w,d)
    for(const s of [-1,1]){
      stage('reveal',0,x+s*(w/2-.046),h+ceilingLevel,z,1,1,d-.073,1)
      stage('reveal',0,x,h+ceilingLevel,z+s*(d/2-.046),0,1,w-.073,1)
    }
    // Centre the lights and HVAC in the clear strips between service rafts.
    const rows=t< -30?[-2,-1,0,1,2].map(a=>x+a*w*.181):[93.87,97.32,101,104.68,108.09]
    for(const px of rows.slice(1,-1))stage('cassette',0,px,h+ceilingLevel,z,0)
    for(const px of rows)for(const side of [-1,1])
      stage('panelLight',0,px,h+ceilingLevel,z+side*d*.311,0)
  }
  for(const [x,z]of services)stage('canopy',0,x,h,z,0)
}
export function scienceSolids(){
  const out=[],h=stories[4]
  const solid=(x,z,q,a,b,w,d,lo,hi)=>volume(out,x,h,z,q,a,b,w,d,lo,hi)
  for(const [x,z,q]of hoods){
    solid(x,z,q,.376,0,.741,1.238,0,.893)
    solid(x,z,q,.1,0,.198,1.238,.893,1.956)
    for(const side of [-1,1])solid(x,z,q,.377,.582*side,.74,.071,.893,1.975)
    solid(x,z,q,.333,0,.646,1.238,1.964,2.615)
    solid(x,z,q,.329,0,.38,.38,2.615,ceilingLevel)
    solid(x,z,q,.712,0,.043,1.148,1.491,2.024)
  }
  for(const [x,z,q]of baseUnits)solid(x,z,q,.237,0,.474,1.218,0,.873)
  for(const [l,t,r,b]of ceilings)solid((l+r)/2,(t+b)/2,0,0,0,r-l,b-t,ceilingLevel,ceilingLevel+.147)
  for(const [x,z]of services){
    solid(x,z,0,0,0,1.332,5.218,2.773,ceilingLevel)
    for(const s of [-1,1])for(const dx of [-.384,.384]){
      solid(x,z,0,dx,1.74*s,.092,.093,2.175,2.775)
      solid(x,z,0,dx*.56,1.74*s,.449,.141,2.065,2.213)
      solid(x,z,0,dx*.11,1.74*s,.19,.19,1.876,2.104)
    }
  }
  return out
}
// Tops, central pedestal cupboards, low seats and equipment are shared by
// gameplay and rendering. Leave knee space below the work surface.
export function benchSolids(type,box){
  box(0,0,1.14,1.75,.755,.846)
  box(0,0,.546,1.623,0,.765)
  for(const s of [-1,1])for(const k of [-1,1]){
    box(s*.711,k*.404,.323,.334,.477,.535)
    box(s*.853,k*.404,.051,.309,.53,.646)
    box(s*.711,k*.404,.057,.057,.041,.489)
  }
  if(type==='chemistry'){
    box(0,0,.179,1.34,.84,1.21)
    box(0,-.613,.099,.19,1.2,1.304)
  }else{
    box(0,0,.099,1.321,.973,1.038)
    for(const s of [-1,1]){
      box(.22*s,.408*s,.163,.177,.841,1.163)
      box(.198*s,.408*s,.062,.308,1.144,1.363)
      box(0,.63*s,.059,.055,.84,1.036)
    }
  }
}
