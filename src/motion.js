import {nearGroundDoor} from '../map/grounds/groundDoors.js'
import {subsidence} from './festivalFaults.js'
import {woodFloor, woodHit, shelterHit} from './festivalPaths.js'
import { insideFir, throughFir, trunkRadius } from './festival.js'
import {wellRail,atWellRail} from '../map/teaching/northWell.js'
import {touchesRoofRail,hitsRoofRail} from '../map/teaching/roofThresholds.js'
import {arcadeFloor} from '../map/grounds/arcade.js'
import {rainGrade} from '../map/sports/rainFloor.js'
import { obstacleLookup } from '../map/grounds/obstacleLookup.js'
import { channel } from '../map/grounds/banks.js'
import { sillAt } from '../map/teaching/openings.js'
import { insideJambs } from '../map/residence/jambs.js'
import { diningContact,diningGuide } from '../map/dining/thresholds.js'
import { courtAt, inPool, waterY } from '../map/sports/levels.js'
import { aperture, overCellar } from '../map/teaching/sublevel.js'
import { belowHall } from '../map/teaching/theatre.js'
import { perimeter, clamp, len } from './core.js'
import { zones, obstacles } from './campus.js'
import { stack, hasPatch } from './terrain.js'
const { sin, cos } = Math
const nearby = obstacleLookup(obstacles)
// The top surface is used for snow-covered spawning sites. During movement
// the floor and the underside of each overhang are queried independently.
const base = (x, z, y) =>
  courtAt(x, z) || inPool(x, z) || rainGrade(x,z)!==undefined || arcadeFloor(x,z)!==undefined
    ? -7.23
    : belowHall(x, z)
      ? -4.36
      : (y < -0.18 && overCellar(x, z)) || aperture(x, z)
        ? -7.23
        : x >= -44 && x < 51 && Math.abs(z) < 77
          ? 0.044
          : (channel(x,z) ?? -0.14) + .018
export function surface(x, z, below = Infinity) {
  const col = stack(x, z)
  const lower = base(x, z, below)
  for (let i = col.length - 1; i >= 1; i -= 2)
    if (col[i] <= below + 0.04) return Math.max(lower, col[i] + 0.018)
  return lower
}
// Replace only the old thin sports surface, never decks or furniture.
function pitchFloor(x,z,y) {
  return y<=.055 && y>=.043 ? y+subsidence(x,z) : y
}
export function ground(p) {
  let floor = surface(p.x, p.z, p.y + 0.055)
  if(p.fir)floor=pitchFloor(p.x,p.z,floor)
  for (const o of nearby(p.x,p.z)) {
    if (o.base + o.h > p.y + 0.08 || Math.abs(p.x - o.x) > o.r + 0.29) continue
    if ((p.x - o.x) ** 2 + (p.z - o.z) ** 2 < (o.r + 0.29) ** 2)
      floor = Math.max(floor, o.base + o.h + 0.015)
  }
  return p.fir ? Math.max(floor,woodFloor(p.x,p.z,p.y+.105)) : floor
}
export function intersects(x, z, y0, y1) {
  const local = diningContact(x, z, y0, y1)
  if (local !== null && !hasPatch(x, z, y0, y1)) return local
  const col = stack(x, z)
  for (let i = 0; i < col.length; i += 2) {
    if (col[i] > y1) break
    if (col[i + 1] > y0) return !insideJambs(x, z, y0, y1) || hasPatch(x, z, y0, y1)
  }
  return false
}
for (const z of zones) z.y = surface(z.x, z.z, z.level === undefined ? Infinity : z.level + 0.32)
for (const o of obstacles) o.base = surface(o.x, o.z)
export function blocked(x, y, z, margin = 0, fir = false) {
  if (fir && (insideFir(x,y,z,margin)||woodHit(x,y,z,margin))) return true
  if (z< -160 && margin>0 && wellRail(x,y,z,margin))return true
  if (y>23 && margin>0 && hitsRoofRail(x,y,z,margin))return true
  const offset=fir && y>-.44 && y<2.4 ? subsidence(x,z) : 0
  const floor=offset ? .044+offset : base(x,z,y)
  if (y < floor+.055 ||
      intersects(x, z, offset<0?Math.max(0,y-.075-margin):y-.075-margin, y+.07+margin))
    return true
  for (const ob of (margin>.5 ? obstacles : nearby(x,z)))
    if (
      y > ob.base - 0.04 &&
      y < ob.h + ob.base &&
      (ob.x - x) ** 2 + (ob.z - z) ** 2 < (ob.r + margin) ** 2
    )
      return true
  return false
}
export function clear(a, b) {
  if ((a.fir || b.fir) && throughFir(a,b)) return false
  const dx = b.x - a.x,
    dz = b.z - a.z,
    dy = b.y - a.y,
    q = dx * dx + dz * dz
  const count = Math.ceil(Math.sqrt(q + dy * dy) * 4.5)
  for (let j = 1; j < count; j++) {
    const f = j / count,
      y = a.y + dy * f + 0.62
    if(a.fir||b.fir){
      const x=a.x+dx*f,z=a.z+dz*f
      if(woodHit(x,y,z) || (y<2 && y<.09+subsidence(x,z) && base(x,z,y)===.044))return false
    }
    const x=a.x+dx*f,z=a.z+dz*f
    if (intersects(x,z,y-.045,y+.045)) return false
    if(nearGroundDoor(x,y,z)){
      for(const k of [-2,-1,1,2]){
        const t=k/(5*count),h=y+t*dy
        if(intersects(x+t*dx,z+t*dz,h-.045,h+.045))return false
      }
    }
  }
  for (const ob of obstacles) {
    const t = clamp(((ob.x - a.x) * dx + (ob.z - a.z) * dz) / (q || 1), 0, 1),
      y = a.y + dy * t + 0.62
    if (
      y > ob.base &&
      y < ob.h + ob.base &&
      (a.x + t * dx - ob.x) ** 2 + (a.z + t * dz - ob.z) ** 2 < ob.r ** 2
    )
      return false
  }
  return true
}
const [west, east, north, south] = perimeter
export function canStand(x, z, y, stepHeight = 0.5) {
  if (z< -160 && atWellRail(x,y,z))return false
  if (y>22.76 && touchesRoofRail(x,z,y))return false
  if (x < west || x > east || z < north || z > south) return false
  const lo = y + stepHeight,
    hi = y + 1.02
  if (
    intersects(x, z, lo, hi) ||
    intersects(x - 0.18, z, lo, hi) ||
    intersects(x + 0.18, z, lo, hi) ||
    intersects(x, z - 0.18, lo, hi) ||
    intersects(x, z + 0.18, lo, hi)
  )
    return false
  for (const ob of nearby(x,z)) {
    if (hi < ob.base || y >= ob.base + ob.h - 0.004 || Math.abs(x - ob.x) > ob.r + 0.3) continue
    if ((x - ob.x) ** 2 + (z - ob.z) ** 2 < (ob.r + 0.29) ** 2) return false
  }
  return true
}
export function moveAxis(a, x, z) {
  // A spawn or correction from the last flat frame may start underneath
  // a newly raised lip. Resolve the current footprint before testing a step.
  if(a.fir && a.y>-.35 && a.y<1.94 && !a.flying) {
    const here=subsidence(a.x,a.z)
    if(here>0 && a.y<.044+here)a.y=.044+here
  }
  if (a.fir && (insideFir(x,a.y,z,.29)||shelterHit(x,a.y+.64,z,.24))) return
  const vault = !a.vy && !a.flying && a.z !== z && sillAt(x, z, a.y)
  const up = a.swimming ? 0.76 : a.vy < -1 ? 0.16 : vault ? 1.01 : 0.505
  if (!canStand(x, z, a.y, up)) return
  let y = surface(x, z, a.y + up - 0.04)
  if(a.fir) {
    const branch=woodFloor(x,z,a.y+up)
    if(woodHit(x,a.y+1.02,z,.03)&&branch<a.y-.5)return
    y=Math.max(pitchFloor(x,z,y),branch)
  }
  // Neighbouring treads can reach the shins. Test headroom above the new
  // step separately, keeping the body radius for walls and handrails.
  if (y > a.y + up + 0.025 || y < -7) return
  const shins=a.fir && y<0 && subsidence(x,z)<0 ? 0 : y+.06
  if (y > a.y && (intersects(x, z, shins, y + 1.025) || !canStand(x, z, y, 0.39))) return
  a.x = x
  a.z = z
  if (y > a.y) {
    a.y = y
    a.vy = Math.max(0, a.vy)
  }
}
const submerged = (a) => inPool(a.x, a.z) && a.y < waterY - 0.08 && a.y > -1.6
export function physics(a, m, dt, emit) {
  const floor = ground(a),
    standing = a.y <= floor + 0.03 && a.vy <= 0
  const wet = submerged(a)
  a.swimming = wet
  const prev = a.lifting
  // Keep a recovery location outside enclosed interiors.
  if (
    !a.bot &&
    standing &&
    Math.abs(surface(a.x, a.z) - a.y) < 0.25 &&
    canStand(a.x, a.z, a.y, 0.05)
  ) {
    if (!a.refuge || len(a, a.refuge) > 6) a.refuge = { x: a.x, y: a.y, z: a.z }
  }
  a.hold = m.lift ? a.hold + dt : 0
  a.lifting = a.hold > 0.23
  if (m.jump && (standing || wet)) a.vy = wet ? 5.8 : a.bot ? 7.25 : 9.42
  if (a.lifting) {
    if (!prev) emit('lift', a)
    a.flying = true
    const forest=a.fir && Math.hypot(a.x-5.5,a.z)<68
    const limit=forest?101:39
    a.vy = Math.max(-9,Math.min(a.vy + 64 * dt, forest?22:15.5, (limit - a.y) * 3))
  } else {
    a.vy = Math.max(
      a.flying ? -9 : -20,
      Math.min(a.flying ? 3.4 : 20, a.vy) - (a.bot ? 19 : 21) * dt,
    )
  }
  const next = a.y + a.vy * dt
  if (a.vy > 0 && (intersects(a.x, a.z, a.y + 1.005, next + 1.05) ||
      (a.fir && woodHit(a.x,next+1.04,a.z)))) a.vy = 0
  else if (next <= floor) {
    a.y = floor
    a.vy = 0
    a.flying = false
  } else a.y = next
  if(a.fir && insideFir(a.x,a.y,a.z,.29)){
    const r=trunkRadius(a.y)+.291
    const angle=Math.atan2(a.z,a.x-5.5)
    a.x=5.5+Math.cos(angle)*r
    a.z=Math.sin(angle)*r
  }
  let x = m.x || 0,
    z = m.z || 0,
    L = Math.hypot(x, z)
  if (L > 1) {
    x /= L
    z /= L
  }
  if (a.fir && a.bot && L && throughFir(a,{x:a.x+x*3,z:a.z+z*3,y:a.y},.42)) {
    const angle=Math.atan2(a.z,a.x-5.5)
    const turn=Math.cos(angle)*z-Math.sin(angle)*x > 0 ? 1 : -1
    x=-Math.sin(angle)*turn
    z=Math.cos(angle)*turn
  }
  if (m.dash && !a.dash) {
    a.boost = a.bot ? 0.19 : 0.145
    a.dash = a.bot ? 1.65 : 2.45
    a.sx = L ? x / Math.min(L, 1) : a.bot ? sin(a.theta) : cos(m.look ?? 0)
    a.sz = L ? z / Math.min(L, 1) : a.bot ? cos(a.theta) : sin(m.look ?? 0)
    emit('dash', a)
  }
  const speed = wet ? (m.sprint ? 7.8 : 4.3) : a.flying ? 18 : m.sprint ? 11.8 : a.bot ? 4.5 : 6.35
  const vx = a.boost ? 25 * a.sx : x * speed,
    vz = a.boost ? 25 * a.sz : z * speed
  const dx = a.x,
    dz = a.z
  // No substep can skip a wall cell, even during a dash.
  const parts = Math.max(1, Math.ceil((Math.max(Math.abs(vx), Math.abs(vz)) * dt) / 0.16))
  for (let i = 0; i < parts; i++) {
    if (vx) moveAxis(a, a.x + (vx * dt) / parts, a.z)
    if(!a.bot&&Math.abs(a.y)<.09&&Math.abs(vx)<.18*Math.abs(vz)&&a.z> -98&&a.z< -75){
      const to=diningGuide(a.x,a.z,vz*dt/parts)
      if(to!==a.x)moveAxis(a,to,a.z)
    }
    if (vz) moveAxis(a, a.x, a.z + (vz * dt) / parts)
  }
  a.vx = (a.x - dx) / dt
  a.vz = (a.z - dz) / dt
  if (standing && !a.vy) {
    const landing = ground(a)
    const drop = a.y - landing
    if (drop < 0.51 || (a.fir && landing>2 && drop<.97) || (drop < 1.04 && sillAt(a.x, a.z, landing))) a.y = landing
  }
  a.swimming = submerged(a)
  if (!wet && a.swimming) emit('splash', a)
  if (a.swimming && a.vy < 0) a.vy = Math.max(-2.7, a.vy)
  if (!a.vy) a.walk += Math.hypot(a.vx, a.vz) * dt * 2.85
  if (!a.arm && !a.wind && L > 0.06) a.theta = Math.atan2(x, z)
}
