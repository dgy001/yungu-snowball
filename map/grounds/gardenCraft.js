import * as T from 'three'

const {sin,cos,PI,hypot,atan2}=Math
// Strips are modelled with the grain along the first (local X) axis.
export function cedar(){
  const wood=new T.MeshStandardMaterial({roughness:.77})
  wood.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 fibre;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      fibre=position*vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
    `)
    s.fragmentShader='varying vec3 fibre;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float a=fibre.y+fibre.z+.0018*sin(fibre.x*18.+fibre.z*36.);
      float q=sin(137.*a+1.4*sin(a*45.+.7*sin(fibre.x*4.)));
      float f=sin(687.*a+1.6*q);
      float farGrain=1.-smoothstep(.002,.012,fwidth(a));
      diffuseColor.rgb*=1.+.105*q+.084*f*farGrain;
    `)
  }
  return wood
}
export function beam({part,unit,satin},c,a,b,w,d,material=satin){
  const [x,y,z]=a,[dx,dy,dz]=b.map((k,i)=>k-a[i])
  part(unit,c,x+dx/2,y+dy/2,z+dz/2,hypot(dx,dy,dz),w,d,-atan2(dz,dx),0,atan2(dy,hypot(dx,dz)),material)
}
export function stake({part,tube,satin},c,a,b,r,material=satin){
  const [x,y,z]=a,[dx,dy,dz]=b.map((k,i)=>k-a[i])
  part(tube,c,x+dx/2,y+dy/2,z+dz/2,r,hypot(dx,dy,dz),r,-atan2(dz,dx),0,-atan2(hypot(dx,dz),dy),material)
}
export function seed(n){
  return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296)
}

// Independent pen-and-finger branches and narrow leaves. No transparent
// billboard sorting through railings, and one static mesh per group.
export function saplings(parent,kit,sites){
  const pos=[],col=[],idx=[],colour=new T.Color()
  const v=(x,y,z)=>{pos.push(x,y,z);col.push(colour.r,colour.g,colour.b)}
  const {part,tube,origin}=kit
  const rng=seed(5711)
  const tau=PI*2
  function twig(a,b,r,R,c){
    const t=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize()
    const u=new T.Vector3().crossVectors(t,Math.abs(t.z)<.91?new T.Vector3(0,0,1):new T.Vector3(1,0,0)).normalize()
    const w=new T.Vector3().crossVectors(t,u)
    const n=r>.034?8:4
    for(let k=0;k<=n;k++){
      const m=pos.length/3,angle=tau*k/n
      const q=u.clone().multiplyScalar(cos(angle)).addScaledVector(w,sin(angle))
      colour.set(c).multiplyScalar(.76+rng()*.43)
      v(a[0]+q.x*r,a[1]+q.y*r,a[2]+q.z*r)
      v(b[0]+q.x*R,b[1]+q.y*R,b[2]+q.z*R)
      if(k)idx.push(m-2,m,m-1,m-1,m,m+1)
    }
  }
  function spray([x,y,z],angle,l,shade){
    const dx=l*cos(angle),dz=l*sin(angle)
    const end=[x+dx,y-.14-l*rng()*.68,z+dz]
    twig([x,y,z],end,.006,.001,'#7e7152')
    for(let i=0;i<21;i++){
      const t=i/22,sign=i%2?1:-1
      const a=angle+sign*(.56+rng())+t*.24
      const lx=x+dx*t,ly=y+(end[1]-y)*t,lz=z+dz*t
      const w=.012+.011*rng(),h=.083+.136*rng()
      const fall=.41+.53*rng(),m=pos.length/3
      colour.set(shade[Math.floor(rng()*shade.length)]).multiplyScalar(.64+.63*rng())
      v(lx,ly,lz)
      v(lx+h*cos(a)*.53+w*sin(a),ly-h*fall*.31,lz+h*sin(a)*.53-w*cos(a))
      v(lx+h*cos(a),ly-h*fall,lz+h*sin(a))
      v(lx+h*cos(a)*.52-w*sin(a),ly-h*fall*.48,lz+h*sin(a)*.52+w*cos(a))
      idx.push(m,m+1,m+2,m,m+2,m+3)
    }
  }
  for(const [k,[x,y,z,h]] of sites.entries()){
    const shade=k%2?['#899353','#687740','#939949','#666c39','#cfac59']:['#81924b','#677442','#849b5a','#9ca955','#6b7e45']
    origin(x,y,z)
    const root=[x,y-.06,z], yoke=[x+.035,y+1.5,z-.039]
    twig(root,yoke,.111,.075,'#594338')
    twig(yoke,[x+.19,y+h*.84,z],.079,.031,'#706153')
    for(let i=0;i<3;i++){
      const a=i*tau/3+k*.2
      stake(kit,'#856046',[.51*cos(a),.004,.51*sin(a)],[.035+.078*cos(a),1.429,-.039+.078*sin(a)],.039)
    }
    for(let i=0;i<3;i++)part(tube,'#45524b',.035,1.303+i*.041,-.039,.145-i*.01,.036,.145)
    for(let j=0;j<10;j++){
      const t=j/10,a=t*24.1+k*.43
      const len=h*(.24-.11*t)*(.72+.38*rng()),height=1.55+(h*.84-1.55)*t
      const joint=[x+.035+t*.155,y+height,z-.039+t*.039]
      const fork=[x+cos(a)*len*.66+.11,y+height+(h-height)*.42,z+sin(a)*len*.66]
      twig(joint,fork,.047-t*.022,.026-t*.014,'#655348')
      for(let b=0;b<4;b++){
        const angle=a+(b-1.5)*.7
        const tip=[fork[0]+cos(angle)*len*(.42+.43*rng()),fork[1]+(h-height)*(.12+.33*rng()),fork[2]+sin(angle)*len*(.42+.43*rng())]
        twig(fork,tip,.023-t*.01,.006,'#74624e')
        for(let p=0;p<6;p++)spray(tip,angle+p*2.36,.272+rng()*.334,shade)
      }
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
  const tree=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  tree.name='Courtyard trees and branchlets'
  tree.castShadow=tree.receiveShadow=true
  parent.add(tree)
}
