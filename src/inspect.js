// Share only the game coordinates, never a local path. This is a developer
// shortcut for the offline game, not player state for network matches.
import { perimeter } from './core.js'
import { rainGrade } from '../map/sports/rainFloor.js'
import { channel } from '../map/grounds/banks.js'
import { overCellar } from '../map/teaching/sublevel.js'
export function parseSpot(hash) {
  if (!hash.startsWith('#at=')) return null
  const tokens = hash.slice(4).split(',')
  if (tokens.length !== 5 || tokens.some((s) => !/^[-+]?\d+(\.\d+)?$/.test(s))) return null
  const [x, y, z, yaw, pitch] = tokens.map(Number)
  if (
    x < perimeter[0] ||
    x > perimeter[1] ||
    // Use the occupied layer, so a copied point under the bridge reopens
    // on the ice while an equally low point on dry ground stays invalid.
    y < (overCellar(x, z) ? -7.25 : Math.min(-.25, channel(x, z) ?? 0, rainGrade(x,z) ?? 0)) ||
    y > 40 ||
    z < perimeter[2] ||
    z > perimeter[3] ||
    Math.abs(yaw) > 6.284 ||
    pitch < -1.27 ||
    pitch > 0.92
  )
    return null
  return { x, y, z, start: [x, z, yaw, pitch] }
}
export function spot(p, yaw, pitch) {
  return '#at=' + [p.x, p.y, p.z, yaw % (2 * Math.PI), pitch].map((n) => Number(n.toFixed(3))).join(',')
}
export function inspector() {
  let show = false,
    token = ''
  const el = document.createElement('output')
  el.id = 'coordinates'
  document.body.append(el)
  return {
    reset() {
      show = false
      el.hidden = true
    },
    toggle() {
      show = !show
    },
    draw(active, p, view) {
      el.hidden = !show || !active
      if (el.hidden) return
      token = spot(p, view.angle(), view.pitch())
      el.textContent =
        'X ' +
        p.x.toFixed(2) +
        '  Y ' +
        p.y.toFixed(2) +
        '  Z ' +
        p.z.toFixed(2) +
        '   ·   K 复制定位\n' +
        token
    },
    copy() {
      if (!show || !token) return
      if (navigator.clipboard)
        navigator.clipboard
          .writeText(token)
          .then(() => {
            el.dataset.copied = 'yes'
            setTimeout(() => delete el.dataset.copied, 1500)
          })
          .catch(() => prompt('复制定位', token))
      else prompt('复制定位', token)
    },
  }
}
