import { outerIce } from './watercourse.js'
import { frostLine } from './frostLine.js'
import { loadResidence } from '../residence/floors.js'

// A continuous shelf of ice under the bridge. The outer 1.25 m rises to
// meet the lawn. Do not turn a walk on the river into a trip to B1.
const heights = loadResidence(frostLine, -2)
export const channel = (x,z) => z<=-245 || x>=244 ? outerIce(x,z) : x > 67 && z < 8 && x < 249 && z > -250
  ? heights.get(Math.round(4*x)+200+(Math.round(4*z)+1000)*1200)?.[0] : undefined
export function addIce(read,write) {
  for (const [key,[h]] of heights) {
    const x=(key%1200)/4-50,z=Math.floor(key/1200)/4-250
    if (channel(x,z)===undefined) continue
    const retained=read(x,z)
    const col=[h,h]
    for (let j=0;j<retained.length;j+=2)
      if (retained[j]>h+.04) col.push(retained[j],retained[j+1])
    write(x,z,col)
  }
}
