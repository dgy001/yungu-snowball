// Original interpretation of the school's wetland project. The narrow path
// along the fence is kept clear. The optics face out across the river.
import * as T from 'three'
import {text,disc,line,path} from './printRoom.js'
import {ink,navy,white,grey,snow,orange,teal,yellow} from './siteKit.js'
const {PI,cos,sin}=Math
const cedar='#ad6d3f',pine='#73492d',dark='#20443f',sea='#3b7166'
export function fieldGuide(stamp){
  stamp('flycatcher',1012,536,(g,w,h)=>{
    g.fillStyle='#f3ebd1';g.fillRect(0,0,w,h)
    // Printed valley and the bird's long, paired tail feathers.
    g.save()
    g.beginPath();g.rect(0,0,533,h);g.clip()
    g.fillStyle='#c2ddcc';g.fillRect(0,0,533,h)
    disc(g,331,143,104,'#f5ad47')
    for(let n=0;n<3;n++){
      g.fillStyle=['#88b8a1','#548675','#285c55'][n];g.beginPath()
      for(let i=0;i<=540;i+=3){
        const t=i*.012+n*1.44
        g.lineTo(i,281+n*64+52*sin(t)+16*cos(t*2.41)+6*sin(t*7))
      }
      g.lineTo(540,h);g.lineTo(0,h);g.fill()
    }
    for(let a=0;a<=26;a++){
      let x=((a*293)%548),y=476-144*sin(a)*sin(a)
      line(g,'#a6bf8b',2,x,551,x+17,y+62,x+12,y)
      line(g,'#b6c68c',6,x+12,y,x+10,y-32)
    }
    path(g,'#382d22','M-12 237 Q122 305 215 270 L318 246 L496 142 L511 142 L427 206 L537 194 L537 207 Q421 206 375 234 L213 291 Q111 313 -27 268Z')
    path(g,'#fff8ea','M286 204 C218 288 116 411 25 474 C56 480 144 418 202 346 C106 469 44 492 61 518 C169 469 269 281 304 219Z')
    path(g,'#e1e2d2','M316 138 Q342 206 270 250 L234 249 L270 203 L282 136Z')
    path(g,'#fffcee','M230 270 Q251 175 294 129 Q342 160 321 209 L313 192 Q285 254 230 270Z')
    for(let i=0;i<5;i++)line(g,'#bcc5ba',2,246+i*8,251-i*6,291+i*4,177)
    path(g,'#152d34','M329 155 L304 202 Q274 188 273 155 Q266 135 268 123 L218 93 L250 96 L226 71 Q253 93 280 97 Q313 93 338 126 L386 141 L341 144 Z')
    disc(g,315,123,11,'#68cada');disc(g,315,123,7,'#111c24');disc(g,318,120,2,'#fff')
    for(let k=0;k<2;k++)line(g,'#33423d',4,282+k*19,236,299+k*16,255,308+k*19,254)
    for(let i=0;i<15;i++){
      g.save();g.translate(432+67*cos(i*15),188+36*sin(i*22));g.rotate(i*3.734)
      path(g,i%2?sea:dark,'M0 0 Q16 -21 54 1 Q28 15 0 0');g.restore()
    }
    g.restore()
    line(g,sea,3,581,91,959,91)
    text(g,'云谷  /  自然观察',583,64,30,sea,650)
    text(g,'01',958,67,45,sea,800,'right')
    text(g,'寿带鸟',581,204,85,dark,850)
    text(g,'Asian Paradise Flycatcher',586,247,26,dark,500)
    for(let j=0;j<2;j++){
      const y=306+j*55
      disc(g,602,y-9,14,sea);text(g,String(j+1),602,y-2,18,white,600,'center')
      text(g,j?'留意两根长长的尾羽':'看看眼睛周围的蓝圈',636,y,29,dark,500)
    }
    g.fillStyle=dark;g.fillRect(533,418,479,119)
    text(g,'西溪湿地  ·  鸟类繁殖保护计划',578,469,25,white,600)
    text(g,'XIXI  /  FIELD NOTES',581,503,19,'#adcab2',500)
  })
}
function sign({box,plank,bar,wood,rod,cyl,contact,print}){
  contact(3.6,1.635,0,0,.011)
  for(const a of [-1,1]){
    const x=a*1.177
    bar(cedar,[x,-.057,0],[x,2.243,0],.135,.144,wood)
    box(dark,x,.133,0,.186,.267,.187)
    padFoot(x)
    bar(pine,[x,1.953,0],[x,2.226,.361],.064,.076,wood)
    for(const z of [-.146,.146])for(const y of [.781,1.915])cyl('#7d786b',x,y,z*.545,.026,.027,PI/2)
    print('flycatcher',0,1.381,a*.061,2.087,1.093,a<0?PI:0)
  }
  for(let j=0;j<5;j++)plank(cedar,0,.894+.244*j,0,2.312,.239,.093)
  function padFoot(x){box('#6e7062',x,.034,0,.343,.106,.461)}
  for(const y of [.758,2.003])plank(pine,0,y,0,2.54,.08,.194)
  box(dark,0,2.235,0,2.851,.107,.843,0,0,.11)
  box(snow,0,2.302,.009,2.826,.031,.84,0,0,.11)
  for(const a of [-1,1])plank('#5a4837',0,2.202+a*.047,-a*.419,2.86,.096,.038)
}
const rubber='#343f38',green='#68775a'
const lens=new T.MeshStandardMaterial({color:'#416969',roughness:.095,metalness:.8})
function spottingScope({cyl,rod,ball,box,pad,contact,bar,satin}){
  contact(1.713,1.681,0,0,.012)
  cyl(dark,0,.043,0,.458,.108)
  for(let j=0;j<3;j++){
    const a=j*PI*2/3-.42,x=cos(a),z=sin(a)
    rod(ink,[.424*x,.075,.424*z],[.057*x,1.163,.057*z],.027)
    rod(grey,[.323*x,.381,.323*z],[.06*x,1.163,.06*z],.031)
    rod(ink,[0,.698,0],[.351*x,.343,.351*z],.014)
    cyl(rubber,.414*x,.098,.414*z,.046,.078)
  }
  cyl(ink,0,1.068,0,.056,.674)
  for(const h of [1.157,1.266])cyl(grey,0,h,0,.091,.036)
  cyl(rubber,0,1.302,0,.068,.257,0,PI/2)
  rod(ink,[.093,1.293,0],[.207,1.042,-.391],.019)
  rod(green,[.19,1.087,-.323],[.248,.964,-.52],.027)
  // Binocular viewer with focus wheel, hood, barrels and eyecups.
  box(ink,0,1.436,-.04,.329,.052,.378)
  for(const a of [-1,1]){
    const x=a*.119
    for(const [c,z,r,d]of [[ink,-.347,.054,.132],[green,-.238,.063,.084],[rubber,-.134,.074,.156],
      [green,.052,.095,.265],[rubber,.194,.097,.031],[green,.275,.107,.148],[ink,.361,.111,.045]]){
      cyl(c,x,1.481,z,r,d,PI/2)
    }
    for(const z of [.386,-.416])cyl('#a8d1d4',x,1.481,z,z>0?.093:.038,.009,PI/2,0,lens)
  }
  cyl(rubber,0,1.541,-.092,.049,.119,PI/2)
  cyl(orange,0,1.541,-.036,.051,.012,PI/2)
}
const ring=new T.TorusGeometry(.366,.086,12,48)
const tape=new T.TorusGeometry(.366,.089,12,5,.249)
function buoy({rod,part,box,cyl,hoop,contact,satin}){
  contact(1.286,.656,0,0,.023)
  box(ink,0,.031,-.094,.602,.076,.342)
  for(const a of [-1,1]){
    box('#394948',.242*a,.758,-.094,.043,1.462,.041)
    rod(white,[a*.221,1.417,-.102],[a*.283,1.392,.047],.018)
  }
  box(ink,0,1.486,-.094,.552,.052,.058)
  part(ring,'#eb5220',0,1.067,.03,1,1,1,0,0,0,satin)
  for(let j=0;j<4;j++){
    const a=(j+.5)*PI/2
    part(tape,white,0,1.067,.03,1,1,1,0,0,a-.124,satin)
    const p=t=>[.456*cos(t),1.067+.456*sin(t),.027]
    const v=p(a+PI/4)
    rod('#ffb350',p(a),v,.013)
    rod('#ffb350',v,p(a+PI/2),.013)
  }
  for(let i=0;i<4;i++)hoop('#f9ba45',0,.437,-.021+i*.021,.146)
}
export function wetland(c){
  if(c.s.key==='fieldGuide')sign(c)
  else if(c.s.key==='optics')spottingScope(c)
  else buoy(c)
}
