import { classrooms } from '../../src/classrooms.js'

// Clear the old template's collision spans before adding the measured walls.
// The first two strips held its infill and tracks, the others its bench and swung leaf.
export const formerWalls = classrooms.flatMap(({ x, y, z }) => [
  { type: 'cut', min: [x - 3.98, y + 0.033, z - 0.31], max: [x + 3.98, y + 3.32, z + 0.31] },
  { type: 'cut', min: [x - 3.98, y + 0.033, z - 8.97], max: [x + 3.98, y + 3.32, z - 8.22] },
  { type: 'cut', min: [x + 1.59, y + 0.033, z + 0.29], max: [x + 3.45, y + 0.615, z + 0.76] },
  { type: 'cut', min: [x - 2.41, y + 0.033, z + 0.29], max: [x - 1.86, y + 2.61, z + 1.22] },
])

// At child scale, assist the player over just the open window sills.
// Closed panes and mullions still have to pass the normal headroom test.
export function sillAt(x, z, y) {
  if (x < 0 || x > 49 || z > -158 || z < -224) return false
  if (Math.abs(y - 10.1) < 0.16) return Math.abs(x - 3.12) < 0.48 && Math.abs(z + 216.48) < 0.53
  if (Math.abs(y - 5.8) > 0.16) return false
  return classrooms.some(
    (r) => r.sill && Math.abs(z - r.z) < 0.54 && Math.abs(x - r.x - 0.5) < 0.32,
  )
}
