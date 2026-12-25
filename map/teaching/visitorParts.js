import * as T from 'three'
import {islands,chairs,appliances,fascia,menu,trim} from './visitorPlan.js'
export function visitorLounge(kit){
  const {origin,part,unit,round,tube,shade,plant,books,cup,satin,lit}=kit
  // Indirect light to match the warm room at the window. Instanced
  // upholstery receives the same moving sunlight as the original sill.
  const cloth=new T.MeshStandardMaterial({roughness:.943,emissive:0x554c3b})
  const larch='#d3aa72',fog='#e3deca',coal='#33393b',glaze='#ebede7'
  const metal=(kind,color,x,h,z,w,y,d,rx=0)=>part(kind,color,x,h,z,w,y,d,0,rx,0,satin)
  const glow=(x,h,z,w,y,d,col='#fff4d6')=>part(unit,col,x,h,z,w,y,d,0,0,0,lit)
  for (const [x,z,a] of islands){
    origin(x,0,z,a)
    part(tube,'#746d60',0,.016,0,.204,.026,.204)
    metal(tube,'#58554d',0,.276,0,.048,.532,.048)
    part(tube,'#ae8254',0,.532,0,.321,.053,.321)
    part(tube,'#e8c58d',0,.56,0,.321,.018,.321)
    cup(-.114,.571,.134,x>22.7?'#447486':'#b44b3c')
    books(.074,-.046,.569,1)
  }
  for(const [x,z,a,i]of chairs){
    origin(x,0,z,a)
    const textile=i?fog:'#a1a59c'
    for(const side of [-1,1])for(const front of [-1,1]){
      part(tube,'#9f7e5c',.218*side,.192,.192*front,.024,.391,.024,0,-.165*front,.148*side)
      part(tube,coal,.247*side,.013,.223*front,.022,.022,.022)
    }
    part(round,'#908578',0,.359,0,.556,.101,.501)
    part(round,textile,0,.422,.016,.584,.127,.498,0,0,0,cloth)
    part(round,textile,0,.604,-.231,.589,.463,.106,0,-.157,0,cloth)
    for(const sign of [-1,1])part(round,textile,sign*.273,.517,-.053,.069,.183,.386,0,.131,0,cloth)
  }
  // A till and a receipt roll at the upstream end.
  const [x,z,a]=appliances[0]
  origin(x,1.035,z,a)
  metal(round,coal,0,.037,0,.53,.066,.33)
  metal(round,coal,-.108,.139,.037,.072,.202,.077)
  metal(round,'#22282d',-.101,.286,.018,.325,.21,.039,-.23)
  metal(round,'#4f686f',-.101,.286,-.002,.298,.182,.006,-.23)
  part(round,glaze,.146,.146,-.035,.136,.166,.211)
  part(unit,coal,.141,.232,-.028,.111,.011,.011)
  part(unit,glaze,.141,.262,-.031,.093,.055,.003,0,-.16)
  // Portafilters, pressure gauge, steel drip tray and steam wand.
  const [u,v,b]=appliances[1]
  origin(u,1.035,v,b)
  metal(round,'#323634',0,.03,0,.667,.062,.417)
  metal(round,coal,0,.196,.137,.654,.291,.135)
  metal(round,'#c9c6b4',0,.344,.011,.673,.173,.393)
  metal(round,'#3c4343',0,.34,-.189,.613,.113,.015)
  metal(tube,glaze,0,.347,-.204,.036,.015,.036,Math.PI/2)
  for(let k=-7;k<=7;k++)metal(unit,'#a7a698',k*.033,.067,-.062,.02,.012,.257)
  for(const k of [-1,1]){
    const p=k*.154
    metal(tube,'#a9a899',p,.233,-.071,.066,.071,.066)
    metal(tube,coal,p,.222,-.165,.017,.169,.017,Math.PI/2)
    metal(tube,'#8a867f',p,.186,-.086,.012,.042,.012)
    cup(p,.073,-.087,glaze)
    for(let j=-2;j<=2;j++)glow(p+.034*j,.353,-.2,.017,.016,.006,j?'#e6f6fa':'#ffa755')
    metal(unit,'#c4c8c4',k*.282,.166,-.053,.014,.194,.014)
    for(let j=0;j<2;j++)cup(.095*k+j*.141*k,.434,.082,glaze)
  }
  const [r,s,q]=appliances[2]
  origin(r,1.035,s,q)
  metal(round,'#283134',0,.045,0,.204,.087,.276)
  metal(round,'#4b5253',0,.239,.049,.179,.357,.154)
  metal(round,'#3b3b34',0,.32,-.059,.171,.085,.149)
  part(shade,'#5c4737',0,.478,0,.102,.138,.102,0,Math.PI)
  part(tube,'#30373a',0,.556,0,.101,.019,.101)
  // Keep a service opening below the real pendant lamps. Edge lighting
  // follows the underside of the curved soffit, facing the counter.
  origin(0,0,0)
  for(let i=1;i<trim.length;i++){
    const [x,z]=trim[i-1],[u,v]=trim[i]
    origin(x,2.965,z,Math.atan2(v-z,u-x))
    const len=Math.hypot(v-z,u-x)
    for(let k=0;k<5;k++)part(unit,larch,len*(k+.5)/5,0,-.016,.038,.404,.047)
    glow(len*.5,.223,-.02,len+.006,.036,.056)
  }
  origin(...fascia)
  part(unit,'#bd9763',.035,0,0,.07,.655,3.934)
  origin(...menu)
  part(round,'#b98355',0,0,0,1.174,.728,.062)
  // Concealed strip on the display cove.
  origin(24.508,2.834,-107.97)
  part(unit,'#bc8c57',.089,.044,0,.188,.094,11.434)
  glow(.029,-.008,0,.052,.016,11.36)
  origin(16.625,1.102,-111.429,.715)
  // Pastries sit on trays inside the recovered glass display.
  for(let k=-2;k<=2;k++){
    const x=k*.22
    part(round,'#c7b49b',x,.006,0,.194,.009,.174)
    for(const i of [-1,1]){
      part(tube,k===0?'#e8c392':'#9a5527',x+.042*i,.042,.026*i,.041,.059,.041)
      part(tube,k%2?'#f5e0aa':'#f1ded2',x+.042*i,.074,.026*i,.038,.012,.038)
      part(tube,'#963c26',x+.042*i,.086,.026*i,.015,.012,.015)
    }
  }
  origin(14.412,.956,-110.329,.665)
  for(let i=0;i<3;i++)cup(.105*i,0,0,'#d7e3e0')
  origin(15.832,.956,-109.241,.815)
  plant(.20,-.078,0,.68)
}
