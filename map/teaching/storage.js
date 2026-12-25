import {addedBanks,bankLayout} from './hallStorage.js'
import {roomUses} from './roomUse.js'
import { caseRuns, replaced } from './storagePlan.js'
import { stories, local } from './washPlan.js'

// Recessed shelves in classrooms, closed three-high banks across the hall
// and low cupboard doors below the teaching-side window have different depths.
export const sizes={
  cubby:[.428,.443,1.482],
  bank:[.435,.46,1.642],
  sill:[.46,.403,.818],
}
const shifted=new Map(replaced.map(([f,i,j,k])=>[1000000*f+1000*i+j,k]))
export function keepItem(f,i,j,kind){
  return shifted.get(1000000*f+1000*i+j)!==kind
}
export function volume(out,x,y,z,q,u,v,w,d,a,b) {
  const [cx,cz]=local(x,z,q,u,v)
  const rx=(q%2?d:w)*.5,rz=(q%2?w:d)*.5
  out.push({type:'collider',min:[cx-rx,y+a,cz-rz],max:[cx+rx,y+b,cz+rz]})
}
export const allStorage=[...caseRuns,...addedBanks.map(row=>['bank',...row,0])]
export function runSize(kind,f,i,x,n){
  if(kind!=='bank')return sizes[kind]
  return [.435,.46,bankLayout(f,i,x,n).height]
}
export function storageSolids(){
  const out=[]
  for(const [kind,f,i,x,z,q,count] of allStorage){
    if(roomUses.has(1000*f+i))continue
    const [pitch,d,h]=runSize(kind,f,i,x,count),y=stories[f]
    volume(out,x,y,z,q,d/2,0,d,pitch*count+.032,0,h)
  }
  return out
}
export function cases(stage,register){
  for(const [kind,f,i,x,z,q,count,v] of allStorage){
    if(roomUses.has(1000*f+i))continue
    const [pitch,d,h]=runSize(kind,f,i,x,count),y=stories[f]
    if(register){
      const [a,b]=local(x,z,q,d/2,0)
      register(a,y,b,q,d,pitch*count)
      continue
    }
    const width=pitch*count
    stage('caseBack',0,x,y,z,q,h,d,width)
    for(const sign of [-1,1]){
      const [a,b]=local(x,z,q,0,sign*(width+.015)*.5)
      stage('caseEdge',0,a,y,b,q,h,d)
    }
    if(kind==='bank'){
      // One supporting frame per original module. The shorter banks have
      // more columns, maintaining capacity without hiding the window.
      const {low,columns,pitch:span}=bankLayout(f,i,x,count)
      for(let j=0;j<count;j++){
        const [a,b]=local(x,z,q,0,(j+.5-count*.5)*pitch)
        stage('bank',Number(low),a,y,b,q,h)
      }
      for(let j=0;j<columns;j++){
        const [a,b]=local(x,z,q,0,(j+.5-columns*.5)*span)
        stage('letterDoor',Number(low),a,y,b,q,low?1:h/1.642,1,span)
      }
      continue
    }
    for(let j=0;j<count;j++){
      const [a,b]=local(x,z,q,0,(j+.5-count*.5)*pitch)
      const id=kind==='sill'?(j+v)%3:(j*7+f*3+i+v+(j>4?1:0))%6
      stage(kind,id,a,y,b,q)
    }
  }
}
