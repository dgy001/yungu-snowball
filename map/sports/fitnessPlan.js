// Second level above the long side of the basketball court, between three
// 8.4 m structural bays. Both window bays get cable machines. Positions
// are an estimate from the film. The middle bay has no interior glazing.
// [type, variation, x, z, width along x, depth along z]
export const fitnessFloor=5.8
export const equipment=[
 ['cable',0,95.118,-74.362,1.532,2.359],
 ['press',0,96.947,-74.318,1.729,.73],
 ['weights',0,99.624,-73.42,1.914,.643],
 ['exerciseRack',0,102.957,-77.292,1.912,.724],
 ['weights',0,107.505,-77.293,1.914,.643],
 ['press',1,105.667,-76.514,1.729,.73],
 ['cable',1,111.825,-74.334,1.532,2.359],
 ['press',0,113.653,-74.295,1.729,.73],
 ['exerciseRack',1,116.204,-73.426,1.912,.724],
]
export const exerciseBays=[96.924,105.324,113.724]
export function stageFitness(place,shadow){
 for(const [type,v,x,z,w,d] of equipment){
   if(shadow)shadow(x,fitnessFloor,z,0,w,d)
   else place(type,v,x,fitnessFloor,z,0)
 }
 if(shadow)return
 for(const x of exerciseBays){
   place('gymCoffering',0,x,fitnessFloor,-75.636,0)
   place('railMesh',0,x,fitnessFloor,-72.894+(x-101.1)*.001945,0)
 }
}
export function fitnessVolumes(){
 const solids=[]
 const box=(x,z,w,d,b,t)=>solids.push({type:'collider',min:[x-w/2,fitnessFloor+b,z-d/2],max:[x+w/2,fitnessFloor+t,z+d/2]})
 for(const [type,v,x,z,w,d]of equipment){
   if(type==='cable'){
     for(const s of [-1,1]){
       box(x-.254,z+s*.817,.572,.58,0,2.183)
       box(x+.342,z+s*.988,.105,.133,0,2.177)
       box(x+.107,z+s*.99,1.24,.124,.012,.157)
       box(x+.089,z+s*.99,1.104,.141,1.98,2.211)
       box(x+.465,z+s*.996,.337,.265,1.058,1.286)
     }
     box(x-.115,z,.854,2.225,2.026,2.238)
     box(x-.443,z,.111,2.163,.061,.167)
   }else if(type==='press'){
     box(x,z,w-.19,.372,.393,.522)
     for(const s of [-1,1])box(x+.548*s,z,.087,.489,.0,.409)
     box(x,z,1.356,.104,.114,.231)
   }else if(type==='exerciseRack'){
     box(x,z,w,d,.083,1.251)
   }else if(type==='weights'){
     box(x,z,w,d,.152,.972)
   }
 }
 for(const x of exerciseBays){
   box(x,-75.636,8.4,.773,3.527,4.095)
   box(x,-75.636,1.274,1.216,3.221,3.539)
   box(x,-72.894+(x-101.1)*.001945,7.59,.044,.059,.899)
 }
 return solids
}

