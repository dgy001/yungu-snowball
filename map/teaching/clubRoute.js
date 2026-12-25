// The existing folded stair has 17+12 risers and a flat return. It used
// to be absent from the route graph even though both runs were walkable.
import {insideReadingBay} from './folioPlan.js'
import {floorGraph} from '../../src/floorGraph.js'
const foot={x:23.06,y:5.8,z:-115.76},head={x:24.54,y:10.1,z:-115.76}
export const clubTrace=[foot,{x:23.06,y:8.32,z:-110.12},{x:24.54,y:8.32,z:-110.12},head]
const clamp=(x,b)=>Math.min(b,Math.max(0,x))
const elevation=(x,z)=>5.80+.148276*(x<23.76?clamp((z+115.351)/.28+.59,17):17+clamp((-111.15-z)/.28+.62,12))
export const onClubStair=p=>p.x>22.396&&p.x<25.235&&p.z> -115.36&&p.z< -109.224&&Math.abs(p.y-elevation(p.x,p.z))<.31
export function clubRoute(stand,surface,flat,ordinary){
 let graph
 function stair(a,b){
   graph??=floorGraph((x,z,y,d)=>x>=22.394&&x<=25.234&&z>=-116.1&&z<=-109.28&&stand(x,z,y,d),
      surface,22,-116.5,16,32,(x,z)=>elevation(x,z)+.276,.587)
   return graph.path(a,b)
 }
 return (a,b)=>{
   const from=onClubStair(a),to=onClubStair(b)
   if(from&&to)return stair(a,b)
   if(from||to){
     const other=from?b:a
     for(const p of (other.y<8.3?[foot,head]:[head,foot])){
       const run=from?stair(a,p):stair(p,b)
       if(!run)continue
       const leg=from?ordinary(p,b):ordinary(a,p)
       if(leg)return from?[...run,...leg]:[...leg,...run]
     }
     return null
   }
   if(a.x>41||b.x>41||a.z< -133||b.z< -133||a.z> -97.6||b.z> -97.6)return null
   const tolerance=(insideReadingBay(a)||insideReadingBay(b)) ? .26 : .21
   if(Math.abs(Math.min(a.y,b.y)-5.8)>tolerance||Math.abs(Math.max(a.y,b.y)-10.1)>.21)return null
   const [lo,hi]=a.y<b.y?[foot,head]:[head,foot]
   const entry=flat(a,lo,lo.y),leave=entry&&flat(hi,b,hi.y),run=leave&&stair(lo,hi)
   return run?[...entry,...run,...leave]:null
 }
}
