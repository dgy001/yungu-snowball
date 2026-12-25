import * as T from 'three'

const oak='#d8b184', pale='#e8cea7', enamel='#f6f4eb', lip='#f1d5ac'
const shelf='#edd5b4', dark='#524d44', black='#27343c'
const bags=['#395c74','#ba6945','#76886b','#b79051','#566677','#447e7f']
const piping=['#81adbd','#db9b65','#aeb594','#e8c59d','#8b99a3','#a1b4ad']
const spines=['#dcb279','#769097','#b46047','#faf2e0','#699082','#243d59','#b39979']
const steel=new T.CylinderGeometry(.5,.5,1,12).rotateZ(Math.PI/2)

// Vary the cross-section up the bag. A shallow crown holds a webbing loop,
// and the front pouch is offset from the rounded body, not printed on it.
const pack=(()=>{
  const v=[],ix=[]
  const bands=[[0,.74,.76], [.045,.985,.97], [.24,1,1],[.72,.9,.962],
    [.86,.81,.876],[.958,.62,.68],[1,.27,.42]]
  for(const [h,w,d] of bands){
    for(let k=0;k<14;k++){
      const t=Math.PI*k/7
      const s=a=>Math.sign(a)*Math.pow(Math.abs(a),.662)
      v.push(s(Math.cos(t))*.5*w-.09*h,h,s(Math.sin(t))*.5*d)
    }
  }
  for(let j=0;j<bands.length-1;j++)for(let k=0;k<14;k++){
    const a=j*14+k,b=j*14+(k+1)%14
    ix.push(a,a+14,b,b,a+14,b+14)
  }
  const end=14*(bands.length-1)
  for(let i=1;i<13;i++)ix.push(0,i,i+1,end,end+i+1,end+i)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setIndex(ix);g.computeVertexNormals()
  g.setAttribute('uv',new T.BufferAttribute(new Float32Array(v.length*2/3),2))
  return g
})()
const loop=new T.TorusGeometry(.036,.006,4,10,Math.PI).rotateY(Math.PI/2)

export function caseParts(type,v,{box,detail,part,rounded}){
  if(type==='caseBack'){
    box('#564c3b',.47,.033,0,.83,.066,.99)
    box('#8a7255',.052,.51,0,.083,.948,1,1)
    box(oak,.511,.989,0,1.034,.022,1,1)
    box(lip,1.023,.988,0,.022,.021,1,1)
    box('#8d755d',.976,.971,0,.022,.012,1)
    return
  }
  if(type==='caseEdge'){
    box(oak,.5,.521,0,1.031,.956,.026,1)
    box(pale,1.014,.519,0,.038,.956,.026,1)
    return
  }
  if(type==='bank'){
    // No horizontal interruption in the doors. The recess sits behind the
    // rounded letter slots, rather than a white board visible between doors.
    box('#4c4439',.415,.514,0,.043,.927,.435)
    box('#ad9777',.246,.062,0,.418,.027,.435,1)
    return
  }
  if(type==='letterDoor'){
    const n=v?2:3,step=v?.407:.515
    for(let j=0;j<n;j++){
      const y=(v?.059:.067)+(j+.5)*step
      const lip=y+.386*step
      // Cream powder coat, rounded posting slot, name holder, dark
      // recessed latch and short ventilation slots low on each door.
      box('#eeebe3',.449,y,0,.026,step-.005,.991,7)
      box('#c6bdac',.464,y-step*.5+.006,0,.004,.006,.978)
      box('#b9ae98',.463,lip,0,.004,.033,.595)
      box('#242222',.468,lip,0,.006,.021,.544)
      for(const s of [-1,1])part(steel,'#242222',.468,lip,s*.272,.008,.021,.066)
      box('#47433c',.464,y-.009,-.377,.006,.071,.074,5)
      box('#1d2123',.47,y-.014,-.377,.015,.056,.052,5)
      box('#cfcabe',.464,lip-.063,0,.005,.041,.24)
      box('#f5f0e3',.468,lip-.062,0,.005,.032,.215,7)
      detail(true)
      part(steel,'#bcb8ac',.479,y+.012,-.377,.011,.014,.046,5)
      box('#1c1e22',.486,y+.012,-.377,.004,.008,.009)
      for(let k=0;k<5;k++){
        const h=y-.31*step+k*.012
        box('#bbb6aa',.463,h,0,.004,.003,.142)
        box('#fff8ee',.465,h+.003,0,.005,.002,.145)
      }
      for(const s of [-1,1])box('#aba596',.461,y+s*.314*step,.495,.008,.047,.021,5)
      detail(false)
    }
    return
  }
  if(type==='sill'){
    box('#95816c',.359,.423,0,.054,.742,.46)
    box('#eeeade',.39,.428,0,.027,.733,.452,7)
    box('#615f56',.407,.673,0,.012,.058,.102)
    box('#2d3334',.414,.679,0,.006,.037,.078)
    box('#ddd4c2',.4,.071,0,.015,.018,.45)
    if(v===2){
      detail(true)
      box('#f5e9cf',.407,.577,.082,.006,.049,.136)
      for(let k=0;k<3;k++)box('#92938b',.412,.59-k*.012,.084,.005,.005,.101-k*.013)
    }
    return
  }
  const low=type==='lowBay'
  if(type!=='cubby'&&!low)return
  const step=.454
  box(oak,.219,low?.52:.78,-.205,.438,low?.94:1.39,.018,1)
  box(pale,.438,low?.52:.784,-.205,.014,low?.947:1.397,.021,1)
  for(let j=0;j<(low?2:3);j++){
    const h=.093+step*j,base=h+.014,i=(j*5+v)%6
    box(shelf,.222,h,0,.445,.027,.428,1)
    box(lip,.446,h,0,.012,.024,.428,1)
    box('#af9779',.049,h+.232,0,.025,.421,.407,1)
    box('#8c7358',.065,h+.429,0,.02,.023,.412)
    box('#99856f',.381,h+.433,0,.124,.012,.405)
    if((v+2*j)%6===0 || (v===1&&j===0)){
      box('#c8c2b4',.419,h+.226,0,.041,.415,.394)
      box(enamel,.438,h+.227,0,.023,.406,.392,7)
      box('#675f52',.455,h+.327,0,.016,.039,.106)
      box('#3b3834',.463,h+.327,0,.006,.027,.091)
    }else if(i===2){
      box('#776c53',.218,base+.134,0,.327,.268,.367,2)
      box('#ad9c80',.219,base+.264,0,.343,.032,.38,2)
      box('#eee3ce',.387,base+.161,0,.014,.053,.105,7)
      box('#554935',.39,base+.205,0,.016,.026,.091)
    }else if(i===3){
      for(let a=0;a<6;a++){
        const b=.273+.012*((a+v)%5),z=(a-2.6)*.052
        box(spines[(a+v)%7],.224,base+b/2,z,.249,b,.048)
        box('#e7e1cc',.351,base+.066,z,.006,.029,.041)
      }
    }else if((v+j)%5!==1){
      const c=bags[(v+j*3)%6],t=piping[(v+j*3)%6],rise=.322+.009*i
      part(pack,c,.226,base,0,.232,rise,.299,2)
      part(rounded,t,.323,base+.116,0,.081,.169,.245,2)
      part(rounded,c,.354,base+.125,0,.044,.122,.216,2)
      detail(true)
      box(black,.375,base+.168,0,.011,.009,.191)
      box('#d8cfbd',.382,base+.153,.064,.009,.027,.011,5)
      box('#f6e7c5',.379,base+.121,-.02,.009,.026,.068,2)
      part(loop,black,.204,base+rise-.006,0,1,1,1,2)
      for(const s of [-1,1]){
        box(t,.135,base+.193,.127*s,.054,.229,.021,2,0,0,.18)
        box(c,.246,base+.084,.137*s,.141,.139,.033,2)
      }
      detail(false)
    }
    detail(true)
    box('#b5aa95',.456,h,0,.012,.027,.135)
    box('#faf6db',.463,h,0,.003,.019,.128)
    box(piping[(v+j*3)%6],.465,h,-.039,.004,.018,.043)
    box('#84837c',.466,h,.018,.004,.004,.043)
    detail(false)
  }
}

