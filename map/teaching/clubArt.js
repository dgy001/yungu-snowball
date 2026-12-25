import * as T from 'three'
import prints from './yangguPrints.webp'
import {local} from './washPlan.js'
import {clubLevel,clubItems} from './clubPlan.js'

// The pinboard photographs are from the game. One atlas for the cotton
// banner, flower panel, house badge and the student postcards.
export function clubArt(group){
 const pos=[],uv=[],idx=[]
 function face(x,z,q,dx,y,width,height,[u,v,w,h],wave=0){
   const div=wave?48:1
   for(let i=0;i<=div;i++){
     const t=i/div
     const n=pos.length/3
     for(let j=0;j<=1;j++){
       const s=wave?wave*(.77*Math.sin(t*29+.1*j)+.23*Math.cos(t*51))*(1.15-j):0
       const [a,b]=local(x,z,q,dx+s,width*(.5-t))
       pos.push(a,clubLevel+y+height*(j-.5)-wave*(1-j)*Math.sin(t*Math.PI),b)
       uv.push((u+t*w)/1536,1-(v+(1-j)*h)/1152)
     }
     if(i)idx.push(n-2,n,n-1,n-1,n,n+1)
   }
 }
 for(const [k,x,z,q,n]of clubItems){
   if(k==='sash')face(x,z,q,.021,2.908,3.52,.816,[2,2,1532,356],.035)
   if(k==='mural')face(x,z,q,.055,1.61,n,1.384,[3,374,879,357])
   if(k==='clubBoard')face(x,z,q,.082,1.599,n-.068,1.079,[3,745,1530,404])
   if(k==='rack')face(x,z,q,.194,1.545,.192,.172,[965,417,302,272])
 }
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh.setIndex(idx)
 const tex=new T.TextureLoader().load(prints)
 tex.colorSpace=T.SRGBColorSpace
 tex.anisotropy=8
 const panels=new T.Mesh(mesh,new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 panels.name='Yanggu · banner and pin wall'
 group.add(panels)
}
