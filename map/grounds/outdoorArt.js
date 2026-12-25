import {fieldGuide} from './wetland.js'
import {printRoom,disc,line,text,path} from './printRoom.js'
import {ink,navy,blue,teal,white,red,yellow,orange,grey} from './siteKit.js'
const {PI,sin,cos}=Math
function surface(g,w,h,c){
  g.fillStyle=c;g.fillRect(0,0,w,h)
}
function word(g,name,x,y,h,w,colour=white,weight=800){
  text(g,name,x,y,h,colour,weight,'center',w)
}
export function fieldInk(){
  const page=printRoom(2048,2048,.33)
  const stamp=page.ink
  stamp('clock',843,342,(g,w,h)=>{
    surface(g,w,h,'#131e24')
    word(g,'Y   U   N   G   U',201,67,49,337,white)
    word(g,'T R A C K    &    F I E L D',598,61,27,374,'#95b9c3')
    for(let j=0;j<8;j++)for(let i=0;i<80;i++)disc(g,28+i*10,93+j*31,1.7,'#202d30')
    line(g,'#39494b',2,29,84,812,84)
    g.shadowColor='#ff6d14';g.shadowBlur=9
    const colour='#ffb234'
    for(let i=0;i<6;i++){
      const x=48+113*i+Math.floor(i/2)*42
      for(let k=0;k<=1;k++){
        for(const h of [0,86])line(g,colour,12,x+k*84,121+h,x+k*84,184+h)
        line(g,colour,12,x+10,111+172*k,x+74,111+172*k)
      }
    }
    for(const h of [152,238])disc(g,267,h,9,colour)
    disc(g,530,274,10,colour)
  })
  for(let j=-1;j<=1;j++)stamp('place'+j,176,176,(g,w,h)=>{
    word(g,String([2,1,3][j+1]),88,148,164,136,j?white:'#ffcb4d',900)
  })
  for(const [key,cn,en,tone] of [
    ['football','云谷足球','FOOTBALL',teal],['discs','云谷飞盘','ULTIMATE',blue],['jump','云谷田径','HIGH JUMP','#235283'],
    ['oars','云谷赛艇','ROWING',navy],['boat','云谷水上运动','WATER SPORTS','#036579'],['pit','云谷创客节','MAKER FAIRE',navy]
  ]){
    stamp(key,526,136,(g,w,h)=>{
      surface(g,w,h,tone)
      for(let i=0;i<4;i++)line(g,[yellow,orange,white,'#62cfc9'][i],12,-32+i*28,122,36+i*28,10)
      word(g,cn,232,84,47,194)
      word(g,en,413,82,30,159,'#d8edea')
      line(g,'#d8edea',2,332,43,332,97)
    })
  }
  for(const [key,cn,en]of [['nursery','番 茄','Tomato'],['veggies','生 菜','Lettuce'],['flowers','金盏菊','Calendula'],['coldframe','甘 蓝','Cabbage']]){
    stamp(key,320,100,(g,w,h)=>{
      surface(g,w,h,'#eff2dd')
      for(const a of [0,1])disc(g,a?307:12,50,3,'#8d8d72')
      path(g,'#62884d','M48 69 Q18 48 27 26 Q53 38 48 69 M47 70 Q44 21 84 21 Q85 48 47 70')
      if(key==='nursery')disc(g,65,63,18,'#e4532b')
      word(g,cn,149,64,37,94,'#3f563e')
      word(g,en,246,62,23,88,'#475943',500)
    })
  }
  stamp('sparks',472,472,(g,w,h)=>{
    surface(g,w,h,'#202830')
    disc(g,236,236,233,'#766b54');disc(g,236,236,226,'#25313b')
    for(let i=0;i<23;i++){
      const a=i*6.283/23,t=i%3===0?45:28
      line(g,'#f8af40',5,236+197*cos(a),236+197*sin(a),236+(197-t)*cos(a),236+(197-t)*sin(a))
    }
    g.translate(236,236);g.rotate(-.17)
    path(g,'#db5431','M 16 -145 L-54 5 L -24 5 L-66 143 L52 -19 L21 -19 L85 -145 Z')
    word(g,'SPARKS',-3,-8,91,311)
    word(g,'FLY',3,81,103,232,'#ffe4ac')
  })
  stamp('signal',226,136,(g,w,h)=>{
    surface(g,w,h,'#f5edd9');word(g,'Y G',113,100,87,164,navy)
  })
  fieldGuide(stamp)
  return page
}
