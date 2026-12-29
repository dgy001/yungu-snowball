import { entrance,reception,streets,island,serviceTrees } from './perimeterPlan.js'
import { move,mix,disc,slab,rect } from './southPlan.js'
import { enamel,siteMesh,plaque } from './siteMesh.js'

const charcoal='#384649', limestone='#d0c9b4',white='#fcf4d6', warm='#d1a465',steel='#5b686c'
const mark='#ffedbf',dark='#243c46'
function heading(scene,p,y,normal,w,h,num,address) {
  return enamel(scene,p,y,normal,w,h,(g,w,h)=>{
    const h0=h*180
    g.scale(1/180,1/180)
    const width=w*180,ox=(width-h0*8.14)*.5
    g.fillStyle=dark;g.fillRect(0,0,width,h0)
    g.font='650 '+h0*.56+'px "PingFang SC","Microsoft YaHei",sans-serif'
    g.textAlign='center';g.textBaseline='middle'
    g.fillStyle=white
    g.fillText('云 谷 学 校',ox+1.72*h0,h0*.526,3.34*h0)
    g.fillStyle='#83afa8';g.fillRect(ox+h0*3.64,h0*.22,h0*.016,h0*.56)
    g.fillStyle='#f7d291'
    g.fillText(num+' 号门',ox+4.95*h0,h0*.534,2.25*h0)
    g.fillStyle=white
    g.font='550 '+h0*.235+'px "PingFang SC","Microsoft YaHei",sans-serif'
    g.fillText(address,ox+h0*7.22,h0*.333,2.21*h0)
    g.font='600 '+h0*.206+'px Arial,sans-serif'
    g.fillText('G A T E    '+num,ox+h0*7.22,h0*.697,2.18*h0)
  })
}
export function entrances(scene,grain,evening) {
  const builder=siteMesh(scene,grain,evening)
  const {solid,box,line,pole}=builder
  const {x,z,span}=entrance
  // A clear span over the lane. All lower parts live on the two kerbs.
  for(const s of [-1,1]){
    const p=[x+s*span*.5,z]
    box(p,.862,2.11,-.14,4.96,limestone)
    box(p,.898,2.147,-.14,.347,charcoal)
    box(p,.903,2.162,3.85,4.28,charcoal)
    for(let j=-3;j<=3;j++)box([p[0]+.452*s,z+j*.293],.047,.13,.347,3.854,warm,0,true)
    for(const k of [-1,1]) {
      const q=[p[0],z+k*1.086]
      plaque(scene,q,2.43,k*Math.PI/2,.773,.939,'1','GATE',dark)
      box([p[0],z+1.069*k],.704,.028,1.1,1.85,steel,0,true)
    }
  }
  box([x,z],18.09,2.54,4.28,4.981,charcoal)
  box([x,z],18.19,2.64,4.962,5.035,'#d3dce1')
  for(let j=-7;j<=7;j++)solid(slab([x+j*1.04,z],.036,2.01),4.248,4.298,white,white,j%3?'wall':'lamp',true)
  for(const s of [-1,1]){
    heading(scene,[x,z+1.279*s],4.616,s*Math.PI/2,10.247,.685,1,'灯彩街')
    const {x:a,z:b}=reception
    const u=a+2.492*s
    const rim=a+3.197*s
    box([a+2.742*s,b],.916,9.53,3.389,4.332,dark)
    heading(scene,[rim+.025*s,b],3.858,s===1?0:Math.PI,9.504,.922,2,'荆大路 269 号')
    for(const t of [-1,1]){
      const p=[u,b+t*5.46]
      box(p,.128,1.58,1.31,3.381,dark)
      plaque(scene,[u+.071*s,p[1]],2.378,s===1?0:Math.PI,1.56,1.724,'2','GATE',dark)
      solid(slab(p,.168,1.69),3.371,3.403,white,white,'lamp',true)
    }
  }
  // Painted bay markings and a planted divider follow the surveyed change
  // of grade. Low paint only, so the ramp and both walkways remain open.
  for(const [lane,w] of streets){
    for(let j=1;j<lane.length;j++){
      const a=lane[j-1],b=lane[j],d=Math.hypot(a[0]-b[0],a[1]-b[1])
      const angle=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2
      const t=w>10?.035:a[0]>149?-.108:-.097
      solid(rect(a,b,w),-.155,t,'#697274','#636d72','paving')
      if(j>1)solid(disc(a,w/2,24),-.16,t,'#697274','#636d72','paving')
      if(w>10){
        for(let k=0;k<11;k++){
          const v=139.29+k*1.184
          line([v,87.12],[v,91.32],.594,t+.01,t+.019,white)
        }
      }else{
        for(let k=0;k<d-1.6;k+=5.2)line(mix(a,b,k/d),mix(a,b,(k+1.78)/d),.124,t+.002,t+.012,mark)
        for(const s of [-1,1])line(move(a,angle,(w/2-.19)*s),move(b,angle,(w/2-.19)*s),.142,t-.03,t+.016,white)
      }
    }
  }
  for(let j=1;j<island.length;j++){
    const a=island[j-1],b=island[j]
    line(a,b,1.87,-.15,.106,limestone)
    line(a,b,1.617,.105,.16,'#76917a')
  }
  for(const [j,p] of serviceTrees.entries()){
    pole(p,-.16,3.85+.36*Math.sin(j*3.4),.146,'#725039')
  }
  for(let j=0;j<7;j++){
    const c=164.58+9.035*j
    const p=[c,90.02-.023*j*j]
    pole(p,-.155,5.91,.088,steel)
    pole(p,-.15,.81,.156,charcoal)
    box([c,p[1]-.69],.21,1.574,5.718,5.93,charcoal)
    solid(slab([c,p[1]-1.02],.32,.942),5.656,5.72,'#fff2cb','#fff2cb','lamp')
  }
  builder.build()
}
