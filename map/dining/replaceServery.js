import {BufferAttribute,BufferGeometry} from 'three'

// These are the old equipment envelopes, never the extents of a wall cut.
// Remove complete faces on *all* the exports (including the detached menu
// prints and stainless tray supports), before adding the fitted L1 asset.
// The wall at the end of the stair vestibule and the return piers are
// outside these pieces. No clipping of the floor, lintels or upper floors.
function equipment(x,y,z){
 if(y<-.004||y>3.12||z< -80.66||z> -75.83||x<75.75||x>125.56)return 0
 if(z< -78.61&&y<.98)return (x>94.59&&x<99.4)||(x>119.63&&x<124.4)?1:0
 // The left countertop lip is in a separate tile. At its survey angle
 // the outer corner falls in front of the stainless tray carts.
 if(y>.872&&y<1.035&&z> -77.88&&((x>84.69&&x<100.68)||x>106.983))return 4
 if(z< -77.19&&z> -77.95&&y<.99&&y>.003){
   if(Math.abs(x-85.825)<.57||Math.abs(x-92.455)<.57||
      Math.abs(x-107.995)<.57||Math.abs(x-117.475)<.56)return 2
 }
 if(y<1.009&&z> -76.68&&z< -76.30)return 3
 if(z> -77.207&&((x>84.86&&x<100.53)||x>107.014))return 4
 return 0
}
function sourceFace(p,i){
 const a=equipment(p[i],p[i+1],p[i+2])
 if(!a)return false
 for(let j=i+3;j<i+9;j+=3){
   const b=equipment(p[j],p[j+1],p[j+2])
   if(!b||(a===1)!==(b===1))return false
 }
 return true
}
export function installServery(campus,asset){
 const empty=[]
 campus.traverse(mesh=>{
   if(!mesh.isMesh||mesh.position.y!==0||!(/^(Campus|Glass)/.test(mesh.name)))return
   const geo=mesh.geometry
   if(geo.index)return
   if(!geo.boundingBox)geo.computeBoundingBox()
   const {min,max}=geo.boundingBox
   if(min.y>3.15||max.y<0||min.x>125.57||max.x<75.74||min.z> -75.8||max.z< -80.67)return
   const p=geo.attributes.position.array,drop=[]
   for(let i=0;i<p.length;i+=9){
     if(p[i+2]<-80.67||p[i+2]>-75.8||p[i+1]>3.13||p[i+1]<-.005)continue
     if(sourceFace(p,i))drop.push(i/3)
   }
   if(!drop.length)return
   if(drop.length*9===p.length){empty.push(mesh);return}
   // A small number of meshes are shared across storeys. Only replace this instance.
   const result=new BufferGeometry()
   for(const [name,attr] of Object.entries(geo.attributes)){
     const arr=attr.array, size=attr.itemSize
     const out=new arr.constructor(arr.length-drop.length*3*size)
     let start=0,dst=0
     for(const vertex of drop){
       const end=vertex*size
       if(end>start){out.set(arr.subarray(start,end),dst);dst+=end-start}
       start=end+3*size
     }
     out.set(arr.subarray(start),dst)
     result.setAttribute(name,new BufferAttribute(out,size,attr.normalized))
   }
   result.computeBoundingBox()
   result.computeBoundingSphere()
   mesh.geometry=result
 })
 for(const mesh of empty)mesh.removeFromParent()
 campus.add(asset)
}
