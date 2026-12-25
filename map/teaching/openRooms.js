import {detachBays} from './recesses.js'
// Fit-out assumptions, not school room numbers. Preserve the ceiling lighting
// and real entrance locations. All pieces go through the same render, contact,
// collision and navigation passes as the small rooms.
const plans=new Map()
function plan(id,keep,...items){plans.set(id,{keep:new Set(['light','shade',...keep]),items})}
export function arrangeRoom(f,id,old){
  const p=plans.get(1000*f+id)
  if(!p)return detachBays(f,id,old)
  return old.filter(([k])=>p.keep.has(k)).concat(p.items)
}

// 26 m west window. The northern return is part of the approach, not
// a storage wall. Leave a clear view down the middle from the landing.
// Display bays, drying shelves and printer runs are in studioPlan.
plan(1087,['board'],
  ['windowBench',68.026,-69.246,0],['windowBench',68.026,-67.074,0],
  ['plant',68.072,-71.028,1],['pictureRack',69.78,-70.69,1,2],
  ['art',69.931,-64.81,0],['art',69.931,-62.994,0],
  ['art',69.931,-59.806,0],['art',69.931,-57.99,0],
  ['art',73.427,-64.012,2],['art',73.427,-59.284,2],
  ['console',68.149,-55.004,0],['console',68.149,-53.272,0],
  ['art',70.495,-51.395,1],['art',72.303,-51.395,1],
  ['presentation',69.761,-47.336,1],['settee',72.352,-47.286,3],
  ['plant',74.756,-47.415,0],['plant',68.058,-47.483,2])
// Two banks in the long room opposite the six classes. Preserve both
// openings on the west and the line of sight to the central demo bench.
plan(1068,['board','lectern'],
  ...[-103.405,-100.25,-97.11,-92.12,-89.655,-87.034].flatMap((z,i)=>[
    [i%3===1?'mapleBench':'lab',78.424,z,0],
    [i%3===1?'mapleBench':'lab',81.971,z,2]
  ]),
  ...[-103.74,-102.057,-100.374].map(z=>['natureBox',84.077,z,2]),
  ...[-90.323,-89.077,-87.831].map(z=>['sampleCase',83.867,z,2]),
  ['experimentCart',83.171,-95.621,2],
  ['shelf',78.595,-85.425,3],['natureBox',80.455,-85.395,3],
  ['plant',82.554,-85.556,1])
// A shallow window bay does not need a teacher-facing pupil desk.
plan(3067,['board','pin'],['group',69.202,-20.604,1],['plant',67.96,-18.644,0])

// 4F south glazing is continuous for 50 m, with several entrances, a
// stepped facade and a column at the change of depth. Keep the longitudinal
// route and the paths from each of the doors open throughout the room.
const hall=[]
for(const x of [80.216,85.754]){
  hall.push(['conference',x,-18.711,0],['windowBench',x,-13.982,3])
}
hall.push(['library',76.481,-17.04,0],['library',76.481,-15.1,0],
  ['plant',77.016,-13.992,0],['presentation',89.731,-19.886,2],
  ['settee',89.54,-14.274,3],['tea',89.54,-15.409,1],['lounge',91.017,-15.404,2])
for(const x of [96.264,99.009,104.313,107.058]){
  hall.push(['bookstack',x,-19.325,0,4],['windowBench',x,-14.818+(x-96)*.071,3])
}
hall.push(['windowSeat',101.661,-19.096,1],['roundPouf',100.765,-15.559,0],
  ['roundPouf',102.493,-15.673,1],['plant',94.365,-14.852,0],
  ['pictureRack',109.674,-19.172,0,3],['plant',109.818,-14.154,3])
for(const x of [113.32,118.03,122.617]){
  for(const s of [-1,1])hall.push(['group',x+s*.72,-18.795,1])
}
hall.push(['gallerySeat',113.162,-14.001,3],['gallerySeat',117.112,-13.749,3],
  ['settee',122.426,-12.983,3],['tea',122.428,-14.126,1],
  ['lounge',120.938,-14.1,0],['lounge',123.89,-14.1,2])
plan(3066,['board','lectern','pin','plant'],...hall)

// The two rows of square structural columns split a single fifth-floor
// reading room. Low furniture along the south window, double-sided stacks
// in the middle and a full-width crossing behind them.
const books=[]
for(const x of [22.35,36.673]){
  books.push(['windowSeat',x,-106.51,0],
    ['bookstack',x,-108.823,0,3],['bookstack',x,-104.198,0,3])
}
for(const x of [25.132,33.904])for(const z of [-108.511,-104.53])books.push(['study',x,z,0])
for(const x of [28.063,30.994])books.push(['pictureRack',x,-106.502,0,4])
for(const x of [19.324,23.623,27.944,31.2,35.512,39.867])books.push(['windowBench',x,-98.55,3])
for(const x of [22.212,29.523,36.792]){
  for(const s of [-1,1])books.push(['group',x+s*.71,-100.552,1])
}
books.push(['settee',19.203,-106.56,0],['tea',20.203,-106.56,0],
  ['lounge',19.203,-105.018,3],['lounge',19.203,-108.102,1])
books.push(['plant',18.065,-98.853,1],['plant',41.415,-98.884,0],
  ['bookstack',25.37,-101.766,1,2],
  ['group',23.542,-112.306,1],['group',28.32,-112.306,1],
  ['group',32.275,-112.306,1],['plant',34.239,-112.986,3])
plan(4006,['board','lectern'],...books)
