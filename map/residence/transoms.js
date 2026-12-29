// Repaint four cells on the decoded, lossless runtime canvas. Keep the room
// coordinates, normal, UVs and the rest of the atlas completely unchanged.
// In particular the green notice has no reliably legible body text. Use a
// simple wayfinding graphic here, without inventing school notices.
const system='"PingFang SC","Microsoft YaHei",sans-serif'
const paper='#fff9e8'
function panel(c,x,y,w,h,r,fill){
  c.beginPath()
  c.roundRect(x,y,w,h,r)
  c.fillStyle=fill
  c.fill()
}
function diamond(c,x,y,w,h){
  c.beginPath()
  c.moveTo(x+w*.41,y+h*.043)
  for(const [a,b,d,e,f,g]of [
    [.467,-.014,.531,-.014,.59,.043],[.668,.115,.887,.33,.963,.41],
    [1.005,.459,1.005,.541,.963,.59],[.889,.662,.668,.884,.59,.957],
    [.531,1.014,.467,1.014,.41,.957],[.332,.884,.113,.667,.037,.59],
    [-.005,.541,-.005,.459,.037,.41],[.113,.333,.332,.115,.41,.043],
  ])c.bezierCurveTo(x+a*w,y+b*h,x+d*w,y+e*h,x+f*w,y+g*h)
  c.closePath()
  c.fillStyle=paper;c.fill()
}
function bedroom(c,boys){
  const accent=boys?'#007667':'#a43057'
  diamond(c,1,12,383,377)
  diamond(c,293,121,370,328)
  c.strokeStyle=accent;c.lineWidth=6.8;c.lineCap='square'
  for(let j=0;j<3;j++){
    const x=144+j*12.4,y=102+j*12.4
    c.beginPath();c.moveTo(236,y);c.lineTo(x,y);c.lineTo(x,401-y);c.lineTo(236,401-y);c.stroke()
    c.beginPath();c.moveTo(174,189+11*j);c.lineTo(228,189+11*j);c.stroke()
  }
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#142926'
  c.font='700 59px '+system
  c.fillText(boys?'男生宿舍':'女生宿舍',477,263,242)
  c.font='600 28px Arial,sans-serif'
  c.fillText(boys?'Boys’ Dormitory':'Girls’ Dormitory',477,320,228)
}
function wall(c,boys) {
  panel(c,0,0,236,333,6,'#126154')
  panel(c,12,12,212,5,1,'#ebbf6b')
  c.textAlign='center';c.textBaseline='middle';c.fillStyle=paper
  c.font='700 31px '+system
  c.fillText(boys?'男生宿舍':'宿舍活动厅',118,59,203)
  c.font='600 16px Arial,sans-serif'
  c.fillText(boys?'BOYS’ DORMITORY':'COMMON ROOM',118,96,206)
  c.strokeStyle=paper;c.lineWidth=3.4
  for(let n=0;n<3;n++){
    c.beginPath()
    c.moveTo(37,231+n*18);c.lineTo(118,166+n*18);c.lineTo(199,231+n*18)
    c.stroke()
  }
  c.fillStyle='#ebbf6b'
  c.beginPath();c.arc(172,161,16,0,Math.PI*2);c.fill()
  c.fillStyle=paper;c.font='700 18px Arial,sans-serif'
  c.fillText('E    /    1 F',118,298)
}
// The packed first two quads have identical printed dimensions, but
// different physical widths. Read the UV rectangles from the six vertices
// instead of rounding differently at each mip level.
export function sharpenSigns(texture,vertices){
  const image=texture.image
  const canvas=document.createElement('canvas')
  canvas.width=image.width;canvas.height=image.height
  const c=canvas.getContext('2d')
  c.drawImage(image,0,0)
  for(const id of [0,1,17,18]){
    const u=[],v=[]
    for(let k=0;k<6;k++){
      const i=id*30+k*5
      u.push(vertices[i+3]*canvas.width);v.push((1-vertices[i+4])*canvas.height)
    }
    const x=Math.round(Math.min(...u)),y=Math.round(Math.min(...v))
    const width=Math.round(Math.max(...u))-x,height=Math.round(Math.max(...v))-y
    c.save()
    c.clearRect(x-1,y-1,width+2,height+2)
    c.translate(x,y)
    c.scale(width/(id<2?663:236),height/(id<2?453:333))
    if(id<2)bedroom(c,id===1)
    else wall(c,id===17)
    c.restore()
  }
  texture.image=canvas
  texture.needsUpdate=true
}
