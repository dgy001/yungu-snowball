import * as T from 'three'
import {ink,white,red,grey,blue,navy,yellow,teal,orange,snow} from './siteKit.js'
const {cos,sin,PI}=Math
const black='#1d2225',rubber='#252729',saddle='#7c4d35'
const alloy=new T.TorusGeometry(.967,.033,5,36)
const paint=[teal,'#9f422c','#c5b88f','#687980',navy,yellow]
function bicycle(c,x,j){
  const {box,pad,rod,cyl,hoop,ball,bar,part,satin,contact}=c
  const body=paint[j],basket=j===1||j===3||j===4,tilt=.009*j
  const f=(z,y,t=0)=>[x+t,y,z]
  const seat=f(-.204,.723),post=f(.324,.736),crank=f(-.086,.298),rear=f(-.534,.314),front=f(.531,.314)
  for(const t of [-1,1]){
    const z=t<0?-.534:.531
    hoop(rubber,x,.316,z,.316,PI/2)
    part(alloy,grey,x,.316,z,.289,.289,.289,PI/2,0,0,satin)
    cyl('#797c75',x,.316,z,.039,.113,0,PI/2)
    for(let i=0;i<14;i++){
      const q=i*PI/7
      rod('#a9aaa0',[x+(i%2?.031:-.031),.316,z],[x,.316+.281*cos(q),z+.281*sin(q)],.0026)
    }
    for(let i=-4;i<=4;i++){
      const a=i*.186
      bar(body,f(z+.349*sin(a),.316+.349*cos(a)),f(z+.349*sin(a+.187),.316+.349*cos(a+.187)),.019,.062)
    }
    contact(.243,.492,x,z,.027)
  }
  for(const a of [-1,1]){
    rod(body,f(.531,.316,a*.041),post,.017)
    rod(body,f(-.534,.316,a*.041),seat,.014)
    rod(body,f(-.534,.317,a*.041),crank,.012)
    const H=1.003+tilt
    rod(grey,f(.284,H),f(.194,H+.012,a*.258),.014)
    rod(rubber,f(.229,H+.012,a*.157),f(.178,H+.016,a*.285),.021)
    rod(grey,f(-.086,.298,.064*a),f(.036*a-.086,.298+.124*a,.064*a),.012)
    box(black,x+.102*a,.296+.124*a,.036*a-.086,.088,.022,.073)
    if(j%2===0){
      rod(grey,f(-.534,.316,.065*a),f(-.589,.713,.086*a),.009)
      rod(grey,f(-.691,.713,.076*a),f(-.304,.713,.076*a),.009)
    }
  }
  rod(body,crank,seat,.022)
  rod(body,crank,f(.378,.597),.028)
  rod(body,j%2?f(-.137,.467):seat,post,.023)
  rod(body,post,f(.38,.567),.032)
  rod(grey,post,f(.284,1.011+tilt),.017)
  rod(grey,seat,f(-.231,.857+tilt),.019)
  pad(j%2?saddle:ink,x,.873+tilt,-.224,.184,.054,.238)
  ball(black,x,.873+tilt,-.118,.053,.023,.101)
  hoop(ink,x+.041,.298,-.086,.094,PI/2)
  rod(black,f(-.54,.35,.041),f(-.086,.387,.041),.009)
  rod(black,f(-.534,.293,.041),f(-.086,.21,.041),.009)
  ball('#be4320',x,.616,-.691,.032,.026,.018)
  ball(white,x,.775,.446,.048)
  if(basket){
    box('#46494a',x,.772,.54,.338,.016,.276)
    for(let t=-1;t<=1;t+=2){
      for(let i=0;i<=7;i++){
        const z=.407+.038*i
        rod(black,f(z,.778,t*.161),f(z,.98,t*.192),.0045)
        rod(black,f(.541+t*.134,.778,(i-3.5)*.046),f(.541+t*.134,.98,(i-3.5)*.053),.0045)
      }
      rod(black,f(.403,.98,t*.192),f(.68,.98,t*.192),.01)
      rod(black,f(.541+t*.138,.98,-.192),f(.541+t*.138,.98,.192),.01)
    }
    if(j===4)pad('#c37b46',x,.911,.563,.258,.246,.172)
  }
}
export function ride(c){
  const {s,box,pad,rod,cyl,hoop,ball,contact}=c
  if(s.key==='cases'){
    contact(2.611,1.336)
    for(let j=-1;j<=1;j++){
      const x=j*.534,h=[.79,.68,.733][j+1]
      for(const a of [-1,1])for(const b of [-1,1])cyl(ink,x+a*.179,.049,.157*b,.043,.034,PI/2)
      pad([navy,'#9a573b','#aeb5ad'][j+1],x,.083+h*.5,0,.494,h,.414)
      for(let i=-2;i<=2;i++)for(const a of [-1,1])pad([blue,'#b76d47','#d7d4c9'][j+1],x+i*.078,.08+h*.5,a*.201,.038,h*.82,.032)
      box(ink,x,h*.5+.078,.043,.495,h-.01,.027)
      for(const a of [-1,1])cyl(grey,x+a*.104,h+.254,-.114,.012,.402)
      pad(ink,x,h+.46,-.114,.252,.044,.045)
      box(j===0?yellow:red,x+.083,h+.068,.212,.071,.113,.018,.15)
    }
    return
  }
  contact(3.07,2.481)
  for(const a of [-1,1])rod('#677a7e',[-1.185,.063,.544+a*.193],[1.185,.063,.544+a*.193],.033)
  for(let i=-1;i<=1;i++){
    bicycle(c,.762*i,i+1+(s.key==='cycles'?3:0))
    for(const a of [-1,1]){
      const x=.762*i+a*.093
      rod(grey,[x,.073,.377],[x,.42,.542],.017)
      rod(grey,[x,.42,.542],[x,.073,.728],.017)
    }
  }
}

// Training shells displayed on a double cradle. The two tapered ends,
// gunwale and recessed cockpit are modelled as separate cross sections.
function hullGeometry(){
  const p=[],idx=[]
  for(let j=0;j<=36;j++){
    const t=(j-18)/18,f=.048+Math.pow(1-t*t,.722)
    const cross=[[-.021,0],[-.219,.05],[-.329,.181],[-.349,.298],[-.324,.341],[-.211,.343],[-.181,.291],[-.146,.192],[.146,.192],[.181,.291],[.211,.343],[.324,.341],[.349,.298],[.329,.181],[.219,.05],[.021,0]]
    for(const [u,y]of cross){
      const i=p.length/3
      p.push(t*2.746,y+(.238-y)*Math.pow(Math.abs(t),3)+.113*t*t,f*u)
      if(j){
        const end=i%16===15,l=end?i-15:i+1
        idx.push(i-16,i,l,l,l-16,i-16)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}
const hull=hullGeometry()
const gloss=new T.MeshStandardMaterial({side:T.DoubleSide,metalness:.041,roughness:.268})
const paddle=new T.Shape()
paddle.moveTo(-.022,0);paddle.lineTo(-.116,.138);paddle.lineTo(-.148,.54);paddle.lineTo(.104,.57);paddle.lineTo(.1,.248);paddle.lineTo(.022,0);paddle.closePath()
const blade=new T.ExtrudeGeometry(paddle,{depth:.023,bevelThickness:.009,bevelSize:.011,bevelSegments:2})
export function regatta(c){
  const {s,part,plank,pad,box,bar,rod,contact,print,cyl,ball}=c
  const timber='#936040'
  if(s.key==='oars'){
    contact(2.944,1.496)
    box(navy,0,.248,0,2.126,.471,.823)
    for(const x of [-.977,.977]){
      box(timber,x,1.136,0,.071,1.596,.153)
      for(const a of [-1,1])bar(timber,[x,.496,.337*a],[x,.91,0],.038,.046)
    }
    for(const h of [.618,1.704])plank(timber,0,h,-.007,2.067,.157,.105)
    for(let i=-2;i<=2;i++){
      const x=i*.403
      cyl(black,x,1.357,.094,.027,1.798)
      for(const y of [.625,1.693])cyl('#c2b382',x,y,.094,.046,.053)
      cyl(orange,x,1.131,.094,.041,.254)
      part(blade,i%2?white:teal,x,2.125,.089,1,1,1,.114*i,0,0,gloss)
      for(const a of [-1,1])box(i%2?red:yellow,x-.011,2.529,.104+a*.026,.231,.061,.012,0,.114*i)
    }
    for(const a of [-1,1])print('oars',0,.263,a*.414,1.186,.312,a<0?PI:0)
  }else{
    contact(5.94,1.874)
    box(navy,0,.217,0,4.324,.439,1.256)
    for(const a of [-1,1]){
      box('#937456',1.616*a,1.044,-.521,.112,1.26,.108)
      for(const h of [.612,1.209]){
        box(timber,1.616*a,h,0,.115,.063,1.132)
        for(const b of [-1,1])box(ink,1.616*a,h+.074,.312*b,.105,.147,.071,b*.21)
      }
      print('boat',0,.241,a*.633,1.259,.322,a<0?PI:0)
    }
    for(const [i,h]of [.586,1.179].entries()){
      part(hull,i?'#ff9d22':'#038da0',0,h,0,1,1,1,0,0,0,gloss)
      for(const a of [-1,1]){
        const sign=a*(i?-1:1)
        pad('#282f32',.609*a,h+.24,0,.42,.082,.33)
        pad(black,.835*a,h+.299,0,.077,.216,.34,-a*.21)
        ball(i?'#f79e22':'#1397a2',1.762*sign,h+.326,0,.941,.05,.146)
        for(let j=0;j<3;j++)rod('#414243',[(1.45+j*.21)*a,h+.371,-.145],[(1.61+j*.21)*a,h+.373,.145],.011)
      }
    }
  }
}
