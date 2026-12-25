import { centreline } from './promenade.js'

// Half the span of the recovered deck sections, in millimetres. The
// cross slope stays level but the deck widens and the sections skew.
const offset = [
  [-156,1456],[-156,1460],[-154,1465],[-149,1470],[-141,1477],[-131,1484],[-118,1493],
  [-104,1503],[-86,1513],[-67,1523],[-45,1535],[-22,1548],[4,1560],[31,1573],
  [60,1586],[90,1599],[120,1613],[153,1627],[185,1640],[218,1654],[251,1668],
  [284,1682],[316,1697],[347,1711],[376,1725],[405,1740],[432,1754],[458,1769],
  [482,1782],[504,1796],[525,1808],[544,1819],[562,1830],[579,1839],[595,1847],
  [609,1854],[621,1859],[632,1864],[642,1867],[651,1869],[658,1870],[664,1870],
  [668,1871],[672,1869],[674,1867],[674,1865],[674,1862],[673,1858],[669,1854],
]
export const sides=[-1,1].map(sign=>centreline.map(([x,y,z],i)=>{
  const [u,v]=offset[i]
  return [x+sign*u*.001,y,z+sign*v*.001]
}))
export const arc=[0]
export const fins=[], balustrade=[]
for(let i=1;i<centreline.length;i++) {
  const [a,b,c]=centreline[i-1],[d,e,f]=centreline[i]
  arc.push(arc.at(-1)+Math.hypot(d-a,e-b,f-c))
  for(const [s,edge] of sides.entries()){
    const [x,y,z]=edge[i-1],[u,h,w]=edge[i]
    const dx=u-x,dz=w-z,l=Math.hypot(dx,dz),theta=-Math.atan2(dz,dx)
    const nx=-dz/l*(s?1:-1),nz=dx/l*(s?1:-1)
    const at=(t,step)=>[x+dx*t+nx*step,y+(h-y)*t,z+dz*t+nz*step]
    // Outboard fins rise above the existing handrail (flight film 4:50).
    const n=Math.round(l/.144)
    for(let k=0;k<n;k++)fins.push([...at((k+.5)/n,.104),theta])
    // The gap is smaller than a snowball. Voxelize the sloped rail alone
    // so people and thrown balls can still pass beneath it, over the ice.
    const count=Math.ceil(l/.085)
    for(let k=0;k<count;k++){
      const A=at(k/count,.097),B=at((k+1)/count,.097)
      const lo=A.map((v,j)=>Math.min(v,B[j])-(j===1?.018:.038))
      const hi=A.map((v,j)=>Math.max(v,B[j])+(j===1?1.488:.038))
      balustrade.push({type:'collider',min:lo,max:hi})
    }
  }
}
// Only tag triangles whose three vertices belong to the deck. The path
// on the east bank shares this finish and must retain its own UVs.
export function deckCoordinates(position,finish){
  const uv=new Float32Array(position.length/3*2)
  for(let j=0;j<position.length/3;j+=3){
    if(finish[4*j]!==12)continue
    for(let k=j;k<j+3;k++){
      const x=position[3*k],z=position[3*k+2]
      let found=false
      for(const [s,line] of sides.entries()){
        const i=line.findIndex(p=>Math.abs(p[0]-x)<.004&&Math.abs(p[2]-z)<.004)
        if(i<0)continue
        const [a,,c]=centreline[i],p=centreline[Math.max(0,i-1)],q=centreline[Math.min(i+1,line.length-1)]
        const adjust=((x-a)*(q[0]-p[0])+(z-c)*(q[2]-p[2]))/Math.hypot(q[0]-p[0],q[2]-p[2])
        uv[k*2]=10+arc[i]+adjust
        uv[k*2+1]=s?1:-1
        found=true
        break
      }
      if(!found){
        uv.fill(0,j*2,j*2+6)
        break
      }
    }
  }
  return uv
}
