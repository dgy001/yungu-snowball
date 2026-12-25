import {clouds} from './surveyFittings.js'

// Only the normal classrooms have the continuous wash seen from the corridor.
// A row of gaps in the ceiling must not create invisible, discarded light boxes.
export const classroomCeilings=new Set(clouds.map(([f,i])=>1000*f+i))
export const longLights=[]
export const ceilingVolumes=[]
function volume(x,y,z,w,h,d){
  ceilingVolumes.push({type:'collider',min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]})
}
for(const [f,i,x,y,z,q,w,d,top] of clouds){
  const rows=Math.max(3,Math.round(d/2.82))
  const size=Math.max(1,Math.round(w/8.38))
  const span=w/size
  // The stepped return stays inside the wall. Leave the surrounding transoms intact.
  volume(x,y+3.24,z,w,.108,d)
  for(let j=0;j<rows;j++)for(let k=0;k<size;k++){
    const u=x+(k+.5-size/2)*span,v=z+(j+.5-rows/2)*d/rows
    const lx=span*.716
    longLights.push([f,i,u,y,v,lx])
    volume(u,y+3.075,v,lx,.095,.122)
  }
}
