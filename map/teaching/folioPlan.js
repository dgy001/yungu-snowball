// Learning centre, 03:08–03:36. Heights are relative to the 5.80 m slab.
// The cut-out is only 3.30 x 5.36. Keep the hanging installation strictly
// inside it, the northwest post, and the lane beneath the switchback.
export const pod={x:27,z:-112.5,depth:1.69}
export const insideReadingBay=({x,y,z})=>y>=5.59&&y<8.79&&x>=25.29&&x<34.72&&z>-116.78&&z< -108.688

// Plan dimensions of the two cushions and upholstered steps. X, Z, full
// width, depth, top, initial height, fabric. All are below one normal stride.
export const pads=[
 [30.59,-109.157,5.67,4.65,.122,0,'#99a930'],
 [30.49,-109.221,4.96,3.434,.254,.122,'#b8ba3d'],
 [28.619,-112.535,1.485,1.346,.208,.026,'#d6b520'],
 [26.669,-110.092,1.735,1.107,.192,.024,'#efb51b'],
 [29.731,-114.152,1.71,1.029,.177,.024,'#b9b336'],
 [32.51,-114.28,1.625,1.206,.187,.02,'#a3af38'],
]
// Circular steps cut flush to the finished cabinet fronts.
export const stepBack=-109.112
export const poufs=[
 [26.534,-113.86,.498,.432,.361,.041,0],
 [26.994,-114.025,.577,.451,.38,.027,1],
 [28.311,-113.879,.392,.362,.294,.025,0],
 [31.69,-113.281,.589,.55,.46,.02,1],
 [33.405,-112.288,.61,.601,.43,.018,0],
 [29.393,-110.012,1.276,.941,.544,.254,2],
 [31.076,-110.317,1.268,.913,.587,.254,2]
]
// [first edge, last edge, Z of back at midpoint, rotation, shelf count].
// North wall's 1.42 m doorway, two openings into the long gallery, and
// both sides of the glazed porch remain clear.
export const lowWallRuns=[
 [25.444,29.828,-108.702,0,5],
 [29.744,30.772,-117.291,.10674,1],
 [32.48,34.206,-116.962,.10674,2],
 [35.552,40.472,-116.454,.10674,6]
]
// West-facing opening runs entirely through the cushion. A smooth closed
// B-spline defines both the visual contours and the collision cross-section.
// Each list is half a profile, from the middle of the seat to the crown.
const outer=[[0,.083],[.719,.08],[1.133,.163],[1.244,.51],[1.174,1.015],[.764,1.663],[.259,1.994],[0,2.051]]
const inner=[[0,.22],[.596,.218],[.867,.302],[.929,.567],[.855,.899],[.524,1.394],[.184,1.683],[0,1.709]]
export function ringProfile(t){
 const half=outer.map(([a,b],i)=>[a+(inner[i][0]-a)*t,b+(inner[i][1]-b)*t])
 const pts=half.concat(half.slice(1,-1).reverse().map(([a,b])=>[-a,b]))
 const n=pts.length,poly=[]
 for(let i=0;i<n;i++){
   const p=pts[(i+n-1)%n],q=pts[i],r=pts[(i+1)%n]
   for(let k=0;k<6;k++){
     const f=k/6,a=(1-f)**2*.5,b=f*f*.5
     poly.push([0,1].map(j=>a*p[j]+(1-a-b)*q[j]+b*r[j]))
   }
 }
 return poly
}
export const trackRails=[[-109.584,28.76,34.82],[-113.946,28.765,35.159],[-115.958,29.021,40.596]]
// Five original pendants at this end and the one over the west landing
// move onto the new service runs. All six are re-used as spot heads.
export const bayLights=[
 [1,29.43,-109.584,-1,3.287,3.317],[1,31.13,-109.584,-1,3.287,3.317],
 [1,33.79,-109.584,-1,3.287,3.317],[1,29.43,-113.946,-1,3.287,3.317],
 [1,32.54,-113.946,-1,3.287,3.317],[2,24.014,-112.142,-1,3.643,3.774]
]
export const moveToRail=(f,x,z)=>f===1&&z> -114.3&&z< -109.1&&x>29&&x<34.701
export const rafts=[[26.97,-112.89,3.245,2.673],[27.335,-110.635,2.514,1.844],[24.201,-111.676,1.956,3.333]]
export const pageCentres=[]
for(let i=0;i<36;i++){
 const a=2.399963*i
 const x=26.93+1.085*Math.cos(a)*(.824+.238*Math.cos(i*1.48))
 const z=-111.88+1.875*Math.sin(a)
 const y=8.615+4.477*(i/35)+.137*Math.sin(i*1.86)
 pageCentres.push([x,y,z])
}
export function bayVolumes(){
 const out=[]
 const solid=(x,z,w,d,b,t)=>out.push({type:'collider',min:[x-w/2,5.8+b,z-d/2],max:[x+w/2,5.8+t,z+d/2]})
 const [a,b]=[ringProfile(0),ringProfile(1)]
 function section(poly,z){
   const hits=[]
   for(const [j,[u,v]] of poly.entries()){
     const [s,t]=poly[(j+1)%poly.length]
     if((s>z)!==(u>z))hits.push(v+(t-v)*(z-u)/(s-u))
   }
   return hits.sort((a,b)=>a-b)
 }
 for(let k=-5;k<=5;k++){
   const z=k*.25
   const [lo,hi]=section(a,z*.93),[floor,ceiling]=section(b,z)
   if(lo===undefined)continue
   const add=(p,q)=>solid(pod.x,pod.z+z,pod.depth,.194,p,q)
   if(floor===undefined)add(lo,hi)
   else {add(lo,floor);add(ceiling,hi)}
 }
 for(const [j,[x,z,w,d,h,l]] of pads.entries()){
   for(let i=0;i<16;i++){
     const v=(i+.5)/8-1,r=Math.sqrt(1-v*v)
     const end=Math.min(z+v*d*.5+d/32,j<2?stepBack:Infinity)
     const begin=z+v*d*.5-d/32
     if(end>begin)solid(x,(end+begin)/2,w*r,end-begin,l,h)
   }
 }
 for(const [x,z,w,d,h,l]of poufs)solid(x,z,w*.826,d*.834,l,l+h)
 for(const [a,b,z,q,n]of lowWallRuns){
   const w=(b-a)/n
   for(let j=0;j<n;j++){
     const x=a+(j+.5)*w
     solid(x,z+(x-(a+b)*.5)*Math.tan(q)+(q?.197:-.197),w,.385,0,3.054)
   }
 }
 solid(31.656,-108.787,3.651,.14,0,3.095)
 for(let j=0;j<14;j++){
   const a=(j+.5)*Math.PI/28
   solid(33.47+.947*Math.sin(a),-107.855-.947*Math.cos(a),.119,.119,0,3.095)
 }
 for(const [z,a,b]of trackRails)solid((a+b)/2,z,b-a,.082,3.292,3.359)
 for(const [x,z,w,d]of rafts)solid(x,z,w,d,7.944,8.399)
 // Infill is fixed to the original uprights. Do not span the stair mouth.
 for (const [x,z,u,v] of railEnds)solid((x+u)/2,(z+v)/2,Math.abs(u-x)+.027,Math.abs(v-z)+.027,4.305,5.38)
 return out
}
export const railEnds=[
 [25.278,-114.537,25.278,-109.143],[25.278,-109.143,28.626,-109.143],
 [28.626,-109.143,28.626,-114.024],[26.004,-114.561,28.126,-114.561]
]
