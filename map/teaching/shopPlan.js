// Campus recollection places the brand shop inside the visitor centre.
// Estimate the fittings from the flight, 02:19–02:34, in the vacant bay
// between the south window and the two curved meeting booths. Leave the
// original cross passage to the north, the tall pane and the sill intact.
export const shopRect=[4.481,-105.79,10.444,-98.14]
export const shopFront={x:10.362,left:-103.873,split:-101.623,right:-98.263,head:2.49,top:3.493}
export const shopUnits={
  shopCase:[.994,.55,2.174], shopRail:[1.49,.668,1.589],
  shopForm:[.603,.527,1.685], shopJunior:[.498,.425,1.221],
  shopCounter:[.664,1.248,1.028], shopChange:[1.252,1.077,2.374],
  shopGift:[1.732,.289,2.185], shopSmall:[1.05,.491,1.232]
}
export const shopItems=[
  ...Array.from({length:3},(_,i)=>['shopCase',5.516+.99*i,-105.451,0,i]),
  ['shopChange',6.239,-100.04,1,0], ['shopChange',6.239,-98.752,1,1],
  ['shopCounter',6.105,-103.128,0,0],
  ['shopRail',8.777,-100.412,1,0],
  ['shopForm',9.512,-101.061,0,0], ['shopForm',9.529,-100.419,0,1],
  ['shopJunior',9.618,-99.788,0,0],
  ['shopSmall',9.67,-98.881,0,0],
  ['shopGift',10.098,-104.738,3,0],
  ['shellChair',7.285,-98.676,3],['shellChair',8.701,-98.676,3],
  ['discTable',7.993,-98.685,0],['plant',5.049,-101.18,0],
]
export const shopCeiling=[
  [4.481,-105.79,10.484,-100.781],
  [5.681,-100.781,10.484,-98.142]
]
export function shopBuiltIn(out){
  const solid=(a,y,b,u,h,v)=>out.push({type:'collider',min:[a,y,b],max:[u,h,v]})
  for(const [x,z,r,s]of shopCeiling)solid(x,3.449,z,r,3.72,s)
  const {x,left:l,split:m,right:r,head:t,top:h}=shopFront
  solid(x-.04,0,m,x+.04,h,r)
  solid(x-.04,t,l,x+.04,h,m)
  for(const z of [l+.04,m-.04])solid(x-.948,0,z-.035,x+.028,t,z+.035)
  solid(x-.056,0,-105.75,x+.077,h,l)
}
export function shopVolume(k,v,box){
  const [w,d,h]=shopUnits[k]
  if(k==='shopRail'||k==='shopSmall'){
    box(0,0,w,d,0,.123)
    box(0,0,w-.08,d-.086,h*.422,h)
    for(const s of [-1,1])box(s*(w*.5-.043),0,.042,.047,.12,h)
  }else if(k==='shopForm'||k==='shopJunior'){
    box(0,0,w*.79,d*.87,0,.058)
    box(0,0,w*.56,d*.484,.058,h*.45)
    box(0,0,w*.737,d*.93,h*.435,h*.859)
    box(0,0,w*.343,d*.354,h*.859,h)
  }else{
    box(0,0,w,d,0,h)
    if(k==='shopCounter')box(0,.145,.334,.41,h,h+.354)
  }
}
