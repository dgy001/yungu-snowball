// These are open shelves along measured opaque wall faces. The use of a
// particular room for art is an estimate. Keep every borrowed strip together
// with its room key, not as anonymous blocks on the map.
import {local,stories} from './washPlan.js'
import {volume} from './storage.js'

export const displayRuns=[
  [4,43,153.657,-25.353,3,5],
  [1,87,75.483,-68.997,2,7],[1,87,75.482,-56.653,2,3],
  // floor, survey bay, X/Z at back panel, into-room rotation, .79 m bays
  [0,2,17.789,-224.25,0,7], [0,5,42.992,-224.14,0,7],
  [0,16,42.705,-209.63,0,3], [0,16,42.704,-205.72,0,4],
  [0,35,66.37,-173.717,1,11], [1,50,9.403,-148.232,1,5],
  [1,106,125.87,-18.06,2,4], [1,106,125.86,-11.86,2,3],
  [2,11,34.318,-212.19,0,8], [2,47,9.12,-136.103,3,7],
  [2,114,155.447,-28.351,1,2], [2,119,112.442,-17.65,0,9],
  [3,12,9.19,-135.826,1,8], [3,28,42.512,-106.84,0,4],
  [3,52,130.18,-59.685,1,8],
  [3,152,65.36,-194.313,1,7],[3,156,13.225,-158.048,0,4],
  [4,38,84.395,-34.32,0,3],[4,38,84.374,-30.60,0,3],
]
// The long wing, high studios and corner rooms do not share a ceiling
// height. Exclude voids and the two irregular rooms alongside the bridges.
export const ceilings=[
  [1,87,67.83,-72.281,75.5,-46.748,4.1],
  [0,2,17.79,-228.42,25.92,-220.03,5.4],
  [0,5,43.01,-228.42,51.10,-219.98,5.4],
  [0,16,42.72,-211.63,53.01,-203.01,5.6],
  [0,35,58.87,-173.70,72.01,-165.63,5.6],
  [1,50,4.63,-148.17,13.68,-140.07,4.1],
  [1,106,117.79,-20.16,125.32,-7.94,4.1],
  [2,11,34.37,-216.19,42.39,-207.9,3.88],
  [2,47,4.64,-148.68,13.65,-136.18,4.1],
  [2,114,141.74,-28.25,156.49,-18.9,4.1],
  [2,119,112.51,-22.72,125.79,-11.53,4.1],
  [3,12,4.65,-135.75,13.9,-123.38,3.88],
  [3,52,125.68,-59.59,134.63,-41.68,4.1],
  [3,152,59.34,-194.25,69.33,-186.48,6.0],
  [3,156,13.26,-162.4,25.48,-153.72,5.1],
  [4,38,84.45,-37.39,100.83,-28.43,4.15],
]
export const gridRooms=new Set(ceilings.map(([f,i])=>f*1000+i))
export const kilnRooms=new Set([2,5,35,1050,2011,3012,3152,3156,4038])
export const printers=[
  [1,87,75.548,-50.887,2,6],
  // Existing continuous counter runs behind the workbenches
  [3,154,64.37,-173.538,1,5],[3,158,42.64,-158.082,0,4],
  [4,150,76.52,-113.872,1,7],
]
const shelvesByRoom=new Map()
for(const r of [...displayRuns,...printers]){
  const [f,i]=r,k=f*1000+i
  if(!shelvesByRoom.has(k))shelvesByRoom.set(k,[])
  shelvesByRoom.get(k).push(r)
}
export function studioContents(f,i,items){
  const strips=shelvesByRoom.get(f*1000+i)
  if(!strips)return items
  return items.filter(([k,x,z])=>{
    if(!['shelf','locker','plant','pin','shade','lowCase'].includes(k))return true
    return !strips.some(([,,u,v,q,n])=>{
      const [a,b]=local(0,0,-q,x-u,z-v)
      return Math.abs(a-.28)<.963 && Math.abs(b)<.395*n+(k==='plant'?.32:1.08)
    })
  })
}
export function stageStudios(place){
  for(const [f,i,x,z,q,n] of displayRuns){
    const y=stories[f]
    place('craftBack',0,x,y,z,q,1,1,n*.79)
    for(let j=0;j<n;j++){
      const [a,b]=local(x,z,q,0,(j+.5-n/2)*.79)
      place('craftBay',(j*3+i+f+Math.floor(j/4))%5,a,y,b,q)
    }
  }
  for(const [f,i,x,z,q,n] of printers){
    const y=stories[f]
    place('printBack',0,x,y,z,q,1,1,n*.79)
    for(let j=0;j<n;j++){
      const [a,b]=local(x,z,q,0,(j+.5-n/2)*.79)
      place('printRig',(j+i)%3,a,y,b,q)
    }
  }
  for(const [f,i,x,z,u,v,h] of ceilings){
    const y=stories[f],w=u-x,d=v-z,a=(x+u)/2,b=(z+v)/2
    place('studioGrid',0,a,y+3.425,b,0,1,w,d)
    for(const side of [-1,1]){
      place('track',0,a,y+3.425,b+side*d*.368,0,1,w*.805,1)
      for(const j of [-1,1])place('wire',0,a+j*w*.404,y+3.53,b+side*d*.368,0,h-3.516)
    }
  }
}
export function studioSolids(){
  const out=[]
  for(const [f,i,x,z,q,n] of displayRuns)volume(out,x,stories[f],z,q,.237,0,.474,n*.79,0,2.69)
  for(const [f,i,x,z,q,n] of printers){
    volume(out,x,stories[f],z,q,.324,0,.648,n*.79,0,.871)
    for(let j=0;j<n;j++)volume(out,x,stories[f],z,q,.34,(j+.5-n*.5)*.79,.443,.561,.871,1.484)
  }
  for(const [f,i,x,z,u,v] of ceilings)volume(out,(x+u)/2,stories[f],(z+v)/2,0,0,0,u-x,v-z,3.412,3.568)
  return out
}
