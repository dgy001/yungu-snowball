import {ink,white,grey,teal,yellow,red,navy,orange,snow} from './siteKit.js'
const {sin,cos,PI}=Math
const pale='#d9b282', edge='#a57c52', surface='#e7cbaa',coal='#282931',bolt='#60605e'
export function maker(c){
  if(c.s.key==='pit')return bench(c)
  const {box,pad,bar,plank,rod,cyl,ball,contact,satin,hoop,wood,print}=c
  // Plywood kart. Hinged control enclosure, square rails, separate front and
  // rear axles, exposed cable, a raked back and sloping steering shaft.
  contact(2.724,1.421,0,0,.006)
  for(let i=-2;i<=2;i++)plank(pale,0,.256,i*.15,1.881,.075,.147)
  for(const t of [-1,1]){
    plank(edge,.016,.188,.343*t,1.904,.092,.083)
    plank(pale,-.19,.325,t*.345,1.373,.107,.078)
    bar(edge,[-.846,.308,t*.336],[-.377,.319,t*.336],.061,.051,wood)
    bar(pale,[-.837,.55,t*.32],[-.366,.343,t*.32],.066,.051,wood)
    bar(edge,[.3,.325,t*.27],[.136,.786,t*.26],.06,.058,wood)
    bar(pale,[-.022,.338,t*.26],[.136,.786,t*.26],.056,.055,wood)
    box(coal,.346,.387,t*.146,.104,.045,.109,.84)
    for(let j=0;j<8;j++)ball(bolt,-.784+j*.207,.331,.386*t,.0087)
  }
  for(let i=0;i<4;i++)box(i%2?pale:surface,-.695-.041*i,.371+i*.143,0,.056,.151,.604,.28,0,0,wood)
  box(edge,.136,.766,0,.09,.089,.688,.33,0,0,wood)
  rod(coal,[.416,.232,0],[.009,.903,0],.024)
  rod(grey,[.316,.367,0],[.219,.532,0],.03)
  hoop('#282833',.026,.878,0,.174,PI/2,.987,true)
  for(let i=0;i<3;i++){
    const a=PI*2*i/3
    rod(coal,[.026,.878,0],[.026+.137*sin(a),.878+.082*sin(a),.157*cos(a)],.012)
  }
  ball(ink,.024,.873,0,.041)
  for(const b of [-1,1]){
    let last=[.651,.416,b*.092]
    for(let j=1;j<10;j++){
      const next=[.651-.059*j,.416-.083*sin(j*.34),b*.092+.032*cos(j*.65)]
      rod(b<0?'#81472d':'#22594f',last,next,.008)
      last=next
    }
  }
  pad(surface,.719,.466,0,.463,.378,.653)
  plank(pale,.719,.677,0,.49,.044,.674)
  for(const t of [-1,1]){
    box('#b58b50',.634,.703,t*.146,.105,.009,.058)
    rod('#d3ae71',[.634,.711,t*.146-.032],[.634,.711,t*.146+.032],.009)
    ball(bolt,.901,.569,t*.332,.01)
    rod('#4c5251',[t*.683,.213,-.531],[t*.683,.213,.531],.039)
    for(const a of [-1,1]){
      const x=t*.683,z=a*.477
      cyl('#202124',x,.211,z,.193,.159,PI/2)
      for(let j=0;j<23;j++){
        const q=j*PI*2/23
        box('#303236',x+.192*cos(q),.211+.192*sin(q),z,.031,.037,.157,q,0,.18*sin(q))
      }
      cyl('#303237',x,.211,a*.554,.144,.027,PI/2)
      cyl('#979997',x,.211,a*.571,.107,.016,PI/2)
      cyl(ink,x,.211,a*.581,.063,.014,PI/2)
      cyl(grey,x,.211,a*.597,.03,.022,PI/2)
      for(let i=0;i<5;i++)ball(coal,x+.08*cos(i*1.256),.211+.08*sin(i*1.256),a*.58,.012)
      contact(.518,.403,x,z,.009)
    }
  }
  print('signal',.954,.477,0,.239,.141,PI/2)
}
function bench({box,plank,pad,bar,rod,cyl,ball,hoop,print,contact,wood,k}){
  contact(2.976,1.946)
  for(const a of [-1,1]){
    for(const b of [-1,1])box(ink,a*1.022,.436,b*.51,.079,.89,.084)
    box(teal,.824*a,.437,0,.501,.729,1.029)
    for(let i=0;i<4;i++){
      pad('#227776',.824*a,.206+i*.166,.531,.473,.145,.053)
      box(grey,.824*a,.235+i*.166,.574,.285,.022,.039)
    }
    box(ink,a*1.01,1.655,-.458,.056,1.755,.057)
    bar(ink,[a*1.01,1.928,-.462],[a*1.009,2.432,.367],.035,.035)
    box(orange,a*.676,2.6,0,1.418,.056,1.94,-a*.23)
    box(snow,a*.676,2.631,0,1.423,.016,1.912,-a*.23)
    box('#c56025',0,2.399,a*.958,2.767,.189,.045)
  }
  plank(pale,0,.854,0,2.27,.126,1.26)
  plank(edge,0,.142,0,1.98,.07,.937)
  print('pit',0,2.405,.984,1.166,.168)
  box('#4a5557',0,1.521,-.457,2.032,.917,.064)
  for(let j=-13;j<=13;j++)for(let k=0;k<11;k++)cyl('#1d2626',j*.071,1.154+.073*k,-.42,.007,.011,PI/2)
  for(let j=-3;j<=3;j++){
    const x=j*.121-.418,h=1.629-.03*j
    rod(grey,[x,h,-.387],[x,1.243-.034*j,-.387],.021)
    hoop(grey,x,h,-.387,.042,0,0,true)
    hoop(grey,x,1.243-.034*j,-.387,.036,0,0,true)
  }
  for(let i=0;i<4;i++){
    const x=.146+i*.096
    cyl(i%2?orange:red,x,1.462,-.357,.035,.175)
    cyl(grey,x,1.679,-.357,.011,.265)
    cyl(ink,x,1.369,-.357,.036,.028)
  }
  box(grey,.286,1.417,-.344,.469,.031,.094)
  for(const a of [-1,1])hoop('#353b3e',.74,1.556,-.317+.027*a,.153,0,0,true)
  for(let i=0;i<3;i++)box(i%2?grey:teal,.521,1.003+i*.132,.167,.715,.118,.398)
  pad(orange,-.486,1.056,.13,.457,.285,.332)
  box(ink,-.486,1.172,.13,.466,.046,.334)
  box(grey,-.486,1.143,.309,.081,.053,.027)
}
