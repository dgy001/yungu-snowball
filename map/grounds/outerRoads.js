import {outerIce} from './watercourse.js'
import {drive,crossStreet} from './southPlan.js'

// Local X increases towards the west. The side street runs away from the
// dormitory, across the river to the junction on the far side of the nursery.
// Only the footbridge links the two parcels inside the school boundary.
export const farJunction=[410,-382]
export const westStreet=[[251.5,104.5],[269,38],[291,-34],[332,-161],[369,-277],farJunction,[461,-540]]
export const westWidth=19.6
export const outerStreets=[
  [[[-64,132.5],[-64,-290.48]],24],
  [[[-87.5,104.5],[332.5,104.5]],24],
  [westStreet,westWidth],
  [drive,19],
  [[...crossStreet,farJunction],21],
]

// The archive contains three street runs. Each western surface starts
// at x>232, followed by the Jingda Road and Dengcai Street strips.
// Strip that continuous first run only. The latter reaches past x=330.
const streetMaterial=new Set([867,879,882,883,893])
const outlineMaterial=new Set([223,866,1190])
export function retainLandscape(id,xyz) {
  if(streetMaterial.has(id)){
    let start=0
    while(start<xyz.length&&xyz[start]>225)start+=9
    return xyz.subarray(start)
  }
  // The three old blocks west of the river fall in an open field
  // and straddle the road. Leave the two blocks beyond the north street.
  if(outlineMaterial.has(id)||id===798){
    const out=new Float32Array(xyz.length)
    let n=0
    for(let i=0;i<xyz.length;i+=9){
      if(id===798 ? xyz[i+2]<=-263||xyz[i]>=99 : xyz[i+2]<0)continue
      out.set(xyz.subarray(i,i+9),n)
      n+=9
    }
    return out.subarray(0,n)
  }
  return xyz
}

// Use the trunk base, not the spread of the crown. A canopy may hang
// over water. The off-site scatter and the fixed row use this same test.
export function onVerge(x,z) {
  if(outerIce(x,z)!==undefined)return false
  for(const [points,w] of outerStreets){
    for(let i=1;i<points.length;i++){
      const [a,b]=points[i-1],[c,d]=points[i],u=c-a,v=d-b
      const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
      if((x-a-t*u)**2+(z-b-t*v)**2<(w*.5+.25)**2)return false
    }
  }
  return true
}
