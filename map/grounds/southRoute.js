import { floorGraph } from '../../src/floorGraph.js'
import { centreline, bridgeTop } from './promenade.js'
import { channel } from './banks.js'
import { rise, stairEnds, stairRoute } from './southPlan.js'
import { stairHere,streetAt } from './southContact.js'

// Never send negative rows through the 300-column legacy flow field. Split
// at the two abutments and keep the ice, walk and elevated court independent.
const spine=centreline.map(([x,y,z])=>({x,y:y+.018,z}))
const north=spine[0], south=spine.at(-1)
const onDeck=p=>Math.abs(p.y-(bridgeTop(p.x,p.z)??-20))<.31
export const beyondSurvey=p=>p.z< -244.5 || (p.z< -238.4 && onDeck(p))
const farBank=p=>p.z< -279 || p.z< -266 && p.x>97 && channel(p.x,p.z)===undefined
const distance=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
function along(points,p,q) {
  const nearest=a=>points.reduce((i,v,k)=>distance(v,a)<distance(points[i],a)?k:i,0)
  let i=nearest(p),j=nearest(q)
  const path=i<=j?points.slice(i,j+1):points.slice(j,i+1).reverse()
  if(distance(path[0],p)<.025)path.shift()
  if(path.length&&distance(path.at(-1),q)<.025)path.pop()
  return [...path,q]
}
function join(...parts){return parts.every(Boolean)?parts.flat():null}

export function southRoutes(stand,surface,oldPath) {
  // Leave space to turn around the curved glass at the stair head, even
  // at sprint speed. A 25 cm grid can otherwise skip the tip of a rail.
  const upperClear=(x,z,y,h)=>stand(x,z,y,h)&&stand(x-.12,z-.12,y,h)
    &&stand(x+.12,z-.12,y,h)&&stand(x-.12,z+.12,y,h)&&stand(x+.12,z+.12,y,h)
  const high=floorGraph(upperClear,surface,19,-467,420,358,()=>rise+.22,.47)
  const low=outdoorPaths(stand,surface)
  function court(a,b){
    const from=stairHere(a), to=stairHere(b)
    const top=p=>p.y>3.7&&p.y<4.77
    const first=stairEnds[0],last=stairEnds[1]
    if(from&&to)return along(stairRoute,a,b)
    if(from){
      const end=top(b)?last:first
      return join(along(stairRoute,a,end),top(b)?high.path(end,b):low(end,b))
    }
    if(to){
      const end=top(a)?last:first
      return join(top(a)?high.path(a,end):low(a,end),along(stairRoute,end,b))
    }
    if(top(a)&&top(b))return high.path(a,b)
    if(top(a))return join(high.path(a,last),along(stairRoute,last,first),low(first,b))
    if(top(b))return join(low(a,first),along(stairRoute,first,last),high.path(last,b))
    return low(a,b)
  }
  const near=(a,b)=>a.z< -244.5||b.z< -244.5 ? low(a,b) : oldPath(a,b)
  return (a,b)=>{
    const da=onDeck(a), db=onDeck(b), fa=farBank(a), fb=farBank(b)
    if(da&&db)return along(spine,a,b)
    if(da)return fb ? join(along(spine,a,south),court(south,b)) : join(along(spine,a,north),near(north,b))
    if(db)return fa ? join(court(a,south),along(spine,south,b)) : join(near(a,north),along(spine,north,b))
    // A line between two points on the ice stays below the structure.
    if(a.y<-.38&&b.y<-.38&&channel(a.x,a.z)!==undefined&&channel(b.x,b.z)!==undefined)return low(a,b)
    if(fa&&fb)return court(a,b)
    if(fa)return join(court(a,south),along(spine,south,north),near(north,b))
    if(fb)return join(near(a,north),along(spine,north,south),court(south,b))
    if(a.z> -233)return join(oldPath(a,north),low(north,b))
    if(b.z> -233)return join(low(a,north),oldPath(north,b))
    return low(a,b)
  }
}

// Lazy metre graph with continuous edge tests. Unlike a large expansion
// of the baked floor cache this costs nothing during a match on the old site.
function outdoorPaths(stand,surface){
  const stride=300, cache=new Map()
  function here(x,z){
    const ice=channel(x,z)
    return surface(x,z,ice===undefined||streetAt(x,z) ? .24 : ice+.24)
  }
  function open(x,z,y){
    return stand(x,z,y,.345) && Math.abs(here(x,z)-y)<.23
  }
  function line(a,b){
    const n=Math.max(1,Math.ceil(distance(a,b)*7))
    let last=a.y
    for(let i=1;i<=n;i++){
      const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
      const y=here(x,z)
      if(Math.abs(last-y)>.295||!stand(x,z,y,.345))return false
      last=y
    }
    return Math.abs(last-b.y)<.26
  }
  function node(k){
    if(cache.has(k))return cache.get(k)
    const x=k%stride-50,z=Math.floor(k/stride)-500
    const y=here(x,z)
    const p=z> -232 || !open(x,z,y)?null:{x,z,y}
    cache.set(k,p)
    return p
  }
  function nearest(p){
    const pos=Math.round(p.x)+50+stride*(Math.round(p.z)+500)
    let best,dist=2.3
    for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
      const k=pos+x+stride*z,q=node(k)
      if(q&&distance(p,q)<dist&&line(p,q)){best=k;dist=distance(p,q)}
    }
    return best
  }
  const memo=new Map()
  function edge(k,j){
    const tag=Math.min(k,j)*4+[1,stride-1,stride,stride+1].indexOf(Math.abs(k-j))
    if(!memo.has(tag))memo.set(tag,line(node(k),node(j)))
    return memo.get(tag)
  }
  return (a,b)=>{
    if(line(a,b))return [b]
    const start=nearest(a),end=nearest(b)
    if(start===undefined||end===undefined)return null
    const prev=new Map([[start,start]]),cost=new Map([[start,0]])
    const queue=[],seen=new Set()
    function push(k,score){
      let i=queue.length
      while(i>0){
        const j=(i-1)>>1
        if(queue[j][1]<=score)break
        queue[i]=queue[j]
        i=j
      }
      queue[i]=[k,score]
    }
    function pop(){
      const [k]=queue[0],item=queue.pop()
      if(!queue.length)return k
      let i=0
      while(i*2+1<queue.length){
        let j=i*2+1
        if(j+1<queue.length&&queue[j+1][1]<queue[j][1])j++
        if(item[1]<queue[j][1])break
        queue[i]=queue[j]
        i=j
      }
      queue[i]=item
      return k
    }
    push(start,0)
    while(queue.length) {
      const k=pop()
      if(k===end)break
      if(seen.has(k))continue
      seen.add(k)
      for(const d of [1,-1,stride,-stride,stride+1,stride-1,1-stride,-stride-1]){
        const j=k+d
        if(seen.has(j))continue
        const score=cost.get(k)+(Math.abs(d)===1||Math.abs(d)===stride?1:Math.SQRT2)
        if(score>=(cost.get(j)??Infinity)||!node(j)||!edge(k,j))continue
        cost.set(j,score);prev.set(j,k)
        push(j,score+distance(node(j),node(end))*1.07)
      }
    }
    if(!prev.has(end))return null
    const raw=[b]
    for(let k=end;k!==start;k=prev.get(k))raw.push(node(k))
    raw.push(node(start))
    const result=[]
    let p=a
    for(let i=raw.length-1;i>=0;){
      let j=i
      for(let t=1;t<=64 && t<=i;t*=2){
        if(!line(p,raw[i-t]))break
        j=i-t
      }
      while(j>0&&i-j<78&&line(p,raw[j-1]))j--
      if(!line(p,raw[j]))return null
      result.push(raw[j]);p=raw[j];i=j-1
    }
    return result
  }
}
