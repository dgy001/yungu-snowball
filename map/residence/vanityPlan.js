import {residenceHeights} from './floors.js'
import {edits,pointOf} from '../../src/patch.js'

// Cabinet centre, outward angle and width. For each opposite 78 mm
// partition the last row is [fixed end, door end, clear jamb offsets].
// Each pair of corners is (x,z). The clear width is between .91 and .97m.
export const cabinets=[
  [161.2353,26.8107,0.551416,2.0973,[161.024,28.96,161.901,28.389,0.0335,0.9535]],
  [165.2381,34.2819,-2.457383,2.1335,[163.484,33.55,164.321,32.903,0.0449,0.9636]],
  [169.476,40.0315,0.794573,2.1575,[170.475,42.847,171.197,42.049,0.0322,0.9838]],
  [176.8126,47.1261,-2.190299,2.1816,[174.101,46.353,174.765,45.498,0.0306,0.99]],
  [177.0837,47.3377,0.956377,2.1814,[178.563,49.846,179.154,48.934,0.0292,0.9952]],
  [184.851,52.2927,-2.044237,2.1893,[182.799,52.495,183.321,51.538,0.0277,0.9972]],
  [185.156,52.4483,1.102422,2.1891,[186.2,54.227,186.666,53.242,0.0279,0.9974]],
  [193.3386,55.6996,-1.904659,2.1832,[190.833,56.094,191.224,55.079,0.0283,0.9942]],
  [193.6684,55.7972,1.241659,2.182,[195.467,57.457,195.782,56.42,0.0304,0.991]],
  [202.8732,57.5628,-1.755805,2.1615,[200.416,58.407,200.65,57.355,0.0319,0.9855]],
  [210.6497,57.7483,1.506007,2.135,[212.882,58.703,212.913,57.645,0.044,0.9631]],
  [219.6547,56.5578,-1.493227,2.0966,[218.04,57.993,217.987,56.947,0.0328,0.9413]],
]
export function fitVanityWalls(jambs,changed,baseColumn,reserved){
 const floors=residenceHeights.slice(1)
 for(const [,,,,[u,v,x,z,lo,hi]]of cabinets){
   const w=Math.hypot(x-u,z-v),dx=(x-u)/w,dz=(z-v)/w
   for(let i=Math.floor((x-1.6)*4);i<=(x+1.6)*4;i++)
     for(let j=Math.floor((z-1.6)*4);j<=(z+1.6)*4;j++){
       const key=i+200+(j+1000)*1200
       if(jambs.has(key))continue
       const [a,b]=pointOf(key)
       if(Math.abs((a-x)*dz-(b-z)*dx)>.587)continue
       const writable=floors.filter(h=>!reserved(key,h,h+2.75))
       if(!writable.length)continue
       const base=baseColumn(a,b)
       function change(type){
         return edits(writable.map(h=>{
           const y=Math.round(h*8)/8
           return {type,min:[a,y,b],max:[a,y+(type==='cut'?2.056:2.712),b]}
         }),()=>base).get(key)
       }
       let open,wall
       function at(cx,cz){
         const offset=(cx-x)*dx+(cz-z)*dz
         const t=Math.abs((cx-x)*dz-(cz-z)*dx)
         if(t<.386&&offset>=lo+.01&&offset<hi-.01)return open??=change('cut')
         if(t<.114&&offset>= -w-.046&&offset<lo+.01)return wall??=change('collider')
         return base
       }
       const col=at(a,b)
       if(col!==base)changed.set(key,col)
       jambs.set(key,at)
     }
 }
}

// An exact jamb can run diagonally between two cardinal radius probes.
// Exclude the very tip of a partition from the shared route graph.
const tips=new Map()
for(const [,,,,[u,v,x,z]]of cabinets){
  const w=Math.hypot(x-u,z-v)
  for(const s of [-w,0]){
    const a=x+s*(x-u)/w,b=z+s*(z-v)/w
    for(let i=Math.floor(a-.26);i<=a+.26;i++)for(let j=Math.floor(b-.26);j<=b+.26;j++){
      const k=i+256*j
      if(!tips.has(k))tips.set(k,[])
      tips.get(k).push([a,b,s===0?.258:.211])
    }
  }
}
export function clipsCorner(x,z){
  const pts=tips.get(Math.floor(x)+256*Math.floor(z))
  return !!pts&&pts.some(([a,b,r])=>(x-a)**2+(z-b)**2<r**2)
}
