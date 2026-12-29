import * as T from 'three'
const face=new T.PlaneGeometry()
const rim='#283137',metal='#626a6c',warm='#f1ede0'
const colour=['#54867c','#d5a95d','#b5643d','#697495','#ccd0c9','#47636e','#e8d2b0']
const caster=new T.CylinderGeometry(.032,.032,.042,9).rotateX(Math.PI/2)
const mesh=new T.BoxGeometry(1,1,1,1,6,8)
const p=mesh.attributes.position
for(let i=0;i<p.count;i++){
  const a=p.getY(i),b=p.getZ(i)
  p.setX(i,p.getX(i)+2.1*a+2*a*a-8*b*b)
  p.setZ(i,b*(1-.235*Math.pow(2*a,6)))
}
mesh.computeVertexNormals()
function workSeat({box,part,tube,rounded,detail},s){
  const x=s*.805,z=-s*.146
  const b=x+s*.163,angle=s===1?0:Math.PI
  part(rounded,'#323739',x,.445,z,.407,.076,.439,2,0,angle)
  tube(rim,x,.279,z,.058,.297,5)
  tube('#9caaae',x,.16,z,.037,.174,5)
  for(let i=0;i<5;i++){
    const a=i*1.2566
    box(rim,x+.133*Math.cos(a),.089,z-.133*Math.sin(a),.276,.036,.043,5,0,a)
    part(caster,'#212324',x+.241*Math.cos(a),.04,z-.241*Math.sin(a),1,1,1,0,0,a)
  }
  for(const k of [-1,1]){
    const u=z+.193*k
    box(rim,x+.048*s,.516,u,.038,.223,.032,5)
    part(rounded,'#373c3e',x+.008*s,.633,u,.225,.038,.045,9)
    box(rim,b,.614,z+.143*k,.03,.289,.03,5,0,0,-s*.17)
  }
  part(mesh,'#43494a',b,.788,z,.026,.486,.447,46,0,angle)
  detail(true)
  box(rim,b+.016*s,.659,z,.029,.065,.355,9,0,angle)
  for(const k of [-1,1])box('#798084',b+s*.032,.66,z+k*.134,.011,.027,.019,5)
  detail(false)
}
// Paired, open shelves on top of the shared white writing surface, with
// a narrow rolled green cover and file returns as in the staff interview.
export function staffDesk(v,kit,drawers,plant,notebooks){
  const {box,part,tube,rounded,detail}=kit
  const shared=v>=3
  if(shared)v-=3
  box('#dbb88a',0,.72,0,1.331,.046,1.71,1)
  box('#f7f4eb',0,.744,0,1.331,.012,1.709,7)
  box('#e4e1d8',0,1.227,0,.294,.031,1.71,7)
  box('#e4e2da',0,.988,0,.018,.479,1.706,7)
  for(const k of [-1,1])for(const z of [.844,.481])
    box(warm,0,.988,k*z,.28,.474,.022,7)
  for(const s of [-1,1]){
    box('#c8cecc',s*.281,.675,0,.052,.057,1.607,5)
    box('#c7cdcd',s*.55,.35,-s*.762,.059,.696,.066,5)
    box('#afb3b2',s*.51,.662,-s*.763,.211,.088,.062,5)
    box('#ccccbf',s*.351,.364,s*.617,.463,.668,.391,7)
    box('#807d73',s*.351,.043,s*.617,.409,.073,.347)
    drawers(s*.592,s*.617,s,.081,3,.203,.385)
    const z=-s*.149
    box('#616568',s*.191,.76,z,.194,.019,.222,5)
    box('#67696a',s*.157,.896,z,.031,.262,.061,5)
    part(rounded,rim,s*.239,1.034,z,.033,.34,.571,5)
    part(face,warm,s*.258,1.034,z,.544,.305,1,304+(v+(s>0?1:0))%4,0,s*Math.PI/2)
    box('#384348',s*.45,.76,z,.147,.017,.4)
    part(rounded,'#acb0b1',s*.511,.772,z+s*.293,.092,.052,.067,7)
    workSeat(kit,s)
    for(let j=0;j<5;j++){
      const h=.258+((3*j+v)%7)*.019,u=s*(.543+j*.056)
      box(colour[(j+v+(s>0?2:0))%7],s*.089,.756+h*.5,u,.151,h,.052)
      box(warm,s*.166,.821,u,.006,.054,.038,7)
    }
    notebooks(s*.319,.752,s*.631,v%2+1)
    detail(true)
    for(let k=0;k<4;k++)box('#868b87',s*(.399+.031*k),.772,z,.022,.008,.382)
    tube(s>0?'#5a908c':'#dad0bc',s*.532,.837,s*.589,.078,.174,5)
    tube(rim,s*.532,.928,s*.589,.083,.022)
    for(let j=0;j<2;j++){
      const t=s*(.227+.183*j)
      box(j===0?'#ffd586':'#b6dbce',.012*s,1.149,t,.009,.103,.138,0,(1-j)*.07)
    }
    detail(false)
  }
  // Shared work benches hold studies and stationery. Two monitors can
  // still be used from either side without changing the narrow entry lane.
  if(shared){
    box('#69998c',0,1.253,.044,.244,.022,.936,2)
    for(let j=0;j<6;j++){
      const x=.056*(2*(j%2)-1),z=(Math.floor(j/2)-1)*.163
      const h=.07+.054*((j+2*v)%3)
      box(j%3?'#f5eacf':'#d6b283',x,1.264+h/2,z,.09,h,.132,7)
      box('#94b7ba',x,1.267+h,z,.078,.009,.116,7)
    }
    for(const s of [-1,1]){
      tube(s>0?'#4f7979':'#ba744d',0,1.312,s*.686,.122,.137,7)
      for(let i=-2;i<=2;i++)
        box(colour[i+3],.015*i,1.403+.011*i,s*.686,.013,.18,.012,1,0,0,-.088*i)
    }
  }else if(v===2)plant(0,1.242,.557,.631)
  else if(v===1)notebooks(0,1.243,.451,3)
  else{
    box('#5a9a64',.004,1.258,.287,.226,.032,.929,2)
    box('#b4ca9d',.004,1.278,.712,.239,.047,.074)
  }
}
