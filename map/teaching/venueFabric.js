import * as T from 'three'

// Cut every panel to the visible opening. The ribs are geometry so the
// profile and pitch remain visible when a player walks along the window.
export function fabricRun(group,a,b,low,high,{pitch=.134,depth=.045,sheer=false,tint='#25262f',phase=0}={}){
 const [x,z]=a,dx=b[0]-x,dz=b[1]-z,d=Math.hypot(dx,dz)
 const steps=Math.ceil(d/pitch)*9,rows=7,p=[],uv=[],colors=[],faces=[]
 const cloth=new T.Color(tint)
 for(let j=0;j<=rows;j++)for(let i=0;i<=steps;i++){
   const u=i/steps,v=j/rows,t=phase+Math.PI*2*u*steps/9
   const fold=t+.334*Math.sin(t*.38+.8*v)+.237*Math.sin(2.4*v+t*.07)+.43*Math.sin(t*.143)
   const f=.79*Math.sin(fold)+.21*Math.sin(2*fold+.35)
   const offset=f*depth*(1.02-.28*v)
   const hem=(1-v)**6*(f+.6*Math.cos(t*.325))*.014
   p.push(x+dx*u+dz*offset/d,low+(high-low)*v+hem,z+dz*u-dx*offset/d)
   const light=(.80+.236*Math.cos(fold-.329)+.093*f)*(.73+.28*Math.sin(v*2.94))
   colors.push(cloth.r*light,cloth.g*light,cloth.b*light)
   uv.push(u,v)
   const n=j*(steps+1)+i
   if(i&&j)faces.push(n-steps-2,n-steps-1,n,n,n-1,n-steps-2)
 }
 const g=new T.BufferGeometry()
 for(const [key,arr,size] of [['position',p,3],['color',colors,3],['uv',uv,2]])g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
 g.setIndex(faces)
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:sheer,opacity:sheer?.685:1,depthWrite:!sheer,forceSinglePass:true})
 const m=new T.Mesh(g,mat)
 m.name=sheer?'Voile':'Black velour'
 m.renderOrder=sheer?4:0
 group.add(m)
}
// A single draw per room. Projector halos share the original depth buffer
// and write no depth, so an opaque wall, beam or player cuts off the flare.
export function lensFlare(group,lights){
 const g=new T.InstancedBufferGeometry()
 const quad=new T.PlaneGeometry()
 g.index=quad.index
 g.setAttribute('position',quad.attributes.position)
 g.setAttribute('uv',quad.attributes.uv)
 g.setAttribute('bulb',new T.InstancedBufferAttribute(new Float32Array(lights.flat()),4))
 g.instanceCount=lights.length
 const m=new T.Mesh(g,new T.ShaderMaterial({
   vertexShader:'attribute vec4 bulb; varying vec2 t; void main(){ t=uv*2.-1.;vec4 p=modelViewMatrix*vec4(bulb.xyz,1.);p.xy+=bulb.w*position.xy;gl_Position=projectionMatrix*p;}',
   fragmentShader:'varying vec2 t; void main(){float d=dot(t,t);float e=.62*exp(-43.*d)+.185*exp(-8.*d)+.035*exp(-3.*d);gl_FragColor=vec4(vec3(1.,.964,.855)*e,1.);}',
   transparent:true,blending:T.AdditiveBlending,depthTest:true,depthWrite:false,toneMapped:false
 }))
 m.frustumCulled=false
 m.name='Lenses'
 group.add(m)
}
export function cassette(parts,top,dim=false){
 const {unit,round,tube,part}=parts
 const shell=dim?'#a5b5b1':'#f2eee3',slat=dim?'#586369':'#908b82'
 part(unit,dim?'#535e62':'#a29c90',0,top+.253,0,.794,.504,.794)
 part(round,shell,0,top,0,.966,.087,.966)
 part(round,'#484a4c',0,top-.044,0,.815,.021,.815)
 part(round,shell,0,top-.057,0,.719,.022,.719)
 part(tube,slat,0,top-.076,0,.325,.025,.325)
 part(tube,'#454745',0,top-.092,0,.304,.015,.304)
 for(let i=-13;i<14;i++){
   const x=i*.0214
   part(unit,slat,x,top-.105,0,.012,.028,2*Math.sqrt(.0934-x*x),0,0,-.22)
 }
 part(unit,'#8cd9aa',.291,top-.072,.299,.036,.012,.013,0,0,0,parts.lit)
}
export function softShadow(group,stamps){
 const alpha=document.createElement('canvas')
 alpha.width=alpha.height=128
 const c=alpha.getContext('2d'),g=c.createRadialGradient(64,64,2,64,64,64)
 for(const [p,a] of [[0,.95],[.45,.78],[.72,.26],[1,0]])g.addColorStop(p,'rgba(34,23,19,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(alpha)
 tex.colorSpace=T.SRGBColorSpace
 const mat=new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.48,depthWrite:false})
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(),mat,stamps.length)
 const m=new T.Object3D()
 for(const [i,[x,y,z,w,d,theta=0]] of stamps.entries()){
   m.position.set(x,y,z)
   m.rotation.set(-Math.PI/2,-theta,0,'YXZ')
   m.scale.set(w,d,1)
   m.updateMatrix()
   mesh.setMatrixAt(i,m.matrix)
 }
 mesh.renderOrder=1
 mesh.computeBoundingSphere()
 group.add(mesh)
}
