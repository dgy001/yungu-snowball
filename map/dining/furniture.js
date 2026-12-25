import {BufferGeometry,Float32BufferAttribute} from 'three'
import {cedar} from '../grounds/gardenCraft.js'
import {piers,screens,seatZ,seatWidth,boothX,returnX,returnScale,returnZ,windows} from './hallPlan.js'

// A turned-up rim in real metres. A scaled cube made all four corners
// disappear at the player's eye height. Share the profile between settings.
export function makeTray(){
  const xyz=[],idx=[],n=16
  const ring=(width,depth,y,r)=>{
    for(let i=0;i<n;i++){
      const c=i>>2,a=(c+(i%4)/3)*.5*Math.PI
      xyz.push((c===0||c===3?1:-1)*(width*.5-r)+r*Math.cos(a),y,
        (c<2?1:-1)*(depth*.5-r)+r*Math.sin(a))
    }
  }
  ring(.444,.288,.001,.034)
  ring(.482,.323,.021,.046)
  ring(.467,.309,.024,.04)
  ring(.441,.282,.009,.028)
  for(let i=0;i<3*n;i++){
    const j=i%n===n-1?i+1-n:i+1
    idx.push(i,i+n,j,j,i+n,j+n)
  }
  for(let i=1;i<n-1;i++)idx.push(0,i,i+1,3*n,3*n+i+1,3*n+i)
  const g=new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const ash='#e7c291',walnut='#946642',ivory='#f2e7d8',bronze='#866347'
const alloy='#adb2ac',steel='#686e6e',ink='#3b3934',shade='#332c27'
function columns({part,unit,origin,satin,lit}){
  for(const {x,z,dark,depth}of piers)for(let face=0;face<4;face++){
    // Local +Z always faces the aisle.
    origin(x,0,z,-Math.PI*face/2)
    const d=face%2?.4:depth
    const box=(color,x,y,dz,w,h,b,m)=>part(unit,color,x,y,d+dz,w,h,b,0,0,0,m)
    if(dark){
      box('#927659',0,.065,.002,.78,.069,.009,satin)
      for(const s of [-1,1])box('#8b7555',s*.376,1.813,.002,.008,3.427,.008,satin)
    }
    box(shade,0,1.944,.015,.224,.146,.043,satin)
    box(dark?'#473c34':'#b29a78',0,1.946,.056,.207,.111,.079,satin)
    for(const s of [-1,1]){
      box('#ffeece',0,1.946+s*.055,.051,.193,.013,.074,lit)
      box('#e7c698',0,1.946+s*.038,.096,.193,.004,.005,satin)
    }
  }
}
function dividers({part,unit,round,origin,satin}){
  const oak=cedar()
  for(const {x,z,a,b} of screens){
    origin(x,0,z)
    const w=b-a, count=Math.ceil(w/1.32)
    // A recessed dark plinth, flush veneer panels and a rolled solid cap.
    part(unit,'#564233',0,.047,0,w,.094,.133)
    part(unit,'#745439',0,.535,0,w,.896,.16)
    for(let j=0;j<count;j++){
      const c=['#ba905f','#bf9667','#bc9363'][(j+count)%3]
      part(unit,c,((j+.5)/count-.5)*w,.549,0,w/count-.006,.886,.177,0,0,0,oak)
    }
    part(unit,'#8e6d46',0,.101,0,w,.018,.182,0,0,0,satin)
    part(unit,'#77523a',0,1.006,0,w,.028,.178)
    part(round,'#dbb581',0,1.04,0,w,.048,.206,0,0,0,oak)
    for(const end of [-1,1])
      part(unit,'#be935f',end*(w/2-.012),.55,0,.024,.911,.182,0,0,0,oak)
  }
}
function windowSeats({part,unit,round,tube,origin,satin,cup,linen}){
  for(const [n,x]of boothX.entries()){
    origin(x,0,seatZ)
    for(const s of [-1,1]){
      const a=s*.831
      part(unit,'#684e3a',a,.067,0,.529,.126,.56)
      part(unit,walnut,a,.259,0,.608,.294,seatWidth)
      part(unit,ash,a,.262,.321,.606,.269,.012)
      part(unit,'#8a6f54',a,.395,0,.614,.027,.643)
      part(unit,'#bb905b',s*1.11,.724,0,.064,.737,.637)
      part(round,'#c2a580',a,.439,0,.589,.096,.631,0,0,0,linen)
      part(round,'#e1ccb0',a,.468,0,.579,.055,.624,0,0,0,linen)
      part(round,'#c1a888',s*1.015,.773,0,.148,.654,.635,0,0,-s*.079,linen)
      part(round,'#e2d2ba',s*.968,.787,0,.089,.611,.618,0,0,-s*.08,linen)
      part(unit,bronze,s*1.109,1.086,0,.068,.016,.631)
      for(const k of [-1,1])part(unit,'#cdb79c',s*.924,.782,k*.243,.006,.503,.005,0,0,-s*.08,linen)
    }
    part(unit,'#655c52',0,.021,0,.459,.034,.448,0,0,0,satin)
    part(tube,'#b5a692',0,.363,0,.055,.683,.055,0,0,0,satin)
    part(unit,walnut,0,.709,0,.756,.047,.613)
    part(round,'#f3d5a6',0,.742,0,.758,.026,.611)
    part(unit,ivory,0,.756,-.17,.277,.003,.186)
    part(unit,'#b58f5b',0,.76,-.171,.002,.002,.178)
    if(n%2===0)cup(.177,.756,.129,n===2?'#518f8e':ivory)
  }
}
function collection({part,unit,origin,satin,lit}){
  for(const [x,z,w] of [[89.842,-98.084,4.511],[95.485,-98.074,2.176]]){
    origin(x,0,z,.001945)
    part(unit,'#50443b',0,1.529,0,w,1.214,.054)
    part(unit,'#b6976b',0,2.142,.021,w,.012,.017,0,0,0,satin)
    part(unit,'#faddac',0,2.115,.029,w-.045,.011,.01,0,0,0,lit)
  }
  for(const [i,x]of returnX.entries()){
    origin(x,0,returnZ+.375,.0019446)
    const b=(c,u,y,z,w,h,d,m=satin)=>part(unit,c,u*returnScale(x),y,z,w*returnScale(x),h,d,0,0,0,m)
    // Follow the four existing dark cabinets. Keep the hinges and
    // the original tray guides. A deposited tray rests on the rollers.
    b(steel,0,1.329,-.347,1.544,.021,.612)
    b('#81705b',0,1.303,.008,1.437,.046,.045)
    b('#251f1b',0,1.044,.008,1.259,.346,.021)
    b('#161512',0,1.02,.021,1.175,.245,.019)
    for(let k=0;k<5;k++)b('#514e46',0,.911+k*.023,.035,1.164-k*.041,.009,.012)
    b('#8e8478',0,1.156,.036,1.142,.007,.013)
    for(const s of [-1,1]){
      b(alloy,s*.625,1.059,.035,.03,.422,.065)
      b('#44453e',s*.301,.458,-.069,.567,.622,.036)
      b(alloy,s*.301,.704,-.038,.225,.025,.027)
      b('#88745c',s*.302,.784,-.038,.595,.008,.009)
    }
    b(alloy,0,.874,.034,1.321,.046,.127)
    for(let k=0;k<4;k++)b(k===3?'#e2dfd1':'#858780',0,.899,.084-k*.024,1.21,.017,.019)
    b('#e1e4dc',0,1.217,.037,1.308,.031,.045)
    b('#ffefd0',0,1.194,.031,1.161,.009,.012,lit)
    b(i===3?'#fcc973':'#8dd2a4',-.655,1.268,.047,.046,.017,.009,lit)
    if(i===2){
      b('#433d35',.254,.923,.058,.443,.023,.097)
      b('#685d50',.254,.937,.101,.467,.013,.019)
    }
  }
}
const colours=[['#9b4a26','#de7832','#9d381a'],['#4e6429','#89a441','#54732d'],
  ['#be7931','#ffc25c','#ef9b4e'],['#d4bd8c','#fff1ce','#eed9b2']]

function kitchen({part,unit,round,tube,shade:cone,origin,satin,lit}){
  for(const [i,{x,z,width:w}]of windows.entries()){
    origin(x,0,z,.0019446)
    const box=(c,u,y,v,a,b,d,m=satin)=>part(unit,c,u,y,v,a,b,d,0,0,0,m)
    box('#5d5851',0,.976,0,w-.029,.024,.46)
    box(alloy,0,1.04,0,w,.115,.478)
    box('#837e72',0,1.043,-.241,w-.029,.066,.012)
    box('#efe8d4',0,1.088,-.243,w,.013,.014)
    box('#b3b6aa',0,1.101,0,w+.008,.019,.481)
    for(const s of [-1,1]){
      box(steel,w*.486*s,1.441,.133,.029,.674,.029)
      box(alloy,w*.486*s,1.449,.119,.02,.672,.009)
      box(ink,w*.486*s,1.133,.133,.063,.062,.066)
      box(alloy,s*.23,1.892,0,.024,.172,.033)
      box('#e9bc7a',s*.23,1.835,-.145,.011,.056,.018)
    }
    // Heat lamps hanging from the original hood, above the serving pans.
    box(steel,0,1.824,0,w,.078,.319)
    box('#9c774c',0,1.793,-.159,w,.019,.021)
    box('#ffdd99',0,1.778,.004,w-.057,.016,.279,lit)
    const a=(w-.064)/4
    const side=i%2?1:-1
    for(let j=0;j<4;j++){
      const u=(j-1.5)*a
      if(j===(side===1?0:3)){
        box(steel,u,1.113,-.04,a-.031,.011,.375)
        continue
      }
      const palette=colours[(j+i)%4]
      box('#51524c',u,1.112,0,a-.032,.012,.418)
      box(palette[0],u,1.12,0,a-.056,.009,.389)
      if((i+j*2)%7<2){
        box('#c5c5b8',u,1.136,0,a-.039,.032,.398)
        box('#8c8a7d',u,1.164,0,.09,.033,.024)
        box('#ddddce',u,1.183,0,.134,.016,.037)
      }else{
        for(let b=0;b<9;b++){
          part(unit,palette[b%3],u+((b%3)-1)*.104,1.126+.009*(b%5),
            (Math.floor(b/3)-1)*.113,.117,.039,.094,b*.47,.21*Math.sin(j+b),.19*Math.cos(i+b))
        }
        part(unit,alloy,u+.019,1.201,.062,.017,.271,.016,0,.59,.17,satin)
        part(unit,'#563c29',u-.009,1.312,.136,.022,.097,.023,0,.59,.17)
      }
      box(i%2?'#ffb852':'#ffe08f',u,1.043,-.251,.016,.014,.008,lit)
      box('#fcf2ce',u+.049,1.045,-.253,.057,.029,.009)
    }
    // Plates rest on the unused heated well cover, clear of the food.
    const u=-side*a*1.5
    for(let k=0;k<5+i%4;k++){
      part(tube,'#c8beaa',u,1.127+k*.019,-.056,.124,.017,.124,0,0,0,satin)
      part(tube,ivory,u,1.135+k*.019,-.056,.128,.012,.128,0,0,0,satin)
    }
    if(i%3===0){
      part(tube,'#4a3823',side*w*.304,1.737,.015,.135,.052,.135,0,0,0,satin)
      part(cone,'#b0753c',side*w*.304,1.665,.015,.139,.133,.139,0,0,0,satin)
      part(tube,'#ffe59a',side*w*.304,1.599,.015,.137,.013,.137,0,0,0,lit)
    }
  }
  origin(103.87,1.93,-78.504,.0019446)
  part(unit,'#755335',0,0,0,3.692,1.571,.053,0,0,0,satin)
  part(unit,'#cec1a0',0,0,-.025,3.641,1.522,.033)
}
export function serveHall(kit){
  columns(kit)
  dividers(kit)
  windowSeats(kit)
  collection(kit)
  kitchen(kit)
}
