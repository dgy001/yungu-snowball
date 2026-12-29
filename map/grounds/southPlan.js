import {edges} from './promenade.js'
import {outerIce} from './watercourse.js'
// The south parcel is a plan-based reconstruction. All positions below are
// local game metres, not bearings or a survey of the kindergarten interior.
export const centre=[71,-422], rise=4.2, bays=32
const turn=.48, co=Math.cos(turn),si=Math.sin(turn)
export const move=([x,z],a,r)=>[x+Math.cos(a)*r,z+Math.sin(a)*r]
export const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
export const place=(u,v)=>[centre[0]+co*u-si*v,centre[1]+si*u+co*v]
export function local(x,z){
  x-=centre[0]; z-=centre[1]
  return [co*x+si*z,co*z-si*x]
}
export function oval(i,inset=0){
  const a=2*Math.PI*i/bays
  return place((48-inset)*Math.cos(a),(40-inset)*Math.sin(a))
}
export const contour=d=>Array.from({length:bays},(_,i)=>oval(i,d))
export const front=6, side=13
export const portal=i=>[front,side].some(k=>i===k||i===k-1)
export const band=(i,l,r,j=i+1)=>[oval(i,l),oval(j,l),oval(j,r),oval(i,r)]
export function rect(p,q,w) {
  const a=Math.atan2(q[1]-p[1],q[0]-p[0])+Math.PI/2
  return [move(p,a,w/2),move(q,a,w/2),move(q,a,-w/2),move(p,a,-w/2)]
}
export function slab(o,w,d,angle=0){
  return rect(move(o,angle,-w/2),move(o,angle,w/2),d)
}
export function disc(p,r,n=20){
  return Array.from({length:n},(_,i)=>move(p,i*Math.PI*2/n,r))
}

// Raised four-armed play terrace. The concave edges leave four separate
// gardens open to the sky. Clip the ends into the inner arcade.
export const skyEdge=Array.from({length:128},(_,i)=>{
  const a=i*Math.PI/64
  const k=.454+.68*Math.pow(Math.cos(2*a),6)
  return place(28*Math.cos(a)*k,20*Math.sin(a)*k)
})
export function inSky(i) {
  const [x,z]=mix(skyEdge[i],skyEdge[(i+1)%skyEdge.length],.5)
  const [u,v]=local(x,z)
  return (u/28)**2+(v/20)**2<.993
}

// Recess the flight in the double-height entrance bay. A separate level
// route crosses the open arch beside it, right through to the courtyard.
export const stairX=74.65, stairZ=-388.15, stairWidth=2.94
export const steps=[]
let run=stairZ
for(let i=1;i<=26;i++){
  const depth=i===13?1.94:i===26?2.29:.37
  steps.push({z:run-depth/2,depth,top:rise*i/26})
  run-=depth
}
export const stairEnds=[{x:stairX,y:.018,z:stairZ+.7},{x:stairX,y:rise+.018,z:run+1.88}]
export const stairRoute=[stairEnds[0], ...steps.slice(0,-1).map(({z,top})=>({x:stairX,z,y:top+.018})),stairEnds[1]]
export const court=[-1,-335],pitchTurn=.262
export const playground=[45.74,-329.9], gate=[-13,-367]
export const approach=[[66.7,-324],[69,-341],[69.7,-354],[70.2,-367],[70.3,-389]]
export const drive=[[-64,-290.48],[-61.45,-297.7],[-54.8,-304.55],[-44.55,-315.61],[-32.5,-337],[-26,-363],[-17,-399],[-6,-440],[6,-482],[16,-514],[33,-578]]
// Both edges must meet the true skew of the last survey section. Bend
// each edge independently until it is perpendicular to the garden walk.
const tail=rect(approach[0],approach[1],5.4)
const cubic=([u,v],[x,z],t)=>{
  const a=[u-2.08,v-3.49],b=[x-.564,z+4.15]
  const p=mix([u,v],a,t),m=mix(a,b,t),q=mix(b,[x,z],t)
  return mix(mix(p,m,t),mix(m,q,t),t)
}
export const landing=Array.from({length:19},(_,i)=>edges.map((e,k)=>{
  const [x,,z]=e.at(-1)
  return cubic([x,z],tail[k?0:3],i/18)
}))
// The footway bends around the north end of the track. The middle
// walkway runs BETWEEN the two playing surfaces, out to the arrival loop.
export const arrivalLoop=[[-26.2,-367],gate,[-6,-367],[20,-359.17],[33,-356.74],
  [36.28,-367.6],[25,-379.4],[12.9,-393.7],[6.2,-392.17],[-1,-371.56],[-6,-367]]
export const crossStreet=[[-54,-535],[25,-510],[96,-486],[166,-462],[300,-418]]
export const lanes=[
  [approach,5.4,'wood'],
  [[[65,-312.5],[58.81,-306.47],[50,-303.49],[39,-303],[26,-305.4],[18,-310],
    [21,-320],[25,-334],[28.7,-347.3],[31,-356.3]],3.25,'path'],
  [[[69,-341],[65.48,-351.47],[52.2,-356.75],[34,-361.35]],3.7,'path'],
  [[[-11.6,-368.1],[-4,-372.56],[2,-384.5],[6,-396],[15,-405.4],[20,-416],[26,-420.8],[35,-422]],5.44,'path'],
  [[[20,-416],[23,-397],[37,-381],[51,-371],[70.2,-367],[90,-366],[113,-380],[125,-406],
    [123,-436],[110,-455],[89,-468],[65,-471],[42,-461],[25,-442],[19.92,-431.4],[20,-416]],2.65,'path'],
  [[[66.1,-320.6],[82,-310],[97,-317],[106,-342],[111,-359],[113,-380]],2.55,'path'],
  [arrivalLoop,6.35,'asphalt'],
  [drive,19,'asphalt'],
  [crossStreet,21,'asphalt'],
]
// Garden centres follow the four openings in the deck, in its own axes.
export const gardens=[[1,1,3.91],[-1,1,3.88],[-1,-1,3.82],[1,-1,3.87]]
  .map(([u,v,r])=>[...place(14.28*u,10.16*v),r])
export const canopy=Array.from({length:64},(_,i)=>{
  const a=i*Math.PI/32,t=Math.sin(a)
  return [70+17*Math.cos(a)*(1-.21*t),-385.6+17.2*t]
})
export const canopyPiers=[[60.45,-374.57],[80.08,-375.14],[55,-382],[85.1,-379.42]]
export const terrace=contour(16)
export const plantRooms=[2,3,9,10,15,20,21,26,30].map(i=>{
  const p=oval(i+.5,8)
  return {p,angle:Math.atan2(oval(i+1,8)[1]-oval(i,8)[1],oval(i+1,8)[0]-oval(i,8)[0])}
})
// Open lawn pockets between the field and the perimeter trail. The
// margins follow the street instead of projecting into the river.
export const lawns=[
 [85.1,-340.9,22.94,36.1,.23],[17.7,-392.7,14.4,23,.26],
 [51,-363,19.6,9.1,.15],[80.1,-302.5,18.8,13.6,.03],
 [30.5,-304.1,44.6,10.6,.13],[8.7,-405.55,9.63,22.06,.275],
 [27.1,-445.1,11.15,16.17,.31],[106,-377.9,13.45,15.25,.25],
 [106.8,-458.6,19.23,15.13,.208],[139.49,-440.8,13.1,16.1,.28],
]
// Offsets are measured from the shoulder of the actual curved drive.
// Each light's arm points inwards even where a road turns.
export const streetLamps=[]
function lightRun(path,width,spacing,side) {
  let next=spacing*.56
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+side*Math.PI/2
    while(next<=l){
      const p=move(mix(a,b,next/l),angle,width*.5+.82)
      if(outerIce(...p)===undefined&&!byPath(...p))streetLamps.push({p,angle:angle+Math.PI})
      next+=spacing
    }
    next-=l
  }
}
lightRun([[-64,-64],drive[0]],24,26.2,-1)
lightRun(drive,19,27.8,-1)
lightRun(lanes.at(-1)[0],21,30,-1)
export const turfPatches=lawns.map(([x,z,w,d,a])=>{
  const c=Math.cos(a),s=Math.sin(a)
  // Rounded corners and an irregular drift at the edge of winter grass.
  return Array.from({length:36},(_,i)=>{
    const t=i*Math.PI/18,r=1+.046*Math.sin(5*t+x)+.028*Math.cos(7*t+z)
    const soft=k=>Math.sign(k)*Math.abs(k)**.684
    const u=.5*r*w*soft(Math.cos(t)),v=.5*r*d*soft(Math.sin(t))
    return [x+c*u-s*v,z+c*v+s*u]
  })
})
export const decks=[[-8,-316,2.7],[96,-302,2.65],[99,-351,2.4],
  [12,-416.7,2.8],[125,-393,3.1]]
export const trees=[]
function inArea(x,z,[cx,cz],w,d,gap){
  const u=x-cx,v=z-cz,c=Math.cos(pitchTurn),s=Math.sin(pitchTurn)
  return Math.abs(c*u+s*v)<w/2+gap&&Math.abs(c*v-s*u)<d/2+gap
}
function byPath(x,z){
  for(const [track,w] of lanes)for(let i=1;i<track.length;i++){
    const [a,b]=track[i-1],u=track[i][0]-a,v=track[i][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)))
    if(Math.hypot(x-a-u*t,z-b-v*t)<w/2+.79)return true
  }
  return false
}
function grove(x,z,h,r=2.25){
  if(outerIce(x,z)!==undefined||byPath(x,z))return
  if(inArea(x,z,court,37.6,30.8,.86)||inArea(x,z,playground,28,39,.86))return
  if(decks.some(([a,b,k])=>Math.hypot(x-a,z-b)<k+.51))return
  if(streetLamps.some(({p})=>Math.hypot(x-p[0],z-p[1])<1.9))return
  if(trees.some(([a,b])=>Math.hypot(x-a,z-b)<2.33))return
  const [u,v]=local(x,z)
  if((u/52)**2+(v/43.85)**2<1||Math.hypot(x+12,z+372)<9.7)return
  trees.push([x,z,h,r])
}
for(let j=0;j<25;j++){
  const z=-297-j*7.3
  const x=99+Math.max(0,-z-315)*.34+Math.sin(j*.75)*2.1
  grove(x,z,6.25+1.8*Math.sin(j*2),2.7)
  if(j%3!==1)grove(x+3,z+.7,4.4+.8*Math.cos(j*4))
  if(j%4!==1)grove(x+32+(j%3),z+.6,6+2*Math.cos(j*3),2.65)
}
for(let j=0;j<23;j++){
  const x=-23+j*5.1
  if(Math.abs(x-74)>7)grove(x,-298-2.6*Math.sin(j*.49),4.26+2*Math.cos(j*.65),2)
}
for(let j=0;j<17;j++){
  const x=-9+j*1.97,z=-382-j*6.12
  grove(x,z,6.4+1.5*Math.sin(j))
}
for(const [x,z]of [[33,-348],[38,-352],[57,-352],[58,-347],[79,-323],[78,-355],[91,-363],
  [80,-358],[39,-374],[29,-369],[33,-454],[102,-464],[96,-469],[52,-469],[20,-431],
  [115,-445],[116,-458],[123,-448],[134,-427],[8,-382],[16,-402],[27,-449],[54,-474]])
  grove(x,z,6.2+1.9*Math.cos(x),2.65)
// Set the guard planting back from the courts. Air is left above the
// four garden openings, and no trunks sit on the run or in the new paths.
for(let i=0;i<13;i++){
  const p=move(move(court,pitchTurn,-17.8+i*3.07),pitchTurn+Math.PI/2,18.07)
  grove(...p,4.3+.68*Math.sin(i),1.94)
}
for(let i=0;i<14;i++){
  const z=-320.6-i*3.37
  grove(81.6+(i%3)*5.29+.83*Math.sin(i),z,4.376+1.52*Math.sin(i*.83),2.12)
}
for(let i=0;i<27;i++){
  const z=-314-i*6.14
  grove(-29.83+i*1.678,z,5.11+1.162*Math.sin(i),2.5)
  grove(-64.24+i*1.754,z,6.452+1.824*Math.sin(i*2),2.74)
}
for(let i=0;i<17;i++){
  const x=35+i*6.39
  grove(x,-489+(x-35)*.272,6+1.19*Math.cos(i*2),3.04)
}
for(const [x,z] of [[38,-360],[51,-356],[56,-344],[58,-316],[56,-307],[81.5,-315],[58,-365],
  [85.3,-370.7],[54,-376],[90,-377],[24,-384],[31,-387],[22,-396],[8,-393],[12,-408],
  [102,-345],[113,-371],[29,-447],[94,-459],[67,-475],[77,-473],[118,-443],[127,-430]])
  grove(x,z,5+.91*Math.cos(z*3.2),2.35)
for(const [x,z] of gardens)trees.push([x,z,5.8,1.84])

export const features=[]
const part=(tone,points,base,top,road)=>features.push({tone,points,base,top,solid:true,road})
const rail=(a,b,floor,w=.13)=>part('rail',rect(a,b,w),floor,floor+1.32)
for(let i=0;i<bays;i++){
  const opening=portal(i)
  const portico=i===front || i===front-1
  // Two pedestrian openings. Only the primary portal has a stair cut-out.
  part('floor',band(i,-.25,22),-.18,0)
  if(!portico)part('balcony',band(i,-.32,20),rise-.29,rise)
  else part('balcony',band(i,18.6,20),rise-.29,rise)
  part('balcony',band(i,-.54,20),2*rise-.29,2*rise)
  part('roof',band(i,-.9,20),3*rise-.36,3*rise)
  if(!opening)part('glass',band(i,3,16.4),0,3*rise-.36)
  else part('glass',band(i,3,16.4),portico?2*rise:rise,3*rise-.36)
  for(const d of [1.5,18.15])if(i!==front&&i!==side){
    part('pier',disc(oval(i,d),.205,12),0,3*rise-.3)
  }
  if(!portico)rail(oval(i,-.16),oval(i+1,-.16),rise)
  rail(oval(i,-.28),oval(i+1,-.28),2*rise)
  rail(oval(i,19.89),oval(i+1,19.89),2*rise)
}
rail(oval(7,18.55),[73.2,-398.99],rise)
rail([76.1,-398.81],oval(5,18.55),rise)
for(const n of [5,7])rail(oval(n,-.23),oval(n,18.7),rise)
for(let i=0;i<128;i++) {
  const j=(i+1)%128
  if(inSky(i)){
    rail(skyEdge[i],skyEdge[j],rise)
    rail(oval(i/4,19.92),oval((i+1)/4,19.92),rise)
  }
}
part('sky',skyEdge,rise-.27,rise)
for(let n=0;n<4;n++){
  const a=n*Math.PI/2
  part('pier',disc(place(12.7*Math.cos(a),10*Math.sin(a)),.31),-.15,rise-.27)
}
for(const {z,depth,top}of steps){
  part('step',slab([stairX,z],stairWidth,depth+.006),-.16,top)
  if(top<rise)for(const side of [-1,1])part('hand',slab([stairX+side*(stairWidth-.09)/2,z],.1,depth+.003),top,top+1.16)
}
for(let i=1;i<landing.length;i++){
  const [l,r]=landing[i-1],[nextL,nextR]=landing[i]
  part('wood',[l,r,nextR,nextL],-.16,-.013)
}
for(const {p} of streetLamps)part('lampFoot',disc(p,.118,8),-.16,7.68)
for(const [path,w,tone]of lanes){
  const y=tone==='wood'?-.013:tone==='path'?-.035:-.092
  const road=path===drive?'荆大路':path===crossStreet?'南侧道路':path===arrivalLoop?'幼儿园接送区':undefined
  const bottom=w>12?-.84:-.165 // The road decks span shallow water near the two bends.
  for(let i=1;i<path.length;i++)part(tone,rect(path[i-1],path[i],w),bottom,y,road)
  for(const p of path.slice(1,-1))part(tone,disc(p,w/2,16),bottom,y,road)
}
const [ , , bayA,bayB]=arrivalLoop
const bayAngle=Math.atan2(bayB[1]-bayA[1],bayB[0]-bayA[0])
export const shoulder=(d,r)=>move(move(bayA,bayAngle,d),bayAngle+Math.PI/2,-r)
part('asphalt',[shoulder(6,3.04),shoulder(23.8,3.04),shoulder(23.8,7.84),shoulder(6,7.84)],-.15,-.096,'幼儿园接送区')
// A low kerb along the outer edges of the vehicular river crossing.
for(let j=2;j<4;j++){
  const a=crossStreet[j],b=crossStreet[j+1]
  const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
  const p=j===2?move(b,angle,-18):a,q=j===3?move(a,angle,23):b
  for(const s of [-1,1]){
    const edge=p=>move(p,angle+Math.PI/2,s*10.36)
    part('kerb',rect(edge(p),edge(q),.28),-.82,.105)
  }
}
part('path',slab(gate,5.01,6.72),-.165,-.035)
for(const [x,z,r]of gardens)part('planter',disc([x,z],r),-.155,.31)
for(const [x,z,h]of trees)part('bark',disc([x,z],.158,8),-.175,h*.57)
for(const [x,z,r]of decks)part('planter',disc([x,z],r),-.16,.37)
part('play',slab(playground,28,39,pitchTurn),-.16,-.065)
part('turf',slab(court,37.6,30.8,pitchTurn),-.16,-.049)
for(let k of [-1,1]) {
  const p=move(court,pitchTurn,16*k)
  const a=pitchTurn+Math.PI/2
  const A=move(p,a,2.6),B=move(p,a,-2.6)
  for(const q of [A,B])part('goal',disc(q,.085,8),-.1,2.25)
  part('goal',rect(A,B,.13),2.12,2.25)
  part('net',rect(move(A,pitchTurn,1.35*k),move(B,pitchTurn,1.35*k),.11),-.09,2.15)
}
for(const dx of [-1,1])part('pier',slab([gate[0],gate[1]+dx*4.24],.64,.64),-.151,3.75)
part('roof',slab(gate,4.8,10.62),3.68,3.97)
part('glass',slab([-11,-376.4],4.2,5.8),-.155,3.2)
part('roof',slab([-11,-376.4],5.3,6.9),3.2,3.54)

for(const p of canopyPiers)part('support',disc(p,.26),-.14,8.06)
part('canopy',canopy,8.01,8.32)
part('pavers',terrace,-.175,-.14)
for(const {p,angle}of plantRooms)part('intake',slab(p,3.32,1.67,angle),12.6,13.67)
for(const s of [-1,1])for(const v of [-1,1]){
  const p=move(court,pitchTurn,16*s),a=pitchTurn+Math.PI/2
  const side=move(p,a,2.6*v)
  part('net',rect(side,move(side,pitchTurn,1.35*s),.08),-.094,2.16)
}
part('sign',slab([70.35,-380.2],14.2,.38,.027),4.78,6.63)
part('sign',slab([gate[0]+2.42,gate[1]],.21,8.5),2.79,3.68)
