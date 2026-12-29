import { floorGraph } from '../../src/floorGraph.js'
import { canStand, surface } from '../../src/motion.js'
import { oval, local, rise, bays } from './southPlan.js'
import { plantBanks } from './roofPlantPlan.js'

// Only player guidance uses these transitions. Bots and normal walking
// routes must never take an aerial shortcut through a slab or balcony.
const at=(x,z,limit=Infinity)=>({x,z,y:surface(x,z,limit)})
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const southSky={x:71,z:-422,y:4.218}
const courts=[[23,-188],[45,-135],[111,-133],[154,-44],[194,18],[20,0],[64,35]]
export const airLeg=(from,to,y)=>[
  {...from,y,air:'rise'}, {...to,y,air:'cross'}, {...to,air:'land'},
]
function land(start,end,height,b,route){
  if(!canStand(end.x,end.z,end.y,.24))return null
  const tail=route(end,b)
  return tail?[...airLeg(start,end,height),...tail]:null
}

const floors=new Map()
function balconyExit(a,b,route) {
  const [u,v]=local(a.x,a.z)
  const level=Math.round(a.y/rise)
  if((level!==1&&level!==2)||Math.abs(level*rise+.018-a.y)>.13)return null
  const inner=Math.hypot(u/48,v/40)<.8
  const angle=Math.atan2(v/40,u/48)*bays/(2*Math.PI)
  const id=Math.floor(angle),y=level*rise+.018
  if(!floors.has(level)){
    const free=(x,z,h,r)=>canStand(x,z,h,r)&&canStand(x+.11,z+.11,h,r)&&canStand(x-.11,z-.11,h,r)
    floors.set(level,floorGraph(free,surface,19,-467,420,361,()=>y+.18,.38))
  }
  // First walk to the clear middle of a bay, then rise just above the
  // guardrail, keeping the player's head below the next floor.
  for(const step of [0,1,-1,2,-2,3,-3]){
    const i=id+step+.5
    const perch=at(...oval(i,inner?18.53:1.42),y+.2)
    if(Math.abs(perch.y-y)>.06)continue
    const approach=floors.get(level).path(a,perch)
    if(!approach)continue
    const height=level===2?10.5:6.3
    const end=inner?southSky:at(...oval(i,-5.5))
    if(!inner&&Math.abs(end.y)>.27)continue
    const flight=land(perch,end,height,b,route)
    if(flight)return [...approach,...flight]
  }
  return null
}

// A free-flight landing on a non-start roof or a plant unit can be
// outside all walk graphs. Use an open court only if no walk exists.
export function leaveRoof(a,b,route){
  if(a.y<3.8)return null
  if(a.z< -370&&a.y<11.9)return balconyExit(a,b,route)
  if(Math.abs(surface(a.x,a.z)-a.y)>.14)return null
  if(a.z< -370)return land(a,southSky,17,b,route)
  for(const bank of plantBanks){
    if(Math.abs(a.z-bank.z)>.92||Math.abs(a.x-bank.x)>bank.w*.5+.16||a.y<bank.y+1.5)continue
    for(const k of [1,-1]){
      const next=at(a.x,bank.z+k*1.6)
      if(Math.abs(next.y-bank.y)>.08)continue
      const air=land(a,next,Math.ceil(a.y+1.5),b,route)
      if(air)return air
    }
  }
  const options=courts.map(([x,z])=>at(x,z)).filter(p=>Math.abs(p.y)<.35)
  options.sort((p,q)=>distance(a,p)-distance(a,q))
  for(const p of options){
    const air=land(a,p,32,b,route)
    if(air)return air
  }
  return null
}
