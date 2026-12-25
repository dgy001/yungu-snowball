// Small original student-style paper cuts. Share the existing wayfinding atlas.
export function paperStudies(g) {
  for(let j=0;j<16;j++){
    g.save()
    g.translate(j%4*256,1024+Math.floor(j/4)*256)
    g.beginPath();g.rect(0,0,256,256);g.clip()
    const C=['#267070','#f2a32e','#4378ac','#b85d48','#7c6ba4','#488f85','#db7e34','#274566']
    const bg=['#e5b049','#a5c5cd','#e6d5c9','#79abb6','#ce8968','#e8ded0','#9aba95','#94bccf']
    const fill=(c,...a)=>{g.fillStyle=c;g.fillRect(...a)}
    const dot=(c,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
    const poly=(c,...p)=>{g.fillStyle=c;g.beginPath();for(let k=0;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);g.fill()}
    const white='#f8efd9'
    fill(white,0,0,256,256);fill(bg[j%8],10,10,236,229)
    dot(white,55+j*37%145,50+13*(j%5),31)
    for(let i=0;i<4;i++){
      const y=141+21*i
      poly(C[(j+i+1)%8],10,y,47,y-15*i,118,y+8,179,y-42+j,246,y-10,246,239,10,239)
    }
    if(j%3===0) {
      for(let i=0;i<5;i++){
        let x=17+i*44,h=85+((j+17*i)*43)%87
        fill(i%2?white:C[(j+i)%8],x,h,43,199-h)
        poly(C[(j+i+3)%8],x-5,h,x+22,h-31,x+48,h)
        for(let a=0;a<2;a++)fill('#36495a',x+6+17*a,h+8,11,18)
      }
    }else if(j%3===1){
      for(let i=0;i<8;i++){
        let x=22+30*i,y=91+(i*313+j*11)%82
        fill('#2c4a45',x,y,6,214-y)
        for(let d=0;d<3;d++)poly(i%2?white:'#28565e',x-21,y+22*d,x+3,y+22*d-42,x+26,y+22*d)
      }
    }else{
      for(let i=0;i<4;i++){
        let x=19+45*i,y=141-i*13
        poly(white,x,y,x+75,y-33,x+27,y+13)
        poly(C[(j+3)%8],x+27,y+13,x+75,y-33,x+42,y+18)
      }
    }
    for(let i=0;i<46;i++)dot('#fff5dbad',15+(i*87)%226,17+(i*211+j*13)%211,1.9)
    g.restore()
  }
}
