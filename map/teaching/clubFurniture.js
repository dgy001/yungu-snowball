import * as T from 'three'
const charcoal='#343437',cream='#fff4dd',orange='#f2a31a',wool='#a6978e'
const ink=['#ce5436','#186b6b','#efe4c8','#ed993a','#324361','#70898c','#613b32']
const seat=new T.CylinderGeometry(.48,.50,1,26)
const pillow=new T.SphereGeometry(.5,18,10)
const sling=new T.TorusGeometry(.473,.044,5,32)
const soft=new T.MeshStandardMaterial({roughness:.91,metalness:0})
// A deformed continuous fabric shell with a depression and a raised seam.
// All poufs share the same cloth, mesh and vertex colours.
function bean(){
 const shape=new T.SphereGeometry(.5,36,22),p=shape.attributes.position
 const c=[]
 for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=Math.hypot(x,z)
   const a=Math.atan2(z,x)
   const slope=Math.max(0,y+.089)
   const radius=1+.033*Math.sin(7*a+r*4)+.026*Math.cos(a*3+9*y)+.015*Math.sin(16*a-7*r)
   const tuck=slope*(.043*Math.sin(a*8+y)+.057*Math.sin(a*11+r*7))*(r*2)
   const h=.395+Math.max(-.385,y*1.14)+tuck-.507*Math.exp(-13*r*r)*slope*2-.338*x*slope
   p.setXYZ(i,x*radius,h,z*radius*.969)
   const ao=.61+.39*Math.min(1,h*2.4)-.21*Math.exp(-21*r*r)*slope*2
   c.push(ao,ao,ao)
 }
 shape.setAttribute('color',new T.Float32BufferAttribute(c,3))
 shape.computeVertexNormals()
 return shape
}
const beanForm=bean()
soft.vertexColors=true
function rack(parts){
 const {unit,part,books}=parts
 const frame='#393636',paper='#ece4d4'
 const levels=[[-.175,.057],[.154,.411],[-.131,.783],[.129,1.128],[-.132,1.531],[.162,1.876]]
 for(const [i,[u,y]]of levels.entries()){
   part(unit,frame,u,y,0,.03,.025,.802)
   if(!i)continue
   const [v,b]=levels[i-1],a=Math.atan2(v-u,y-b)
   for(const s of [-1,1])part(unit,frame,(u+v)*.5,(y+b)*.5,s*.39,.026,Math.hypot(u-v,b-y),.022,0,0,a)
   if(i===5)continue
   part(unit,frame,0,y,0,.383,.023,.794,0,0,.041*(i%2?1:-1))
   for(let j=0;j<3;j++){
     const z=(j-1)*.233
     const w=.17+j*.01,h=.231+.025*Math.cos(i*j)
     part(unit,ink[(i*5+j)%7],.047,y+.021+h*.5,z,.046,h,w,0,0,.239)
     part(unit,paper,.074,y+.011+h*.5,z,.009,h-.014,w-.009,0,0,.239)
     part(unit,ink[(i*5+j)%7],.079,y+.017+h*.5,z,.009,.088,w-.018,0,0,.239)
     part(unit,paper,.093,y+.051+h*.23,z,.013,.013,.115,0,0,.239)
   }
   part(unit,frame,.156,y+.081,0,.015,.013,.787)
 }
 part(unit,frame,0,.035,0,.445,.054,.851)
 books(.04,.188,.071,4)
 part(unit,'#eedfce',.18,1.545,0,.013,.184,.203)
}
function flowers({part,tube,unit,dot,satin}){
 part(tube,'#a19a8a',0,.944,0,.088,.374,.088,0,0,0,satin)
 part(tube,'#635d54',0,1.142,0,.065,.067,.065)
 for(let i=0;i<12;i++){
   const a=i*2.4, len=.55+.45*(.5+.5*Math.cos(i*4)),b=.13+.37*(i%4)/3
   const dx=Math.cos(a)*Math.sin(b)*len,dy=Math.cos(b)*len,dz=-Math.sin(a)*Math.sin(b)*len
   part(tube,'#855334',dx*.5,1.123+dy*.5,dz*.5,.005,len,.005,a,0,-b)
   for(let j=0;j<4;j++){
     const t=1-j*.126
     const x=dx*t,z=dz*t
     part(dot,j%2?'#efb22a':'#dd7723',x,1.123+dy*t,z,.026,.034,.021,a,.321,j*.59)
     if(i%3===1&&j===1)part(unit,'#ae4624',x,1.048+dy*t,z,.008,.12,.066,a,0,.072)
   }
 }
}
export function clubFurniture(parts,k,n){
 const {unit,round,tube,part,lit,cup,books,satin}=parts
 const box=(c,...args)=>part(unit,c,...args)
 const knit=(c,...args)=>part(round,c,...args)
 if(k==='rack')return rack(parts)
 if(k==='blossom')return flowers(parts)
 if(k==='chair'){
   const c=n?cream:charcoal
   // Flat bent panels with a split down the backs, just as in the foyer.
   for(const s of [-1,1]){
     box(c,.009,.431,s*.108,.446,.043,.208)
     box(c,-.222,.645,s*.108,.043,.465,.208,0,0,.111)
     box(c,.167,.213,s*.162,.117,.437,.102,0,0,.14)
     box(c,-.156,.213,s*.162,.118,.437,.102,0,0,-.123)
   }
 }
 if(k==='bench'){
   box('#785c49',0,.075,0,.711,.115,n-.078)
   knit('#b69f88',0,.209,0,.809,.247,n)
   for(const t of [-1,1]){
     knit('#c9b6a6',.052,.386,t*n*.25,.696,.148,n*.499)
     knit(wool,-.305,.577,t*n*.25,.153,.526,n*.499,0,0,.148)
     knit('#ad9d90',.066,.427,t*n*.25,.683,.016,n*.495)
   }
 }
 if(k==='cube'){
   knit(n?cream:'#c8ac92',0,.236,0,.628,.439,.66)
   knit(n?'#e4d1b9':'#ad8c6e',0,.347,0,.633,.017,.663)
 }
 if(k==='pad'||k==='stack'){
   const count=k==='pad'?1:10
   for(let i=0;i<count;i++){
     const h=.052+.082*i
     const x=.019*Math.sin(i*2.81)
     const c=i%2?'#f2c06e':'#ffdf88'
     part(seat,c,x,h,0,.468,.061,.468)
     part(pillow,c,x,h+.013,0,.461,.1,.461)
     part(sling,'#d5a859',x,h+.014,0,.483,.483,.178,0,Math.PI*.5)
   }
 }
 if(k==='bean'){
   const a=n*2.46
   const c=['#eee7db','#ded8cc','#ebe4da','#b9afa5'][n]
   part(beanForm,c,0,.008,0,.946,.543,.961,a,0,0,soft)
   part(sling,n===3?'#aea299':'#d4c8b7',0,.177,0,.937,.904,.059,a,Math.PI*.5-.071)
 }
 if(k==='sunseat'){
   part(seat,orange,0,.421,0,.58,.106,.585)
   knit('#ef9714',-.221,.621,0,.144,.418,.539,0,0,.136)
   for(const t of [-1,1]){
     knit(orange,0,.531,t*.251,.455,.194,.099)
     for(const s of [-1,1])part(tube,'#a47752',s*.196,.201,t*.18,.019,.412,.019,0,.142*t,-.193*s,satin)
   }
 }
 if(['display','table','sideDesk'].includes(k)){
   const span=k==='display'?1.688:k==='table'?1.449:1.316
   box(cream,0,.729,0,.669,.062,span)
   for(const s of [-1,1])for(const t of [-1,1])box(k==='table'?charcoal:'#b9804c',s*.261,.361,t*(span/2-.063),.051,.714,.051)
   if(k==='display'){
     const c='#89b2cd'
     box(c,0,.766,0,.701,.019,span+.026)
     for(const t of [-1,1]){
       if(t<0)box(c,t*.344,.546,0,.02,.433,span+.013)
       box(c,0,.532,t*(span*.5+.009),.685,.463,.023)
     }
     for(let i=0;i<57;i++){
       const col=['#89b1c9','#80abc7','#7a9fb9','#9cbed3','#87a3b6'][i%5]
       const h=.422+.014*Math.sin(i*3.472)
       box(col,.348+.002*Math.cos(i*.82),.762-h*.5,(i-28)*span/57,.018,h,span/56.56,0,0,.019)
     }
     books(.144,.52,.775,5)
     for(let i=0;i<3;i++)cup(.21-i*.153,.775,.137+.034*Math.sin(i),ink[3+i])
     part(tube,'#ede6d8',.101,.799,-.22,.12,.036,.12)
     for(let i=0;i<5;i++)part(tube,'#c5853e',.101+.052*Math.sin(i*1.36),.831,-.22+.057*Math.cos(i*1.36),.035,.027,.035)
   }else{
     books(0,.317,.761,6)
     cup(-.099,.761,-.267,ink[1])
     box('#f5eddf',.063,.766,-.051,.238,.011,.19,.216)
   }
 }
 if(k==='water'){
   knit('#d6d8d5',0,.457,0,.345,.908,.343)
   box('#9fa3a0',.169,.596,0,.011,.348,.271)
   box('#444b52',.182,.639,0,.014,.134,.229)
   for(const s of [-1,1])box(s>0?'#316595':'#cc5a41',.207,.682,s*.056,.05,.046,.051)
   part(tube,'#5782a1',0,1.076,0,.137,.347,.137,0,0,0,satin)
   part(tube,'#a0c4d7',0,1.112,0,.14,.079,.14)
 }
 if(k==='sash'){
   box('#352d24',0,3.321,0,.028,.026,3.59)
   for(const s of [-1,1])box('#403b37',0,3.693,s*1.616,.009,.75,.009)
 }
 if(k==='wall'){
   box('#c0b4a5',.023,1.557,0,.05,1.568,n)
   box('#e8e6dd',.054,1.564,0,.015,1.513,n-.054,0,0,0,lit)
   box('#ada599',.07,.795,0,.126,.038,n-.038)
   for(let i=0;i<4;i++)box(['#304966','#c04d2c','#37413c','#1e6656'][i],.102,.829,.824+i*.177,.021,.021,.149)
   box('#e8e0d3',.112,.841,-1.659,.057,.044,.129)
   box('#2c3236',.111,.86,-1.659,.058,.023,.132)
   box('#e4dcc8',.494,3.131,0,.368,.152,.405)
   for(const v of [-.13,.13])box('#92897d',.494,3.57,v,.018,.885,.016)
   part(tube,'#333536',.31,3.123,0,.058,.074,.058,0,0,Math.PI*.5)
   part(tube,'#a1b1cd',.269,3.123,0,.04,.015,.04,0,0,Math.PI*.5,lit)
 }
 if(k==='mural')box('#ede6d8',.026,1.61,0,.047,1.389,n)
 if(k==='clubBoard')box('#756d63',.037,1.599,0,.076,1.168,n)
}
