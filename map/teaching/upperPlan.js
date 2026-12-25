import {pairRooms,pairedWork} from './publishedPairs.js'
// Survey groups on the D wing. The first digit on a room sign in a short
// film is not enough to extrapolate real classroom numbers for a whole floor.
export const upperWing=(f,i)=>f===1&&i>=77&&i<=82 ||
  f===2&&(i>=84&&i<=89||i>=105&&i<=109)||
  f===3&&(i>=38&&i<=43||i>=55&&i<=58)||
  f===4&&(i>=15&&i<=20||i===49||i===50)
export const officeRails=[
  // Flush to the opaque north walls over the settees, and above low cabinets.
  [19.04,-104.155,1,3.122,1.69],[23.58,-104.146,1,3.122,1.69],
  [34.038,-107.923,2,2.044,1.622],[34.032,-102.065,2,3.112,1.685],
  [25.924,-104.681,0,1.619,1.623],
]
// The filmed senior rooms mix active laptops, paper work and cleared
// surfaces. Derive this once from the desk location, not from frame order.
export function seniorDesk(f,i,x,z){
  if(!upperWing(f,i)||f===1&&i===82)return -1
  const key=f*1000+i
  if(pairRooms.has(key))return pairedWork(key,x,z)
  const a=Math.abs(Math.round(x*19)+Math.round(z*31)+11*i+7*f)%12
  return (a+f+i)%6
}
export function deskSupplies(v,box){
  if(v===0||v===2)box(.329,-.313,.058,.334,.743,.961)
  if(v===1||v===4)box(.348,.486,.079,.082,.731,.971)
  if(v===3)box(.192,-.321,.122,.271,.73,.805)
}
