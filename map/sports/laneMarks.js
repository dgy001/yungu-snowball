import * as T from 'three'
// A transverse white mark at z=27.5 and eight painted
// marks sit between nine lane boundaries. Anchor the stencils to the
// boundaries themselves. A single alpha-cut decal adds no terrain.
export const firstLine=29.2534,lanePitch=1.2075, lanes=8
export function startNumbers(root){
  const c=document.createElement('canvas')
  c.width=1024;c.height=256
  const ctx=c.getContext('2d')
  ctx.fillStyle='#fbfbf7'
  ctx.textAlign='center'
  ctx.font='italic 900 214px Arial, sans-serif'
  for(let i=0;i<lanes;i++){
    ctx.fillText(String(i+1),128*i+61,207,68)
  }
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
  const paint=new T.MeshStandardMaterial({map,roughness:.846,alphaTest:.34,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
  const geo=new T.PlaneGeometry(lanePitch*lanes,1.51)
  geo.rotateX(-Math.PI/2)
  const band=new T.Mesh(geo,paint)
  band.position.set(firstLine+lanePitch*lanes*.5,.034,28.43)
  band.name='Track lane stencils'
  band.receiveShadow=true
  root.add(band)
}
