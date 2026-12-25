// ygmodel L1-North C02…06, L1-Middle C03…05, also seen on the reverse
// corridor records. Measured centres of the moving slab (not the jamb).
export const roundWindows=[
  [16.402,-219.929,1],[18.402,-219.925,-1],[26.802,-219.909,-1],
  [35.202,-219.893,-1],[43.602,-219.876,-1],
  [18.296,-165.325,-1],[33.096,-165.297,1],[35.096,-165.293,-1]
]
const half=.458
// Rotate the actual faces and porthole glass together. Do not carve the
// wall, fixed transom, hinges, or any mesh on the floors above it.
export function swingSchoolDoors(root){
 const parts=roundWindows.map(()=>[[],[],[]])
 root.traverse(m=>{
  if(!m.isMesh||m.position.y!==0||!/^(Campus10[01]|Glass1010[01]|CampusDetails|GlassResidence|CampusArt)$/.test(m.name))return
  const g=m.geometry,p=g.attributes.position
  if(g.index)return
  if(!g.boundingBox)g.computeBoundingBox()
  const {min,max}=g.boundingBox
  if(min.x>44.3||max.x<15.8||min.z> -165.15||max.z< -220.05||min.y>2.36||max.y<.005)return
  if(m.name==='CampusArt'){
   // Slide the projecting print to the fixed panel beside Middle C05.
   for(let j=0;j<p.count;j+=3){
    const same=k=>Math.abs(p.getX(k)-35.6054)<.211&&Math.abs(p.getZ(k)+165.17)<.002
    if(!same(j)||!same(j+1)||!same(j+2))continue
    for(let k=j;k<j+3;k++)p.setX(k,p.getX(k)+.218)
    p.needsUpdate=true
   }
   return
  }
  // The fine brass rings, handle and glass edge live in two separate
  // detail layers. Keep them on the same transform as the original slab.
  const type=m.userData.bay?2:+m.name.startsWith('Glass')
  const inside=(j,x,z)=>Math.abs(p.getX(j)-x)<.464&&Math.abs(p.getZ(j)-z)<(type===2?.11:.024)&&p.getY(j)>.004&&p.getY(j)<2.164
  for(let j=0;j<p.count;j+=3){
   if(p.getY(j)>2.164||p.getY(j)<.004)continue
   const v=p.getZ(j)
   if(Math.abs(v+219.9)>.14&&Math.abs(v+165.31)>.14)continue
   for(let i=0;i<parts.length;i++){
    const [x,z]=roundWindows[i]
    if(inside(j,x,z)&&inside(j+1,x,z)&&inside(j+2,x,z))parts[i][type].push([g,j,m])
   }
  }
 })
 const changed=new Set()
 for(const [i,[wood,glass,trim]]of parts.entries()){
  if(wood.length!==240||glass.length!==12||trim.length!==1838+[106,106,106,508,279,106,106,714][i])throw Error('Unexpected school leaf '+i+' '+[wood.length,glass.length,trim.length])
  const [x,z,s]=roundWindows[i],pivot=x+s*half
  for(const [g,j,m]of [...wood,...glass,...trim]){
   const {position:p,normal:n}=g.attributes
   for(let k=j;k<j+3;k++){
    const dx=p.getX(k)-pivot,dz=p.getZ(k)-z
    p.setXYZ(k,pivot+s*dz,p.getY(k),z+.128-s*dx)
    if(n)n.setXYZ(k,s*n.getZ(k),n.getY(k),-s*n.getX(k))
   }
   changed.add(m)
  }
 }
 for(const m of changed){
  const g=m.geometry
  g.attributes.position.needsUpdate=true
  if(g.attributes.normal)g.attributes.normal.needsUpdate=true
  g.computeBoundingBox();g.computeBoundingSphere()
  if(m.userData.bay)m.userData.bay.box.copy(g.boundingBox)
 }
}
// Only the former leaf volume is cleared. Put solid wood on the parked
// side and preserve lintels, both jambs and the full thickness of the slab.
export const swungColumns=roundWindows.flatMap(([x,z,s])=>{
 const pivot=x+s*half
 return [
  {type:'cut',min:[x-.434,0,z-.255],max:[x+.434,2.16,z+.255]},
  {type:'collider',min:[pivot-.022,.012,z+.128],max:[pivot+.022,2.158,z+1.044]}
 ]
})
