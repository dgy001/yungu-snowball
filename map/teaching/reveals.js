// All three 1 cm sections agree. Keep the door posts and wall behind
// each turn. A cell straddling the return must not become a whole wall.
// [left,north,right,south, ...finished floor heights in eighth metres]
import {pointOf,edits} from '../../src/patch.js'
const clearance=[
  // 1F court. The two faces are 72 cm apart at z = -203.48.
  [52.82,-203.834,53.42,-203.126,0],
  // 2F south link. Left return ends at x=124.178.
  [124.184,-32.99,124.91,-32.18,5.75],
  // West end of the ground floor lobby, x = 71.94.
  [71.975,-36.78,72.59,-36.10,0],
  // The back wall of these four turns begins 85–90 cm past the centre.
  [-3.19,-212.98,-2.928,-212.34,10.125],
  [129.79,-41.19,130.077,-40.55,10.125,14.375,18.75]
]
export function fitReveals(jambs,changed,read,patched){
  for(const [l,t,r,b,...floors] of clearance){
    for(let i=Math.round(l*4);i<=Math.round(r*4);i++){
      for(let j=Math.round(t*4);j<=Math.round(b*4);j++){
        const key=i+200+(j+1000)*1200
        const [u,v]=pointOf(key),base=read(u,v)
        const ops=floors.filter(y=>!patched(key,y,y+2.125)&&
          base.some((a,n)=>!(n%2)&&a<y+2.125&&base[n+1]>y))
          .map(y=>({type:'cut',min:[u,y,v],max:[u,y+2.125,v]}))
        if(!ops.length)continue
        const prev=jambs.get(key)
        const clipped=new Map()
        function at(x,z){
          const col=prev?prev(x,z):base
          if(x<l||x>r||z<t||z>b)return col
          if(!clipped.has(col))clipped.set(col,edits(ops,()=>col).get(key))
          return clipped.get(col)
        }
        changed.set(key,at(u,v))
        jambs.set(key,at)
      }
    }
  }
}
