import { centreline, sourceLine, sourceEdges, edges, onSite } from './promenade.js'
export const sides=edges
export const arc=[0]
export const fins=[]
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
    // Contact with the two rails uses the same ruled surface in promenade.js.
  }
}
// Assign UVs in model space before positioning the assembled bridge.
const lengths=[0]
for(let i=1;i<sourceLine.length;i++){
  const [x,y,z]=sourceLine[i], [a,b,c]=sourceLine[i-1]
  lengths.push(lengths.at(-1)+Math.hypot(x-a,y-b,z-c))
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
      for(const [s,line] of sourceEdges.entries()){
        const i=line.findIndex(p=>Math.abs(p[0]-x)<.004&&Math.abs(p[2]-z)<.004)
        if(i<0)continue
        const [a,,c]=sourceLine[i],p=sourceLine[Math.max(0,i-1)],q=sourceLine[Math.min(i+1,line.length-1)]
        const adjust=((x-a)*(q[0]-p[0])+(z-c)*(q[2]-p[2]))/Math.hypot(q[0]-p[0],q[2]-p[2])
        uv[k*2]=10+lengths[i]+adjust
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

// The old landing uses the same plank finish as the span. Its two
// triangles extend beyond the last surveyed pair, overlapping the new walk.
const end=Math.max(...sourceEdges.map(edge=>edge.at(-1)[0]))
export const oldApron=(p,i)=>Math.max(p[i],p[i+3],p[i+6])>end+.01

// Leave independent paths in place. Only the steel, rails and timber
// between the two abutments move together.
export function placeBoardwalk(position,finish,colours) {
  const uv=deckCoordinates(position,finish)
  for(let i=0;i<position.length;i+=3){
    const type=finish[4*i/3]
    if(type===10 && colours[i]!==43)continue
    const [x,z]=onSite(position[i],position[i+2])
    position[i]=x
    position[i+2]=z
  }
  return uv
}
