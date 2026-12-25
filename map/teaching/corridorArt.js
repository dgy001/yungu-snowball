// Hand-drawn paper textures on the unused right side of the enlarged
// portfolio atlas. No pupil photographs or real notes are embedded.
const tileSize=t=>t===41?[960,0,64,192]:t<3?[t*320,0,320,192]:t<9?
  [(t-3)%3*336,192+Math.floor((t-3)/3)*176,336,176]:
  t<25?[(t-9)%8*128,544+Math.floor((t-9)/8)*124,128,124]:
  t<33?[(t-25)%4*256,792+Math.floor((t-25)/4)*308,256,308]:
  [(t-33)%4*256,1408+Math.floor((t-33)/4)*320,256,320]
export function corridorUV(t,x,y){
  if(t===41)[x,y]=[1-y,x]
  const [a,b,w,h]=tileSize(t)
  return [(a+3+x*(w-6))/1024,1-(b+3+y*(h-6))/2048]
}
export function corridorArt(g){
  let state=718
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const ink='#1f2e3e',red='#bc3c32',milk='#fff9ea',jade='#35766c'
  const colors=['#edc050','#d1664b','#32857a','#3d6289','#bd8462','#7e8ca6','#609668','#a54544']
  const face='"Kaiti SC",KaiTi,STKaiti,"PingFang SC",sans-serif'
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
  const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
  function line(c,w,...v){
    g.strokeStyle=c;g.lineWidth=w;g.beginPath()
    for(let k=0;k<v.length;k+=2)g.lineTo(v[k],v[k+1])
    g.stroke()
  }
  function text(s,x,y,size,c=ink,style='500',font=face){
    g.font=style+' '+size+'px '+font;g.fillStyle=c;g.fillText(s,x,y)
  }
  function paint(t,draw){
    const [x,y,w,h]=tileSize(t)
    g.save();g.translate(1024+x,y);g.beginPath();g.rect(0,0,w,h);g.clip()
    draw(w,h)
    for(let i=0;i<w*h/59;i++)rect(rand()*w,rand()*h,rand()*5,rand()*1.8,rand()<.52?'#1b100f10':'#fffefa36')
    g.restore()
  }
  g.save()
  g.lineJoin=g.lineCap='round'
  for(let i=0;i<3;i++)paint(i,(w,h)=>{
    rect(0,0,w,h,'#e1c391')
    for(let j=0;j<260;j++)rect(rand()*w,rand()*h,rand()*2,rand()*150,'#90523712')
    text('D',27,69,47,ink,800,'Helvetica,Arial,sans-serif')
    text(['420','419','4F'][i],91,133,109,ink,800,'Helvetica,Arial,sans-serif')
    rect(98,150,181,3,'#734d30')
  })
  const headings=['騰云班','艺 术 展','校园手记','读书分享','Our Work','每日一问']
  const lines=['Velum','ART STUDIO','FIELD NOTES','READING','YUNGU','QUESTIONS']
  for(let i=0;i<6;i++)paint(i+3,(w,h)=>{
    rect(0,0,w,h,i%2?'#f6efdb':'#fffaf2')
    g.textAlign='center'; text(headings[i],168,104,65,i?colors[i+1]:ink,650)
    text(lines[i],168,143,i?20:29,ink,'italic 500','Georgia,serif')
    if(i)for(let j=0;j<3;j++)dot(153+j*15,32,4,colors[i+j-1])
  })
  // Small pencil drawings are anonymous game art. The paper shapes,
  // masking tape and push pins are separate meshes and cast their own edges.
  const notes=['0+1','加油！','见山','好运','听风','云谷','下雪啦','再试试',
    '看月亮','冬至','Hello!','雪仗','谷粒','草木','向上','明天见']
  for(let i=0;i<16;i++)paint(i+9,(w,h)=>{
    rect(0,0,w,h,['#fbe48a','#f6a58d','#ace0da','#f5cea4','#b6d3f4','#ebd9ed','#fcf3b0','#f4edd9'][i%8])
    g.translate(64,63);g.rotate((rand()-.5)*.18)
    g.textAlign='center'
    if(i%3===1){
      const c=colors[(i+3)%8]
      for(let k=0;k<7;k++)line(c,3,0,-9,Math.cos(k*.898)*29,Math.sin(k*.898)*27-9)
      dot(0,-9,16,'#ffe669');dot(-6,-12,2,ink);dot(6,-12,2,ink);line(ink,2,-5,-5,0,-2,5,-5)
      text(notes[i],1,44,20)
    }else{
      text(notes[i],0,10,notes[i].length>=3?30:37,i%3?ink:'#415579',600)
      line(i%2?red:jade,2,-38,27,29,25,43,20,27,30)
    }
  })
  for(let i=0;i<8;i++)paint(25+i,(w,h)=>{
    const c=colors[(i+2)%8],light=['#b9d6d5','#f8d975','#ef9b76','#96afcd'][i%4]
    rect(0,0,w,h,milk)
    text(['冬日 · 印象','沿溪观察','声景采集','形与色','纸桥实验','云谷四季','一棵树','小小建筑师'][i],19,44,25,ink,'650')
    rect(18,58,220,153,c)
    g.save();g.beginPath();g.rect(18,58,220,153);g.clip()
    if(i===6||i===1){
      for(let k=0;k<5;k++){
        const x=42+42*k
        line(milk,2,x,205,x-10,90)
        for(let j=0;j<6;j++){
          g.save();g.translate(x-2*j,186-17*j);g.rotate(j%2?.65:-.65)
          g.beginPath();g.ellipse(j%2?-11:11,0,16,6,0,0,Math.PI*2)
          g.fillStyle=j%2?milk:light;g.fill();g.restore()
        }
      }
    }else if(i===2||i===3){
      for(let k=0;k<50;k++){
        const t=(.18+.7*Math.abs(Math.cos(.17*k)))*(.21+.78*rand())
        rect(23+k*4.25,134-70*t,2.8,140*t,k%4?light:milk)
      }
    }else if(i===4||i===7){
      for(let j=0;j<3;j++)for(let k=0;k<5;k++){
        const x=5+50*k,y=214-39*j
        line(j%2?milk:light,4,x,y,x+26,y-40,x+50,y,x,y)
        dot(x+26,y-40,4,red)
      }
    }else{
      dot(158,94,27,'#f7de7a')
      for(let k=0;k<4;k++){
        const s=161+k*18
        g.beginPath();g.moveTo(9,s)
        for(let j=0;j<=12;j++)g.lineTo(14+j*20,s-72*rand()+12*j%17)
        g.lineTo(249,222);g.lineTo(11,225);g.fillStyle=[light,'#f4e5c7','#345665','#d8e3e3'][k];g.fill()
      }
    }
    g.restore()
    for(let j=0;j<5;j++)rect(19,226+j*10,136+rand()*74,2.6,'#7d7a72')
    rect(17,287,216,4,c);rect(164,276,67,4,light)
  })
  paint(41,(w,h)=>{
    g.save();g.translate(w,0);g.rotate(Math.PI*.5)
    rect(0,0,h,w,'#233d52')
    rect(8,10,4,44,'#ecb76c')
    g.textAlign='center'
    text('D421',102,48,47,'#fff9e9',700,'Helvetica,Arial,sans-serif')
    g.restore()
  })
  g.restore()
}
