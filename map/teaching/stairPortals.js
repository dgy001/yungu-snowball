// Local U,V centre of the underside of each frame, sill, clear width,
// direction of crossing (1 is north/south). Measured from Frame_Geometry
// in CampusScene, then checked against ygmodel and the rendered game at
// seven heights on both approaches. RF has a separate stepped sill.
const frames = [
  // Floor at -4.3 m
  [23.1242, -98.3829, -4.3, 1.428, 1],
  [7.7742, -118.9829, -4.3, 1.128, 1],
  [5.7242, -123.1829, -4.3, 1.428, 1],
  [36.6742, -102.1039, -4.3, 1.428, 0],
  [35.0742, -101.1329, -4.3, 1.428, 1],
  [48.5242, -97.9829, -4.3, 0.928, 1],
  [48.7742, -100.6829, -4.3, 0.928, 1],
  [46.9242, -99.3329, -4.3, 1.128, 0],
  [36.6742, -118.7119, -4.3, 1.428, 0],
  // Floor at -5.8 m
  [75.9743, -74.0828, -5.8, 1.098, 0],
  [74.4743, -70.6828, -5.8, 0.928, 1],
  [75.9743, -72.0828, -5.8, 0.928, 0],
  // Floor at -4.3 m
  [71.3743, -94.9829, -4.3, 1.728, 1],
  // Floor at -5.8 m
  [125.9744, -29.9827, -5.8, 1.728, 0],
  [125.9744, -27.4327, -5.8, 1.428, 0],
  [127.2244, -66.8828, -5.8, 1.428, 1],
  // Floor at 0 m
  [13.3742, -121.8829, 0.0, 1.728, 0],
  [11.9742, -118.9829, 0.0, 0.928, 1],
  [9.8242, -123.5829, 0.0, 1.728, 1],
  [-8.4259, -158.383, 0.0, 1.728, 0],
  [58.7743, -91.0829, 0.0, 1.728, 0],
  [34.9242, -100.2329, 0.0, 0.928, 1],
  [33.8742, -99.4329, 0.0, 1.128, 0],
  // The paired theatre frames retain 1.70 m of shared clearance.
  [61.0743, -103.0829, 0.0, 1.7, 0],
  [64.8743, -103.0829, 0.0, 1.7, 0],
  [61.0743, -117.7329, 0.0, 1.728, 0],
  [64.8743, -117.7329, 0.0, 1.728, 0],
  [81.3243, -22.6827, 0.0, 1.428, 1],
  [83.1743, -165.583, 0.0, 1.128, 1],
  [75.5743, -161.933, 0.0, 1.428, 0],
  [134.7744, -35.0827, 0.0, 1.728, 0],
  [134.7744, -29.7327, 0.0, 1.428, 0],
  [134.7744, -31.4327, 0.0, 1.428, 0],
  [125.2744, -31.1327, 0.0, 0.928, 1],
  [118.2244, -31.1327, 0.0, 0.928, 1],
  [134.7744, -67.9828, 0.0, 1.728, 0],
  [134.7744, -69.9828, 0.0, 1.728, 0],
  [127.2744, -61.1828, 0.0, 0.928, 1],
  // Floor at 5.8 m
  [69.0743, -160.1215, 5.8, 0.805, 0],
  [128.3744, -33.8827, 5.8, 1.098, 0],
  [124.8244, -32.7827, 5.8, 1.428, 1],
  [129.2744, -64.4328, 5.8, 0.928, 0],
  // Floor at 10.1 m
  [13.3742, -120.6829, 10.1, 1.682, 0],
  [13.3742, -122.2714, 10.1, 0.805, 0],
  [12.6742, -124.6829, 10.1, 1.428, 0],
  [69.0743, -160.1215, 10.1, 0.805, 0],
  [125.5744, -65.2328, 10.1, 1.39, 0],
  // Floor at 14.4 m
  [13.7742, -120.1229, 14.4, 1.428, 0],
  // Narrower between the fitted posts on the fourth floor.
  [57.5993, -204.0831, 14.4, 1.58, 1],
  [58.7743, -204.8831, 14.4, 0.928, 0],
  [69.0743, -160.1215, 14.4, 0.805, 0],
  [125.3744, -65.2328, 14.4, 1.39, 0],
  // Floor at 18.7 m
  [125.5744, -65.1328, 18.7, 1.098, 0],
]

const skew=.0019446
// Replace only the height of the opening. Keep the slab, the wall above
// the lintel and every other storey in this column.
function shape(base,floor,top,detail){
  const next=[]
  function add(lo,hi){
    if(next.length&&next.at(-1)>=lo)next[next.length-1]=Math.max(next.at(-1),hi)
    else next.push(lo,hi)
  }
  for(let i=0;i<base.length&&base[i]<=floor;i+=2)
    add(base[i],Math.min(floor,base[i+1]))
  if(detail===2)add(floor,top+.036)
  else if(detail===1)add(top,top+.036)
  for(let i=0;i<base.length;i+=2)
    if(base[i+1]>=top)add(Math.max(base[i],top),base[i+1])
  return next
}
export function fitStairPortals(jambs,changed,read,protectedSpan,index){
  for(const [u,v,y,width,q]of frames){
    const x0=(u-skew*v)/(1+skew*skew),z0=(v+skew*u)/(1+skew*skew)
    const half=width/2,head=y+2.164,floor=Math.round(y*8)/8
    // A shallow 36 mm jamb must not occupy the whole 250 mm cell.
    const dx=q ? half+.04 : .66, dz=q ? .66 : half+.04
    for(let i=Math.round((x0-dx)*4);i<=Math.round((x0+dx)*4);i++)
      for(let j=Math.round((z0-dz)*4);j<=Math.round((z0+dz)*4);j++){
        const x=i/4,z=j/4,k=index(x,z)
        if(protectedSpan(k,floor+.065,head-.01))continue
        const earlier=jambs.get(k),base=read(x,z),cache=new WeakMap()
        function column(x,z){
          const col=earlier?earlier(x,z):base
          const a=Math.abs(x+z*skew-u),b=Math.abs(z-x*skew-v)
          const s=q?b:a,t=q?a:b
          // Finish the entire end cell. The last supported point is less than
          // 0.92 m from the centre on each side. All three sources are
          // clear for at least 1.04 m here. Ending on a subcell boundary
          // left a narrow false wall between two open navigation cells.
          if(t>half+.036)return col
          const post=s<=.044&&t>=half
          if(!post&&t>=half)return col
          const detail=post?2:s<=.044?1:0
          let variants=cache.get(col)
          if(!variants){variants=[];cache.set(col,variants)}
          return variants[detail]??=shape(col,floor,head,detail)
        }
        jambs.set(k,column)
        changed.set(k,column(x,z))
      }
  }
}
