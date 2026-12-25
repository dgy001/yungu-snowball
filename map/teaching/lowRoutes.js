import {floorGraph} from '../../src/floorGraph.js'
import {standHeight,boothHeight,lowSection,lowRuns} from './lowSteps.js'
export function localStairs(stand,surface,ordinary){
  const graphs=new Map()
  function graph(key){
    if(!graphs.has(key)){
      // Isolate the booth from the ground underneath.
      const args=key==='booth'?[60,-118,24,65,(x,z)=>
        x>62.38&&(z> -106.55||z< -114.14) ? boothHeight(x)+.31:1.54,.735]:
        [40,key==='north'?-21:5,37,65,(x)=>standHeight(x)+.31,.678]
      graphs.set(key,floorGraph(stand,surface,...args))
    }
    return graphs.get(key)
  }
  function legs(p,section,enter){
    if(!section)return [{end:p,path:[],cost:0}]
    const ways=[]
    for(const run of lowRuns){
      if(run.section!==section)continue
      const end=run.points[0]
      const path=enter?graph(section).path(end,p):graph(section).path(p,end)
      if(!path)continue
      let cost=0,q=enter?end:p
      for(const v of path){cost+=Math.hypot(v.x-q.x,v.z-q.z);q=v}
      ways.push({end,path,cost})
    }
    return ways
  }
  return (a,b)=>{
    const l=lowSection(a),r=lowSection(b)
    if(!l&&!r)return null
    if(l&&l===r){
      const near=graph(l).path(a,b)
      if(near)return near
    }
    const exits=legs(a,l,false),entries=legs(b,r,true)
    const choices=exits.flatMap(u=>entries.map(v=>({u,v,cost:
      u.cost+v.cost+Math.hypot(u.end.x-v.end.x,u.end.z-v.end.z)})))
    for(const {u,v}of choices.sort((f,g)=>f.cost-g.cost)){
      const route=ordinary(u.end,v.end)
      if(route)return [...u.path,...route,...v.path]
    }
    return null
  }
}
