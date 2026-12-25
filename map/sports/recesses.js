// The 25 cm sports paint survey ends at the edge of the timber. C10 level
// 1 slabs .064 and .065 continue at -1 m underneath the east gallery, its
// side rooms and three sets of steps. Preserve all walls, rails and treads.
// U = east + skew * south. V = south - skew * east (survey axes in metres).
const skew = .0019446
export const recesses = [
  [125.80, 134.881, -57.99, -37.275],
  [121.70, 125.90, -37.94, -32.475],
  [125.80, 132.49, -37.30, -32.774],
  [119.46, 124.09, -32.51, -31.174],
  [114.71, 117.49, -12.60, -10.626],
  [117.46, 120.99, -12.84, -10.813],
  [120.66, 124.78, -16.55, -10.476],
  [120.96, 125.89, -10.49, -8.732],
]
export function inGallery(x,z){
  if(x<114.6||x>135.2||z< -58||z> -8.4)return false
  const u=x+skew*z,v=z-skew*x
  for(let i=0;i<recesses.length;i++){
    const r=recesses[i]
    if(u>=r[0]&&u<=r[1]&&v>=r[2]&&v<=r[3])return true
  }
  return false
}
// Keep the exact mesh contours for rendering. Collision columns retain
// their own surveyed stair heights and the garage below the upper slab.
export const galleryMask = `
 if(id==0. && wp.x>114.6 && wp.x<135.2 && wp.z> -58. && wp.z< -8.4){
   float u=wp.x+${skew}*wp.z,v=wp.z-${skew}*wp.x;
   ${recesses.map(([a,b,c,d])=>
     `if(u>=${a.toFixed(3)}&&u<=${b.toFixed(3)}&&v>=${c.toFixed(3)}&&v<=${d.toFixed(3)})discard;`).join('\n   ')}
 }
 // The surveyed -1 m slab 065 finishes under the first row of seats
 // and the east sidewall, beyond the 25 cm texture's final texel.
 if(id==0. && wp.x>80. && wp.x<127. && wp.z> -73. && wp.z< -57.){
   float u=wp.x+.0019446*wp.z,v=wp.z-.0019446*wp.x;
   if((u>=80.274&&u<=121.774&&v>=-72.683&&v< -72.32)||
      (u>=125.6&&u<=125.874&&v>=-62.483&&v<=-57.99))discard;
 }
 // C10 .016/.017. The court texture samples on a 25 cm grid. Its
 // border stops up to 13 cm short of the top tread on the west bank.
 if(id==0. && wp.x>78.1 && wp.x<83.3 && wp.z>-64. && wp.z< -22.){
   float u=wp.x+.0019446*wp.z,v=wp.z-.0019446*wp.x;
   if((u>=78.174&&u<=78.524&&v>=-63.883&&v<=-37.883)||
      (u>=82.724&&u<=83.024&&v>=-32.283&&v<=-22.783))discard;
 }
 // The pool gutter is 5 cm below the winter plane. The sloping outer
 // return and the rim are separate from the water/swimming bounds.
 if(id==0. && wp.x>126.52 && wp.x<159.43 && wp.z> -27.56 && wp.z< -4.44) discard;
 // Recessed threshold at the sheltered west entrance.
 if(id==0. && wp.x>67.11 && wp.x<71.03 && wp.z> -22.32 && wp.z< -13.91) discard;
`
