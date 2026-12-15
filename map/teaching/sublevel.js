import { floorGraph } from '../../src/floorGraph.js'
// Surveyed apertures in the campus-wide winter plane. Real treads,
// neighbouring ground slabs, handrails and landings remain solid.
export const openings = [
  [25.8, 35.3, -98, -95.75],
  [38, 47.4, -98, -95.75],
  [4.25, 13.25, -123.25, -118.95],
  [-7.6, -3.45, -165.5, -159.12],
  [58.72, 73.6, -72.7, -70.53],
  [65.38, 72.34, -165.1, -159.41],
  [126, 134.77, -72.5, -66.6],
  [126, 134.77, -32.51, -28.1],
  [59.1, 65.4, -96.91, -94.94],
]
export const overCellar = (x, z) => x >= -24 && x <= 161 && z >= -207 && z <= -3
export function aperture(x, z) {
  if (!overCellar(x, z)) return false
  for (const r of openings) if (x >= r[0] && x <= r[1] && z >= r[2] && z <= r[3]) return true
  return false
}
export const down = [
  [
    [36, -96.85],
    [25, -96.85],
  ],
  [
    [37, -96.85],
    [48, -96.85],
  ],
  [
    [58, -71.52],
    [74, -71.52],
  ],
  [
    [-6.55, -158.5],
    [-6.55, -164],
    [-4.51, -164],
    [-4.51, -158.25],
  ],
  [
    [73, -164],
    [66.45, -164],
    [66.45, -158.9],
  ],
  [
    [10, -122],
    [5.5, -122],
    [5.5, -120],
    [12.05, -120],
    [12.05, -122],
    [9.5, -122],
  ],
  [
    [59.95, -93.2],
    [59.95, -95.9],
    [70.58, -95.9],
  ],
  [
    [131.93, -69.6],
    [127, -69.6],
    [127, -67.6],
    [133.5, -67.6],
    [133.5, -69.6],
    [127.45, -69.6],
    [127.45, -65.6],
  ],
  [
    [133.4, -29.2],
    [127.1, -29.2],
    [127.1, -31.28],
    [133.4, -31.28],
    [133.4, -29.2],
    [128.5, -29.2],
  ],
]

const elevations = [
  [0, -4.25],
  [0, -4.25],
  [0, -5.75],
  [0, -2.125, -2.125, -4.25],
  [0, -2.5, -4.25],
  [0, -1, -1, -3.375, -3.375, -4.25],
  [0, -0.5, -4.25],
  [0, -1.875, -1.875, -3.875, -3.875, -5.75, -5.75],
  [0, -2.375, -2.375, -4.25, -4.25, -5.75],
]
export const descents = down.map((line, k) => line.map(([x, z], i) => ({ x, z, y: elevations[k][i] })))
export const cellarLevel = (p) => p && p.y < -3.5 && overCellar(p.x, p.z)
export function sublevelRoutes(stand, surface) {
  return floorGraph(stand, surface, -24, -171, 760, 692, () => -3.51, 2.86)
}
