// Existing doorways in the 6 m high part of the fourth storey, and in the
// glazed reading area below. These are local mesh ids, not school numbers.
// The north wall is slightly oblique. Each desk abuts a solid divider and
// leaves the south-facing window and the approach to the door unobstructed.
const north=[
  [17.17,21.36,20.318],[21.57,25.56,22.118],[25.77,29.76,28.968],[29.97,33.96,30.768],
  [34.17,36.76,35.968],[36.97,39.56,37.568],[39.77,42.36,41.768],[42.57,45.16,43.168],
  [45.37,47.96,47.368],[48.17,50.76,48.768],[50.97,53.56,52.968],[53.77,56.36,54.368],
  [56.57,59.16,58.567],[59.37,61.96,59.967],[62.17,64.76,64.167],[64.97,67.36,65.567],
]
// Additional openings only where the walkable centre is between two
// adjacent 25 cm graph samples. Keep the original jambs either side.
export const narrowEntries=[
  // The east storage alcove is L-shaped. Inside faces at 68.423 and 69.222.
  [68.821,14.4,-204.23,1],[68.821,14.4,-203.689,1],
  [69.332,14.4,-204.756,0],[47.368,14.4,-150.877,1],[54.368,14.4,-150.863,1],
  [49.422,10.1,-101.99,1],[57.874,10.1,-101.96,1],
]
export const sideRooms=[]
export const roomLights=new Map()
function add(f,i,label,rect,parts){
  // Keep the furniture schedule independent of suspension heights.
  const fixtures=parts.filter(t=>t[0]==='light')
  if(fixtures.length)roomLights.set(f*1000+i,fixtures)
  sideRooms.push([f,i,label,rect,parts.filter(t=>t[0]!=='light')])
}
for(const [j,[lo,hi,door]] of north.entries()){
  const z=-149.593+.002*door,x=(lo+hi)/2
  const s=door>x?1:-1, q=s===1?0:2
  const back=s===1?lo:hi, front=s===1?hi:lo
  const row=[lo,z-1.191,hi,z+1.173]
  const lamp=['light',x,z,1,6,6]
  if(j<4){
    const seating=j===1||j===2
    const pieces=seating?[
      ['settee',back+.604*s,z,q],['tea',back+1.585*s,z,q],
      ['lounge',back+2.307*s,z+.406,2-q],
      ['windowBox',front-.731*s,z+.907,3],
    ]:[
      ['carrel',back+.644*s,z-.18,q],
      ['lounge',back+1.99*s,z+.643,3],['windowBox',front-.761*s,z+.907,3],
    ]
    add(3,230+j,seating?'研讨区':'办公区',row,[...pieces,lamp])
  }else{
    // Pull the casework inboard at the columns on the window side.
    const tray=front-s*(j===15?.764:.722)
    add(3,230+j,'研习间',row,[
      ['carrel',back+.644*s,z-([4,9,10,15].includes(j)?.177:.059),q],
      ['windowBox',tray,z+.922,3],lamp,
    ])
  }
}
// Four glass-fronted rooms on the south side of the learning centre. A
// shallow seat fits the window reveal. The first two piers project 44 cm.
for(const [j,x] of [49.081,51.916,54.733,57.532].entries()){
  const z=-99.96
  const items=j%2?[
    ['settee',x-.861,z-.451,0],['tea',x+.131,z+.045,0],
    ['lounge',x+.789,z+.784,2],['console',x+(j===1?.035:-.225),z+1.54,3]
  ]:[
    ['carrel',x-.687,z-.812,0],['lounge',x+.674,z+.536,2],
    ['windowBox',x+.154,z+1.604,3],['library',x-1.074,z+1.031,0]
  ]
  add(2,230+j,j%2?'研讨区':'研习间',[x-1.33,z-1.944,x+1.323,z+1.92],items)
}
// Cabinets for the two separate bays behind the large lab. The door to
// the east bay lies beyond a short dogleg. The open strip there stays clear.
add(3,246,'资料区',[60.425,-205.409,64.214,-202.965],[
  ['library',63.95,-204.188,2],['library',62.538,-205.184,1],
  ['console',62.858,-203.735,3],['copier',61.074,-205.053,1],
  ['light',62.321,-204.255,1,6,6]
])
add(3,247,'资料区',[64.432,-205.402,68.216,-202.958],[
  ['library',64.683,-204.188,0],['library',66.076,-205.166,1],
  ['console',66.11,-203.219,3],['copier',67.65,-205.031,1],
  ['light',66.431,-204.187,1,6,6]
])
