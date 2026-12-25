import * as T from 'three'
const ebony='#23222a',caseBlack='#30292a',ivory='#eeeae1',metal='#b9c4c8',brass='#c89b52',ruby='#88382b'
const wheel=new T.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2)
const drum=new T.CylinderGeometry(.5,.5,1,30).rotateZ(Math.PI/2)
const cone=new T.CylinderGeometry(.069,.5,1,24)
const sheet=new T.PlaneGeometry(1,1).rotateY(Math.PI/2)
const shape=new T.Shape()
shape.moveTo(0,-.246)
shape.bezierCurveTo(.234,-.246,.234,-.058,.133,.024)
shape.bezierCurveTo(.065,.1,.242,.242,0,.254)
shape.bezierCurveTo(-.242,.242,-.065,.1,-.133,.024)
shape.bezierCurveTo(-.234,-.058,-.234,-.246,0,-.246)
const body=new T.ExtrudeGeometry(shape,{depth:.104,bevelSegments:1,bevelSize:.007,bevelThickness:.006,curveSegments:9}).rotateY(Math.PI/2)
export const ensembleTypes=new Set(['acousticPiano','portableKeys','drumKit','stringRack','score','rehearsal','mallet','scoreRack'])

export function ensembleParts(type,{part,box,tube,detail,rounded}){
  if(type==='acousticPiano'||type==='portableKeys'){
    const acoustic=type==='acousticPiano',d=acoustic?1.557:1.428
    const face=acoustic?caseBlack:ebony
    if(acoustic){
      box('#372b29',-.094,.608,0,.422,1.178,d,7)
      box('#493733',-.034,1.192,0,.571,.053,1.601,7)
      box('#211c1c',.121,1.059,0,.017,.183,d-.005,7)
      box(brass,.166,.864,0,.013,.008,.746,5)
      box(face,.172,.173,0,.179,.124,.413)
      for(const j of [-1,0,1])box(brass,.29,.088,j*.082,.146,.025,.046,5)
    }
    for(const s of [-1,1]){
      box(face,.063,.708,s*(d/2-.047),.531,.177,.099,7)
      box(face,.009,.339,s*.652,.066,.641,.054,5)
      box(face,.046,.053,s*.652,.487,.067,.079)
      for(const j of [-1,1]){
        part(wheel,'#534d40',.046+j*.181,.031,s*.652,.062,.062,.043,5)
        box(ebony,.77+.135*j,.215,s*.276,.033,.428,.032,5)
      }
    }
    part(rounded,'#383435',.773,.44,0,.367,.075,.684,2)
    box(face,.014,.68,0,.633,.103,d,7)
    box(face,.027,.742,0,.298,.119,d)
    box('#b3b2a7',.178,.76,0,.018,.025,1.226,5)
    // Seven octaves on the acoustic and five on the portable keyboard.
    const n=acoustic?52:36,step=1.195/n
    box(ivory,.239,.744,0,.172,.024,1.195)
    box(face,.135,.92,0,.022,.336,.624,7,0,0,.158)
    box('#c5b49a',.167,.809,0,.08,.011,.63)
    for(let i=0;i<n;i++){
      const z=(i-n*.5)*step
      if(i&&![0,3].includes((i+(acoustic?5:0))%7))box('#17171b',.218,.765,z,.103,.026,step*.61,7)
    }
    detail(true)
    for(let i=1;i<n;i++)box('#695e4f',.239,.756,zAt(i),.168,.002,.0018)
    function zAt(i){return (i-n*.5)*step}
    part(sheet,ivory,.16,.951,0,.011,.274,.363,56,0,0,.159)
  }else if(type==='rehearsal'){
    part(rounded,'#a49588',0,.711,0,.744,.061,1.442)
    box('#f8f5ec',0,.735,0,.739,.023,1.437)
    box(metal,0,.257,0,.023,.033,1.212,5)
    for(const s of [-1,1]){
      tube(metal,0,.379,s*.608,.059,.654,5)
      box('#939999',0,.084,s*.608,.618,.037,.049,5)
      for(const j of [-1,1])part(wheel,ebony,j*.274,.041,s*.608,.072,.072,.036)
      const z=s*.342
      part(rounded,'#424650',-.527,.439,z,.402,.049,.408)
      part(rounded,'#49505d',-.718,.695,z,.041,.243,.397,2,0,0,.12)
      for(const j of [-1,1]){
        tube(ebony,-.694,.31,z+j*.151,.024,.607,5)
        tube(ebony,-.357,.213,z+j*.151,.024,.419,5)
      }
    }
    box('#353238',-.096,.755,.265,.235,.018,.304,7,0,.16)
    box('#d1c7ad',-.066,.753,-.312,.212,.014,.297,0,0,-.077)
    box('#fffdf9',-.066,.764,-.312,.212,.01,.297,0,0,-.077)
  }else if(type==='score'){
    tube(ebony,0,.479,0,.025,.845,5)
    for(const j of [0,1,2]) {
      const a=j*2.094
      box('#242528',.109*Math.cos(a),.087,.109*Math.sin(a),.281,.016,.019,5,0,-a,-.51)
    }
    tube('#44454a',0,.626,0,.048,.069)
    part(rounded,'#272930',0,1.001,0,.027,.357,.597,5,0,0,.336)
    box('#28282a',.101,.834,0,.108,.021,.614,5)
    part(sheet,ivory,.023,1.005,0,.01,.334,.434,56,0,0,.336)
  }else if(type==='drumKit'){
    tube(ebony,-.512,.454,0,.351,.074)
    tube(metal,-.512,.235,0,.066,.443,5)
    tube(ebony,-.512,.024,0,.327,.043)
    part(drum,ruby,.251,.319,0,.472,.579,.579,7)
    for(const s of [-1,1]){
      part(drum,metal,.25+s*.244,.319,0,.028,.59,.59,5)
      part(drum,s===1?'#25262b':'#e9e3dd',.25+s*.263,.319,0,.009,.551,.551,7)
      const x=s*.081,z=s*.676
      tube(metal,x,.525,z,.021,1.043,5)
      for(let j=0;j<3;j++){
        const a=j*2.094
        box(metal,x+.113*Math.cos(a),.118,z+.113*Math.sin(a),.306,.016,.016,5,0,-a,-.776)
      }
      part(cone,brass,x,1.057,z,.445,.051,.445,5)
      tube(ebony,x,1.096,z,.037,.052)
      tube(metal,-.129,.264,s*.459,.034,.525,5)
      tube(metal,.193,.588,s*.201,.03,.287,5)
    }
    for(const [x,y,z,d,h]of [[-.158,.51,.45,.393,.237],[-.155,.613,-.458,.377,.156],[.212,.753,-.196,.33,.241],[.19,.753,.18,.364,.241]]){
      tube(ruby,x,y,z,d,h,7)
      for(const s of [-1,1])tube(metal,x,y+h*.48*s,z,d+.014,.031,5)
      tube('#e1dfd6',x,y+h*.5+.018,z,d-.018,.007)
      detail(true)
      for(let i=0;i<8;i++){
        const a=i*.7854
        tube(metal,x+d*.5*Math.cos(a),y,z+d*.5*Math.sin(a),.011,h*.95,5)
      }
      detail(false)
    }
  }else if(type==='stringRack'){
    for(const z of [-.815,.815]){
      box(ebony,-.051,.061,z,.709,.052,.051,5)
      tube(ebony,-.125,.519,z,.039,.94,5)
    }
    for(const h of [.139,.971])box(ebony,-.117,h,0,.041,.044,1.632,5)
    for(const s of [-1,0,1]){
      const z=s*.481
      box(ebony,.038,.151,z,.322,.07,.185)
      part(body,s===1?'#af5629':'#da9a4f',-.038,.417,z,1,1,1,1)
      part(drum,'#51301c',.071,.486,z,.014,.132,.132)
      part(drum,'#211814',.08,.486,z,.007,.109,.109)
      box('#503224',.056,.837,z,.041,.529,.065,1)
      box('#372424',.074,.323,z,.014,.034,.157)
      box('#6d4433',.042,1.111,z,.04,.159,.088,1)
      detail(true)
      for(let k=0;k<14;k++)box('#bc9f72',.079,.61+k*.031,z,.003,.003,.063,5)
      for(let k=-2;k<=2;k++)box('#c5bd9f',.086,.689,z+k*.011,.002,.731,.0015,5)
      for(const u of [-1,1])for(let j=0;j<3;j++)part(wheel,metal,.049,1.063+j*.046,z+u*.051,.017,.019,.043,5)
      detail(false)
    }
  }else if(type==='mallet'){
    for(const s of [-1,1]){
      box(ebony,0,.439,s*.623,1.04,.052,.051,5,0,0,s*1.022)
      box(ebony,0,.043,s*.623,.671,.036,.044)
      part(wheel,ebony,0,.817,.197*s,.066,.066,1.518,5)
    }
    box(ebony,0,.766,0,.398,.09,1.421,5)
    for(let i=0;i<20;i++){
      const z=(i-9.5)*.078,h=.116+.01*i
      tube(brass,.01,.778-h/2,z,.049,h,5)
      box(i%3===1?'#a65732':'#c47139',-.086,.856,z,.334+i*.009,.034,.07,1)
      if(![2,6].includes(i%7))box('#873f29',.205,.892,z-.036,.215,.032,.067,1)
    }
  }else if(type==='scoreRack'){
    box('#b08960',-.221,.779,0,.058,1.516,1.223,1)
    for(const s of [-1,1])box('#e3c396',0,.79,s*.603,.496,1.517,.036,1)
    for(let i=0;i<5;i++)box('#d5af7e',0,.058+i*.37,0,.505,.028,1.229,1)
    for(let i=0;i<4;i++){
      for(let j=0;j<8;j++){
        const h=.247+.369*i,z=-.497+j*.137
        box(['#565b65','#998879','#ded2b6','#e8dfce','#814034'][(j+2*i)%5],.044,h,z,.344,.321,.123,2)
        box('#f4e8d3',.218,h+.026,z,.006,.127,.072)
      }
    }
  }
}
