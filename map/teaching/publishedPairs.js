// From ygmodel / baseline "published", not inferred from a room's name.
// Anchors are world X,Z of the western desk on the northern row. The
// publisher specifies exactly two pairs on each row, two chairs per desk.
// The three narrower L4 west rooms have individual omissions (surveyLayout).
// Leave the already modelled L1 room, 18 spring rooms and the 22-seat
// playable winter scene intact. Each room has one source of loose furniture.
export const pairRooms = new Map([
  [1077, ['L2-East-C01',87.8895,-89.3415]],
  [1078, ['L2-E-A',96.2895,-89.3415]],
  [1079, ['L2-E-B',104.6895,-89.3415]],
  [1080, ['L2-E-D',121.4895,-89.3415]],
  [1081, ['L2-E-C',113.0895,-89.3415]],
  [2009, ['L3-North-C01',20.6895,-213.2415]],
  [2010, ['L3-North-C02',29.0895,-213.2415]],
  [2011, ['L3-North-C03',37.4895,-213.2415]],
  [2013, ['L3-North-C04',45.8895,-213.2415]],
  [2084, ['L3-East-C02',96.2895,-83.7415]],
  [2085, ['L3-East-C05',121.4895,-83.7415]],
  [2086, ['L3-East-C01',87.8895,-83.7415]],
  [2087, ['L3-East-C03',104.6895,-83.7415]],
  [2088, ['L3-East-C04',113.0895,-83.7415]],
  [2089, ['L3-East-C06',129.8895,-83.7415]],
  [3038, ['L4-E-A',87.6695,-83.5915]],
  [3039, ['L4-E-B',96.0695,-83.5915]],
  [3040, ['L4-E-C',104.4695,-83.5915]],
  [3041, ['L4-E-D',112.8695,-83.5915]],
  [3042, ['L4-E-E',121.2695,-83.5915]],
  [3043, ['L4-East-C01',129.6695,-83.5915]],
  [3055, ['L4-South-C01',79.6695,-34.3915]],
  [3056, ['L4-South-C02',87.8695,-34.3915]],
  [3057, ['L4-South-C03',96.2695,-34.3915]],
  [3058, ['L4-South-C04',104.6695,-34.3915]],
  [3059, ['L4-South-R01',113.0695,-34.3915]],
  [3158, ['L4-Middle-R01',48.0695,-159.1915]],
  [4015, ['L5-East-C01',87.7695,-83.5915]],
  [4016, ['L5-East-C02',96.1695,-83.5915]],
  [4017, ['L5-East-C03',104.5695,-83.5915]],
  [4018, ['L5-East-C04',112.9695,-83.5915]],
  [4019, ['L5-East-C05',121.3695,-83.5915]],
  [4020, ['L5-East-C06',129.7695,-83.5915]],
])

// Logical pair origins follow the same convention as the other double
// desks. Keep student props in that frame; orient both seat backs outwards.
export function classroomPairs(key, items) {
  const [,west,north] = pairRooms.get(key)
  const list = items.filter(([type]) =>
    !['pupil','instructor','lectern','art','study','lab','group'].includes(type)
    && !(key===2011 && type==='locker'))
  // The old 1.29 m teacher desk cuts through a pair of chairs in the
  // new layout. Keep the two wide rooms' workstations. In standard rooms
  // use a mobile lectern on the unoccupied end of the teaching wall.
  const board = list.find(([k]) => k==='board')
  if(key===3059||key===3158) list.push(items.find(([k])=>k==='lectern'))
  else list.push(['lectern',board[1]-1.18,north-1.58,0])
  for (const dz of [0,3.02]) for (const dx of [0,2.52]) {
    list.push(['pupil',west+dx-.19,north+dz,0],
              ['pupil',west+dx+.68+.19,north+dz,2])
  }
  return list
}
export function pairPieces(x,z,q,place){
  const sign = q===0 ? 1 : -1
  const cx = x+.19*sign
  place('c10Desk',cx,z,3)
  for (const side of [-1,1]) place('c10Chair',cx-.659*sign,z+side*.29,q===0?3:1)
}
export const deskLift = .747-.731

// Stagger loose work across the four groups instead of repeating the
// same computer in both places at the same table. Rotation matters.
export function pairedWork(key,x,z){
  const [,a,b]=pairRooms.get(key)
  const column=Math.round((x-a)/2.52)
  const row=Math.round((z-b)/3.02)
  const side=Number(x-a-2.52*column>0)
  const group=(key+column+row*2)%4
  return side===(group%2) ? (group<2?0:2) : [1,4,3,5][group]
}
