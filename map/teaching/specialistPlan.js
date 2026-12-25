// The film shows 1:41–1:48 science, 1:49–1:59 movement, 4:00–4:10 music.
// Local keys are geometry references only. The fourth-floor corner has two
// banks of six north panes, six west panes and a pair of corridors to the
// south. Its openings and 90 cm sills follow the model even in the dance fit.
import {blackBoxBounds,blackBoxItems,blackBoxVolumes,rigRows,rigStart,rigEnd} from './blackBoxPlan.js'
import {local,stories} from './washPlan.js'
import {volume} from './storage.js'
export const specialistRooms=new Map()
function room(key,role,bounds,soffit){
  const r={key,role,bounds,soffit,y:stories[Math.floor(key/1000)],items:[]}
  specialistRooms.set(key,r)
  return (...a)=>r.items.push(a)
}
const theatre=room(3022,'blackBox',blackBoxBounds,4.078)
for(const row of blackBoxItems)theatre(...row)
const dance=room(3150,'movement',[50.716,-216.224,72.045,-205.666],5.12)
// Do not cover sidelights or the two double doors. The mirrored panels are
// split by actual jambs. The two rows of barres sit 35 cm in front of them.
dance('balletGlass',53.53,-205.665,3,4.42)
dance('balletGlass',64.34,-205.651,3,7.93)
dance('balletGlass',72.027,-211.81,2,8.13)
dance('balletGlass',69.43,-216.203,1,3.86)
for(const [x,z,q,n] of [[53.53,-205.666,3,2],[64.34,-205.663,3,4],[72.027,-211.81,2,4]]){
  for(let i=0;i<n;i++){
    const [a,b]=local(x,z,q,.345,(i+.5-n*.5)*1.864)
    dance('doubleBar',a,b,q)
  }
}
// The two oak doors are recessed from the south wall. Keep both leaves
// at 90 degrees. The first pair faces out to clear both side openings.
dance('vestibule',57.997,-203.967,1,1.728)
dance('vestibule',70.518,-202.847,3,1.428)
dance('studioDisplay',52.05,-214.94,0)
dance('stageAmp',71.376,-207.214,3)
for(const x of [51.97,58.377,60.49,66.763])dance('drape',x,-216.006,1,1.098)
for(const z of [-214.94,-208.99])dance('drape',50.944,z,0,1.156)

const music=room(3153,'ensemble',[59.77,-186.132,69.292,-173.805],3.484)
music('vestibule',59.634,-184.366,0,1.428)
music('vestibule',59.616,-175.067,0,1.428)
music('acousticPiano',68.871,-182.954,2)
music('portableKeys',68.755,-179.82,2)
music('portableKeys',68.755,-177.882,2)
music('mallet',62.103,-175.04,1)
music('drumKit',67.535,-175.13,3)
music('stageAmp',68.673,-185.235,2)
music('scoreWall',65.34,-186.063,1)
music('scoreRack',61.04,-185.765,1)
music('scoreRack',62.283,-185.765,1)
music('stringRack',65.312,-174.303,3)
for(const [x,z]of [[62.52,-182.64],[65.65,-182.64],[62.52,-178.62],[65.65,-178.62]]){
  music('rehearsal',x,z,3)
}
for(const [x,z,q]of [[67.284,-183.89,2],[66.8,-181.35,2],[61.208,-181.32,0],[61.208,-177.18,0],[63.846,-175.22,3]]){
  music('score',x,z,q)
}
for(const z of [-185.677,-181.935,-180.927,-174.35])music('drape',69.112,z,2,.787)

const lab=room(15,'discovery',[30.128,-211.61,42.427,-203.048],3.464)
for(const x of [33.531,36.365,39.211])for(const z of [-209.114,-205.528]){
  lab('mapleBench',x,z,0)
  lab('powerReel',x,z,0)
}
lab('experimentCart',32.097,-207.39,0)
lab('demoTable',31.017,-208.544,0)
lab('scoreWall',30.178,-207.361,0)
for(const z of [-209.753,-208.507,-207.261,-206.015,-204.769])lab('sampleCase',41.949,z,2)
for(const x of [35.61,37.235,38.86])lab('natureBox',x,-203.358,3)
for(const x of [34.987,39.606])lab('drape',x,-203.222,3,.69)

// Local X depth, Z span and contact extent. Posts and optical panels have
// their own heights, so a throw below a screen or between rails passes.
export const instrumentSizes={
  doubleBar:[.34,1.864],studioDisplay:[.746,1.445],stageAmp:[.434,.592],
  acousticPiano:[1.38,1.587],portableKeys:[1.26,1.446],mallet:[.69,1.571],
  drumKit:[1.45,1.92],scoreRack:[.515,1.245],stringRack:[.757,1.732],
  rehearsal:[1.25,1.44],score:[.41,.604],mapleBench:[1.75,1.907],
  experimentCart:[.425,.706],demoTable:[.72,1.486],sampleCase:[.567,1.246],natureBox:[.477,1.625],
}
export function specialistVolumes(type,span,box) {
  const [w,d]=instrumentSizes[type]||[0,0]
  if(type==='vestibule'){
    const half=span/2
    for(const side of [-1,1]){
      const z=side*(half-.036)
      box(half*.5,z,half,.046,.016,.962)
      box(half*.5,z,half,.046,1.978,2.152)
      for(const x of [.067,half-.075])box(x,z,.132,.046,.945,1.983)
    }
  }
  if(type==='balletGlass')box(.024,0,.048,span,.03,2.786)
  if(type==='doubleBar'){
    for(const h of [.789,1.057])box(0,0,.052,d,h-.026,h+.026)
    for(const z of [-.755,.755]){
      box(0,z,.048,.048,0,1.047)
      box(0,z,.336,.066,0,.051)
    }
  }
  if(type==='studioDisplay'){
    box(0,0,.103,d,1.018,1.876)
    box(0,0,.12,.339,.129,1.09)
    box(0,0,.737,1.08,.058,.132)
  }
  if(type==='stageAmp')box(0,0,w,d,.014,.61)
  if(type==='scoreWall')box(0,0,.102,4.088,.774,2.249)
  if(type==='acousticPiano'||type==='portableKeys'){
    if(type==='acousticPiano')box(-.099,0,.432,d,.035,1.198)
    box(.025,0,.637,d,.64,.808)
    box(.15,0,.067,.668,.795,1.103)
    for(const z of [-.653,.653])box(.014,z,.481,.066,.025,.745)
    box(.771,0,.369,.683,.396,.476)
  }
  if(type==='mallet'||type==='rehearsal'||type==='demoTable'){
    const h=type==='mallet'?.907:type==='demoTable'?.835:.746
    const wx=type==='rehearsal'?.733:w
    box(0,0,wx,d,h-.079,h)
    for(const z of [d*.42,-d*.42])box(0,z,.07,.068,0,h-.042)
    if(type==='mallet')box(0,0,.411,1.46,.504,.863)
    if(type==='rehearsal')for(const z of [-.342,.342]){
      box(-.523,z,.4,.403,.414,.46)
      box(-.717,z,.052,.391,.458,.819)
    }
  }
  if(type==='drumKit'){
    box(.256,0,.512,.596,.018,.625)
    box(0,0,.556,1.291,.536,.903)
    for(const z of [-.688,.716])box(.097,z,.42,.439,.978,1.098)
    box(-.508,0,.34,.34,.41,.49)
  }
  if(type==='score'){
    box(0,0,.035,.035,.01,.943)
    box(0,0,.175,d,.826,1.185)
  }
  if(type==='scoreRack'||type==='stringRack'||type==='experimentCart'||type==='natureBox'||type==='sampleCase')
    box(0,0,w,d,.043,({scoreRack:1.543,stringRack:1.19,experimentCart:.885,natureBox:.771,sampleCase:2.073})[type])
  if(type==='mapleBench'){
    box(0,0,1.023,1.907,.688,.766)
    for(const u of [-1,1])for(const v of [-1,1]){
      box(u*.443,v*.875,.042,.042,0,.722)
      box(u*.706,v*.461,.322,.333,.414,.458)
    }
  }
  if(type==='powerReel'){
    box(0,0,.174,.313,3.056,3.468)
    box(0,.086,.077,.078,2.101,3.093)
  }
}
export function specialistSolids(){
  const out=[]
  for(const {role,items,y,soffit,bounds:[x,z,r,b]} of specialistRooms.values()){
    volume(out,(x+r)*.5,y,(z+b)*.5,0,0,0,r-x,b-z,soffit-.036,soffit+.143)
    if(role==='blackBox'){
      for(const u of rigRows)volume(out,u,y,(rigStart+rigEnd)*.5,0,0,0,.145,rigEnd-rigStart,3.215,3.321)
      for(const [type,a,c,q,span] of items)blackBoxVolumes(type,span,(...args)=>volume(out,a,y,c,q,...args))
      continue
    }
    for(const [type,a,c,q,span]of items)
      specialistVolumes(type,span,(...args)=>volume(out,a,y,c,q,...args))
  }
  return out
}
