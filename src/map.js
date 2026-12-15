import { classrooms } from './classrooms.js'
import { zones, tau, nearest } from './game.js'
import url from './atlas.webp'
import levelsURL from './levels.webp'
import { stairways } from './stairways.js'
import { changed } from './terrain.js'
import { levelPixel } from './patch.js'
const plans = new Image()
let layer = plans
plans.onload = () => {
  if (!changed.size) return
  const c = document.createElement('canvas')
  c.width = plans.width
  c.height = plans.height
  const ctx = c.getContext('2d')
  ctx.drawImage(plans, 0, 0)
  for (const [k, span] of changed)
    levels.forEach((y, i) => {
      const u = (i % 2) * 1200 + (k % 1200),
        v = Math.floor(i / 2) * 1360 + Math.floor(k / 1200)
      const color = levelPixel(span, y)
      ctx.clearRect(u, v, 1, 1)
      if (color) {
        ctx.fillStyle = color
        ctx.fillRect(u, v, 1, 1)
      }
    })
  layer = c
}
plans.src = levelsURL
const levels = [0, 5.8, 10.1, 14.4, 18.7]
function levelAt(y) {
  let k = 0
  for (let i = 1; i < 5; i++) if (Math.abs(levels[i] - y) < Math.abs(levels[k] - y)) k = i
  return k
}
const atlas = new Image()
atlas.src = url
const mapSize = (w, h) => Math.min((h - 125) / 340, (w - 40) / 300)
export function pickPoint(x, y, w, h) {
  const s = mapSize(w, h)
  let best = Infinity,
    mark = null
  for (const p of zones) {
    const dx = (p.x - 100) * s + w * 0.5 - x,
      dz = (p.z + 80) * s + h * 0.5 + 4 - y
    const dist = Math.hypot(dx, dz - 7)
    if (dist < best) {
      best = dist
      mark = p
    }
  }
  return best < Math.max(24, s * 20) ? mark : null
}
export function radar(ctx, g, yaw, w, h, large) {
  const mini = w < 800 || h < 510,
    R = mini ? 39 : 66,
    b = g.me
  const X = (mini ? 12 : 27) + R,
    Y = (w < 500 ? 68 : mini ? 12 : 24) + R
  ctx.save()
  const circle = (x, z, r, c, edge) => {
    ctx.beginPath()
    ctx.arc(x, z, r, 0, tau)
    ctx.fillStyle = c
    ctx.fill()
    if (edge) {
      ctx.strokeStyle = edge
      ctx.lineWidth = 1.2
      ctx.stroke()
    }
  }
  const txt = (s, x, y, size = 13, c = 'white') => {
    ctx.font = '700 ' + size + 'px Outfit,"PingFang SC",sans-serif'
    ctx.fillStyle = c
    ctx.textAlign = 'center'
    ctx.lineWidth = 3.5
    ctx.strokeStyle = '#0a2533cc'
    ctx.strokeText(s, x, y)
    ctx.fillText(s, x, y)
  }
  const floor = levelAt(b.y)
  const indoor =
    !b.flying &&
    b.y < 21 &&
    ((b.z < -74 && b.z > -233 && b.x > -12 && b.x < 134) ||
      (b.x > 56 && b.x < 165 && b.z < -4 && b.z >= -74))
  const s = large ? mapSize(w, h) : R / (indoor ? 18 : 42)
  const W = 300 * s,
    H = 340 * s
  if (large) {
    ctx.fillStyle = '#041829bc'
    ctx.fillRect(0, 0, w, h)
    ctx.translate(w / 2 - W / 2, h / 2 - H / 2 + 4)
    ctx.fillStyle = '#0c2b37'
    ctx.beginPath()
    ctx.roundRect(-8, -40, W + 16, H + 80, 16)
    ctx.fill()
    txt('全校地图   /   ' + (floor + 1) + 'F   ·   点击地名导航', W / 2, -15, 14)
    for (const [i, str, col] of [
      [0, '▲ 你', '#fff'],
      [1, '● 队友', '#66ffd2'],
      [2, '● 目击', '#ff7c82'],
      [3, '◆ 金铃', '#ffd354'],
    ]) {
      txt(str, W / 2 + (i - 1.5) * Math.min(74, W / 4), H + 25, 12, col)
    }
  } else {
    ctx.translate(X, Y)
    circle(0, 0, R + 1, '#12303d', 'white')
    ctx.save()
    ctx.beginPath()
    ctx.arc(0, 0, R, 0, tau)
    ctx.clip()
    ctx.save()
    ctx.rotate(-yaw - Math.PI / 2)
    ctx.translate((-b.x - 50) * s, (-b.z - 250) * s)
  }
  if (atlas.naturalWidth) ctx.drawImage(atlas, 0, 0, W, H)
  if ((large || indoor) && plans.naturalWidth) {
    ctx.drawImage(layer, (floor % 2) * 1200, Math.floor(floor / 2) * 1360, 1200, 1360, 0, 0, W, H)
    // The openings in the glass facade are finer than the 25 cm floor
    // survey. Mark the clear doorways on the rotating plan.
    if (!large)
      for (const r of classrooms) {
        if (r.y !== levels[floor]) continue
        for (const [dx, dz] of [[-2.86, 0], [0, -8.6], ...(r.low ? [[0.79, 0]] : [])]) {
          ctx.fillStyle = '#79ffdf'
          ctx.fillRect((r.x + dx + 50 - 0.51) * s, (r.z + dz + 250) * s - 1.25, s * 1.02, 2.5)
        }
      }
    for (const stair of stairways) {
      if (levels[floor] < stair.pts[0][2] || levels[floor] > stair.pts.at(-1)[2]) continue
      const pts = stair.pts.filter((a) => a[2] >= levels[floor] - 0.18 && a[2] <= levels[floor] + 4.4)
      if (!pts.length) continue
      ctx.save()
      ctx.lineWidth = large ? 2 : 3
      ctx.strokeStyle = '#ffda69'
      ctx.beginPath()
      for (const [x, z] of pts) ctx.lineTo((x + 50) * s, (z + 250) * s)
      ctx.stroke()
      ctx.restore()
    }
  }
  const px = (o) => (o.x + 50) * s,
    pz = (o) => (o.z + 250) * s
  for (const p of g.bells)
    if (!p.wait) {
      ctx.save()
      ctx.translate(px(p), pz(p))
      ctx.rotate(Math.PI / 4)
      ctx.fillStyle = '#ffd354'
      ctx.fillRect(-2.25, -2.25, 4.5, 4.5)
      ctx.restore()
    }
  if (g.pin) {
    const pts = g.way?.points
    const guide = large ? g.pin : pts?.[0] || g.pin
    const dx = px(guide) - px(b),
      dz = pz(guide) - pz(b),
      d = Math.hypot(dx, dz)
    const f = large ? 1 : Math.min(1, (R - 6) / Math.max(d, 0.1))
    const x = px(b) + dx * f,
      z = pz(b) + dz * f
    ctx.save()
    ctx.beginPath()
    ctx.moveTo(px(b), pz(b))
    if (pts) {
      for (const q of pts) ctx.lineTo(px(q), pz(q))
    } else {
      ctx.lineTo(x, z)
      ctx.setLineDash([4, 5])
    }
    ctx.strokeStyle = pts ? '#4cf8cf' : '#74e4ff'
    ctx.lineJoin = 'round'
    ctx.lineWidth = pts ? 2.7 : 1.7
    ctx.stroke()
    ctx.restore()
    circle(x, z, 5, '#24bbff', 'white')
  }
  if (large)
    for (const p of zones) {
      txt(
        p.name,
        px(p),
        pz(p) - 12,
        Math.max(9, Math.min(13, 7 + s * 4)),
        p === g.pin ? '#76edff' : p === g.area && g.rule ? '#ffdd6a' : '#e0f1fa',
      )
    }
  if (g.rule) {
    circle(px(g.area), pz(g.area), 5 * s, '#ffdf5366', '#ffdf53')
    if (!large) {
      const dx = px(g.area) - px(b),
        dz = pz(g.area) - pz(b),
        d = Math.hypot(dx, dz)
      if (d > R - 6)
        circle(px(b) + (dx * (R - 6)) / d, pz(b) + (dz * (R - 6)) / d, 5.1, '#ffe361', 'white')
    }
  }
  for (const p of g.p)
    if (p.id && !p.out && (!p.team || p.seen > g.t)) {
      const track = p.team ? p.lastSeen : p
      const x = px(track) - px(b),
        z = pz(track) - pz(b)
      const m = large ? 1 : Math.max(1, Math.hypot(x, z) / (R - 5))
      circle(
        px(b) + x / m,
        pz(b) + z / m,
        m > 1 ? 2.2 : large ? 4 : 3.3,
        p.team ? '#ff6f74' : '#66ffd2',
        '#0b2b3b',
      )
    }
  if (large) {
    ctx.translate(px(b), pz(b))
    ctx.rotate(yaw + Math.PI / 2)
  } else {
    ctx.restore()
    ctx.fillStyle = '#e8f7ff28'
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.arc(0, 0, R, -2.4, -0.74)
    ctx.fill()
    ctx.restore()
    if (!mini) txt(nearest(b).name + (indoor ? '  ·  ' + (floor + 1) + 'F' : ''), 0, R + 21, 13)
  }
  ctx.beginPath()
  ctx.moveTo(0, -9)
  ctx.lineTo(6, 6)
  ctx.lineTo(0, 3)
  ctx.lineTo(-6, 6)
  ctx.closePath()
  ctx.strokeStyle = '#0b2b3b'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.restore()
}
