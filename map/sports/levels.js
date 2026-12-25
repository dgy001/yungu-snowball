import {inGallery} from './recesses.js'
import {rainGrade} from './rainFloor.js'
import { rows, fittings } from './courtSurvey.js'

// Only the sunken interior. Nothing in this module changes the running track.
export const court = new Uint8Array(208 * 256)
const spans = atob(rows)
for (let i = 0; i < spans.length; i += 4) {
  const line = spans.charCodeAt(i) * 208
  court.fill(
    spans.charCodeAt(i + 3),
    line + spans.charCodeAt(i + 1),
    line + spans.charCodeAt(i + 2),
  )
}
export function courtAt(x, z) {
  if (x>=76 && x<127.8 && z>=-73.5 && z<=-9.8) {
    const cell=court[Math.round((z+73.5)*4)*208+Math.round((x-76)*4)]
    if (cell) return cell
  }
  // Do not feed the extension to sportsFloor. The existing stair and
  // doorway columns have already been resolved in the basement survey.
  return inGallery(x,z) ? 25 : 0
}
// Lower and upper edges from the original dark woven net (material 205).
// The two pairs line up with the original posts in the 25 cm floor survey.
// Do not join adjacent courts across the clear central aisle.
export const nets = [
  [93.18, -29.534, -23.229], [93.17, -20.674, -14.369],
  [108.85, -29.504, -23.198], [108.83, -20.644, -14.338],
]
export function planHeight(x,z,span) {
  if(span && inGallery(x,z)){
    for(let i=span.length-1;i>0;i-=2)
      if(span[i]<=.05&&span[i]>=-1.02&&span[i-1]<-.26)return span[i]
  }
  const value=courtAt(x,z)
  if (value) return (value-33)/8
  return inPool(x,z) ? waterY-.43 : rainGrade(x,z)??0
}
export const waterY = -0.15
export function inPool(x, z) {
  if (x < 131 || x > 156.2 || z < -25.5 || z > -9.3) return false
  const dx = x - 143.60826,
    dz = z + 17.40346
  return Math.abs(dx + 0.0019446 * dz) < 12.48 && Math.abs(dz - 0.0019446 * dx) < 7.98
}
export const sportLevel = (p) =>
  p.y > -1.75 && p.y < 1.25 && !!(courtAt(p.x, p.z) || inPool(p.x, p.z) || rainGrade(p.x,p.z)!==undefined)

// Replace the old flat collision sheet, preserving the garage below, the
// columns that carry the building, and all higher floors.
export function sportsFloor(update) {
  const furniture = new Map()
  const items = atob(fittings)
  for (let i = 0; i < items.length; i += 4)
    furniture.set(items.charCodeAt(i) * 208 + items.charCodeAt(i + 1), [
      (items.charCodeAt(i + 2) - 33) / 8,
      (items.charCodeAt(i + 3) - 33) / 8,
    ])
  for (const [x, z0, z1] of nets) {
    const u=Math.round((x-76)*4), last=Math.round((z1+73.5)*4)
    for (let v=Math.round((z0+73.5)*4);v<=last;v++) {
      const i=v*208+u
      const old=furniture.get(i)
      const post=v===last || v===Math.round((z0+73.5)*4)
      furniture.set(i,[post ? -0.974 : -0.225, Math.max(0.561,old?.[1] ?? 0)])
    }
  }
  for (let i = 0; i < court.length; i++) {
    if (!court[i]) continue
    const x = 76 + (i % 208) / 4,
      z = -73.5 + Math.floor(i / 208) / 4
    const top = (court[i] - 33) / 8
    update(x, z, top, furniture.get(i))
  }
  for (let z = -25.5; z <= -9.25; z += 0.25)
    for (let x = 131; x < 156.25; x += 0.25) if (inPool(x, z)) update(x, z, waterY - 0.43, null)
}
