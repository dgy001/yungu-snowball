import { siteMesh,plaque } from './siteMesh.js'
import { kindergarten } from './kindergarten.js'
import { features,court,pitchTurn,move,disc,mix,rect,slab,gate,decks,lanes,landing,playground,turfPatches,shoulder } from './southPlan.js'

export function southGround(scene,grain,evening) {
  const builder=siteMesh(scene,grain,evening)
  const {solid,pole,line,path,box}=builder
  kindergarten(scene,builder)
  const paint='#fff5de', green='#467664', blue='#49699d', trim='#324758'
  const palette={wood:'#a1785d',path:'#b8ac99',asphalt:'#4e5b62',play:'#d29d69',turf:'#427650'}
  for(const points of turfPatches)solid(points,-.148,-.132,'#6d8958','#7c955c','grass')
  for(const {points:p,base:y,top:h,tone}of features){
    const c=palette[tone]
    if(c)solid(p,y,h,c,c,'paving')
    if(tone==='kerb')solid(p,y,h,'#d1d8d9')
    if(tone==='bark')solid(p,y,h,'#735440')
    if(tone==='goal')solid(p,y,h,paint)
    if(tone==='net')solid(p,y,h,'#ccd6cf','#ccd6cf','screen')
  }
  // The joints turn with the bridge, including the two skew ends.
  for(let i=1;i<landing.length;i++){
    const [a,b]=landing[i-1],[c,d]=landing[i]
    for(let j=0;j<3;j++)line(mix(a,c,j/3),mix(b,d,j/3),.014,-.014,-.007,'#70533f',true)
    for(const [p,q] of [[a,c],[b,d]])line(p,q,.144,-.114,-.001,trim)
  }
  for(const [track,w,tone] of lanes){
    for(let i=1;i<track.length;i++){
      const a=track[i-1],b=track[i],l=Math.hypot(b[0]-a[0],b[1]-a[1])
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2
      if(tone==='wood')for(let j=0;j<l/.235;j++){
        const p=mix(a,b,j*.235/l)
        line(move(p,angle,w/2),move(p,angle,-w/2),.014,-.014,-.009,'#654d37',true)
      }
      if(w>12){
        line(a,b,.14,-.09,-.079,'#e4b45a')
        for(const s of [-1,1]){
          for(let d=0;d<l-1.15;d+=5.4){
            const end=Math.min(l,d+2.26)
            const q=t=>move(mix(a,b,t/l),angle,3.58*s)
            line(q(d),q(end),.135,-.086,-.076,paint)
          }
          const k=p=>move(p,angle,s*(w/2-.6))
          line(k(a),k(b),.19,-.09,-.074,paint)
        }
      }
      for(const s of [-1,1]){
        const k=p=>move(p,angle,(w/2-.09)*s)
        const y=tone==='wood'?-.001:tone==='path'?-.018:-.048
        line(k(a),k(b),.168,y-.103,y,tone==='wood'?trim:'#e1d6c3')
      }
    }
  }
  // Five-a-side pitch with paired recessed nets, plus a striped play track.
  const foot=(u,v)=>move(move(court,pitchTurn,u),pitchTurn+Math.PI/2,v)
  const mark=(a,b)=>line(foot(...a),foot(...b),.124,-.047,-.041,paint)
  for(const s of [-1,1]){
    mark([-16,s*12],[16,s*12])
    mark([s*16,-12],[s*16,12])
    mark([s*10,-6],[s*10,6])
    for(const m of [-1,1]){
      mark([s*10,m*6],[s*16,m*6])
      const back=foot(s*17.35,m*2.6),post=foot(s*16,m*2.6)
      line(post,back,.083,2.09,2.18,paint)
      pole(back,-.05,2.18,.045,paint)
      solid(rect(post,back,.038),-.052,2.14,'#afbabe','#8daaaa','screen')
    }
    for(let j=-2.6;j<=2.61;j+=.22)pole(foot(s*17.35,j),-.06,2.15,.013,paint,true)
    for(let j=.175;j<=2.18;j+=.24)line(foot(s*17.35,-2.6),foot(s*17.35,2.6),.024,j,j+.023,paint,true)
  }
  for(let i=-2;i<3;i++){
    const points=slab(foot(i*6.4,0),6.39,23.93,pitchTurn)
    if(i%2)solid(points,-.05,-.048,green,green,'paving')
  }
  mark([0,-12],[0,12])
  const circle=disc(court,3.9,54)
  path([...circle,circle[0]],.114,-.047,-.041,paint)
  // The short straight running lanes share the play court's axis.
  const activity=(u,v)=>move(move(playground,pitchTurn,u),pitchTurn+Math.PI/2,v)
  solid(slab(activity(-11.65,0),4.31,38.83,pitchTurn),-.065,-.059,blue,blue,'paving')
  for(let j=0;j<=4;j++){
    const u=-13.723+j*1.038
    line(activity(u,-19.15),activity(u,19.15),.068,-.059,-.052,paint)
  }
  for(const v of [-16.71,16.71]){
    line(activity(-13.72,v),activity(-9.57,v),.12,-.058,-.05,paint)
    for(let i=0;i<4;i++)line(activity(-13.66+i*1.038,v+1.22),activity(-13.09+i*1.038,v+1.22),.084,-.058,-.049,paint)
  }
  // Round floor markings remain flush and do not create invisible steps.
  for(const v of [-10.12,0,10.12]){
    const pts=disc(activity(2.78,v),3.52,36)
    path([...pts,pts[0]],.087,-.065,-.052,'#edd6ad',true)
    solid(disc(activity(2.78,v),.205,16),-.063,-.049,'#ffecd7')
  }
  // Paving near the garden entrance and the loop for drop-off.
  for(const [x,z,r] of decks){
    solid(disc([x,z],r),-.155,.37,'#b09c81','#829d77')
    solid(disc([x,z],r-.24),.372,.399,green)
  }
  // Place the pull-in bays along an actual edge of the turning lane.
  for(let i=0;i<8;i++)line(shoulder(6+i*2.54,3.23),shoulder(6+i*2.54,7.65),.115,-.099,-.071,paint)
  for(let j=0;j<6;j++){
    const z=-369.49+j*.98
    line([-25.7,z],[-18.6,z],.48,-.09,-.065,paint)
  }
  box([gate[0]+2.42,gate[1]],.21,8.5,2.79,3.68,green)
  for(let s of [1,-1])plaque(scene,[gate[0]+2.42+s*.112,gate[1]],3.23,s===1?0:Math.PI,8.46,.886,
    '云 谷 幼 儿 园','YUNGU   ·   荆大路 209 号',green)
  // A timber-faced bridge approach, with joint bands over the skew ends.
  for(const [p,q]of [[[87.58,-237.49],[91.48,-239.28]],landing[0]]){
    line(p,q,.22,-.16,.012,trim)
  }
  builder.build()
}
