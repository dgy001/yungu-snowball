import {equipment,taskLighting} from './equipment.js'
import {printRoom,line,text,disc} from './printRoom.js'
import {garageFinish} from './garageFinish.js'
import {fleet,northFloor,gymFloor} from './parkingPlan.js'
import {vehicles} from './vehicles.js'
const {cos,sin,PI}=Math
// Surveyed pillar centrelines. Each run is slightly skewed relative to
// north. Wrap only freestanding piers, leaving all doors and vents clear.
const piers=[
  [[.48,-156.982],[8.88,-156.966],[17.279,-156.95],[25.68,-156.932],[34.08,-156.915],[42.48,-156.9],[50.88,-156.885],
   [.463,-148.682],[4.663,-148.674],[13.363,-148.657],[17.263,-148.65],[34.063,-148.617],[42.463,-148.601],[50.863,-148.584],
   [4.747,-140.174],[13.347,-140.157],[17.247,-140.149,.7]],
  [[75.899,-63.835,.7],[84.3,-63.82,.7],[92.7,-63.802,.6],[101.099,-63.786,.6],[109.499,-63.769,.6],[117.899,-63.753,.6],
   [75.881,-54.836,.7],[84.28,-54.82,.7],[92.68,-54.802,.6],[101.081,-54.786,.6],[109.481,-54.769,.6],[117.881,-54.753,.6],
   [75.864,-45.835,.7],[84.265,-45.82,.7],[92.665,-45.802,.6],[101.064,-45.786,.6],[109.464,-45.769,.6],[117.864,-45.753,.6],
   [92.645,-37.302],[101.047,-37.286],[109.447,-37.27],[117.846,-37.254]]
]
function garageInk({ink}){
  const white='#fff9ec',blue='#153349'
  for(const north of [true,false]){
    const base=north?'#393739':blue
    ink(north?'shuttle':'athletics',620,112,g=>{
      g.fillStyle=base;g.fillRect(0,0,620,112)
      if(north){
        for(let i=0;i<3;i++)line(g,white,8,21,64+i*14,47,32+i*14,80,64+i*14)
      }else{
        disc(g,52,56,38,'#f69250')
        line(g,blue,5,52,16,52,96);line(g,blue,5,12,56,92,56)
        for(const a of [0,PI]){g.save();g.translate(52,56);g.rotate(a);g.beginPath();g.moveTo(-25,-32);g.quadraticCurveTo(-3,0,-25,32);g.stroke();g.restore()}
      }
      text(g,north?'云谷学校':'云谷体育',113,77,51,white,750)
      text(g,north?'YUNGU SCHOOL':'YUNGU SPORTS',362,71,30,north?'#ffca58':'#a3e7df',800)
    })
    ink(north?'north':'gym',648,123,g=>{
      g.fillStyle=blue;g.fillRect(0,0,648,123)
      g.fillStyle=north?'#e2a42c':'#12958f';g.fillRect(4,4,122,115)
      text(g,'B1',65,90,77,white,800,'center')
      text(g,north?'教学':'球馆',152,83,57,white,700)
      text(g,north?'ACADEMIC':'SPORTS',302,85,north?38:51,white,700)
      text(g,'P',582,94,83,white,700,'center')
      g.lineWidth=5;g.strokeStyle=white;g.strokeRect(540,18,85,87)
    })
    for(let i=0;i<piers[north?0:1].length;i++){
      const tag=(north?'T':'S')+String(i+1).padStart(2,'0')
      ink(tag,126,182,g=>{
        const c=north?'#b4631d':'#066974'
        g.fillStyle=c;g.fillRect(0,0,126,182)
        text(g,north?'教 学':'球 馆',63,42,24,white,600,'center')
        line(g,white,1.5,16,57,110,57)
        text(g,tag,63,114,50,white,800,'center',108)
        text(g,'B1',63,157,25,white,700,'center')
      })
    }
  }
  ink('fleet',244,74,g=>{g.fillStyle='#295e67';g.fillRect(0,0,244,74);text(g,'Y U N G U',122,52,38,'#d3f4dc',600,'center')})
}
export function parking(fixtures){
  const stores=equipment(fixtures)
  const paper=printRoom(1536,1280,.42)
  garageInk(paper)
  const areas=piers.map((row,i)=>fixtures(i?'Court parking':'North parking',(kit,group)=>{
    const {part,origin,unit,tube,satin,lit}=kit
    const h=i?gymFloor:northFloor,colour=i?'#066974':'#b4631d'
    const signs=paper.batch(group,'Parking graphics')
    taskLighting(kit,!i)
    garageFinish(kit,!i)
    if(!i){
      // Rear of the auditorium: the *car park* face of the wall.
      for(const z of [-115.5,-105.4]){
        origin(51.16,h,z,-PI/2)
        part(unit,'#183947',0,1.505,0,3.008,.587,.057)
        signs.face('north',51.193,h+1.505,z,2.971,.558,PI/2)
      }
    }
    vehicles(kit,group,signs,fleet.filter(v=>v.y===h))
    for(const [j,[x,z,w=.8]]of row.entries()){
      const tag=(i?'S':'T')+String(j+1).padStart(2,'0')
      origin(x,h,z,.00195)
      const d=w+.009
      for(const [c,y,v]of [[colour,1.492,1.022],[colour,.872,.047],['#333b43',.127,.25]]){
        part(unit,c,0,y,0,d,v,d)
      }
      for(let k=0;k<4;k++){
        const yaw=PI*k*.5-.00195
        signs.face(tag,x+sin(yaw)*(d/2+.003),h+1.51,z+cos(yaw)*(d/2+.003),.572,.829,yaw)
        const u=k%2?1:-1,v=k>1?1:-1
        part(unit,'#252938',u*d*.5,.485,v*d*.5,.074,.932,.074)
        for(let t=0;t<3;t++)part(unit,'#efb540',u*d*.5,.28+t*.247,v*d*.5,.077,.124,.077)
      }
    }
    // Double-sided signs on drop rods. The lowest edge is at least
    // 2.52m above the driving lane. These are wayfinding colours, not exits.
    const gates=i?[[89.8,-60.35,4.6],[106,-60.35,4.6],[96.1,-42.1,4.6]]:[[30.4,-153.14,3.5],[45.13,-153.12,3.5],[12.46,-153.11,3.5]]
    for(const [x,z,H] of gates){
      const centre=i?3.053:2.819
      origin(x,h,z,-PI/2)
      part(unit,'#3e4141',0,centre,0,3.012,.593,.106,0,0,0,satin)
      for(const s of [-1,1]){
        const len=H-centre-.25
        part(tube,'#485264',1.135*s,H-len/2,0,.017,len,.017,0,0,0,satin)
        signs.face(i?'gym':'north',x+s*.055,h+centre,z,2.977,.56,s*PI/2)
      }
      part(unit,'#e0eacb',0,centre-.297,0,2.824,.012,.072,0,0,0,lit)
    }
    signs.finish()
  }))
  return p=>{
    stores(p)
    areas[0].visible=p.y<.45&&p.z< -87&&p.x<99
    areas[1].visible=p.y<.49&&p.z> -103&&p.x>22
  }
}
