// Keep the underground side of open stairs in view from a jump, a
// gallery or the air. The same openings cut the winter ground plane.
// A single batch can contain the lower storey AND a ground-level jamb.
import {Box3,Vector3} from 'three'
import {openings} from './sublevel.js'
const slots=[...openings,[43.25,51,35.5,72]]
// Enclose the snow surface and the small differences in slab height.
const rims=slots.map(([x,u,z,v])=>new Box3(
  new Vector3(x-.35,-.53,z-.35),new Vector3(u+.35,.16,v+.35)))
export function wellView(){
  const areas=rims.map(()=>new Box3())
  let count=0,inside=true
  function update(eye,frustum,hidden){
    count=0
    // A low viewpoint can see tunnels directly through a lateral opening.
    inside=eye.y<3.4
    if(inside)return
    // Bound rays through each visible opening down to the deepest basement.
    // Reuse the boxes and keep the near lip; the far projection alone
    // would miss the first steps when looking down at an oblique angle.
    const far=(eye.y+8.1)/(eye.y-.16)
    for(const rim of rims){
      if(!frustum.intersectsBox(rim)||(hidden&&hidden(rim)))continue
      const cone=areas[count++],a=rim.min,b=rim.max
      cone.min.set(Math.min(a.x,eye.x+(a.x-eye.x)*far),-8.1,Math.min(a.z,eye.z+(a.z-eye.z)*far))
      cone.max.set(Math.max(b.x,eye.x+(b.x-eye.x)*far),.16,Math.max(b.z,eye.z+(b.z-eye.z)*far))
    }
  }
  function visible(box){
    if(inside||box.max.y>=-.18)return true
    for(let i=0;i<count;i++)if(areas[i].intersectsBox(box))return true
    return false
  }
  return {update,visible}
}
