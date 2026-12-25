import {residenceHeights} from './floors.js'

// The model has six copies of this kitchen, including the basin, fridge,
// microwave, overhead panel and four chairs around an empty centre.
// Fit the same furnishing group to each. Use the actual floor, not the
// closest one to eye height, so the room stays put when a player jumps.
export function suiteOffset(p){
  if(p.x<150||p.x>=235||p.z<10||p.z>71||p.y<4.94||p.y>24.9)return null
  const i=Math.min(6,Math.max(1,Math.floor((p.y-4.94)/3.36)+1))
  return residenceHeights[i]-residenceHeights[1]
}
// Shared kitchen. The end panel faces the wide door and the short stools
// slide under the overhang. Space for the original sink and fridge remains.
const x=208.44,z=56.978,h=5.163
const stools=[-.757,-.114,.525,1.165]
const island=2.616
export function pantryVolumes(){
  const result=[]
  function add(a,u,w,d,y1,y2){
    result.push({type:'collider',min:[x+a-w/2,h+y1,z+u-d/2],max:[x+a+w/2,h+y2,z+u+d/2]})
  }
  add(0,0,.83,island,.985,1.065)
  for(const s of [-1,1])add(0,s*1.273,.83,.069,0,.99)
  add(.21,0,.365,2.55,.072,1)
  for(const t of stools){
    add(-.466,t-.222,.389,.384,.639,.723)
    add(-.674,t-.222,.068,.355,.719,1.012)
  }
  // The table fits inside the four existing seats. Leave the space under
  // the disk open except for a single inset support.
  add(-1.602,1.063,.764,.764,.701,.742)
  add(-1.602,1.063,.083,.083,0,.708)
  for(const u of [-.662,.662])add(-.16,u,.088,1.057,2.314,2.399)
  add(1.314,-.037,.069,2.88,2.631,2.682)
  for(const u of [-.98,0,.98])add(1.314,u,.084,.084,2.475,2.647)
  add(1.518,2.386,.423,.772,.01,.706)
  for(const u of [-.928,-.377])add(2.013,u,.207,.326,1.25,1.699)
  return residenceHeights.slice(1).flatMap(y=>result.map(({min,max})=>{
    const lift=pt=>[pt[0],pt[1]+y-residenceHeights[1],pt[2]]
    return {type:'collider',min:lift(min),max:lift(max)}
  }))
}
export function pantry({origin,unit,round,tube,part,lit,satin,wood}){
  origin(x,h,z)
  const oak='#edb977',rim='#c48951',seat='#fffdf4',rail='#384045'
  const veneer=(color,...a)=>part(unit,color,...a,0,0,0,wood)
  veneer(oak,0,1.025,0,.83,.08,island)
  veneer('#edbe8b',0,1.064,0,.815,.006,island-.007)
  part(unit,rim,-.414,1.004,0,.006,.021,island)
  for(const s of [-1,1]) {
    veneer(oak,0,.499,s*1.273,.83,1,.069)
    part(unit,rim,-.004,.031,s*1.274,.791,.062,.071)
  }
  part(unit,'#936943',.202,.087,0,.29,.139,2.47)
  part(unit,'#bc905d',.21,.53,0,.365,.91,2.55)
  for(let j=-2;j<=2;j++)veneer('#dab181',.399,.56,j*.496,.02,.847,.49)
  part(tube,rail,-.096,.239,0,.018,2.55,.018,0,Math.PI/2,0,satin)
  for(const t of stools){
    const u=t-.222
    part(round,seat,-.466,.704,u,.403,.047,.4,-.016,0,.045)
    part(round,seat,-.675,.852,u,.049,.332,.402,0,0,.165)
    part(round,'#67554a',-.466,.737,u,.358,.024,.389)
    for(const s of [-1,1]){
      const d=u+s*.169
      for(const a of [-1,1])part(tube,rail,-.463+.152*a,.35,d,.011,.683,.011,0,0,.151*a,satin)
      part(unit,rail,-.463,.016,d,.421,.02,.022,0,0,0,satin)
    }
    part(unit,rail,-.286,.245,u,.022,.019,.344,0,0,0,satin)
  }

  // Two linear pendants above the existing breakfast bar. Its long axis
  // follows the bay, leaving the gap to the fridge and the service lights.
  for(const u of [-.662,.662]){
    for(const a of [-.395,.395]){
      part(unit,'#51483e',-.16,2.528,u+a,.014,.301,.014,0,0,0,satin)
    }
    part(unit,'#bbab90',-.16,2.366,u,.088,.066,1.057,0,0,0,satin)
    part(unit,'#ffefd6',-.16,2.324,u,.081,.019,1.04,0,0,0,lit)
  }
  // The four chairs belong to the survey and face one another. Use the
  // inscribed circle here, without moving the stools or the adjoining path.
  part(tube,'#5b5b52',-1.602,.026,1.063,.265,.038,.265,0,0,0,satin)
  part(tube,'#aaa798',-1.602,.365,1.063,.041,.682,.041,0,0,0,satin)
  part(tube,'#b88d5a',-1.602,.716,1.063,.385,.038,.385)
  part(tube,'#f6f1e1',-1.602,.737,1.063,.383,.011,.383)

  part(unit,'#414346',1.314,2.655,-.037,.069,.051,2.88)
  for(let j=-1;j<=1;j++){
    part(tube,'#363938',1.314,2.563,.98*j,.042,.162,.042)
    part(tube,'#fff3d5',1.314,2.479,.98*j,.034,.008,.034,0,0,0,lit)
  }
  // The pantry return is tangent to the curved facade, not axis-aligned.
  // Frame the original panels without clipping their far ends into the wall.
  origin(210.406,h,58.202,.0698)
  for(const a of [-.344,.344]){
    veneer('#bd6544',0,1.331,a,.034,2.514,.682)
    part(unit,'#833c2b',-.021,1.33,a-.34,.012,2.508,.009)
    part(unit,'#d18463',-.021,1.33,a+.34,.012,2.508,.009)
    part(unit,'#965139',-.019,.066,a,.014,.124,.68)
  }
  part(unit,'#5e4538',-.025,2.601,0,.035,.026,1.379)
  part(unit,'#dbd1c1',-.058,.026,0,.123,.043,1.381,0,0,0,satin)
  // Adjacent two-compartment sorting station seen at 02:36.
  origin(209.961,h,59.364,.0698)
  for(const a of [-.19,.19]){
    const accent=a<0?'#156343':'#404440'
    part(round,'#353735',0,.321,a,.361,.55,.361)
    part(unit,'#232623',-.065,.09,a,.281,.061,.337)
    part(unit,'#b0b2a8',-.203,.073,a,.049,.019,.124,0,0,0,satin)
    part(unit,accent,0,.595,a,.377,.059,.375)
    part(unit,accent,.13,.647,a,.114,.102,.373)
    part(unit,'#1f2221',-.037,.626,a,.163,.009,.243)
    part(unit,accent,-.18,.46,a,.013,.127,.217)
    for(let j=-1;j<=1;j++)part(unit,'#e4ecdb',-.189,.463,a+.051*j,.006,.064,.034)
  }
  // The wall behind the sink slopes about 70 mm per metre. Mount the
  // dispensers on the tile plane, with each nozzle over a basin.
  origin(210.555,h,56.284,.0698)
  for(const u of [-.276,.275]){
    part(round,'#777572',-.091,1.472,u,.184,.445,.316)
    part(unit,'#292c2b',-.183,1.52,u,.022,.278,.254)
    part(unit,'#cacccd',-.204,1.389,u,.075,.07,.175,0,0,0,satin)
    part(unit,'#6c736e',-.218,1.34,u,.044,.044,.051,0,0,0,satin)
    part(unit,'#97e0c7',-.197,1.608,u,.01,.022,.048,0,0,0,lit)
  }
  // Two clips behind the lights and a service conduit at the ceiling.
  part(unit,'#cec9b8',-.049,2.591,.117,.095,.084,2.767)
  for(const u of [-.276,.275]){
    part(unit,'#bac0b8',-.021,1.218,u,.047,.049,.078)
  }
}
