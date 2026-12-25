import {TextureLoader,SRGBColorSpace} from 'three'
import {registerPrints,sheetWidth,sheetHeight} from './campusRects.js'
import paper from './campusPrints.webp'

// Replace the print material in place. Avoid doubling the geometry or
// adding a second layer at the old location of a movable poster stand.
export async function loadPaper(){
  const atlas=await new TextureLoader().loadAsync(paper)
  if(atlas.image.width!==sheetWidth||atlas.image.height!==sheetHeight)throw Error('Campus print sheet mismatch')
  atlas.flipY=false
  atlas.colorSpace=SRGBColorSpace
  atlas.anisotropy=8
  return atlas
}
export function applyPaper(campus,sheet){
  const art=campus.getObjectByName('CampusArt')
  if(!art)return
  registerPrints(art.geometry.getAttribute('uv'))
  const material=art.material.clone()
  material.map=sheet
  art.material=material
}
