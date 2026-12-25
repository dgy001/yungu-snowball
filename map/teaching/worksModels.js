import * as T from 'three'

const {PI,cos,sin}=Math
const brass='#d99a44', ivory='#ffe6bb', ink='#414441', cherry='#c45b31'
const lathe=(profile)=>new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),24)
const flask=lathe([[0,0],[.5,0],[.5,.06],[.8,.2],[1,.44],[.91,.61],[.35,.81],[.33,.94],[.42,.98],[.41,1],[.29,1],[.22,.86],[.12,.8],[0,.8]])
const bowl=lathe([[0,0],[.49,0],[.52,.12],[.78,.26],[.934,.61],[1,.98],[.93,1],[.85,.63],[.7,.32],[.49,.21],[0,.19]])
const wheel=new T.TorusGeometry(.92,.08,6,48)
const thin=new T.TorusGeometry(.993,.007,4,56)
const ring=new T.TorusGeometry(.944,.056,6,44)
const paper=new T.BufferGeometry()
const corners=[[0,0,.9],[.47,.06,.05],[1,.27,-.14],[.153,0,-.22],[0,-.287,-.03],[0,.12,-.52],[0,.195,-1],[.07,.338,.95],[0,.392,.52],[0,.246,-.34]]
const folds=[]
for(const s of [-1,1])for(const face of [[0,1,8],[8,1,3],[1,2,3],[0,3,4],[4,3,5],[5,3,6],[6,9,5],[8,0,7],[4,0,8]]){
 for(const i of s>0?face:face.slice().reverse()){
   const [x,y,z]=corners[i];folds.push(s*x,y,z)
 }
}
paper.setAttribute('position',new T.Float32BufferAttribute(folds,3));paper.computeVertexNormals()
const origami=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.85})
function crane({part,tube},t,x,y,z,a,color){
  part(paper,color,x,y,z,t,t,t,a,-.08,.18*Math.sin(a*8),origami)
  part(tube,'#ecd2a4',x,(2.352+y)/2,z,.0021,2.352-y,.0021)
}

export function launch({part,unit,tube,dot,lit,satin},x,y,z,r){
  part(tube,brass,x,y*.5+.34,z,.008,y-.68,.008,0,0,0,satin)
  part(dot,'#ffd991',x,y,z,.132,.132,.132,0,0,0,lit)
  for(let i=1;i<8;i++){
    const a=.15+i*2.62,k=r*(.169+i*.111)
    const u=k*cos(a),v=k*.431*sin(a)
    part(thin,i===4?brass:'#c6d1cf',x,y,z,k,k*.431,.679,0,0,.217,satin)
    const X=x+u*.977-v*.215,Y=y+v*.977+u*.215
    const c=['',ivory,'#ce9667','#4485bc','#cc6344','#d39963','#e6ba82','#8aa7a8'][i]
    const t=[0,.023,.042,.049,.03,.096,.074,.055][i]
    part(dot,c,X,Y,z,t,t,t,0,0,0,satin)
    if(i===6)part(ring,ivory,X,Y,z,.143,.052,.09,.136,.28,.57,satin)
    if(i===5)for(const k of [-1,1])part(tube,'#965434',X,Y+k*.031,z,.092,.013,.092)
    if(i===3)part(dot,'#e1d7c9',X+.05,Y+.052,z+.018,.011,.011,.011)
  }
}
export function mechanism({part,tube,unit,satin},x,y,z,r,variant){
 const c=[brass,cherry,'#91c0b9',ivory][variant%4],n=Math.round(r*80)
 part(wheel,c,x,y,z,r,r,.49,0,0,0,satin)
 for(let i=0;i<n;i++){
   const a=i*2*PI/n+variant*.135
   part(unit,c,x+r*cos(a),y+r*sin(a),z,.046,.033,.063,0,0,a,satin)
 }
 for(let i=0;i<4;i++)part(unit,c,x,y,z,.04,1.79*r,.054,0,0,PI*i/4+variant*.21,satin)
 part(tube,ink,x,y,z-.023,r*.234,.144,r*.234,0,PI/2,0,satin)
 part(tube,c,x,y,z+.055,r*.15,.092,r*.15,0,PI/2,0,satin)
 part(tube,ivory,x,y,z+.11,.016,.024,.016,0,PI/2,0,satin)
}
function building({part,unit},x,y,z,w,d,h,n){
 const dh=h/n
 part(unit,'#b19169',x,y+h*.5,z,w-.08,h,d-.044)
 for(let i=0;i<n;i++){
   const cy=y+(i+.5)*dh
   part(unit,'#56717a',x,cy,z,w-.038,dh-.017,d-.014)
   part(unit,'#f8f1d9',x,cy+dh*.5-.008,z,w,.022,d+.008)
   if(i===n-1)part(unit,'#a2aa80',x,cy+dh*.5+.007,z,w-.033,.017,d-.025)
 }
 const count=Math.ceil(w*8)
 for(let j=0;j<=count;j++)part(unit,'#eee2c3',x+(j/count-.5)*(w-.028),y+h*.5,z+d*.5-.009,.015,h,.016)
}
export function model(parts,k,w,d){
 const {part,unit,tube,round,dot,satin}=parts
 const at=(color,x,y,z,sx,sy,sz)=>part(unit,color,x,y,z,sx,sy,sz)
 if(k==='fly'){
   for(let j=0;j<13;j++){
     const t=j/12,a=(t-.5)*(w-.522)
     crane(parts,.117+.034*Math.cos(j*4),a,1.47+.419*Math.sin(t*6.8-1.43)+(j%2?.166:-.053),.239+(j%2?.058:-.045),.26+j*.27,j===7?cherry:j%4?ivory:'#77b6b4')
   }
   for(let j=0;j<16;j++){
     const x=Math.sin(j*7)*1.317,t=.102+.084*(j%3)
     part(dot,j%2?'#618475':'#b4c188',x,.733,.238+.122*Math.sin(j),t*.7,t*.58,t*.359)
   }
 }else if(k==='clock'){
   const wheels=[[-1.744,1.228,.222],[-1.303,1.647,.373],[-.821,1.177,.277],[-.29,1.536,.344],[.177,1.183,.212],[.651,1.606,.407],[1.273,1.319,.256],[1.747,1.633,.289]]
   for(const [i,[x,y,r]]of wheels.entries()){
     part(tube,'#816947',x,y,.135,.019,.163,.019,0,PI/2,0,satin)
     mechanism(parts,x,y,.206,r,i)
   }
   for(const s of [-1,1])for(let i=0;i<5;i++){
     const x=s*(2.044-i*.108)
     part(tube,brass,x,.81,.281,.022,.15+i*.031,.022)
   }
 }else if(k==='kiln'){
   for(let j=0;j<3;j++){
     const a=.755+j*.502
     at('#e5b574',0,a-.025,.222,w-.057,.044,.373)
     for(let i=-1;i<=1;i++){
       const u=(j-i+4)%3,isBowl=u===1
       const h=isBowl?.117:i===0?.36:.304,r=isBowl?.156:.115
       const col=['#8fbbac','#599391','#e8dfc8','#79aca1','#b0c2a7'][(j*3+i+1)%5]
       part(isBowl?bowl:flask,col,i*.424,a,.217,r,h,r,0,0,0,satin)
       part(tube,'#cdac78',i*.424,a+.009,.217,r*.536,.017,r*.536,0,0,0,satin)
       for(const s of [0,1])part(tube,'#d2cfb9',i*.424,a+h-.011-s*.017,.217,r*(isBowl?.998:.393),.006,r*(isBowl?.998:.393))
     }
   }
 }else if(k==='orbits'){
   launch(parts,-.103,1.424,.254,1.273)
 }else if(k==='town'){
   at('#3d92a1',0,.786,.318,w-.16,.093,.494)
   at('#d2c49e',-.51,.865,.347,3.712,.095,.434)
   for(let i=0;i<3;i++){
     const x=-1.911+i*1.11
     building(parts,x,.908,.211,1.041,.154,.556+.13*i,4+i)
     for(const s of [-1,1])building(parts,x+s*.428,.908,.379,.191,.263,.562+.1*i,4+i)
     at('#91a779',x,.926,.391,.671,.034,.271)
     building(parts,x,.908,.502,.679,.093,.255,2)
     if(i<2)at('#eee1bf',x+.55,1.275,.285,.281,.06,.032)
   }
   for(let j=0;j<6;j++){
     const a=(j-2.5)*.214
     building(parts,1.921+Math.sin(a)*.784,.82,.674-Math.cos(a)*.467,.208,.254,.831,7)
   }
   for(let j=0;j<14;j++){
     const x=Math.sin(j*4.88)*.86+.405,z=.494+sin(j)*.083
     part(tube,ink,x,1.012,z,.007,.257,.007)
     part(dot,'#436f57',x,1.125,z,.057,.08,.052)
   }
 }
}
