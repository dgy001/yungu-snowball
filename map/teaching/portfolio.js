import {corridorArt} from './corridorArt.js'
import {upperSchoolArt} from './upperSchoolArt.js'
import * as T from 'three'

// Hand-drawn game artwork. No photographs, pupil names or scanned work.
// Eight paper collages, four felt headings, four clear portfolio inserts.
export function portfolioArt(){
  const c=document.createElement('canvas')
  c.width=2048;c.height=2048
  const g=c.getContext('2d')
  const ink='#333543',white='#fffaf0',blue='#3b6988'
  const tones=['#d36347','#3b7f91','#b89c4c','#6b9e71','#e09444','#7d6a9b','#6696be','#c6696d']
  let seed=419
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function paper(color){
    g.fillStyle=color;g.fillRect(0,0,256,256)
    for(let j=0;j<2700;j++){
      g.fillStyle=rand()>.5?'rgba(90,64,38,.082)':'rgba(255,255,255,.25)'
      g.fillRect(rand()*256,rand()*256,rand()*4,rand()*1.8)
    }
  }
  function shape(color,fn,stroke=ink,w=2.5){
    g.beginPath();fn()
    if(color){g.fillStyle=color;g.fill()}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.stroke()}
  }
  const oval=(x,y,w,h,a,color,pen=ink)=>shape(color,()=>g.ellipse(x,y,w,h,a,0,2*Math.PI),pen)
  const poly=(color,...pts)=>shape(color,()=>{
    for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
    g.closePath()
  })
  const line=(pen,w,...pts)=>shape(null,()=>{for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])},pen,w)
  g.lineCap=g.lineJoin='round'
  for(let i=0;i<8;i++){
    g.save();g.translate((i%4)*256,(i>>2)*256)
    paper(['#ecdcbb','#ecd1ad','#ebdbbb','#f8f2db'][i%4])
    g.translate(128,135);g.rotate(.065*Math.sin(i*7));g.scale(.93,.93)
    g.shadowColor='rgba(55,29,15,.32)';g.shadowOffsetY=4;g.shadowBlur=3
    const fur=[white,'#e6984e','#a1b8c4','#fbf5eb','#9caf75','#f7d273','#b1aaa7','#e9a5a1'][i]
    const panda=i===0||i===3, bear=i===6||panda, cat=i===1||i===5
    const coat=tones[(i+3)%8],dark=panda?'#292927':fur
    for(const s of [-1,1]){
      oval(s*32,89,21,27,.12*s,dark)
      oval(s*55,34,18,44,s*(.4+.63*(i%2)),dark)
      if(cat)poly(fur,22*s,-71,69*s,-116,72*s,-35)
      else oval(s*50,-83,i===2?37:23,i===2?44:23,s*.3,dark)
    }
    poly(coat,-38,-9,38,-9,59,76,1,85,-54,77)
    oval(0,-44,75,57,0,fur)
    g.shadowColor='transparent'
    for(const s of [-1,1]){
      if(panda)oval(32*s,-48,17,22,-s*.58,dark)
      oval(30*s,-49,6,9,.1,ink)
      oval(s*30-2,-52,2.8,3.5,0,white,null)
      if(!bear)oval(s*44,-27,10,5,.07,'#d88771',null)
    }
    if(i===2)shape(null,()=>g.bezierCurveTo(1,-16,36,13,21,22,6,12),fur,19)
    else{
      poly(ink,-7,-33,7,-33,0,-25)
      line(ink,3,-15,-19,-7,-17,0,-23,9,-18,15,-21)
    }
    for(let j=0;j<5;j++)line(white,2+rand()*3,-34,19+j*10,34,19+j*10+rand()*4)
    for(let k=0;k<22;k++)line(coat,1.8,-36+rand()*65,7+rand()*67,rand()*56-28,9+rand()*66)
    g.restore()
  }
  for(let i=0;i<4;i++){
    g.save();g.translate(0,512+i*64)
    g.fillStyle=['#aaa8a2','#a5afab','#a1a7b5','#b7ada1'][i];g.fillRect(0,0,1024,64)
    const title=['Our Work','冬 日 观 察 笔 记','谷 粒 创 作 展','Our Work'][i]
    g.font='bold 48px "Chalkboard SE","PingFang SC",sans-serif'
    const len=g.measureText(title).width
    let x=512-len*.59
    for(const ch of title){
      g.save();g.translate(x,49+rand()*4);g.rotate(.1*rand()-.05)
      g.fillStyle=tones[Math.floor(rand()*8)];g.fillText(ch,0,0);g.restore()
      x+=g.measureText(ch).width*1.18
    }
    g.restore()
    g.save();g.translate(i*256,768);paper('#99a3b1')
    for(let j=0;j<3;j++){
      g.save();g.translate(123,205);g.rotate((rand()-.5)*.73)
      g.fillStyle=j===0?'#fff5d7':j===1?tones[i+2]:white
      g.fillRect(-78,-69-j*28,154,159)
      line(blue,5,-49,-46-j*28,26,-46-j*28)
      for(let k=1;k<=4;k++)line('#b5b7b4',2,-48,k*17-43-j*28,24+rand()*27,k*17-43-j*28)
      g.restore()
    }
    line('#d3d7de',7,12,15,12,242,244,242)
    g.restore()
  }
  upperSchoolArt(g)
  corridorArt(g)
  const tex=new T.CanvasTexture(c)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=6
  return tex
}

const face=new T.PlaneGeometry()
export function portfolio(v,{part,box,detail},low){
  const width=low?6.69:3.27,base=low?.962:1.506,top=2.544
  const paper=(tile,x,y,z,w,h,tilt=0)=>part(face,'#fff',x,y,z,w,h,1,110+tile,0,-Math.PI/2,tilt)
  const cloth=['#b7b5ae','#a8b7af','#abafba','#c3b7aa'][v]
  box('#816244',-.006,(base+top)/2,0,.036,top-base+.042,width+.031,1)
  box(cloth,-.028,(base+top)/2,0,.026,top-base,width,2)
  for(const s of [-1,1]){
    box('#dfc09a',-.034,top,s*width*.25,.037,.032,width*.5,1)
    box('#dbb784',-.034,(base+top)*.5,s*width/2,.037,top-base,.024,1)
  }
  const bands=low?2:1,bw=width/bands
  for(let group=0;group<bands;group++){
    const mid=(group-.5*(bands-1))*bw
    const mode=low&&group?2:v
    paper(8+mode,-.044,top-.105,mid,bw*.94,.166)
    const y=low?2.003:2.113,H=low?.528:.362
    const t=z=>y+H*.5-.067+.098*(z/1.63)**2
    for(let j=0;j<12;j++){
      const z=(j-5.5)*bw/12
      box('#795533',-.054,t(z),mid+z,.008,.009,bw/12+.003,0,-Math.atan(.074*z))
    }
    for(let j=0;j<8;j++){
      const z=(j-3.5)*bw/8.5
      const r=.138*Math.sin(7.634*j+v*13.2)
      const h=t(z)-H*.5+.016,w=bw/9.79
      box('#837666',-.055,h-.011,z+mid+.006,.005,H+.01,w+.012,0,r)
      box('#f7ebd4',-.061,h,z+mid,.005,H,w,0,r)
      // Rotate about the paper normal after the -90 degree yaw.
      const index=(j+mode*3)%8
      const tile=mode===0||mode===3?110+index:86+(j+mode*8)%16
      part(face,'#fff',-.066,h,z+mid,w-.006,H-.005,1,tile,0,-Math.PI/2,r)
      box(j%3?'#d8ab6b':'#76a69c',-.075,t(z),mid+z-.04,.019,.047,.023,1,-r)
    }
    const slots=low?12:10
    for(let j=0;j<slots;j++){
      const w=bw/(slots+.57),z=mid+(j+.5-slots*.5)*w,h=low?.352:.304
      box('#385790',-.052,base+h*.5,z,.015,h,w-.002,7)
      paper(12+((j*7+v)%4),-.064,base+h*.5,z,w-.023,h-.021)
    }
    if(low){
      detail(true)
      for(let j=0;j<7;j++){
        const z=mid+(j-3)*.441, r=.034*Math.sin(4.93*j+v)
        box('#fff6d9',-.048,1.5,z,.01,.292,.379,0,r)
        part(face,'#fff',-.061,1.5,z,.372,.282,1,70+(j+v*5)%16,0,-Math.PI/2,r)
      }
      detail(false)
    }
  }
}
