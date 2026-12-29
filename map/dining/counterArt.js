import * as T from 'three'
import {drift,piers,returnX,returnZ} from './hallPlan.js'

import {windows,specials} from './servingPlan.js'

// One screen per fitted bay. Keep the school's blue numbered boards and
// four food illustrations, with no leftover screen on either open end.
export const displays=specials.map(i=>windows[i].x)
const height=2370
const ink='#f9ebca'
function artwork(){
  const img=document.createElement('canvas')
  img.width=1536
  img.height=height
  const c=img.getContext('2d')
  const disc=(x,y,a,b,k,r=0)=>{
    c.fillStyle=k
    c.beginPath();c.ellipse(x,y,a,b,r,0,Math.PI*2);c.fill()
  }
  const title=(word,x,y,size,fill=ink,bold=600)=>{
    c.fillStyle=fill
    c.font=bold+' '+size+'px "PingFang SC","Microsoft Yahei",sans-serif'
    c.fillText(word,x,y)
  }
  function rim(x,y,r,w,tone) {
    c.lineWidth=w
    c.strokeStyle=tone
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke()
  }
  let seed=1234
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  for(let index=0;index<4;index++){
    c.save()
    c.translate(index%2*768,Math.floor(index/2)*416)
    c.beginPath();c.rect(0,0,768,416);c.clip()
    const base=['#9e3725','#225b59','#a96621','#253954'][index]
    c.fillStyle=base;c.fillRect(0,0,768,416)
    const g=c.createLinearGradient(42,28,580,396)
    g.addColorStop(0,'#fad9a61f');g.addColorStop(.61,'#22100607');g.addColorStop(1,'#18090049')
    c.fillStyle=g;c.fillRect(0,0,768,416)
    for(let i=0;i<2800;i++)disc(random()*768,random()*416,random()*1.8,random()*1.5,i%2?'#fff5c216':'#20070217')
    for(let i=-2;i<4;i++)rim(36,552,158+i*18,2,'#edd49a2e')
    title('云 谷   ·   冬 日 食 堂',48,69,23)
    title(['暖 冬','鲜 蔬','谷 物','热 汤'][index],40,209,89)
    title(['WINTER BOWL','THE GREENS','GRAINS','SOUP'][index],51,265,26,ink,500)
    c.fillStyle='#f7d699';c.fillRect(51,302,59,4)
    // Tinted earthenware, kiln speckles and rim light.
    c.translate(584,206);c.rotate((index-2)*.48)
    c.shadowBlur=36;c.shadowColor='#120c09af';c.shadowOffsetY=21
    disc(0,0,194,194,'#baab8c')
    c.shadowColor='transparent'
    disc(0,0,191,191,'#fff2cd');rim(0,0,185,3,'#496976')
    disc(0,0,169,169,'#dbc3a2')
    const contents=['#893819','#a7b172','#dabd82','#bb7727'][index]
    disc(0,0,161,161,contents)
    for(let j=0;j<640;j++) {
      const a=random()*6.28,r=148*Math.sqrt(random())
      disc(Math.sin(a)*r,Math.cos(a)*r,4+5*random(),2+random()*(index===2?2:7),index===2?['#f6dfac','#ddbe75','#fff6da','#97602b','#f7e5bf'][j%5]:j%2?'#fff9c938':'#57241547',random()*3)
    }
    for(let i=0;i<24;i++){
      const a=i*2.4,r=Math.sqrt(random())*120,x=Math.cos(a)*r,y=Math.sin(a)*r
      const leaf=i%3===1||index===1
      disc(x+3,y+4,28,14,'#53240755',a)
      disc(x,y,29,16,leaf?['#36672f','#689329','#a3b042'][i%3]:['#b44617','#e58027','#d14b22'][i%3],a)
      disc(x-1,y-2,25,2,leaf?'#ccd478':'#fca661',a+.1)
    }
    if(index!==1){
      disc(-45,12,62,56,'#7b391259',.35)
      disc(-48,8,59,53,'#fff5c6',.35)
      disc(-44,7,31,29,'#f19c14')
      disc(-48,1,24,21,'#ffbe26')
      disc(-53,-11,12,6,'#ffe391',-.4)
    }
    for(let i=0;i<64;i++){
      const a=random()*6.283,r=Math.sqrt(random())*149
      disc(Math.cos(a)*r,Math.sin(a)*r,3+i%2,1.8,i%2?'#f1ddae':'#293323',a)
    }
    c.restore()
  }
  // The small lettering is cut out of the transparent band, retaining
  // the warm up-light on the cladding in the negative spaces.
  c.save()
  c.translate(30,855)
  c.strokeStyle='#e4d9be';c.lineCap='round';c.lineJoin='round';c.lineWidth=7
  const line=(...p)=>{
    c.beginPath();c.moveTo(p[0],p[1])
    for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])
    c.stroke()
  }
  c.beginPath()
  c.moveTo(22,83);c.lineTo(112,73)
  c.bezierCurveTo(112,-5,-3,7,11,91)
  c.bezierCurveTo(19,137,75,150,114,104);c.stroke()
  rim(176,80,50,7,'#e4d9be')
  line(226,30,226,131)
  c.beginPath();c.moveTo(265,5);c.lineTo(265,99)
  c.quadraticCurveTo(265,149,309,122);c.stroke()
  line(244,42,335,39,314,22);line(335,39,313,60)
  title('Y U N G U    S C H O O L',126,166,17,'#ded4bc',400)
  c.restore()
  c.save()
  c.translate(10,1070)
  title('餐 盘 回 收',44,76,61,ink,500)
  title('T R A Y    R E T U R N',49,126,25,'#d8b986')
  c.restore()

  // Original ink-and-paper harvest print for the shallow wall recess.
  c.save()
  c.beginPath();c.rect(480,844,1044,420);c.clip();c.translate(480,844)
  const paper=c.createLinearGradient(0,12,1024,372)
  paper.addColorStop(0,'#f8ead0');paper.addColorStop(.63,'#f4d1a3');paper.addColorStop(1,'#d39861')
  c.fillStyle=paper;c.fillRect(0,0,1044,420)
  for(let i=0;i<11040;i++)disc(random()*1044,random()*420,1.4*random(),random(),i%2?'#fff0db2a':'#35180120')
  disc(804,298,319,321,'#985d3c47')
  for(const [rad,col]of [[313,'#f4eddb'],[284,'#d0b991'],[280,'#faf1d6'],[259,'#b9996f'],[255,'#504a2d']])disc(804,276,rad,rad,col)
  for(let j=0;j<660;j++){
    const r=241*Math.sqrt(random()),a=random()*Math.PI*2,x=Math.cos(a)*r,y=Math.sin(a)*r
    const col=x>73?['#79a455','#48663b','#41522c','#acba61']:y< -17&&x< -65?['#bb6824','#c34829','#e48a2e','#e2ac36']:['#d0a978','#edd6a9','#f9e8c4','#baa07f']
    disc(804+x,275+y,15,7,'#3516055a',a);disc(804+x,273+y,14,6.5,col[j%4],a+j)
  }
  for(const [a,b]of [[-45,21],[-69,-24],[-4,-18]]){
    disc(755+a,238+b,55,69,'#efe4bc',a*.025)
    disc(755+a,236+b,52,63,'#fff1c9',a*.025)
  }
  disc(715,219,57,55,'#bd6c1c');disc(713,213,55,55,'#e39a18')
  disc(702,187,17,8,'#ffd982',-.46)
  for(let i=0;i<46;i++){
    const x=1050-random()*514,y=random()*407
    if(x>786||y<140)disc(x,y,4,2,'#fff1ce',Math.sin(i)*2.1)
  }
  c.fillStyle='#ae562f';c.fillRect(66,68,6,245)
  title('云 谷 食 堂',99,115,32,'#725338',500)
  title('一 粥 一 饭',91,220,79,'#4a392c',600)
  title('冬  日    /    W I N T E R',100,292,24,'#88623e',500)
  c.restore()
  for(let i=0;i<9;i++){
    c.save()
    c.translate(i%3*512,1296+Math.floor(i/3)*276)
    const blue=c.createLinearGradient(0,0,512,276)
    blue.addColorStop(0,'#173e77');blue.addColorStop(1,'#204e8b')
    c.fillStyle=blue;c.fillRect(0,0,512,276)
    c.textAlign='center'
    rim(256,78,39,3,'#f6f8ff')
    title(String(i+1),256,96,52,'#fff',500)
    title('供餐窗口',256,171,36,'#fff',500)
    title('Serving Counter No. '+(i+1),256,220,18,'#f0f6ff',500)
    c.restore()
  }
  // A small face on the centre white pier, in the unused strip of
  // the 2D sign atlas. It is a fixture, independent of match time.
  c.save()
  c.translate(1400,2255)
  disc(0,0,100,100,'#6d7375')
  disc(0,0,94,94,'#f6f6f1')
  for(let k=0;k<60;k++){
    c.rotate(Math.PI/30)
    c.fillStyle='#2c373d'
    c.fillRect(k%5?-1:-2,74, k%5?2:4,k%5?6:14)
  }
  c.lineCap='round'
  for(const [angle,len,w] of [[1.85,48,6],[3.176,66,4]]){
    c.save()
    c.rotate(angle);c.lineWidth=w;c.strokeStyle='#283538'
    c.beginPath();c.moveTo(0,5);c.lineTo(0,-len);c.stroke()
    c.restore()
  }
  disc(0,0,6,6,'#97533b')
  c.restore()
  return img
}
export function screenFaces(rect){
  for(const [i,x]of displays.entries()){
    rect(x,2.622,-76.745+drift(x),1.563,.813,.001945,-1,i%2*768,Math.floor(i/2)*416,768,416)
  }
  let number=0
  for(let i=windows.length-1;i>=0;i--){
    if(specials.includes(i))continue
    const {x}=windows[i]
    rect(x,2.622,-76.745+drift(x),1.563,.813,.001945,-1,number%3*512,1296+Math.floor(number/3)*276,512,276)
    number++
  }
}
export function counterArt(group){
  const xyz=[],uv=[],ix=[]
  function rect(x,y,z,w,h,nx,nz,l,t,a,b){
    const n=xyz.length/3
    for(const [s,r]of [[0,1],[1,1],[1,0],[0,0]]){
      xyz.push(x+nz*(s-.5)*w,y+(r-.5)*h,z-nx*(s-.5)*w)
      uv.push((l+2+(a-4)*s)/1536,1-(t+2+(b-4)*(1-r))/height)
    }
    ix.push(n,n+2,n+1,n,n+3,n+2)
  }
  screenFaces(rect)
  const central=piers[2]
  rect(central.x,2.671,central.z-central.depth-.008,.343,.343,0,-1,1296,2151,208,208)
  for(const {x,z,depth,dark}of piers)if(dark){
    for(const s of [-1,1]){
      rect(x+s*.406,2.516,z,.455,.224,s,0,11,845,381,191)
      rect(x,2.516,z+s*(depth+.006),.455,.224,0,s,11,845,381,191)
    }
  }
  for(const x of returnX){
    rect(x,1.261,returnZ+.395,.343,.091,-.001945,1,20,1075,402,147)
  }
  for(const [x,z]of [[89.842,-98.051],[95.485,-98.041]]){
    rect(x-.494,1.774,z,.486,.245,-.001945,1,11,845,381,191)
    rect(x+.337,1.748,z,.874,.304,-.001945,1,20,1075,402,147)
  }
  rect(103.87,1.93,-78.553,3.602,1.472,.001945,-1,480,844,1044,420)
  const g=new T.BufferGeometry(),tab=new T.CanvasTexture(artwork())
  tab.colorSpace=T.SRGBColorSpace
  tab.anisotropy=4
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(ix)
  const face=new T.Mesh(g,new T.MeshBasicMaterial({map:tab,toneMapped:false,alphaTest:.28}))
  face.name='Dining displays and pier lettering'
  group.add(face)
}
