import * as T from 'three'
import { features } from './southPlan.js'
import { edges } from './promenade.js'

// The survey texture stops at z = -250. Extend the same 8 samples/metre
// vertical encoding with a separate layer. Paint in height order so that
// a passage below a roof stays dry, and the four openings still see snow.
export function deckCover(ctx){
  const [a,b]=edges
  for(let i=1;i<a.length;i++){
    const h=Math.max(a[i][1],a[i-1][1])
    fill(ctx,[a[i-1],a[i],b[i],b[i-1]].map(([x,,z])=>[x,z]),h)
  }
}
function fill(ctx,points,height){
  const value=Math.max(0,Math.min(255,Math.ceil(height*8)+1))
  ctx.fillStyle='rgb('+value+','+value+','+value+')'
  ctx.beginPath()
  for(const [x,z] of points)ctx.lineTo(x,z)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle=ctx.fillStyle
  ctx.lineWidth=.16
  ctx.stroke()
}
export function southCover(){
  const canvas=document.createElement('canvas')
  canvas.width=900;canvas.height=750
  const ctx=canvas.getContext('2d',{alpha:false})
  ctx.scale(3,3)
  ctx.translate(50,500)
  const roofs=features.filter(f=>f.solid&&f.top>0&&f.tone!=='bark').sort((a,b)=>a.top-b.top)
  for(const f of roofs)fill(ctx,f.points,f.top)
  deckCover(ctx)
  const texture=new T.CanvasTexture(canvas)
  texture.generateMipmaps=false
  texture.minFilter=texture.magFilter=T.NearestFilter
  return texture
}
