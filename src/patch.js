// Coordinates in metres, X east, Y elevation, Z south. No Three.js dependency.
function check(condition, message) {
  if (!condition) throw new Error(message)
}
function vector(a) {
  return Array.isArray(a) && a.length === 3 && a.every(Number.isFinite)
}
export function validate(p, file) {
  const fail = (msg) => file + ' — ' + msg
  const only = (o, list) => {
    for (const name of Object.keys(o)) check(list.includes(name), fail('unknown property ' + name))
  }
  check(
    p &&
      typeof p.title === 'string' &&
      p.title.trim() &&
      Array.isArray(p.ops) &&
      Array.isArray(p.props || []),
    fail('title and ops are required'),
  )
  only(p, ['title', 'ops', 'props', 'checks'])
  for (const op of p.ops) {
    const { type, min, max, color, solid } = op
    check(['cut', 'slide', 'box', 'collider'].includes(type), fail('expected cut, box or collider'))
    only(
      op,
      type === 'box'
        ? ['type', 'min', 'max', 'color', 'solid', 'finish']
        : type === 'slide'
          ? ['type', 'min', 'max', 'offset']
          : ['type', 'min', 'max'],
    )
    check(
      vector(min) &&
        vector(max) &&
        min.every((x, i) => x < max[i] && x >= [-50, -6, -250][i] && max[i] <= [249, 31.75, 89][i]),
      fail('invalid or reversed corners ' + JSON.stringify(op)),
    )
    if (type === 'slide')
      check(
        Number.isFinite(op.offset) &&
          op.offset !== 0 &&
          min[0] + op.offset >= -50 &&
          max[0] + op.offset <= 249 &&
          max[2] + 0.068 <= 89,
        fail('expected horizontal slide distance'),
      )
    if (type === 'box') {
      check(/^#[0-9a-f]{6}$/i.test(color), fail('color must be #rrggbb'))
      check(solid === undefined || typeof solid === 'boolean', fail('solid must be true or false'))
      check(
        [undefined, 'paint', 'wood', 'metal', 'light', 'glass', 'stone', 'deck'].includes(op.finish),
        fail('unknown finish'),
      )
    }
  }
  for (const prop of p.props || []) {
    only(prop, ['model', 'at', 'yaw', 'scale'])
    check(
      typeof prop.model === 'string' &&
        /^[a-z0-9_-]+\.glb$/.test(prop.model) &&
        vector(prop.at) &&
        Number.isFinite(prop.yaw ?? 0) &&
        Number.isFinite(prop.scale ?? 1) &&
        (prop.scale ?? 1) > 0,
      fail('invalid prop'),
    )
  }
  check(p.ops.length || p.props?.length || p.checks?.length, fail('empty patch'))
  check(Array.isArray(p.checks ?? []), fail('checks must be a list'))
  for (const test of p.checks || []) {
    only(test, ['at', 'blocked'])
    check(
      vector(test.at) && typeof test.blocked === 'boolean',
      fail('check requires at and blocked'),
    )
  }
}
// Update only touched 25 cm columns. The original compressed survey stays read-only.
export function edits(ops, read, onSpan) {
  const columns = new Map()
  for (const o of ops) {
    if (o.solid === false) continue
    const [x, y, z] = o.min,
      [X, Y, Z] = o.max
    const cut = o.type === 'cut' || o.type === 'slide'
    const low = cut ? Math.floor(y * 8) + 1 : Math.round(y * 8)
    const high = cut ? Math.ceil(Y * 8) - 1 : Math.round(Y * 8)
    if (low > high) continue
    const margin = cut ? 0 : 0.499999
    for (let i = Math.ceil(x * 4 - margin); i <= Math.floor(X * 4 + margin); i++) {
      for (let j = Math.ceil(z * 4 - margin); j <= Math.floor(Z * 4 + margin); j++) {
        const key = i + 200 + (j + 1000) * 1200
        if (onSpan) onSpan(key, low / 8, high / 8)
        const prev = columns.get(key) ?? read(i / 4, j / 4)
        // New edits stop at -6 m, but the *existing* lower survey
        // reaches -7.25 m. A negative TypedArray.fill start counts back
        // from the end and silently loses a wall when editing upstairs.
        // Size the scratch space from the whole ordered column.
        const offset = Math.max(48, -low, -Math.round((prev[0] ?? 0) * 8))
        const last = Math.max(254, high, Math.round((prev.at(-1) ?? 0) * 8))
        const bits = new Uint8Array(offset + last + 1)
        for (let k = 0; k < prev.length; k += 2)
          bits.fill(1, offset + Math.round(prev[k] * 8), offset + 1 + Math.round(prev[k + 1] * 8))
        bits.fill(cut ? 0 : 1, offset + low, offset + 1 + high)
        const next = []
        for (let k = 0; k < bits.length; k++) {
          if (!bits[k]) continue
          next.push((k - offset) / 8)
          while (bits[k + 1]) k++
          next.push((k - offset) / 8)
        }
        columns.set(key, next)
      }
    }
  }
  return columns
}
export const pointOf = (k) => [(k % 1200) / 4 - 50, Math.floor(k / 1200) / 4 - 250]
export function levelPixel(span, level) {
  const y = Math.round(level * 8) / 8
  function intersects(a, b) {
    for (let i = 0; i < span.length; i += 2) if (span[i] <= b && span[i + 1] >= a) return true
    return false
  }
  if (intersects(y + 0.5, y + 1.125)) return '#b7dde4e3'
  // Separate low seats can round to 3/8 rather than 4/8 above a floor.
  // Only count a raised slab, not a continuous rise from the floor itself.
  // This is a map projection; never pad the physical chair or the floor.
  if (level > 0) for (let i = 0; i < span.length; i += 2)
    if (span[i] >= y + .25 && span[i+1] === y + .375) return '#b7dde4e3'
  if (intersects(y - 0.25, y + 0.25) && (level || intersects(y + 1.375, y + 8) || (!y && span.includes(9.625)))) return '#2a6071eb'
  return null
}
