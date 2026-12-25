// Units in game metres. Each bank follows the 0.11° rotation of ygmodel L1.
// Its casework, glazing and signs are built from L1.glb by tools/serve.py.
// Leave the full bay in front of the two leaves at the stair end (x=124.2)
// and both returns around the central recess clear of fittings.
export const drift=x=>(x-85.94)*.0019446
export const banks=[
  {left:84.92,right:98.45,windows:[[84.94,92.422,4],[93.035,98.428,3]]},
  {left:109.83,right:121.94,windows:[[109.85,117.614,4],[118.241,121.92,2]]}
]
export const worktops=banks.flatMap(b=>b.windows)
export const windows=worktops.flatMap(([a,b,count])=>Array.from({length:count},(_,i)=>{
  const span=(b-a)/count, x=a+span*(i+.5)
  return {x,z:-76.919+drift(x),width:span-.116}
}))
// Tray stacks stand in front of the cases, away from the column faces.
// The tape runs across the waiting lanes only, never across a door axis.
export const trayStations=[85.82,91.68,110.93,117.04]
export const queues=[[93.688,95.768,97.848],[119.038,121.118]]
export const specials=[0,4,7,11]
export const servingSolids=[]
const solid=(a,b,z,d,y,h)=>servingSolids.push({
  type:'collider',min:[a,y,z-d/2],max:[b,h,z+d/2]
})
for(const {left:a,right:b} of banks){
 const shift=drift((a+b)/2)
 solid(a,b,-76.496+shift,.90,.001,.938)
 solid(a,b,-76.63+shift,1.135,.901,.966)
 solid(a,b,-76.02+shift,.07,.001,2.655)
 solid(a,b,-76.56+shift,.825,1.972,2.092)
 solid(a,b,-76.36+shift,.04,1.057,2.04)
 for(const x of [a+.11,b-.11])solid(x-.023,x+.023,-76.534+drift(x),.048,.96,2.04)
}
for(const {x,z,width}of windows){
  solid(x-.836,x+.836,-76.672+drift(x),.125,2.172,3.072)
  solid(x-width/2,x+width/2,z,.479,.967,1.133)
  solid(x-width/2,x+width/2,z,.341,1.782,1.999)
  for(const s of [-1,1]){
    const centre=x+width*s*.486
    solid(centre-.014,centre+.014,z+.135,.026,1.12,1.8)
  }
}
for(const x of trayStations){
 const z=-77.592+drift(x)
 solid(x-.497,x+.497,z,.647,.821,.865)
 solid(x-.277,x+.277,z,.439,.863,.957)
 for(const dx of [-.441,.441])for(const dz of [-.27,.27])
   solid(x+dx-.016,x+dx+.016,z+dz,.031,.036,.852)
}
for(const row of queues)for(const lane of [-78.933,-80.433]){
 const z=lane+drift(row[1])
 for(const x of row){
   solid(x-.044,x+.044,z,.088,.012,.945)
   solid(x-.167,x+.167,z,.334,.012,.055)
 }
 solid(row[0],row.at(-1),z,.02,.851,.899)
}
// Strip the old equipment and both sets of queue bases from the baked
// ground-floor columns before adding the new solids. Skip the piers at
// z=-78.15 and the L1 walls at x=100.83,106.46,121.92 and 126.03.
const rectangles=[
 [84.75,100.50,-77.25,-75.75,3.19],
 [106.75,125.75,-77.25,-75.75,3.19],
 [85.15,86.5,-78,-77,1.12],[91.75,93.09,-77.87,-77,1.12],
 [107.25,108.65,-78,-77,1.12],[116.75,118.2,-77.89,-77,1.12],
 [84.75,100.5,-77.75,-77.25,1.114],
 [106.75,125.75,-77.75,-77.25,1.114],
 [94.5,99.5,-80.75,-78.56,1.12],[119.5,124.5,-80.75,-78.55,1.12]
]
export const servingCuts=rectangles.map(([a,b,c,d,h])=>({type:'cut',min:[a,.001,c],max:[b,h,d]}))
// Finish the short wall behind the end case. The open doorway in this wall
// starts further south, at z=-75.4. Its opening and header stay in the shell.
solid(121.833,122.022,-75.871,.908,.001,3.19)
