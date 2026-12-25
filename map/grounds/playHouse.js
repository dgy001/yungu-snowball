import {lawnEdges} from './planting.js'
import {hut,swing,youngTrees} from './playLawn.js'
import {saplings,beam,stake,cedar,seed} from './gardenCraft.js'

const {PI}=Math
const timber=['#9e5933','#a85c31','#99522d','#af6d41','#b26535']
const charcoal='#473327',canvas='#e2c585'
function playHouse(kit,wood){
  const {part,unit,tube,dot,satin,origin}=kit
  const rng=seed(1804)
  const T=i=>timber[i%timber.length]
  const board=(c,a,b,w,d)=>beam(kit,c,a,b,w,d,wood)
  origin(hut.x,hut.y,hut.z)
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      const x=i,z=j
      board(T(2),[x,-.045,z],[x,1.961,z],.121,.128)
      part(unit,'#554134',x,.075,z,.131,.17,.138,0,0,0,satin)
      for(const h of [.16,1.74])part(tube,'#534a40',x,h,z+j*.068,.014,.009,.014,0,PI/2,0,satin)
      board('#854329',[x,1.47,z],[x,1.862,z-j*.406],.072,.084)
    }
    board(T(2),[-1.07,.148,i],[1.07,.148,i],.189,.082)
    board(T(1),[i,1.88,-1.287],[i,1.88,1.287],.114,.13)
    board(T(3),[i,.149,-1],[i,.149,1],.181,.09)
    board(T(1),[-1.18,1.892,i],[1.18,1.892,i],.108,.111)
    board(T(2),[0,1.903,i],[0,2.49,i],.085,.1)
    for(let j=-2;j<=2;j++){
      board(T(7+j),[0,2.487,.57*j],[1.322*i,1.724,.57*j],.104,.117)
    }
  }
  board(charcoal,[0,2.47,-1.273],[0,2.47,1.273],.11,.093)
  for(let i=-6;i<=6;i++){
    const x=i*.154
    part(unit,T(16+i),x,.239,0,1.98,.051,.149,PI/2,0,0,wood)
  }
  for(const [i,h]of [.35,.489,.628,.739,.973,1.107,1.506,1.646,1.786].entries()){
    part(unit,T(11+i),0,h,-.973,2.025,.124,.078,0,0,0,wood)
    for(const t of [-1,1])part(tube,charcoal,t*.865,h,-.928,.011,.011,.011,0,PI/2,0,satin)
  }
  // Alternating thatch courses with split ends and a shallow cap of snow.
  for(const s of [-1,1]){
    const tilt=-s*.526
    part(unit,'#87522e',s*.683,2.149,0,1.59,.134,2.718,0,0,tilt,wood)
    for(let j=0;j<6;j++){
      const x=(j+.5)*.229
      part(unit,['#9d6b3c','#a97946','#b57d46'][j%3],x*s,2.64-.573*x,0,.349,.14,2.73,0,0,tilt,wood)
    }
    for(let j=0;j<112;j++){
      const f=rng(),x=1.26+.085*f,z=(j-55.5)*.0243
      part(unit,['#b8894e','#956437','#c59556','#ab7044'][j%4],s*x,1.92-.153*f,z,.32+f*.18,.057,.025,0,0,tilt-s*(.16+.153*f))
    }
    for(let i=0;i<33;i++){
      const x=i%2?.24+rng()*.38:.12+rng()*.93,z=2.33*(rng()-.5)
      part(dot,'#e9edf1',s*x,2.72-.573*x,z,.23+rng()*.16,.064,.19+rng()*.165,0,0,tilt)
    }
  }
  part(tube,'#c5935e',0,2.675,0,.084,2.776,.084,0,PI/2)
  // Oversized loose construction blocks stay tucked on the left of the deck.
  for(const [c,x,y,z,q] of [['#e0a515',-.68,.347,.62,.09],['#0e9062',-.73,.347,.26,-.22],['#0799b5',-.714,.517,.47,1.26]]){
    part(kit.round,c,x,y,z,.38,.166,.176,q)
  }
  part(dot,'#e67525',.765,.414,-.708,.15,.15,.15)
}
function frame(kit,wood){
  const {x,y,z}=swing
  const {part,unit,tube,satin,origin}=kit
  origin(x,y,z)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      beam(kit,timber[4],[s,0,k*.75],[s,1.963,0],.096,.095,wood)
      const t=s*.43+k*.252
      stake(kit,canvas,[t,.465,0],[t,1.953,0],.014)
      part(tube,'#373f40',t,1.943,0,.058,.063,.058,0,0,PI/2,satin)
    }
    beam(kit,timber[1],[s,.671,-.52],[s,.671,.52],.072,.101,wood)
    part(tube,charcoal,s*1.068,1.938,0,.026,.04,.026,0,0,PI/2,satin)
    part(kit.round,s>0?'#df9523':'#0b9b8c',s*.43,.443,0,.617,.083,.282)
    part(unit,'#654231',s*.43,.386,0,.577,.039,.235)
  }
  beam(kit,timber[2],[-1.19,1.94,0],[1.19,1.94,0],.107,.107,wood)
}
export function playGarden(kit,group){
  const wood=cedar()
  playHouse(kit,wood)
  frame(kit,wood)
  lawnEdges(group)
  saplings(group,kit,youngTrees)
}
