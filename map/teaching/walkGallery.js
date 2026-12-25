import {siteKit} from '../grounds/siteKit.js'
import {walkPlan} from './walkPlan.js'
import {drawWalk} from './walkModels.js'
import {walkPaper} from './walkPaper.js'
import {softShadow} from './venueFabric.js'
export function walkGallery(fixtures){
 const paper=walkPaper()
 const groups=[
   [5.8,72,-116,54],[10.1,71,-82,52],[14.4,47,-114,62],
   [18.7,72,-95,49],[18.7,136,-24,53]
 ].map(([h,x,z,r])=>{
   const label='Learning gallery '+x+'/'+h
   const group=fixtures(label,(kit,g)=>{
     const marks=paper.batch(g,label+' · paper'),shade=[]
     for(const s of walkPlan)if(s.y===h&&Math.hypot(s.x-x,s.z-z)<24)
       drawWalk(siteKit(kit,s,marks,shade))
     marks.finish()
     if(shade.length)softShadow(g,shade)
   })
   return {h,x,z,r,group}
 })
 return p=>{
   for(const {h,x,z,r,group} of groups)
     group.visible=Math.abs(p.y-h)<8 && (p.x-x)**2+(p.z-z)**2<r*r
 }
}
