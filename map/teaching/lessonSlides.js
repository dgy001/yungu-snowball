// Two original projected lessons share the existing whiteboard atlas.
export function lessonSlides(g) {
  for(let i=0;i<2;i++){
    g.save()
    g.translate(i*1024,2048)
    g.beginPath();g.rect(0,0,1024,512);g.clip()
    const light=g.createRadialGradient(554,190,90,555,212,680)
    light.addColorStop(0,'#fffdf5');light.addColorStop(1,'#d9dfd9')
    g.fillStyle=light;g.fillRect(0,0,1024,512)
    g.lineJoin='round'
    const ink='#324758'
    function text(s,x,y,sz,c=ink,b=500){
      g.fillStyle=c;g.font=b+' '+sz+'px "PingFang SC","Microsoft YaHei",sans-serif';g.fillText(s,x,y)
    }
    text(i?'PAPER   /   02':'CLAY   /   01',71,80,21,'#657b7b',600)
    text(i?'远山与近景':'器物的轮廓',68,172,59,ink,600)
    text(i?'把一座山折进纸里':'在转动中观察曲线',70,235,29)
    g.fillStyle=i?'#6b9397':'#b26f50';g.fillRect(73,287,62,5)
    text('YUNGU    ·    ART STUDIO',70,448,17,'#62787b',600)
    if(!i) {
      g.strokeStyle='#bea991';g.lineWidth=2
      g.beginPath();g.moveTo(478,425);g.lineTo(944,425);g.stroke()
      const vase=(x,y,w,h,clay)=>{
        g.save();g.translate(x,y);g.scale(w,h)
        const shape=new Path2D('M-38 -100 C-35 -61 -64 -69 -66 -18 C-66 4 -47 31 -35 54 L35 54 C47 31 66 4 66 -18 C64 -69 35 -61 38 -100 Z')
        const grad=g.createLinearGradient(-60,-8,70,0);grad.addColorStop(0,clay);grad.addColorStop(.4,'#f1d5ae');grad.addColorStop(1,clay)
        g.fillStyle=grad;g.fill(shape)
        g.strokeStyle=clay;g.lineWidth=1.3;g.stroke(shape)
        g.beginPath();g.ellipse(0,-100,38,5.1,0,0,Math.PI*2);g.fillStyle=clay;g.fill()
        g.clip(shape)
        for(let k=0;k<8;k++){g.beginPath();g.ellipse(0,k*4-28,80,8,0,0,Math.PI);g.stroke()}
        g.restore()
      }
      vase(700,308,1.85,2.13,'#b46144')
      vase(536,386,1.26,.69,'#5d9298')
      vase(867,364,.96,1.06,'#926446')
    }else{
      g.fillStyle='#e59a72';g.beginPath();g.arc(807,149,74,0,Math.PI*2);g.fill()
      for(let j=0;j<4;j++){
        g.fillStyle=['#cadcda','#97b5b1','#568488','#385761'][j]
        g.beginPath();g.moveTo(472,416)
        for(let k=0;k<12;k++)g.lineTo(472+39*k,187+58*j+42*Math.sin(k*.82+j)+21*Math.cos(k*2.15+j))
        g.lineTo(901,416);g.closePath();g.fill()
      }
    }
    g.restore()
  }
}
