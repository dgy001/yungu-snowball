// The long north stair in the learning centre runs diagonally between
// 2F and 4F. There is no doorway into the third floor from the halfway
// landing. Keep its X-dependent survey separate from flat storey graphs.
export const readingEdge=x=>-117.139+.10716*(x-50)
export const readingEnds=[
  {x:52.10,y:5.8,z:-119.82},
  {x:21.60,y:14.4,z:-121.178}
]
const rise=(x,a,n)=>Math.max(0,Math.min(n,(a-x)/.28))
export function readingHeight(x){
  return 5.8+(rise(x,50.58,17)+rise(x,42.178,12))*4.3/29+
    (rise(x,34.401,15)+rise(x,26.099,15))*4.3/30
}
export function onReadingStair(p) {
  return p.x>20.97 && p.x<52.65 && p.z> -123.14 && p.z<readingEdge(p.x)-.273 &&
    Math.abs(p.y-readingHeight(p.x))<.379
}
// Each bay sits on the opaque face of the return. Keep the two glass
// strips at 43–51 m and 26–29.4 m, the overlooks, and their rails clear.
// A run is [west edge, east edge, minimum sill, head, shelf count].
export const shelfRuns=[
  [42.16,50.82,5.802,9.844,11],
  [34.702,42.968,10.11,13.928,10],
  [29.709,34.35,10.114,17.94,6],
  [21.539,25.794,12.268,17.94,5],
  [25.799,29.699,14.406,17.94,5]
]
export const readingCases=[]
for(const [lo,hi,base,head,n]of shelfRuns)for(let j=0;j<n;j++){
  const width=(hi-lo)/n,x=lo+(j+.5)*width
  // Align all fixed shelves to one datum in each run. Shorten the case
  // from below as the stair rises. A scribed plinth closes the wedge.
  const pitch=(head-base)/Math.round((head-base)/.387)
  const bottom=readingHeight(x-.5*width)
  const y=base+Math.max(0,Math.ceil((bottom-base-.015)/pitch))*pitch
  const rows=Math.round((head-y)/pitch)
  const foot=Math.max(base,readingHeight(x+.5*width)-.075)
  if(rows<1)continue
  readingCases.push({x,z:readingEdge(x),w:Math.hypot(width,width*.10716),y,h:head-y,rows,foot})
}
// Screen the exposed concrete below these two slabs with wood fins.
export const baffles=[
  [34.64,50.837,14.19],
  [21.58,34.23,18.228],
]
export const stripLights=[22.7,25.11,27.56,30.017,32.53,35.91,38.92,41.83,44.72,47.63,50.012]
export const readingTrace=[
  [52.10,-119.82,5.8],[46.02,-120.47,8.32],[42.24,-120.88,8.32],
  [38.05,-121.32,10.1],[36.65,-119.744,10.1],[30.2,-120.36,12.25],
  [26.15,-120.748,12.25],[21.60,-121.178,14.4],
]
export function readingVolumes(){
  const out=[]
  function add(x,z,y,w,d,h){out.push({type:'collider',min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]})}
  for(const {x,w,y,h,foot}of readingCases){
    for(let i=0;i<5;i++){
      const u=x+(i-2)*w*.199
      add(u,readingEdge(u)-.168,foot,w*.206,.328,y+h-foot)
    }
  }
  for(const [a,b,h]of baffles){
    const n=Math.ceil((b-a)*3)
    for(let i=0;i<n;i++){
      const x=a+(b-a)*(i+.5)/n
      const edge=readingEdge(x)-.34
      add(x,(edge-122.899)*.5,h-.21,(b-a)/n,edge+122.899,.206)
    }
  }
  return out
}
