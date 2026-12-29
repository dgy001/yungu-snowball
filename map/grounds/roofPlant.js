import {siteMesh} from './siteMesh.js'
import {plantBanks,lightStrip} from './roofPlantPlan.js'
import {disc,slab} from './southPlan.js'

export function roofPlant(scene,grain,evening){
  const {solid,box,line,build}=siteMesh(scene,grain,evening)
  const steel='#707c80',snow='#e0e7e6',shadow='#39474c',tin='#abb4b5'
  for(const {x,z,y,w,d,h,n} of plantBanks){
    const top=y+h
    box([x,z],w,d,y-.06,y+.19,steel)
    box([x,z],w-.13,d-.2,y+.188,y+.28,shadow)
    for(let j=0;j<n;j++){
      const a=x+w*((j+.5)/n-.5)
      const facing=j%3?'#c1cacf':'#cecfc8'
      solid(slab([a,z],1.85,1.38),y+.24,top-.074,facing,snow)
      for(const k of [-1,1]){
        const p=z+.693*k
        solid(slab([a+.224*k,p],1.22,.015),y+.365,top-.18,steel,steel,'coil')
        box([a-.61*k,p],.29,.031,top-.414,top-.29,'#3d6573',0,true)
      }
      for(const k of [-1,1]){
        const p=a+.417*k
        solid(disc([p,z],.38,12),top-.08,top,steel,shadow)
        solid(disc([p,z],.105,8),top,top+.008,tin,tin,'wall',true)
        for(const dx of [0,.25,-.25]){
          const l=dx?.27:.38
          line([p+dx,z-l],[p+dx,z+l],.021,top+.005,top+.012,tin,true)
        }
      }
      box([a,z-.623],1.857,.15,top-.074,top-.043,snow)
    }
  }
  const {x,z,y,w,d,h}=lightStrip
  box([x,z],w,d,y-.04,y+.23,'#526167')
  solid(slab([x,z],w-.22,d-.22),y+.228,y+.247,'#98abb1','#a4b4b9','paving')
  for(let i=0;i<=4;i++)box([x+w*(i/4-.5),z],.23,d,y+.227,y+h,steel)
  for(let i=0;i<=2;i++)box([x,z+d*(i/2-.5)],w,.21,y+.228,y+h-.006,steel)
  build()
}
