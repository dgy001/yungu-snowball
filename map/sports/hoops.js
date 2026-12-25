// Centres of the deployed rims in the campus mesh, in world metres.
// Folded ceiling racks are not playable hoops.
export const hoops = [
  [91.558, 2.05, -42.984],
  [91.606, 2.05, -67.826],
  [110.558, 2.05, -42.947],
  [110.606, 2.05, -67.789],
  [120.765, 2.05, -48.348],
  [120.404, 2.05, -55.749],
  [120.397, 2.05, -64.649],
  [116.314, 1.805, 31.76],
  [119.448, 1.805, 6.891],
  [134.271, 1.805, 34.029],
  [137.405, 1.805, 9.16],
  [112.228, 1.805, 64.103],
  [115.362, 1.805, 39.234],
  [130.185, 1.805, 66.372],
  [133.319, 1.805, 41.502],
].map(([x, y, z]) => ({ x, y, z }))

// Match the fixed-step integrator (gravity before displacement).
export function lob(ball, rim, step) {
  const dx = rim.x - ball.x,
    dz = rim.z - ball.z
  const t = Math.round((0.91 + Math.hypot(dx, dz) * 0.03) / step) * step
  ball.vx = dx / t
  ball.vz = dz / t
  ball.vy = (rim.y - ball.y) / t + 5.75 * (t + step)
  ball.rim = rim
}

export function swish(ball, dt) {
  const rim = ball.rim
  if (!rim || ball.vy >= 0 || ball.y > rim.y + 1e-7) return false
  const back = (ball.y - rim.y) / ball.vy
  return (
    back <= dt + 1e-7 &&
    Math.hypot(ball.x - ball.vx * back - rim.x, ball.z - ball.vz * back - rim.z) < 0.21
  )
}
