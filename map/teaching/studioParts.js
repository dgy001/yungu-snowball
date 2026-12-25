import * as T from 'three'
const veneer='#e9b974',lip='#f3cf92',inside='#a76c38',paper='#f1e5cb'
const ink='#273038',steel='#82868a',roof='#35393d'
const clay=['#b2784a','#c9a780','#7d9790','#dc8263','#778781','#9e6640','#f0d9b1']
const papers=['#d5ad6d','#f2e3cb','#996559','#294d69','#72a5a0','#b8aaa4','#ffebd3']
const make=(profile)=>new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),16)
// The interior rim and foot of each vessel have their own faces.
const pots=[
  make([[0,0],[.066,0],[.068,.025],[.101,.061],[.117,.143],[.09,.197],[.058,.226],[.06,.275],[.07,.281],[.056,.285],[.05,.236],[.02,.193],[0,.19]]),
  make([[0,0],[.071,0],[.074,.02],[.128,.073],[.149,.165],[.134,.171],[.105,.091],[.066,.054],[0,.054]]),
  make([[0,0],[.095,0],[.088,.14],[.067,.21],[.094,.234],[.091,.252],[.074,.255],[.049,.212],[0,.147]]),
]
const spool=new T.CylinderGeometry(.1,.1,.079,20).rotateZ(Math.PI/2)
const page=new T.PlaneGeometry()
export const studioTypes=new Set(['craftBack','craftBay','printBack','printRig','studioGrid','track','taskLight','pullDown','pendant'])
export function studioParts(type,v,{box,tube,part,rounded,detail}){
  if(type==='craftBack'){
    box('#805635',.022,1.347,0,.043,2.666,1,1)
    box('#49382a',.222,.04,0,.373,.08,.999)
    for(let n=0;n<5;n++){
      const y=.739+.482*n
      box(veneer,.243,y,0,.456,.036,1,1)
      box(lip,.471,y,0,.014,.037,1,1)
      box('#734723',.443,y-.02,0,.05,.012,1,1)
    }
    return
  }
  if(type==='craftBay'){
    for(const s of [-1,1]){
      box(veneer,.246,1.373,s*.385,.449,2.596,.02,1)
      box(lip,.469,1.377,s*.385,.016,2.595,.019,1)
    }
    if(v===0||v===3){
      for(const s of [-1,1]){
        box('#daa663',.448,.391,s*.188,.035,.64,.37,1)
        box('#735333',.466,.624,s*.077,.013,.034,.062)
      }
    }else{
      for(let j=0;j<4;j++){
        const y=.152+j*.161
        box('#dba361',.446,y,0,.04,.155,.742,1)
        box('#775d43',.469,y+.049,0,.012,.027,.161)
        box('#f4e6c6',.476,y-.011,.254,.003,.043,.126)
      }
    }
    for(let j=0;j<4;j++){
      const tag=(v*2+7*j)%9,y=.762+.482*j
      box('#664a31',.045,y+.26,0,.009,.4,.745,1)
      box('#a57543',.052,y+.156,0,.01,.319,.735,1)
      if(tag<3){
        // Display pieces stay in the base level of detail.
        for(let l=0;l<2;l++){
          const shape=pots[(j*2+l+v)%3],size=1.025+.144*((j+l+v)%3)
          const z=(l-.52)*.343
          part(shape,clay[(v+3*j+l)%7],.258,y,z,.97,size,.98,2)
          tube('#845437',.26,y+.002,z,.208,.011)
        }
      }else if(tag<5){
        for(let t=0;t<7;t++){
          const h=.309+.014*((t+v*3)%7),z=(t-3.34)*.089
          box(papers[(t+2*v+j)%7],.239,y+h*.5,z,.295,h,.079,2,0,0,0)
          detail(true)
          box(paper,.391,y+.083,z,.007,.042,.061)
          box('#917762',.395,y+.08,z,.003,.004,.038)
          detail(false)
        }
      }else if(tag===5){
        for(const s of [-1,1]){
          const c=s===1?paper:'#70928b'
          box(c,.244,y+.142,.181*s,.33,.267,.332,2)
          box(c,.244,y+.281,.181*s,.348,.028,.35,2)
          box('#715840',.415,y+.179,.181*s,.014,.039,.088)
          detail(true)
          box('#f8f3de',.416,y+.1,.181*s,.006,.038,.112)
          detail(false)
        }
      }else if(tag===6){
        for(let k=0;k<4;k++){
          const a=.028*Math.sin(k*2+v)
          box(papers[(v+k)%7],.255,y+.028+.056*k,.021*k,.316,.051,.51,2,0,a)
          box(paper,.268,y+.028+.056*k,.021*k,.299,.039,.509,0,0,a)
        }
      }else if(tag===7){
        part(page,'#fff',.307,y+.194,0,.564,.371,1,70+(v*3+j)%16,0,Math.PI/2,-.014)
        box('#b58854',.295,y+.192,0,.02,.38,.58,1)
      }
      detail(true)
      if(tag!==8){
        box('#9b774f',.479,y-.022,-.24,.01,.035,.111)
        box('#f9f1dd',.486,y-.02,-.24,.005,.027,.104)
        box('#39332c',.489,y-.018,-.246,.002,.003,.065)
      }
      detail(false)
    }
    return
  }
  if(type==='studioGrid'){
    // Suspended open cells, dark acoustic backing and recessed frames.
    box('#242a2e',0,.139,0,1,.015,1)
    for(const k of [-1,1]){
      box('#d3cbc0',k*.498,.06,0,.004,.147,1)
      box('#d3cbc0',0,.06,k*.498,1,.146,.004)
    }
    for(let j=0;j<23;j++)box(roof,(j-11)/22,.045,0,.0021,.095,.999,5)
    for(let j=0;j<20;j++)box('#303338',0,.049,(j-9.5)/19,.999,.091,.0026,5)
    return
  }
  if(type==='taskLight'){
    tube('#2b3133',0,3.382,0,.534,.084,5)
    tube('#8c8c84',0,3.334,0,.459,.029,5)
    tube('#fffbee',0,3.318,0,.426,.013,3)
    return
  }
  if(type==='track'){
    box('#181c1e',0,-.037,0,1,.069,.049,5)
    for(let k=-2;k<=2;k++){
      box('#23272b',k*.203,-.104,0,.009,.086,.049)
      box('#16191a',k*.203,-.197,0,.013,.147,.124,5,0,0,-.18)
      box('#ffedcc',k*.203-.001,-.274,0,.01,.018,.098,3)
    }
    return
  }
  if(type==='pendant'){
    if(v===1)tube(steel,0,3.333,0,.049,.202,5)
    // Ceiling-mounted projector, short throw optics and adjustable drop.
    box('#d7d6d1',0,3.216,0,.202,.042,.166,5)
    tube(steel,0,3.008,0,.049,.41,5)
    part(rounded,'#efeee7',0,2.816,0,.313,.133,.432,7)
    box('#999489',0,2.768,0,.312,.011,.43,5)
    for(const s of [-1,1])box(ink,s*.158,2.824,-.069,.007,.067,.163)
    part(spool,ink,.157,2.827,.1,.538,.488,.488)
    part(spool,'#90bad0',.183,2.831,.1,.181,.302,.302,4)
    detail(true)
    for(let n=0;n<8;n++)box('#99968c',.165,2.829,-.147+.02*n,.006,.058,.004,5)
    box('#55a375',-.163,2.828,.142,.008,.011,.013,4)
    return
  }
  if(type==='pullDown'){
    // Anchor this to the existing teaching wall. Empty space under the
    // weighted bar and on both sides remains visible.
    box('#454648',-.139,2.528,0,.139,.122,1.034,5)
    box('#252b2d',-.185,1.625,0,.025,1.787,1)
    part(page,'#fff',-.201,1.639,0,.979,1.716,1,54+v,0,-Math.PI/2)
    box('#373439',-.186,.748,0,.045,.049,1.014,5)
    for(const s of [-1,1])box('#c3b8ab',-.098,2.532,s*.504,.196,.149,.015,5)
    return
  }
  if(type==='printBack'){
    box('#e9e9de',.316,.421,0,.608,.834,1,7)
    box('#acaba4',.322,.832,0,.636,.032,1)
    box('#f8f6ee',.322,.858,0,.652,.026,1,7)
    return
  }
  if(type==='printRig'){
    for(const s of [-1,1]){
      box('#f4f2eb',.625,.434,s*.195,.027,.759,.382,7)
      box('#505558',.641,.679,s*.111,.013,.028,.105)
      box(ink,.258,1.179,s*.214,.036,.581,.035,5)
    }
    box('#262d34',.32,.91,0,.437,.071,.473,5)
    box('#20272d',.257,1.456,0,.044,.035,.475,5)
    box(steel,.265,1.19,0,.028,.016,.431,5)
    box(ink,.29,1.167,(v-1)*.065,.073,.084,.102)
    box('#555e64',.338,.986,0,.363,.033,.364)
    const filament=['#529dc0','#dc7548','#dab252'][v]
    part(spool,filament,.245,1.014,.281,1,.777,.777)
    for(const s of [-1,1])part(spool,ink,.245+s*.042,1.014,.281,.134,.911,.911)
    part(pots[v],filament,.34,1.004,0,.518,.487,.518,2)
    detail(true)
    box('#22333b',.54,.936,.172,.064,.075,.071,5)
    box('#6ea7b6',.573,.944,.172,.005,.043,.064,4)
    for(let j=0;j<7;j++)box(steel,.423,.981,-.157+.052*j,.03,.011,.008,5)
  }
}
