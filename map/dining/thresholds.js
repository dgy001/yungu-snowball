// Measurements in game metres from the ground floor of CampusScene.blend.
// The two post-to-post openings are only one metre wide. Keep their waypoints
// off integer grid lines so both ends of each edge aim through the same gap.
export function diningZ(x, z) {
  if (x >= 75 && x <= 77) {
    if (z === -90) return -90.485
    if (z === -85) return -85.235
  }
  return z
}

// Refresh both ends of each shifted edge, including the cells next to the jambs.
export function diningEdges(visit) {
  for (const z of [-90, -85])
    for (let dz = -1; dz <= 1; dz++) for (let x = 74; x <= 78; x++) visit(x, z + dz)
}

// Refine the baked 25 cm columns where rounding steals the space between
// the exhibition display and the doors. Return null outside the survey.
export function diningContact(x, z, y0, y1) {
  if (x < 68.761 || x > 76.125 || y0 <= 0.05 || y1 >= 2.12) return null
  // The last upright is narrower than its grid cell.
  if (x < 68.875 && z > -81.125 && z < -80.875) return false
  if (x <= 75.304 || z < -91.036 || z > -84.685) return null
  if (x < 75.798) return false
  if ((z > -90.985 && z < -89.985) || (z > -88.386 && z < -87.334) || (z > -85.735 && z < -84.735))
    return false
  // Align the near face with the frame, but keep a full cell of thickness
  // behind the glazing so sight tests cannot step across it.
  return x <= 76.048 ? true : null
}
