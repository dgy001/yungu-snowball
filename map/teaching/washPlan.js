import {theatreWashSolids} from './theatreWash.js'
import {markers} from './washMarkers.js'
import {allFixtures,serviceBack} from './fixtureRows.js'
// Storey, X/Z at the centre of the existing wall, heading in quarter turns,
// fixture profile. The long sides of each counter follow the original cut.
// No new doors or full-height walls are added.
export const stories=[0,5.8,10.1,14.4,18.7]
export const stations=[
  [0,-3.181,-224.53,2,0],[1,-2.653,-218.55,2,1],
  [1,-2.61,-154.299,1,4],
  [2,-5.46,-156.51,1,2],[3,-5.46,-156.51,1,2],
  [1,75.42,-158.873,3,3],[2,75.42,-158.87,3,3],[3,75.42,-158.91,3,3],
  [1,65.109,-81.372,2.202,5],[4,65.109,-81.372,2.202,5],
  [2,65.854,-83.414,2,6],[3,65.854,-83.414,2,6],
  [2,129.867,-37.553,2,7],[3,129.867,-37.553,2,7],[4,129.867,-37.553,2,7],
]
// Half-width of the wall and of the trough, mirror count, depth.
export const profiles=[
  [2.42,1.231,4,.55],[2.429,1.247,4,.552],[2.25,1.422,4,.51],
  [1.45,1.133,3,.485],[1.14,.848,2,.465],[1.024,.755,2,.436],
  [1.55,1.19,3,.484],[.953,.739,2,.436],
]
export function depthAt(i,s) {
  if(i===5)return .065*s*s
  if(i!==1&&i!==0)return 0
  // Horizontal profiles of the two west-facing niches. A straight vanity
  // would leave a 50 cm gap behind the centre or intersect both returns.
  const a=i===1?[0,-.012,-.046,-.104,-.193,-.316,-.463,-.581,-.669,-.741,-.795,-.829,-.846,-.854,-.856]:
    [0,-.006,-.026,-.06,-.107,-.168,-.249,-.348,-.484,-.647,-1.17,-1.206,-1.251,-1.278,-1.299,-1.305]
  const t=Math.min(a.length-1,Math.abs(s)/(i===1?.17333:1/6))
  const j=Math.floor(t)
  return a[j]+((a[j+1]??a[j])-a[j])*(t-j)
}
export function local(x,z,q,u,v){
  const a=q*Math.PI/2
  return [x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]
}

// The source contains full fixtures downstairs. Most upper storeys contain
// the same stall partitions with no bowls. These coordinates only use the
// partition bays present on the specified storey.
export const cubicles=[]
function row(storeys,n,x,z,q,spacing=.9) {
  for(const f of storeys)for(let j=0;j<n;j++)
    cubicles.push([f,x+(q%2?j*spacing:0),z+(q%2?0:j*spacing),q])
}
row([2,3],6,79.17,-158.72,3)
row([2,3],6,79.15,-153.619,1)
row([2,3],4,72.22,-164.855,2)
// Four complete bays. The missing first return is a projecting wall.
row([2,3],4,60.455,-84.832,3)
row([2,3],5,59.534,-80.31,1)
row([2,3],2,62.954,-79.41,0)
row([2,3],2,62.95,-75.31,0)
row([4],6,60.035,-89.51,3)
row([4],5,59.511,-85.552,1)
row([4],3,62.78,-84.71,0)
row([4],2,62.79,-80.52,0)
row([2,3],5,130.699,-41.166,3)
row([2,3],3,132.513,-34.867,1)
row([2,3],2,-6.946,-148.682,1)
row([3],2,-7.39,-156.003,3)

// Identical surveyed upper jambs with a different finished ceiling height.
row([4],5,130.699,-41.166,3)
row([4],3,132.513,-34.867,1)

export function washSolids(){
  const result=[]
  function put(x,y,z,q,s,t,w,d,a,b){
    const [cx,cz]=local(x,z,q,s,t)
    const u=Math.abs(Math.cos(q*Math.PI*.5)),v=Math.abs(Math.sin(q*Math.PI*.5))
    const dx=(w*u+d*v)*.5,dz=(w*v+d*u)*.5
    result.push({type:'collider',min:[cx-dx,y+a,cz-dz],max:[cx+dx,y+b,cz+dz]})
  }
  for(const [f,x,z,q,i] of stations) {
    const [,w,,d]=profiles[i]
    for(let j=0;j<16;j++){
      const t=w*((j+.5)/8-1)
      put(x,stories[f],z,q,depthAt(i,t)-d*.5,t,d,w/8,.488,.878)
    }
  }
  for(const [f,x,z,q]of markers){
    // Thin discs on masonry. Keep the angled face out of the doorway.
    for(let i=-4;i<=4;i++)put(x,stories[f],z,q,.021,i*.049,.045,.05,1.294,1.746)
  }
  for(const [f,x,z,q] of cubicles) {
    put(x,stories[f],z,q,-.15,0,.232,.416,0,.779)
    put(x,stories[f],z,q,-.443,0,.456,.377,.133,.434)
  }
  for(const [f,x,z,q,depth=1]of allFixtures) {
    put(x,stories[f],z,q,-.133*depth,0,.48*depth,.441,.324,.81)
    put(x,stories[f],z,q,-.288*depth,0,.154*depth,.398,.81,1.095)
  }
  theatreWashSolids(put,stories)
  const [x,z,width]=serviceBack
  put(x,0,z,0,-.292,0,.595,width,0,1.144)
  return result
}
