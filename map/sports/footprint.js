import { oldTrack } from './oldTrack.js'
import { loadResidence } from '../residence/floors.js'
import { trackColumns } from './trackColumns.js'

// Remove the footprint of the displaced pieces before adding the source
// structures. Keep neighbouring roads, teaching walls and underground spans.
export function surveyTrack(updated, survey) {
  const old=loadResidence(oldTrack), current=loadResidence(trackColumns)
  for(const key of new Set([...old.keys(),...current.keys()])) {
    const x=key%1200/4-50, z=Math.floor(key/1200)/4-250
    const orig=updated.get(key)??survey(x,z), spans=[]
    const past=old.get(key)??[]
    for(let i=0;i<orig.length;i+=2) {
      const a=orig[i],b=orig[i+1]
      let fromLegacy=false
      for(let j=0;j<past.length;j+=2) {
        if(past[j]-.19<=b && past[j+1]+.19>=a && b<=past[j+1]+.38) {
          fromLegacy=true
          break
        }
      }
      if (!fromLegacy) spans.push([a,b])
    }
    const extra=current.get(key)??[]
    for(let j=0;j<extra.length;j+=2) spans.push([extra[j],extra[j+1]])
    spans.sort((a,b)=>a[0]-b[0])
    const col=[]
    for (const [lo,hi] of spans) {
      if (col.length && lo <= col.at(-1)+.125) col[col.length-1]=Math.max(col.at(-1),hi)
      else col.push(lo,hi)
    }
    updated.set(key,col)
  }
}
