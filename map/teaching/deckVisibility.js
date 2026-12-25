import {deckFaces} from './deckFaces.js'
import {residenceDecks} from '../residence/decks.js'

const campusDecks=deckFaces.concat(residenceDecks)
export const shadeLayer=2

// A slab can hide a room from the court below even when the viewer stands
// outside its footprint. Require every corner to project behind ONE intact
// face. Cuts disable a mask; this never changes the original floor geometry.
export function deckVisibility(edits=[],faces=campusDecks) {
  const cuts=edits.filter(op=>op.type==='cut'||op.type==='slide')
  const e=.032
  const intact=faces.filter(([h,x,z,u,v])=>!cuts.some(({min,max})=>
    !min||!max||(min[1]-e<h && max[1]+e>h &&
      x<max[0]+.015 && u>min[0]-.015 && z<max[2]+.015 && v>min[2]-.015)))
    .map(([h,x,z,u,v])=>({h,min:{x,y:h-e,z},max:{x:u,y:h+e,z:v}}))
  const up=[],down=[],cache=new WeakMap()
  let px=0,py=0,pz=0,move=0,rise=0,epoch=0
  function setEye(p,view) {
    const walking=!!view
    if(!walking || !move || Math.abs(p.x-px)>move || Math.abs(p.z-pz)>move || Math.abs(p.y-py)>rise){
      px=p.x;py=p.y;pz=p.z;epoch++
    }
    // Keep answers for static boxes during a turn or a short stride. Test
    // the entire eye volume, including its outermost x/z and both heights.
    move=walking?.62:0
    rise=walking?.14:0
    up.length=down.length=0
    for(const f of intact){
      const gap=Math.abs(f.h-py)
      if(gap<.16+rise)continue
      const l=f.min.x-px+move,r=f.max.x-px-move,n=f.min.z-pz+move,s=f.max.z-pz-move
      if(view ? !view.intersectsBox(f) : gap>6.3 || l>=0 || r<=0 || n>=0 || s<=0)continue
      const small=gap-e-rise,large=gap+e+rise
      f.gap=large
      f.l=l/(l>0?small:large)
      f.r=r/(r<0?small:large)
      f.n=n/(n>0?small:large)
      f.s=s/(s<0?small:large)
      const list=f.h>py?up:down
      list.push(f)
    }
    up.sort(byGap);down.sort(byGap)
    return up.length+down.length
  }
  function byGap(a,b){return a.gap-b.gap}
  function hidden(bounds){
    const a=bounds.min,b=bounds.max
    const top=a.y>py,near=(top?a.y-py:py-b.y)-rise
    if(near<.2)return false
    const far=(top?b.y-py:py-a.y)+rise
    const x=a.x-px+move,X=b.x-px-move,z=a.z-pz+move,Z=b.z-pz-move
    const list=top?up:down
    for(let i=0;i<list.length;i++){
      const f=list[i]
      if(near<=f.gap+.046)break
      // For an oblique view the tight edge can be on the FAR side.
      if(x>f.l*(f.l<0?near:far)&&X<f.r*(f.r>0?near:far)&&
         z>f.n*(f.n<0?near:far)&&Z<f.s*(f.s>0?near:far))return true
    }
    return false
  }
  function hiddenStatic(box){
    const hit=cache.get(box)
    if(hit===epoch || hit===-epoch)return hit>0
    const answer=hidden(box)
    cache.set(box,answer?epoch:-epoch)
    return answer
  }
  return {setEye,hidden,hiddenStatic}
}
