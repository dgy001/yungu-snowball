import * as T from 'three'
import wood from './solstice/cedar.jpg'
import relief from './solstice/ridge.jpg'
import sod from './solstice/turf.jpg'
import soil from './solstice/undercut.jpg'
import roots from './solstice/root.jpg'
import stone from './solstice/grit.jpg'
import dirt from './solstice/loam.jpg'
import needles from './solstice/sprig.webp'
import late from './solstice/evening.jpg'
import noon from './solstice/clear.jpg'

const loader=new T.TextureLoader()
function texture(url,linear=false){
  const t=loader.load(url)
  if(!linear)t.colorSpace=T.SRGBColorSpace
  t.wrapS=t.wrapT=T.RepeatWrapping
  t.anisotropy=4
  return t
}
export const bark=texture(wood),ridge=texture(relief,true),pine=texture(needles),
  turf=texture(sod),earth=texture(soil),fibres=texture(roots),
  grit=texture(stone,true),loam=texture(dirt,true),evening=texture(late),day=texture(noon)
for(const t of [evening,day,pine]) t.wrapT=T.ClampToEdgeWrapping
pine.wrapS=T.ClampToEdgeWrapping
