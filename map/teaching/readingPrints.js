// Small framed works on the short opaque backs, rather than a whole
// classroom board spanning two bays. These are original in-game prints.
import * as T from 'three'
const page=new T.PlaneGeometry()
export function readingPrint(v,{box,part,detail}){
  const oak='#deb888', lip='#b88753'
  box('#a77340',-.027,1.392,0,.04,1.56,1.358,1)
  box(['#28788a','#486494','#b46b45','#557867'][v%4],-.056,1.39,0,.028,1.49,1.32,2)
  for(const s of [-1,1]){
    box(oak,-.064,1.39,s*.662,.108,1.55,.032,1)
    box(oak,-.071,1.39+s*.753,0,.141,.044,1.361,1)
  }
  box(lip,-.119,2.123,0,.011,.063,1.316,1)
  box('#fff2d0',-.105,2.109,0,.05,.013,1.205,3)
  for(let j=0;j<2;j++){
    const z=(j-.5)*.592
    box('#67482f',-.084,1.517,z,.024,.753,.537,1)
    box('#fff9ed',-.099,1.517,z,.011,.718,.505)
    part(page,'#ffffff',-.106,1.517,z,.45,.61,1,110+(2*v+j)%8,0,-Math.PI/2)
    box('#e8ded2',-.079,1.035,z,.012,.051,.135)
  }
  detail(true)
  for(let j=0;j<9;j++){
    const z=-.523+j*.052,h=.142+.021*((j+v)%4)
    box(['#efc978','#eee7da','#ba815f','#608587','#273a5c'][j%5],-.104,.667+h/2,z,.079,h,.049)
    box('#e9e0c9',-.145,.701,z,.005,.024,.032)
  }
}
