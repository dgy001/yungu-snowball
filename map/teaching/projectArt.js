// The right half of the existing gallery atlas is shared by pin-ups, wall
// pockets and project sheets. Original drawings only, no names or portraits.
export function projects(ctx){
  const g=ctx
  const ink='#394e5e',rust='#c46849',navy='#39567d',gold='#db9639',teal='#327979'
  const colors=[navy,teal,rust,gold,'#6c6491','#758b58']
  let state=13714
  const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const rect=(c,...p)=>{g.fillStyle=c;g.fillRect(...p)}
  const path=(c,w,...a)=>{
    g.strokeStyle=g.fillStyle=c;g.lineWidth=w||1;g.beginPath()
    for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
    w?g.stroke():g.fill()
  }
  const ell=(c,x,y,a,b,t=0,w=0)=>{
    g.strokeStyle=g.fillStyle=c;g.lineWidth=w||1;g.beginPath()
    g.ellipse(x,y,a,b,t,0,Math.PI*2);w?g.stroke():g.fill()
  }
  function words(c,x,y,size,t){
    g.fillStyle=c;g.font='600 '+size+'px "Kaiti SC","STKaiti","PingFang SC",sans-serif'
    g.fillText(t,x,y,216)
  }
  function note(x,y,width,count){
    for(let j=0;j<count;j++){
      const end=x+width*(.65+.35*r())
      for(let a=x;a<end;a+=13){
        if(r()<.11)continue
        const b=y+j*16+r()*2
        for(let k=0;k<4;k++)
          path('rgba(39,60,77,.68)',1,a+r()*8,b-7+r()*9,a+r()*10,b-9+r()*10,a+r()*9,b-8+r()*10)
      }
    }
  }
  const titles=['银杏叶脉','拱与桥','冬至日影','雪花的六角','池塘观察','校园地形','桂花标本','桁架的承重','月相记录','雪晶观察','西溪的鸟','等高线','香樟叶片','悬索桥','看星星','折纸实验']
  for(let j=0;j<16;j++){
    g.save();g.translate(1024+256*(j%4),384*Math.floor(j/4))
    g.beginPath();g.rect(0,0,256,384);g.clip()
    const color=colors[j%6],dark=j===14||j===9
    rect(['#faf7ed','#f0f3ef','#f9f6ee','#fcfaf7'][j%4],0,0,256,384)
    for(let y=24;y<362;y+=16)rect('#95abb239',12,y,232,1)
    if(j%2)for(let x=16;x<250;x+=16)rect('#95abb21d',x,24,1,338)
    rect(color,14,23,6,34)
    words(color,29,48,22,titles[j])
    words(ink,195,41,11,'NO. '+(j+1))
    path(color,2,13,60,240,60)
    const motif=j%6
    if(dark)rect('#233c5d',14,74,228,189)
    if(motif===0){
      const leaf=j===0?'#d9ac42':j===6?'#9fa95c':'#4e8762'
      for(let k=0;k<4;k++){
        const x=118+(k%2?1:-1)*(33+r()*28),y=113+Math.floor(k/2)*79
        g.save();g.translate(x,y);g.rotate(k%2?.53:-.67)
        if(!j){
          for(let a=-.98;a<1;a+=.045){
            const h=65+4*r()-9*Math.exp(-Math.abs(a)*27)
            path(r()>.5?leaf:'#e6be53',3.4,0,26,h*Math.sin(a),26-h*Math.cos(a))
          }
        }else {
          ell(leaf,0,0,19,38)
          for(const s of [-1,1])for(let m=-3;m<=3;m++)
            path('#efdc83',.9,0,m*7,s*(18-Math.abs(m)*2),m*7-8)
        }
        path('#927949',1.5,0,-32,0,48,5,55)
        g.restore()
      }
    }else if(motif===1){
      path(ink,3,14,183,242,183)
      for(let k=0;k<3;k++){
        const x=22+71*k
        g.beginPath();g.arc(x+35,221,34,Math.PI,2*Math.PI)
        g.strokeStyle=rust;g.lineWidth=5;g.stroke()
        path(ink,3,x,182,x,233)
      }
      for(let i=0;i<=10;i++){
        const x=19+21.8*i,y=j===13?94+64*Math.sin(i*Math.PI/10):122+23*(i%2)
        path(color,2.4,x,182,x,y)
        if(i){const p=j===13?94+64*Math.sin((i-1)*Math.PI/10):122+23*((i-1)%2);path(ink,2,x-21.8,p,x,y)}
      }
      path(teal,2,19,246,230,246);words(ink,87,111,13,'F = m g')
    }else if(motif===2){
      if(!j||j===2){
        ell('#edb546',74,116,26,26)
        for(let k=0;k<12;k++){
          const a=k*Math.PI/6
          path(gold,2,74+33*Math.cos(a),116+33*Math.sin(a),74+44*Math.cos(a),116+44*Math.sin(a))
        }
        path(ink,3,27,233,229,233,122,149,122,233)
        path(rust,2,87,126,122,149,230,233,124,233)
        path('#9eabb5',4,127,229,216,229)
      }else{
        for(let k=0;k<8;k++){
          const a=k*Math.PI/4,x=128+82*Math.sin(a),y=168+71*Math.cos(a)
          ell('#506880',x,y,13,13)
          ell('#f6d582',x,y,2+11*(1+Math.cos(a))*.5,13)
          if(dark)for(let l=0;l<10;l++)ell('#f3f6ec',22+r()*207,79+r()*171,1,1)
        }
        ell(teal,128,168,24,24);ell('#acc780',123,163,9,14,.4)
      }
    }else if(motif===3){
      g.save();g.translate(126,168)
      const c=dark?'#f0f2e7':navy
      for(let a=0;a<6;a++){
        g.rotate(Math.PI/3)
        path(c,3,0,0,0,-91)
        for(let h=25;h<85;h+=18)for(const s of [-1,1])
          path(c,2.5,0,-h,s*18,-h-14,s*17,-h-22)
        path(dark?'#86b3cc':teal,2,0,-41,23,-40,39,-23)
      }
      g.restore()
    }else if(motif===4){
      ell('#b7d4d7',130,200,96,35)
      for(let k=0;k<4;k++)ell(teal,54+51*k,207+k%2*14,15,4,-.15)
      path(ink,2,125,161,130,206,142,209,130,206,111,174,109,213)
      ell('#7898a6',123,151,60,26,-.3)
      ell(ink,116,145,39,16,-.31)
      path('#84a4b4',13,163,137,150,108,173,88)
      path(gold,0,179,81,222,94,178,94)
      ell(ink,174,87,12,11);ell('white',178,85,2.2,2.2)
    }else{
      for(let k=0;k<11;k++){
        const p=[]
        for(let a=0;a<6.4;a+=.043){
          const w=18+7*k+6*Math.cos(5*a)+9*Math.sin(3*a+.7)
          p.push(128+1.1*w*Math.cos(a),169+.85*w*Math.sin(a))
        }
        path(k%3===0?teal:'#a9b388',k%3===0?2:1,...p)
      }
      path(rust,3,23,223,90,176,129,177,192,109,234,96)
    }
    note(22,282,202,4)
    rect(color,18,356,43,3);rect('#b0b7b1',64,356,161,2)
    g.restore()
  }
  // Four horizontal title strips. A classroom name cannot be inferred here.
  for(let i=0;i<4;i++){
    const x=1024,y=1536+i*128
    rect(['#316c71','#c26c46','#4e7094','#756592'][i],x,y,1024,128)
    words('#fef5df',x+30,y+80,43,['自然笔记','桥梁工坊','仰望星空','冬日实验'][i])
    g.fillStyle='#fcf7ed';g.font='500 25px "Helvetica Neue", sans-serif'
    g.fillText(['FIELD NOTES','MODEL STUDIES','NIGHT SKY','WINTER LAB'][i],x+292,y+81)
    for(let k=0;k<3;k++)ell('#e2c092',x+859+44*k,y+63,11,11)
  }
}
