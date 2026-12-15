// Opening centres, unit vectors along the frames and half-widths, in metres.
// Repeated storeys share the same six angled openings. Refine only cells
// that extend into the gap between the actual jambs.
const west = [
  [157.45, 24.26, 0.883, -0.469, 0.36],
  [157.567, 21.774, 0.883, -0.469, 0.324],
  [158.17, 24.51, 0.349, 0.937, 0.347],
]
const east = [
  [223.929, 58.127, 0.141, 0.99, 0.363],
  [225.865, 56.558, 0.141, 0.99, 0.322],
  [223.32, 57.68, 0.963, -0.268, 0.347],
]

export function insideJambs(x, z, low, high) {
  if (low < 5.2 || high > 24 || x < 156.9 || x > 226.4) return false
  const side =
    x < 158.7 && z > 21.2 && z < 25.1 ? west : x > 222.8 && z > 56 && z < 58.7 ? east : null
  if (!side) return false
  const floor = 5.16 + Math.floor((low - 5.16) / 3.36) * 3.36
  if (low < floor + 0.04 || high > floor + 1.96) return false
  return side.some(([cx, cz, u, v, width]) => {
    const dx = x - cx,
      dz = z - cz
    return Math.abs(dx * u + dz * v) < width && Math.abs(dx * v - dz * u) < 0.25
  })
}
