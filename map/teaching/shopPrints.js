import * as T from 'three'
import {shopFront} from './shopPlan.js'

// A single sheet for the small backlit screen, the transom and the
// fitting-room labels. Original seasonal graphics, no photographed faces.
export function storeSigns(group){
  const canvas=document.createElement('canvas')
  canvas.width=1536;canvas.height=1024
  const c=canvas.getContext('2d')
  const ice='#f0f4f0',ink='#143259',gold='#ecc584'
  function label(s,x,y,h,color=ice,weight=530,align='center'){
    c.fillStyle=color
    c.textAlign=align
    c.font=weight+' '+h+'px "Avenir Next","PingFang SC","Microsoft YaHei",sans-serif'
    c.fillText(s,x,y)
  }
  function rect(c0,x,y,w,h){c.fillStyle=c0;c.fillRect(x,y,w,h)}
  function pane(y,a,b){
    const shade=c.createLinearGradient(0,y,0,y+351)
    shade.addColorStop(0,a);shade.addColorStop(.26,b);shade.addColorStop(1,a)
    rect(shade,0,y,1536,356)
    for(let i=0;i<13;i++){
      const x=100+i*121,l=c.createLinearGradient(x,y,x-27,y+342)
      l.addColorStop(0,'#091c3230');l.addColorStop(1,'#091c3200')
      c.beginPath();c.moveTo(x-73,y);c.lineTo(x+29,y+353);c.lineTo(x+45,y+353);c.lineTo(x-26,y);c.fillStyle=l;c.fill()
    }
    for(const x of [154,285,1215,1346]){
      const beam=c.createRadialGradient(x,y+31,3,x,y+35,126)
      beam.addColorStop(0,'#d8f6ff7a');beam.addColorStop(.22,'#9dc0d73e');beam.addColorStop(1,'#80b7d900')
      rect(beam,x-134,y,268,174)
    }
  }
  pane(0,'#192933','#345074')
  label('品 牌 商 店',768,174,85,'#e6eae8',520)
  label('Y U N G U    S T O R E',768,241,27,'#ccdbdf',520)
  for(const s of [-1,1])rect('#cdb48b',727+s*362,145,82,2)
  // A rack card with four embroidered house swatches. Colour names follow
  // the student's own palette. The vector jackets are drawn locally.
  rect('#f4ebdb',0,361,986,566)
  label('冬 季 校 服',65,470,58,ink,640,'left')
  label('WINTER  /  YUNGU',69,518,24,'#937249',600,'left')
  const inks=['#de8329','#242735','#266aab','#7e579c']
  for(const [i,col] of inks.entries()){
    c.save();c.translate(149+228*i,603)
    c.fillStyle=col
    c.beginPath()
    for(const [x,y] of [[-21,-9],[-57,4],[-88,118],[-61,126],[-44,73],[-43,164],[43,164],[44,73],[61,126],[88,118],[57,4],[21,-9],[0,9]])c.lineTo(x,y)
    c.closePath();c.fill()
    rect(ice,-1,8,2,149);rect(ice,-43,134,86,5);rect(ice,-43,148,86,2)
    rect('#f4db9f',14,34,16,17);label(['旸谷','容川','栖云','含谿'][i],0,234,32,ink)
    c.restore()
  }
  for(let i=0;i<2;i++){
    const y=368+178*i
    rect('#70533e',1000,y,532,164)
    label('试衣间   '+(i?'02':'01'),1266,y+110,74,'#fff1cc')
  }
  rect('#f4eee4',1000,728,534,286)
  label('云 谷',1266,846,76,ink,650)
  label('Y U N G U',1266,936,42,'#806647')
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const coords=[],uv=[],idx=[]
  function sign(x,y,z,w,h,u,v,a,b){
    const i=coords.length/3
    for(const [dx,dy]of [[0,0],[0,1],[1,1],[1,0]]){
      coords.push(x,y+(.5-dy)*h,z+(.5-dx)*w)
      uv.push((u+a*dx)/1536,1-(v+b*dy)/1024)
    }
    idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  const {x,left,split,right}=shopFront
  sign(x+.0235,2.982,(right+split)/2,3.287,.921,2,1,1532,353)
  sign(x+.0235,2.982,(left+split)/2,2.168,.921,2,1,430,353)
  sign(x+.118,1.763,left-.883,1.145,.655,2,364,980,560)
  for(let k=0;k<2;k++)sign(6.797,2.309,[-100.04,-98.752][k],.252,.084,1004,371+178*k,523,155)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(idx)
  const board=new T.Mesh(geo,new T.MeshBasicMaterial({map,toneMapped:false}))
  board.name='Visitor centre shop lettering'
  group.add(board)
}
