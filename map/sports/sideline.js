import * as T from 'three'
import {sidelineInk,leather,palette} from './sidelineArt.js'
import {concourse,sideline,bagX} from './sidelinePlan.js'
import {siteKit,ink,white,grey,navy,teal,yellow} from '../grounds/siteKit.js'
import {softShadow} from '../teaching/venueFabric.js'
import {oak,edge,beech} from '../teaching/studyObjects.js'
const {PI}=Math
const sphere=new T.SphereGeometry(1,27,18)
const metal='#7d8b91',rubber='#252e32'
function bench(c){
 const {box,pad,bar,rod,cyl,plank,contact,print,s:{i,key}}=c
 const outside=key==='seats',w=outside?3.009:2.075
 const team=palette[i],base=outside?navy:'#805638'
 contact(w+.759,1.21,0,.32,.013)
 for(const a of [-1,1]){
   const x=a*(w*.5-.296)
   pad(rubber,x,.026,.323,.093,.047,.526)
   bar(metal,[x,.043,.115],[x,outside?1.076:1.012,.067],.061,.062)
   bar(metal,[x,.047,.115],[x,.368,.529],.064,.064)
   box(base,x,.355,.313,.079,.069,.541)
 }
 for(let j=0;j<4;j++)plank(j%2?oak:beech,0,.412,.147+j*.125,w,.058,.119)
 if(outside){
   pad(team,0,.782,.096,w,.624,.095,0,0,-.085)
   print('team'+i,0,.788,.148,1.871,.383,0,0,-.085)
   for(const a of [-1,1])for(let k=0;k<3;k++)box(white,(1.132+.081*k)*a,.781,.152,.041,.331,.005,-.37,0,-.084)
 }else for(let j=0;j<4;j++)plank(j===3?edge:oak,0,.533+.142*j,.096,w,.125,.048)
 // A zipped holdall with a separate end pocket and two webbing handles.
 const x=bagX(c.s)
 pad(team,x,.58,.368,.51,.276,.291)
 pad(rubber,x,.473,.368,.532,.068,.304)
 pad(navy,x,.564,.529,.343,.116,.042)
 box(white,x,.58,.554,.094,.018,.005)
 for(let a of [-1,1]){
   const u=x+a*.125
   bar(ink,[u,.47,.54],[u,.672,.516],.028,.022)
   bar(ink,[u,.671,.516],[x+a*.068,.779,.37],.026,.023)
   bar(ink,[x+a*.068,.779,.37],[u,.688,.23],.026,.023)
 }
 bar(ink,[x-.072,.78,.37],[x+.072,.78,.37],.031,.026)
 for(let j=0;j<1+(i%2);j++){
   const a=-x+.133*j
   cyl(j?white:teal,a,.557,.362,.046,.228);cyl(ink,a,.685,.362,.043,.031)
   cyl(yellow,a,.711,.362,.017,.027)
   cyl(white,a,.562,.362,.047,.046)
 }
}
function cart(c,mat){
 const {s:{i},part,cyl,box,pad,rod,print,contact}=c
 contact(2.21,1.012,0,.265,.014)
 box(navy,0,.169,.269,1.573,.071,.442)
 for(const a of [-1,1]){
   for(const b of [-1,1]){
     const x=.718*a,z=.267+.188*b
     cyl(rubber,x,.069,z,.07,.046,PI/2)
     cyl(grey,x,.069,z,.033,.052,PI/2)
     box(metal,x,.124,z,.034,.112,.024)
   }
   box(navy,.739*a,.694,.275,.058,1.128,.298)
   rod(metal,[.739*a,1.106,.11],[.739*a,1.106,.45],.025)
   box(palette[i],.739*a,1.136,.417,.079,.075,.073)
 }
 for(let j=0;j<3;j++){
   const y=.222+j*.339
   for(const a of [-1,1])rod(metal,[-.743,y,.272+a*.094],[.743,y,.272+a*.094],.022)
   for(let n=-2;n<=2;n++){
     if(j===2&&((i+5)%5===n+2||i===2&&n===1))continue
     part(sphere,0xffffff,n*.268,y+.108,.272,.121,.121,.121,i+n*2.4,.729+j*.383,n*.19,mat)
   }
 }
 pad(navy,0,1.299,.209,1.533,.205,.077)
 print('rack',0,1.299,.25,1.41,.182)
}
function score(c){
 const {box,rod,pad,print,contact,s:{i}}=c
 contact(1.89,1.236,0,.295,.014)
 for(const a of [-1,1]){
   rod(grey,[a*.523,.016,.044],[a*.523,.732,.532],.032)
   rod(grey,[a*.523,.016,.532],[a*.523,.732,.044],.032)
 }
 box(navy,0,.387,.555,1.149,.64,.036)
 print('usage',0,.386,.576,1.123,.564)
 pad(white,0,.753,.288,1.171,.062,.567)
 box(ink,0,1.045,.326,1.106,.55,.063)
 box(ink,0,.796,.279,1.121,.044,.282)
 print('zero'+(i===1?0:1),0,1.041,.36,1.086,.523)
 for(const x of [-.475,-.314,-.233,-.064,.064,.233,.314,.475]){
    rod(metal,[x,1.26,.364],[x,1.355,.337],.01)
    rod(metal,[x,1.356,.337],[x,1.294,.254],.01)
 }
}
function jerseys(c){
 const {plank,box,pad,print,contact,rod,bar,part,k}=c
 contact(3.344,1.278,0,.32,.013)
 box('#6b482e',0,1.048,.045,2.686,2.07,.079)
 box('#4d382a',0,.232,.218,2.69,.453,.381)
 plank(beech,0,.453,.31,2.708,.073,.616)
 plank(oak,0,2.116,.235,2.71,.066,.467)
 for(let j=-2;j<=2;j++)plank(edge,.658*j,1.293,.238,.045,1.646,.461)
 for(let i=0;i<4;i++){
   const x=(i-1.5)*.658
   plank(i%2?oak:beech,x,.225,.446,.639,.369,.056)
   box(ink,x,.322,.475,.133,.022,.017)
   box(palette[i],x,1.949,.246,.617,.264,.414)
   print('team'+i,x,1.935,.456,.594,.136)
   rod('#aebbc0',[x-.318,1.745,.237],[x+.318,1.745,.237],.014)
   for(const a of [-1,1])bar(oak,[x,1.69,.22],[x+a*.187,1.591,.22],.021,.024)
   rod(white,[x,1.744,.22],[x,1.673,.22],.008)
   print('jersey'+i,x,1.28,.248,.52,.746,0,0,0,.012)
   for(let j=0;j<=i%3;j++){
     pad(j%2?white:palette[i],x,.534+j*.077,.307,.424,.076,.326)
     box('#afab96',x,.53+j*.077,.469,.353,.004,.003)
   }
   part(k.unit,'#fff1c7',x,1.796,.411,.553,.019,.036,0,0,0,k.lit)
 }
}
function windows(prints){
 // Values measured on the fixed panes. The two centre pairs are open.
 // Reverse the wing on the exterior, keeping the two decals on the glass.
 for(const [j,z]of [-62.726,-61.514,-57.186,-55.967,-53.725,-52.518,-48.19,-46.973].entries()){
   const x=67.308-(z+62.14)*.001945
   for(const a of [-1,1]){
     prints.face('swift'+(j%4),x+.009*a,1.39+.231*Math.sin(.41+j*1.8),z,.544,.489,PI*.5*a)
     prints.face('swift'+((j+2)%4),x+.009*a,1.772+.126*Math.cos(j),z+.273,.24,.216,PI*.5*a)
   }
 }
}
export function teamGear(fixtures){
 const sheet=sidelineInk(),mat=leather()
 function build(name,list,pane){
   return fixtures(name,(kit,group)=>{
      const prints=sheet.batch(group,name+' · press'),casts=[]
      for(const s of list){
        const c=siteKit(kit,s,prints,casts)
        switch(s.key){
          case 'kit':cart(c,mat);break
          case 'wood':case 'seats':bench(c);break
          case 'score':score(c);break
          case 'returns':jerseys(c);break
        }
      }
      if(pane)windows(prints)
      prints.finish();softShadow(group,casts)
   })
 }
 const hall=build('Basketball · glass gallery',concourse,true)
 const court=build('Covered courts · teams',sideline,false)
 return p=>{
    hall.visible=p.y<7&&p.y>-3&&(p.x-71)**2+(p.z+54)**2<62**2
    court.visible=p.y>-3&&(p.x-125)**2+(p.z-37)**2<109**2
 }
}
