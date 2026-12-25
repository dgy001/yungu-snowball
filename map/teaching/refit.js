// Suppress only the complete CAD blocks seen in the source. They are split
// across the base shell and detail layers. Matching just one layer leaves a
// dark triangle across the opening. Ignore incomplete sets on other assets.
import { fixtures } from './fixtureRows.js'
const near = x=>Math.floor((x+10)*2)
const key=(x,z)=>near(x)+512*near(z)
export function refitPorcelain(root) {
  const boxes=fixtures.map(([f,x,z,q])=>{
    const [a,b]=[[1,0],[0,1],[-1,0],[0,-1]][q]
    const u=x-a*.18,v=z-b*.18,y=f*5.8+.635
    const w=q%2?.208:.184,d=q%2?.184:.208
    return {u,v,y,w,d,faces:[]}
  })
  const cells=new Map()
  for(const r of boxes){
    for(let i=near(r.u-r.w);i<=near(r.u+r.w);i++)for(let j=near(r.v-r.d);j<=near(r.v+r.d);j++){
      const k=i+512*j
      if(!cells.has(k))cells.set(k,[])
      cells.get(k).push(r)
    }
  }
  root.traverse(m=>{
    if(!m.isMesh||!/^Campus(?:0|20[13]|Details)/.test(m.name))return
    const g=m.geometry,p=g.attributes.position,ix=g.index
    const a=m.position, count=ix?ix.count:p.count
    const id=n=>ix?ix.getX(n):n
    for(let i=0;i<count;i+=3){
      const j=id(i),y=p.getY(j)+a.y
      if(Math.abs(y-.635)>.16&&Math.abs(y-6.435)>.16)continue
      const x=p.getX(j)+a.x,z=p.getZ(j)+a.z,list=cells.get(key(x,z))
      if(!list)continue
      for(const r of list){
        if(Math.abs(y-r.y)>.159||Math.abs(x-r.u)>r.w||Math.abs(z-r.v)>r.d)continue
        const inside=h=>Math.abs(p.getY(h)+a.y-r.y)<.159&&Math.abs(p.getX(h)+a.x-r.u)<r.w&&Math.abs(p.getZ(h)+a.z-r.v)<r.d
        if(inside(id(i+1))&&inside(id(i+2)))r.faces.push([g,i])
      }
    }
  })
  // Degenerate only the exact matched triangles. No rebuilding geometry,
  // face indexing or change to unrelated features, lights or collision data.
  const complete=new Set()
  for(const [k,b]of boxes.entries()){
    if(b.faces.length!==278)continue
    complete.add(k)
    for(const [g,i]of b.faces){
      const ix=g.index,p=g.attributes.position
      if(ix){
        ix.setX(i+1,ix.getX(i));ix.setX(i+2,ix.getX(i));ix.needsUpdate=true
      }else{
        p.copyAt(i+1,p,i);p.copyAt(i+2,p,i);p.needsUpdate=true
      }
    }
  }
  return complete
}
