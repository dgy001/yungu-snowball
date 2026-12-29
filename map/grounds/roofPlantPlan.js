// The aerial view shows grouped outdoor units and a divided light strip,
// not a uniform row of white roofs. Footprint and spacing are estimates.
// Keep the gap between banks walkable. The curved roof garden has no plant.
export const plantBanks=[
  // x centre, z centre, roof height, unit count
  [63.7,-190.75,20.646,7],[63.7,-187.54,20.646,7],[63.7,-184.33,20.646,7],
  [9.42,-141.37,18.546,6],[9.42,-137.93,18.546,6],
  [89.16,-84.43,23.05,8],[108.28,-84.43,23.05,9],[126.42,-84.43,23.05,5],
  [90.12,-81.14,23.05,7],[108.28,-81.14,23.05,9],[126.42,-81.14,23.05,5],
].map(([x,z,y,n])=>({x,z,y,n,w:1.925*n,d:1.535,h:1.686}))
// Stop west of the 4F terrace exit. Leave a clear band on the roof side
// of the high sill where a player can step down to the turf.
export const lightStrip={x:35.89,z:-210.34,y:14.246,w:21.72,d:13.84,h:.29}
export function roofPlantSolids(){
  return [...plantBanks,lightStrip].map(({x,z,y,w,d,h})=>({
    type:'collider',min:[x-w/2,y-.09,z-d/2],max:[x+w/2,y+h,z+d/2],
  }))
}
// Select the outside surface before using the teaching-room lookup. A room
// directly below one of the green roofs must still keep its own label.
export function gardenLevel({x,z,y,flying},stack){
  if(flying||x< -8.5||x>85.6||z< -219.7||z> -97.46||y<14.08)return false
  const level=z< -167 ? (x>50?20.646:14.246) :
    z< -148&&x<73.4 ? 20.646 : z< -123.5 || x<3.8||x>83 ? 18.546 : 23.55
  return y>level-.4&&y<level+2.1&&Math.abs(stack(x,z).at(-1)+.018-y)<.17
}
