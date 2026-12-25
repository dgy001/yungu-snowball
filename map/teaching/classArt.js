import {specialistArt} from './specialistArt.js'
import {lessonSlides} from './lessonSlides.js'
import * as T from 'three'

// Original dry-erase work. All four lessons share one texture. The small symbol
// on the left of the teaching wall follows the orange arch in the classroom tour.
export function classArt(){
  const canvas=document.createElement('canvas')
  canvas.width=2048
  canvas.height=3072
  const ctx=canvas.getContext('2d')
  const stroke=(color,w,...points)=>{
    ctx.strokeStyle=color
    ctx.lineWidth=w
    ctx.beginPath()
    for(let j=0;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1])
    ctx.stroke()
  }
  const circle=(x,y,r,c,w=3)=>{
    ctx.beginPath()
    ctx.arc(x,y,r,0,2*Math.PI)
    ctx.lineWidth=w
    ctx.strokeStyle=c
    ctx.stroke()
  }
  function text(s,x,y,r=28,c='#496477',deg=0){
    ctx.save()
    ctx.translate(x,y)
    ctx.rotate(deg)
    ctx.fillStyle=c
    ctx.font='500 '+r+'px "Kaiti SC","STKaiti","KaiTi","PingFang SC","Microsoft YaHei",sans-serif'
    ctx.fillText(s,0,0)
    ctx.restore()
  }
  function arch(x,y,r){
    ctx.save()
    ctx.translate(x,y)
    const col='#e79920',t=r*.207
    ctx.lineWidth=t
    ctx.strokeStyle=col
    ctx.beginPath()
    ctx.arc(0,0,r,Math.PI,Math.PI*2)
    ctx.closePath()
    ctx.stroke()
    stroke(col,t,-r,-1,-r,r*1.36,r*.98,0)
    stroke(col,t,-r*.24,-.94*r,-r*.24,r*.79)
    ctx.restore()
  }
  const ink='#42596b',yellow='#da922e',green='#288671',red='#b76351'
  ctx.lineJoin=ctx.lineCap='round'
  for(let k=0;k<4;k++){
    ctx.save()
    ctx.translate(0,k*512)
    const paper=ctx.createLinearGradient(0,0,0,512)
    paper.addColorStop(0,'#c2c6c5')
    paper.addColorStop(.047,'#eeefea')
    paper.addColorStop(.27,'#ffffff')
    paper.addColorStop(.82,'#fafaf7')
    paper.addColorStop(1,'#dee0d9')
    ctx.fillStyle=paper
    ctx.fillRect(0,0,2048,512)
    arch(207,228,90)
    // Faint eraser traces and magnets stay on the physical whiteboard.
    for(let j=0;j<48;j++){
      const x=451+(Math.sin(8*j)+1)*598,y=53+((j*117)%359)
      stroke('rgba(62,93,113,.018)',8+j%18,x,y,x+174+73*Math.cos(j*9),y+12*Math.sin(j))
    }
    for(let j=0;j<3;j++){
      ctx.fillStyle=[ink,red,green][j]
      ctx.beginPath();ctx.arc(1900+j*35,456-j*5,8.7,0,Math.PI*2);ctx.fill()
    }
    if(k===0){
      text('冬至的影子',567,116,49,ink,-.022)
      stroke('#83a6b0',3,562,132,820,127)
      text('同一地点，什么时间影子最短？',561,214,32,ink,-.012)
      text('09:00     12:00     15:00',575,324,30,green,.014)
      stroke(ink,4,1158,376,1745,376,1460,376,1460,182)
      stroke(yellow,4,1283,126,1460,182,1737,374)
      stroke(yellow,4,1272,151,1380,225)
      circle(1230,104,36,yellow,6)
      for(let i=0;i<8;i++){
        const a=.7854*i
        stroke(yellow,4,1230+51*Math.cos(a),104+51*Math.sin(a),1230+65*Math.cos(a),104+65*Math.sin(a))
      }
      stroke(ink,7,1465,375,1734,375)
      text('h',1423,288,35)
      text('L = ?',1566,425,36,green,-.035)
    } else if(k===1){
      text('YUNGU    /    DESIGN',540,125,36,green,-.016)
      text('从想法到原型',540,198,55,ink,-.01)
      for(let j=0;j<3;j++){
        const x=625+335*j
        circle(x,331,79,[ink,red,green][j],4)
        text(['观察','尝试','测试'][j],x-38,345,38,ink,.015)
        if(j<2)stroke(ink,4,x+105,331,x+236,331,x+220,318)
      }
    } else if(k===2){
      text('六次旋转',591,124,47,ink,.004)
      text('360°  ÷  6  =  60°',582,226,42,green,-.022)
      text('在自然界里，还能找到哪些对称？',587,355,29,ink,-.004)
      ctx.save()
      ctx.translate(1447,256)
      for(let j=0;j<6;j++){
        ctx.rotate(Math.PI/3)
        stroke(ink,5,0,0,0,183)
        stroke(green,4,-51,158,0,105,51,158)
        stroke(ink,4,-69,128,0,52,69,128)
        stroke('#86a8b3',2,0,180,156,90)
      }
      ctx.restore()
    } else {
      text('12 / 25',1702,97,29,'#9eaba8',.011)
    }
    ctx.restore()
  }
  lessonSlides(ctx)
  specialistArt(ctx)
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=8
  return map
}
