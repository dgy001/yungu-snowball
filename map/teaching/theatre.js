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
    p.y < 1.15 &&
    (p.x > 54 || p.y < -0.3)
  )
}
export const gates = [
  { x: 64, z: -117.5, y: 0.018 },
  { x: 64, z: -103, y: 0.018 },
]
export function hallRoutes(stand, surface) {
  return floorGraph(stand, surface, 25, -120, 161, 77, treadLimit, 0.82)
}
