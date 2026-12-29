import {staffDesk} from './staffDesk.js'
import * as T from 'three'
import {cantilever} from './seating.js'

// Fitted units face local +X. A seat faces its desk along -X.
// The window seat, splayed oak armchairs, table stretcher, and square storage
// grid follow the staff conversation at 03:22 in the school's high-school film.
const oak='#daa56f', edge='#e5bc89', recess='#8c6847', cream='#efece2'
const graphite='#303b40', steel='#a4aeae', plinth='#6a6254'
const ink=['#ae6848','#526787','#74908c','#d9d2af','#424b53','#d79040','#81919f','#b4645c','#dcdccc']
const fabric=['#497776','#517980','#526e74']
const shell=['#b4b6b1','#bab4a5','#b2bcbf']
const printPlane=new T.PlaneGeometry()
const foliage=new T.SphereGeometry(.5,6,4)
const porcelain=new T.CylinderGeometry(.5,.372,1,13)
const wood=1,cloth=2,screen=4,metal=5,laminate=7

export function workParts(type,v,{box,part,tube,rounded,detail}){
  const pad=(...x)=>part(rounded,...x)
  function plant(x,y,z,s){
    part(porcelain,'#92918a',x,y+.088*s,z,.217*s,.176*s,.217*s,7)
    tube('#473f31',x,y+.177*s,z,.193*s,.009*s)
    for(let j=0;j<19;j++){
      const a=j*2.399,r=.1+.033*(j%3),b=.26+.065*(j%4)
      part(foliage,['#416246','#5c7d49','#809455','#3f6443'][j%4],
        x+Math.sin(a)*s*r,y+s*(.237+.027*(j%4)),z+Math.cos(a)*s*r,
        s*.092,b*s*.63,s*.054,0,1.27-.31*(j%4),a,.16)
    }
  }
  function files(x,y,z,n,seed) {
    for(let t=0;t<n;t++){
      const h=.252+.018*((t+2*seed)%5),u=z+t*.047
      const color=ink[(seed+t*5+t%2)%9]
      box(color,x,y+h/2,u,.251,h,.044)
      detail(true)
      box(cream,x+.124,y+.081,u,.006,.064,.035)
      box('#88775c',x+.129,y+.087,u,.004,.009,.021)
      box('#e9e0d0',x-.007,y+h,u,.217,.002,.038)
      detail(false)
    }
  }
  function drawers(x,z,s,y,n,h,width) {
    for(let j=0;j<n;j++){
      const cy=y+(j+.5)*h
      box(cream,x,cy,z,.023,h-.006,width,laminate)
      box('#797873',x+.014*s,cy+h*.321,z,.014,.029,.123)
      detail(true)
      box('#34393b',x+.022*s,cy+h*.332,z,.005,.018,.096)
      detail(false)
    }
  }
  function laptop(x,y,z,s){
    box(steel,x,y+.009,z,.232,.018,.35,metal)
    box(graphite,x-.102*s,y+.117,z,.013,.219,.353,metal,0,0,s*.14)
    box('#426676',x-.093*s,y+.122,z,.006,.196,.334,screen,0,0,s*.14)
    detail(true)
    box(graphite,x-.031*s,y+.02,z,.117,.005,.304)
    box('#889190',x+.069*s,y+.019,z,.061,.004,.116)
    for(let j=0;j<5;j++)box('#c5ced3',x-.1*s+j*.0027*s,y+.18-.019*j,z+.063,.002,.007,.107+j*.009,screen,0,0,s*.14)
    detail(false)
  }
  function notebooks(x,y,z,n){
    for(let j=0;j<n;j++){
      const a=(j-1)*.088
      box(ink[(j*2+v)%9],x,y+.015,z,.192,.03,.257,0,0,a)
      box('#f1ead9',x,y+.015,z,.194,.022,.254,0,0,a)
      y+=.031
    }
  }
  if(type==='gallerySeat'){
    // Oak rail and a recessed kickboard, three fabric pads below a
    // changing group of prints from the game's student work atlas.
    box(plinth,0,.036,0,.476,.072,3.15)
    box(recess,0,.221,0,.558,.313,3.224,wood)
    box(edge,0,.356,0,.574,.048,3.24,wood)
    box(oak,-.268,.644,0,.061,.552,3.24,wood)
    box(edge,-.251,.909,0,.087,.028,3.24,wood)
    for(let i=-1;i<=1;i++){
      const z=i*1.063
      box(oak,.273,.207,z,.027,.233,1.049,wood)
      pad(['#517878','#b69b73','#607d88'][(v+i+3)%3],.024,.421,z,.512,.085,1.042,cloth)
      const u=i*.978
      box('#674d36',-.287,1.65,u,.073,.885,.749,wood)
      box(cream,-.248,1.65,u,.009,.854,.718)
      part(printPlane,'#fff',-.241,1.65,u,.592,.718,1,425+(v*3+i+9)%8,0,Math.PI*.5)
      detail(true)
      box('#675744',.289,.276,z,.009,.017,.18)
      for(let k=0;k<16;k++)box(edge,-.224,.685,z+(k-7.5)*.06648,.031,.418,.038,wood)
      detail(false)
    }
    return
  }
  if(type==='windowBox'){
    box(plinth,0,.038,0,.35,.076,.95)
    box(recess,-.167,.231,0,.042,.324,.99,wood)
    for(const s of [-1,1])box(oak,0,.224,s*.493,.392,.341,.025,wood)
    for(const y of [.076,.387])box(edge,0,y,0,.394,.029,.972,wood)
    box(oak,0,.23,-.068,.391,.31,.021,wood)
    pad(['#829b9d','#b4b59e','#96a4b3'][v],0,.439,0,.399,.083,1.007,cloth)
    box(cream,.043,.226,.196,.299,.236,.428,laminate)
    box('#5a6266',.196,.293,.196,.007,.028,.097)
    detail(true)
    for(let j=0;j<6;j++){
      const z=-.42+.048*j,h=.196+.011*((j+v*2)%6)
      box(ink[(j+v*3)%9],.036,.095+h/2,z,.242,h,.046)
      box(cream,.158,.142,z,.003,.042,.032)
    }
    return
  }
  if(type==='carrel'){
    // One continuous writing surface, a full-height return and two real
    // shelves above the chair. The open knee space is not a solid cube.
    box(recess,-.603,1.036,0,.068,2.051,1.741,wood)
    box(fabric[v],-.557,1.18,0,.034,.857,1.708,cloth)
    box(oak,-.303,.726,0,.613,.052,1.746,wood)
    box('#fcfaf4',-.301,.751,0,.609,.009,1.741,laminate)
    for(const s of [-1,1]){
      box(oak,-.415,1.382,s*.856,.315,1.362,.033,wood)
      box(steel,-.265,.362,s*.829,.449,.683,.031,metal)
      box(plinth,-.265,.028,s*.829,.465,.041,.035)
    }
    box('#c09260',-.312,.394,-.656,.522,.638,.353,wood)
    box(plinth,-.312,.048,-.656,.481,.047,.32)
    drawers(-.04,-.656,1,.079,3,.205,.348)
    for(const y of [1.616,2.063])box(edge,-.399,y,0,.343,.034,1.749,wood)
    // Open book bay with a light rail underneath and two flush sliding fronts.
    box('#776047',-.437,1.832,0,.015,.419,1.679,wood)
    box('#5d544a',-.246,1.588,0,.045,.034,1.559,metal)
    box('#fff2d7',-.244,1.566,0,.027,.011,1.51,3)
    for(const s of [-1,1]){
      box(s===1?'#eee4d1':edge,-.22,1.838,s*.579,.03,.409,.502,s===1?7:1)
      box('#7a6b5d',-.202,1.687,s*.39,.016,.053,.015,metal)
    }
    cantilever({box,part,detail},.165,.131,1,0,['#53616a','#586f74','#555e65'][v])
    detail(true)
    const sheet=new T.PlaneGeometry()
    for(let i=0;i<3;i++){
      const t=(i+v*5+2)%16,z=-.629+.346*i
      const angle=(i-1)*.041
      part(sheet,'#ffffff',-.532,1.199,z,.283,.435,1,86+t,0,Math.PI/2,angle)
      box('#c7774d',-.528,1.391,z,.015,.021,.02,5)
    }
    sheet.dispose()
    // Binders and notebooks are on the shelf, under the top board.
    for(let j=0;j<10;j++){
      const h=.249+.019*((j+v)%5),z=-.278+j*.054
      box(ink[(4*j+v)%9],-.318,1.634+h/2,z,.216,h,.05)
      box(cream,-.208,1.713,z,.006,.042,.038)
    }
    if(v===1)laptop(-.287,.756,.053,1)
    else notebooks(-.21,.756,.128,1+v)
    notebooks(-.225,.756,-.58,2)
    plant(-.389,.757,.625,.56)
    return
  }
  if(type==='upright'){
    // A0..C8. Keep the case, stool, fallboard and keyboard at distance.
    const lacquer='#1d2229',trim='#41444b',brass='#d5ad62'
    box(lacquer,-.42,.659,0,.409,1.221,1.526,metal)
    box(trim,-.411,1.267,0,.454,.034,1.55,metal)
    box('#272d36',-.205,1.041,0,.022,.399,1.433,metal)
    box('#353a42',-.205,.353,0,.019,.527,1.438,metal)
    box(lacquer,-.091,.664,0,.295,.097,1.513,metal)
    box('#f4eee1',-.058,.741,0,.188,.058,1.23,7)
    box(lacquer,-.163,.803,0,.058,.091,1.412,metal)
    box(brass,-.13,.807,0,.006,.016,.124,metal)
    box(lacquer,-.143,.872,0,.119,.029,.745,metal)
    box('#e9d8b3',-.087,.723,0,.005,.01,1.233)
    for(const s of [-1,1]){
      box(lacquer,-.094,.732,s*.678,.286,.156,.119,metal)
      box(trim,-.206,1.026,s*.729,.073,.46,.047,metal)
      box(lacquer,-.248,.071,s*.719,.639,.077,.086,metal)
      box(lacquer,-.02,.352,s*.719,.084,.538,.075,metal)
      box(trim,-.028,.592,s*.719,.108,.068,.093,metal)
      box(brass,-.029,.028,s*.719,.079,.039,.078,metal)
      for(const t of [-1,1]){
        box(lacquer,.453+t*.127,.222,s*.301,.045,.422,.044,metal)
        box(trim,.453+t*.127,.046,s*.301,.063,.027,.059,metal)
      }
    }
    box(lacquer,.452,.409,0,.349,.083,.707,metal)
    pad('#2c3035',.452,.475,0,.367,.067,.726,cloth)
    detail(true)
    for(let i=0;i<52;i++){
      const pitch=.02366,z=(i-25.5)*pitch
      box('#faf9ef',-.047,.752,z,.192,.046,.0226,laminate)
      box('#7c807e',.051,.758,z-.0114,.004,.036,.001)
      if(i<51&&![1,4].includes(i%7))
        box('#12171e',-.084,.786,z+.0118,.116,.025,.0128)
    }
    for(const s of [-1,0,1]){
      box(brass,-.133,.101,s*.077,.163,.023,.031,metal,0,0,.122)
      box(lacquer,-.192,.106,s*.077,.027,.046,.046,metal)
    }
    for(const s of [-1,1]){
      box('#fff5dc',-.131,1.015,s*.108,.012,.266,.216,0,0,0,.177)
      for(let i=0;i<5;i++){
        const y=.939+i*.036
        for(let j=0;j<5;j++)box('#7b7468',-.106-(y+j*.0039-.932)*.178,y+.0039*j,s*.108,.002,.0014,.172)
        for(let j=0;j<11;j++)box('#3d4249',-.105-(y-.931)*.178,y+.0038*((j*2+i*3)%5),s*.108+.015*(j-5),.004,.006,.006)
      }
    }
  }else if(type==='conference'){
    // A single long timber table, paired feet and inset power strip. Rounded
    // upholstered chairs with a tubular base on either side of the table.
    box(oak,0,.737,0,1.208,.06,3.88,wood)
    box(edge,0,.768,0,1.212,.009,3.882,wood)
    box('#c5c4b8',0,.776,0,.091,.011,2.631,metal)
    box('#52595a',0,.782,0,.023,.006,2.603)
    box(plinth,0,.657,0,.274,.101,3.24,metal)
    for(const s of [-1,1]){
      box('#7d7a72',0,.364,s*1.349,1.011,.701,.092,metal)
      box(plinth,0,.022,s*1.349,1.034,.04,.163,metal)
      for(let i=0;i<4;i++){
        const z=(i-1.5)*.925,x=s*.832
        const c=(i+(s===1?0:1))%3===1?'#c5c2b4':'#756f64'
        pad(c,x,.429,z,.457,.086,.456,cloth)
        pad(c,s*1.053,.715,z,.083,.511,.462,cloth,0,0,-.117*s)
        for(const t of [-1,1]){
          box(steel,x,.032,z+t*.193,.414,.036,.036,metal)
          box(steel,x-.186*s,.217,z+t*.193,.034,.397,.034,metal)
          box(steel,x,.379,z+t*.193,.426,.042,.041,metal)
        }
        if((i===0&&s===-1)||(i===2&&s===1))laptop(.344*s,.775,z,s)
        detail(true)
        if(i===1||i===3)notebooks(.366*s,.774,z,1)
        if(i!==1){
          tube('#c3cccc',s*.243,.867,z-.311,.068,.19,metal)
          tube('#b35644',s*.243,.963,z-.311,.054,.022,metal)
          tube(cream,s*.243,.857,z-.311,.071,.068)
        }
        detail(false)
      }
    }
  }else if(type==='library'){
    // Four columns with five independently populated shelves, open to the aisle.
    box(plinth,-.016,.033,0,.329,.066,1.844)
    box(recess,-.186,1.059,0,.023,1.99,1.877,wood)
    for(let j=0;j<=4;j++){
      box(oak,.001,1.062,(j-2)*.463,.395,1.984,.025,wood)
      box(edge,.194,1.062,(j-2)*.463,.012,1.984,.025,wood)
    }
    for(let k=0;k<=5;k++){
      const y=.078+k*.394
      box(edge,.001,y,0,.402,.026,1.881,wood)
      if(k===5)break
      for(let j=0;j<4;j++){
        const z=(j-1.5)*.463,i=(j*3+k*5+v*2)%11,h=y+.014
        box('#705238',-.13,h+.351,z,.092,.023,.44)
        if(i<4)files(.02,h,z-.18,5+(i%4),i+j+v)
        else if(i===4||i===7||!k){
          box(i===7?'#667a81':'#ba945e',.006,h+.14,z,.313,.28,.378,cloth)
          box(i===7?'#859799':'#d0ad73',.006,h+.268,z,.328,.028,.386,cloth)
          box('#ede1c7',.167,h+.161,z,.016,.071,.152,laminate)
          box('#645b51',.176,h+.192,z,.005,.024,.1)
        }else if(i===6||i===10){
          box(cream,.184,h+.183,z,.024,.361,.428,laminate)
          box(plinth,.201,h+.286,z,.016,.041,.123)
        }else if(i===9)notebooks(.042,h,z,4)
        else if(i===8&&k>=2){
          detail(true);plant(.021,h,z,.767);detail(false)
        }
      }
    }
  }else if(type==='console'){
    box(plinth,0,.041,0,.37,.082,1.604)
    box('#897964',-.014,.405,0,.412,.65,1.647,wood)
    box(edge,0,.738,0,.455,.041,1.665,wood)
    for(let j=0;j<4;j++){
      const z=(j-1.5)*.409
      drawers(.203,z,1,.084,j===1?3:1,j===1?.21:.63,.402)
    }
    detail(true)
    plant(-.01,.759,-.556,1.033)
    notebooks(.022,.759,.398,3)
    detail(false)
  }else if(type==='bookCart'){
    const blue='#497070'
    for(const s of [-1,1]){
      for(const k of [-1,1]){
        box(graphite,.171*k,.047,.239*s,.058,.087,.085,metal)
        box(steel,.171*k,.102,.239*s,.033,.067,.037,metal)
      }
      box(blue,0,.51,.284*s,.49,.84,.032,metal)
      box(oak,0,.948,.284*s,.422,.035,.047,wood)
    }
    for(const y of [.145,.538]){
      box(edge,0,y-.016,0,.463,.032,.561,wood)
      box(oak,-.185,y+.155,0,.019,.31,.564,wood)
      files(-.018,y,-.227,8+v,3*v+(y>.2?3:0))
      box(blue,.206,y+.061,0,.017,.061,.562,metal)
    }
    box(cream,0,.898,0,.518,.035,.606,laminate)
    notebooks(.024,.916,.048,2)
  }else if(type==='copier'){
    box(graphite,0,.05,0,.517,.098,.557)
    box('#b6b7af',-.012,.411,0,.503,.646,.575,laminate)
    drawers(.248,0,1,.115,3,.169,.568)
    box(graphite,0,.704,0,.544,.133,.575)
    box('#686d6b',-.204,.84,0,.129,.24,.582)
    box(cream,0,.934,0,.548,.102,.595,laminate)
    box('#9a9c98',-.065,1.011,-.062,.389,.06,.473,laminate)
    detail(true)
    box('#f4eee4',.013,.783,0,.303,.023,.22)
    box(graphite,.25,.929,.097,.066,.138,.217,metal,0,0,.348)
    box('#78b7c6',.284,.94,.097,.008,.109,.173,screen,0,0,.348)
  }else if(type==='island'){
    staffDesk(v,{box,part,tube,rounded,detail},drawers,plant,notebooks)
  }else if(type==='settee'||type==='lounge'){
    const wide=type==='settee',tone=wide?fabric[v]:shell[v],len=wide?1.905:.675
    const D=wide?.764:.655
    for(const s of [-1,1])for(const t of [-1,1])
      box(oak,s*.237,.123,t*(len/2-.123),.061,.242,.058,wood,t*.243,0,-s*.265)
    pad(wide?'#32575a':'#868f90',0,.248,0,D-.031,.127,len-.023,cloth)
    for(const s of [-1,1])pad(tone,-.032,.476,s*(len/2-.051),D-.062,.38,.106,cloth)
    if(wide){
      for(const s of [-1,1]){
        pad('#426966',.04,.373,s*.417,.641,.179,.827,cloth)
        pad(tone,-.276,.658,s*.417,.209,.51,.833,cloth,0,0,.114)
        detail(true)
        box('#487473',.357,.398,s*.417,.006,.006,.786,cloth)
        detail(false)
      }
      pad(v===0?'#c2a56f':'#bdc5b4',-.061,.591,.569,.147,.356,.345,cloth,.233,0,.353)
    }else{
      pad(tone,.032,.38,0,.607,.192,.546,cloth)
      pad(tone,-.246,.612,0,.153,.498,.604,cloth,0,0,.147)
    }
  }else if(type==='tea'){
    box('#c39464',0,.396,0,.572,.047,1.183,wood)
    for(const s of [-1,1])for(const t of [-1,1])
      box(oak,s*.215,.192,t*.469,.046,.376,.056,wood,.146*t,0,-.125*s)
    for(const s of [-1,1])box(oak,s*.227,.112,0,.039,.047,.975,wood)
    box(oak,0,.104,0,.411,.041,.091,wood)
    detail(true);plant(0,.419,0,.926);notebooks(0,.42,.374,1)
  }else if(type==='presentation'){
    box(graphite,-.022,1.46,0,.076,.882,1.517,metal)
    box('#28475c',-.062,1.46,0,.012,.817,1.462,screen)
    box('#f8f8f0',-.072,1.46,0,.012,.798,1.416,10+(v+1)%3)
    for(const s of [-1,1]){
      box(graphite,.035,.724,s*.321,.054,1.292,.078,metal)
      box(graphite,0,.068,s*.321,.504,.044,.062,metal)
      for(const t of [-1,1])tube('#242d2e',t*.198,.029,s*.321,.073,.058)
    }
    box(graphite,-.064,.571,0,.265,.034,.664,metal)
  }else if(type==='instructor'){
    box(edge,0,.742,0,.628,.045,1.253,wood)
    box('#f5f1eb',0,.765,0,.628,.01,1.251,laminate)
    box('#d0d0c8',-.195,.532,0,.027,.367,1.047,laminate)
    for(const s of [-1,1]){
      box(steel,0,.38,s*.518,.081,.693,.063,metal)
      box(steel,0,.039,s*.518,.545,.053,.065,metal)
      box(steel,0,.691,s*.518,.518,.069,.065,metal)
    }
    cantilever({box,part,detail},.383,.148,1,0,'#4b555b',true)
    laptop(.093,.77,-.197,1)
    detail(true)
    notebooks(.056,.771,.289,2)
    tube('#677d75',-.144,.867,.509,.092,.194)
    tube(graphite,-.144,.971,.509,.094,.025)
  }
}
