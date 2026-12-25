import {position} from '../grounds/landmarkPlan.js'
// Survey frame is the back edge on the floor. +Z points out into the aisle.
// The two ends of each hall have different profiles, including the open
// knee and head spaces. A dimension is [x,bottom,z,width,height,depth].
export const walkPlan=[
 // The west half of the high wing. This bay ends at a solid wall.
 ['campus',50.661,14.4,-113.927,1],
 ['plates',44.86,14.4,-111.636,2],
 // Upper landing. Keep the large east window and the door ends free.
 ['sill',73.585,18.7,-97.58,0],
 ['green',72.541,18.7,-89.157,2],
 ['printmaking',132.75,18.7,-27.986,0],
 ['loom',139.981,18.7,-28.361,0],
 // Learning centre bridge. One wall runs diagonally. Set the mobile rack
 // clear of the outermost end rather than embedding its right leg.
 ['days',69.603,5.8,-115.343,2],
 ['folders',75.231,5.8,-118.355,1],
 ['library',75.201,5.8,-110.218,1],
 ['shadowbox',74.046,5.8,-123.295,0],
 // The wall at -80.24 contains the west return of the long east gallery.
 ['song',73.866,10.1,-80.193,0],
 ['silk',71.678,10.1,-86.942,1],
 ['river',69.372,10.1,-72.593,2],
].map(([key,x,y,z,q])=>({key,x,y,z,q}))

const flat=(w,h,y=0,d=.098)=>[0,y,d*.5,w,h,d]
export function profileFor({key}){
 switch(key){
 case 'campus':{
   const p=[flat(3.79,2.766,0,.184)]
   for(let j=0;j<8;j++)p.push([0,0,.209+(j+.5)*.261,2.62,1.073-.069*j,.265])
   return p
 }
 case 'plates':return [flat(3.782,1.63,.674,.116)]
 case 'sill':return [flat(3.569,.494,0,.703),flat(3.521,.52,.488,.188),flat(3.49,1.19,1.138,.114),
    ...[-1,1].map(a=>[1.555*a,.48,.337,.422,.409,.65])]
 case 'green':return [[0,0,.329,.607,.568,.603],[0,.568,.329,.077,1.202,.076]]
 case 'printmaking':return [flat(3.338,.78,0,.397),flat(3.296,1.564,.812,.097)]
 case 'loom':return [flat(2.233,2.254,0,.413)]
 case 'days':return [flat(2.682,.85,0,.704),flat(2.517,1.252,.849,.16),[-.756,.85,.443,.698,.347,.37],[.814,.85,.375,.382,.369,.402]]
 case 'folders':return [flat(2.985,1.96,.193,.318),...[-1,1].map(a=>[a*1.172,.031,.232,.093,.166,.524])]
 case 'library':return [flat(3.379,.775,0,.425),flat(3.372,1.409,.773,.369)]
 case 'shadowbox':return [flat(1.862,1.49,.623,.198)]
 case 'song':return [flat(3.207,.779,0,.647),flat(3.184,1.496,.773,.101),
   ...Array.from({length:7},(_,i)=>[(i-3)*.384,.762,.365,.402,.512-.098*Math.abs(i-3),.356])]
 case 'silk':return [flat(5.66,1.492,.833,.14)]
 case 'river':return [flat(2.619,.546,0,.55),flat(2.643,1.757,.529,.12)]
 default:throw new Error('Unknown gallery feature '+key)
 }
}
export function localCollider(s,[x,b,z,w,h,d]){
  const [u,v,t]=position(s,x,b,z)
  if(s.q&1)[d,w]=[w,d]
  return {type:'collider',min:[u-w/2,v,t-d/2],max:[u+w/2,v+h,t+d/2]}
}
export const walkVolumes=()=>walkPlan.flatMap(s=>profileFor(s).map(b=>localCollider(s,b)))
