// Local +Z faces the aisle. Split a long, rotated fixture into narrow spans
// so its bounding rectangle does not close off the court or the fence lane.
import {position} from './landmarkPlan.js'
export function fittedVolumes(site,shape) {
  const a=Math.cos(site.q*Math.PI/2), b=Math.sin(site.q*Math.PI/2)
  const straight=Number.isInteger(site.q)
  const boxes=[]
  for(const [x,lo,z,w,h,d] of shape){
    const n=straight?1:Math.ceil(w/.31)
    const dx=straight?(site.q&1?d:w):Math.abs(a)*w/n+Math.abs(b)*d
    const dz=straight?(site.q&1?w:d):Math.abs(b)*w/n+Math.abs(a)*d
    for(let j=0;j<n;j++){
      const [u,v,t]=position(site,x+w*((j+.5)/n-.5),lo,z)
      boxes.push({type:'collider',min:[u-dx/2,v,t-dz/2],max:[u+dx/2,v+h,t+dz/2]})
    }
  }
  return boxes
}
