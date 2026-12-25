import {fittedVolumes} from './fitted.js'

// B1 local coordinates, in metres. Floor_Geometry.026/.032 and .030/.035
// have an exposed cut edge at the end of the model. Follow the actual
// skewed slab, not the cardinal axes or a bounding box around the building.
const northEdge=x=>-95.379-(x-1.760)*.160/46.3
const courtEdge=x=>-14.872+(x-57.998)*5.496/51.395
export const returns=[]
function back(north,x0,x1,top) {
  const end=north?northEdge:courtEdge
  const z0=end(x0),z1=end(x1),a=Math.atan2(z1-z0,x1-x0)
  const d=.24
  returns.push({north,x:(x0+x1)/2+Math.sin(a)*d/2,z:(z0+z1)/2-Math.cos(a)*d/2,
    q:a*2/Math.PI,y:north?-4.3:-5.8,w:Math.hypot(x1-x0,z1-z0)+.025,d,top})
}
back(true,6.29,20.16,-.26)
// The sports slab steps down, then back up over the last two bays.
// Only the *underside* closes here; nothing projects onto the courts.
back(false,58.055,67.43,-.44)
back(false,67.43,78.49,-.505)
back(false,78.49,84.20,-.167)
back(false,84.20,89.64,-.834)
back(false,89.64,92.38,-.702)
back(false,92.38,101.28,-.405)
back(false,101.28,109.2,-.163)
// The two east wall runs finish on opposite sides of the expansion joint.
returns.push({north:true,x:84.541,z:-135.80,y:-4.3,w:.49,d:.268,top:-.32,q:1})

// min X, min Z, max X, max Z, lower face, top. Split the original cover at
// the open airwell; a single large box would also cover the open ramp.
export const northSoffits=[
  [4.22,-98.012,25.74,-95.36,-.372,-.21],
  [35.04,-97.93,38.225,-95.842,-.372,-.21],
  [47.455,-97.97,50.81,-95.824,-.372,-.21],
  [48.016,-95.845,50.81,-93.18,-.372,-.21],
  [1.715,-114.732,4.323,-106.659,-.372,-.21],
]
export const gymSoffits=[
  [50.36,-72.86,58.79,-22.31,-.58,-.4],
  [58.79,-70.636,67.22,-19.5,-.58,-.4],
  [58.01,-22.31,58.79,-19.5,-.58,-.4],
  [58.70,-75.5,67.188,-72.59,-.58,-.4],
  [58.01,-19.5,67.22,-13.792,-.58,-.4],
]
export const joists=Array.from({length:6},(_,i)=>-27.5-i*8)
export function overhead(north) {
  const members=(north?northSoffits:gymSoffits).map(([x,z,X,Z,y,Y])=>
    ({x:(X+x)/2,y,z:(Z+z)/2,w:X-x,d:Z-z,h:Y-y}))
  if(!north)for(const z of joists)
    members.push({x:58.85,z,y:-.86,h:.28,w:16.6,d:.38,beam:true})
  return members
}
export function structureVolumes(){
  const out=returns.flatMap(r=>fittedVolumes(r,[[0,-.045,0,r.w,r.top-r.y+.045,r.d]]))
  for(const level of [true,false])for(const {x,y,z,w,h,d} of overhead(level)){
    out.push({type:'collider',min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]})
  }
  return out
}
