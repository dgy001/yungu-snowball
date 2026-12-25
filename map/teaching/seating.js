import * as T from 'three'

// Tubular cantilever frame. The continuous path bends around each foot,
// then carries the seat and the shell without a solid rear leg.
const rail=new T.TubeGeometry(new T.CatmullRomCurve3([
  [-.158,.027,0],[.108,.027,0],[.154,.046,0],[.169,.102,0],
  [.139,.357,0],[.121,.399,0],[.079,.413,0],[-.142,.414,0],
  [-.171,.452,0],[-.197,.612,0]
].map(v=>new T.Vector3(...v))),14,.014,6,false)
// Curved shell with softened corners. UVs follow the moulding on both sides;
// only the front and back surfaces are perforated.
const shell=new T.BoxGeometry(1,1,1,1,8,10)
const v=shell.attributes.position,uv=shell.attributes.uv,norm=shell.attributes.normal
for(let i=0;i<v.count;i++){
  const z=v.getZ(i),y=v.getY(i)
  const k=1-.26*y*y-.76*Math.pow(2*y,8)*.131
  v.setX(i,v.getX(i)+5.23*z*z-.882*y+.29*y*y)
  v.setY(i,y-.611*z*z*(y+.29))
  v.setZ(i,z*k)
  if(Math.abs(norm.getX(i))>.99)uv.setXY(i,.5+z,.5+y)
  else uv.setXY(i,0,0)
}
shell.computeVertexNormals()
// The existing spring-room supports reach to 675 mm. Keep the barrel of
// the back against their tops even where chairs have been pulled out.
export function springBack({part,box,detail}){
  part(shell,'#515c60',.005,.659,0,.024,.305,.448,8)
  for(const s of [-1,1]){
    box('#4a5357',.013,.594,s*.185,.042,.164,.044,9)
    detail(true)
    box('#222d31',-.011,.606,s*.185,.008,.019,.02,5)
    detail(false)
  }
}
const foot=new T.CylinderGeometry(.026,.026,.038,8).rotateX(Math.PI/2)

export function cantilever({box,part,detail},x,z,s,dy,tone,swivel){
  const rot=s===-1?0:Math.PI
  const gray='#858b8e'
  box(tone,x,.454+dy,z,.389,.041,.402,9)
  part(shell,tone,x+s*.193,.704+dy,z,.021,.281,.442,swivel?9:8,0,rot)
  for(const sign of [-1,1]){
    const b=z+.155*sign
    box(tone,x+s*.171,.541+dy,z+.126*sign,.028,.173,.044,9,0,rot,.16*s)
    if(!swivel){
      // The load-bearing tube remains visible at all distances.
      part(rail,gray,x,0,b,1,1+dy/.41,1,5,0,rot)
    }
    detail(true)
    if(!swivel){
      box('#30373b',x+s*.138,.023,b,.073,.044,.047)
      box('#30373b',x-s*.122,.022,b,.067,.043,.047)
    }
    box('#363c40',x+s*.192,.613+dy,z+.126*sign,.01,.018,.018)
    detail(false)
  }
  if(swivel){
    box('#525e62',x,.222+dy*.5,z,.075,.414+dy,.075,5)
    for(let j=0;j<5;j++){
      const a=j*Math.PI*.4
      box('#41494d',x+.123*Math.cos(a),.073,z-.123*Math.sin(a),.265,.04,.046,5,0,a)
      detail(true)
      part(foot,'#20272b',x+.232*Math.cos(a),.032,z-.232*Math.sin(a),1,1,1,0,0,a)
      detail(false)
    }
  }
}
