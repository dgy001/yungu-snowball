import {printSolids} from './recesses.js'
import {shopItems,shopUnits,shopVolume,shopBuiltIn,shopRect} from './shopPlan.js'
// The two films identify furniture and uses, not a schedule. Rooms without
// a name in the model have activity labels. Floor numbers here start at 0.
// A bay is also a route test: entrance, inside and area occupied by fittings.
import { stories,local } from './washPlan.js'
import { footprints,workVolumes } from './workPlan.js'
import { stacks } from './learningCentre.js'
import { volume } from './storage.js'
export const commons=[]
function bay(key,f,label,rect,door,inside,items){
  commons.push({key,f,label,rect,door,inside,items,y:stories[f]})
}

// Narrow north ends on 1F and 3F are different lengths. The 3F passage to
// both doorways at the south must stay open. Only the window-end wall on
// that floor can take a chair back.
bay('northGround',0,'研讨区',[-7.91,-211.77,-3.5,-203.17],[-2.47,-204.63],[-5.27,-207.5],[
  ['bookwall',-5.79,-211.57,1,5],['island',-5.97,-209.537,1],
  ['copier',-3.854,-210.33,2],['library',-3.77,-207.99,2],
  ['settee',-7.389,-206.722,0],['tea',-6.362,-206.72,0],
  ['lounge',-6.222,-205.49,3],['plant',-7.312,-203.76,2],
  ['console',-5.31,-203.377,3]
])
bay('northUpper',2,'阅读区',[-7.91,-210.18,-3.49,-205.12],[-2.52,-204.37],[-5.24,-206.31],[
  ['bookwall',-5.76,-209.949,1,5],['settee',-7.411,-207.331,0],
  ['tea',-6.433,-207.25,0],['lounge',-5.92,-208.55,1],
  ['carrel',-4.228,-208.569,2],['plant',-4.12,-205.98,2],
])
bay('atriumBooks',0,'书谷',[13.79,-156.44,20.14,-151.57],[15.46,-157.15],[17.67,-154.32],[
  ['bookwall',19.961,-153.223,2,3],['settee',15.484,-152.11,3],
  ['tea',15.473,-153.23,3],['lounge',16.847,-153.147,2],
  ['pictureRack',18.74,-153.297,2,2],['plant',19.442,-154.445,0]
])
// Keep the public seating away from the centre line of the three dining
// doors. The open gallery is separate from the visitor centre retail bay.
bay('gallerySeats',0,'展廊休息区',[59.03,-89.74,67.19,-83.59],[68.68,-88.054],[62.36,-88.244],[
  ['sportsRack',60.862,-89.312,1],['sportsRack',63.018,-89.312,1],
  ['settee',62.238,-84.06,3],['tea',62.258,-85.061,3],
  ['lounge',60.905,-84.949,0],['lounge',63.604,-84.973,2],
  ['plant',59.69,-88.532,1],['plant',59.75,-85.10,0],
  ['shellChair',59.58,-87.547,0],['discTable',59.605,-86.701,0],
  ['shellChair',59.58,-85.91,0],['pictureRack',65.747,-89.298,1,2]
])
bay('schoolShop',0,'品牌商店',shopRect,[11.445,-102.763],[7.394,-102.747],shopItems)
// Unmarked, narrow return from the gym. Storage stays off the two through
// routes to the doors and stair. No false teaching screen in this bay.
bay('equipment',0,'器材区',[126.48,-78.307,134.055,-75.041],[127.245,-74.089],[130.27,-76.63],[
  ['sportsRack',129.745,-77.871,1],['sportsRack',131.836,-77.875,1],
  ['sportsRack',133.26,-76.708,2],['console',131.37,-75.26,3],
])
bay('courtWait',0,'球馆侧厅',[126.26,-66.26,131.01,-61.18],[132.25,-67.5],[128.455,-63.07],[
  ['settee',128.12,-66.055,1],['tea',128.26,-64.954,1],
  ['lounge',129.626,-64.74,2],['windowBench',129.394,-61.46,3],
])
// 03:24–03:55. Blue reading window, return desk, mobile blue bins, low
// displays and bays of oak against solid walls. The glazing on the north
// side gets only low elements. Retain both openings through the sloping wall.
bay('centreDesk',1,'学习中心',[59.02,-114.04,67.39,-98.12],[58.69,-108.19],[62.28,-105.75],[
  ['bookwall',63.46,-98.271,3,9],
  ['bookwall',67.262,-103.748,2,5],
  ['windowSeat',63.859,-103.824,2],
  ['bookstack',63.854,-101.597,2,3],
  ['bookstack',63.853,-106.062,2,3],
  ['returnDesk',63.605,-109.679,2],['returnCart',63.6,-111.366,2],
  ['island',66.486,-111.741,0],['plant',65.761,-107.655,1],
  ['pictureRack',60.549,-103.6,3,2],
  ['shellChair',65.467,-103.42,3],['shellChair',65.978,-105.256,1],
  ['discTable',65.69,-104.302,1],['crossSeat',61.51,-99.581,0],
  ['roundPouf',65.719,-101.668,0],
])
bay('centreWindows',1,'学习中心',[50.959,-123.44,67.68,-116.315],[53.985,-115.4],[56.65,-119.59],[
  ['windowBench',54.677,-122.82,1],['windowBench',56.83,-122.82,1],
  ['plant',52.891,-122.756,1],['roundPouf',55.119,-121.612,0],
  ['roundPouf',56.46,-121.183,1],
  ['pictureRack',56.971,-117.258,3,3],
  ['windowBench',61.199,-122.816,1],['windowBench',63.37,-122.816,1],
  ['returnCart',62.632,-121.351,1],
  ['roundPouf',64.713,-121.777,2],['plant',65.629,-122.621,3],
  ['cubes',65.67,-116.389,3]
])
bay('centreUpper',2,'学习中心',[51.32,-123.402,67.57,-116.811],[53.97,-115.327],[59.214,-119.36],[
  ['settee',55.834,-122.689,1],['tea',55.81,-121.59,1],
  ['lounge',54.332,-121.465,0],['lounge',57.223,-121.598,2],
  ['plant',52.832,-122.638,0],['pictureRack',57.117,-117.205,3,3],
  ['cubes',64.66,-116.845,3],
  ['windowBench',61.199,-122.818,1],['windowBench',63.372,-122.818,1],
  ['shellChair',61.271,-121.146,0],['shellChair',63.368,-121.146,2],['discTable',62.308,-120.891,0],
  ['plant',65.511,-122.798,1]
])
// Rest bays on a circulation route use only the edge of the room.
bay('centreFourth',3,'阅读长廊',[42.73,-123.459,50.641,-117.936],[51.813,-119.234],[46.11,-120.202],[
  ['windowBench',44.607,-122.82,1],['windowBench',46.775,-122.82,1],
  ['roundPouf',45.184,-121.266,2],['plant',48.536,-122.809,0],
  ['returnCart',49.873,-122.76,1]
])
bay('centreFifth',4,'学习长廊',[38.48,-116.44,58.51,-111.561],[37.417,-113.61],[49.215,-113.512],[
  ['bookwall',41.967,-116.212,1,5],['windowSeat',45.137,-116.024,1],
  ['bookwall',48.314,-115.937,1,5],['windowBench',52.474,-115.453,1],
  ['windowBench',54.642,-115.216,1],['plant',56.395,-115.19,1],
])
// Recess away from the main 2F teaching street, to one side of the stairs.
bay('upperNorth',1,'共享学习区',[51.251,-209.15,54.99,-203.431],[55.97,-207.25],[53.88,-205.265],[
  ['settee',52.805,-203.604,3],['tea',52.79,-204.706,3],
  ['plant',54.564,-203.788,0],
])
bay('northStair',1,'教学走廊',[58.68,-157.034,66.14,-152.177],[65.227,-156.31],[62.499,-154.606],[
  ['windowBench',60.818,-152.695,3],['windowBench',63.002,-152.695,3],
  ['plant',64.856,-152.678,3],
])
// South passage on 4F/5F: the opaque stretches alternate with inset doors.
for(const f of [3,4]){
  bay('east'+f,f,'学习长廊',[135.71,-23.23,141.6,-6.6],[138.36,-25.604],[138.525,-16.803],[
    ['windowBench',141.148,-21.998,2],['windowBench',141.146,-10.34,2],
    ['plant',141.145,-11.914,2],
    ['windowBench',137.673,-6.672,3],['plant',139.393,-6.592,2]
  ])
}

// Two paired small rooms behind the 45-degree frames on 2F and 3F.
// Uses are intentionally generic. Retain the narrow approach and keep
// the backs of the south windows below the original sill.
for(const f of [1,2]){
  bay('insideNook'+f,f,'研习间',[15.26,-115.074,18.752,-112.395],[15.192,-111.701],[16.913,-113.691],[
    // The pier projects 0.6 m into the room. Use the short recess west of it.
    ['windowBox',16.026,-114.844,1],
    ['carrel',18.054,-113.409,2],
    [f===1?'roundPouf':'shellChair',15.717,-114.217,0]
  ])
  bay('windowNook'+f,f,'阅读间',[15.395,-100.755,18.758,-98.074],[15.278,-101.32],[16.73,-99.852],[
    ...(f===1?[
      ['settee',18.29,-99.997,2],["discTable",17.475,-99.854,0],["windowBox",18.117,-98.372,3]
    ]:[
      ['carrel',18.025,-100.032,2],
      ['windowBox',18.003,-98.365,3]
    ]),
    ['shellChair',15.974,-98.81,3],
    ['plant',16.522,-98.47,3]
  ])
}
// On 5F the full-width room below breaks into a studio and two narrow
// side rooms, each with its own access. Never bridge the wall with a table.
bay('materials',4,'材料间',[151.24,-28.29,156.571,-25.32],[157.283,-26.955],[154.923,-26.676],[
  // Craft supply shelves are registered with the other studio runs.
  ['console',153.972,-28.019,1],['console',155.714,-28.019,1],
])
bay('preparation',4,'备料间',[151.24,-25.181,156.538,-22.748],[150.337,-24.702],[154.786,-23.837],[
  ['console',153.781,-24.919,1],['console',155.518,-24.919,1],
  ['library',154.91,-23.006,3],
])
// Side bays reached through separate surveyed openings. Keep storage
// against the solid panels, with the circulation and glass faces clear.
bay('northFiles',0,'资料间',[-7.996,-192.696,-2.484,-189.955],[-1.372,-190.4],[-4.546,-191.047],[
  ['library',-6.85,-192.315,1],['library',-4.912,-192.315,1],
  ['copier',-3.213,-192.279,1],['console',-6.562,-190.218,3],
])
bay('northCurve',0,'窗边等候区',[-7.976,-189.683,-2.483,-186.561],[-1.46,-187.36],[-4.353,-188.131],[
  ['gallerySeat',-6.057,-189.247,1],['discTable',-6.32,-188.302,0],
  ['shellChair',-7.115,-187.853,0],['plant',-7.586,-187.014,0],
])
bay('arcFiles',1,'资料间',[63.097,-177.088,66.356,-174.091],[65.93,-178.006],[65.243,-175.477],[
  ['library',64.267,-174.308,3],['windowBox',63.78,-175.601,0],['copier',65.894,-174.456,3],
])
bay('northPlanning',1,'研讨间',[66.53,-177.047,71.991,-174.111],[67.249,-177.974],[68.22,-175.595],[
  ['settee',69.842,-174.562,3],['tea',69.827,-175.672,1],
  ['lounge',71.199,-175.674,2],['plant',71.568,-174.501,3],
  ['console',69.891,-176.776,1],
])
for(const [i,z]of [-18.524,-15.475].entries()){
  bay('southGlass'+i,2,'研习间',[67.491,z-1.333,69.986,z+1.322],
    [70.858,i?-16.23:-17.628],[69.173,z+.118],[
      ...(i?[
        ['settee',67.975,z-.047,0],['discTable',68.806,z+.821,0],['plant',69.689,z+.92,2],
      ]:[
        ['carrel',68.175,z,0],['windowBox',69.276,z-.953,1],
      ]),
    ])
}
bay('southernReturn',3,'阅读角',[72.266,-22.722,75.625,-21.198],[72.828,-20.158],[73.704,-21.907],[
  ['windowBox',74.181,-22.387,1],['windowBox',75.241,-22.387,1],
])
export const specialSizes={
  ...shopUnits,
  cubes:[.482,2.656],crossSeat:[1.614,1.614],shellChair:[.72,.757],discTable:[.623,.623],
  windowSeat:[.786,2.107],windowBench:[.632,2.129],
  roundPouf:[.737,.737],returnDesk:[.984,2.12],
  returnCart:[.638,1.021],sportsRack:[.727,1.996],
}
export const extent=(k,n)=>stacks[k]?[stacks[k][0],stacks[k][2]*n]
  :footprints[k]??specialSizes[k]??(k==='plant'?[.41,.41]:undefined)
export function commonsSolids(){
  const out=printSolids()
  shopBuiltIn(out)
  for(const {y,items} of commons)for(const [k,x,z,q,n] of items){
    const box=(...p)=>volume(out,x,y,z,q,...p)
    commonVolume(k,n,box)
  }
  return out
}
export function commonVolume(k,n,box){
    if(shopUnits[k])shopVolume(k,n,box)
    else if(footprints[k])workVolumes(k,box)
    else if(stacks[k])box(0,0,stacks[k][0],stacks[k][2]*n,0,stacks[k][1])
    else if(k==='windowSeat'){
      box(0,0,.782,2.105,0,.528)
      box(0,0,.777,2.105,2.014,2.18)
      for(const s of [-1,1])box(0,s*.959,.782,.187,.511,2.04)
    }else if(k==='cubes')box(0,0,.477,2.643,.042,1.158)
    else if(k==='crossSeat'){
      box(0,0,1.614,.538,0,.466)
      box(0,0,.538,1.614,0,.466)
    }else if(k==='shellChair'){
      box(.012,0,.605,.638,.331,.505)
      box(-.257,0,.143,.596,.494,.877)
      for(const s of [-1,1])box(-.117,.294*s,.313,.118,.452,.687)
    }else if(k==='discTable'){
      box(0,0,.111,.111,0,.488)
      box(0,0,.582,.587,.446,.511)
    }else if(k==='windowBench')box(0,0,.628,2.126,0,.482)
    else if(k==='roundPouf')box(0,0,.696,.696,0,.454)
    else if(k==='returnDesk'){
      box(0,0,.896,2.098,.051,.873)
      box(.215,.254,.423,.777,.865,1.194)
      box(-.208,-.533,.152,.602,.876,1.422)
    }else if(k==='returnCart')box(0,0,.631,1.006,.089,1.083)
    else if(k==='sportsRack')box(0,0,.708,1.962,.053,1.337)
    else if(k==='plant')box(0,0,.38,.38,0,.593)
    else throw Error('Missing collider '+k)
}
