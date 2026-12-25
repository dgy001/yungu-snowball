import {siteKit,navy,ink,white,grey,teal,yellow,red} from '../grounds/siteKit.js'
import {fittings} from './roomFittings.js'
import {projectInk,pigments} from './projectPrints.js'
import {softShadow} from './venueFabric.js'
import {oak,beech,edge,butter,caramel,shadow,pile,books,sprout,pin,frame} from './studyObjects.js'
import {studyModel} from './windowStudies.js'
const {PI}=Math
const cream='#f4efdd',backing='#775338'
function lamp({k,part,box},x,y,z,w){
 box('#67645c',x,y,z,w,.03,.033)
 part(k.unit,'#fff3cf',x,y-.016,z,w-.036,.007,.027,0,0,0,k.lit)
}
function veneer(c,x,y,z,w,h,tone,j=0){
 c.plank(tone,x,y,z,w-.009,h,.034)
 c.box(shadow,x+(j?w*.326:-w*.326),y-.114,z+.021,.054,.014,.015)
}
function file(c,x,y,z,j,h=.233,w=.331){
 const {box,print}=c
 box(j%2?'#ac9776':'#eee7d5',x,y+h*.5,z,w,h,.185)
 box(j%2?'#c4ae8b':'#fcf6e9',x,y+h-.027,z,w+.009,.047,.193)
 box('#634c3f',x,y+.063,z+.096,.054,.015,.008)
 print('file'+j%6,x,y+h*.58,z+.097,.159,.051)
}
function niche(c,kit,marks,shadow){
 const {s,plank,box,pad,print,cyl,rod}=c
 const {n,q}=s,tone=pigments[n],side=q>0?1:-1
 plank(edge,0,1.69,.018,1.665,.977,.042)
 pad(tone,0,1.486,.047,1.592,.502,.045)
 plank(beech,0,1.218,.087,1.684,.053,.176)
 // Flipping a desk must never mirror the lettering on the opposite wall.
 frame(c,'study'+n,-side*.21,1.493,.076,.813,.463,beech,.009)
 for(const j of [-1,1])plank(oak,j*.811,1.692,.098,.043,.972,.203)
 plank(oak,0,1.744,.105,1.677,.037,.212)
 box(backing,0,1.947,.054,1.586,.396,.071)
 plank(beech,0,2.151,.109,1.676,.042,.219)
 lamp(c,0,1.716,.173,1.49)
 plank(oak,side*.342,1.483,.103,.029,.479,.194)
 const u=side*.568
 if(n%3===1){
   for(let j=0;j<2;j++)file(c,u,1.251+j*.185,.113,n+j,.179,.369)
 }else{
   books(c,u,1.249,.112,7,.042,1.13,n)
 }
 if(n%2===1){
   for(let a of [-1,1])veneer(c,a*.559,1.952,.198,.47,.372,a>0?cream:butter,a>0)
   books(c,0,1.764,.121,11,.05,1.101,n)
 }else{
   veneer(c,-.013,1.949,.198,.594,.372,tone,true)
   books(c,-.555,1.764,.124,8,.048,1,n)
   file(c,.534,1.766,.125,n,.314,.418)
 }
 const bench={...s,x:s.seat,z:s.sz,q:2}
 const D=siteKit(kit,bench,marks,shadow)
 const u0=-side*.269
 D.pad(tone,u0,.656,-.017,.379,.36,.139,0,.109*side,-.144)
 D.pad('#f3dec5',u0,.661,.049,.351,.293,.021,0,.109*side,-.144)
 for(let j=-1;j<=1;j++)D.box(tone,u0+j*.065,.651,.061+j*.006*side,.024,.274,.008,0,.109*side,-.144)
 // A short task lamp is attached inside the desk side panel.
 const desk={...s,x:s.q===1?s.x-(n===11?2.394:2.594):s.x+(n===11?2.394:2.594),q:-s.q}
 const t=siteKit(kit,desk,marks,shadow)
 // Brace and head stop below the cabinet underside.
 t.box('#344049',.51,.913,.086,.033,.251,.039)
 t.rod('#626c71',[.51,.979,.076],[.51,1.313,.438],.012)
 t.cyl(tone,.51,1.303,.444,.032,.052,PI*.5)
 lamp(t,.378,1.308,.47,.317)
}
function project(c){
 const {s:{n},box,pad,plank,contact}=c
 const tone=pigments[n]
 contact(3.363,.842,0,.172,.014)
 box('#664934',0,.067,.158,2.744,.126,.286)
 plank(edge,0,.404,.061,2.824,.588,.104)
 for(let j=0;j<6;j++){
   const u=(j-2.5)*.465
   if(j<2||j===5){
     veneer(c,u,.403,.31,.466,.535,j===5?tone:beech,j%2)
   }else if(j===2){
     file(c,u,.152,.201,n,.352,.378)
   }else books(c,u,.145,.221,8,.049,1.11,j+n)
   plank(caramel,u-.232,.389,.172,.026,.543,.327)
 }
 plank(oak,1.392,.389,.172,.026,.543,.329)
 plank(butter,0,.13,.17,2.838,.041,.342)
 plank(butter,0,.687,.178,2.847,.054,.36)
 // A fluted sound panel, a mobile-study wall and a lit display.
 box(tone,.555,1.47,.034,1.688,1.521,.069)
 for(let j=0;j<31;j++){
   const u=-.225+j*.053
   box(j%3===1?tone:'#e4ceaa',u,1.455,.074,.017,1.474,.021)
 }
 frame(c,'study'+n,.626,1.621,.102,1.25,.723,beech)
 lamp(c,.581,2.052,.211,1.551)
 plank(oak,.58,2.082,.13,1.625,.044,.259)
 box('#846143',-.813,1.48,.033,1.14,1.521,.069)
 for(let j of [-1,1])plank(butter,-.818+j*.561,1.46,.14,.034,1.529,.28)
 for(let j=1;j<=3;j++)plank(oak,-.818,.716+.491*j,.142,1.153,.047,.291)
 books(c,-1.096,.718,.154,9,.046,1.216,n)
 pile(c,-.568,.718,.161,4,.967,n)
 file(c,-1.115,1.231,.153,n+2,.333,.448)
 books(c,-.576,1.231,.154,9,.05,1.156,n+1)
 veneer(c,-1.09,1.944,.261,.551,.442,n%2?cream:tone)
 if(n%3!==0)books(c,-.556,1.723,.157,9,.046,1.118,n)
 else file(c,-.556,1.724,.154,n,.381,.437)
 studyModel(c,.716,.714,.206,n)
}
function planning(c){
 const {s:{n,w,key},plank,box,cyl,part,print,pad}=c
 const west=key==='west',a=n%2?1:-1,u=west?0:-a*.361,W=west?w:2.478,tone=pigments[(n+3)%12]
 const b=west?.992:.9,h=west?1.039:1.086
 plank(edge,u,b+h/2,.024,W,h,.051)
 pad(tone,u,b+h/2,.048,W-.041,h-.035,.033)
 const panel=west?1.433:1.732,px=u-a*(W-panel)*.44
 frame(c,'plan'+n%6,px,1.449,.086,panel,west?.743:.864,beech)
 plank(butter,u,.906,.077,W,.048,.16)
 for(let j=0;j<3;j++)cyl([red,teal,ink][j],px-.26+j*.188,.944,.102,.011,.143,0,PI*.5)
 const x=u+a*(W*.5-(west?.24:.321))
 pin(c,'study'+(n+7)%12,x,west?1.286:1.173,.069,west?.399:.512,west?.247:.299,.043)
 if(west){
   cyl(cream,x,1.703,.085,.185,.021,PI/2)
   dial(c,x,1.703,.102)
   plank(beech,u,2.044,.091,W+.018,.063,.184)
   lamp(c,u,2.002,.135,W-.149)
   return
 }
 for(let j=0;j<2;j++)pin(c,'study'+(n+j*5)%12,x,1.51+.217*j,.071,.372,.211,.046*(j?1:-1))
 // Open project files and flush sliding doors above the whiteboard.
 box(backing,u,2.169,.051,W,.392,.096)
 for(let j=0;j<5;j++){
    const l=u+(j-2)*.494
    if((n+j)%3===1)books(c,l,2.012,.164,8,.051,1.08,n+j)
    else veneer(c,l,2.166,.235,.494,.36,(n+j)%2?cream:beech,j%2)
 }
 for(const high of [2,2.355])plank(oak,u,high,.135,W+.014,.046,.267)
 lamp(c,u,1.964,.214,W-.112)
 const shelf=a*1.249
 box(backing,shelf,1.178,.043,.715,2.123,.086)
 for(const k of [-1,1])plank(oak,shelf+k*.339,1.164,.143,.044,2.158,.288)
 for(let i=0;i<6;i++)plank(butter,shelf,.117+i*.416,.143,.72,.042,.294)
 veneer(c,shelf,.525,.272,.645,.772,n%2?cream:butter,n%2)
 for(let j=2;j<4;j++){
   const h=.14+j*.416
   if((j+n)%2)file(c,shelf,h,.166,n+j,.32,.548)
   else books(c,shelf,h,.17,11,.05,1.18,n)
 }
 dial(c,shelf,1.987,.226)
}
function dial({box,cyl},x,y,z){
 cyl(ink,x,y,z,.18,.039,PI/2)
 cyl(cream,x,y,z+.021,.165,.009,PI/2)
 for(let j=0;j<12;j++){
   const a=j*PI/6
   box(navy,x+.145*Math.sin(a),y+.145*Math.cos(a),z+.029,.007,.02,.003,-a)
 }
 for(const [a,d] of [[-.99,.084],[.748,.112]]){
   box(ink,x+Math.sin(a)*d/2,y+Math.cos(a)*d/2,z+.032,.011,d,.003,-a)
 }
 cyl(red,x,y,z+.038,.013,.011,PI/2)
}
function archive(c){
 const {contact,box,plank,pad,cyl,print}=c
 contact(2.51,1.124,0,.308,.019)
 box(backing,0,.421,.219,1.962,.831,.431)
 for(let j=0;j<6;j++){
   const h=.13+j*.119
   plank(j%2?beech:butter,0,h,.471,1.924,.11,.045)
   for(const a of [-1,1])box('#6d6558',a*.517,h,.503,.243,.026,.03)
   box('#564127',0,h,.501,.221,.078,.014)
   print('file'+j,0,h,.51,.196,.065)
 }
 plank(oak,0,.824,.257,1.992,.06,.531)
 box(teal,0,1.483,.038,1.946,1.334,.077)
 for(const a of [-1,1])plank(edge,.96*a,1.502,.085,.048,1.35,.167)
 print('archive',0,2.014,.08,1.874,.222)
 for(let j=0;j<4;j++)pin(c,'study'+(2*j+1),-.674+j*.405,1.467,.083,.362,.539,.034*(j%2?1:-1))
 for(let j=0;j<4;j++){
    const h=.857+j*.045
    box([navy,teal,caramel,blueFolder][j],-.289,h+.017,.29,.801,.038,.322,0,.025*j)
    box(cream,-.289,h+.016,.298,.787,.024,.317,0,.025*j)
 }
 box('#a78d62',.714,1.007,.312,.341,.303,.321)
 for(let j=0;j<9;j++){
    const h=.524+.106*Math.sin(j*7.67),x=.603+j%3*.105,z=.207+Math.floor(j/3)*.101
    cyl(j%3===1?beech:cream,x,1.142+h*.38,z,.046,h)
    cyl(backing,x,1.142+h*.88,z,.039,.002)
    cyl(j%2?red:teal,x,1.251,z,.047,.017)
 }
}
const blueFolder='#31537a'
export function builtInRooms(fixtures){
 const ink=projectInk(),groups=[]
 const keys=new Map()
 for(const s of fittings){
   const g=s.key+'/'+s.y
   if(!keys.has(g))keys.set(g,[])
   keys.get(g).push(s)
 }
 for(const [name,list]of keys){
   const x=list.reduce((a,b)=>a+b.x,0)/list.length,z=list.reduce((a,b)=>a+b.z,0)/list.length
   const h=list[0].y,r=28+Math.max(...list.map(i=>Math.hypot(i.x-x,i.z-z)))
   const group=fixtures(name,(kit,g)=>{
     const marks=ink.batch(g,name+' · studies'),shade=[]
     for(const s of list){
       const c=siteKit(kit,s,marks,shade)
       if(s.key==='niche')niche(c,kit,marks,shade)
       else if(s.key==='project')project(c)
       else if(s.key==='archive')archive(c)
       else planning(c)
     }
     marks.finish()
     if(shade.length)softShadow(g,shade)
   })
   groups.push({group,x,h,z,r})
 }
 return p=>{
   for(const {group,x,h,z,r} of groups)
     group.visible=Math.abs(p.y-h)<6.6&&(p.x-x)**2+(p.z-z)**2<r*r
 }
}
