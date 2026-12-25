// Behind the existing sign at -87.0. The lowest loose stitch is above 2.12m.
export const pennants=Array.from({length:4},(_,i)=>[
  i,74.182-1.428*i,2.164,-83.981,.817,1.277
])
export const textileEdges=pennants.map(([,x,y,z,w,h])=>({
  type:'collider',min:[x-w/2,y+.062,z-.021],max:[x+w/2,y+h+.038,z+.021]
}))
