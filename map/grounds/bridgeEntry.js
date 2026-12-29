import {edges} from './promenade.js'

// The short ramp and its two guards are in site.glb rather than the span.
// Their end posts also have detail meshes in the landscape detail layers.
// Use the same frame on the skew abutment for all three and for contact.
const [left,right]=edges.map(e=>e[0])
const dx=right[0]-left[0], dz=right[2]-left[2]
const length=Math.hypot(dx,dz),depth=3.91
const ux=-dz/length,uz=dx/length
export function entryPoint(along,across){
  return [left[0]+dx*across+ux*depth*along,left[2]+dz*across+uz*depth*along]
}
export const entryOutline=[entryPoint(0,0),entryPoint(0,1),entryPoint(1,1),entryPoint(1,0)]

// The two steel runs are longer than the original narrow wooden ramp.
function project(x,z,ramp) {
  const u=x-(ramp?89.184:89.864),v=z-(ramp?-236.833:-236.279)
  const along=-(.9564*u+.292*v)/(ramp?2.11:3.2)
  const across=(.292*u-.9564*v)/(ramp?3.24:3.91)
  return entryPoint(along,across)
}
export function fitEntry(position,colours,detail=false){
  for(let i=0;i<position.length;i+=3){
    const x=position[i],z=position[i+2],y=position[i+1],r=colours[i]
    if(x<83.9||x>91.12||z< -243||z> -235||y>1.78)continue
    if(detail&&(r===66||r===94)){
      // Keep the low hedge out of the landing and the end light.
      position[i]-=1.32
    }else if(r===205||r===113||detail&&(r===244||r===39&&y<.6&&x>86.78&&
        (z> -237.22||x>88.07))){
      const [u,v]=project(x,z,r===113)
      position[i]=u;position[i+2]=v
    }else if(x>84.3&&z< -240.74&&(r===39||r===179)){
      // Terminate the last fence panel OUTSIDE the new left handrail.
      position[i]=84.3+(x-84.3)*.602
    }
  }
}
export function alignEntry(campus){
  campus.traverse(m=>{
    if(m.name!=='Campus200'||!m.isMesh)return
    const geo=m.geometry,{position,color}=geo.attributes
    if(position.count!==4857)return
    fitEntry(position.array,color.array)
    geo.computeBoundingBox()
    geo.computeBoundingSphere()
  })
}

export function entryColumn(x,z){
  const a=x-left[0], b=z-left[2]
  const along=(a*ux+b*uz)/depth, across=(a*dx+b*dz)/length**2
  if(along<-.026||along>1.035||across<-.044||across>1.044)return
  const y=-.056*Math.max(0,along)
  const frame=Math.min(across,1-across)*length<.128
  if(frame&&along<1.025)return [-.15,Math.abs(along-.477)<.039?1.5:1.29]
  return [-.15,y]
}
export function fitEntryGrid(updated,read,keyOf){
  for(let x=86.75;x<=93.75;x+=.25)for(let z=-241.5;z<=-233.25;z+=.25){
    const key=keyOf(x,z),next=entryColumn(x,z)
    if(next){updated.set(key,next);continue}
    // Remove the prior oblique rail/floor samples, including the old post
    // at x=89.55, without erasing the river wall to the left.
    if(z> -236||x>91.25)continue
    const source=updated.get(key)??read(x,z)
    if(source.length&&source.at(-1)<1.89)updated.set(key,[])
  }
}
