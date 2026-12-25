import {fittedVolumes} from '../grounds/fitted.js'
import {rainPoint} from './rainFloor.js'
// Pairs of fixed lights sit either side of each opening. Their centrelines
// are 9m apart. Leave both double openings and the whole east exhibit free.
export const glassDoors=[-59.348,-50.348]
export const concourse=[
 ['wood',67.42,-62.106,0],['kit',67.41,-56.595,0],
 ['wood',67.41,-53.102,1],['kit',67.4,-47.595,2],
 ['returns',67.372,-43.882,2]
].map(([key,x,z,i])=>({key,x,z,y:.004,q:-1,i}))
// Court-local metres. The east stair landings occupy v=0.6–8.4,
// 11.6–19.9, 23.65–30.75 and 34.8–41.15. Keep the entire banks free.
const [eastX,eastZ]=rainPoint(1,0)
const angle=Math.atan2(eastZ,eastX)
export const sideline=[]
for(const [i,v] of [4.96,-5.85,36.74,46.45].entries()){
  const east=i%2, q=(east?1:-1)+angle*2/Math.PI
  const add=(key,along)=>{
    const [x,z]=rainPoint(east?146.26:109.945,along)
    sideline.push({key,x,y:-1.248,z,q,i})
  }
  add('seats',v)
  const rack=i===0||i===3
  add(rack?'kit':'score',v+(rack?2.54:2.38))
}
// Set bags at the very end of a bench, clear of the centre seat.
export const courtside=[...concourse,...sideline]
export const bagX=({key,i})=>(i%2?1:-1)*(key==='seats'?1.193:.533)
export function profile({key,i}){
  switch(key){
    case 'seats':
    case 'wood':{
      const outside=key==='seats',w=outside?3.009:2.075
      return [[0,.342,.331,w,.125,.497],[0,.45,.102,w,outside?.64:.57,.122],
        ...[-1,1].map(a=>[a*(w*.5-.296),.002,.322,.085,.354,.488]),
        [bagX({key,i}),.451,.369,.531,.314,.32]]
    }
    case 'kit':return [[0,.059,.28,1.607,.143,.485],
       ...[0,1,2].map(j=>[0,.226+.339*j,.272,1.486,.281,.277]),
       ...[-1,1].map(a=>[a*.739,.149,.27,.066,1.117,.362]),[0,1.209,.22,1.499,.192,.058]]
    case 'returns':return [[0,0,.232,2.704,2.145,.465],[0,0,.533,2.69,.502,.167]]
    case 'score':return [[0,.056,.31,1.169,.711,.561],[0,.746,.277,1.106,.561,.238],
       [0,1.304,.241,.961,.046,.118]]
    default:throw new Error('Unknown sideline item '+key)
  }
}
export const sidelineVolumes=()=>courtside.flatMap(o=>fittedVolumes(o,profile(o)))
