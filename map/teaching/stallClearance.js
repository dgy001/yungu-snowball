// The model has 0.60 m cubicle openings. On a 0.25 m grid the two jambs
// sometimes occupy all but one column. Preserve sub-cell boundaries only
// here, with the same spans for movement, sight lines and projectiles.
import { edits, pointOf } from '../../src/patch.js'
import { stories, cubicles, local } from './washPlan.js'
import { stallBays } from './surveyFittings.js'

// First bay in each row and offset of clear centre from the cistern axis.
// Measured by casting at 2 mm intervals from 0.14 m to 1.784 m above floor.
const rows = [
  [0,.051],[12,-.067],[24,-.087],[32,.007],[40,-.023],[50,.021],
  [54,-.029],[58,-.014],[64,-.007],[69,-.079],[72,-.019],[74,-.073],
  [84,.093],[90,.063],[94,-.135],[95,.14],[96,-.073],[101,.093],
]
export const thresholds = stallBays.map(([j,,,front])=>{
  const [f,x,z,q]=cubicles[j]
  const offset=rows.findLast(([start])=>start<=j)[1]
  const [u,v]=local(x,z,q,-front,offset)
  return {x:u,z:v,y:Math.round(stories[f]*8)/8,q}
})

export function fitThresholds(changed,read,authorEdits) {
  const cells=new Map()
  function rectangle(p,a,b,c,d,type) {
    const [x,z]=local(p.x,p.z,p.q,-a,c),[u,v]=local(p.x,p.z,p.q,-b,d)
    const left=Math.min(x,u), right=Math.max(x,u), north=Math.min(z,v), south=Math.max(z,v)
    const inside=(x,z)=>x>=left && x<=right && z>=north && z<=south
    for(let i=Math.ceil(left*4-.5);i<=Math.floor(right*4+.5);i++){
      for(let j=Math.ceil(north*4-.5);j<=Math.floor(south*4+.5);j++){
        const key=i+200+(j+1000)*1200
        if(authorEdits(key,p.y,p.y+1.875))continue
        if(!cells.has(key))cells.set(key,[])
        cells.get(key).push({
          inside,op:{type,min:[i/4,p.y,j/4],max:[i/4,p.y+(type==='cut'?1.875:1.75),j/4]}
        })
      }
    }
  }
  for(const p of thresholds) {
    rectangle(p,-.516,.316,-.296,.296,'cut')
    // Cover the measured returns. The normal depth also absorbs a 22 cm
    // projectile sub-step. Neither strip projects into the clear opening.
    rectangle(p,-.109,.121,-.379,-.296,'collider')
    rectangle(p,-.109,.121,.296,.379,'collider')
  }
  const detail=new Map()
  for(const [key,list] of cells){
    const [cx,cz]=pointOf(key), base=read(cx,cz), variants=[base]
    const at=(x,z)=>{
      let mask=0
      for(let i=0;i<list.length;i++)if(list[i].inside(x,z))mask|=1<<i
      if(!variants[mask]){
        const ops=list.filter((_,i)=>mask & (1<<i)).map(r=>r.op)
        variants[mask]=edits(ops,()=>base).get(key)
      }
      return variants[mask]
    }
    // The map texture is a centre sample. The actor can stand off-centre.
    changed.set(key,at(cx,cz))
    detail.set(key,at)
  }
  return detail
}
