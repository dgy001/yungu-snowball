import {features, rise, band, bays, oval, portal, front, side, disc, rect, slab, mix, move,
        stairX, stairZ, stairWidth, steps, gardens, canopy, canopyPiers, plantRooms, skyEdge, inSky, place, centre} from './southPlan.js'
import { plaque } from './siteMesh.js'

const ivory='#eee9df', frost='#e1ecf7', cedar='#bd8854', dark='#394752', ink='#274453', jade='#458879'
const panels=['#c79664','#b07d4d','#b68452','#e0b980','#ce965b']
const warm=['#af7257','#e1ad70','#799e8d','#c98268']
export function kindergarten(scene,builder){
  const {solid,pole,box,line,path}=builder
  // Window walls along both sides of the ring. Slab edges turn continuously
  // around the corners, with a recessed band of glass behind each gallery.
  for(const {points:p,base:y,top:h,tone} of features){
    switch(tone){
      case 'glass':solid(p,y,h,'#405d6c','#425361','window');break
      case 'floor':solid(p,y,h,'#988876','#d3c6b2','paving');break
      case 'balcony':solid(p,y,h,ivory,'#ccbca2','wall',false,'#c4aa86');break
      case 'pier':solid(p,y,h,ivory);break
      case 'roof':solid(p,y,h,ivory,frost,'wall',false,'#bc9666');break
      case 'sky':solid(p,y,h,'#c49562','#d8b890','boards',false,'#e5bd89');break
      case 'pavers':solid(p,y,h,'#d7b683','#ddc9aa','stone');break
      case 'intake':solid(p,y,h,'#bcc4be',frost);break
      case 'canopy':solid(p,y,h,'#f3e9d9',frost,'wall',false,'#d1a77b');break
      case 'step':solid(p,y,h,'#a97f55','#d8b189');break
      case 'hand':case 'rail':
        solid(p,y,h-.073,'#92b9bf','#bfd6d0','screen')
        solid(p,h-.073,h,tone==='hand'?cedar:dark)
        solid(p,y,y+.067,ink)
        break
    }
  }
  for(let i=0;i<bays;i++){
    const arch=portal(i)
    const sideWall=i===front-1||i===front?2:1
    for(const d of [3,16.4]){
      const face=d<4?-1:1
      const point=(u,v=0)=>mix(oval(i,d+v*face),oval(i+1,d+v*face),u)
      for(let f=arch?sideWall:0;f<3;f++){
        const y=f*rise,top=y+rise-.295
        const oa=point(0,.057),ob=point(1,.057)
        line(oa,ob,.18,y,y+.38,'#ada797')
        line(oa,ob,.16,top-.52,top,'#534c43')
        line(oa,ob,.094,y+2.86,y+2.927,dark,true)
        if(i%4===0||i%4===3){
          const left=i%4===0?0:.75
          line(point(left,.12),point(left+.25,.12),.15,y+.28,top,panels[(i+f)%panels.length])
          for(let j=0;j<8;j++){
            const p=point(left+j*.03125,.212)
            box(p,.054,.054,y+.28,top,'#865b36',0,true)
          }
        }
        for(let j=0;j<=4;j++){
          const p=point(j/4,.084)
          pole(p,y+.32,top,.055,dark,true)
          if(j<4&&(j+i+f)%3===0)line(point(j/4+.008,.09),point((j+1)/4-.008,.09),.037,top-1.08,top-.525,'#b1a68b',true)
        }
        line(point(.02,.092),point(.98,.092),.028,y+.94,y+1.008,'#b1c7ca',true)
      }
    }
    for(const d of [-.16,19.86])for(let k=0;k<4;k++){
      const p=mix(oval(i,d),oval(i+1,d),k/4)
      if(i!==front-1&&i!==front || d>0&&inSky(i*4+k)) {
        if(d<0||inSky(i*4+k))pole(p,rise,rise+1.32,.031,ink,true)
      }
      pole(p,2*rise,2*rise+1.32,.031,ink,true)
    }
    // A shallow white fascia and a warm rolled edge in the winter sun.
    for(let j=1;j<=3;j++){
      if(j===1&&(i===front-1||i===front))continue
      const y=j*rise
      const d=j===3?-.90:j===2?-.54:-.32
      solid(band(i,d-.07,d+.05),y-.305,y+.069,ivory,frost)
      solid(band(i,d+.06,d+.15),y-.347,y-.308,'#8e7356')
      for(const k of [1.1,18.6]){
        const p=mix(oval(i,k),oval(i+1,k),.5)
        solid(disc(p,.14,12),y-.39,y-.31,'#fff5dd','#fff5dd','lamp',true)
      }
    }
    // Parapets on both sides of the roof and short roof strips.
    for(const d of [-.78,19.67])solid(band(i,d,d+.19),12.58,12.93,ivory,frost)
    if(!arch){
      solid(band(i,2.36,16.77),12.6,12.63,'#b8c2c5')
      for(const d of [2.48,16.45])line(oval(i,d),oval(i+1,d),.105,12.615,12.78,ivory)
    }
  }
  for(const k of [front,side]){
    const high=k===front?2*rise:rise
    for(const i of [k-1,k+1]){
      const a=oval(i,2.93),b=oval(i,16.55)
      line(a,b,.21,.002,high-.29,cedar)
      for(let j=1;j<17;j++){
        const p=mix(a,b,j/17)
        pole(p,.018,high-.27,.141,panels[(j+i)%panels.length])
      }
      for(let j=0;j<8;j++)line(mix(a,b,j/8),mix(a,b,(j+.76)/8),.36,.68,1.29,warm[(i+j)%4],true)
    }
  }
  // Timber soffit under the projecting leaf-shaped entrance roof.
  for(const [i,p] of canopy.entries()){
    if(p[1]< -379.3)continue
    const q=canopy[(i+1)%canopy.length]
    line(p,q,.124,7.89,8.081,cedar)
    const foot=u=>mix([70,-382],u,.87)
    line(foot(p),foot(q),.061,7.961,8.03,'#ffebba',true,'lamp')
    for(const t of [.37,.64,.95])line(mix([70,-382],p,t),mix([70,-382],q,t),.079,7.954,8.02,'#90683c',true)
    if(i%3===0)solid(disc(mix([70,-382],p,.705),.193),7.938,8.024,ivory,ivory,'lamp',true)
  }
  for(const {p,angle} of plantRooms){
    const local=(u,v)=>move(move(p,angle,u),angle+Math.PI/2,v)
    box(p,3.48,1.79,13.57,13.685,frost,angle)
    for(const s of [-1,1]){
      box(local(0,s*.84),2.93,.033,12.81,13.526,'#43565a',angle)
      for(let j=0;j<6;j++)box(local(0,s*.862),2.902,.045,12.83+j*.12,12.873+j*.12,'#9db1b6',angle,true)
      const fan=local(s*.787,0)
      solid(disc(fan,.597),13.68,13.704,'#5f777c')
      for(let k=0;k<6;k++)box(fan,1.16,.047,13.703,13.725,'#b4c2c3',Math.PI*k/6,true)
    }
  }
  for(const p of canopyPiers){
    pole(p,-.14,8.06,.245,ivory)
    pole(p,-.14,1.36,.27,jade)
  }
  // A frieze above head level leaves the full central and stair widths free.
  box([70.35,-380.2],14.2,.38,4.78,6.63,ink,.027)
  plaque(scene,[70.35,-379.941],5.7,Math.PI/2+.027,13.82,1.75,'云 谷 幼 儿 园','Y U N G U    K I N D E R G A R T E N',ink)
  for(let i=0;i<steps.length;i++){
    const {z,depth,top}=steps[i]
    box([stairX,z+depth/2-.046],stairWidth-.11,.073,top+.002,top+.013,'#ffe6ac',0,true)
    if(i%3===0&&i<25)for(const s of [-1,1])pole([stairX+s*(stairWidth/2-.04),z],top,top+1.13,.036,dark,true)
  }
  for(let j=0;j<128;j++){
    if(!inSky(j))continue
    const p=skyEdge[j],q=skyEdge[(j+1)%128]
    pole(p,rise,rise+1.315,.039,ink,true)
    line(p,q,.116,rise+1.311,rise+1.362,cedar,true)
  }
  // Four garden rooms around the play deck, with low seating and a clear
  // route under the span. No classroom use or room numbers inferred here.
  for(const [i,[x,z,r]]of gardens.entries()){
    const p=[x,z]
    solid(disc(p,r),-.17,.28,'#986944',warm[i])
    solid(disc(p,r-.19),.277,.315,'#618364','#95a987')
    for(let j=0;j<20;j++){
      const a=Math.PI*j/10
      const t=move(p,a,r-.23)
      solid(slab(t,r*.285,.42,a+Math.PI/2),.29,.348,panels[j%5])
      const shrub=move(p,a,r*(.46+.13*Math.sin(j*11)))
      solid(disc(shrub,.36+.15*Math.cos(j),9),.31,.46+.184*Math.abs(Math.sin(j)),'#4c7961',j%3?'#91a785':frost,'wall',true)
    }
  }
  // A covered play surface, with an open path between the four seats.
  for(const [i,[x,z,r]] of gardens.entries()){
    const p=[x,z]
    for(const [gap,w,col] of [[.18,.36,warm[i]],[.59,.12,'#f3e6cd']]){
      const pts=disc(p,r+gap,48)
      path([...pts,pts[0]],w,-.139,-.129,col,true)
    }
    const q=mix(centre,p,.23)
    solid(disc(q,.22,18),-.14,-.132,warm[i])
    for(let j=0;j<6;j++){
      const u=move(q,j*Math.PI/3,.34)
      solid(disc(u,.113,12),-.14,-.132,ivory)
    }
  }
  for(let i=0;i<32;i++){
    const t=i*Math.PI/16,r=i%2?7.2:5.86
    const p=place(r*Math.cos(t),r*Math.sin(t))
    solid(disc(p,i%2?.117:.19,14),rise+.003,rise+.012,i%3?ivory:jade)
    const q=place(8*Math.cos(t),7*Math.sin(t))
    solid(disc(q,.115,10),rise-.318,rise-.255,ivory,ivory,'lamp',true)
  }
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2
    const p=place(12.7*Math.cos(a),10*Math.sin(a))
    pole(p,-.145,.87,.313,warm[i])
    pole(p,.87,.95,.313,ivory)
    const d=u=>place(u*Math.cos(a),u*Math.sin(a))
    line(d(2.66),d(4.85),.066,-.14,-.126,warm[i],true)
  }
  // Center inlay follows the four arms of the platform.
  for(const r of [2.3,2.52,5.32]){
    const pts=disc(centre,r,56)
    path([...pts,pts[0]],.048,rise+.005,rise+.012,'#fbe2b3',true)
  }
  for(let n=0;n<8;n++){
    const a=n*Math.PI/4
    const arrow=[place(.27*Math.cos(a-.7),.27*Math.sin(a-.7)),place(1.86*Math.cos(a),1.86*Math.sin(a)),place(.27*Math.cos(a+.7),.27*Math.sin(a+.7))]
    solid(arrow,rise+.007,rise+.013,n%2?'#fff0cd':jade)
  }
}
