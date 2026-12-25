import * as T from 'three'
import {white,grey,navy,teal,red,yellow,orange,ink} from '../grounds/siteKit.js'
const {sin,cos,PI}=Math
export const oak='#d4a471',edge='#a97542',caramel='#b47b49',shadow='#684736',butter='#e6bd8c',beech='#e6cfab'
export const bindings=['#294e5b','#a84f35','#7c8566','#e1ab51','#344f7d','#e7cc9f','#69a5a5','#90546b','#485a52']
export function books(c,x,y,z,count=9,pitch=.045,size=1,code=0){
 const {box,rng}=c
 for(let j=0;j<count;j++){
   const w=(.88+.105*rng())*pitch,h=(.186+.128*rng())*size,d=.162*size
   const k=(code+j+Math.floor(rng()*9))%bindings.length
   const t=x+pitch*(j-(count-1)/2),u=z+rng()*.01
   box(bindings[k],t,y+h*.5,u,w,h,d)
   box('#e2d9bc',t,y+h-.001,u+.002,w*.78,.004,d-.019)
   box(k%3?white:yellow,t,y+.255*h,u+d*.5,w*.77,.014*size,.004)
   if(rng()>.31)box(k%2?white:grey,t,y+.72*h,u+d*.5,w*.35,.066*size,.004)
 }
}
export function pile(c,x,y,z,n=3,s=1,k=0){
 const {box}=c
 for(let i=0;i<n;i++){
  const a=.112*sin(i*1.715+x*4.51)
  const h=y+(i*.035+.0175)*s
  box(bindings[(k+i*2)%9],x,h,z,.334*s,.035*s,.235*s,0,a)
  box('#ede7d5',x,h,z+.003,.33*s,.024*s,.237*s,0,a)
 }
}
const earthen=new T.CylinderGeometry(1,.779,1,19)
const leaf=new T.SphereGeometry(1,7,5)
const leafTone=['#346547','#738233','#43634b','#476a30','#759e5c','#47765a']
export function sprout(c,x,y,z,s=1,large=false){
 const {part,cyl,rod,ball,rng}=c
 const col=large?'#a9633f':'#e4ded1',r=s*.092
 part(earthen,col,x,y+.074*s,z,r,.148*s,r)
 cyl(col,x,y+.14*s,z,r*1.079,.033*s)
 cyl('#493c33',x,y+.157*s,z,r*.92,.011*s)
 const top=y+(large?.49:.239)*s
 if(large)rod('#785034',[x,y+.131*s,z],[x,top,z],s*.011)
 for(let j=0;j<(large?39:17);j++){
   const a=j*2.399,b=rng()*.092,t=rng(),h=.124*(1-t)
   const k=large?.91:1,l=.041+.111*t
   const u=x+cos(a)*s*l*k,v=z+sin(a)*s*l*k
   const m=top+(h+b-.018)*s
   if(j%3===0||large)rod(large?'#745835':'#527347',[x,top-.092*s,z],[u,m,v],s*.0031)
   part(leaf,leafTone[j%6],u,m,v,s*.069,s*.008,s*.034,-a,0,.1+.98*h*5)
   if(j%5===0)ball('#d59242',u,m+.009*s,v,.011*s)
 }
}
export function frame(c,name,x,y,z,w,h,tone=oak,gap=.012){
 const {box,print}=c
 box(shadow,x,y,z-.013,w+.021,h+.023,.044)
 box(tone,x,y,z,w,h,.044)
 box('#fbf6eb',x,y,z+.024,w-.043,h-.043,.012)
 print(name,x,y,z+.033,w-.05-gap,h-.05-gap)
}
export function cabinet(c,w,H,d,n=4,paint=oak){
 const {box,plank,contact}=c
 contact(w+.89,d+.97,0,d*.56,.012)
 box('#76583e',0,.054,d*.47,w-.135,.102,d-.068)
 box('#8b6749',0,H*.514,d*.476,w-.023,H-.147,d*.926)
 for(let k=0;k<n;k++){
   const x=w*((k+.5)/n-.5)
   plank(k%2?paint:oak,x,H*.51+.018,d-.032,w/n-.012,H-.154,.048)
   box('#67412a',x+(k%2?-1:1)*w*.248/n,H-.173,d-.003,.122,.026,.023)
 }
 plank(butter,0,H-.028,d*.5,w+.014,.056,d+.018)
}
export function pin(c,name,x,y,z,w,h,a=0,tone=red){
 c.print(name,x,y,z,w,h,0,a,0,.0025)
 c.cyl(tone,x-.425*h*sin(a),y+.425*h*cos(a),z+.006,.012,.011,PI/2)
}
