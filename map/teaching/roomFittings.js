import {fittedVolumes} from '../grounds/fitted.js'
import {infill,changes} from './roomUse.js'
import {learningAreas} from './learningAreas.js'

// The source schedule holds the movable furniture. Join built-ins to that
// same floor and room id. The ids are internal and never printed as signs.
export const fittings=[]
function put(f,id,kind,x,z,q,n,extra={}){
  fittings.push({room:1000*f+id,key:kind,x,y:[0,5.8,10.1,14.4,18.7][f],z,q,n,...extra})
}
for(const [f,id,name,[lo,a,hi,b],list] of infill){
 if(f===3&&id>=234&&id<=245){
   const [,seat,sz]=list.find(k=>k[0]==='windowBox')
   const n=id-234
   // The shelf goes opposite the desk, above the bench and clear of
   // the north doorway. The window sill is kept clear for aiming.
   const x=n%2?lo-.001:hi+.001
   put(f,id,'niche',x,-149.62+(x-36)*.002,n%2?-1:1,n,{seat,sz})
 }else if(f===2&&id===204){
   put(f,id,'archive',-7.9,-214.474,-1,0)
 }else if([206,207,208].includes(id)&&(f===2||f===3)){
   const [,x,z]=list.find(k=>k[0]==='island')
   const n=(f-2)*2+id-206
   put(f,id,'office',({206:75.70,207:75.662,208:75.712})[id],z,1,n,{w:3.241})
 }
}
for(const [f,id,name,[lo,z,hi,end]] of changes){
 if(f!==1||![20,22,24,26,27].includes(id))continue
 const n=[20,22,24,26,27].indexOf(id)
 const south=id===24||id===26
 put(f,id,'west',-6.231,[-203.084,-194.685,-186.503,-178.103,-177.884][n],south?2:0,n+5,{w:2.013})
}
for(const [f,id,kind]of learningAreas)if(kind==='booth'&&f===4){
 const n=id-160
 put(f,id,'project',69.262,-69.953+3*n-(n===8?.15:0),2,n)
}
export const fittingsByRoom=new Map(fittings.map(s=>[s.room,s]))
export function builtins(s){
 const face=(w,b,h,d)=>[0,b,d/2,w,h,d]
 switch(s.key){
   case 'niche':{
     // Very shallow at the door end. A wall rail beneath a box shelf.
     return [face(1.676,1.194,.971,.075),face(1.669,1.194,.061,.174),
       face(1.672,1.724,.449,.216),[(s.q>0?.56:-.56),1.212,.102,.397,.517,.198]]
   }
   case 'project':return [
     face(2.849,0,.714,.338),face(2.83,.71,1.537,.108),
     [-.818,.697,.154,1.142,1.538,.286],
     [.769,.706,.181,1.137,.486,.268],
     [.588,2.039,.134,1.616,.08,.265]]
   case 'office':case 'west':{
     const out=[face(s.w,.879,1.236,.086),face(s.w,1.994,.087,.19)]
     if(s.key==='office'){
       const a=s.n%2?1:-1
       out.push([a*1.249,.08,.142,.728,2.129,.283],[-a*.358,1.969,.137,2.502,.403,.267])
       out.push([-a*.365,.869,.08,2.474,.052,.163])
     }
     return out
   }
   case 'archive':return [face(1.966,0,.849,.522),face(1.968,.844,1.365,.174),
       [.73,.824,.28,.394,.781,.377],[-.38,.849,.205,.967,.217,.348]]
   default:throw Error('Missing wall profile for '+s.key)
 }
}
export function fittedRoomSolids(){
 const out=[]
 for(const s of fittings){
   out.push(...fittedVolumes(s,builtins(s)))
   if(s.key==='niche'){
     const x=s.seat+(s.n%2?-.262:.262)
     out.push({type:'collider',min:[x-.207,s.y+.455,s.sz-.103],max:[x+.207,s.y+.874,s.sz+.166]})
   }
 }
 return out
}
