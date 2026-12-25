import {leaves,niches} from './leafPlan.js'
import {stories} from './washPlan.js'

// These are existing 91–93 cm clear openings without a leaf in the mesh.
// A door parked at 90° rests on the pier side. Keep the full clear opening.
export function entranceUnits(place) {
  for(const [f,i,x,z,s,pivot,w,h] of leaves){
    place('oakLeaf',s===1?1:0,pivot,stories[f],z,0,h-.035,1,w-.01)
  }
  for(const [f,i,,x,z,w] of niches)place('pierCase',f===3&&i===40?0:(i+f)%3,x,stories[f],z,0,1,w,1)
}

export function entranceSolids() {
  const result=[]
  function box(x,y,z,w,h,d) {
    result.push({type:'collider',min:[x-w/2,y,z],max:[x+w/2,y+h,z+d]})
  }
  entranceUnits((type,v,x,y,z,q,h,w,d)=>{
    if(type==='oakLeaf')box(x,y,z,.046,h+.015,d)
    else{
      box(x,y,z,w,.766,.361)
      box(x,y+.766,z,w,1.374,.041)
    }
  })
  return result
}

// Additional clearance on the classroom side. Reuse cupboards on solid
// wall segments, place low units below the sill and put planters up on storage.
// Keys include the original world placement so other rooms cannot be moved.
export const rehang=[
  [0,3,"plant",33.27,-221.09,"pot",26.424,-222.574,0,1],
  [4,49,"shelf",76.7,-20.47,"shelf",76.28,-14.961,0,.95],
  [0,0,"plant",1.98,-221.09,"pot",1.261,-222.503,0,1],
  [0,0,"plant",8.27,-221.09,"pot",1.261,-225.535,0,1],
  [0,28,"plant",8.02,-166.59,"pot",1.069,-168.026,0,1],
  [0,29,"locker",9.95,-166.78,"locker",9.443,-172.209,0,1.0],
  [1,77,"locker",85.2,-85.03,"locker",84.683,-90.485,0,1.0],
  [1,77,"plant",91.77,-84.84,"pot",84.709,-86.305,0,1],
  [1,78,"plant",100.02,-84.84,"pot",93.109,-86.291,0,1],
  [1,79,"plant",108.52,-84.84,"pot",101.509,-86.268,0,1],
  [1,79,"shelf",101.95,-85.03,"shelf",101.483,-90.453,0,1.0],
  [1,80,"locker",118.7,-85.03,"locker",118.283,-90.42,0,1.0],
  [1,80,"plant",125.27,-84.84,"pot",118.309,-86.245,0,1],
  [1,81,"plant",110.73,-84.84,"pot",109.909,-86.47,0,1],
  [1,81,"plant",116.77,-84.84,"pot",109.909,-89.074,0,1],
  [1,82,"plant",133.77,-84.59,"pot",126.709,-86.223,0,1],
  [2,9,"locker",18.2,-209.28,"locker",17.724,-214.701,0,1.0],
  [2,9,"plant",24.77,-209.09,"pot",17.75,-210.563,0,1],
  [2,10,"plant",33.02,-208.84,"pot",26.151,-210.526,0,1],
  [2,10,"shelf",26.7,-209.155,"shelf",26.125,-214.686,0,1.0],
  [2,13,"plant",43.73,-208.84,"pot",42.951,-210.492,0,1],
  [2,13,"plant",50.02,-208.84,"pot",42.951,-213.524,0,1],
  [2,14,"plant",51.98,-208.84,"pot",51.351,-210.477,0,1],
  [2,14,"plant",58.27,-208.84,"pot",51.351,-213.509,0,1],
  [2,84,"locker",99.38,-78.95,"lowCase",96.87,-78.562,3,0.88],
  [2,85,"shelf",124.63,-78.95,"shelf",118.273,-84.751,0,1.0],
  [2,86,"plant",91.77,-79.34,"pot",84.694,-79.987,0,1],
  [2,87,"plant",108.52,-79.34,"pot",101.494,-79.564,0,1],
  [2,88,"plant",116.77,-79.34,"pot",109.894,-79.542,0,1],
  [2,89,"plant",133.77,-79.34,"pot",126.694,-79.517,0,1],
  [2,105,"locker",85.87,-29.2,"locker",92.299,-31.239,2,1.0],
  [2,105,"shelf",91.8,-30.12,"lowCase",88.43,-28.945,3,0.88],
  [2,107,"plant",83.27,-29.59,"pot",76.204,-33.196,0,1],
  [2,107,"shelf",76.7,-30.12,"shelf",76.169,-31.259,0,1.0],
  [2,108,"locker",99.38,-29.2,"lowCase",96.86,-28.912,3,0.88],
  [2,108,"shelf",93.45,-30.12,"shelf",92.969,-31.226,0,1.0],
  [2,109,"locker",101.95,-30.12,"locker",101.369,-31.22,0,1.0],
  [2,109,"shelf",107.63,-29.2,"lowCase",105.26,-28.889,3,0.88],
  [3,38,"plant",91.77,-79.34,"pot",84.694,-80.003,0,1],
  [3,40,"plant",108.52,-79.34,"pot",101.494,-79.574,0,1],
  [3,41,"plant",116.77,-79.34,"pot",109.894,-79.558,0,1],
  [3,43,"plant",133.77,-79.34,"pot",126.694,-79.525,0,1],
  [3,55,"locker",76.7,-30.12,"locker",76.169,-31.259,0,1.0],
  [3,55,"plant",83.27,-29.59,"pot",76.204,-33.196,0,1],
  [3,56,"plant",91.52,-29.59,"pot",84.603,-33.174,0,1],
  [3,56,"shelf",84.95,-30.12,"shelf",84.569,-31.256,0,1.0],
  [3,57,"locker",93.45,-30.12,"lowCase",96.86,-28.887,3,0.88],
  [3,57,"plant",100.02,-29.59,"pot",93.003,-33.174,0,1],
  [3,58,"plant",102.23,-29.59,"pot",101.403,-33.152,0,1],
  [3,58,"plant",108.27,-29.59,"pot",101.403,-36.184,0,1],
  [4,15,"plant",85.48,-79.34,"pot",84.694,-79.574,0,1],
  [4,15,"plant",91.77,-79.34,"pot",84.694,-82.606,0,1],
  [4,16,"plant",100.02,-79.34,"pot",93.094,-79.558,0,1],
  [4,17,"plant",108.52,-79.34,"pot",101.494,-79.541,0,1],
  [4,18,"plant",116.77,-79.34,"pot",109.894,-79.525,0,1],
  [4,19,"plant",125.27,-79.34,"pot",118.294,-79.509,0,1],
  [4,20,"plant",133.77,-79.34,"pot",126.694,-79.492,0,1],
]
const keyed=new Map(rehang.map(([f,i,k,x,z,...placement])=>[[f,i,k,x,z].join('/'),placement]))
export function clearClassDoor(f,i,items){
  return items.map(t=>keyed.get([f,i,t[0],t[1],t[2]].join('/'))??t)
}
