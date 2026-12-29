import {standApron} from '../sports/standBase.js'
import {belowBooth} from '../teaching/lowSteps.js'
import {canStand,intersects,surface} from '../../src/motion.js'

// Older offline #at links can refer to a point inside a new furnishing.
// On a 25 cm column the slab and its upholstery may be a *single* span.
// Recover the top of a low step first, then look beside a taller obstacle.
// Aerial shots, live physics and valid bookmarks are left untouched.
export function arrival({x,y,z}){
 const valid=(u,h,v)=>canStand(u,v,h,.35)&&!intersects(u,v,h+.07,h+1.026)
 const apron=standApron(x,y,z)
 if(apron&&!valid(x,y,z)&&valid(apron.x,apron.y,apron.z))return apron
 // Historic hall links could point into the sealed pocket under the
 // control booth. Reopen on its deck, never through the office above it.
 if(belowBooth(x,z,y)){
   if(valid(x,1.268,z))return {x,y:1.268,z}
   if(valid(63.43,1.268,-110.46))return {x:63.43,y:1.268,z:-110.46}
 }
 // The -7.23 guard plane is not a floor. A historic B1 bookmark can
 // lie behind a wall or inside the pool void, with no ground at all.
 // Ordinary movement already rejects these columns in moveAxis.
 const unsupported = y < -3.4 && surface(x,z,y+.467) < -7
 if(!unsupported && !intersects(x,z,y-.047,y+1.015)&&valid(x,y,z))return {x,y,z}
 if(!unsupported&&valid(x,y,z)&&surface(x,z,y+.055)>=y-.14)return {x,y,z}
 const low=surface(x,z,y+.467)
 if(low>=-7 && low>=y-.19&&low<=y+.506&&valid(x,low,z))return {x,y:low,z}
 if(!unsupported&&valid(x,y,z)&&!intersects(x,z,y-.047,y+.075))return {x,y,z}
 let best=Infinity,spot
 const radius=unsupported?48:9
 for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
   const r=(i*i+j*j)*.0625
   if(r>best||r>radius*radius*.0625)continue
   const u=x+i*.25,v=z+j*.25,h=surface(u,v,y+.467)
   if(h< -7||h<y-.392||h>y+.506||!valid(u,h,v))continue
   const cost=r+1.5*(h-y)**2
   if(cost<best){spot={x:u,y:h,z:v};best=cost}
 }
 // Without any same-storey landing, retain the normal match spawn.
 return spot??(unsupported?null:{x,y,z})
}
