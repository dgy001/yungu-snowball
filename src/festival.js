// Metres in the surveyed stadium. The two bends are half-ellipses.
import {subsidence} from './festivalFaults.js'
import {trunkX} from './festivalPaths.js'
export const centre = trunkX
export const rootEntry=Object.freeze({x:centre+1.51,y:.044,z:34.22})
export const overlook = 25.8
export const duration = 31.2
// The runners, houses and first forks stay at their surveyed heights. The
// upper leader and its branches share one profile in physics and rendering.
export const shoulder = 112
export const extension = 2.55
export const elevation = y => y + Math.max(0,y-shoulder)*(extension-1)
const timberHeight = y => y - Math.max(0,y-shoulder)*(1-1/extension)
export const treetop = elevation(448)
export const trunkRadius = y => Math.max(.3,10.56-.023*Math.max(0,timberHeight(y)))
export const safeRadius = 12.15
export const inReveal = g => g.firTime >= 0 && g.firTime < duration

export function onPitch(a) {
  if (a.out || a.absent || a.flying || a.swimming || Math.abs(a.vy) > .01 ||
      Math.abs(a.y - .044 - (a.fir ? subsidence(a.x,a.z) : 0)) > .06) return false
  return ((a.x - centre) / 33.41) ** 2 +
    (Math.max(0, Math.abs(a.z) - 33) / 38.694) ** 2 <= 1
}

export function gathering(g) {
  let count = 0
  for (const a of g.p)
    if ((!g.online || !a.bot) && onPitch(a) && ++count === 5) return true
  return false
}

export function insideFir(x,y,z,margin=0) {
  return y > -.5 && y < treetop && (x-centre)**2 + z*z < (trunkRadius(y) + margin)**2
}

export function throughFir(a,b,margin=0) {
  const x=b.x-a.x, z=b.z-a.z
  const f=Math.max(0,Math.min(1,((centre-a.x)*x-a.z*z)/(x*x+z*z || 1)))
  return insideFir(a.x+f*x,(a.y||0)+f*((b.y||0)-(a.y||0)),a.z+f*z,margin)
}

// The match clock, physics, power-ups and projectiles all stop together.
// A skip and a full showing must leave exactly the same gameplay state.
export function advanceReveal(g,dt) {
  if (!inReveal(g)) return
  g.firTime = Math.min(duration,g.firTime+dt)
  if (g.firTime < duration-1e-7) return
  g.firTime=duration
  g.way=null
  for (const a of g.p) {
    a.fir=true
    if(a.y<-.4)continue // The basement below the north straight is intact.
    if(insideFir(a.x,a.y,a.z,.37)){
      if(a===g.me && !g.online){
        // A solo player displaced from the centre starts facing a safe way up.
        Object.assign(a,rootEntry)
        a.vy=0
        continue
      }
      const angle=Math.hypot(a.x-centre,a.z)<.05 ? a.id*2.4 : Math.atan2(a.z,a.x-centre)
      a.x=centre+safeRadius*Math.cos(angle)
      a.z=safeRadius*Math.sin(angle)
    }
    const h=subsidence(a.x,a.z)
    if(h!==0)a.y=Math.abs(a.y-.044)<.06 && !a.flying ? .044+h : Math.max(a.y,.044+h)
  }
}

// Insert only the short arc needed to clear the new trunk.
export function aroundFir(a,path) {
  if (!path) return path
  const result=[]
  for (const b of path) {
    if (throughFir(a,b,.29)) {
      const u=Math.atan2(a.z,a.x-centre), v=Math.atan2(b.z,b.x-centre)
      const arc=Math.atan2(Math.sin(v-u),Math.cos(v-u))
      const n=Math.max(1,Math.ceil(Math.abs(arc)/.47))
      for (let k=0;k<=n;k++) {
        const angle=u+arc*k/n
        result.push({x:centre+safeRadius*Math.cos(angle),z:safeRadius*Math.sin(angle),y:.044})
      }
    }
    if (!insideFir(b.x,b.y||0,b.z,.29)) result.push(b)
    a=result.at(-1) || a
  }
  return result
}
