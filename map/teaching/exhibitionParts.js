// The two directions of the drone pass show the same terraced display.
// The individual ceramic studies, landscape panels and assemblage are
// original stand-ins. Nothing is cut from an image of a student's work.
import * as T from 'three'
import {exhibits,atriumPanels} from './exhibitionPlan.js'
export const exhibitTypes=new Set(['atrSlats','atrPendant','atrPlinth','atrCeramic','atrArt','atrVane','atrWall'])
const types={plinth:'atrPlinth',panel:'atrArt',vane:'atrVane',ceramic:'atrCeramic'}
export function stageExhibition(stage,shadow){
  for(const [k,v,x,z,y,q,w,d,h] of exhibits){
    if(shadow)shadow(x,y,z,q,w,d)
    else stage(types[k],v,x,y,z,q,h,w,d)
  }
  if(shadow)return
  for(const [x,z,w,d]of atriumPanels)stage('atrSlats',0,x,9.586,z,0,1,w,d)
  // The underside of the return is a white soffit with downlights.
  for(const x of [60.412,63.269,66.124])stage('atrPendant',0,x,5.6,-199.726,0)
  stage('atrWall',0,62.6,2.172,-202.69,0)
}
const glaze=['#567684','#d7aa61','#529f99','#963d2a','#e5dbcd','#96b1b6','#815249','#24536a']
const pot=points=>new T.LatheGeometry(points.map(([x,y])=>new T.Vector2(x,y)),12)
const pots=[
  pot([[.11,0],[.14,.065],[.14,.12],[.24,.26],[.26,.46],[.237,.62],[.092,.786],[.088,.934],[.118,.98],[.119,1],[.074,1],[.064,.76],[0,.65]]),
  pot([[.15,0],[.163,.07],[.14,.16],[.306,.306],[.343,.5],[.33,.64],[.221,.815],[.22,.98],[.246,1],[.197,1],[.182,.76],[0,.614]]),
  pot([[.18,0],[.214,.032],[.208,.105],[.246,.186],[.257,.42],[.231,.736],[.14,.856],[.14,.956],[.188,1],[.102,1],[.1,.798],[0,.686]])
]
const disc=new T.CylinderGeometry(.5,.5,1,18)
const torso=new T.CylinderGeometry(.52,.392,1,7)
const sphere=new T.IcosahedronGeometry(.5,1)
const triangle=new T.CircleGeometry(.5,3,Math.PI/2)
const face=new T.PlaneGeometry()
const browns=['#392f2a','#805136','#b68353','#573c30']
const skies=['#d7ccbf','#426f90','#ec9961','#d1bc9d','#85b7b7','#38687b']
const coast=['#795359','#658683','#aa5042','#6f8c89','#32736e','#447f89']
function landscape({part,box},n,x,y,z,w,h){
  const c=n%6
  box(browns[n%4],x,y,z,w,h,.073,1)
  box('#faefda',x,y,z+.035,w*.956,h*.944,.014)
  const picture=(shape,col,u,v,b,d,deep,turn=0)=>part(shape,col,x+u*w,y+v*h,z+deep,w*b,h*d,.004,7,0,0,turn)
  picture(face,skies[c],0,.028,.841,.773,.045)
  part(disc,c%2?'#fee7a1':'#faefcd',x+(c<3?.147:-.233)*w,y+h*.207,z+.054,h*.187,.014,h*.187,0,Math.PI/2)
  picture(triangle,coast[c],-.12,-.094,.676,.644,.065)
  picture(triangle,c%2?'#28415a':'#4d5555',.152,-.172,.597,.491,.074)
  picture(face,c%2?'#83b9bc':'#f2d9aa',0,-.28,.839,.162,.08)
  for(let i=0;i<3;i++)picture(face,i%2?'#68868a':'#faf3de',.211-.125*i,-.229-.042*i,.135-i*.019,.022,.09)
}
export function exhibitionParts(k,v,kit){
  const {box,tube,part,detail}=kit
  if(k==='atrSlats'){
    box('#63482f',0,.25,0,1,.123,1,1)
    for(let i=0;i<14;i++){
      const z=(i+.5)/14-.5
      box('#c89561',0,.099,z,1,.196,.027,1)
      box('#e3b581',0,.006,z,1,.012,.028,1)
    }
    box('#504844',0,.043,0,.674,.088,.062,5)
    box('#fff1ce',0,-.003,0,.641,.019,.042,3)
  }else if(k==='atrPendant'){
    tube('#4b4a47',0,-.323,0,.013,.648,5)
    tube('#e4ded3',0,-.668,0,.097,.163,5)
    tube('#fff5c6',0,-.752,0,.076,.012,3)
  }else if(k==='atrVane'){
    // High-contrast, jointed sculpture on a metal plate. Local y=1 at cap.
    box('#4c4843',0,.021,0,.92,.042,.87,5)
    box('#242b31',0,.044,0,.735,.015,.716,5)
    const rib=(c,x,y,w,h,roll,z=0,d=.116)=>box(c,x,y,z,w,h,d,5,0,0,roll)
    rib('#363334',-.064,.334,.046,.588,-.03)
    rib('#b68f55',.064,.333,.03,.589,.025)
    part(torso,'#2c3436',.018,.724,.012,.483,.302,.438,5,0,.318)
    for(const [i,c] of ['#a5221c','#da562e','#dca345','#eedcb0'].entries())
      box(c,.098,.643-i*.114,.147,.092,.126,.073,2,0,.15,-.034)
    box('#0b7374',-.102,.493,.097,.14,.483,.116,5,0,-.26,.063)
    rib('#a98144',0,.766,.46,.023,0,.201,.032)
    rib('#ba9e6a',0,.694,.405,.017,0,.202,.032)
    part(sphere,'#34383a',0,.932,.002,.216,.144,.235,5)
    rib('#3f3435',-.337,.703,.082,.213,-.64)
    rib('#2a343a',.296,.71,.072,.221,.54)
    rib('#a8703e',.346,.598,.204,.025,-.392)
    part(torso,'#242a2f',.401,.573,.012,.156,.196,.161,5,0,.13,-1.586)
    rib('#ae7b4a',-.339,.598,.141,.028,.328)
  }else if(k==='atrWall'){
    landscape(kit,5,0,.309,0,.834,.632)
  }else if(k==='atrArt'){
    const count=[3,6,4,5,4][v]
    for(let i=0;i<count;i++){
      const n=(i*7+v*5)%13,x=(i+.5)/count-.5
      const h=n%3===0?.78:n%3===1?.916:.986
      box('#5d544a',x,.024,0,.933/count,.046,.645,1)
      box('#76533b',x,.276,-.17,.032,.513,.099,1,-.42)
      if(n%4<2){
        landscape(kit,n,x,.05+h*.462,.023,.946/count,h*.945)
      }else{
        box('#775546',x,h*.49,.031,.889/count,h*.94,.085,1)
        part(face,'white',x,h*.49,.084,.859/count,h*.907,1,n%4===2?312+n:110+(n+v)%8)
      }
    }
  }else{
    const base=k==='atrPlinth',n=base?[6,4,3][v]:[9,8,7,11][v]
    if(base){
      box('#e6e2d8',0,.524,0,.995,.952,.983)
      box('#a0998c',0,.087,0,.906,.174,.954)
      box('#fffaf1',0,.973,0,1,.059,1)
    }else box('#9a5e32',0,.018,0,.998,.036,.814,1)
    const f=base?1.003:.036
    for(let i=0;i<n;i++){
      const j=i+v*9+(base?1:0),a=j%3
      const h=(base?[.414,.421,.729][v]:.95)*(.652+.33*((i*19+v*3)%5)/4)
      const w=Math.min(1.024/n,base?[.08,.149,.181][v]:.191),d=base?[.26,.332,.32][v]:.843
      const x=(i+.5)/n-.5,z=(i%2-.5)*(base?.352:.152)
      part(pots[a],glaze[j%8],x,f,z,w,h,d,7)
      detail(true)
      const r=[.488,.635,.505][a]
      part(disc,j%2?'#d79c57':'#ebdebf',x,f+h*.337,z,w*r,.026,d*r,7)
      if(i%2)box('#f9f2d5',x,f+.017,.364,.641/n,.024,.125,0,.174)
      detail(false)
    }
  }
}
