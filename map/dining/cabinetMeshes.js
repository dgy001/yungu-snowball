import {originalX,returnX,returnScale,oldReturnZ,returnZ} from './hallPlan.js'

// Preserve the four exported cabinet shells, hinged faces and guides.
// Every triangle of a guide unit is above the tabletop. In particular,
// retain the chair legs and longitudinal members in the shared volume.
export function alignReturnUnits(root){
  root.traverse(m=>{
    if(!m.isMesh||m.position.y!==0||!(m.name==='Campus203'||m.name==='CampusDining'))return
    const g=m.geometry,pos=g.getAttribute('position')
    const guide=m.name==='CampusDining'
    const low=guide?.869:.005,high=guide?.911:1.332
    let moved=false
    for(let i=0;i<pos.count;i+=3){
      const x=pos.getX(i),z=pos.getZ(i)
      if(x<89.3||x>97.7||z< -96.735||z> -96.034)continue
      const slot=Math.round((x-originalX[0])/2.25)
      const ox=originalX[slot],oz=oldReturnZ(slot)
      let inside=true
      for(let j=i;j<i+3;j++){
        const y=pos.getY(j),dz=pos.getZ(j)-oz
        if(y<low||y>high||dz<-.304||dz>.378||Math.abs(pos.getX(j)-ox)>.778)inside=false
      }
      if(!inside)continue
      for(let j=i;j<i+3;j++){
        pos.setX(j,(pos.getX(j)-ox)*returnScale(returnX[slot])+returnX[slot])
        pos.setZ(j,pos.getZ(j)+returnZ-oz)
      }
      moved=true
    }
    if(moved){
      pos.needsUpdate=true
      g.computeBoundingBox()
      g.computeBoundingSphere()
    }
  })
}
