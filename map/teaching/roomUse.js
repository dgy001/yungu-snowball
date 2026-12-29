import {sideBays} from './sideBays.js'
import {sideRooms,roomLights} from './alcoves.js'
// Fit-outs are estimates unless a location is already identified in the mesh.
// Local ids index surveyed geometry, not real school room numbers. Keep these
// choices in one place so that correcting a use changes the furniture, label,
// collision and navigation together. All rectangles are X/Z in metres.
export const changes=[]
export const infill=[]
function space(list,f,i,name,rect,items) {
  list.push([f,i,name,rect,items])
}
function work(f,i,rect,items,name='共享工位'){space(changes,f,i,name,rect,items)}
function fill(f,i,rect,items,name='讨论座'){space(infill,f,i,name,rect,items)}

// West row of small, individually accessed rooms. Window at the west end.
// Leave a continuous entry lane past the desks. These bays are only 4.2 m wide.
for(const [j,i] of [20,21,22,24,25,26,27].entries()){
  const z=-201.02+4.2*j
  const rect=[-7.95,z-1.97,-2.52,z+1.97]
  if(j===1||j===4){
    work(1,i,rect,[
      ['settee',-7.37,z,0],['tea',-6.18,z,0],
      ['lounge',-6.34,z-1.27,1],['lounge',-6.34,z+1.26,3],
      ['library',-4.16,z+1.69,3],['console',-4.14,z-1.69,1],
    ],'讨论座')
  }else{
    const s=j%2?1:-1
    work(1,i,rect,[
      ['island',-6.33,z+.22*s,0],['library',-4.4,z-s*1.675,s===1?1:3],
      [j%2?'bookCart':'console',(i===22||i===27)?-5.14:-4.13,z+1.596*s,s===1?3:1],
    ])
  }
}
// Short rooms at the end of the six-classroom run. Keep the door-end clear.
for(const [f,i,x,z] of [[0,34,53.18,-169.58],[1,38,53.09,-163.31],[2,44,53.09,-158.07]]){
  // The third-storey entrance faces west of the desk row. Set the
  // islands farther east, preserving both chair pull-outs and bookcases.
  const deskX=f===2?x+.465:x-(f?.533:.701)
  work(f,i,[x-1.96,z-4.1,x+1.96,z+4.11],[
    ['island',deskX,z-(f?2.66:1.135),1],['island',deskX,z+1.911,1],
    ['library',x-(f?1.663:1.771),z-(f?.464:-.19),0],f?['console',x+1.605,z-.098,2]:['console',x-.08,z+3.784,3],
  ])
}
function sideSpace(list,f,id){
  const {label,rect,items}=sideBays.get(f*1000+id)
  space(list,f,id,label,rect,items)
}
sideSpace(changes,1,43)
// Narrow pair beside full-depth classroom bays. File storage and shared desks.
for(const [i,x,s] of [[106,112.93,-1],[110,119.05,1]]){
  work(2,i,[x-2.68,-37.43,x+2.68,-28.69],[
    ['island',x-.38*s,-34.99,0],['island',x-.38*s,-30.56,0],
    ['library',x+2.39*s,-33.05,s===1?2:0],['copier',x-2.35*s,-32.3,s===1?0:2],
    ['console',x-2.35*s,-34.47,s===1?0:2],
  ])
}
// Central suite. The south windows and the north entry remain clear.
for(const [i,x,s] of [[25,19.04,-1],[26,23.58,1]]){
  work(3,i,[x-2.126,-112.44,x+2.126,-104.45],[
    ['island',x,-109.62,0],['island',x,-106.63,0],
    ['library',x,-104.768,3],['console',x+1.832*s,-108.5,s===1?2:0],
  ])
}
for(const [i,x,s] of [[32,19.04,-1],[33,23.58,1]]){
  work(3,i,[x-2.13,-104.21,x+2.13,-98.21],[
    ['settee',x,-103.727,1],['tea',x,-102.369,1],
    ['lounge',x-1.38,-102.223,0],['lounge',x+1.38,-102.223,2],
    ['console',x,-98.474,3],
  ],'讨论座')
}
work(3,160,[25.91,-112.69,33.98,-98.17],[
  ...[27.75,31.97].flatMap(x=>[-110.024,-107.85,-103.26,-101.06].filter(z=>x>30||z< -102).map(z=>['island',x,z,0])),
  ['library',26.21,-109,0],['library',26.21,-106.95,0],
  ['library',26.21,-102.54,0],['copier',33.61,-105.257,2],
  ['console',33.44,-107.07,2],['settee',29.86,-98.72,3],
  ['tea',29.86,-99.87,1],['lounge',28.57,-99.66,0],['lounge',31.2,-99.66,2],
])

// Previously unassigned footprints. The north-east bays have a high window
// with a deep reveal. The western entrance serves both sides of the corridor.
fill(0,201,[75.67,-165.33,80.89,-161.14],[
  ['island',78.24,-163.48,0],['library',80.51,-162.63,2],['copier',76.703,-164.92,1],
],'共享工位')
fill(0,202,[77.8,-158.84,84.49,-154.15],[
  ['study',81.57,-156.43,0],['console',81.89,-154.527,3],
  ['library',80.77,-158.55,1],['presentation',83.97,-156.53,0],
])
fill(0,203,[79.02,-153.83,84.48,-149.12],[
  ['group',81.925,-151.038,0],['library',81.89,-153.53,1],
  ['presentation',83.98,-151.36,0],['console',81.87,-149.43,3]
])
for(let f=1;f<=3;f++){
  sideSpace(infill,f,201)
  sideSpace(infill,f,202)
}
fill(1,203,[4.58,-108.02,12.98,-104.894],[
  ['conference',8.48,-106.765,1],['presentation',11.042,-106.433,0],
  ['console',5.402,-106.48,0],
],'讨论座')
for(const f of [2]){
  // Glazed side rooms between the two larger western studios.
  fill(f,203,[4.58,-108.02,12.98,-104.894],[
    ['island',6.458,-105.971,0],['island',9.075,-105.971,0],['library',5.112,-106.433,0],
    ['console',11.32,-105.172,3],
  ],'共享工位')
}
fill(2,204,[-7.8,-216.265,-4.02,-213.73],[
  ['console',-6.21,-215.922,1],['library',-4.525,-214.916,2],
],'书柜区')
fill(2,205,[-2.67,-216.226,.68,-212],[
  ['console',-.924,-215.94,1],['library',.34,-213.976,2],
  ['lounge',-1.75,-214.903,0],['lounge',-.538,-214.933,2],
],'阅读区')
// The three rooms on 4F have different depths despite matching desks.
const fourthFloorBays={
  206:[72,-123.07,75.71,-117.58],
  207:[72.06,-103.72,75.67,-97.91],
  208:[72.01,-128.92,75.71,-123.41],
}
for(const [f,z] of [[2,-120.38],[2,-101.12],[3,-120.38],[3,-101.12],[3,-126.02]]){
  const i=z< -124?208:z< -113?206:207
  fill(f,i,f===3?fourthFloorBays[i]:[72.139,z-2.46,75.711,z+2.46],[
    ['island',74.057,z+(i===207?.23:-.43),1],['library',74.045,z+(i===208?-2.11:i===207?-2.14:2.12),i===206?3:1],
  ],'共享工位')
}
for(const f of [2,3])sideSpace(infill,f,209)
for(const f of [2,4]){
  fill(f,210,[109.15,-21.95,112.153,-13.23],[
    ['console',111.84,-17.27,2],['library',109.526,f===2?-19.517:-18.56,0],
    ['library',109.526,f===2?-17.565:-16.59,0],['console',111.843,-15.305,2],
  ],'书柜区')
}
// Second pass. Keep open stair landings, ramps and rear service doors clear.
fill(0,211,[79.84,-106.57,84.47,-103.08],[
  ['island',82.655,-104.79,0],['library',81.157,-106.293,1],
  ['console',81.044,-103.324,3],
],'共享工位')
// The former low cupboard covered the only opening into the side room.
work(0,44,[8.76,-157.09,13.64,-151.87],[
  ['island',11.924,-155.841,0],['console',10.26,-152.303,3],
  ['library',9.277,-154.162,0],['copier',9.751,-156.813,1],
])
fill(0,214,[8.87,-151.58,13.41,-148.54],[
  ['settee',9.433,-150.062,0],['tea',10.616,-150.062,0],
  ['library',11.11,-151.36,1],['lounge',11.614,-149.733,2],
],'阅读区')
// Twin enclosed rooms facing the north gallery. Preserve both front jambs.
fill(1,211,[61.778,-208.38,65.35,-203.19],[
  ['library',62.135,-206.79,0],['library',62.135,-204.79,0],
  ['island',63.79,-204.69,1],['copier',64.926,-206.447,2],
],'共享工位')
fill(1,215,[58.739,-208.4,61.633,-203.95],[
  ['library',59.099,-205.78,0],['console',61.292,-205.275,2],['copier',59.62,-207.186,1],
],'书柜区')
// Three solid walls, a wide opening to the school gallery on the west.
fill(1,212,[76.18,-118.326,84.416,-115.118],[
  ['upright',80.201,-117.527,1],['settee',82.45,-117.865,1],
  ['library',84.106,-116.673,2],['console',77.775,-117.978,1],
],'钢琴角')
fill(1,213,[22.663,-108.42,25.562,-100.923],[
  ['library',22.93,-104.103,0],['library',22.93,-106.065,0],
  ['copier',23.03,-102.154,0],['console',25.257,-104.168,2],['console',24.21,-108.112,1],
],'书柜区')
fill(2,212,[59.393,-101.329,67.866,-98.362],[
  ['settee',60.134,-99.764,0],['tea',61.265,-99.764,0],['lounge',62.389,-99.645,2],
  ['library',64.758,-98.562,3],['library',66.737,-98.685,3],
  ['console',66.624,-100.831,1],
],'阅读区')
// Only the upper bay has the window looking into this corner.
fill(3,211,[72.025,-148.167,75.694,-142.947],[
  ['group',73.671,-145.27,1],['presentation',73.821,-143.322,1],
  ['library',75.412,-146.726,2],['console',75.39,-144.651,2],
],'讨论座')
// Smaller rooms revealed by the second scan. No timetable or room number
// assumed. Preserve the west entrance in the archives and the full central
// aisle linking all three doors in the gallery.
fill(0,221,[.48,-211.12,4.292,-208.29],[
  ['library',1.478,-210.89,1],['library',3.398,-210.884,1],
  ['console',4.056,-209.604,2],['copier',.843,-209.815,0],
],'书柜区')
fill(0,222,[.48,-207.922,4.294,-205.623],[
  ['library',2.014,-207.72,1],['library',4.073,-206.785,2],
  ['copier',3.39,-207.575,1],
],'书柜区')
fill(0,223,[61.98,-217.574,70.085,-214.522],[
  ['library',63.74,-217.382,1],['library',65.702,-217.379,1],
  ['settee',68.263,-217.146,1],['console',63.369,-214.755,3],
  ['library',66.325,-214.728,3],['library',68.296,-214.726,3],
],'阅读区')
// Long window bays. Central furniture stops well before the diagonal wall.
// The third-floor door is at the north end, the other two at the south.
for(const f of [1,2,4]){
  const east=f===2
  fill(f,224,[17.209,-123.308,25.646,-120.485],[
    ['library',17.389,-121.604,0],['group',19.134,-121.774,1],
    ['console',21.739,-122.934,1],['settee',east?22.652:23.811,east?-120.56:-122.777,east?3:1],
    ['tea',east?22.6:23.835,east?-121.429:-121.679,east?3:1],
    ['lounge',east?24.15:21.519,east?-120.91:-121.441,east?2:0],
  ],'阅读区')
}
fill(2,225,[67.408,-32.08,72.472,-28.88],[
  ['library',67.615,-30.419,0],['library',69.338,-31.884,1],
  ['console',71.48,-31.846,1],['copier',68.443,-29.153,3],
  ['console',69.789,-29.065,3],
],'书柜区')
infill.push(...sideRooms)
export const roomUses=new Map(changes.map(a=>[a[0]*1000+a[1],a]))
// Distinguish provisional layouts from verified room numbers. Test the
// actual footprint on this storey, not the closest desk or an internal id.
const byStorey=Array.from({length:5},()=>[])
for(const row of [...changes,...infill])byStorey[row[0]].push(row)
export function estimatedLayout({x,y,z}){
  const floor=y<1.58?0:Math.round((y-1.5)/4.3)
  if(Math.abs(y-(floor?1.5+4.3*floor:0))>=1.58)return
  return byStorey[floor]?.find(([,,,[a,b,c,d]])=>x>=a&&x<=c&&z>=b&&z<=d)
}
export const actualRooms=rows=>rows.map(([f,i,r,y,items])=>{
  const side=sideBays.get(1000*f+i)
  if(side)return [f,i,'side',y,[...items.filter(a=>a[0]==='light'),...side.items]]
  const fit=roomUses.get(1000*f+i)
  if(fit)return [f,i,'staff',y,[...items.filter(a=>a[0]==='light'),...fit[4]]]
  if(r==='base')return [f,i,r,y,items.map(a=>a[0]==='lectern'?['instructor',...a.slice(1)]:a)]
  return [f,i,r,y,items]
}).concat(infill.map(([f,i,,,items])=>[f,i,sideBays.has(f*1000+i)?'side':'new',f?1.5+f*4.3:0,[...items,...roomLights.get(f*1000+i)??[]]]))

