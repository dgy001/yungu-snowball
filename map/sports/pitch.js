// StadiumPaint4 and the perimeter stripe have 66 m of straight before the
// two half ellipses. Use the very same boundary for place names and play.
export function insideTrack(x, z) {
  return ((x - 5.5) / 33.41) ** 2 +
    (Math.max(0, Math.abs(z) - 33) / 38.694) ** 2 <= 1
}
