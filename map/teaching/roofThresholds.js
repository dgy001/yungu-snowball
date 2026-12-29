import {nearGroundDoor} from '../grounds/groundDoors.js'
// RF stair .067 ends over a 23.05 m deck. At .068 both source models
// stop after the matching 400 mm apron, 700 mm above that same deck.
// roofReturn.bin mirrors only .067's four treads and Detail .145 rail
// onto the second apron. No edits to either source or the internal runs.
import {levelPixel} from '../../src/patch.js'
const skew=.0019446
export const roofThresholds=[
  ['courtReturn','中庭西南梯屋面出口',125.474,-67.933,-1],
  ['southReturn','中庭东北梯屋面出口',72.474,-33.516,1]
]
const point=(s,u,v,dir,y)=>{
  u+=s*dir
  return {x:(u-skew*v)/(1+skew*skew),z:(v+skew*u)/(1+skew*skew),y}
}
export const roofDoors=roofThresholds.map(([id,name,u,v,dir])=>({
  id,name,points:[point(-.94,u,v,dir,23.768),point(2.02,u,v,dir,23.068)]
}))

// Keep the walking plane continuous right up to both sides of each
// nosing. The two aprons and the original wall behind them are retained.
export function fitRoofDoors(jambs,changed,read,protect,index){
  for(const [,,u,v,dir] of roofThresholds){
    const at=point(.48,u,v,dir,0)
    for(let i=Math.floor(at.x*4)-8;i<=Math.ceil(at.x*4)+8;i++)
      for(let j=Math.floor(at.z*4)-5;j<=Math.ceil(at.z*4)+5;j++){
        const x=i/4,z=j/4,k=index(x,z)
        if(jambs.has(k)||protect(k,22.8,24.85))continue
        const a=(x+skew*z-u)*dir,b=z-skew*x-v
        if(a< -1.53||a>1.56||Math.abs(b)>1.09)continue
        const original=read(x,z)
        // In both models the clear wall opening is 1.50 m wide,
        // narrowing to 1.428 m at the frame. Some old raster columns
        // clipped the walking width to 1 m. Preserve the original wall
        // outside the opening, the lintel, and everything under RF.
        let threshold
        if(a<.02&&Math.abs(b)<.882){
          const sill=[],frame=[]
          for(let n=0;n<original.length;n+=2){
            const l=original[n],h=original[n+1]
            if(l>25.91){sill.push(l,h);frame.push(l,h);continue}
            if(l<=23.75){
              sill.push(l,Math.min(h,23.75))
              frame.push(l,Math.min(h,23.75))
            }
            if(h>25.91){sill.push(25.91,h);frame.push(25.91,h)}
          }
          function fill(span,h){
            let i=0
            while(i<span.length&&span[i+1]<23.57)i+=2
            if(i<span.length&&span[i]<=23.75)span[i+1]=h
            else span.splice(i,0,23.57,h)
          }
          fill(sill,23.75);fill(frame,25.91)
          threshold=(s,t)=>{
            if(s< -1.39||s>=-.16||t>.75)return null
            if(s<-.60||s>-.40)return t<.714?sill:null
            return t<((s>=-.544&&s<=-.456)?.714:.75)?sill:frame
          }
        }
        // Never open a wall at either end of the roof stair.
        let lo=0,hi=original.length
        while(lo<hi && original[lo+1]<22.75)lo+=2
        while(hi>lo && original[hi-2]>24.85)hi-=2
        if(a<-.42||lo===hi||original[lo]<22.45||original[hi-1]>24.85){
          if(threshold){
            const column=(x,z)=>threshold((x+skew*z-u)*dir,Math.abs(z-skew*x-v))??original
            jambs.set(k,column)
            changed.set(k,column(x,z))
          }
          continue
        }
        const base=original.slice(0,lo),top=original.slice(hi)
        const columns=[]
        for(let step=0;step<=4;step++){
          const h=23.75-step*.175
          const col=[...base,Math.min(original[lo],22.875),h]
          columns.push([...col,...top])
        }
        // The rear of the original rasterised rail extended beyond the
        // mesh at the outer corner. Restore only that strip of roof.
        const outside=dir===1 && a>0 && a<1.26 && Math.abs(b)>.76
          ? columns[4] : original
        const rail=new Map()
        function exact(x,z){
          const s=(x+skew*z-u)*dir,t=Math.abs(z-skew*x-v)
          const portal=threshold?.(s,t)
          if(portal)return portal
          if(s<-.283||s>1.42)return original
          if(t>.95)return s>0?outside:original
          const step=Math.max(0,Math.min(4,Math.floor(s/.28)))
          if(t<.891||t>.94||s<0||s>1.12)return columns[step]
          // Match the 44 mm cap and the three 38 mm posts. Cache in
          // 5 mm slices along the rail, within 2 mm of its sloping top.
          const post=Math.abs(t-.915)<=.0195 && [.14,.42,.98].some(r=>Math.abs(s-r)<.0195)
          const mm=Math.round(s*200),key=mm*16+step*2+Number(post)
          if(!rail.has(key)){
            const cap=24.81-.625*mm/200
            const col=columns[step].slice(0,base.length+2)
            if(post)col[col.length-1]=cap
            else col.push(cap-.044,cap)
            rail.set(key,[...col,...top])
          }
          return rail.get(key)
        }
        jambs.set(k,exact)
        changed.set(k,exact(x,z))
      }
  }
}

// The plan used to sample at the door sill (23.75 m) even outside, so
// most of the lower deck and the path from the stairs were transparent.
export function roofPixel(span){
  for(let i=span.length-1;i>=1;i-=2){
    if(span[i]>24.07)continue
    if(span[i]<22.79)break
    return levelPixel(span,span[i])
  }
  return levelPixel(span,23.75)
}

// Four axial probes alone leave a narrow gap between a 4 cm rail and
// the player's centre. Reserve the swept body radius, not a wall of
// solid material: snowballs can still pass through the actual openings.
export function touchesRoofRail(x,z,y,extra=0){
  if(y<22.76||y>24.76||z< -69.2||z> -32.1)return false
  for(const [,,u,v,dir] of roofThresholds){
    const s=(x+skew*z-u)*dir, t=Math.abs(z-skew*x-v)
    if(s<-.206-extra||s>1.326+extra||Math.abs(t-.917)>.207+extra)continue
    const cap=24.81-Math.max(0,Math.min(s,1.12))*.625
    if(y<cap && y+1.02>cap-1.063)return true
  }
  return false
}

// A 34 m/s snowball can skip over a 38 mm post between ordinary map
// samples. Narrow ground door leaves and roof rails also need finer steps.
export function throwSpacing(x,y,z){
  if(nearGroundDoor(x,y,z))return .036
  if(z< -160.6&&z> -164.5&&x>81&&x<85&&y> -3.5&&y<1.6)return .055
  if(y>21.9 && y<26.3 && (
    (Math.abs(x-125)<2 && Math.abs(z+67.69)<2.4)||
    (Math.abs(x-73.1)<2 && Math.abs(z+33.37)<2.4)))return .055
  return .22
}
export function hitsRoofRail(x,y,z,r){
  if(y<23.07||y>24.97||z< -69||z> -32)return false
  for(const [,,u,v,dir] of roofThresholds){
    const s=(x+skew*z-u)*dir,d=Math.abs(Math.abs(z-skew*x-v)-.915)
    if(d>.025+r||s< -r||s>1.12+r)continue
    const cap=24.81-.625*Math.min(1.12,Math.max(0,s))
    if(y>cap+.075+r)continue
    if(y>cap-.044-.07-r)return true
    for(const j of [0,1,3]){
      const ds=Math.max(0,Math.abs(s-(.14+.28*j))-.019)
      if(ds*ds+Math.max(0,d-.019)**2<=r*r && y>23.75-j*.175-.07-r)return true
    }
  }
  return false
}
