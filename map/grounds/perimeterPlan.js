// Gate numbers and street names follow school visitor directions. The posts
// flank the actual opening between the hedge and the residence service gate.
// The layout of the waiting lane is schematic, as on the site plan.
export const entrance={x:145.38,z:83.3,span:16.62}
export const reception={x:-35.495,z:-88.95}
export const approachRoad=[[56.5,76.1],[77.1,76.9],[107.7,79.7],[127.6,81.65],[142,82.93]]
export const dropOff=[[150,84.2],[171.6,84.65],[197,84.35],[216.55,83.1],[222.1,81.55]]
export const island=[[166.5,88.91],[197.8,88.76],[218,87.7]]
export const access=[[145.36,79],[145.36,96]]
export const streets=[[approachRoad,6.53],[dropOff,6.74],[access,14.33]]
export const serviceTrees=Array.from({length:12},(_,i)=>[164.42+i*5.36,89.86-.018*i*i])
export function entranceSolids(){
  const out=[]
  function block(x,z,w,d,y,h){
    out.push({type:'collider',min:[x-w*.5,y,z-d*.5],max:[x+w*.5,h,z+d*.5]})
  }
  const {x,z,span}=entrance
  for(const k of [-1,1])block(x+span*k/2,z,.86,2.11,-.14,4.96)
  block(x,z,18.09,2.54,4.28,5.03)
  block(x,83.416,14.32,5.167,-.153,.035)
  // The other gateway is an existing building in the main model.
  for(const s of [-1,1])block(reception.x+2.742*s,reception.z,.916,9.53,3.389,4.332)
  return out
}
