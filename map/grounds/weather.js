// A winter science display on the curved roof. Keep the plinths seated in
// the sampled membrane, well above the blue courts and the truss walkway.
import * as T from 'three'
import {grey,white,ink,navy,teal,red,orange,snow,yellow} from './siteKit.js'
const {PI,sin,cos}=Math
const aluminium='#98abb2',sun='#ff5a22',steel='#647987'
const cloth=new T.MeshStandardMaterial({roughness:.84,side:T.DoubleSide})
const sleeve=new T.CylinderGeometry(.89,1,1,18,3,true)
const dish=new T.SphereGeometry(1,14,7,0,PI)
function weatherPole({box,rod,pad,cyl,contact,hoop,bar,part,ball,satin}){
  contact(2.118,2.055,-.25,0,.057)
  box(steel,0,.014,0,1.544,.496,1.468)
  pad(white,0,.424,0,1.483,.339,1.414)
  for(let j=0;j<5;j++)box(j===4?white:grey,0,.295+.082*j,0,1.553,.033,1.483)
  box(teal,0,.689,0,1.571,.151,1.509)
  box(snow,0,.787,0,1.577,.046,1.518)
  for(const a of [-1,1])for(const b of [-1,1]){
    box(steel,.67*a,.423,.61*b,.094,.663,.103)
    rod(aluminium,[.583*a,.82,.58*b],[0,1.386,0],.032)
    cyl(ink,.583*a,.811,.58*b,.057,.061)
  }
  cyl(steel,0,2.514,0,.07,3.406)
  for(const h of [1.383,2.601,3.351,4.166])cyl(ink,0,h,0,.082,.072)
  cyl(grey,0,4.251,0,.089,.122)
  ball(sun,0,4.34,0,.083)
  // Anemometer with three open cups and a radiation shield below.
  rod(grey,[-.791,2.601,0],[.69,2.601,0],.038)
  rod(steel,[0,2.145,0],[-.598,2.6,0],.024)
  cyl(ink,-.769,2.828,0,.045,.521)
  for(let i=0;i<3;i++){
    const a=PI*2*i/3+.48
    rod(aluminium,[-.769,3.059,0],[-.769+.269*cos(a),3.059,.269*sin(a)],.014)
    part(dish,navy,-.769+.277*cos(a),3.061,.277*sin(a),.108,.108,.086,-a,0,0,cloth)
  }
  cyl(grey,.536,2.755,0,.041,.32)
  for(let i=0;i<7;i++)cyl(white,.536,2.678+.043*i,0,i===6?.171:.151,.024)
  // The mouth is open, with three tension lines. Each stripe follows the
  // tangent of the hanging fabric, so there is no gap between the cones.
  const point=t=>[.42+2.371*t,3.854-.197*t-.478*t*t,.197*t*t]
  const radius=t=>.356*Math.pow(.89,t*9)
  for(let j=0;j<9;j++){
    const t=j/9,a=point(t),b=point((j+1)/9)
    const d=new T.Vector3(...b).sub(new T.Vector3(...a))
    const v=d.clone().normalize(),az=-Math.atan2(v.z,v.x)
    const r=radius(t)
    part(sleeve,j%2?snow:sun,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,d.length()+.019,r,az,0,-Math.acos(v.y),cloth)
  }
  for(let j=0;j<3;j++){
    const a=2*PI*j/3
    rod(grey,[0,3.854,0],[.42,3.854+.351*cos(a),.351*sin(a)],.009)
  }
  hoop(white,.42,3.854,0,.369,PI/2)
}
function cells({box,bar,pad,rod,contact,satin}){
  // The cover has a closed skirt on all sides. The sleeping batteries
  // underneath are solid. Inclination follows the collider stair profile.
  const angle=.319,rise=sin(angle),run=cos(angle)
  box(steel,0,.139,0,1.873,1.15,1.57)
  for(const a of [-1,1]){
    for(const b of [-1,1])box(grey,.9*a,.097+.124*(1-b),.75*b,.074,1.096+.21*(1-b),.069)
    box('#405164',a*.942,.489,0,.039,.405,1.456)
    for(let k=-5;k<=5;k++)box(ink,a*.963,.531,k*.112,.013,.224,.04)
    box(aluminium,a*.913,.312,-.72,.061,1.65,.069)
  }
  box(navy,0,.773,-.737,1.787,.747,.076)
  box(ink,0,.446,.803,.721,.373,.058)
  box('#7cc4b7',-.093,.457,.837,.431,.199,.019)
  for(let j=0;j<3;j++)box(j===0?orange:grey,.213,.367+.081*j,.839,.081,.046,.015)
  for(let j=0;j<8;j++){
    const z=(j-3.5)*.19,top=.964-.33*z
    box(steel,0,(.66+top)/2,z,1.838,top-.66,.194)
  }
  function tile(c,x,z,h,w,d,thickness){
    box(c,x,1.064-z*rise+h*run,z*run+h*rise,w,thickness,d,0,0,angle,satin)
  }
  tile(aluminium,0,0,-.057,1.965,1.765,.112)
  for(let i=-5;i<5;i++){
    const x=(i+.5)*.188
    for(let j=-4;j<4;j++){
      const z=(j+.5)*.21
      tile((i+j)%2?'#1d3551':'#243c5b',x,z,.005,.184,.206,.012)
    }
    for(const a of [-1,1])tile('#88a8be',x+a*.046,0,.013,.0026,1.677,.004)
  }
  for(const a of [-1,1]){
    tile(white,a*.958,0,.023,.036,1.767,.034)
    tile(white,0,a*.866,.023,1.953,.037,.034)
  }
  tile(grey,0,0,.019,.024,1.755,.025)
}
export function weather(c){
  if(c.s.key==='wind')weatherPole(c)
  else cells(c)
}
