import { intersects } from '../../src/motion.js'
// Select an upright crown for planters placed beside solid returns or
// glazing. This is evaluated once per instance, never in the frame loop.
// Keep the full ceramic pot, soil and collision footprint unscaled.
const offsets=Array.from({length:16},(_,j)=>{
  const a=j*Math.PI/8
  return [Math.cos(a),Math.sin(a)]
})
export function closeToWall(x,y,z){
  for(const [dx,dz] of offsets){
    for(const r of [.42,.615,.69]){
      if(intersects(x+dx*r,z+dz*r,y+.68,y+1.24))return true
    }
  }
  return false
}
