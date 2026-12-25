// All pixels come from the current camera. The canvas never leaves the device.
const key='yungu.solstice.card.1'
function stamp(ctx,x,y){
  ctx.save()
  ctx.translate(x,y);ctx.rotate(-.18)
  ctx.strokeStyle=ctx.fillStyle='#b64c3d'
  for(const r of [66,60]){
    ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.lineWidth=r>64?3.6:1.9;ctx.stroke()
  }
  ctx.lineWidth=2.7;ctx.lineCap='round'
  ctx.save()
  for(let i=0;i<6;i++){
    ctx.rotate(Math.PI/3)
    ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,29)
    for(const s of [-1,1]){ctx.moveTo(0,15);ctx.lineTo(8*s,22)}
    ctx.stroke()
  }
  ctx.restore()
  ctx.font='bold 15px "PingFang SC", sans-serif';ctx.textAlign='center'
  ctx.fillText('云 谷',0,-36);ctx.fillText('冬日教室',0,45)
  ctx.restore()
}
function compose(image,words,date){
  const paper=document.createElement('canvas')
  const w=paper.width=1648,h=Math.min(1850,Math.round(1544*image.height/image.width))
  paper.height=h+384
  const c=paper.getContext('2d')
  c.fillStyle='#fffaf0';c.fillRect(0,0,w,paper.height)
  const dh=Math.min(image.height,h/1544*image.width)
  c.drawImage(image,0,(image.height-dh)/2,image.width,dh,52,52,1544,h)
  c.fillStyle='#826d5b';c.font='500 24px "PingFang SC", sans-serif'
  c.fillText('云 谷 学 校    /    雪 球 大 战',60,h+110)
  c.textAlign='right';c.fillText(date,w-60,h+110);c.textAlign='left'
  c.fillStyle='#273542';c.font='bold 42px "Songti SC",serif';c.fillText('给以后的我',58,h+182)
  c.font='39px "Kaiti SC","STKaiti","Songti SC",serif'
  const lines=['']
  for(const letter of words.trim()){
    const s=lines.at(-1)+letter
    if(c.measureText(s).width>1310)lines.push(letter)
    else lines[lines.length-1]=s
  }
  lines.forEach((line,i)=>c.fillText(line,59,h+252+57*i))
  stamp(c,1497,h+247)
  return paper
}
export function cardEditor(pop,ice,seat,B,icon,touch){
 const scene=document.createElement('canvas')
 scene.width=ice.width;scene.height=ice.height
 scene.getContext('2d').drawImage(ice,0,0)
 const d=new Date(),pad=n=>('0'+n).slice(-2)
 const stamp=[d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('.')+'   '+pad(d.getHours())+':'+pad(d.getMinutes())
 pop.innerHTML='<div class="dialog"><article class="winter-card" role="dialog" aria-label="给以后的我">'+
    icon('resume','X','回教室')+'<h2>给以后的我</h2><div id="print"></div>'+
    '<input maxlength="56" id="line" aria-label="写一句话" placeholder="今天有什么小事，怕以后会忘？" autocomplete="off">'+
    '<div class="card-actions">'+B('download-card','保存图片')+
    (seat.mine()>=0?B('keep-card',seat.hasCard()?'替换桌上那张':'留在桌上'):'')+
    (seat.hasCard()?B('open-card','读旧卡片'):'')+'</div>'+
    '<p id="card-info">'+(seat.mine()<0?(touch?'对准课桌，点选座位后可把卡片留在桌上。':'用 G 选好座位后，还可以把卡片放在课桌上。'):'桌上只放一张，保存在本机浏览器里。清理数据前请保存图片。')+'</p></article></div>'
 const input=pop.querySelector('#line'),preview=pop.querySelector('#print'),info=pop.querySelector('#card-info')
 const action=k=>pop.querySelector('[data-key="'+k+'"]')
 let paper,reading=false
 function draw(){
   paper=compose(scene,input.value,stamp)
   preview.replaceChildren(paper)
 }
 input.oninput=draw;draw()
 action('download-card').onclick=()=>{
   const a=document.createElement('a')
   a.href=paper.toDataURL('image/png');a.download='云谷·给以后的我-'+(reading?'留在桌上的':stamp.replace(/[^0-9]/g,''))+'.png'
   a.click()
 }
 const keep=action('keep-card'),open=action('open-card')
 if(keep)keep.onclick=()=>{
   try{
     localStorage.setItem(key,paper.toDataURL('image/jpeg',.924))
     seat.placeCard();info.textContent=touch?'已放好。下次从暂停菜单打开明信片，就能重读。':'已经放在红围巾前面的桌上。按 N 能再看到。'
     keep.textContent='替换桌上那张'
   }catch{info.textContent='这个浏览器没有存下卡片，请点「保存图片」保留。'}
 }
 if(open)open.onclick=()=>{
   if(reading){
     reading=false;draw();input.hidden=false;if(keep)keep.hidden=false
     open.textContent='读旧卡片';return
   }
   let url
   try{url=localStorage.getItem(key)}catch{}
   if(!url?.startsWith('data:image/jpeg;base64,')){info.textContent='这台设备上找不到旧卡片。';return}
   const photo=new Image()
   photo.onload=()=>{
     reading=true;input.hidden=true;if(keep)keep.hidden=true
     paper=document.createElement('canvas');paper.width=photo.width;paper.height=photo.height
     paper.getContext('2d').drawImage(photo,0,0)
     preview.replaceChildren(paper);open.textContent='回到刚才的照片'
   }
   photo.src=url
 }
 input.focus()
}
export function storedPhoto(){
  try{
   const data=localStorage.getItem(key)
   return data?.startsWith('data:image/jpeg;base64,')?data:null
  }catch{return null}
}

