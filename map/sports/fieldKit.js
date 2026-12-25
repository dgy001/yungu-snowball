import * as T from 'three'
import {ink,navy,blue,teal,white,red,yellow,orange,grey,snow} from '../grounds/siteKit.js'

const {sin,cos,PI}=Math
const rim='#627381'
const ballShape=new T.IcosahedronGeometry(1,2)
const patch=new T.CircleGeometry(.356,5)
const spikes=new T.DodecahedronGeometry(1,0)
const crown=new T.CylinderGeometry(.226,1,1,12)
const tread=new T.TorusGeometry(.956,.044,6,38)
function ballPanels({part},x,y,z,r,a){
  part(ballShape,white,x,y,z,r,r,r)
  for(let i=0;i<12;i++){
    const y0=i===10?1:i===11?-1:i<5?.447:-.447
    const q=i*PI*.4+a+(i>=5?.627:0),d=.979*r*Math.sqrt(1-y0*y0)
    part(patch,navy,x+sin(q)*d,y+.979*r*y0,z+cos(q)*d,r,r,r,q,-Math.asin(y0),a)
  }
}
export function trolley(c){
  const {s,box,rod,print,castors,contact,pad,cyl,part}=c
  const field=s.key==='football',base=field?teal:blue
  contact(2.49,1.63)
  castors(1.452,.802,.071)
  box(ink,0,.172,0,1.674,.065,.931)
  for(const a of [-1,1]){
    for(const b of [-1,1])rod(rim,[a*.802,.158,b*.459],[a*.802,1.125,b*.459],.023)
    for(const y of [.21,1.067]){
      rod(rim,[-.82,y,a*.46],[.82,y,a*.46],.025)
      rod(rim,[a*.802,y,-.46],[a*.802,y,.46],.023)
    }
    for(let j=0;j<12;j++)rod(ink,[a*.804,.21,-.427+j*.077],[a*.804,1.051,-.427+j*.077],.005)
    for(let j=0;j<21;j++)rod(ink,[-.77+j*.077,.23,a*.461],[-.77+j*.077,1.055,a*.461],.006)
    for(let i=1;i<=8;i++){
      const y=.21+i*.098
      rod(ink,[-.808,y,.459*a],[.808,y,.459*a],.006)
      rod(ink,[.805*a,y,-.456],[.805*a,y,.456],.006)
    }
    pad(base,0,.686,.464*a,1.636,.44,.019)
    print(s.key,0,.686,.475*a,1.611,.416,a<0?PI:0)
    for(const b of [-1,1])pad(base,.801*a,1.04,b*.457,.071,.143,.072)
  }
  const colours=[orange,yellow,white,red,teal,white]
  if(field){
    box('#274048',0,.433,0,1.509,.392,.834)
    for(let j=0;j<2;j++)for(let i=0;i<6;i++)for(let b=-1;b<=1;b++){
      const x=(i-2.5)*.245,z=b*.248,y=.737+j*.23
      if(j&&((i*2+b+6)%5===1))continue
      if(j&&b===0&&i%2)ballPanels(c,x,y+.225,z,.118,i*.8)
      if(!j||b===0||i%2) ballPanels(c,x,y,z,.116,x+z)
      else c.ball('#eabd34',x,y,z,.118)
    }
  }else{
    box('#476972',0,.42,0,1.549,.422,.847)
    for(const b of [-1,1])for(let j=0;j<5;j++){
      const x=(j-2)*.287,z=b*.193
      const n=8+(j*5+b*2+4)%7
      for(let i=0;i<n;i++){
        const shade=colours[(Math.floor(i/3)+j+3*b+6)%6]
        cyl(shade,x+.006*sin(i+j),.663+i*.037,z,.134,.029)
        if(i===n-1)part(tread,navy,x,.681+i*.037,z,.097,.097,.094,0,PI/2)
      }
    }
  }
}
function cone(c,x,z,n,tone=orange){
  for(let i=0;i<n;i++){
    const y=i*.068
    c.pad(tone,x,y+.024,z,.352,.043,.352,0,i*.074)
    c.part(crown,tone,x,y+.249,z,.143,.443,.143)
    if(i===n-1){
      for(const t of [.409,.706])c.part(newCones[t===.409?0:1],white,x,y+.028+.443*t,z,.147,.057,.147)
      c.cyl(ink,x,y+.471,z,.027,.005)
    }
  }
}
const newCones=[.409,.706].map(t=>new T.CylinderGeometry(1-(t+.064)*.774,1-(t-.064)*.774,1,12))
export function fieldEvents(c){
  const {s,box,pad,bar,rod,print,castors,contact,cyl,k}=c
  const key=s.key
  if(key==='bar'){
    contact(5.64,3.252,0,-.25)
    for(let i=-1;i<=1;i++){
      pad('#1e4482',i*1.297,.303,-.26,1.29,.564,1.816)
      for(const a of [-1,1])for(const b of [-1,1]){
        const z=-.26+.919*a,x=i*1.297+b*.393
        box(ink,x,.325,z,.069,.383,.026)
        box('#81888b',x,.357,z+.016*a,.08,.06,.017)
        box(ink,x,.45,z+.035*a,.067,.034,.048)
      }
    }
    pad('#1988ac',0,.642,-.262,3.941,.199,1.866)
    for(let j=0;j<9;j++){
      const x=(j-4)*.428
      box(white,x,.687,.671,.157,.049,.009)
      pad('#afced7',x,.741,-1.086,.42,.017,.062)
    }
    for(const a of [-1,1]){
      box('#3d485d',a*2.06,.056,.744,.354,.107,.852)
      box('#245290',a*2.06,1.141,.749,.089,2.247,.106)
      box(grey,a*2.06,1.291,.812,.036,1.914,.022)
      for(let i=0;i<17;i++)box(ink,a*2.064,.605+i*.095,.825,.023,.008,.005)
      box(yellow,a*2.047,1.481,.734,.222,.042,.164)
      box(white,a*2.06,2.255,.747,.106,.063,.116)
      print('jump',0,.343,a*.922-.26,.968,.283,a<0?PI:0)
    }
    rod(orange,[-2.135,1.516,.733],[2.135,1.516,.733],.019)
    for(let i=-5;i<=5;i++)rod(i%2?white:yellow,[i*.376-.096,1.516,.733],[i*.376+.096,1.516,.733],.02)
  }else if(key==='hurdles'){
    contact(2.28,2.218)
    castors(1.224,1.272,.074)
    box('#274968',0,.202,0,1.412,.123,1.592)
    for(let j=0;j<9;j++){
      const z=-.714+j*.147,y=1.253-j*.018
      for(const a of [-1,1]){
        const x=a*.582
        box(grey,x,.523,z,.051,.535,.058)
        box(blue,x,.38+(y-.77)*.5+.386,z,.042,y-.771,.042)
        box(white,x,.298,z+.071,.08,.067,.184)
        box(blue,x,.691,z,.078,.109,.076)
        box(grey,x,.748,z,.071,.033,.072)
      }
      pad(white,0,y,z,1.293,.099,.033)
      for(let i=-2;i<=2;i++)box('#243656',i*.275,y,z,.13,.1,.034)
    }
    for(const a of [-1,1]){
      rod(grey,[a*.49,.244,.729],[a*.49,1.194,.784],.021)
      rod(ink,[a*.49,1.194,.784],[a*.227,1.194,.784],.022)
    }
  }else if(key==='cones'){
    contact(1.529,.926);cone(c,-.293,0,4);cone(c,.293,0,3,yellow)
  }else if(key==='time'){
    contact(3.284,1.317)
    castors(1.892,.628,.072)
    box(ink,0,.195,0,2.124,.149,.789)
    for(const a of [-1,1]){
      box('#3b4650',a*.897,.584,0,.112,.736,.148)
      bar(grey,[a*.897,.296,-.308],[a*.897,.765,0],.034,.047)
      bar(grey,[a*.897,.296,.308],[a*.897,.765,0],.034,.047)
    }
    pad(ink,0,1.29,0,2.281,1.046,.204)
    for(const a of [-1,1]){
      box('#c66d1a',0,1.781,a*.094,2.14,.059,.029)
      print('clock',0,1.271,a*.108,2.133,.876,a<0?PI:0)
      for(const b of [-1,1])box('#f2a52d',b*1.082,1.29,a*.101,.019,.897,.012)
    }
    pad(snow,0,1.831,.005,2.188,.053,.178)
  }else if(key==='podium'){
    contact(4.344,1.76)
    for(let i=-1;i<=1;i++){
      const x=i*1.099,h=[.547,.857,.36][i+1]
      pad([blue,navy,teal][i+1],x,h*.5,0,1.094,h,1.047)
      pad('#2f373a',x,h-.017,0,1.091,.083,1.065)
      box(i?white:yellow,x,h-.072,0,1.095,.069,1.05)
      for(const a of [-1,1])print('place'+i,x,(h-.085)*.5,a*.53,Math.min(h-.099,.478),Math.min(h-.099,.478),a<0?PI:0)
      for(let j=-4;j<=4;j++)box(ink,x,h+.024,j*.104,.868,.008,.03)
    }
  }else if(key==='blocksStart'){
    castors(1.447,.609,.071);contact(2.534,1.374)
    box('#485664',0,.316,0,1.687,.326,.816)
    for(let i=-3;i<=3;i++){
      const x=i*.215
      box('#b5b8ad',x,.582,0,.053,.064,.766)
      for(const a of [-1,1]){
        box('#6c757f',x+.063*a,.627,.162*a,.128,.225,.116,0,0,.34)
        box(red,x+.063*a,.651,.162*a+.05,.119,.192,.069,0,0,.34)
      }
    }
  }
}
export function climbing(c){
  const {s,box,pad,bar,rod,hoop,ball,part,contact,print,castors,rng}=c
  if(s.key==='grips'){
    contact(3.573,2.488)
    pad('#2077a3',0,.099,0,2.519,.214,1.731)
    for(const a of [-1,1]){
      box('#ae7954',a*.88,1.058,0,.243,1.904,.662,a*.147)
      box('#575e56',0,.977,a*.501,2.02,1.511,.068,0,0,a*-.218)
      for(let i=-2;i<=2;i++){
        const x=i*.392
        box(i%2?'#d8b574':'#d1a666',x,1.112,.501*a,.381,1.717,.071,0,0,-a*.218)
        for(let j=0;j<5;j++){
          const y=.475+j*.322+.079*rng(),z=(.541-(y-1.112)*.223)*a
          const colour=[red,'#479d87',blue,yellow,ink][(i+j*3+4)%5]
          part(spikes,colour,x+.115*rng()-.055,y,z,.082+.048*rng(),.067,.095,0,.58*rng(),rng()*3)
          ball('#353337',x,y,z+a*.074,.013)
        }
      }
      for(const b of [-1,1])bar(ink,[b*1.04,.269,.732*a],[b*.942,1.977,.315*a],.059,.058)
    }
    pad('#49778a',0,1.965,0,2.016,.148,.698)
    pad(snow,0,2.031,0,1.894,.051,.641)
  }else if(s.key==='skates'){
    contact(2.56,1.449);castors(1.792,.729,.067)
    for(const a of [-1,1])box(blue,.926*a,.796,0,.052,1.282,.847)
    box('#326b87',0,.783,0,1.894,1.274,.033)
    for(let i=0;i<4;i++)box(navy,0,.16+.426*i,0,1.953,.061,.903)
    for(let j=0;j<3;j++)for(let i=0;i<7;i++)for(const a of [-1,1]){
      const x=(i-3)*.246,y=.26+j*.427,z=a*.211
      const col=[orange,blue,yellow,white,teal][(i+j*2)%5]
      pad(ink,x,y+.093,z,.142,.119,.314)
      pad(col,x,y+.183,z-a*.084,.155,.211,.148)
      pad(grey,x,y+.062,z,.108,.049,.342)
      for(let p=-1;p<=1;p++)c.cyl(col,x,y-.009,z+.101*p,.046,.116,0,PI/2)
    }
  }else{
    const h=s.key==='blocks'?.392:.64
    contact(2.866,1.764);castors(1.73,.784,.08)
    pad('#20667c',0,.445,0,1.997,.533,1.023)
    box('#145360',0,.702,0,2.019,.058,1.054)
    for(let i=0;i<6;i++)pad([yellow,teal,orange,blue,red,'#87b843'][i],-.729+.316*i,.475,.513,.236,.074,.017)
    for(let j=0;j<2;j++){
      pad(j?yellow:blue,-.31,.736+h*(.25+j*.5),0,1.036,h*.5,.786,0,.032*(j?1:-1))
      pad(j?orange:teal,.57,.861+j*.246,.087,.578,.242,.587,0,.137*j)
    }
  }
}
