// The two upper stairhouses reach separate outdoor decks. The south
// tower begins on 2F. To approach it from outside, change stairs on
// 2F. Between the two decks, cross one floor below the roof instead.
import {flights,storeys} from './stairAccess.js'
const top=storeys.at(-1),below=storeys.at(-2)
const roofRuns=flights.filter(f=>f.kind==='teaching'&&f.to===top)
const upperOnly=roofRuns.map(run=>flights.find(f=>f.id===run.id)).filter(f=>f.from>0)
export function betweenTerraces(a,b,flat){
  for(const first of roofRuns){
    const entry=first.points.at(-1)
    const start=flat(a,entry,top)
    if(!start)continue
    for(const last of roofRuns){
      if(first===last)continue
      const end=flat(last.points.at(-1),b,top)
      if(!end)continue
      const cross=flat(first.points[0],last.points[0],below)
      if(cross)return [...start,...first.points.slice(0,-1).reverse(),...cross,...last.points.slice(1),...end]
    }
  }
  return null
}
export function changeAtEntry(a,b,route){
  // Neither of the subpaths can have both a ground and a roof end.
  for(const run of upperOnly){
    const stop=run.points[0]
    const start=route(a,stop)
    const end=start&&route(stop,b)
    if(end)return [...start,...end]
  }
  return null
}
