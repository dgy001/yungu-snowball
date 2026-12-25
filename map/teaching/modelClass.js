// L1-Middle-C06 is already furnished in the structural mesh. The board
// occupies THREE mesh fragments, split between the shell and both detail
// passes. Its rail cuts through a 600 mm column. Move the full assembly
// into the clear 5.4 m wall bay without adding a second board.
import {classrooms} from '../../src/classrooms.js'
const dx=.271, dz=-.98
export function alignTeachingBoard(root){
  const edits=[]
  root.traverse(mesh=>{
    if(!mesh.isMesh || (mesh.name!=='Campus101'&&mesh.name!=='CampusDetails'))return
    const g=mesh.geometry,p=g.attributes.position,o=mesh.position
    if(!g.boundingBox)g.computeBoundingBox()
    const {min,max}=g.boundingBox
    if(min.x+o.x>50.74 || max.x+o.x<50.55 || min.z+o.z> -167.17 || max.z+o.z< -171.4 ||
       min.y+o.y>2.22 || max.y+o.y<.94)return
    const ids=new Set()
    const at=i=>g.index?g.index.getX(i):i
    let triangles=0
    const inside=i=>{
      const x=p.getX(i)+o.x,y=p.getY(i)+o.y,z=p.getZ(i)+o.z
      return x>50.55&&x<50.74&&y>.94&&y<2.22&&z> -171.4&&z< -167.17
    }
    for(let j=0;j<(g.index?.count??p.count);j+=3){
      if(!inside(at(j))||!inside(at(j+1))||!inside(at(j+2)))continue
      triangles++
      for(let k=j;k<j+3;k++)ids.add(at(k))
    }
    if(triangles)edits.push({mesh,g,p,ids,triangles})
  })
  const total=edits.reduce((n,q)=>n+q.triangles,0)
  if(total!==68)return 0
  for(const {mesh,g,p,ids} of edits){
    for(const i of ids)p.setXYZ(i,p.getX(i)+dx,p.getY(i),p.getZ(i)+dz)
    p.needsUpdate=true
    g.computeBoundingBox()
    g.computeBoundingSphere()
    const bay=mesh.userData.bay
    if(bay?.box)bay.box.copy(g.boundingBox).translate(mesh.position)
  }
  return total
}
// Only retire the old writing surface and the short marker ledge below
// it. The wall, top slab and original floor stay in the base survey.
export const previousBoard=[
  {type:'cut',min:[50.74,.92,-171.51],max:[50.76,2.33,-167.22]},
  {type:'cut',min:[50.49,.91,-171.51],max:[50.51,1.09,-167.22]}
]
export const teachingBoardParts=[
  {type:'collider',min:[50.632+dx,.982,-171.384+dz],max:[50.73+dx,2.21,-167.184+dz]},
  {type:'collider',min:[50.556+dx,.949,-171.36+dz],max:[50.67+dx,1.01,-167.195+dz]},
  {type:'collider',min:[50.602,0,-167.98],max:[51.001,3.344,-167.39]}
]
// Work on the actual desk tops. Don't instantiate any desks or seats here.
// Both height and yaw differ between the ground room and the terrace wings.
export const modelWork=[]
for(const [j,{x,y,z}]of classrooms.entries()){
  for(const side of [-1,1])for(const row of [-1,0,1]){
    const u=x+side*(row===0?2.36:2.23),v=z-4.52+1.95*row
    const n=(j*5+row*7+side+13)%9
    if(n===0)continue
    const s=n%2?1:-1
    modelWork.push([n%3===1?3:5,u,y+.771,v+s*.451,s>0?3:1,.86,.92])
    if(n===4||n===6)modelWork.push([5,u,y+.771,v-s*.451,s<0?3:1,.86,.92])
  }
}
for(const x of [45.911,46.591,48.431,49.111])for(const z of [-170.656,-167.636]){
  const s=x===45.911||x===48.431?1:-1
  modelWork.push([s===1?5:3,x-.19*s,.762,z,s>0?0:2,1,1])
}
export function modelLessons(stage){
  stage('boardNotes',1,50.897,1.595,-169.284+dz,0)
  for(const [v,x,y,z,q,sx,sz] of modelWork)stage('pairedWork',v,x,y-.732,z,q,1,sx,sz)
}
