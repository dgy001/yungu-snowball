import {rainTier,tierHeight} from './rainTerraces.js'
import { sectionData } from './rainSurvey.js'

// The blue courts, green aprons, two banks of terraces and the west ramp
// are one rotated excavation. A ceiling above a point is not its floor.
const width=372, table=new Int16Array(width*340)
const edgeCells=new Uint8Array(table.length)
const origin=61*4+200+968*1200
const bytes=atob(sectionData)
const at=(i)=>bytes.charCodeAt(i)
const signed=(i)=>at(i)<<24>>24
const index=(x,z)=>(Math.round(z*4)+32)*width+Math.round(x*4)-244
for(let i=0;i<bytes.length;i+=8){
  const key=at(i)+256*at(i+1)+65536*at(i+2)+16777216*at(i+3)-origin
  const j=Math.floor(key/1200)*width+key%1200
  table.fill(1+100+signed(i+4),j,j+at(i+7))
}
// Mesh_Access_046 / 052. Guarded service well beyond the south baseline.
// In the same local axes as rainPoint, not an expansion of the blue court.
export const well=[75.224,77.044,54.678,55.898]
function inWell(x,z){
  if(x<67.5||x>69.8||z<63.55||z>65.25)return false
  const u=.99211407*x+.12533826*z,v=.99211407*z-.12533826*x
  return u>well[0]&&u<well[1]&&v>well[2]&&v<well[3]
}
export function rainGrade(x,z){
  if(inWell(x,z))return -1
  if(x<61||x>153.5||z< -8||z>76.5)return
  const i=index(x,z),h=table[i]
  if(edgeCells[i]){
    const n=rainTier(x,z)
    if(n!==undefined)return tierHeight(n)
  }
  if(h)return (1-h)/120
}
export const rainPoint=(u,v)=>[.99211407*u-.12533826*v,.12533826*u+.99211407*v]
// Fill the underside of the existing rim. Otherwise a standing player can
// clip under a planter from below, but gets caught on it halfway up a stair.
function closeRim(updated,survey,key){
  const x=key%1200/4-50,z=Math.floor(key/1200)/4-250
  if(rainGrade(x,z)!==undefined)return
  const col=updated.get(key)??survey(x,z)
  const i=col.findIndex((h,j)=>(j&1)&&h>=-.12)
  if(i<1||col[i-1]>.125||col[i-1]<=-1.65)return
  const next=col.slice()
  next[i-1]=-1.65
  updated.set(key,next)
}
export function restoreRain(updated,survey){
  // Restore the bottom only inside the guard. Do not lower the
  // surrounding footpath, fence or the roof above the well.
  for(let x=67.5;x<69.8;x+=.25)for(let z=63.5;z<=65.25;z+=.25){
    if(!inWell(x,z))continue
    const key=(x+50)*4+(z+250)*4800
    const prev=updated.get(key)??survey(x,z)
    if(!prev.length||prev[0]>1.5)updated.set(key,[-1.5,-1,...prev])
  }
  // The survey stores heights in 1/120 m for the six risers. Obstructions
  // have separate bottom and top heights so throws can pass under cables.
  for(let i=0;i<bytes.length;i+=8){
    const first=at(i)+256*at(i+1)+65536*at(i+2)+16777216*at(i+3)
    const top=-(100+signed(i+4))/120, low=signed(i+5)/8, high=signed(i+6)/8
    const base=[-1.65,top]
    if(high>top+.07){
      if(low<=top+.12)base[1]=high
      else base.push(low,high)
    }
    for(let j=first;j<first+at(i+7);j++){
      const prev=updated.get(j)??survey(j%1200/4-50,Math.floor(j/1200)/4-250)
      let col=base
      for(let k=0;k<prev.length;k+=2){
        if(prev[k+1]<4.1)continue
        if(col===base)col=base.slice()
        const lo=Math.max(3.91,prev[k])
        if(lo<col.at(-1)+.116)col[col.length-1]=Math.max(col.at(-1),prev[k+1])
        else col.push(lo,prev[k+1])
      }
      updated.set(j,col)
      if(top<-.45){
        if(j===first)closeRim(updated,survey,j-1)
        if(j===first+at(i+7)-1)closeRim(updated,survey,j+1)
        closeRim(updated,survey,j-1200)
        closeRim(updated,survey,j+1200)
      }
    }
  }
}

// Refine only survey cells where a bare slab is present. Leave posts,
// retaining walls, the canopy and the net at the north foot untouched.
export function fitRainSteps(jambs,changed,read,protect,cell){
  for(let j=-26;j<=240;j++)for(let i=264;i<=596;i++){
    const x=i/4,z=j/4
    if(x>75&&x<137&&z>8)continue
    const n=rainTier(x,z)
    if(n===undefined&&rainTier(x-.126,z-.126)===undefined&&
       rainTier(x+.126,z+.126)===undefined&&rainTier(x-.126,z+.126)===undefined&&
       rainTier(x+.126,z-.126)===undefined)continue
    const k=cell(x,z),id=index(x,z),g=table[id]
    if(jambs.has(k)||protect(k,-1.66,1.1))continue
    const span=read(x,z)
    if(g){
      if(span[0]!==-1.65||span[1]!==((1-g)/120))continue
    }else if((span[0]!==0&&span[0]!==-1.65)||span[1]!==0)continue
    const other=span.slice(2)
    if(other.length&&other[0]<1.2)continue
    const choices=[]
    function exact(px,pz){
      const r=rainTier(px,pz)
      if(r===undefined)return span
      return choices[r]??=(span[1]===tierHeight(r)?span:[-1.65,tierHeight(r),...other])
    }
    edgeCells[id]=1
    jambs.set(k,exact)
    changed.set(k,exact(x,z))
  }
}
