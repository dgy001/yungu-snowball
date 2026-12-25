// Clear, unglazed wall runs on the teaching street, north and east wings.
// The display themes are in-game student projects, not room assignments.
// Front is +X. The corridor-side edge, sill and removable cover are shared
// by the drawing, collision columns and navigation map.
export const workCases=[
  // subject, west face, floor, centre Z, bay width, depth
  ['fly',55.378,10.1,-155.89,3.43,.494],
  ['clock',55.379,14.4,-156.34,4.43,.493],
  ['kiln',136.117,10.1,-21.648,1.567,.44],
  ['town',134.906,14.4,-16.216,4.997,.704],
  ['orbits',135.759,18.7,-17.437,3.005,.488],
]
export const workH=2.384
export function workCaseSolids(){
  return workCases.map(([_,x,y,z,w,d])=>({
    type:'collider',min:[x-.017,y,z-w/2],max:[x+d,y+workH,z+w/2]
  }))
}
