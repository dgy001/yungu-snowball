import {floorGraph} from '../../src/floorGraph.js'
import {canStand,surface} from '../../src/motion.js'
// The west landing sits half a metre above the 5F corridor. Do not snap
// its route to the lower floor. The terrace outside the dance studio has
// a 50 cm upstand between the hardwood and a 12.5 cm lower roof deck.
const west={x:9,z:-125,w:10,h:7,y:19.25}
const dance={x:46,z:-209,w:9,h:5,y:14.375}
const contains=(a,p)=>p.x>a.x+.3&&p.x<a.x+a.w-.3&&p.z>a.z+.3&&p.z<a.z+a.h-.3&&Math.abs(p.y-a.y)<.22
export function shortLanding(a,b){
  if(contains(west,a)&&contains(west,b)){
    west.graph??=floorGraph(canStand,surface,west.x,west.z,west.w*4,west.h*4,()=>19.5,.48)
    return west.graph.path(a,b)
  }
  if(!contains(dance,a)||!contains(dance,b))return null
  const n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)*12))
  let last=a.y
  for(let j=0;j<=n;j++){
    const m=j/n,x=a.x+(b.x-a.x)*m,z=a.z+(b.z-a.z)*m
    const y=surface(x,z,14.77)
    // Use the same step and landing checks as motion.moveAxis. Only the
    // visible sill itself is a walkable surface above the room level.
    if(y<14.22||y>14.78||Math.abs(y-last)>.501||!canStand(x,z,y,.505))return null
    if(y>14.5&&(x<49.6||x>50.14||z< -207.21||z> -205.8||!canStand(x,z,y,.35)))return null
    last=y
  }
  return Math.abs(last-b.y)<.22?[b]:null
}
