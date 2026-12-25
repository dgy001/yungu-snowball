// The mesh of a portable goal is finer than the 25 cm collision raster.
// Follow the sloping rear net and the two cheeks, leaving the mouth open.
// All measurements are in world space after the pitch alignment.
export const netting = []
for (const side of [-1,1]) {
  for (const [left,right,full] of [[-9.03,-6.27,false],[3.2,7.8,true],[17.27,20.03,false]]) {
    const profile = full
      ? [[36.4,.06],[36.2,.85],[35.8,1.6],[35.5,2.14]]
      : [[35.85,.06],[35.68,.85],[35.28,1.6],[35.23,1.76]]
    const add=(x0,x1,z0,z1,a,b)=>netting.push({
      type:'collider', min:[x0,a,side>0?z0:-z1],max:[x1,b,side>0?z1:-z0]
    })
    for (let i=1;i<profile.length;i++){
      const [z0,h0]=profile[i-1], [z1,h1]=profile[i]
      const count=Math.ceil((h1-h0)*8)
      for(let j=0;j<count;j++){
        const at=t=>z0+(z1-z0)*t/count
        const height=t=>h0+(h1-h0)*t/count
        add(left,right,at(j+1),at(j),height(j),height(j+1))
      }
      for (const x of [left,right]) add(x-.02,x+.02,34.7,z0,h0,h1)
    }
    const [z,h]=profile.at(-1)
    add(left,right,34.7,z,h-.025,h+.025)
  }
}
