import {runs} from './arcadeGrade.js'

// The teaching arcade has four shallow, curved falls. The deck below
// them is the car park roof and is not the finished walking surface.
const width=377, height=157, grid=new Uint16Array(width*height)
const src=atob(runs)
let end=0
for(let i=0;i<src.length;i+=3){
  const next=end+src.charCodeAt(i)
  grid.fill(src.charCodeAt(i+1)+256*src.charCodeAt(i+2),end,next)
  end=next
}
if(end!==grid.length)throw Error('Truncated plaza survey')
export function arcadeFloor(x,z) {
  if(x< -8.625||x>=84.625||z< -151.375||z>=-120.625)return
  const depth=grid[(Math.round(z*4)+620)*width+Math.round(x*4)+36]
  if(depth)return -depth*.001
}
// Register exactly one surface on the upper side of the parking deck.
// Keep all the structural spans on either side, including low ledges,
// columns and the real stair to B1. Do not replace hand-edited cells.
export function fitArcade(changed,read,reserved) {
  const memo=new Map()
  for(let i=0;i<grid.length;i++){
    if(!grid[i])continue
    const x=i%width/4-9,z=Math.floor(i/width)/4-155
    const key=(x+50)*4+(z+250)*4800
    if(reserved(key,-.36,.03))continue
    const top=-grid[i]*.001,col=read(x,z)
    let j=0
    while(j<col.length && col[j+1]<top)j+=2
    if(col[j]<=top)continue
    if(!memo.has(col))memo.set(col,new Map())
    const variants=memo.get(col)
    if(!variants.has(top)){
      const prev=col.slice()
      if(j>0 && col[j-1]>=-.82)prev[j-1]=top
      else prev.splice(j,0,top-.005,top)
      variants.set(top,prev)
    }
    changed.set(key,variants.get(top))
  }
}
// The southwestern corner is the stair, not an extension of the plaza.
export const arcadeCut=`
 if(id==0.&&wp.x>=-8.625&&wp.x<84.625&&wp.z>=-151.375&&wp.z< -120.625&&
    !(wp.x>=4.125&&wp.x<9.875&&wp.z>=-123.375))discard;
`
