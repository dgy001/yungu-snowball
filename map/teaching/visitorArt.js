import * as T from 'three'
import sheet from './lobby.webp'
import {menu,fascia} from './visitorPlan.js'

// Each picture comes from the local game's own camera. The first two
// exhibition titles are also recorded in the May 2024 ECNU visit report.
// https://www.dep.ecnu.edu.cn/0a/12/c16538a592402/page.htm
export function installExhibition(group){
  const coords=[],uv=[],ids=[]
  function board(left,right,y,h,x0,y0,w,height){
    const i=coords.length/3, u=(x0+1.5)/1536,s=(x0+w-1.5)/1536
    const v=1-(y0+1.5)/1024,t=1-(y0+height-1.5)/1024
    const [a,b]=left,[c,d]=right
    coords.push(a,y+h,b,a,y,b,c,y,d,c,y+h,d)
    uv.push(u,v,u,t,s,t,s,v)
    ids.push(i,i+1,i+2,i,i+2,i+3)
  }
  const [sx,sy,sz]=fascia
  board([sx-.004,sz-1.93],[sx-.004,sz+1.93],sy-.302,.604,4,4,1504,232)
  board([24.659,-112.066],[24.656,-110.524],1.43,.721,4,244,606,290)
  board([24.627,-105.872],[24.625,-104.599],1.143,.692,618,244,526,289)
  const [x,y,z,a]=menu
  const p=d=>[x+d*Math.cos(a)+.036*Math.sin(a),z+d*Math.sin(a)-.036*Math.cos(a)]
  board(p(.555),p(-.555),y-.337,.674,1153,244,371,242)
  // The green panel turns 55 degrees and its four LCDs have different
  // aspect ratios. Preserve the gaps between the existing black frames.
  const monitor=d=>[19.928+.57358*d+.095*.81915,-108.19+.81915*d-.095*.57358]
  board(monitor(1.213),monitor(.507),1.153,1.055,1112,550,304,449)
  board(monitor(.463),monitor(-.443),1.482,.635,687,550,414,301)
  board(monitor(.463),monitor(-.443),.775,.652,264,550,414,295)
  board(monitor(-.488),monitor(-1.173),.888,1.324,4,550,249,459)
  const map=new T.TextureLoader().load(sheet)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(ids)
  const mat=new T.MeshBasicMaterial({map,toneMapped:false})
  const screens=new T.Mesh(geo,mat)
  screens.name='Visitor centre displays'
  group.add(screens)
}
