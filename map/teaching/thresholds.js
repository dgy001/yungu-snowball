import {narrowEntries} from './alcoves.js'
// Clear only columns inside the measured air gaps. The 25 cm sampling of
// two jambs can leave a 2-cell opening, too narrow for the player's radius.
// x, finished floor, z, normal axis (0 = east, 1 = south).
export const thresholds = [
  // Slanted north face of the library. The .88 m reveal starts at
  // X 34.47 and ends at 35.35, underneath the original 7.96 m lintel.
  [34.931, 5.8, -116.89, 1],
  [-2.398, 5.8, -187.375, 0],
  [-2.398, 5.8, -185.385, 0],
  [129.23, 5.8, -62.87, 0],
  [129.23, 5.8, -55.36, 0],
  [129.23, 5.8, -54.06, 0],
  [129.23, 5.8, -46.36, 0],
  [70.878, 10.1, -207.79, 1],
  [72.764, 14.4, -71.57, 0],
  [72.764, 14.4, -64.83, 0],
  [72.764, 14.4, -62.82, 0],
  [72.764, 14.4, -55.83, 0],
]
// East side offices, fourth floor. Widths of the existing model openings
// are .805, .805 and .903. Retain the two piers on each side of the doors.
export const officeThresholds = [
  [71.916,14.4,-124.104,0],
  [71.913,14.4,-122.382,0],
  [71.866,14.4,-98.656,0],
]
// Two .924 m openings on the south and north sides of different blocks.
export const sideThresholds = [
  // Mesh openings (-190.849,-189.939) and (-18.109,-17.184).
  // Only their central 82 cm. Retain the return and both sidelights.
  [-2.356,0,-190.399,0],[70.111,10.1,-17.646,0],
  // A 0.925 m opening into the glazed bay and the same clear width at the
  // third-floor side room. Wall normals point east, not along the corridor.
  [25.82,5.8,-120.383,0],
  [72.71,10.1,-30.142,0],
  [12.868,0,-151.757,1],
  [61.13,5.8,-208.665,1],
  // .726 m clear span at the approach to the eastern wash area. The tiled
  // returns on both sides are retained. No cut on the fourth floor.
  [77.223,5.8,-154.745,0],
  [77.223,10.1,-154.745,0],
]
export const airGaps = [...thresholds,...officeThresholds,...sideThresholds,...narrowEntries].map(([x,h,z,q]) => {
  const a=q ? .41 : .36, b=q ? .36 : .41, y=Math.round(h*8)/8
  return {type:'cut', min:[x-a,y,z-b], max:[x+a,y+2,z+b]}
})
