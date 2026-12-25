import * as T from 'three'
const face=new T.PlaneGeometry()
const oak='#edd2a7', lip='#f6dbb0', shadow='#94775a', inner='#c6a47f'
const ends=['#6a787f','#ca7450','#394655','#efeee3','#638d88','#b69266']
export function bookParts(type,v,{box,detail,part}){
  const wall=type==='oakFrame'&&v
  if(type==='oakFrame'){
    const w=wall?.35:.608,h=wall?2.546:1.574,up=(h-.071)*.5+.071
    box('#614d3d',0,.042,0,w-.071,.084,.97)
    box(inner,0,up,.485,w,h-.071,.03,1)
    box(oak,0,up,-.485,w,h-.071,.03,1)
    box(shadow,wall?-.157:0,up,0,.022,h-.08,.95,1)
    const step=wall?6:4
    for(let j=0;j<=step;j++){
      const y=.088+j*.37
      box(oak,0,y,0,w,.032,.96,1)
      for(const s of wall?[1]:[-1,1]){
        box(lip,(w*.5+.004)*s,y,0,.009,.032,.922,1)
        box('#976e4d',(w*.5-.013)*s,y-.019,0,.024,.011,.934)
      }
    }
    box(oak,0,h-.018,0,w+.013,.036,1,1)
    if(wall) {
      box('#83684b',0,h-.225,0,.303,.012,.962,1)
      box('#fadfb0',.145,h-.192,0,.062,.284,.945,1)
    }
    return
  }
  if(type==='easel'){
    // Face-out picture books on both slopes, with an open A-shaped end.
    const a=.36
    box('#4c5962',0,.096,0,.699,.094,.942,5)
    for(const s of [-1,1]){
      for(const k of [-1,1])box('#414a50',s*.287,.056,k*.419,.059,.111,.027,5)
      box(oak,s*.178,.599,0,.037,1.054,.971,1,0,0,s*a)
      for(let j=0;j<3;j++){
        const y=.136+.313*j,x=(1.11-y)*.373
        box(lip,(x+.015)*s,y,0,.087,.027,.986,1)
        box(inner,(x+.062)*s,y+.021,0,.014,.064,.986,1)
        for(let k=0;k<3;k++){
          const z=(k-1)*.311,b=(j*4+v*7+k+(s>0?0:6))%16
          const h=.216+.012*(b%5),w=.196+.017*((b+3)%4)
          const bx=x+.04-h*.18
          box('#fff5d7',bx*s,y+h/2+.024,z,.032,h,w,7,0,0,s*a)
          part(face,'#fff',(bx+.017)*s,y+h/2+.03,z,w,h,1,232+b,-a,s*Math.PI*.5,0)
        }
      }
    }
    box(lip,0,1.094,0,.129,.074,.99,1)
    return
  }
  if(type!=='bookRow'&&type!=='bookCrown')return
  const crown=type==='bookCrown'
  for(let j=0;j<(crown?2:4);j++){
    const row=crown?4+j:j,bottom=.107+.37*row
    const code=(9*v+row*3+(crown?5:0))%32
    let z=-.463
    for(let k=0;k<3;k++){
      const t=(code+13*k)%11
      if(k===2&&t<4)continue
      const width=[.283,.329,.256][k],height=.236+.012*(t%7)
      const lean=0
      const front=(crown?.153:.25)-.005*(t%4)
      // Groups of actual books with top page blocks; the 16 individual
      // spines printed on the atlas stay visible across the whole room.
      const offset=z+width/2
      const tone=ends[t%6]
      box(tone,front-.112,bottom+height/2,offset,.22,height,width,0,lean)
      box('#e9dbc1',front-.112,bottom+height,offset,.193,.004,width-.01,7,lean)
      part(face,'#fff',front,bottom+height*.5,offset,width,height,1,200+(code+5*k)%32,0,Math.PI/2,lean)
      z+=width+.023
      detail(true)
      if(t%2===0){
        const zz=offset+width*.36
        const ht=height+.015
        box('#eee6d9',front-.101,bottom+ht*.5,zz,.223,ht,.048,7)
        box(tone,front+.012,bottom+ht*.5,zz,.012,ht,.049)
        box('#eae3df',front+.02,bottom+.051,zz,.006,.038,.041)
      }
      detail(false)
    }
    if(crown&&j===1){
      box('#eee8d9',.184,2.303,0,.035,.116,.56,7)
      box('#5491a2',.204,2.303,-.183,.012,.072,.048,7)
      detail(true)
      for(let k=0;k<4;k++)box('#444a45',.204,2.322,(k-1.5)*.047,.004,.033,.025)
      box('#8b8c83',.204,2.285,0,.004,.008,.16)
      detail(false)
    }
  }
}
