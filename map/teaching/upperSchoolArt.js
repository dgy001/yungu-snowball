// A small set of original upper-school posters. No names, borrowed
// photos, real notices, assessment records or fabricated timetables.
export function upperSchoolArt(g){
  g.save()
  g.translate(0,1024)
  let seed=2106
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const white='#fcfbf4',navy='#253c54'
  const tones=['#317c86','#d88b37','#8a5674','#4864a0']
  const titles=['河岸植物志','光与影','校园声音地图','结构与承重']
  const en=['RIVER STUDY','OPTICS','SOUND ATLAS','STRUCTURES']
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function label(s,x,y,sz,c,w=500){
    g.fillStyle=c;g.font=w+' '+sz+'px "PingFang SC", "Microsoft Yahei", sans-serif'
    g.fillText(s,x,y)
  }
  function line(c,w,...p){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath()
    for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
    g.stroke()
  }
  function dot(x,y,r,c){g.beginPath();g.fillStyle=c;g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function chart(x,y,w,h,k,j){
    g.save();g.translate(x,y);g.scale(w/150,h/86)
    const c=tones[k],ink=k===1?'#fbf0dc':navy
    rect(0,0,150,86,['#bfd9cc','#25334b','#edddca','#cadce3'][k])
    if(k===0){
      for(let i=0;i<5;i++){
        const a=23+24*i+rand()*12,b=12+rand()*15
        line('#52775b',2,a,79,a,b)
        for(let j=0;j<5;j++){
          const s=j%2?-1:1
          g.beginPath();g.fillStyle=j%3?'#648954':c;g.ellipse(a+s*6,b+j*8,11,4,s*-.64,0,Math.PI*2);g.fill()
        }
      }
    }else if(k===1){
      line(white,1.3,47,70,76,15,103,70,47,70)
      line(ink,2.2,6,34+j,59,47,90,46)
      for(let i=0;i<6;i++)line(['#f6925b','#eec55d','#d6df7d','#86cda2','#8490ff','#9982c0'][i],2,90,46,145,21+7*i)
    }else if(k===2){
      for(let i=0;i<42;i++){
        const v=(.62+.33*Math.cos(i*.4+j))*(6+29*rand())
        rect(7+i*3.3,43-v,2,v*2,i>27?'#c76935':c)
      }
    }else{
      for(let i=0;i<6;i++){
        const a=10+i*22
        line(ink,2,a,63,a+11,32+.5*j,a+22,63,a,63)
        if(i<5)line(c,2,a+11,32+.5*j,a+33,32+.5*j)
        dot(a,63,2.6,'#b96c39')
      }
      line(ink,2,76,6,76,29,70,20)
    }
    g.restore()
  }
  for(let k=0;k<4;k++){
    g.save();g.translate(k%2*512,Math.floor(k/2)*160)
    const bg=['#254b46','#274059','#3a393e','#223d50'][k]
    rect(0,0,512,160,bg)
    label(titles[k],20,36,20,white,650);label(en[k],20,54,9,'#f1c37b')
    chart(19,69,117,70,k,0)
    for(let j=0;j<5;j++){
      const x=151+69.8*j
      g.save();g.translate(x,14+rand()*8);g.rotate((rand()-.5)*.082)
      rect(1,1,62.5,121,'#161d25');rect(0,0,62,120,white)
      rect(5,8,30,2,tones[k]);chart(5,15,52,34,k,j+1)
      for(let i=0;i<9;i++)rect(6,56+i*6,27+20*rand(),1.55,'#797e82')
      rect(6,110,46,3,tones[k]);dot(31,3,2.6,['#eac06b','#8c7242','#b45a54'][j%3])
      g.restore()
    }
    g.restore()
  }
  for(let k=0;k<4;k++){
    g.save();g.translate(256*k,320)
    rect(0,0,256,144,'#e2e6e6')
    rect(0,0,256,14,navy);rect(0,14,56,130,'#c0d4d5')
    for(let i=0;i<7;i++)rect(8,26+i*13,20+22*rand(),3,tones[k])
    rect(67,22,177,113,white)
    label(titles[k],79,43,12,navy,700)
    chart(79,53,95,60,k,1)
    for(let i=0;i<7;i++)rect(184,57+i*8,23+24*rand(),2,'#8d9196')
    g.restore()
    g.save();g.translate(256*k,464)
    rect(0,0,256,150,'#e6c188')
    label('D',26,48,28,navy,750)
    label((k+2)+'F',70,100,76,navy,800)
    rect(72,116,134,3,'#9c7450')
    g.restore()
  }
  for(let j=0;j<16;j++){
    const k=j%4
    g.save();g.translate(j%8*128,614+Math.floor(j/8)*205)
    rect(0,0,128,205,j%3?'#f9f7ef':'#ecebe4')
    rect(9,11,38,5,tones[k])
    label(titles[k],8,37,15,navy,680)
    chart(9,47,110,65,k,j)
    for(let i=0;i<7;i++)rect(9,126+7*i,54+53*rand(),2,'#697381')
    rect(9,183,107,2,tones[k]);label(en[k],9,196,7,tones[k],700)
    g.restore()
  }
  g.restore()
}
export function upperUV(t,x,y){
  if(t<4)return [t%2*512+5+502*x,Math.floor(t/2)*160+4+152*y]
  if(t<8)return [(t-4)*256+4+248*x,324+136*y]
  if(t<12)return [(t-8)*256+4+248*x,468+142*y]
  return [(t-12)%8*128+2+124*x,616+Math.floor((t-12)/8)*205+201*y]
}
