import * as T from 'three'
import {white,ink,navy,teal,grey,red,orange,yellow} from './siteKit.js'

const {PI,sin,cos}=Math
const boxwood='#c28d53',gold='#daab50',copper='#b45532',black='#181c1e'
const cymbal=new T.LatheGeometry([[0,.032],[.12,.052],[.24,.031],[.4,.018],[1,0],[1,.005],[.41,.025],[.27,.038],[.12,.061],[0,.061]].map(([r,y])=>new T.Vector2(r,y)),32)
const body=new T.Shape()
body.moveTo(-.026,.218)
body.bezierCurveTo(-.187,.37,-.197,.134,-.134,.074)
body.bezierCurveTo(-.036,-.006,-.293,-.096,-.177,-.244)
body.bezierCurveTo(-.11,-.326,.124,-.34,.181,-.23)
body.bezierCurveTo(.271,-.098,.026,-.033,.106,.087)
body.bezierCurveTo(.167,.198,.24,.348,.158,.276)
body.bezierCurveTo(.099,.22,.13,.119,.023,.216)
body.closePath()
const guitar=new T.ExtrudeGeometry(body,{depth:.047,bevelThickness:.009,bevelSize:.008,bevelSegments:2,curveSegments:9})
function cabinet(c,x,y,z,w,h,d){
  const {pad,box,cyl,hoop}=c
  pad(ink,x,y+h/2,z,w,h,d)
  const front=z+d*.5
  box('#313738',x,y+h/2,front,.87*w,h-.086,.012)
  for(const a of [-1,1]){
    const y0=y+h*(a<0?.28:.718),r=w*.366
    cyl(black,x,y0,front+.009,r,.012,PI/2)
    hoop('#626764',x,y0,front+.016,r)
    cyl('#363939',x,y0,front+.019,r*.594,.017,PI/2)
    cyl(black,x,y0,front+.031,r*.247,.019,PI/2)
  }
  for(let i=-3;i<=3;i++)box('#353b3e',x+i*w*.107,y+h*.5,front+.044,.006,h-.114,.009)
  box(grey,x,y+.058,front+.047,.102,.025,.008)
}
function backline(c){
  const {box,pad,bar,cyl,rod,part,ball,print,contact}=c
  contact(4.371,2.05)
  box('#303943',0,.108,0,3.198,.239,1.573)
  for(const a of [-1,1]){
    cabinet(c,a*1.197,.239,-.154,.64,1.483,.695)
    box(grey,0,.18,a*.79,3.213,.024,.017)
    for(const b of [-1,1])box('#4c6c72',a*1.57,.126,b*.778,.059,.253,.063)
    box('#272c30',a*.408,.559,-.182,.772,.629,.578)
    box('#62625e',a*.408,.518,.123,.69,.427,.016)
    for(let i=0;i<5;i++)cyl(i?grey:orange,a*(.176+.083*i),.796,.124,.012,.035,PI/2)
  }
  // Six strings run over the pickups, fingerboard, nut and tuning head.
  const x=.083,y=.536,z=.243
  part(guitar,'#b74922',x,y,z,1,1,1)
  part(guitar,'#ffdbac',x+.035,y+.021,z+.051,.484,.786,.062)
  box('#5a3828',x,y+.451,z+.035,.072,.752,.042)
  box(boxwood,x,y+.893,z+.034,.082,.181,.047,-.07)
  for(const h of [-.12,-.044,.058])box(black,x,y+h,z+.067,.128,.028,.012)
  for(let j=0;j<6;j++){
    const u=x+(j-2.5)*.0104
    rod('#bfc2b0',[u,y-.127,z+.078],[u,y+.903,z+.062],.0015)
    cyl(grey,x+.045*(j%2?1:-1),y+.846+Math.floor(j/2)*.044,z+.046,.009,.035,0,PI/2)
  }
  for(let i=0;i<15;i++)box('#cbb387',x,y+.13+.028*i+.0011*i*i,z+.06,.068,.003,.003)
  for(const a of [-1,1])rod(black,[x,.347,z-.041],[x+a*.243,.24,z+.136],.014)
  // Boom, pop grille and three-point stand.
  rod(ink,[-.427,.245,.49],[-.427,1.611,.49],.014)
  rod(ink,[-.609,1.701,.371],[-.207,1.489,.622],.009)
  rod('#5b5950',[-.271,1.503,.601],[-.134,1.448,.692],.024)
  ball('#7e8586',-.131,1.447,.699,.039)
  for(let i=0;i<3;i++)rod(ink,[-.427,.467,.49],[-.427+.241*cos(i*2.094),.234,.49+.241*sin(i*2.094)],.014)
}
function keys(c){
  const {box,pad,rod,cyl,contact}=c
  contact(3.317,1.592)
  cabinet(c,-1.072,0,0,.497,1.486,.53)
  for(const a of [-1,1]){
    rod(ink,[a*.488,.04,-.084],[-a*.488,.75,-.084],.034)
    for(const y of [.03,.75])rod(ink,[a*.488,y,-.241],[a*.488,y,.169],.026)
  }
  pad('#982f1f',0,.834,0,1.605,.153,.462)
  box(ink,0,.902,0,1.536,.033,.387)
  for(let i=0;i<38;i++){
    const x=(i-18.5)*.038
    box(white,x,.926,.11,.036,.032,.222)
    if(![2,6].includes(i%7))box(black,x+.019,.951,.062,.024,.033,.129)
  }
  for(let j=0;j<14;j++)cyl(j%3?black:white,-.644+j*.055,.923,-.124,.016,.037)
  box('#5898a7',.397,.921,-.124,.161,.016,.08)
}
function kitDrums(c){
  const {box,cyl,hoop,part,rod,print,ball,contact}=c
  const mahogany='#ae4d2a'
  contact(3.942,2.919)
  box('#344349',0,.081,0,2.854,.226,1.938)
  box(grey,0,.132,.973,2.792,.032,.013)
  cyl(mahogany,0,.59,.224,.39,.543,PI/2)
  for(const a of [-1,1]){
    const z=.224+a*.275
    cyl(black,0,.59,z,.389,.026,PI/2)
    hoop(grey,0,.59,z+a*.016,.395)
    for(let k=0;k<10;k++){
      const x=.367*cos(k*.628),y=.59+.367*sin(k*.628)
      rod(grey,[x,y,-.061],[x,y,.51],.013)
    }
    rod(grey,[a*.351,.48,.274],[a*.471,.195,.384],.014)
  }
  print('sparks',0,.59,.518,.726,.726)
  for(const [x,y,z,r,h]of [[-.651,.732,-.151,.24,.479],[.657,.784,-.007,.21,.237],[-.206,1.147,.166,.199,.282],[.219,1.102,.194,.207,.261]]){
    rod(grey,[x,.208,z],[x,y,z],.021)
    cyl(mahogany,x,y,z,r,h)
    for(const a of [-1,1])cyl(grey,x,y+a*h/2,z,r+.008,.031)
    cyl('#e1d5bc',x,y+h/2+.017,z,r-.019,.008)
    for(let i=0;i<6;i++)cyl(grey,x+r*cos(i*PI/3),y,z+r*sin(i*PI/3),.008,h)
  }
  for(const [x,y,z,r]of [[-1.043,1.531,.124,.28],[1.043,1.592,.124,.251],[.567,1.19,-.469,.173]]){
    rod(grey,[x,.216,z],[x,y+.057,z],.012)
    for(let j=0;j<3;j++)rod(grey,[x,.477,z],[x+.251*cos(2.094*j),.206,z+.251*sin(2.094*j)],.01)
    part(cymbal,gold,x,y,z,r,1,r,0,.041,x*.085,c.satin)
    cyl(black,x,y+.067,z,.018,.039)
  }
  cyl(ink,0,.68,-.621,.214,.084)
  rod(grey,[0,.195,-.621],[0,.687,-.621],.023)
  for(const a of [-1,1])rod('#eec389',[.57,.925,-.157],[.7+a*.116,.928,.122],.009)
}
export function band(c){
  if(c.s.key==='drums')kitDrums(c)
  else if(c.s.key==='piano')keys(c)
  else backline(c)
}
