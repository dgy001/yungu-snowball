// Shared, deterministic collision geometry. The server never imports Three.
// Path coordinates are local to the root flare at (5.5,0). Width is a half-width.
const {sin,cos,PI,hypot}=Math
export const trunkX=5.5
export const paths=[],clearings=[],cabins=[]
const bins=new Map(),walls=[]
const key=(x,z)=>Math.floor(x/4)+64*Math.floor(z/4)
function triangle(a,b,c,depth) {
  const x=b.x-a.x,z=b.z-a.z,u=c.x-a.x,v=c.z-a.z
  const det=x*v-z*u
  if(Math.abs(det)<1e-6)return
  const q={a,xx:v/det,xz:-u/det,zx:-z/det,zz:x/det,dy:b.y-a.y,ey:c.y-a.y,depth}
  for(let i=Math.floor(Math.min(a.x,b.x,c.x)/4);i<=Math.floor(Math.max(a.x,b.x,c.x)/4);i++)
    for(let j=Math.floor(Math.min(a.z,b.z,c.z)/4);j<=Math.floor(Math.max(a.z,b.z,c.z)/4);j++){
      const k=i+64*j
      if(!bins.has(k))bins.set(k,[])
      bins.get(k).push(q)
    }
}
function trail(kind,n,sample,depth) {
  const route=Array.from({length:n+1},(_,i)=>sample(i/n))
  for(let i=0;i<=n;i++){
    const a=route[Math.max(0,i-1)],b=route[Math.min(n,i+1)],p=route[i]
    const l=hypot(b.x-a.x,b.z-a.z)
    p.nx=(b.z-a.z)/l;p.nz=(a.x-b.x)/l
    const edge=s=>({x:p.x+p.nx*p.w*s,z:p.z+p.nz*p.w*s,y:p.y})
    p.left=edge(-1);p.right=edge(1)
    if(!i)continue
    triangle(a.left,a.right,p.left,depth)
    triangle(p.left,a.right,p.right,depth)
  }
  paths.push({kind,route,depth})
  return route
}
const radial=(a,r,y,w)=>({x:r*sin(a),z:r*cos(a),y,w})
function clearing(p,r) {
  const rim=Array.from({length:44},(_,i)=>{
    const a=i*PI/22,d=r*(1+.029*cos(7*a+p.y)+.048*sin(3*a))
    return {x:p.x+d*sin(a),z:p.z+d*cos(a),y:p.y}
  })
  rim.forEach((q,i)=>triangle(p,q,rim[(i+1)%rim.length],1.8))
  clearings.push({...p,r,rim})
}
// The two roots begin inside the goal lines. The northern route joins
// the first bend from behind, so coming around either side is useful.
for(const sign of [1,-1])trail('root',24,t=>{
  const r=33.9-18.5*t
  return {x:sign*(1.23*(1-t)+1.09*sin(PI*t)),z:sign*r,y:.044+6.12*Math.min(1,t/.78),w:2.35+.64*t+.22*sin(PI*t*3)}
},1.36)
trail('girdle',44,t=>radial(PI*(1+t),15.4,6.164,2.91),1.86)
const theta=t=>t*PI*4.5
export const ascent=trail('vine',234,t=>{
  const a=theta(t)
  const segment=t*9,u=segment%1
  const climb=Math.floor(segment)+u-sin(u*PI*2)*.15
  return radial(a,15.4+1.67*sin(.67*a)*sin(a)+.81*sin(2*a),6.164+climb*8,2.51+.28*cos(3*a))
},2.08)
clearing(ascent[0],4.08)
clearing({x:0,y:6.164,z:-15.4},3.49)
function shelter(p,a){
  const h={x:p.x,y:p.y,z:p.z,a}
  cabins.push(h)
  // A cedar lodge with an open porch, two side walls and a view through
  // the window in its rear gable. Local +Z points out along the limb.
  for(const [u,v,w,l] of [[-2.67,0,.14,2.6],[2.67,0,.14,2.6],[0,2.54,2.73,.12]]){
    walls.push({x:p.x+cos(a)*u+sin(a)*v,z:p.z-sin(a)*u+cos(a)*v,
       y:p.y,w,l,nx:cos(a),nz:-sin(a)})
  }
}
for(const [j,length,bend] of [[1,18,-2],[2,24,4.9],[4,26,-5.1],[5,29,4.6],[7,25,-3.1],[8,38,6],[9,37,-4]]){
  const a=j*PI*.5,start=ascent[j*26]
  clearing(start,j===9?3.56:2.81)
  const side=trail('limb',34,t=>{
    const x=bend*sin(t*PI),r=length*t
    return {x:start.x+r*sin(a)+x*cos(a),z:start.z+r*cos(a)-x*sin(a),
      y:start.y+3.8*(.5-.5*cos(Math.min(1,t*1.28)*PI)),
      w:2.47+.77*cos(t*5)+.56*sin(11*t)}
  },2.39)
  const p=side[34]
  clearing(p,j===9?9.2:6.85)
  if(j!==1&&j!==7)shelter({...p,x:p.x+1.85*sin(a),z:p.z+1.85*cos(a)},a)
}
export function shelterHit(x,y,z,margin=0) {
  if(y<17||y>86||Math.abs(z)>68||x< -47||x>71)return false
  for(const p of walls){
    if(y<p.y-.04||y>p.y+2.69)continue
    const u=x-trunkX-p.x,v=z-p.z
    if(Math.abs(u*p.nx+v*p.nz)<p.w+margin&&Math.abs(v*p.nx-u*p.nz)<p.l+margin)return true
  }
  return false
}
export function woodFloor(x,z,limit) {
  x-=trunkX
  if(Math.abs(x)>65||Math.abs(z)>66)return -Infinity
  const list=bins.get(key(x,z))
  let best=-Infinity
  if(list)for(const q of list){
    const u=x-q.a.x,v=z-q.a.z
    const l=u*q.xx+v*q.xz,h=u*q.zx+v*q.zz
    if(l<-.00001||h<-.00001||h+l>1.00001)continue
    const y=q.a.y+l*q.dy+h*q.ey
    if(y>best&&y<=limit)best=y
  }
  for(const h of cabins)if(h.y+2.7<limit){
    const u=x-h.x,v=z-h.z
    if(Math.abs(v*cos(h.a)+u*sin(h.a))>3.18)continue
    const dx=Math.abs(u*cos(h.a)-v*sin(h.a))
    const roof=h.y+5.32-dx*.82
    if(dx<3.16&&roof<=limit)best=Math.max(best,roof)
  }
  return best
}
export function woodHit(x,y,z,margin=0) {
  if(y>88||y<-.1||Math.abs(x-trunkX)>65||Math.abs(z)>66)return false
  if(shelterHit(x,y,z,margin))return true
  const t=woodFloor(x,z,y+1.46+margin)
  return y<t+margin&&y>t-1.46-margin
}
