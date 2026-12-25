import * as T from 'three'
import {teal,grey,red,orange,blue} from '../grounds/siteKit.js'
const {PI,sin,cos}=Math
const dark='#172f41',oak='#bc8b59',gold='#e5ad46',bronze='#bd723f'
const shine=new T.MeshStandardMaterial({metalness:.36,roughness:.24,side:T.DoubleSide})
const bowl=new T.LatheGeometry([[0,.158],[.034,.155],[.027,.198],[.045,.212],[.112,.259],[.132,.304],[.148,.40],[.161,.429],[.149,.428],[.14,.403],[.114,.299],[.084,.261],[0,.224]].map(([r,y])=>new T.Vector2(r,y)),32)
const handle=new T.TorusGeometry(.066,.009,6,23,PI*1.46)
function cup(c,x,y,z,s,tone,trim){
  const {pad,cyl,box,part,ball,rod}=c
  pad('#20272e',x,y+.038*s,z,s*.232,s*.078,s*.219)
  box(tone,x,y+.037*s,z+.109*s,.161*s,.043*s,.007)
  cyl(tone,x,y+.09*s,z,.084*s,.031*s,0,0,shine)
  cyl(tone,x,y+.131*s,z,.031*s,.074*s,0,0,shine)
  ball(tone,x,y+.127*s,z,.056*s,.038*s,.056*s,shine)
  part(bowl,tone,x,y,z,s,s,s,0,0,0,shine)
  cyl(trim,x,y+.396*s,z,.149*s,.013*s)
  for(const a of [-1,1]){
    part(handle,tone,x+a*.162*s,y+.359*s,z,.918*s,1.17*s,.924*s,a<0?PI:0,0,-.714*PI,shine)
    for(const b of [-1,1]){
      const v=[x+a*.192*s,y+.324*s,z+.034*b*s]
      rod(trim,v,[x+a*(.227+.018*b)*s,y+.128*s,z+.045*b*s],.009*s)
    }
  }
  for(let j=0;j<12;j++){
    const a=PI*j/6
    ball(tone,x+.135*s*cos(a),y+.336*s,z+.135*s*sin(a),.009*s,.032*s,.009*s,shine)
  }
}
export function honours(c){
  const {box,pad,plank,rod,cyl,hoop,bar,contact,k}=c
  contact(3.17,1.411)
  box('#6b5037',0,.083,0,2.628,.168,.509)
  box(oak,0,.316,0,2.791,.351,.577)
  box(dark,0,1.276,-.26,2.728,1.736,.058)
  for(const h of [.51,1.245,2.104]){
    plank(oak,0,h,0,2.784,.066,.608)
    box(gold,0,h,.306,2.779,.016,.01)
    if(h>.7)box('#ffefd5',0,h-.039,.18,2.598,.015,.017,0,0,0,k.lit)
  }
  for(const a of [-1,1]){
    box(oak,a*1.357,1.289,0,.075,1.652,.577)
    for(const j of [0,1]){
      const x=a*(.349+j*.688)
      box('#cc9b68',x,.296,.282,.678,.326,.032)
      box('#77552e',x,.384,.305,.209,.022,.021)
      cup(c,a*(.556+j*.513),1.279,.012,1.218-j*.17,j?grey:gold,j?teal:blue)
    }
  }
  cup(c,0,1.279,.041,1.643,gold,red)
  for(let j=0;j<7;j++){
    const x=(j-3)*.328,t=[grey,gold,bronze][j%3],h=.758+(j%2)*.08
    const ribbon=[orange,blue,red,teal][j%4]
    for(const a of [-1,1])bar(ribbon,[x+a*.092,1.193,-.09],[x,h+.074,-.067],.035,.018)
    cyl(t,x,h,-.064,.094,.03,PI/2,0,shine)
    hoop(t,x,h,-.041,.089,0,0,true)
    for(let k=0;k<5;k++){
      const a=k*PI/2.5
      rod('#ffe5ad',[x,h,-.042],[x+.047*sin(a),h+.047*cos(a),-.042],.01)
    }
  }
  for(let j=-1;j<=1;j++){
    const x=j*.874
    pad('#233444',x,.571,.162,.393,.061,.154)
    box('#c79d4c',x,.593,.199,.357,.046,.082,0,0,.156)
  }
}
