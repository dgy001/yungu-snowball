// Relative motion is applied once, before the next physics and render pass.
// The 100% setting matches the supplied SKYSHIFT camera.
export function lookController(options) {
  let yaw = 0,
    pitch = 0,
    pivot = 0,
    side = 1,
    pivotSign = 1,
    quiet = 0
  const add = (x, y) => {
    if (!Number.isFinite(x + y) || (!x && !y)) return
    yaw += x
    pitch += y
    quiet = 0.16
    if (x) side = Math.sign(x)
  }
  return {
    reset() {
      yaw = pitch = pivot = 0
      quiet = 0.16
      side = 1
    },
    pointer(dx, dy, finger = false) {
      const k = options.sensitivity / 100
      add(dx * 0.00265 * k * (finger ? 2.45 : 1), dy * 0.0021 * k * (finger ? 2.1 : 1))
    },
    wheel(dx, dy) {
      const k = options.sensitivity / 100
      add(-dx * 0.0038 * k, -dy * 0.0021 * k)
    },
    reverse() {
      if (!pivot) {
        pivot = 0.19
        pivotSign = side
      }
    },
    update(dt, view, h = 0, v = 0, follow = false) {
      quiet = Math.max(0, quiet - dt)
      const k = options.sensitivity / 100
      if (h || v) add(h * dt * 2.7 * k, v * dt * 1.4 * k)
      if (pivot > 0) {
        const old = pivot
        pivot = Math.max(0, pivot - dt)
        const curve = (t) => 0.5 - 0.5 * Math.cos((t * Math.PI) / 0.19)
        yaw += pivotSign * Math.PI * (curve(old) - curve(pivot))
        quiet = 0.17
      }
      if (yaw || pitch) view.turn(yaw, pitch)
      yaw = pitch = 0
      if (follow && !quiet) view.follow(dt)
    },
  }
}
