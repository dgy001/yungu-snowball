import {cabinetRuns} from './cabinetRuns.js'
import {stories,local} from './washPlan.js'
import {roomUses} from './roomUse.js'
import {volume} from './storage.js'

// Unbroken worktop at 0.92 m. Where the run ends at a pillar, a shallow
// end cupboard replaces the open recess. Never infer a wall from a room ID.
export const ends=cabinetRuns.flatMap(([f,i,x,z,q,width,kind])=>{
  if(roomUses.has(f*1000+i))return []
  const variant=kind==='overhead'?2:kind==='archive'?3:width<1.05?1:0
  const n=Math.max(1,Math.round(width/.472)),step=width/n
  // L1 North C04 and Middle C05 have a second door beside a return.
  const depthScale=f===0&&(i===3&&kind==='counter'||i===32&&kind==='supplies')?.82:1
  return [{f,i,x,z,q,width,n,step,variant,kind,depthScale}]
})
export function stageReturns(stage,contact){
  for(const {f,x,z,q,width,n,step,variant:v,depthScale} of ends){
    const y=stories[f]
    if(contact){
      if(v<2){
        const d=(v===0?.489:.427)*depthScale
        const [a,b]=local(x,z,q,d/2,0)
        contact(a,y,b,q,d,width)
      }
      continue
    }
    stage('returnBay',v,x,y,z,q,1,depthScale,width)
    for(let j=0;j<n;j++){
      const [a,b]=local(x,z,q,0,step*(j+.5-.5*n))
      stage('returnUnit',v,a,y,b,q,1,depthScale,step)
    }
  }
}
export function returnVolumes(fine){
  const all=[]
  for(const {f,x,z,q,width,variant:v,depthScale}of ends){
    const add=(d,lo,hi)=>volume(fine&&depthScale!==1?fine:all,x,stories[f],z,q,d*depthScale/2,0,d*depthScale,width,lo,hi)
    if(v===1){add(.429,0,2.44);continue}
    if(v===0)add(.49,0,.923)
    const floor=v===3?1.611:v===2?.948:.923
    if(v!==3)add(.028,floor,1.573)
    add(.359,v===3?floor:1.573,2.44)
  }
  return all
}

const veneer='#e5c698', edge='#f6dfb9', lining='#786754', dark='#393934'
export function returnParts(type,v,{box,detail}){
  // Full-run parts use the whole clear span. Fronts are instanced at the
  // width of each actual door to avoid stretched seams or random last cuts.
  if(type==='returnBay'){
    const top=v===1?.43:.36
    if(v===0||v===1){
      const d=v===0?.446:.413,h=v===0?.889:2.416
      box('#786555',.192,.041,0,.36,.082,.992,1)
      box(lining,d*.49,(h+.077)/2,0,d*.976,h-.077,.999,1)
      if(v===0){
        box('#44433b',.244,.896,0,.489,.041,1)
        box('#746b5f',.244,.92,0,.486,.007,1)
        box('#cfc5ad',.488,.9,0,.006,.006,1,5)
      }
    }
    if(v!==1){
      const h=v===3?1.611:1.573
      box(lining,.165,(2.417+h)/2,0,.327,2.417-h,.996,1)
      box('#edd4ae',.175,h+.012,0,.35,.024,1,1)
      if(v!==3){
        const lo=v===2?.948:.924
        box('#928c81',.016,(lo+h)/2,0,.028,h-lo,1,2)
        box('#726d63',.031,lo+.032,0,.017,.061,.999,5)
        box('#afa388',.165,h-.012,0,.122,.023,.906,5)
        box('#fff2d1',.166,h-.024,0,.099,.007,.895,3)
        detail(true)
        box('#eae8dc',.037,lo+.214,.294,.019,.088,.106)
        for(const s of [-1,1]){
          box('#464546',.048,lo+.211,.294+.025*s,.004,.022,.005)
          box('#464546',.048,lo+.217,.294+.025*s+.014,.004,.017,.004)
        }
        detail(false)
      }
    }
    box(edge,top/2,2.428,0,top,.024,1,1)
    return
  }
  const face=(x,lo,hi,lower=false)=>{
    box(veneer,x-.011,(lo+hi)*.5,0,.022,hi-lo,.987,1)
    box('#b7986d',x-.007,lo+.004,0,.017,.008,.987,1)
    box(edge,x+.001,hi-.005,0,.003,.007,.973,1)
    detail(true)
    const h=lower?hi-.056:lo+.052
    box(dark,x+.002,h,-.258,.004,.015,.304)
    box('#cbb796',x+.004,h-.009,-.258,.004,.004,.299,5)
    detail(false)
  }
  if(v===1){
    face(.428,.083,1.55,true)
    face(.428,1.56,2.415)
  }else{
    if(v===0)face(.463,.082,.875,true)
    face(.353,v===3?1.63:1.594,2.415)
  }
}
