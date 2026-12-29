// The settled pitch is a single triangulated surface. The match, client,
// map and renderer use the same survey and the same diagonal in each cell.
import {trunkX} from './festivalPaths.js'
import {obstacles} from './campus.js'
const {min,max,sin,cos,abs,sqrt,floor}=Math
export const step=.2, X=34,Z=72,nx=341,nz=721
const count=nx*nz
const ease=(a,b,x)=>{
  const t=min(1,max(0,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
// x,z and half width in stadium metres. Central shear is the primary
// break in the close-up. Splinters die away at different distances.
const branches=[
 [[-33,9,.12],[-29,7,1.2],[-24,5.4,1.7],[-19,4.5,1.2],[-14,2.5,1.6],[-9,2,2.6],[4,-1,3.2],[13,-3.3,2],[18,-4,1.6],[22,-6.2,1.75],[27,-4.3,1.1],[33,-7.2,.3]],
 [[-3,-3,2.4],[-7,-11,2.4],[-6,-17,1.85],[-9,-22,1.53],[-8,-26,2],[-13,-34,1.2],[-12,-41,1.6],[-18,-45,1.15],[-18.5,-50,1.2],[-25,-58.2,.13]],
 [[-10,-25,1.14],[-4,-34,1.6],[-7,-39,.76],[-4,-43,1.4],[-5,-49,.83],[2,-53,.4],[3,-60,.12]],
 [[-12,-33,1.3],[-19,-31,.88],[-21,-27,1.7],[-28,-26,1.37],[-33.1,-21,.35]],
 [[-4,-44,.41],[9,-49,1.86],[12,-55,1.4],[12.6,-59,1.7],[18,-65,.16]],
 [[11,-8,2.3],[16,-16,1.74],[23,-19,2.2],[25,-23,1.5],[32,-26,.32]],
 [[14,-14,1.2],[16,-22,.84],[10,-29,1.4],[12,-39,1.77],[7,-45,1.05],[9,-50,.7]],
 [[12,-38,1.33],[18,-36,1.8],[21,-37,.67],[24,-35,.8],[32,-38,.1]],
 [[17,-16,.8],[19,-13,1.42],[26,-13,.7],[29,-10,.4]],
 [[-10,-4,1.74],[-16,-8,2.2],[-18,-12,1.04],[-24,-10.2,1.6],[-31,-14,1.07],[-33,-13,.14]],
 [[-16,-9,1.06],[-15,-16,.61],[-20,-21,1.26],[-21,-27,.51]],
 [[-7,8,2.7],[-12,14,2.35],[-17,15,2.05],[-21,19,1.66],[-26,18.2,1.52],[-31,22,.96],[-33,21,.18]],
 [[-12,14,1.64],[-15,22,1.6],[-12,27,2.23],[-13,33,1.65],[-8,37,1.45],[-9,45,1.5],[-14.2,51,1.6],[-13,57,.98],[-18.5,65,.12]],
 [[-13,32,.67],[-18,35,1.37],[-22,33,1.16],[-28,36,.99],[-32,42,.22]],
 [[-9,44,.73],[-4,50,1.16],[2,48,1.46],[8,53,2.14],[6,60,1.18],[9,66,.73],[8,70,.15]],
 [[5,7,2.48],[6,15,2.12],[11,20,1.97],[10,24,2.4],[16,29,1.97],[15,33,1.14],[10,38,1.73],[12,42,1.2],[7,47,1.4],[8,54,.83]],
 [[11,20,1.6],[17,17.4,1.49],[19,19,1.28],[25,17,1.71],[28,21,1.13],[33,22,.23]],
 [[11,38,1.36],[18,38,1.22],[22,42,1.45],[26,41,1.39],[30,47,.25]],
 [[12,2,1.42],[18,1,1.88],[22,5,1.3],[25,5,.65]],
 [[-7,24,.11],[-9,23,1.04],[-15,22,1.15],[-20,19,.5]],
 [[-9,36,1.21],[-8,39,.52],[-3,40,.33],[-1,41,.09]],
]
let seed=16922
const random=()=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296
function split(out,a,b){
  const x=b[0]-a[0],z=b[1]-a[1],d=sqrt(x*x+z*z)
  if(d<.72){out.push(b);return}
  const t=.34+random()*.32,slip=(random()-.5)*.39
  const pivot=[a[0]+x*t+z*slip,a[1]+z*t-x*slip,max(.05,(a[2]+b[2])*(.42+.16*random()))]
  split(out,a,pivot)
  split(out,pivot,b)
}
export const faults=branches.map(line=>{
  const out=[line[0]]
  for(let i=1;i<line.length;i++)split(out,line[i-1],line[i])
  return out
})
let data
export function survey(){
  if(data)return data
  const displace=new Float32Array(count), damage=new Float32Array(count)
  const lateral=new Float32Array(count*2)
  const closest=new Float32Array(count).fill(200)
  const cuts=new Float32Array(count),widths=new Float32Array(count),sides=new Float32Array(count)
  // Sweep a band around each broken edge instead of testing every vertex
  // against every fracture. At forks the wider cut carries the overhang.
  for(const path of faults)for(let j=1;j<path.length;j++){
    const [a,b,w]=path[j-1],[c,d,h]=path[j], dx=c-a,dz=d-b
    const len=dx*dx+dz*dz,reach=4.5+max(w,h)*2
    const endX=min(nx-1,Math.ceil((X+max(a,c)+reach)/step))
    const endZ=min(nz-1,Math.ceil((Z+max(b,d)+reach)/step))
    const firstX=max(0,floor((X+min(a,c)-reach)/step))
    for(let iz=max(0,floor((Z+min(b,d)-reach)/step));iz<=endZ;iz++){
      const v=iz*step-Z-b
      for(let ix=firstX;ix<=endX;ix++){
        const u=ix*step-X-a, i=iz*nx+ix
        const t=min(1,max(0,(dx*u+dz*v)/len))
        const ex=u-dx*t,ez=v-dz*t
        const r=sqrt(ex*ex+ez*ez),radius=w+t*(h-w)
        const diff=r-radius*.44
        if(diff>=closest[i])continue
        closest[i]=diff
        widths[i]=radius
        sides[i]=dx*v>dz*u?1:-1
        const shove=1.04*(1-ease(.08,radius+2.92,diff))*min(1,radius)
        lateral[2*i]=shove*ex/(.05+r)
        lateral[2*i+1]=shove*ez/(.05+r)
      }
    }
  }
  for(let i=0;i<count;i++){
    if(closest[i]>6)continue
    const x=i%nx*step-X,z=floor(i/nx)*step-Z
    // Fade before the outer kerb. Leave both ramps, net feet, lane
    // stencils and fixed pieces of cover seated on their old foundations.
    const edge=33.41-sqrt(x*x+(max(0,abs(z)-36.5)*.95)**2)
    const rim=ease(.29,1.62,edge)
    const ramp=ease(2.97,5.15,abs(x))+(1-ease(2.97,5.15,abs(x)))*ease(5,10,abs(abs(z)-32))
    const numbers=x>22?ease(1.01,2.43,abs(z-28.43)):1
    const limit=rim*ramp*numbers
    if(!limit){lateral[i*2]=lateral[i*2+1]=0;continue}
    const b=sin(x*1.25+z*.44)*cos(z*1.72-x*.59)
    const rock=sin(x*6.13+z*.81)*cos(z*4.35+x*2.83)
    const side=sides[i],w=widths[i],d=closest[i]+.096*b+.073*rock
    const fold=sin(.51*x+z*.29)+.7*cos(z*.17-x*.56)+.47*rock
    const core=1-ease(-.17,.19,d)
    const bank=(1-ease(.06,1.63+w*(1.08+.27*fold),d))*ease(-.14,.41,d)
    const shelf=.63+.21*sin(.46*x-.23*z)+.12*cos(z*.97+x*.16)+.126*b
    const heave=(.38+1.17*w)*bank*shelf*(.75+side*(.235+.238*fold))
    const dirt=1-ease(.11,.84+.25*w+.39*b,d+.27*rock)
    const broken=(1-ease(.2,2.61+w,d))*(.128*rock+.115*b)
    const scale=limit*ease(.07,.59,w)
    damage[i]=min(1,scale*(dirt*.41+core*.59+.065*bank))
    // Keep the lowest point above the transition to the basement below
    // the north straight. Most of the relief comes from the raised lips.
    cuts[i]=max(-.197,heave+broken-core*(.25+.15*cos(x*1.32+z*1.8)))*scale
    lateral[2*i]*=scale;lateral[2*i+1]*=scale
  }
  for(const {x,z,r} of obstacles){
    const cx=x-trunkX
    if(abs(cx)>38||abs(z)>74)continue
    const bound=r+1.4
    for(let a=max(0,floor((X+cx-bound)/step));a<nx&&a*step<X+cx+bound;a++)
      for(let b=max(0,floor((Z+z-bound)/step));b<nz&&b*step<Z+z+bound;b++){
        const k=b*nx+a,d=sqrt((a*step-X-cx)**2+(b*step-Z-z)**2)
        const keep=ease(r*.88,r+1.23,d)
        cuts[k]*=keep
        damage[k]*=.37+.63*keep
      }
  }
  // Limit the grade of the loose earth on both sides. Each movement step
  // is <= 16 cm, so even diagonal sprints can get back out without a jump.
  for(let i=0;i<count;i++){
    displace[i]=min(cuts[i],1.88,(displace[i-1]??0)+.43,(displace[i-nx]??0)+.43)
  }
  for(let i=count-1;i>=0;i--)
    displace[i]=min(displace[i],(displace[i+1]??0)+.43,(displace[i+nx]??0)+.43)
  return data={displace,damage,lateral}
}
export function subsidence(x,z){
  const u=(x-trunkX+X)/step,v=(z+Z)/step
  if(u<1||v<1||u>=nx-2||v>=nz-2)return 0
  const du=u-floor(u),dv=v-floor(v),k=floor(u)+nx*floor(v)
  const a=survey().displace
  return du+dv<1 ? a[k]*(1-du-dv)+du*a[k+1]+dv*a[k+nx] :
    a[k+nx+1]*(du+dv-1)+(1-du)*a[k+nx]+(1-dv)*a[k+1]
}
