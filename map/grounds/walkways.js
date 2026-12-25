import {arcadeFloor} from './arcade.js'
import {inGallery} from '../sports/recesses.js'
import {rainGrade} from '../sports/rainFloor.js'
import { outsideHeight, gradeAt } from './promenade.js'
import { channel } from './banks.js'
import { diningZ, diningEdges } from '../dining/thresholds.js'
import { courtAt, inPool } from '../sports/levels.js'
import { aperture } from '../teaching/sublevel.js'
import { canStand, surface } from '../../src/motion.js'
import { refreshEdges } from '../../src/terrain.js'
import { len } from '../../src/core.js'
const stride=300
// Player navigation follows the same walls as movement. Only join corners if
// all samples along the shortcut have clearance at ground level.
// Resolve both coordinates before testing edges. A grid line can graze
// either leaf in the tennis divider and the recessed dining vestibule.
export function groundPoint(col,row) {
  if(col===107&&row===-78)return {x:107,z:-77.63}
  if(row===5 && col>=108 && col<=111) return {x:col,z:5.393+(col-109.5)*.088}
  if(col===73 && row>=36 && row<=38)return {x:73.443,z:row}
  if(col===77 && row>=-98 && row<=-96)return {x:77.203,z:row}
  return {x:col,z:diningZ(col,row)}
}
export const coords = (i) => {
  const {x,z}=groundPoint(i%stride-50, Math.floor(i/stride)-250)
  return { x, z, y: rainGrade(x,z)!==undefined ? rainGrade(x,z)+.018 : courtAt(x, z) || inPool(x, z) || channel(x,z)!==undefined || gradeAt(x,z)!==undefined || arcadeFloor(x,z)!==undefined ? outsideHeight(x,z,surface) : 0 }
}
export function straight(a, b) {
  const n = Math.max(1, Math.ceil(len(a, b) * 6))
  let last=outsideHeight(a.x,a.z,surface)
  if(a.y!==undefined && last-a.y>.43 && gradeAt(a.x,a.z)!==undefined) return false
  for (let i = 1; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n,
      z = a.z + ((b.z - a.z) * i) / n
    const h=rainGrade(x,z)
    const y = h===undefined ? outsideHeight(x,z,surface) : h+.018
    if ((h!==undefined || rainGrade(a.x,a.z)!==undefined || inGallery(x,z) || inGallery(a.x,a.z)) && Math.abs(last-y)>.46)return false
    // At the ends of the grandstand two 42 cm risers meet at a
    // diagonal corner. The player radius must clear the higher lip
    // before advancing from the lower tread, in either direction.
    if(h!==undefined && Math.abs(last-y)>.32){
      const lo=Math.min(last,y)
      if(!canStand(x,z,lo,.505)||!canStand(x-(b.x-a.x)/n,z-(b.z-a.z)/n,lo,.505))return false
    }
    if(Math.abs(last-y)>.413 && (z< -220|| (x>108 && z< -116 && x<126 && z> -150)))return false
    last=y
    if ((y < -0.44 && h===undefined && channel(x,z)===undefined && !courtAt(x, z) && !inPool(x, z)) || !canStand(x, z, y, 0.44)) return false
    if (
      n > 10 &&
      (!canStand(x + 0.05, z, y, 0.44) ||
        !canStand(x - 0.05, z, y, 0.44) ||
        !canStand(x, z + 0.05, y, 0.44) ||
        !canStand(x, z - 0.05, y, 0.44))
    )
      return false
  }
  return b.y===undefined || gradeAt(b.x,b.z)===undefined || Math.abs(last-b.y)<.43
}
export function rebuild(grid,paths) {
  refreshEdges(
  grid,
  paths,
  (x, z, y) => canStand(x,z,rainGrade(x,z)!==undefined ? rainGrade(x,z)+.018 : gradeAt(x,z)!==undefined || channel(x,z)!==undefined || inGallery(x,z) || arcadeFloor(x,z)!==undefined ? outsideHeight(x,z,surface) : y) &&
    (!aperture(x, z) || surface(x, z, 0.24) > -0.44),
  straight,
  groundPoint,
  visit=>{
    diningEdges(visit)
    for(let x=76;x<=78;x++)for(let z=-99;z<=-95;z++)visit(x,z)
    // The central plaza props and the dorm forecourt also affect the
    // approach on the far side of the cell, beyond the floor patch itself.
    for(let x=88;x<=132;x++)for(let z=-153;z<=-108;z++)visit(x,z)
    for(let x=180;x<=210;x++)for(let z=8;z<=28;z++)visit(x,z)
  },
)
}
