import {faults} from './festivalFaults.js'
import {arcadeFloor} from '../map/grounds/arcade.js'
import {rainGrade} from '../map/sports/rainFloor.js'
import {onReadingStair} from '../map/teaching/readingStair.js'
import { bridgeTop, ringTop, onWalk } from '../map/grounds/promenade.js'
import { locationName } from '../map/grounds/location.js'
import { roofAt } from '../map/grounds/roofs.js'
import { sportLevel, inPool, planHeight } from '../map/sports/levels.js'
import { channel } from '../map/grounds/banks.js'
import { mouth, driveFloor } from '../map/sports/ramp.js'
import { campusDescents as descents } from '../map/teaching/sublevel.js'
import { inTheatre, belowHall, treadLimit } from '../map/teaching/theatre.js'
import { classrooms } from './classrooms.js'
import {winterDestination} from './solstice.js'
import { zones, tau } from './game.js'
import url from './atlas.webp'
import trackUrl from '../map/sports/plan.webp'
const athletics=new Image()
athletics.src=trackUrl
import levelsURL from './levels.webp'
import {roofPixel} from '../map/teaching/roofThresholds.js'
import {shortSymbols} from '../map/teaching/stepMarks.js'
import {lowSection,stairPlaces} from '../map/teaching/lowSteps.js'
import {stairSymbols,onUpperDeck} from '../map/teaching/stairPlan.js'
import {storeys} from '../map/teaching/stairAccess.js'
import { changed, subfloor, parkingLevels, stack } from './terrain.js'
import { levelPixel } from './patch.js'
import { residenceHeights } from '../map/residence/floors.js'
import { residenceFloor } from '../map/residence/routes.js'
const plans = new Image()
let garagePlan
function underground() {
  if (garagePlan) return garagePlan
  const canvas = document.createElement('canvas')
  canvas.width = 1200
  canvas.height = 1360
  const ctx = canvas.getContext('2d')
  const buf = ctx.createImageData(1200, 1360),
    pixels = new Uint32Array(buf.data.buffer)
  // The sports survey splices its surface into the same column as the
  // garage. Read both sets and let the final patched column win.
  for (const cells of [subfloor, changed]) for (const [k, v] of cells) {
    let y
    for (let j = v.length - 1; j >= 0; j--)
      if (v[j] < -3.5) {
        y = v[j]
        break
      }
    const x=(k%1200)/4-50, z=Math.floor(k/1200)/4-250
    if (mouth(x,z)) y=driveFloor(z)
    // A parked car is cover measured from its bay, not a new piece of road.
    else y=parkingLevels.get(k)??y
    if (y === undefined || y < -6.3) continue
    pixels[k] = levelPixel(v, y) === '#b7dde4e3' ? 0xe3e4ddb7 : 0xeb71602a
  }
  ctx.putImageData(buf, 0, 0)
  garagePlan = canvas
  return canvas
}
const house = []
let layer = plans
// Patch pixels in one pass instead of hundreds of thousands of draw calls.
// The dormitory has a different vertical spacing and two additional storeys.
plans.onload = () => {
  if (!changed.size) return
  const c = document.createElement('canvas')
  c.width = plans.width
  c.height = plans.height
  const ctx = c.getContext('2d')
  ctx.drawImage(plans, 0, 0)
  const colors = { '#b7dde4e3': 0xe3e4ddb7, '#2a6071eb': 0xeb71602a }
  const raw = ctx.getImageData(0, 0, c.width, c.height)
  const pixels = new Uint32Array(raw.data.buffer)
  const dorm = residenceHeights.map(() => new Uint32Array(324 * 236))
  for (const [k, span] of changed) {
    const x = k % 1200,
      z = Math.floor(k / 1200),
      u = x - 808,
      v = z - 1044
    const local = u >= 0 && u < 324 && v >= 0 && v < 236
    if (local)
      for (let j = 0; j < dorm.length; j++)
        dorm[j][v * 324 + u] = colors[levelPixel(span, residenceHeights[j])] || 0
    for (let i = 0; i < levels.length; i++) {
      const key = (Math.floor(i / 2) * 1360 + z) * c.width + (i % 2) * 1200 + x
      const wx=x/4-50, wz=z/4-250
      const deck=bridgeTop(wx,wz),seat=ringTop(wx,wz)
      const threshold = i ? levels[i] : deck??seat??(
        mouth(wx,wz) ? driveFloor(wz) : belowHall(wx,wz) ? treadLimit(wx)-0.29 : (arcadeFloor(wx,wz)??planHeight(wx,wz,span)))
      if (!i && deck!==undefined){
        pixels[key]=span.some((y,j)=>j%2===1 && y>deck+.47) ? 0xe3e4ddb7 : 0xf354aee8
        continue
      }
      if (!i && seat!==undefined){
        pixels[key]=span.some((y,j)=>j%2===1 && y>seat+.42 && span[j-1]<seat+1.05) ? 0xe3e4ddb7 :
          seat%.5<.24 ? 0xb48da790 : 0xbc94b8c8
        continue
      }
      // Contrast the traversable treads with the wall, including the
      // shallow ramp which descends along the outside of the netting.
      if (!i && rainGrade(wx,wz)!==undefined && threshold> -1.24 && threshold< -.01) {
        pixels[key]=levelPixel(span,threshold)==='#b7dde4e3'?0xe3e4ddb7:0xe36bbadb
        continue
      }
      if (!i && channel(wx,wz)!==undefined) {
        pixels[key]=span.some(y=>y>0) ? 0xeb71602a : 0xe3a58254
        continue
      }
      pixels[key] = local ? dorm[i][v * 324 + u] : colors[levelPixel(span, threshold)] || 0
    }
  }
  ctx.putImageData(raw, 0, 0)
  for (const values of dorm) {
    const f = document.createElement('canvas')
    f.width = 324
    f.height = 236
    f.getContext('2d').putImageData(
      new ImageData(new Uint8ClampedArray(values.buffer), 324, 236),
      0,
      0,
    )
    house.push(f)
  }
  layer = c
}
plans.src = levelsURL
const levels = storeys.slice(0,-1)
let topSheet
// The base image ends at 5F. On the two roof terraces draw only their
// real surface and obstacles. Generate this small crop on first visit.
function upperDeck(){
  if(topSheet)return topSheet
  const canvas=document.createElement('canvas')
  canvas.width=356
  canvas.height=328
  const ctx=canvas.getContext('2d')
  const raw=ctx.createImageData(356,328),pixels=new Uint32Array(raw.data.buffer)
  for(let v=0;v<328;v++)for(let u=0;u<356;u++){
    const fill=roofPixel(stack(60+u/4,-88+v/4))
    if(fill)pixels[v*356+u]=fill==='#b7dde4e3'?0xe3e4ddb7:0xeb71602a
  }
  ctx.putImageData(raw,0,0)
  topSheet=canvas
  return canvas
}
function levelAt(y) {
  let k = 0
  for (let i = 1; i < 5; i++) if (Math.abs(levels[i] - y) < Math.abs(levels[k] - y)) k = i
  return k
}
const atlas = new Image()
atlas.src = url
// Lay out and hit-test the same labels. At small sizes the theatre, gallery
// and roof garden would otherwise all be drawn on top of one another.
const mapSize = (w, h) => Math.min((h - 125) / 340, (w - 40) / 300)
let cached
function labels(s) {
  if (cached?.scale === s) return cached.items
  const size = Math.max(8, Math.min(13, 7 + s * 3)),
    W = 300 * s,
    H = 340 * s
  const items = []
  for (const area of [...zones, winterDestination,...stairPlaces]) {
    const px = (area.x + 50) * s,
      py = (area.z + 250) * s
    const hw = area.name.length * size * 0.5 + 4
    let best = Infinity,
      at = null
    for (let i = -6; i <= 6; i++)
      for (let j = -6; j <= 6; j++) {
        const x = Math.max(hw, Math.min(W - hw, px + 12 * i))
        const y = Math.max(size, Math.min(H - 4, py - 6 + j * (size + 5)))
        const delta = Math.hypot(x - px, y - py + 6)
        if (delta >= best) continue
        if (items.some((q) => Math.abs(q.x - x) < hw + q.hw && Math.abs(q.y - y) < size + 5))
          continue
        at = { x, y }
        best = delta
      }
    items.push({ area, ...(at || { x: px, y: py - 6 }), size, px, py, hw })
  }
  cached = { scale: s, items }
  return items
}
export function pickPoint(x, y, w, h) {
  const s = mapSize(w, h)
  let best = Infinity,
    mark = null
  for (const q of labels(s)) {
    const dx = Math.abs(q.x + (w - s * 300) * 0.5 - x)
    const dy = Math.abs(q.y - q.size * 0.35 + (h - s * 340) * 0.5 + 4 - y)
    const dist = Math.hypot(Math.max(0, dx - q.hw), dy)
    if (dist < best) {
      best = dist
      mark = q.area
    }
  }
  return best < Math.max(15, s * 10) ? mark : null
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
  const dorm = residenceFloor(b)
  const lower = b.y < -0.45 && channel(b.x,b.z)===undefined && !inTheatre(b) && !sportLevel(b)
  const upper=onUpperDeck(b)
  const floor = dorm >= 0 ? dorm : upper ? storeys.length-1 : levelAt(b.y)
  const roof=roofAt(b)
  const low=lowSection(b)
  const atStand=low==='north'||low==='south'
  const indoor =
    !b.flying && !roof &&
    (dorm >= 0 || upper ||
      (b.y < 21.25 &&
        ((b.z < -74 && b.z > -233 && b.x > -12 && b.x < 134) ||
          (b.x > 56 && b.x < 165 && b.z < -4 && b.z >= -74))))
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
    txt(
      '全校地图   /   ' +
        (roof ? roof.name : low?locationName(b):upper ? '教学楼屋面' : channel(b.x,b.z)!==undefined || onWalk(b) || rainGrade(b.x,b.z)!==undefined ? locationName(b) : sportLevel(b)
          ? inPool(b.x, b.z)
            ? '游泳馆'
            : '下沉球馆'
          : b.y < -0.4
            ? lower
              ? '地下一层'
              : '剧场'
            : floor + 1 + 'F') +
        '   ·   点击地名导航',
      W / 2,
      -15,
      Math.min(14, W / 17),
    )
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
  if(athletics.naturalWidth && !lower) ctx.drawImage(athletics,0,166*s,110*s,168*s)
  if ((large || indoor || atStand || rainGrade(b.x,b.z)!==undefined) && !roof && plans.naturalWidth) {
    const sheet = Math.min(floor, levels.length - 1)
    if (lower) {
      ctx.fillStyle = '#092533cf'
      ctx.fillRect(0, 0, W, H)
      ctx.drawImage(underground(), 0, 0, W, H)
      for (const flight of descents) {
        const foot = flight.at(-1)
        circle((foot.x + 50) * s, (foot.z + 250) * s, large ? 2.6 : 4.5, '#ffca54', '#654e2c')
      }
    } else if(upper)ctx.drawImage(upperDeck(),110*s,162*s,89*s,82*s)
    else
      ctx.drawImage(layer, (sheet % 2) * 1200, Math.floor(sheet / 2) * 1360, 1200, 1360, 0, 0, W, H)
    if (dorm >= 0 && house[dorm]) {
      if (dorm > 4) {
        ctx.drawImage(
          atlas,
          (202 * atlas.width) / 300,
          (261 * atlas.height) / 340,
          (81 * atlas.width) / 300,
          (59 * atlas.height) / 340,
          202 * s,
          261 * s,
          81 * s,
          59 * s,
        )
        ctx.drawImage(house[dorm], 202 * s, 261 * s, 81 * s, 59 * s)
      }
    }
    // The openings in the glass facade are finer than the 25 cm floor
    // survey. Mark the clear doorways on the rotating plan.
    if (!large)
      for (const r of classrooms) {
        if (r.y !== levels[floor]) continue
        for (const [dx, dz] of [[-3.2, 0], [3.2, 0], [0, -8.6], ...(!r.sill ? [[0.5, 0]] : [])]) {
          ctx.fillStyle = '#79ffdf'
          ctx.fillRect((r.x + dx + 50 - 0.51) * s, (r.z + dz + 250) * s - 1.25, s * 1.02, 2.5)
        }
      }
    ctx.save()
    ctx.lineJoin='round'
    ctx.lineCap='round'
    const marks=stairSymbols(floor,dorm,lower,onReadingStair(b))
    for (const {id,points,down,arrival,entry,short} of marks.concat(shortSymbols(floor,dorm,lower,inTheatre(b),b.y< -5.12 && b.z> -76))){
      // B9 already includes the old service stair on its last leg.
      if(id==='service'&&marks.some(m=>m.id==='B9'))continue
      const first=points[0]
      if(!large && Math.hypot(b.x-first.x,b.z-first.z)>39)continue
      ctx.lineWidth=large?(short?1.55:1.9):2.8
      ctx.strokeStyle=down?'#79e8fc':arrival?'#ebbf61':'#ffda69'
      ctx.beginPath()
      for(const p of points)ctx.lineTo((p.x+50)*s,(p.z+250)*s)
      ctx.stroke()
      if(entry)circle((entry.x+50)*s,(entry.z+250)*s,large?(short?1.55:2):3.2,down?'#8beaff':'#ffda69','#153043')
    }
    ctx.restore()
  }
  const px = (o) => (o.x + 50) * s,
    pz = (o) => (o.z + 250) * s
  if(g.me.fir){
    ctx.save()
    ctx.translate(px({x:5.5}),pz({z:0}))
    ctx.lineJoin='round'
    ctx.lineCap='round'
    for(const [width,color] of [[1.94,'#d2a47c98'],[.94,'#291e1bec']]){
      ctx.strokeStyle=color
      ctx.lineWidth=Math.max(.73,width*s)
      ctx.beginPath()
      for(const path of faults){
        ctx.moveTo(path[0][0]*s,path[0][1]*s)
        for(let i=2;i<path.length;i+=3)ctx.lineTo(path[i][0]*s,path[i][1]*s)
      }
      ctx.stroke()
    }
    ctx.beginPath()
    for(let i=0;i<10;i++){
      const r=i%2 ? 3 : 7, a=i*Math.PI/5
      ctx.lineTo(r*Math.sin(a),-r*Math.cos(a))
    }
    ctx.closePath()
    ctx.lineWidth=2
    ctx.strokeStyle='#674117'
    ctx.stroke()
    ctx.fillStyle='#ffdf72'
    ctx.fill()
    ctx.restore()
  }
  for (const p of g.bells)
    if (!p.wait && (large || Math.abs(p.y-b.y)<2.4)) {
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
      for (const q of pts) {
        if (q.air==='cross') {
          ctx.strokeStyle='#4cf8cf'
          ctx.lineWidth=2.7
          ctx.stroke()
          const prev=pts[pts.indexOf(q)-1] || b
          ctx.beginPath()
          ctx.moveTo(px(prev),pz(prev))
          ctx.lineTo(px(q),pz(q))
          ctx.setLineDash([5,4])
          ctx.strokeStyle='#ffda69'
          ctx.stroke()
          ctx.setLineDash([])
          ctx.beginPath()
          ctx.moveTo(px(q),pz(q))
        } else ctx.lineTo(px(q),pz(q))
      }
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
  if (large) {
    const places = labels(s)
    for (const q of places) {
      const { px, py, x, y } = q
      if (Math.hypot(px - x, py - y) > 12) {
        ctx.beginPath()
        ctx.moveTo(px, py)
        ctx.lineTo(x, y - 3)
        ctx.lineWidth = 1
        ctx.strokeStyle = '#baddea85'
        ctx.stroke()
      }
      circle(px, py, 1.8, q.area === g.pin ? '#ffdd6a' : q.area===winterDestination?'#ffaf51':'#8ec7d9')
    }
    for (const { area, x, y, size } of places)
      txt(
        area.name,
        x,
        y,
        size,
        area === g.pin ? '#76edff' : area===winterDestination?'#ffde98':area === g.area && g.rule ? '#ffdd6a' : '#e0f1fa',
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
    if (!mini)
      txt(
        locationName(b) +
          (upper ? '  ·  RF' : indoor && b.y >= -0.4 ? '  ·  ' + (floor + 1) + 'F' : ''),
        0,
        R + 21,
        13,
      )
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
