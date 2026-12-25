import {edits,pointOf} from '../../src/patch.js'
// Test the edges of published chairs, desks and two shallow cabinets in
// metres. Rounding their footprints out by an entire cell fills the lane
// between the chair back and table in the next group.
export function fitComponents(parts,lookup,changed,read,patched){
 const cells=new Map()
 for(const {min:[x,y,z],max:[u,v,w]} of parts){
  for(let i=Math.round(4*x);i<=Math.round(4*u);i++)
   for(let j=Math.round(4*z);j<=Math.round(4*w);j++){
    const key=i+200+(j+1000)*1200
    if(patched(key,y,v))continue
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push([x,z,u,w,{type:'collider',min:[i/4,y,j/4],max:[i/4,v,j/4]}])
   }
 }
 for(const [key,list]of cells){
   const [a,b]=pointOf(key),base=read(a,b),prev=lookup.get(key)
   const cache=new Map([[0,base]])
   const exact=(x,z)=>{
     let mask=0
     for(let i=0;i<list.length;i++){
       const [l,t,r,d]=list[i]
       if(x>=l&&x<=r&&z>=t&&z<=d)mask|=1<<i
     }
     const col=prev?prev(x,z):base
     if(col===base&&cache.has(mask))return cache.get(mask)
     if(!mask)return col
     const ops=list.filter((_,i)=>mask&(1<<i)).map(p=>p[4])
     const updated=edits(ops,()=>col).get(key)
     if(col===base)cache.set(mask,updated)
     return updated
   }
   changed.set(key,exact(a,b))
   lookup.set(key,exact)
 }
}
