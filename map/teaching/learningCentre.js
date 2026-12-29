// Furniture family from the school learning centre film. The film gives
// scale and construction; the two individual arrangements are a game layout.
// Slots use wall sections and column offsets measured on each floor. Keep the
// two cross aisles and the routes to the four south-side glazed study rooms.
import {local} from './washPlan.js'

export const stacks={
  // depth, height, width per section, number of sides
  roundStack:[1.56,.974,1.56,1],
  softCircle:[2.094,.633,2.094,1],
  bookwall:[.351,2.546,.785,1],
  bookstack:[.609,1.574,.785,2],
  pictureRack:[.795,1.129,.875,2],
  stackEnd:[.388,1.574,1.72,2],
}
const places=new Map()
const add=(id,...pieces)=>places.set(id,[...places.get(id)??[],...pieces])
// Solid south wall, interrupted at two piers. Back planes stop before the
// existing wall face. Do not put shelves on the third-floor glazing above.
for(const [x,z]of [[38.18,-98.209],[46.578,-98.194],[54.923,-98.179]]){
  add(1150,['bookwall',x,z,3,9])
}
// Window end: facing rows with space to pull chairs on either side.
for(const x of [36.69,40.11,44.05,47.11]){
  add(1150,['bookstack',x,-102.27,0,4])
}
add(1150,['roundStack',52.792,-100.34,0,1],['roundStack',55.962,-103.39,0,1])
for(const x of [37.8,44.89,52.78]){
  for(const s of [-1,1])add(1150,['group',x+s*.713,-106.42,1],['group',x+s*.713,-109.5,1])
}
add(1150,['presentation',57.732,-107.66,0],['plant',57.442,-105.297,0],
  ['softCircle',36.73,-112.553,1,1],['softCircle',41.08,-112.553,0,1],
  ['roundStack',45.593,-112.69,1,1],['pictureRack',49.989,-112.69,1,3],
  ['island',55.717,-112.102,1],['plant',57.917,-113.568,2])
for(const x of [32.39,35.62,38.91,41.044,45.69,48.93])
  add(2150,['bookstack',x,-111.394,0,5])
for(const x of [32.39,35.62,38.91])
  add(2150,['pictureRack',x,-105.806,0,3])
for(const x of [44.28,48.486,53.962]){
  for(const s of [-1,1])add(2150,['group',x+s*.718,-105.579,1])
}
add(2150,['settee',55.531,-111.89,2],['tea',54.396,-111.89,2],
  ['lounge',53.417,-112.49,0],['lounge',53.417,-111.26,0],['plant',55.61,-113.446,1],
  ['pictureRack',53.432,-109.139,3,3],['presentation',29.68,-109.442,2])
export function readingLayout(f,i,r,items){
  const plan=places.get(f*1000+i)
  if(plan)return [...items.filter(([k])=>k==='light'),...plan]
  // A shelf free-standing in an open reading area must have a usable second
  // face. Use the same footprint, without displacing a seat or a window.
  if(r==='read')return items.map(([k,...args])=>[k==='shelf'?'stackEnd':k,...args])
  return items
}
export function stackParts(stage,type,x,y,z,q,count,seed){
  if(type==='roundStack'||type==='softCircle'){
    stage(type,seed%2,x,y,z,q)
    return
  }
  const [,height,pitch,faces]=stacks[type], n=type==='stackEnd'?2:count
  for(let j=0;j<n;j++){
    const width=type==='stackEnd'?pitch*.5*(count??1):pitch
    const [a,b]=local(x,z,q,0,(j+.5-n*.5)*width)
    const k=seed+j
    if(type==='pictureRack'){
      stage('easel',k%3,a,y,b,q)
    }else{
      stage('oakFrame',+(faces===1),a,y,b,q,1,type==='stackEnd'?.614:1,width)
      for(let s=0;s<faces;s++){
        stage('bookRow',(k+3*s)%5,a,y,b,(q+2*s)%4,1,faces===1?.608:type==='stackEnd'?.614:1,width)
        if(faces===1)stage('bookCrown',(k+1)%4,a,y,b,q,1,type==='stackEnd'?.614:1,width)
      }
    }
  }
}

// Rasterise discs by chords, leaving the curved corners free to walk past.
// Lower and upper tiers have different radii. A low shot can pass under
// the white table outside its support, above the surrounding fabric.
export function roundVolumes(type,box) {
  const slab=(r,b,t)=>{
    const n=Math.ceil(2*r/.105),d=2*r/n
    for(let k=0;k<n;k++){
      const v=d*(k+.5)-r
      box(0,v,2*Math.sqrt(r*r-v*v),d,b,t)
    }
  }
  if(type==='roundStack'){
    slab(.655,.015,.11)
    slab(.78,.103,.147)
    slab(.534,.146,.942)
    slab(.745,.517,.56)
    slab(.583,.929,.974)
  }else{
    slab(1.047,.023,.47)
    slab(.212,.47,.608)
    slab(.4125,.586,.633)
  }
}
