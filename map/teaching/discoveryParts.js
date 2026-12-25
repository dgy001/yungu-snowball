import * as T from 'three'
const pulley=new T.CylinderGeometry(.5,.5,1,24).rotateZ(Math.PI/2)
const wheel=new T.CylinderGeometry(.5,.5,1,12).rotateX(Math.PI/2)
const white='#f3f0e8',steel='#b6bdbb',tires='#393937',yellow='#ffc018',aqua='#3cb7b2',oak='#df9b4d'
export const discoveryTypes=new Set(['mapleBench','powerReel','experimentCart','demoTable','sampleCase','natureBox'])
export function discoveryParts(type,{box,tube,part,rounded,detail}){
  if(type==='mapleBench'||type==='demoTable'){
    const big=type==='mapleBench'
    const w=big?1.024:.72,d=big?1.907:1.486,h=big?.766:.835
    part(rounded,'#bd8044',0,h-.034,0,w,.068,d,1)
    box('#ebb169',0,h-.012,0,w-.003,.024,d-.002,1)
    for(const a of [-1,1]){
      box(white,a*(w/2-.08),h-.092,0,.039,.081,d-.132,5)
      for(const b of [-1,1]){
        const x=a*(w/2-.069),z=b*(d/2-.079)
        box(white,x,(h-.056)/2,z,.042,h-.057,.042)
        box(tires,x,.023,z,.045,.046,.045)
        if(!big)continue
        const u=.706*a,v=.461*b
        part(rounded,'#f2f1e9',u,.431,v,.329,.052,.333)
        for(const i of [-1,1]){
          for(const j of [-1,1]){
            const f=u+i*.13,g=v+j*.128
            box(white,f,.203,g,.029,.411,.029)
            box('#6a6963',f,.014,g,.034,.024,.034)
          }
          box(white,u,.101,v+i*.128,.26,.021,.021)
        }
      }
    }
    if(!big){
      box('#e3e2d9',-.283,.472,0,.024,.534,1.315)
      box('#eeaa52',-.298,.627,0,.019,.204,1.314,1)
      box('#dce1dc',.01,.967,0,.053,.258,.451,0,0,0,-.156)
      box('#454c50',.037,.967,0,.012,.232,.428,0,0,0,-.156)
      box('#dbdbd6',.139,.848,0,.277,.018,.451,5)
      return
    }
    // Clamp, bulb and leads on a small shared circuit board.
    detail(true)
    box('#557d83',-.059,.783,.49,.343,.026,.261)
    box('#344148',-.049,.817,.52,.044,.046,.13)
    tube(steel,.042,.824,.539,.057,.072,5)
    part(rounded,'#eae4c4',.042,.882,.539,.073,.087,.072,7)
    for(const s of [-1,1]){
      tube('#be5942',s*.132-.059,.811,.39,.023,.03)
      box(s===1?'#43434a':'#c34323',s*.132-.059,.805,.421,.006,.009,.058)
    }
    box('#fefff9',.152,.77,-.451,.285,.008,.414,0,0,.068)
    box('#5a937d',.152,.775,-.325,.237,.002,.037,0,0,.068)
  }else if(type==='powerReel'){
    // The long cord is deliberately offset towards the edge of the spool.
    box('#474944',0,3.452,0,.225,.027,.191,5)
    for(const s of [-1,1]){
      box('#53565a',.061*s,3.335,0,.022,.234,.052,5)
      part(pulley,'#1657b4',s*.067,3.218,0,.048,.309,.309)
      part(pulley,'#103c77',s*.094,3.218,0,.011,.231,.231)
      part(pulley,yellow,s*.102,3.218,0,.012,.154,.154)
      part(pulley,'#f1a410',s*.112,3.218,0,.008,.113,.113)
    }
    part(pulley,'#134685',0,3.218,0,.105,.269,.269)
    tube(yellow,0,2.708,.086,.019,.823)
    tube(tires,0,2.315,.086,.027,.086)
    part(rounded,'#fcac16',0,2.206,.086,.08,.216,.082)
    part(pulley,'#82551b',.041,2.18,.086,.016,.047,.047)
    detail(true)
    for(let i=0;i<4;i++)part(pulley,'#3371b8',.107,3.218+.127*Math.sin(i*1.571),.127*Math.cos(i*1.571),.01,.024,.024)
  }else if(type==='experimentCart'){
    for(const s of [-1,1])for(const u of [-1,1]){
      tube(steel,.167*s,.473,.294*u,.027,.821,5)
      part(wheel,tires,.167*s,.047,.294*u,.088,.088,.032)
    }
    for(const h of [.152,.474,.805]){
      part(rounded,aqua,0,h,0,.422,.071,.703)
      box('#267e80',0,h+.037,0,.378,.005,.657)
      for(const s of [-1,1]){
        box(aqua,.2*s,h+.048,0,.022,.074,.662)
        box(aqua,0,h+.05,.332*s,.407,.062,.02)
      }
      for(let j=0;j<3;j++){
        tube(['#f2e9ce','#e3b982','#84c7bc'][j],.071,h+.113,(j-1)*.173,.098,.134)
        tube('#dee3df',.071,h+.189,(j-1)*.173,.073,.027)
      }
    }
  }else{
    const low=type==='natureBox',w=low?.477:.568,d=low?1.625:1.246,h=low?.771:2.073
    box('#a47a4b',0,.037,0,w-.096,.072,d-.069,1)
    box('#b38959',-w/2+.014,h*.5,0,.028,h,d,1)
    for(const s of [-1,1])box('#d7af7a',0,h*.5,d*s*.489,w,h,.027,1)
    if(!low)for(const s of [-1,1]){
      box('#e5ddd0',.015,.423,d*s*.245,w-.041,.727,d*.485,7)
      box('#89887e',w*.5,.678,s*.081,.027,.018,.106,5)
    }
    const rows=low?2:4
    for(let j=0;j<=rows;j++){
      const y=(low?.073:.807)+(h-(low?.084:.818))*j/rows
      box(oak,0,y,0,w,.03,d,1)
      if(j===rows)break
      if(j%2===0){
        for(const k of [-1,0,1]){
          const z=k*d*.301
          part(rounded,['#a4c6c1','#d69b55','#ded8c9'][k+1],.043,y+.113,z,w*.7,.196,d*.273,2)
          box('#f7f3e8',.048+w*.35,y+.131,z,.009,.053,.137)
        }
      }else for(let k=0;k<6;k++){
        const z=(k-2.5)*d*.147
        tube(['#aa663c','#5b968d','#ddd5b3'][k%3],.091,y+.113,z,.114,.194,7)
        tube('#6b5949',.091,y+.225,z,.094,.034,5)
      }
    }
  }
}
