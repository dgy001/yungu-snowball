import { profile } from './profile.js'
import { lining } from './lining.js'
import { loadResidence } from '../residence/floors.js'

// X, Y and Z are in metres. The white lines and ramp share a grade,
// independent of the running track. The roof continues above the tunnel.
export const mouth = (x, z) => x >= 43.25 && x <= 51 && z > 35.5 && z < 72
export const overDrive = (x, z) => x > 43 && x < 58.5 && z >= -23 && z <= 35.5
export const driveFloor = (z) => -0.013 + ((z - 71.9) * 3.45) / 36.5
export function section(z) {
  if (z > 35.5) return [47.1, driveFloor(z)]
  const i = Math.max(1, profile.findIndex(r => r[0] >= z))
  const [prev, x, y] = profile[i - 1], [next, X, Y] = profile[i]
  const t = Math.max(0, Math.min(1, (z - prev) / (next - prev)))
  return [x + (X - x) * t, y + (Y - y) * t]
}
export const drive = [73,69,54,40,35,30,23,16,10,5,0,-6,-15,-23.75].map(z => {
  const [x,y] = section(z)
  return { x, y: z > 72 ? 0 : y, z }
})
export function addDrive(read, write) {
  const spans = loadResidence(lining, -8)
  // The old cache recorded the ramp cover 4.8 m to the east. Keep the
  // kerbs, crossing and the existing road beyond the gate.
  for (let j=142; j<=288; j++) {
    const z=j/4
    for (let i=173; i<=223; i++) {
      const x=i/4
      if (x > 51) {
        const prev=read(x,z)
        if (prev.some(y=>y>.25)) write(x,z,[0,0])
        continue
      }
      const edge = Math.abs(x - 47.1) > 3.46
      const road=Math.round(driveFloor(z)*8)/8
      const roof=Math.round((1.34+(z-35.4)*.058)*8)/8
      write(x,z,edge ? [road-.125, roof+.125] : [road,road,roof,roof+.125])
    }
  }
  for (let j=-89; j<=142; j++) {
    const z=j/4,[centre,height]=section(z)
    for(let i=Math.ceil((centre-3.91)*4); i<=Math.floor((centre+3.91)*4);i++){
      const x=i/4, dx=Math.abs(x-centre), key=i+200+(j+1000)*1200
      const above=read(x,z).slice()
      while (above.length && above[0]<-.15) above.splice(0,2)
      if (!above.length || above[0]>0) above.unshift(0,0)
      const floor=Math.round(height*8)/8
      const col=spans.get(key)||[]
      if(dx>=3.46) write(x,z,[floor-.25,0,...above.slice(above[0]===0&&above[1]===0?2:0)])
      else {
        const cover=[]
        for(let n=0;n<col.length;n+=2)
          if(col[n]>floor+1.4 && col[n+1]<-.13) cover.push(col[n],col[n+1])
        write(x,z,[floor,floor,...cover,...above])
      }
    }
  }
}
