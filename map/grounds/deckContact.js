import { sourceEdges, bridgeSection } from './promenade.js'
import { channel } from './banks.js'

// Remove only the displaced bridge spans. Keep the independent shore path,
// trees, ground sheet and the ice, which has its own height and slope.
export function releaseOldDeck(updated,survey,keyOf) {
  const [a,b]=sourceEdges
  for(let x=89;x<=144.5;x+=.25){
    const at=edge=>{
      let i=1
      while(i<edge.length-1 && edge[i][0]<x)i++
      const [s,,z]=edge[i-1], [u,,v]=edge[i]
      return z+(v-z)*(x-s)/(u-s)
    }
    const lo=at(a)-.53, hi=at(b)+.53
    for(let z=Math.ceil(lo*4)/4;z<=hi;z+=.25){
      const k=keyOf(x,z),prev=updated.get(k)??survey(x,z)
      const next=[]
      for(let i=0;i<prev.length;i+=2){
        if(prev[i+1]>.02 && prev[i+1]<2.95)continue
        next.push(prev[i],prev[i+1])
      }
      if(next.length!==prev.length)updated.set(k,next)
    }
  }
}
export function deckColumn(x,z){
  const section=bridgeSection(x,z)
  if(!section)return
  const {top,inset}=section, ice=channel(x,z)
  const column=ice===undefined?[]:[ice,ice]
  column.push(top-.27,inset<.075?top+1.491:top)
  return column
}
