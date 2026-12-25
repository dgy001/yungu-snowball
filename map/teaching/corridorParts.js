import * as T from 'three'
const flat=new T.PlaneGeometry()
const drape=new T.PlaneGeometry(1,1,3,4)
const pos=drape.attributes.position
for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),t=.5-pos.getY(i)
  pos.setZ(i,.42*t*t+.56*Math.pow(Math.max(0,x+t-1.1),2)*5)
}
drape.computeVertexNormals()
const pins=['#b43f2c','#4e8678','#3671a5','#d99e3f']
export const corridorTypes=new Set(['southNumber','hallHead','classNews','lockerWork','shelfBooks'])
export function corridorParts(type,v,{box,part,detail,rounded}){
  if(type==='southNumber'){
    box('#d5a778',0,0,0,.676,.221,.046,1)
    part(flat,'#fff',0,0,.024,.655,.202,1,441)
    return
  }
  if(type==='hallHead'){
    box('#e1b678',0,2.672,.488,.992,1.013,.976,1)
    box('#95704a',0,2.66,.977,.992,.995,.013,1)
    box('#ecc58a',0,2.674,.986,.979,1.017,.019,1)
    box('#f1c98b',0,2.17,.495,1,.026,.99,1)
    box('#c49359',0,2.183,.495,.992,.009,.993,1)
    box('#fcda9c',0,3.183,.494,1,.022,.987,1)
    for(const s of [-1,1]){
      const sign=s<0?Math.floor(v/3):v%3
      box('#eec68b',s*.496,2.68,.492,.008,.999,.988,1)
      part(flat,'#fff',s*.501,2.64,.605,.534,.312,1,400+sign,0,s*Math.PI*.5)
      box('#f8d797',s*.494,2.673,.993,.014,1.016,.015,1)
      detail(true)
      for(const y of [2.257,3.061])box('#83735b',s*.501,y,.907,.007,.013,.014,5)
      detail(false)
    }
    return
  }
  if(type==='lockerWork'){
    // Per-door local Y and Z are normalised to the actual row and column.
    // Keep the lock, letter slot and ventilation free.
    const rot=.085*Math.sin(v*7.19+1.8)
    const note=v===1||v===6
    const width=note?.36:.485,height=note?.166:.287
    const w=note?409+v:425+v
    box('#9a9489',-.003,-.007,.035,.003,height+.012,width+.008,0,rot)
    part(drape,'#fff',.001,0,.034,width,height,.01,w,0,Math.PI*.5,-rot)
    box(v%2?'#e3bd89':'#c6bead',.005,height*.467,.034,.005,.037,.219,2,rot+.046)
    if(v%3===0)box('#a24129',.008,-height*.402,.216,.006,.044,.098,2,-.34)
    return
  }
  if(type==='shelfBooks'){
    for(let k=0;k<4;k++){
      box('#f8edd9',-.126,.102+.044*k,.203,.487,.033,.235,0,0,.025*k)
      box(pins[k],-.126,.12+.044*k,.203,.491,.008,.241,2,0,.025*k)
    }
    return
  }
  // A return down to the rail and a tall linen insert behind the notices.
  const cloth=['#b8b6b0','#34434a','#b4a492','#9aaea5','#637977','#bea279'][v]
  box('#8e7150',0,1.439,.047,.941,1.317,.014,1)
  box(cloth,0,1.438,.055,.917,1.29,.012,2)
  for(const y of [.788,2.092])box('#f6dfac',0,y,.064,.944,.024,.026,1)
  for(const s of [-1,1])box('#cba06b',.462*s,1.438,.062,.012,1.299,.02,1)
  const pin=(x,y,z,i)=>part(rounded,pins[i%4],x,y,z,.02,.017,.015,5)
  function paper(n,x,h,w,d,a,push=.064,flag=true){
    box('#766e61',x+.002,h-.004,push-.002,w+.003,d,.002,0,0,0,a)
    part(drape,'white',x,h,push,w,d,.012,n,0,0,a)
    if(flag){
      detail(true)
      pin(x-Math.sin(a)*d*.43,h+d*.43,push+.005,n)
      detail(false)
    }
  }
  if(v===0){
    // Film close-up at 00:58. Keep the class heading on one board only.
    paper(403,-.021,1.624,.579,.25,-.028)
    for(const [n,x,y]of [
      [1,-.331,1.919],[4,-.185,1.862],[5,.042,1.935],[3,.239,1.866],[9,.36,1.946],
      [7,-.35,1.662],[10,-.31,1.455],[6,.333,1.682],[0,.31,1.486],[2,.359,1.328],
      [8,-.159,1.374],[12,.092,1.332],[14,-.361,1.212],[11,.286,1.031],
      [15,-.322,.966],[13,-.012,.947]
    ])paper(409+n,x,y,.141+(n%3)*.017,.129+(n%2)*.016,.173*Math.sin(5*n+3),.071)
    paper(425,-.096,1.136,.214,.223,.045,.074)
    paper(426,.093,1.125,.205,.222,-.079,.085)
  }else{
    const style=(v+1)%3
    paper(403+v,0,1.929,.514,.196,0)
    if(style===0){
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)
        paper(425+(j*3+k+v)%8,(k-1)*.272,1.637-j*.302,.234,.263,.028*Math.sin(k*3+j))
    }else if(style===1){
      for(let j=0;j<4;j++){
        const s=j%2?1:-1
        paper(425+(v*3+j)%8,s*.196,1.589-Math.floor(j/2)*.492,.343,.381,s*.083)
        paper(409+(v*2+j*5)%16,s*.302,1.399-Math.floor(j/2)*.492,.179,.134,s*-.143,.076)
      }
    }else{
      paper(425+v,-.145,1.526,.486,.519,.027)
      for(let j=0;j<3;j++){
        paper(409+(v+j*3)%16,.263,1.696-j*.189,.249,.143,.059*(j-1))
        paper(425+(j+v)%8,(j-1)*.274,1.033,.24,.309,.073*(1-j))
      }
    }
  }
  // Thin magazine file and a sheaf of folded papers on the free right
  // side of the top shelf. No geometry extends past the two shelf lips.
  const c=['#305c67','#b16945','#516879','#795245','#688274','#758d9b'][v]
  box(c,.292,.528,.192,.234,.205,.224,2)
  box('#f1ead8',.292,.562,.308,.163,.055,.01,7)
  for(let j=0;j<4;j++){
    const h=.061+.012*((j+v)%4)
    box(j%2?'#faf4e5':'#ced7d5',.292,.624+h*.5,.118+j*.039,.212,h,.031,7)
  }
  box('#a8875e',0,.736,.198,.916,.009,.303)

}
