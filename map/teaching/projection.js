import * as T from 'three'
import {back,middle,deck,screenWidth,screenHeight} from './stage.js'

// Original two-part miniature in G major. All three screens share the
// same page, including the dark pillar boxes visible in the fly-through.
export function scoreSheet(){
  const sheet=document.createElement('canvas')
  sheet.width=1280;sheet.height=720
  const g=sheet.getContext('2d'),ink='#303543'
  const projector=g.createLinearGradient(0,0,0,720)
  projector.addColorStop(0,'#4c506f')
  projector.addColorStop(1,'#363b52')
  g.fillStyle=projector;g.fillRect(0,0,1280,720)
  g.fillStyle='#f7f6ec';g.fillRect(188,0,904,720)
  g.fillStyle=ink;g.strokeStyle=ink
  const line=(x,y,u,v,w=1.6)=>{
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.stroke()
  }
  function text(s,x,y,font,align='center'){
    g.font=font;g.textAlign=align;g.fillText(s,x,y)
  }
  function dot(x,y,open){
    g.beginPath();g.ellipse(x,y,7.88,5.01,-.33,0,Math.PI*2)
    if(open){g.lineWidth=2.3;g.stroke()}else g.fill()
  }
  function treble(x,y){
    g.save();g.translate(x,y)
    g.beginPath();g.moveTo(5,-8);g.bezierCurveTo(-26,-5,-10,30,4,18)
    g.bezierCurveTo(19,3,-2,-14,-7,6)
    g.lineWidth=3;g.stroke()
    g.beginPath();g.moveTo(-10,17);g.bezierCurveTo(-37,-8,23,-26,1,-44)
    g.bezierCurveTo(-15,-25,20,51,-4,36)
    g.lineWidth=3.44;g.stroke()
    dot(-5,34,false);g.restore()
  }
  text('雪 落 云 谷',640,62,'600 39px "Songti SC",serif')
  text('W I N T E R    A T    Y U N G U',640,91,'14px Georgia,serif')
  text('Andante   ♩ = 84',293,129,'italic 18px Georgia,serif','left')
  text('弦乐二重奏',1025,129,'16px "Songti SC",serif','right')
  const tune=[
    [[2,4,5,6],[8,6,[5,2]],[4,2,4,5],[6,4,[3,2]]],
    [[[0,2],[2,2]],[[3,2],[2,2]],[[0,2],[1,2]],[[2,2],[1,2]]],
    [[2,4,5,6],[8,9,[8,2]],[6,5,4,3],[[2,4]]],
    [[[0,2],[2,2]],[[3,2],[4,2]],[[5,2],[1,2]],[[2,4]]],
  ]
  for(let s=0;s<4;s++){
    const y=177+Math.floor(s/2)*267+s%2*117
    if(s%2===0){
      line(290,y,290,y+157,2.7)
      line(285,y-3,285,y+160,5)
    }
    text(s%2?'Vln. II':'Vln. I',275,y+26,'italic 16px Georgia,serif','right')
    for(let i=0;i<=4;i++)line(290,y+i*10,1030,y+i*10)
    treble(314,y+20)
    for(const j of [-1,1]){
      line(341+4*j,y-17,338+4*j,y+14,1.9)
      line(330,y+4*j,350,y+4*j-4,3.4)
    }
    if(s<2)for(const h of [18,38])text('4',367,y+h,'bold 23px Georgia,serif')
    for(let bar=0;bar<4;bar++){
      const a=388+bar*160.5
      let beat=0
      for(const note of tune[s][bar]){
        const [height,beats]=typeof note==='number'?[note,1]:note
        const u=a+16+beat*39,v=y+40-height*5
        const sign=height>=4?-1:1
        dot(u,v,beats>=2)
        if(beats<4)line(u+6.4*sign,v,u+6.4*sign,v-32*sign,2.2)
        beat+=beats
      }
      line(a+160.5,y,a+160.5,y+40,s>1&&bar===3?5:1.9)
    }
    if(s>1)line(1023,y,1023,y+40,1.8)
    text(s>1?'mf':'p',409,y+82,'italic bold 18px Georgia,serif')
    if(!(s%2)){
      g.lineWidth=2
      g.beginPath();g.moveTo(413,y-7);g.quadraticCurveTo(509,y-46,587,y-16);g.stroke()
    }
    line(673,y+78,823,y+72);line(673,y+78,823,y+84)
  }
  return sheet
}
// The side screens use the original four measured corners. Offset the
// projection surface inside the black frame to avoid coplanar shimmer.
export const projections=[
  [back+.108,middle+screenWidth*.5,back+.108,middle-screenWidth*.5,deck+2.845,screenHeight],
  [39.404,-116.394,42.585,-118.224,2.65,2.064],
  [42.623,-102.387,39.448,-104.228,2.65,2.064]
]
export function projectConcert(stage){
  const texture=new T.CanvasTexture(scoreSheet())
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  const mat=new T.MeshBasicMaterial({map:texture,side:T.FrontSide,toneMapped:false})
  const xyz=[],uv=[],indices=[]
  for(const [l,t,r,b,y,h]of projections){
    const k=xyz.length/3
    xyz.push(l,y-h/2,t, r,y-h/2,b, r,y+h/2,b, l,y+h/2,t)
    uv.push(0,0,1,0,1,1,0,1)
    indices.push(k,k+1,k+2,k,k+2,k+3)
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geometry.setIndex(indices)
  const mesh=new T.Mesh(geometry,mat)
  mesh.name='Winter chamber score'
  stage.add(mesh)
}

