import {floorGraph} from '../../src/floorGraph.js'
import {readingHeight,readingEdge,readingEnds,onReadingStair} from './readingStair.js'

// The middle landing shares a height with the 3F stacks, behind glass.
// It can be reached on foot only via one of the two ends. Connect at the
// correct elevation instead of snapping sideways to the other corridor.
export function readingRoute(stand,surface,flat,ordinary){
  let graph
  const [foot,head]=readingEnds
  const onStrip=(x,z,y,d)=>z<readingEdge(x)-.276&&z> -123.036&&stand(x,z,y,d)
  function stair(a,b){
    graph??=floorGraph(onStrip,surface,19,-124,141,31,x=>readingHeight(x)+.28,.617)
    return graph.path(a,b)
  }
  return (a,b)=>{
    const from=onReadingStair(a),to=onReadingStair(b)
    if(from&&to)return stair(a,b)
    if(!from&&!to){
      // Prefer this stair only for the adjacent library bays. The other
      // wings retain their existing measured stair flights.
      if(a.z> -97.4||b.z> -97.4||a.z< -124||b.z< -124)return null
      const rise=a.y<b.y,low=rise?a:b,high=rise?b:a
      if(Math.abs(low.y-5.8)>.25||Math.abs(high.y-14.4)>.25||
        low.x<28||low.x>67.6||high.x<4.3||high.x>42.7)return null
      const l=rise?foot:head,r=rise?head:foot
      const start=flat(a,l,l.y),end=start&&flat(r,b,r.y)
      const steps=end&&stair(l,r)
      return steps?[...start,...steps,...end]:null
    }
    const other=from?b:a
    const score=p=>Math.abs(p.y-other.y)*4+Math.hypot(p.x-other.x,p.z-other.z)
    for(const entry of score(foot)<score(head)?[foot,head]:[head,foot]){
      const inner=from?stair(a,entry):stair(entry,b)
      if(!inner)continue
      const outer=from?ordinary(entry,b):ordinary(a,entry)
      if(outer)return from?[...inner,...outer]:[...outer,...inner]
    }
    return null
  }
}
