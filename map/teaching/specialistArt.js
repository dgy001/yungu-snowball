// Original teaching sketches and a short two-part rehearsal exercise.
// Kept on the existing lesson sheet to avoid extra material slots.
export function specialistArt(g){
  g.save()
  g.translate(0,2560)
  g.lineCap='round'
  const ink='#263443',teal='#258476',red='#bd6041'
  const text=(s,x,y,h,c=ink)=>{
    g.fillStyle=c;g.font='500 '+h+'px "PingFang SC","Microsoft YaHei",sans-serif'
    g.fillText(s,x,y)
  }
  const line=(c,w,...a)=>{
    g.strokeStyle=c;g.lineWidth=w;g.beginPath()
    g.moveTo(a[0],a[1])
    for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
    g.stroke()
  }
  const circ=(x,y,r,c)=>{
    g.strokeStyle=c;g.lineWidth=4
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()
  }
  const phrase=[2,4,6,3,4,2,1,0,2,4,2,4,5,6,3,1,0,1,4,5,3,2,3,4,4,6,3,1,2,3,2,0]
  function staff(x,y,w,n,h){
    for(let j=-2;j<=2;j++)line(ink,h*.095,x,y+j*h,x+w,y+j*h)
    for(let k=0;k<=2;k++)line(ink,h*.156,x+w*k/2,y-2*h,x+w*k/2,y+2*h)
    for(let i=0;i<8;i++){
      const t=phrase[(n+i)%32],u=x+w*(i+.5)/8,v=y+(4-t)*h/2
      const s=t>4?-1:1
      g.fillStyle=ink;g.beginPath();g.ellipse(u,v,h*.66,h*.469,-.34,0,Math.PI*2);g.fill()
      line(ink,h*.13,u+s*.576*h,v,u+s*.576*h,v-s*3.17*h)
    }
  }
  for(let s=0;s<2;s++){
    g.save()
    g.translate(336*s,0)
    const page=g.createLinearGradient(0,0,336,0)
    page.addColorStop(0,'#ebe4d8');page.addColorStop(.16,'#fffdf0')
    page.addColorStop(.93,'#f8f4e3');page.addColorStop(1,'#ddd3bd')
    g.fillStyle=page;g.fillRect(0,0,336,512)
    text(s?'II    ·    ANDANTE':'I    ·    ALLEGRO',102,55,19)
    for(let j=0;j<6;j++)staff(26,93+73*j,281,s*16+8*j,8)
    g.restore()
  }
  g.fillStyle='#f3f5ef';g.fillRect(672,0,1376,512)
  text('合奏练习',729,82,46,teal)
  text('听见其他声部',731,148,27)
  text('4 / 4      ·      96',732,201,24,red)
  staff(1053,87,425,0,16);staff(1481,87,463,8,16)
  staff(1053,180,425,16,16);staff(1481,180,463,24,16)
  line(red,4,1172,123,1190,147,1209,123)
  g.translate(672,256)
  text('怎样让灯泡亮起来？',58,93,43,teal)
  text('电源    导线    开关    灯泡',61,175,26)
  line(ink,5,693,73,549,73,549,192,675,192)
  line(ink,5,702,192,878,192,878,130,878,99,878,73,759,73)
  circ(726,73,33,ink)
  line(red,5,705,52,747,94);line(red,5,705,94,747,52)
  line(ink,6,675,154,675,230);line(ink,7,702,174,702,210)
  text('＋',636,153,26,red)
  line(teal,4,934,132,1037,132);line(teal,4,1026,120,1037,132,1026,144)
  circ(1167,106,54,red)
  for(let j=0;j<3;j++)line(ink,5,1137,162+13*j,1197,162+13*j)
  for(let j=-3;j<=3;j++){
    const a=j*.633
    line(red,5,1167+77*Math.sin(a),106-77*Math.cos(a),1167+94*Math.sin(a),106-94*Math.cos(a))
  }
  g.restore()
}
