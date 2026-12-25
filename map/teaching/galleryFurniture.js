// Surveyed south walls. Glass bays get only a low bench and backing below
// the sill. No invented doorways, glass openings or classroom numbers.
export const seats=[]
for(let f=1;f<5;f++) {
  for(const [x,wall] of [[89.47,-72.71],[96.83,-72.70],[105.15,-72.68],[113.46,-72.67],[121.66,-72.05]]){
    // The other measured bays contain the tall locker banks.
    if(x!==96.83&&x!==113.46)continue
    const z=f===1?(x<91?-78.51:x>120?-78.05:wall-5.4):wall
    seats.push([f,x,z-.018,f===2||f===1&&!(x===96.83||x===113.46)])
  }
}

export function furnitureVolumes(){
  const result=[]
  for(const [f,x,z,display] of seats) {
    const y=1.5+4.3*f
    result.push({type:'collider',min:[x-1.203,y+.374,z-.622],max:[x+1.203,y+.46,z-.148]})
    if(display)result.push({type:'collider',min:[x-1.87,y+.923,z-.076],max:[x+1.87,y+2.284,z]})
  }
  for(const [f,x,z]of recycling){
    const y=1.5+f*4.3
    result.push({type:'collider',min:[x-.551,y,z-.435],max:[x+.551,y+.767,z-.005]})
  }
  return result
}

// Cabinets for the separate blue / grey / cyan bins seen against the
// projecting piers. Local +X is the front face. The 92 cm corner into the
// east corridor is kept open. Do not extrapolate into other storeys.
export const recycling=[
  [3,91.072,-72.741,3],
  [3,102.357,-72.717,3],
  [3,117.913,-73.092,3],
]
export function pierFurniture(stage,contact){
  for(const [f,x,z,q]of recycling){
    const y=1.5+f*4.3
    if(contact)contact(x,y,z-.218,q,.428,1.104)
    else stage('collection',0,x,y,z,q)
  }
  if(contact)return
  for(const [j,x]of [84.30,92.71,101.11,109.51,117.91].entries()){
    stage('pierBoard',j%3,x,14.4,-73.134+.016*j,3)
  }
}
