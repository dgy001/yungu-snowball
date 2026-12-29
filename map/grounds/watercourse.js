import {shoreline as bank} from './shore.js'

// Local metres. Preserve the surveyed campus bank, including the terraces.
// Beyond the survey the river runs past the dormitory and forks around the
// kindergarten parcel. This one loop drives the snow cut, ice and two maps.
export const bankLine=[
  [-139,-265],[-93,-273],[-60,-275],[-37,-273],[-10,-268],[10,-264],
  ...bank.slice(31,159),
  [249,11],[251,23],[253,36],[260,58],[270,80],[277,103],[286,133],
  [301,162],[319,179],[334,161],[319,143],[306,116],[296,88],[289,67],
  [279,46],[275,33],[271,13],[266,-1],
  ...bank.slice(205,287),
  [119,-251],[119.5,-256],[121,-264],[122,-273],[122,-288],
  [120,-300],[120,-308],[123,-324],[136,-357],[140,-372],
  [149,-391],[162,-411],[169,-430],[177,-455],[185,-480],
  [195,-514],[205,-550],[187,-551],[176,-512],[165,-478],
  [157,-452],[149,-430],[145,-418],[134,-398],[127,-382],
  [123,-367],[112,-331],[107,-310],[107,-296],[105,-288],
  [101,-283],[95,-280],[86,-278],[65,-277],[46,-278],
  [32,-280],[17,-284],[-5,-290],[-34,-297],[-58,-298],[-93,-297],[-138,-288],
]

// Clip the long banks into short horizontal strips. Only a handful of edges
// can affect a given query, even with a camera or a projectile on the ice.
const rows=new Map()
for(let i=0;i<bankLine.length;i++){
  const [a,b]=bankLine[i], [c,d]=bankLine[(i+1)%bankLine.length]
  const u=c-a,v=d-b
  const edge={a,b,c,d,u,v,len2:u*u+v*v}
  for(let j=Math.floor(Math.min(b,d)-1.28);j<=Math.max(b,d)+1.28;j++){
    if(!rows.has(j))rows.set(j,[])
    rows.get(j).push(edge)
  }
}
export function outerIce(x,z){
  const edges=rows.get(Math.floor(z))
  if(!edges)return
  let wet=false, sq=1.27**2
  for(const {a,b,c,d,u,v,len2} of edges) {
    if((b>z)!==(d>z) && x<a+(z-b)*u/v)wet=!wet
    if(x<Math.min(a,c)-1.28||x>Math.max(a,c)+1.28)continue
    const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/len2))
    const dx=x-a-u*t, dz=z-b-v*t
    sq=Math.min(sq,dx*dx+dz*dz)
  }
  if(wet)return -.148-.65*Math.sqrt(sq)/1.27
}

// The campus-side edge is monotone in Z in the playable part of the
// main parcel. A small fork in the rail at -234 is inside the water mask.
export function mainBank(z){
  if(z>=9.5)return 249
  let x=Infinity
  for(const edge of rows.get(Math.floor(z))??[]){
    if(edge.b<=z&&edge.d>z)x=Math.min(x,edge.a+(z-edge.b)*edge.u/edge.v)
  }
  return x
}
