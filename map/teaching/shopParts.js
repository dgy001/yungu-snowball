import {storeSigns} from './shopPrints.js'
import * as T from 'three'
import {shopUnits,shopCeiling,shopFront} from './shopPlan.js'
import {rack,shopDisplay,cases,cotton} from './shopCloth.js'
const steel='#373d42',ivory='#f6f3e8',bamboo='#c9985b'
const cylinder=new T.CylinderGeometry(.5,.5,1,14)
const page=new T.PlaneGeometry()
export const shopTypes=new Set([...Object.keys(shopUnits),'shopRoof','shopTrack','shopFrame','shopBoard'])
export function shopOverhead(stage){
  for(const [x,z,u,w]of shopCeiling){
    if(w-z<.09)continue
    const bands=Math.round((w-z)/1.244)
    const d=(w-z)/bands
    for(let i=0;i<bands;i++)stage('shopRoof',0,(x+u)/2,3.476,z+(i+.5)*d,0,1,u-x,d)
  }
  for(const z of [-105.13,-103.355,-101.58,-99.805]){
    const a=z> -100.78?5.69:4.49
    const dx=(10.47-a)/3
    for(let i=0;i<3;i++)stage('shopTrack',i%2,a+(i+.5)*dx,3.475,z,0,1,dx/2.199)
  }
  stage('shopFrame',0,shopFront.x,0,shopFront.split,0)
  for(const [a,b,c,d]of shopCeiling)
    stage('shopBoard',0,(a+c)*.5,0,(b+d)*.5,0,1,c-a+.001,d-b+.001)
}
export function storeParts(k,v,kit){
  const {box,tube,part,rounded,detail}=kit
  if(k==='shopCase')return cases(v,kit)
  if(k==='shopForm'||k==='shopJunior')return shopDisplay(k,v,kit)
  if(k==='shopSmall'||k==='shopRail')return rack(k,v,kit)
  if(k==='shopCounter'){
    box('#ada590',0,.07,0,.548,.129,1.119)
    box('#e9e5d5',0,.519,0,.592,.916,1.201)
    box('#faf6ed',0,1.009,0,.664,.055,1.248)
    box('#d4b886',.297,.742,0,.02,.029,1.199,1)
    box('#cfba9b',.301,.535,-.344,.02,.903,.016,1)
    part(rounded,steel,0,1.055,.161,.23,.042,.279,5)
    box(steel,.026,1.164,.161,.063,.207,.084,5)
    part(rounded,steel,-.038,1.241,.161,.058,.252,.422,5,0,0,-.117)
    box('#719aa2',-.067,1.241,.161,.009,.221,.399,7,0,0,-.117)
    detail(true)
    part(rounded,'#d3d0c6',.04,1.103,-.215,.209,.138,.114)
    box(steel,.035,1.173,-.215,.123,.007,.006)
    box(ivory,.035,1.216,-.216,.103,.093,.004)
    box('#ddb963',.298,.972,0,.006,.012,1.164,3)
  }else if(k==='shopGift'){
    box('#ad804e',0,1.091,.109,1.72,2.182,.062,1)
    for(const side of [-1,1])box('#fff1ba',side*.839,1.128,.073,.027,2.025,.027,3)
    for(let i=0;i<4;i++){
      const y=.162+i*.494
      box(ivory,0,y,0,1.656,.032,.284)
      if(i===3){
        for(let k=-1;k<=1;k++){
          box('#295fa0',k*.484,y+.19,0,.318,.34,.146,7)
          box('#eff4ee',k*.484,y+.188,-.076,.139,.036,.008)
        }
      }else for(let j=0;j<7;j++){
        const x=(j-3)*.214,col=cotton[(j*3+i*5)%10]
        if(i===2) {
          box(col,x,y+.131,0,.162,.231,.089,7)
          part(page,'white',x,y+.131,-.047,.153,.214,1,232+j,0,Math.PI)
        }else{
          tube(col,x,y+.147,0,.123,.264,7)
          tube('#ced1cb',x,y+.301,0,.12,.055,5)
          tube(ivory,x,y+.215,0,.125,.021,7)
        }
      }
    }
  }else if(k==='shopChange'){
    box('#e8dac2',0,1.183,.516,1.25,2.359,.042)
    for(const s of [-1,1])box(ivory,s*.599,1.183,0,.053,2.359,1.073)
    box('#d9ccb6',0,2.317,0,1.25,.113,1.082)
    box('#726756',0,2.188,-.438,1.196,.023,.031,5)
    for(let j=0;j<19;j++){
      const x=-.536+j*.059
      const z=-.439+Math.sin(j*1.53+v*.73)*.034
      part(cylinder,['#aaa08c','#c7bdab','#b9ae9c','#9c927f'][(j+v)%4],x,1.136,z,.087,2.047,.102,2)
      box('#c1b49f',x,2.157,z,.021,.067,.023,5)
    }
    box('#6f593c',0,2.308,-.546,.252,.085,.013,5)

  }else if(k==='shopBoard'){
    box('#c4af92',0,-.046,0,1,.102,1,47)
  }else if(k==='shopRoof'){
    box('#51493c',0,.198,0,1,.098,1)
    for(let i=0;i<8;i++){
      const z=(i+.5)/8-.5
      box('#c99559',0,.079,z,1,.158,.053,1)
      box('#e6b979',0,.005,z,1,.014,.054,1)
    }
  }else if(k==='shopTrack'){
    box('#333432',0,.026,0,2.199,.083,.061,5)
    for(const s of [-1,1]){
      const x=s*.649
      tube('#474541',x,-.037,0,.025,.079,5)
      part(cylinder,'#302f2e',x,-.132,0,.093,.151,.093,5,.142*s)
      part(cylinder,'#fff2c5',x,-.208,-s*.011,.083,.016,.083,3,.142*s)
    }
    if(v){
      box('#533f2b',0,.026,.321,1.384,.068,.103)
      box('#fff1cc',0,-.011,.321,1.337,.015,.083,3)
    }
  }else if(k==='shopFrame'){
    const {left:l,split:m,right:r,head:t,top:h}=shopFront
    const a=l-m,b=r-m
    for(const z of [a+.035,0,b-.035])box(steel,0,h/2,z,.097,h,.077,5)
    for(const y of [t,h-.028])box(steel,0,y,(b+a)/2,.097,.078,b-a,5)
    box(steel,0,.041,b*.5,.095,.079,b,5)
    box('#354a5e',0,(t+h)/2,(b+a)/2,.044,h-t-.02,b-a,5)
    // Interior jamb returns cap the gap between the window and the columns.
    box('#e5ddc9',-.006,1.771,b+.061,.12,3.546,.141)
    box('#dccfb5',-.01,3.559,(a+b)*.5,.136,.149,b-a+.04)
    for(const z of [a+.04,-.04]){
      for(const y of [.048,t-.061])box(steel,-.457,y,z,.97,.061,.046,5)
      box(steel,-.916,t/2,z,.056,t-.087,.048,5)
      const side=z< -1?.053:-.053
      box('#99947e',-.831,1.129,z+side,.031,.219,.034,5)
    }
    // A short self-supporting return with a recessed screen. Both ends of
    // the main track are capped. No new wall across the shared passage.
    box('#dfc9a3',0,h*.5,a-.94,.117,h,1.87,1)
    box(steel,.067,h*.5,a-1.86,.048,h,.034,5)
    box(steel,.083,1.763,a-.883,.066,.71,1.195,5)

    box('#376046',.063,.487,a-.883,.042,.148,.372)
    box('#78eda5',.086,.487,a-.888,.013,.034,.204,3)
    box('#b48047',0,h+.112,(a+b-1.865)/2,.177,.184,b-a+1.881,1)
    box('#fff0bb',.091,h+.059,(a+b-1.865)/2,.018,.019,b-a+1.83,3)
    for(const z of [a-1.813,a+.032,.052,b-.054])
      box('#5a554a',0,4.63,z,.043,1.97,.043,5)
  }
}
// A fixed shop window and two fully open leaves. No environment map or
// rear projection: through the glass the viewer sees the actual garments.
export function shopGlass(scene){
  const {x,left:l,split:m,right:r,head:t}=shopFront
  const g=new T.Group()
  const glass=new T.MeshStandardMaterial({color:0xa4cbd2,roughness:.21,transparent:true,
    opacity:.117,depthWrite:false,side:T.DoubleSide})
  function pane(x,z,w,a){
    const p=new T.Mesh(new T.PlaneGeometry(w,t-.116),glass)
    p.position.set(x,t/2,z);p.rotation.y=a
    g.add(p)
  }
  pane(x,(m+r)*.5,r-m-.073,Math.PI/2)
  for(const z of [l+.04,m-.04])pane(x-.473,z,.894,0)
  storeSigns(g)
  scene.add(g)
  return g
}
