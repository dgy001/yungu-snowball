// Measurements in game metres from the ground floor of CampusScene.blend.
// The two post-to-post openings are only one metre wide. Keep their waypoints
// off integer grid lines so both ends of each edge aim through the same gap.
export function diningZ(x, z) {
  if (x >= 75 && x <= 77) {
    if (z === -90) return -90.485
    if (z === -88) return -87.86
    if (z === -85) return -85.235
  }
  // Walk the clear band between the two rows of chair backs.
  if (z === -97 && x >= 88 && x <= 98) return x>=96 ? -96.641 : -96.751
  if (z === -97 && x >= 117 && x <= 132) return -96.93
  return z
}

// Refresh both ends of each shifted edge, including the cells next to the jambs.
export function diningEdges(visit) {
  for(let x=83;x<=127;x++)for(let z=-85;z<=-73;z++)visit(x,z)
  for(let x=87;x<=99;x++) for(let z=-98;z<=-96;z++)visit(x,z)
  for(let x=116;x<=133;x++) for (let z=-98;z<=-96;z++) visit(x,z)
  for (const z of [-90, -88, -85])
    for (let dz = -1; dz <= 1; dz++) for (let x = 74; x <= 78; x++) visit(x, z + dz)
}

// Refine the baked 25 cm columns where rounding steals the space between
// the exhibition display and the doors. Return null outside the survey.
export function diningContact(x, z, y0, y1) {
  if (x < 68.761 || x > 76.125 || y0 <= 0.05 || y1 >= 2.12) return null
  // The last upright is narrower than its grid cell.
  if (x < 68.875 && z > -81.125 && z < -80.875) return false
  if (x <= 75.304 || z < -91.036 || z > -84.685) return null
  if (x < 75.798) return false
  if ((z > -90.985 && z < -89.985) || (z > -88.386 && z < -87.334) || (z > -85.735 && z < -84.735))
    return false
  // Align the near face with the frame, but keep a full cell of thickness
  // behind the glazing so sight tests cannot step across it.
  return x <= 76.048 ? true : null
}

// The former narrow returns are now broad aisles. Preserve just the
// measured reveal of the masonry, to avoid a 25 cm cell projecting into
// the aisle when the player hugs the wall. No lateral steering here.
export const serviceRuns=[
  [100.163,-78.94,100.81,-74.34],
  [106.486,-78.94,107.073,-74.34],
  [125.494,-78.99,125.974,-77.74],
  [125.494,-77.78,126.009,-74.24],
  [106.046,-77.994,107.12,-77.28],
  [76.701,-97.42,77.624,-96.36]
]
export function fitDining(jambs,changed,read,patched){
 const cells=new Map()
 for(const r of serviceRuns){
   const [x,z,u,v]=r
   for(let i=Math.round(x*4);i<=Math.round(u*4);i++)for(let j=Math.round(z*4);j<=Math.round(v*4);j++){
     const key=i+200+1200*(j+1000)
     if(patched(key,0,2.125))continue
     if(!cells.has(key))cells.set(key,{x:i/4,z:j/4,runs:[]})
     cells.get(key).runs.push(r)
   }
 }
 for(const [key,{x,z,runs}]of cells){
   const original=read(x,z)
   const open=[]
   for(let i=0;i<original.length;i+=2){
     const a=original[i],b=original[i+1]
     if(a<=0)open.push(a,Math.min(0,b))
     if(b>=2.125)open.push(Math.max(a,2.125),b)
   }
   const exact=(a,b)=>runs.some(([l,t,r,d])=>a>=l&&a<=r&&b>=t&&b<=d)?open:original
   jambs.set(key,exact)
   changed.set(key,exact(x,z))
 }
}

// Only the original narrow vestibule has steering assistance.
export function diningGuide(x,z,dz){
 const axis=77.16
 if(Math.abs(axis-x)>.30)return x
 if((dz>0&&z>-97.64&&z<-96.61)||(dz<0&&z<-95.94&&z>-96.97))
   return x+Math.sign(axis-x)*Math.min(Math.abs(x-axis),Math.abs(dz)*.58)
 return x
}
