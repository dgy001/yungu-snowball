// Original knit shapes shared by the rack and display stands. A flared
// shoulder, shallow pleats and a separate ribbed neck catch the track light.
import * as T from 'three'
const ivory='#efeede',gold='#e4ad3d',navy='#192d43',slate='#46536a'
export const cotton=[navy,'#dee6e3','#385875','#8b3748','#bad0c3','#d89448','#647d82','#ebcebd',slate,'#ece4d6']
const loop=new T.TorusGeometry(.028,.004,5,12,Math.PI*1.6)
const hemisphere=new T.SphereGeometry(.5,14,10)
const ring=new T.CylinderGeometry(.48,.51,1,16)
const cone=new T.CylinderGeometry(.39,.51,1,12)
// A shaped trouser leg, with a crease down both sides and a loose cuff.
const leg=new T.LatheGeometry([[.091,0],[.081,.018],[.073,.12],[.072,.311],[.075,.356],[.084,.444],[.09,.63],[.095,.765]].map(([x,y])=>new T.Vector2(x,y)),12)
const tunic=new T.LatheGeometry([[.36,0],[.496,.018],[.483,.085],[.472,.43],[.486,.78],[.51,.874],[.472,.937],[.181,1],[.1,1]].map(([x,y])=>new T.Vector2(x,y)),18)
const pos=tunic.attributes.position
for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),y=pos.getY(i)
  const fluting=(1-y)*Math.cos(Math.atan2(x,z)*8+.413*y)
  pos.setXYZ(i,x*(.966+.041*fluting),y+.013*(1-y)*fluting,z*(.34+.145*y+.088*fluting))
}
tunic.computeVertexNormals()

// Garment faces along local +X. Shallow sleeves stand out from the sides.
export function sweater(kit,index,x,y,z,s,model=false){
  const {box,part,rounded,detail}=kit
  const color=cotton[index%10],trim=index%3===0?ivory:index%3===1?navy:gold
  const height=(model?.616:.593)*s
  const limb=(shape,c,a,h,b,w,d,l,turn=0,f=2)=>part(shape,c,x+a*s,y+h*s,z+b*s,w*s,d*s,l*s,f,turn)
  if(!model){
    part(loop,'#666159',x,y+.136*s,z,.89*s,.93*s,s,5,0,Math.PI/2,.476)
    limb(ring,'#726254',0,.089,0,.012,.064,.012,0,5)
    for(const sign of [-1,1])limb(rounded,'#cc9257',0,.022,sign*.089,.028,.217,.026,-sign*1.20,1)
  }
  part(tunic,color,x,y-height,z,.423*s,height,.422*s,2,0,Math.PI/2)
  for(const sign of [-1,1]){
    const angle=(model?.193:.122)*sign
    limb(cone,color,0,-.277,sign*(model?.233:.216),.113,.452,.136,angle)
    limb(ring,trim,0,-.49,sign*(model?.277:.241),.093,.045,.109,angle)
    limb(ring,color,0,-.121,sign*(model?.185:.186),.128,.161,.125,angle)
  }
  limb(ring,trim,0,-.014,0,.164,.038,.179)
  limb(ring,color,0,.004,0,.147,.027,.157)
  detail(true)
  limb(ring,trim,0,-.04,0,.154,.009,.256)
  limb(ring,trim,0,model?-.612:-.586,0,.129,.015,.417)
  if(index%3===0)limb(rounded,'#a6a6a2',.083,-.276,0,.006,.481,.011,0,5)
  limb(hemisphere,trim,.088,-.139,-.084,.017,.041,.041)
  limb(rounded,navy,.097,-.138,-.084,.006,.006,.024)
  detail(false)
}
export function shopDisplay(k,v,kit){
  const {part,box,rounded,tube,detail}=kit
  const junior=k==='shopJunior',s=junior?.719:1
  const pants=v?'#96a1aa':(junior?'#857562':'#a68c6e')
  const form=(shape,c,x,y,z,w,h,d,f=0,a=0)=>part(shape,c,x*s,y*s,z*s,w*s,h*s,d*s,f,a)
  box('#d7cebd',0,.027,0,.454*s,.047,.408*s,5)
  for(const r of [-1,1]){
    form(leg,pants,0,.152,r*.107,1,1,.94,2,-r*.034)
    form(cone,'#e9e6dc',0,.114,r*.133,.087,.158,.089)
    form(rounded,ivory,.035,.086,r*.134,.235,.084,.104)
    form(rounded,'#b1aca1',.038,.052,r*.134,.235,.022,.107)
    form(hemisphere,'#dcd8cf',.005,.803,.287*r,.063,.161,.069,0,.086*r)
  }
  form(hemisphere,pants,0,.822,0,.226,.2,.363,2)
  tube('#ece6dd',0,1.391*s,0,.129*s,.175*s)
  form(hemisphere,'#d7d4ca',.004,1.544,0,.208,.263,.187)
  form(hemisphere,'#d7d4ca',.048,1.509,0,.151,.192,.149)
  sweater(kit,junior?v?2:3:v?0:8,0,1.367*s,0,s,true)
  if(!junior){
    for(let k=0;k<2;k++)form(rounded,k?ivory:'#a0afba',.092,1.163+.021*k,0,.012,.014,.372,2)
  }else{
    form(cone,v?navy:gold,0,1.633,0,.271,.134,.27,2)
    form(ring,v?navy:gold,.025,1.574,0,.342,.026,.312,2)
  }
}
export function rack(k,v,kit){
  const {box,part,rounded,detail}=kit
  const small=k==='shopSmall',width=small?1.05:1.49,h=small?1.194:1.54
  const count=small?5:9
  box('#cac0ac',0,.039,0,width-.052,.079,small?.459:.611,1)
  box('#fff8e5',0,.099,0,width,.051,small?.486:.655)
  box('#f6f3e5',0,h,0,width-.02,.034,.034,5)
  for(const r of [-1,1])box('#ebe7dc',r*(width/2-.031),h*.5,0,.041,h,.041,5)
  for(let i=0;i<count;i++){
    const x=(i-(count-1)*.5)*(small?.151:.136)+.021*Math.sin(i*3)
    const s=(small?.68:.894)+.025*Math.sin(i*5)
    sweater(kit,[3,0,1,2,4,8,0,9,3][i],x,h-.146*s,.008*Math.sin(i*6),s)
  }
}
export function cases(v,kit){
  const {box,part,tube,rounded,detail}=kit
  const cream='#e8e2d3'
  box('#d2c0a0',0,1.118,-.261,.985,2.098,.027)
  for(const s of [-1,1])box(cream,s*.48,1.098,0,.032,2.155,.536)
  for(const y of [.399,1.642,2.156])box(cream,0,y,0,.979,.037,.537)
  box('#8c8374',0,.043,0,.944,.085,.433)
  box('#ddd5bf',0,.232,-.025,.919,.325,.476)
  for(let i=0;i<2;i++){
    box('#f4efe3',0,.152+i*.16,.233,.921,.154,.045)
    box('#97785a',0,.175+i*.16,.265,.087,.016,.021,5)
  }
  box('#736753',0,1.517,-.018,.943,.021,.024,5)
  for(let i=0;i<5;i++){
    const x=(i-2)*.151+.013*Math.sin(3*i+v)
    const s=.94-.072*((7*v+3*i)%4)
    sweater(kit,(v*3+i)%10,x,1.517-.153*s,-.012,s)
  }
  for(const s of [-1,1]){
    const x=s*.217,c=['#2074ad','#e5ad35','#b46543',navy,'#238786'][(v+2+s)%5]
    part(rounded,c,x,1.874,0,.316,.392,.209,2)
    part(rounded,c,x,1.802,.117,.261,.17,.084,2)
    detail(true)
    box('#c4bca8',x,1.865,.158,.224,.011,.009,5)
    box(cream,x,1.972,.108,.069,.031,.009)
    part(rounded,'#55555c',x,2.083,0,.111,.024,.025,2)
    detail(false)
  }
  for(let i=0;i<(v%2?4:2);i++){
    const x=v===2?-.204:.189
    part(rounded,cotton[(i+2+v)%10],x,.441+i*.049,.04,.339,.053,.277,2)
  }
}
