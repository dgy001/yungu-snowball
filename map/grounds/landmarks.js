import {sites} from './landmarkPlan.js'
import {siteKit} from './siteKit.js'
import {fieldInk} from './outdoorArt.js'
import {foliage,beds} from './planting.js'
import {fieldEvents,trolley,climbing} from '../sports/fieldKit.js'
import {softShadow} from '../teaching/venueFabric.js'

import {honours} from '../sports/honours.js'
import {band} from './ensemble.js'
import {maker} from './makerFair.js'
import {ride,regatta} from './forecourt.js'
import {wetland} from './wetland.js'
import {weather} from './weather.js'

export const places=[
  ['Sports gallery',['honours'],honours],
  ['Wetland',['fieldGuide','optics','buoy'],wetland],
  ['Pitch',['football','discs'],trolley],
  ['Courtyard',['grips','skates'],climbing],
  ['Roof beds',['nursery','veggies','coldframe','flowers'],beds],
  ['Play blocks',['blocks','blocksTall'],climbing],
  ['Regatta',['boat','oars'],regatta],
  ['Residence court',['bikes','cycles','cases'],ride],
  ['Amphitheatre',['band','piano','drums'],band],
  ['Roof science',['wind','solar'],weather],
  ['Maker fair',['rover','pit'],maker],
  ['North run',['bar','hurdles','cones'],fieldEvents],
  ['South run',['time','podium','blocksStart'],fieldEvents],
]
// A hidden collider is a gameplay bug. A new site must have exactly one
// renderer in the same build, even if the camera never visits that floor.
export function drawingPlan(){
  const remaining=new Map(sites.map(s=>[s.key,s]))
  if(remaining.size!==sites.length)throw Error('Duplicate landmark placement')
  const groups=places.map(([name,keys,make])=>[name,keys.map(key=>{
    const s=remaining.get(key)
    if(!s || !remaining.delete(key))throw Error('Missing or repeated site '+key)
    return s
  }),make])
  if(remaining.size)throw Error('No drawing for '+[...remaining.keys()].join(', '))
  return groups
}
export function landmarks(fixtures){
  const paper=fieldInk()
  const active=drawingPlan().map(([name,plan,make])=>{
    const area=fixtures(name,(kit,group)=>{
      const stamps=[],prints=paper.batch(group,name+' · ink'),greens=foliage(group)
      for(const s of plan)make(siteKit(kit,s,prints,stamps),greens)
      prints.finish()
      greens.finish()
      if(stamps.length)softShadow(group,stamps)
    })
    const xs=plan.map(p=>p.x),zs=plan.map(p=>p.z)
    return {area,x:(Math.min(...xs)+Math.max(...xs))/2,z:(Math.min(...zs)+Math.max(...zs))/2,y:plan[0].y}
  })
  return p=>{
    for(const {area,x,y,z} of active){
      area.visible=(p.y>y-6||y<3)&&(p.x-x)**2+(p.z-z)**2<151*151
    }
  }
}
