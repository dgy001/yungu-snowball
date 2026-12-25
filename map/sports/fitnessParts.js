import * as T from 'three'
const axle=new T.CylinderGeometry(.5,.5,1,16)
const ball=new T.SphereGeometry(.5,20,14)
const rim=new T.TorusGeometry(.5,.018,5,24)
const black='#252729',rubber='#292b2c',dark='#3d4142',chrome='#a1a6a5',orange='#df7238'
const rot=Math.PI/2
export const fitnessTypes=new Set(['cable','press','weights','exerciseRack','gymCoffering','railMesh'])
export function fitnessParts(k,v,kit){
 const {box,part,rounded,detail,tube}=kit
 const bar=(...a)=>part(rounded,...a)
 const spool=(c,x,y,z,w,d,alongX=false,finish=5)=>
   part(axle,c,x,y,z,w,d,w,finish,alongX?0:rot,0,alongX?rot:0)
 if(k==='cable'){
   // The two weight stacks have their own guides, pulleys and sliding
   // carriage. The central opening stays empty below the chin bar.
   box(black,-.12,2.136,0,.763,.171,2.216,5)
   box(dark,-.443,.114,0,.106,.107,2.17,5)
   box('#121416',.271,2.14,0,.024,.102,1.07)
   box(orange,.283,2.143,0,.009,.031,.34)
   for(const s of [-1,1]){
     const z=s*.992,t=s*.819
     bar(black,.067,.091,z,1.312,.114,.144,5)
     bar(black,.07,2.104,z,1.14,.214,.177,5)
     bar(black,-.495,1.138,z,.135,2.193,.119,5)
     bar(dark,-.367,1.078,t,.099,1.987,.476,5)
     bar(black,-.21,.119,t,.489,.178,.547,5)
     bar(black,-.232,2.014,t,.521,.241,.542,5)
     bar(black,.344,1.075,z,.097,2.028,.137,5)
     box(chrome,.401,1.088,z,.018,1.803,.057,5)
     for(const sign of [-1,1])tube(chrome,-.196,1.12,t+sign*.126,.026,1.842,5)
     bar(rubber,-.161,.636,t,.265,.823,.411,5)
     bar('#181b1d',-.159,1.108,t,.264,.091,.42,5)
     bar(chrome,.221,1.159,z,.046,1.844,.042,5)
     box('#161818',.346,1.163,z,.166,.239,.184,5)
     spool(black,.462,1.17,z,.21,.101)
     spool(chrome,.462,1.17,z,.061,.132)
     box(orange,.428,1.095,z+.098*s,.042,.031,.036)
     spool(rubber,.526,2.025,z,.174,.081)
     tube('#606060',.567,1.594,z,.012,.82,5)
     box('#535353',.054,2.042,t,.847,.014,.014,5)
     bar(chrome,.348,2.056,.33*s,.424,.051,.05,5)
     spool(black,.558,2.051,.363*s,.05,.33)
     box(dark,.594,1.183,z,.182,.028,.037,5,0,0,.14*s)
     spool(rubber,.687,1.193,z,.038,.195)
     for(const a of [-.396,.632])box('#141516',a,.037,z,.165,.072,.167)
     detail(true)
     for(let n=0;n<14;n++){
       const y=.25+.0576*n
       box('#4c5152',-.023,y,t,.013,.008,.38,5)
       box('#eadfbc',-.014,y+.022,t-.127,.009,.013,.031)
       box('#121212',.41,.37+.101*n,z,.01,.022,.027)
     }
     box('#f3cc39',.015,.56,t,.07,.024,.021)
     for(let i=-2;i<=2;i++)box('#55565d',.033,1.947+i*.019,t,.014,.007,.123)
     for(const a of [1.14,1.207,2.04])spool('#797c7c',.323,a,z,.027,.208)
     detail(false)
   }
 }else if(k==='press'){
   box(dark,0,.174,0,1.387,.105,.099,5)
   box(black,0,.383,0,1.563,.063,.159,5)
   for(const s of [-1,1]){
     box(dark,s*.557,.241,0,.078,.328,.082,5,0,0,.184*s)
     box(black,s*.57,.05,0,.094,.094,.552,5)
     for(const t of [-1,1])bar('#1c1e1f',s*.57,.044,t*.274,.134,.088,.092,2)
   }
   const s=v?-1:1
   bar(black,-s*.216,.46,0,1.104,.109,.346,9)
   bar(black,s*.558,.46,0,.397,.109,.352,9)
   for(const a of [-1,1])box('#646766',-s*.212,.454,a*.174,1.04,.005,.005,2)
   bar(orange,.26,.27,0,.043,.173,.149,5,0,0,.87)
 }else if(k==='weights'){
   for(const s of [-1,1]){
     box(black,s*.859,.063,0,.079,.11,.648,5)
     box(dark,s*.859,.504,-.007,.073,.888,.076,5,.394)
   }
   for(const [y,z] of [[.347,-.114],[.81,.119]]){
     for(const q of [-1,1])box(black,0,y-.101,z+q*.138,1.905,.119,.09,5)
     for(let j=0;j<7;j++){
       const x=(j-3)*.25,r=.174+j*.008
       spool(chrome,x,y,z,.048,.34)
       for(const s of [-1,1]){
         spool(rubber,x,y,z+s*.129,r,.12,false,9)
         spool('#4f5152',x,y,z+s*.191,.113,.009)
         spool('#b4b3aa',x,y,z+s*.198,.042,.009)
       }
     }
   }
 }else if(k==='exerciseRack'){
   for(const s of [-1,1]){
     for(const z of [-.297,.297])tube('#55595b',.916*s,.639,z,.042,1.233,5)
     for(const y of [.124,.739])box(dark,0,y,.192*s,1.866,.041,.047,5)
     box(black,s*.921,.031,0,.065,.062,.668,5)
     box(dark,s*.921,1.232,0,.047,.048,.623,5)
   }
   const color=['#62839a','#ce6f2f','#252d37','#515966','#c29732','#394964']
   for(let i=0;i<6;i++){
     const x=(i%3-1)*.591,y=i<3?.36:.967
     part(ball,color[(i+v*3)%6],x,y,0,.547,.541,.542,9)
     detail(true)
     for(const t of [-1,1])part(rim,'#555454',x,y,0,.541,.541,.536,2,.682,t*.841)
     detail(false)
   }
 }else if(k==='railMesh'){
   // Low black kick panels against the measured gallery fence. Its original
   // rail and pickets remain visible above, on both sides, and at each post.
   box('#303235',0,.481,0,7.574,.828,.024,2)
   box('#484849',0,.071,0,7.59,.048,.052,5)
   box('#3c3d3e',0,.896,0,7.59,.047,.052,5)
   for(let i=-3;i<=3;i++)box('#555554',.942*i,.482,0,.027,.802,.043,5)
 }else{
   const enamel='#cbbba4'
   box('#b5aba0',0,3.794,0,8.395,.438,.74,5)
   for(let j=-2;j<=2;j++){
     const x=j*1.68
     box(enamel,x,3.983,.126,.133,.195,4.538,5)
     box('#9a9081',x,3.765,0,.037,.473,.766,5)
     for(const s of [-1,1])box('#a79c8a',x+.491*s,3.963,-.863,.039,.038,2.567,5)
   }
   box('#9b9282',0,3.487,0,1.233,.217,1.198,5)
   bar('#fff2d7',0,3.362,0,1.278,.122,1.241)
   bar('#645950',0,3.294,0,1.088,.024,1.074)
   bar('#faf2da',0,3.268,0,.951,.053,.942)
   detail(true)
   for(let i=-12;i<=12;i++)box('#bfb5a4',i*.032,3.233,0,.015,.022,.778)
   for(const s of [-1,1]){
     box('#c2bbab',0,3.813,s*.582,8.392,.072,.052,5)
     for(let j=-4;j<=4;j++)box('#504e48',j*.893,3.801,s*.582,.025,.105,.077,5)
   }
 }
}

