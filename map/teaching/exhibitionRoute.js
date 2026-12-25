import {floorGraph} from '../../src/floorGraph.js'
import {northEntry,exhibits,onExhibit,terraceY} from './exhibitionPlan.js'
// Do not use a flat 1F path from the top of the 1.50 m plinth. Route
// back to the bottom or the landing on 2F, according to the destination.
export function exhibitionRoute(stand,surface,ordinary){
  const ends=[northEntry[0],northEntry[7]].map(([x,z,y])=>({x,z,y}))
  let graph
  // The scanned 375 mm risers are higher than the 350 mm search
  // clearance of a level corridor. The collision raster includes the
  // nose of a step in the preceding cell. Use its full height here,
  // without raising the walking limit or touching any other floor.
  const bounds=exhibits.map(([k,v,x,z,y,q,w,d])=>[x,z,(q?d:w)*.5+.271,(q?w:d)*.5+.271])
  function onStair(x,z,y,d){
    if(z< -195.18&&z> -200.55&&x>62.03&&x<70.03){
      for(const [a,b,u,v]of bounds)if(Math.abs(a-x)<u&&Math.abs(b-z)<v)return false
      return stand(x,z,y,.39)
    }
    return stand(x,z,y,d)
  }
  const local=(a,b)=>{
    graph??=floorGraph(onStair,surface,57.5,-203.5,63,48,
      (x,z)=>terraceY(x,z)+.396,.628)
    return graph.path(a,b)
  }
  return (a,b)=>{
    const start=onExhibit(a),finish=onExhibit(b)
    if(!start&&!finish)return ordinary(a,b)
    if(start&&finish)return local(a,b)
    const target=start?b:a
    for(const gate of target.y>3?[ends[1],ends[0]]:ends){
      const steps=start?local(a,gate):local(gate,b)
      if(!steps)continue
      const path=start?ordinary(gate,b):ordinary(a,gate)
      if(path)return start?[...steps,...path]:[...path,...steps]
    }
    return null
  }
}
