// Mobile white double desks, as seen in the school's exchange week film.
// Retain rows for a lesson, face pairs for group work, or pair one side for
// a workshop. These are reversible setups, not assignments to real classes.
// The key is the storey and survey id. No pupil or classroom number is stored.
const groups=new Set([0,3,29,32,1077,1079,2009,2014,2086,2088,2107,3038,3041,3056,3058,4016,4019,4049])
const mixed=new Set([1,28,1078,1080,2010,2087,2105,2109,3039,3042,3055,4017,4020,4050])
export function arrangeTables(f,i,items) {
  const id=f*1000+i
  if(!groups.has(id)&&!mixed.has(id))return items
  const placement=items.slice()
  const doubles=items.map((p,j)=>({p,j})).filter(e=>e.p[0]==='pupil')
  const center=doubles.reduce((sum,{p})=>sum+p[2],0)/doubles.length
  const seen=new Set()
  const sign=doubles[0].p[3]===0?1:-1
  const side=(i+f)%2?1:-1
  // Each pair stays inside the footprint of the two original desks and
  // chairs. Keep the full cross-aisle, the seats and both door approaches.
  doubles.sort((a,b)=>(a.p[1]-b.p[1])*sign*side)
  for(const {p:[,x,z,q],j} of doubles){
    if(seen.has(j)||mixed.has(id)&&(z-center)*side<0)continue
    const other=doubles.find(({p:[,u,v,r],j:k})=>
      !seen.has(k)&&r===q&&Math.abs(z-v)<.025&&(u-x)*side*sign>1.2&&(u-x)*side*sign<1.87)
    if(!other)continue
    const a=(x+other.p[1])/2,b=(z+other.p[2])/2
    const left=side===1?j:other.j, right=side===1?other.j:j
    // 59 cm deep top, offset 19 cm from the seat origin, 8 mm joint.
    placement[left]=['pupil',a-sign*.489,b,q]
    placement[right]=['pupil',a+sign*.489,b,(q+2)%4]
    seen.add(j);seen.add(other.j)
  }
  return placement
}
