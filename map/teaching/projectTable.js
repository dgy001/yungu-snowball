// Construction diary, "定制实验台". Use the proposed oval group table in
// one simulated classroom only. Specialist rooms keep their filmed benches.
export const projectRoom=(f,i)=>f===1&&i===52
export const leg=[.338,.55]
export const whiteTop=[1.14,1.75,.834]
export function ovalContact(box) {
  const [w,d,h]=whiteTop
  // The elliptical rim has no square corners. Sample along the long radius
  // at finer than the 25 cm terrain resolution (as for the C10 chairs).
  const dz=d/24
  for(let k=0;k<24;k++){
    const z=dz*(k-11.5)
    box(0,z,w*Math.sqrt(1-(2*z/d)**2),dz,h-.063,h)
  }
  box(0,0,.747,1.134,h-.126,h-.062)
  box(0,0,.145,d*.88,h,h+.14)
}
