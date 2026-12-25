// Query all solids that can meet a 50 cm radius at this point. The objects
// themselves are shared so the sampled floor underneath a prop stays current.
export function obstacleLookup(items) {
  const stride=64, bins=new Map(), empty=[]
  for(const item of items) {
    const {x,z}=item, r=item.r+.501
    for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++){
      for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++){
        const k=j*stride+i
        if(!bins.has(k))bins.set(k,[])
        bins.get(k).push(item)
      }
    }
  }
  return (x,z)=>bins.get(Math.floor(x/8)+Math.floor(z/8)*stride)??empty
}
