// The first paired tables sat on the axes of the two left-hand north
// doors. Slide whole sets toward the adjacent row in quarter-metre steps.
// Includes both chairs, feet and the independent dressing pass.
const sets=[[101.53,-.5],[103.9,-1],[109.5,-.5],[111.87,-1]]
export function offsetAt(x,z){
 if(z< -96.23||z> -92.89)return 0
 return sets.find(([a])=>Math.abs(a-x)<.86)?.[1]??0
}
export function alignDiningSets(root){
 root.traverse(m=>{
   if(!m.isMesh||m.position.y!==0||!m.name.startsWith('Campus'))return
   const g=m.geometry,p=g.attributes.position
   if(!g.boundingBox)g.computeBoundingBox()
   const {min,max}=g.boundingBox
   if(g.index||min.y>1||max.y<0||min.x>113||max.x<100||min.z> -92||max.z< -97)return
   let changed=false
   for(let i=0;i<p.count;i+=3){
     if(p.getY(i)<.008||p.getY(i)>.8)continue
     const shift=offsetAt(p.getX(i),p.getZ(i))
     if(!shift)continue
     let same=true
     for(let j=i+1;j<i+3;j++)if(p.getY(j)<.008||p.getY(j)>.8||offsetAt(p.getX(j),p.getZ(j))!==shift)same=false
     if(!same)continue
     for(let j=i;j<i+3;j++)p.setX(j,p.getX(j)+shift)
     changed=true
   }
   if(changed){p.needsUpdate=true;g.computeBoundingBox();g.computeBoundingSphere()}
 })
}
// Collision is the same baked furniture as before, translated exactly.
// Run after merging teaching details and before assembling the lower floors.
export function shiftDiningColumns(updated,survey){
 const key=(x,z)=>Math.round((x+50)*4)+1200*Math.round((z+250)*4)
 for(let z=-96.25;z<=-93;z+=.25){
   for(const [cx,dx]of sets){
     const a=Math.round(cx*4)/4
     const read=x=>updated.get(key(x,z))??survey(x,z)
     const columns=[]
     for(let x=a-.75;x<=a+.75;x+=.25){
       const col=read(x)
       if(col.some(y=>y>.075&&y<1.2))columns.push([x,col])
     }
     if(!columns.length)continue
     const floor=read(a-1)
     for(const [x]of columns)updated.set(key(x,z),floor)
     for(const [x,col]of columns)updated.set(key(x+dx,z),col)
   }
 }
}
