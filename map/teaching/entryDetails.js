import * as T from 'three'

// The timber door in the high-school film is set perpendicular to the wall.
// Unit Z is the leaf width and unit Y is its height. The hole is geometry,
// with a stepped timber bead and a two-sided frosted medallion in the centre.
const face=new T.Shape()
face.moveTo(.004,.006)
face.lineTo(.996,.006)
face.lineTo(.996,1)
face.lineTo(.004,1)
face.closePath()
const port=new T.Path()
port.absellipse(.502,.697,.222,.094,0,Math.PI*2,true)
face.holes.push(port)
const leaf=new T.ExtrudeGeometry(face,{depth:.047,bevelEnabled:false,curveSegments:18})
  .translate(0,0,-.0235).rotateY(-Math.PI/2)
const ring=new T.TorusGeometry(1,.081,7,40).rotateY(Math.PI/2)
const badge=new T.CylinderGeometry(1,1,1,40).rotateZ(Math.PI/2)
const enamel='#ede8d8',alloy='#b7baba',honey='#efbb70',edge='#f3ce94'
const spines=['#455a72','#fffbea','#6c8273','#d9a15d','#cd826b','#92acaa','#56667b']

export function entryParts(type,v,{part,box,tube,detail,rounded}){
  if(type==='oakLeaf'){
    const side=v===1?1:-1
    // Outer face, solid jamb, stainless-steel panic bar and return handle.
    part(leaf,honey,0,0,0,1,1,1,1)
    box('#b0804f',0,.5,.999,.042,.99,.005,1)
    box(edge,0,.503,.002,.067,1.006,.043,1)
    box('#d29c65',-side*.039,.503,.009,.054,1.008,.048,1)
    box('#d7af77',-side*.03,.011,.515,.016,.015,.91,1)
    part(ring,'#b08b60',0,.697,.502,.325,.092,.218,1)
    for(const s of [-1,1]){
      part(ring,edge,s*.024,.697,.502,.102,.097,.226,1)
      box(alloy,s*.05,.454,.5,.018,.012,.857,5)
      box('#777b74',s*.046,.449,.5,.014,.005,.853,5)
      for(const t of [.073,.928]){
        part(rounded,'#a3a09a',s*.034,.469,t,.026,.054,.049,5)
        box(alloy,s*.043,.457,t,.03,.018,.039,5)
      }
      // The central portion of the filmed glass carries an opaque emblem.
      box(enamel,s*.024,.873,.5,.003,.055,.217,7)
      box('#c7ba99',s*.026,.858,.5,.003,.005,.162)
      box('#647c80',s*.026,.877,.5,.003,.008,.102)
      box('#e1a74b',s*.026,.877,.581,.003,.016,.028)
    }
    part(badge,'#f5eee0',0,.697,.502,.008,.062,.146,7)
    for(const s of [-1,1])for(let j=0;j<3;j++){
      const c=['#467788','#e5a64c','#6d8f7c'][j]
      const z=.502+(j-1)*.074
      for(const t of [-1,1])box(c,.005*s,.71,z+t*.013,.003,.005,.04,0,t*.71)
      box('#767875',.005*s,.687,z,.003,.009,.042)
    }
    detail(true)
    for(const j of [.096,.501,.924]){
      tube(alloy,side*.026,j,.016,.027,.063,5)
      for(const s of [-1,1])tube('#75736e',side*.026,j+s*.014,.016,.029,.004,5)
    }
    for(const j of [-1,1])for(let k=0;k<4;k++)
      box('#95826b',.026*j,.855,.56-k*.038,.003,.002,.023)
  }else if(type==='pierCase'){
    // Two open lower bays, magnetic memo panel and a sliver of shadow at the lip.
    box('#b99263',0,1.068,.018,1,2.136,.04,1)
    box('#edddbb',0,1.43,.036,.944,1.304,.014,6)
    box('#9c7b58',0,.402,.052,.968,.726,.027,1)
    box('#665545',0,.029,.16,.968,.057,.265)
    for(const j of [-1,1]){
      box('#deb17a',j*.483,.407,.192,.036,.734,.351,1)
      box('#f8d69f',j*.484,.405,.37,.034,.737,.013,1)
      box('#e4b97d',j*.483,1.455,.037,.035,1.366,.047,1)
    }
    for(const y of [.066,.409,.754]){
      box('#ecc78d',0,y,.2,.994,.032,.348,1)
      box('#f9dca9',0,y,.374,1,.033,.014,1)
    }
    box('#f1cd92',0,2.116,.04,1,.039,.055,1)
    if(v!==2){
      for(let j=0;j<5+v;j++){
        const h=.196+.011*((j*11+v)%6),x=-.384+j*.065
        box(spines[(j+v)%7],x,.425+h*.5,.182,.061,h,.19)
        box('#fcf5e4',x,.469,.28,.054,.021,.01)
      }
    }
    // Stop the angled file short of the dividers. At the low player
    // eye height both the endpaper and the retaining lip are visible.
    for(let j=0;j<2;j++){
      const y=.079+j*.34
      box('#a87b4e',0,y,.073,.929,.008,.113,1)
      box('#8b6a48',0,y+.301,.1,.928,.036,.119,1)
    }
    if(v!==1){
      box('#7d9d9d',.194,.202,.218,.428,.232,.25,2)
      box('#f1e9d8',.194,.209,.347,.127,.06,.013,7)
      for(let j=0;j<4;j++){
        const c=spines[(v+j+1)%7],h=.189+.012*((v*2+j)%4)
        box(c,-.326+j*.063,.084+h*.5,.205,.059,h,.188)
        box('#eee7da',-.326+j*.063,.136,.301,.051,.041,.007)
      }
    }
    // The fitted class display is attached by corridorDisplay.
  }
}
