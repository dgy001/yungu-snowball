import * as T from 'three'
import {navy,ink,teal,white,orange,yellow,grey,blue,red} from '../grounds/siteKit.js'
import {oak,edge,beech,butter,caramel} from './studyObjects.js'
const {sin,cos,PI}=Math
const brass='#c99342',tile='#254959',clay='#b8583c'
const vase=new T.LatheGeometry([[0,0],[.72,0],[.76,.1],[.91,.2],[1,.46],[.92,.61],[.75,.72],[.47,.8],[.43,.94],[.52,.98],[.52,1],[.37,1],[.36,.91],[0,.91]].map(p=>new T.Vector2(...p)),22)
function sail(side){
 const s=new T.Shape()
 s.moveTo(0,0);s.lineTo(0,1)
 s.bezierCurveTo(side*.46,.69,side*.75,.49,side,.16);s.closePath()
 return new T.ExtrudeGeometry(s,{depth:.023,bevelEnabled:false})
}
const sails=[sail(1),sail(-1)]
// Nine small studies sit on a real plinth. Reuse the same instancing pass
// and print texture per floor, including the curved clay profile and sails.
export function studyModel(c,x,y,z,n){
 const {box,cyl,part,rod,bar,ball,hoop,plank,satin}=c
 const stick=(a,b,r=.012,color=brass)=>rod(color,[x+a[0],y+a[1],z+(a[2]||0)],[x+b[0],y+b[1],z+(b[2]||0)],r)
 plank(beech,x,y+.023,z,1.102,.046,.278)
 box(edge,x,y+.057,z,1.06,.023,.231)
 y+=.069
 switch(n){
 case 0:{
   const h=t=>.225*(1-t*t/25)+.031
   for(let i=-5;i<=5;i++){
     const t=i*.089
     box(caramel,x+t,y+h(i),z,.092,.023,.181,i*-.183)
     for(const a of [-.081,.081]){
       stick([t,h(i),a],[t,h(i)+.08,a],.007,edge)
       if(i<5){
        stick([t,h(i)+.08,a],[t+.089,h(i+1)+.08,a],.007,red)
        stick([t,h(i)-.028,a],[t+.089,h(i+1)-.028,a],.014,edge)
       }
     }
   }
   for(const a of [-1,1])box(ink,x+.437*a,y+.016,z,.14,.037,.208)
   break
 }
 case 1:
   cyl(navy,x,y+.021,z,.098,.047)
   stick([0,.026],[0,.362])
   ball(yellow,x,y+.234,z,.079)
   for(let j=0;j<4;j++){
     const d=.146+.086*j,s=j%2?-1:1,h=.12+j*.057
     stick([0,h],[d*s,h],.005)
     stick([d*s,h],[d*s,h+.087],.006)
     ball([blue,clay,teal,orange][j],x+d*s,y+h+.091,z,.027+.008*j)
     if(j===3)hoop(brass,x+d*s,y+h+.091,z,.086,0,1.175)
   }
   break
 case 2:
   for(let j=0;j<4;j++){
    const r=[.078,.124,.089,.095][j],h=[.202,.371,.234,.318][j],u=x+(j-1.5)*.248
    part(vase,[clay,'#679791',white,blue][j],u,y,z,r,h,r,0,0,0,satin)
    for(const t of [.39,.49])cyl(j===2?blue:beech,u,y+t*h,z,r*1.008,.012)
    cyl(ink,u,y+h-.002,z,.331*r,.002)
   }
   break
 case 3:
   box(wood,x,y+.057,z,.755,.1,.165)
   for(const a of [-1,1])box(edge,x+.408*a,y+.079,z,.12,.104,.167,a*.49)
   stick([-.105,.07],[-.105,.432],.01,edge)
   part(sails[0],white,x-.094,y+.121,z,.366,.301,.46,0,.067)
   part(sails[1],clay,x-.122,y+.12,z,.229,.243,.46,0,-.116)
   stick([-.105,.423],[.44,.119],.003,navy)
   break
 case 4:
   for(const [i,u] of [-.282,.189].entries()){
    const h=i?.26:.187,r=i?.18:.131
    cyl(grey,x+u,y+h*.5,z,.016,h)
    cyl(teal,x+u,y+.025,z,.057,.052)
    for(let j=0;j<3;j++){
     const t=j*PI*2/3+i*1.201
     box(white,x+u+r*.49*cos(t),y+h+r*.49*sin(t),z+.023,r,.029,.026,t,.179)
     box(orange,x+u+r*.91*cos(t),y+h+r*.91*sin(t),z+.023,r*.183,.03,.027,t,.179)
    }
    ball(navy,x+u,y+h,z+.033,.031)
   }
   break
 case 5:
   for(let j=-2;j<=2;j++){
     const h=.37-.087*Math.abs(j),u=j*.193
     for(const k of [-1,1]){
       bar(k>0?teal:beech,[x+u-.102*k,y+.008,z],[x+u,y+h,z],.021,.217)
       bar(edge,[x+u-.102*k,y+.008,z+.116],[x+u,y+h,z+.116],.009,.013)
     }
   }
   break
 case 6:
   for(let a of [-1,1])for(let b of [-1,1]){
     cyl(clay,x+a*.257,y+.144,z+b*.084,.022,.285)
     bar(clay,[x+a*.174,y+.245,z+b*.084],[x+a*.276,y+.147,z+b*.084],.021,.027)
   }
   box(caramel,x,y+.26,z,.781,.047,.254)
   box(butter,x,y+.311,z,.596,.069,.214)
   for(let a of [-1,1]){
     box(tile,x+a*.165,y+.377,z,.369,.049,.28,-a*.284)
     box(tile,x+a*.395,y+.335,z,.178,.051,.285,a*.157)
     for(let j=0;j<13;j++)cyl('#426669',x+a*(.015+j*.027),y+.449-j*.008,z,.012,.289,PI/2)
   }
   break
 case 7:
   for(let b of [-1,1]){
     box(navy,x,y+.048,z+b*.057,.927,.082,.043)
     for(let a of [-1,1])box(edge,x+a*.458,y+.088,z+b*.057,.064,.177,.052)
   }
   for(let j=0;j<11;j++){
     const h=.341-j*.018,u=(j-5)*.076
     cyl(j%2?brass:caramel,x+u,y+.068+h*.5,z,.03,h)
     cyl(ink,x+u,y+.069+h,z,.022,.002)
   }
   break
 case 8:
   cyl(ink,x,y+.064,z,.079,.132)
   stick([0,.097],[0,.277],.016)
   for(let j=0;j<3;j++)hoop(brass,x,y+.237,z,.171+j*.025,j*.46,j*.583)
   stick([-.19,.136,0],[.19,.338,0],.008)
   ball(teal,x,y+.237,z,.062)
   break
 }
}
const wood='#855038'
