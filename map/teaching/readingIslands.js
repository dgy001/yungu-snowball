import * as T from 'three'

// The school visit shows three round tiers, open cross-shaped dividers,
// four upholstered arcs and a white centre table. The places of individual
// items are approximate. All dimensions below are metres on the 2F slab.
const rim=new T.CylinderGeometry(.5,.5,1,36)
const cover=new T.PlaneGeometry()
const honey='#d9aa69',maple='#edc88f',grain='#ac7b40'
const bindings=['#6d7753','#d89542','#354664','#62949d','#d4b88a','#ffefc3','#a34c37','#7692bf']
function drum(kit,color,y,diameter,h,finish){
  kit.part(rim,color,0,y,0,diameter,h,diameter,finish)
}

function bookstand(kit,v){
  const {box,part,detail,tube}=kit
  drum(kit,grain,.056,1.31,.084,1)
  for(let i=0;i<3;i++){
    const w=[1.56,1.49,1.166][i],y=.126+.414*i
    drum(kit,grain,y-.023,w-.026,.014,1)
    drum(kit,maple,y,w,.039,1)
    if(i===2)break
    box(honey,0,y+.21,0,1.064,.38,.036,1)
    box(honey,0,y+.21,0,.036,.38,1.064,1)
    // Picture books have patterned covers from the same atlas as the
    // display racks. Some bays are sparsely filled as in the visit view.
    for(let side=0;side<4;side++){
      const a=side*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
      const seed=v+side+4*i
      const at=(u,t)=>[u*c-t*s,u*s+t*c]
      if(seed%4===1){
        const [x,z]=at(.202,.119)
        box('#ddc39a',x,y+.172,z,.247,.304,.044,1,0,-a)
        const [u,b]=at(.202,.145)
        part(cover,'#ffffff',u,y+.172,b,.244,.303,1,232+(seed*3)%16,0,-a)
        continue
      }
      const len=seed%4===2?3:seed%4===3?0:9
      for(let j=0;j<len;j++){
        const [x,z]=at(.05+j*.046,.164)
        const h=.221+((j*13+seed)%7)*.015
        box(bindings[(seed*3+j*5)%8],x,y+.02+h/2,z,.043,h,.249,0,0,-a)
        detail(true)
        const [r,b]=at(.05+j*.046,.29)
        box('#f2e4ca',r,y+.069,b,.037,.022,.006,7,0,-a)
        detail(false)
      }
    }
  }
  detail(true)
  for(const s of [-1,1])for(const k of [-1,1])tube('#524539',.46*s,.036,.46*k,.081,.072,5)
  detail(false)
}
// A single rounded upholstered sector, reused with four rotations. Include
// its inside face and bevel so that a floor-level camera sees the piping.
function upholsteredArc(){
  const p=new T.Shape(),b=.681
  const pt=(r,t)=>[r*Math.cos(t),r*Math.sin(t)]
  p.moveTo(...pt(.92,-b))
  p.quadraticCurveTo(...pt(1.01,-b),...pt(1.01,-b+.09))
  p.absarc(0,0,1.01,-b+.09,b-.09,false)
  p.quadraticCurveTo(...pt(1.01,b),...pt(.92,b))
  p.lineTo(...pt(.519,b))
  p.quadraticCurveTo(...pt(.459,b),...pt(.459,b-.13))
  p.absarc(0,0,.459,b-.13,-b+.13,true)
  p.quadraticCurveTo(...pt(.459,-b),...pt(.519,-b))
  p.closePath()
  return new T.ExtrudeGeometry(p,{steps:1,depth:.362,bevelSegments:3,curveSegments:9,bevelSize:.037,bevelThickness:.034}).rotateX(-Math.PI/2)
}
let arc
function table(kit,v){
  arc??=upholsteredArc()
  const {part,box}=kit
  for(let i=0;i<4;i++){
    const a=Math.PI*i/2+(v?.185:-.117)
    const fabric=['#dab338','#adb739','#e9b83c','#c4bf49'][(i+v)%4]
    part(arc,'#846035',0,.017,0,.93,.143,.93,2,0,a)
    part(arc,fabric,0,.074,0,1,1,1,2,0,a)
    const theta=Math.PI*i/2
    box(honey,.157*Math.cos(theta),.302,-.157*Math.sin(theta),.062,.615,.063,1,0,theta,.223)
  }
  drum(kit,honey,.605,.817,.038,1)
  drum(kit,'#f5f1d8',.625,.825,.016,7)
}
export function readingIsland(type,kit,v){
  if(type==='roundStack')bookstand(kit,v)
  else table(kit,v)
}
