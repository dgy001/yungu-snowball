// Extended check for all ordered pairs, including the two open-air crossings.
import { zones } from '../src/game.js'
import { travel } from './walk.mjs'

let count=0
for (const a of zones) for (const b of zones) if (a!==b) {
  for (const sprint of [false,true]) {
    try { travel(a,b,sprint); count++ }
    catch (err) { console.error(a.name,'→',b.name,sprint?'run':'walk'); throw err }
  }
}
console.log(count,'walking and running journeys including flights passed')
