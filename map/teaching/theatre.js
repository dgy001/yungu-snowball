import { floorGraph } from '../../src/floorGraph.js'
// Bounds cover the sunken stage, the two aisles and the stepped slab.
// Outside the opening the original ground floor slab is still solid.
export const hallBounds = [25.25, 57.75, -119.75, -100.75]
export const belowHall = (x, z) =>
  x >= hallBounds[0] && x <= hallBounds[1] && z >= hallBounds[2] && z <= hallBounds[3]
// The aisle surface is distinct from the flat slab beneath the seats.
// Follow its changing elevation and avoid shortcutting through seat backs.
export function treadLimit(x) {
  if (x < 34.6) return -3.4
  return Math.min(0.28, -3.93 + Math.max(0, x - 39.55) * 0.261)
}
export function inTheatre(p) {
  return (
    p &&
    p.x >= 25.25 &&
    p.x <= 64.5 &&
    p.z >= -119.5 &&
    p.z <= -101 &&
    // The parking bays continue under the raked slab. Classify by
    // height as well as plan; the same X/Z can be in two different halls.
    !(p.x>51.02 && p.y < Math.min(-.26,-1.54+.26*(p.x-51.02))) &&
    p.y < 1.15 &&
    (p.x > 54 || p.y < -0.3)
  )
}
export const gates = [
  { x: 64, z: -117.5, y: 0.018 },
  { x: 64, z: -103, y: 0.018 },
]
export function hallRoutes(stand, surface) {
  // A diagonal shortcut can leave the open flank before reaching the
  // last step. Keep the centre of the player's body on the stair while
  // crossing the lip. At the flat ends the whole aisle remains usable.
  function aisle(x,z,y,h) {
    if(x>33.85&&x<34.97){
      const u=x+.0019446*z,v=z-.0019446*x
      if(u>33.689&&u<34.616&&
         (Math.abs(v+105.333)<.19||Math.abs(v+115.483)<.19))return false
    }
    return stand(x,z,y,h)
  }
  return floorGraph(aisle, surface, 25, -120, 161, 77, treadLimit, 0.82)
}
