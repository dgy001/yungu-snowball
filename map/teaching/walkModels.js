import {white,grey,red,teal,yellow,navy,ink,blue,orange} from '../grounds/siteKit.js'
import {oak,edge,caramel,butter,beech,books,pile,sprout,frame,cabinet,pin} from './studyObjects.js'
import {relief} from './scaleModel.js'
const {PI,sin,cos}=Math
function hundred(c){
 const {s,plank,box,cyl,bar,rod,contact,print,wood,castors,ball}=c
 if(s.key==='days'){
   cabinet(c,2.662,.846,.683,5,beech)
   for(const a of [-1,1])box(edge,a*1.224,1.403,.103,.062,1.296,.086)
   frame(c,'days',0,1.523,.102,2.232,1.158,edge)
   for(let j=0;j<3;j++){
     const x=-.968+j*.225
     box(['#507780','#b77837','#7c363b'][j],x,1.007,.432,.203,.063,.321,0,0,-1.229)
     print('leaf'+j,x,1.016,.465,.191,.286,0,0,-.339)
     box(oak,x,.879,.51,.218,.053,.084)
   }
   pile(c,-.23,.846,.442,3,.88)
   pile(c,.152,.846,.442,2,.8,1)
   sprout(c,.968,.85,.412,1.051)
   // Standing folios with a paper tent behind each cover.
   box(teal,.59,.954,.334,.234,.227,.053)
   pin(c,'note2',.588,.954,.366,.177,.199)
 }else if(s.key==='folders'){
   contact(3.752,1.393,0,.197)
   box(caramel,0,1.154,.084,2.981,1.931,.151)
   for(const a of [-1,1]){
     box(navy,1.434*a,1.16,.168,.067,1.986,.077)
     box(navy,1.172*a,.112,.232,.079,.234,.082)
     box(navy,1.172*a,.069,.232,.086,.065,.53)
     for(const b of [-1,1])cyl(ink,1.172*a,.048,.23+b*.201,.046,.034,PI/2)
   }
   for(let i=0;i<6;i++){
     const x=(i-2.5)*.438
     for(let j=0;j<3;j++){
       const y=.558+j*.55,t=(j*6+i)
       pin(c,t%5===1?'note'+t%4:'leaf'+t%8,x,y,.176,.34,.444,.072*sin(t*81.3),t%3?teal:red)
       if((i+j)%2===0)box('#efdbaa',x,y+.221,.195,.149,.037,.006,.114)
     }
   }
   for(const y of [.216,2.074])plank(edge,0,y,.149,3.016,.075,.214)
 }else if(s.key==='library'){
   cabinet(c,3.355,.768,.413,6)
   box('#8d694a',0,1.451,.041,3.333,1.441,.079)
   for(let i=0;i<5;i++)box(oak,(i-2)*.828,1.427,.205,.041,1.33,.329)
   for(const h of [1.207,1.62,2.057])plank(butter,0,h,.196,3.342,.043,.374)
   for(let j=0;j<3;j++)for(let i=0;i<4;i++){
     const x=(i-1.5)*.828,y=[.769,1.229,1.642][j],id=i+4*j
     if(id===2||id===8)sprout(c,x,y,.21,.837)
     else if(id%3===1){
       books(c,x-.118,y,.183,10,.039,1.16,id)
       pin(c,'leaf'+(i+j),x+.207,y+.15,.283,.189,.294)
       box(teal,x+.207,y+.149,.263,.196,.303,.037)
     }else{
       books(c,x+.168,y,.183,8,.041,1.042,id)
       pile(c,x-.178,y,.211,4,.875,id)
     }
   }
   plank(edge,0,2.131,.221,3.39,.142,.417)
   box(navy,0,2.101,.421,1.101,.236,.047)
   print('shelfmark',0,2.106,.449,1.074,.202)
 }else {
   frame(c,'leaf1',-.457,1.371,.109,.812,1.063,edge)
   frame(c,'leaf2',.441,1.371,.109,.817,1.063,edge)
 }
}
function timberBridge(c){
 const {s,box,rod,cyl,bar,plank,wood,ball,print,satin}=c
 if(s.key==='silk'){
   for(let i=0;i<4;i++){
     const x=(i-1.5)*1.369
     box('#e8e0ce',x,1.558,.047,1.309,1.409,.06)
     for(const h of [.841,2.275])plank(edge,x,h,.092,1.332,.044,.117)
     print('weave'+i,x,1.546,.097,1.264,1.274,0,0,0,.013)
     for(let j=0;j<19;j++){
       const x0=x+(j-9)*.068
       rod(i%2?'#dbbd77':'#d8b58a',[x0,.865,.093],[x0,.775+.02*sin(j*11),.096],.006)
     }
   }
   return
 }
 if(s.key==='river'){
   cabinet(c,2.602,.514,.54,4)
   for(let i=0;i<3;i++)frame(c,'leaf'+[6,3,7][i],(i-1)*.84,1.423,.059,.788,1.063,caramel)
   pile(c,.687,.516,.304,2,.89)
   sprout(c,-.99,.516,.28,1.031)
   return
 }
 cabinet(c,3.188,.761,.642,6,beech)
 frame(c,'westlake',0,1.602,.079,3.123,1.319,caramel)
 box('#1f6369',0,.782,.355,2.891,.047,.448)
 // A span of timber with curved parapets above the river model.
 const point=(j,v,up=0)=>[j*.106,.844+.305*(1-j*j/169)+up,.354+v]
 for(let j=-13;j<=12;j++){
   bar(j%2?oak:caramel,point(j,0),point(j+1,0),.029,.308,wood)
   for(const a of [-1,1]){
     bar('#aa4329',point(j,.129*a,.112),point(j+1,.129*a,.112),.014,.014)
     bar(edge,point(j,.122*a,-.042),point(j+1,.122*a,-.042),.068,.027)
     if(j%2===0){
       rod('#904632',point(j,.13*a),point(j,.13*a,.141),.011)
       ball('#e9a23a',...point(j,.13*a,.146),.014)
     }
   }
 }
 for(const x of [-1.266,-1.112,1.112,1.266])box('#9f8464',x,.864,.352,.13,.123,.36)
}
function printStudio(c){
 const {s,plank,box,rod,cyl,bar,contact,print,rng}=c
 if(s.key==='plates'||s.key==='printmaking'){
   const south=s.key==='plates'
   if(!south)cabinet(c,3.31,.778,.389,6,beech)
   const pitch=south?.916:.803
   for(let i=0;i<4;i++){
     const x=(i-1.5)*pitch
     frame(c,'leaf'+(south?i:i+4),x,1.552,.059,pitch*.919,1.051,i%2?oak:caramel)
     if(!south) {
       pile(c,x,.782,.204,1+(i*7)%4,.804,i)
       if(i%2===0)books(c,x+.22,.783,.205,3,.051,.92,5)
     }
   }
   return
 }
 if(s.key==='loom'){
   contact(2.86,1.44,0,.189)
   for(const a of [-1,1]){
     box(edge,1.043*a,1.134,.203,.116,2.263,.122)
     box(caramel,1.043*a,.065,.209,.132,.108,.449)
   }
   for(const h of [.452,2.094])cyl(oak,0,h,.224,.063,2.237,0,PI/2)
   for(let i=0;i<38;i++){
     const x=(i-18.5)*.051
     rod('#caae87',[x,.438,.222],[x,2.09,.222],.004)
     rod([teal,white,orange,navy][i%4],[x,.536,.245],[x,.233+rng()*.16,.284],.014)
   }
   print('weave2',0,1.368,.26,1.939,1.382,0,0,0,.011)
   for(let i=0;i<11;i++){
     const x=(i-5)*.162
     cyl([ink,white,orange,teal,'#c38759'][i%5],x,.674,.323,.041,.138,0,PI/2)
   }
 }
}
function windowBay(c){
 if(c.s.key==='green'){c.contact(.933,.969,0,.32);sprout(c,0,0,.33,2.875,true);return}
 const {box,pad,plank,contact}=c
 contact(4.556,1.646,0,.335)
 box('#76614f',0,.051,.303,3.384,.101,.559)
 for(const h of [.125,.374])plank(butter,0,h,.35,3.512,.055,.675)
 for(let i=0;i<7;i++)box(oak,(i-3)*.572,.244,.35,.038,.213,.673)
 box('#8b653e',0,.266,.066,3.506,.324,.079)
 for(let i=0;i<6;i++){
   if(i%2===0)pile(c,(i-2.5)*.572,.153,.433,4,.974,i)
   else books(c,(i-2.5)*.572,.153,.411,9,.038,.63,i)
 }
 for(const a of [-1,1]){
   box(edge,1.542*a,.623,.326,.426,.425,.636)
   plank(oak,1.542*a,.842,.326,.451,.048,.66)
   if(a<0)sprout(c,-1.544,.865,.319,1.246)
   else pile(c,1.544,.866,.234,3,.948)
 }
 for(let i=-1;i<=1;i++){
   const tone=['#4a7878','#3c6976','#547b74'][i+1]
   pad(tone,.873*i,.463,.362,.869,.117,.65)
   pad(tone,.873*i,.723,.116,.869,.508,.124,0,0,.14)
 }
 frame(c,'prints',0,1.74,.063,2.686,1.183,caramel)
}
export function drawWalk(c){
 switch(c.s.key){
   case 'campus':return relief(c)
   case 'plates':case 'printmaking':case 'loom':return printStudio(c)
   case 'sill':case 'green':return windowBay(c)
   case 'story':case 'days':case 'folders':case 'library':case 'shadowbox':return hundred(c)
   case 'song':case 'silk':case 'river':return timberBridge(c)
   default:throw Error('No drawing for '+c.s.key)
 }
}
