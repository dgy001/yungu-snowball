import {cut} from './festivalRig.js'
import * as T from 'three'
import {duration,overlook} from './festival.js'
import {dice,surface,mesh,smooth} from './festivalTree.js'
const {sin,cos}=Math

// A distant set for the aerial camera, completely outside the walkable
// campus. Three separate ridgelines give the snow haze something to veil.
export function valley(root,scene){
  const rnd=dice(42084)
  const landscape=new T.Group()
  root.add(landscape)
  const peaks=Array.from({length:9},(_,i)=>({w:2**i*2+1,h:.47**i,p:rnd()*6.283}))
  const ridge=(a,k)=>peaks.reduce((n,v)=>n+v.h*sin(v.w*a+v.p+k*6.3),0)
  const hill=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false})
  for(let j=0;j<3;j++){
    const p=[],idx=[],c=[],n=1260
    for(let k=0;k<=48;k++){
      const u=k/48
      for(let i=0;i<=n;i++){
        const a=i/n*Math.PI*2
        const d=782+318*j+u*371+49*ridge(a,j*.42)
        const H=87+j*75+47*ridge(a+.23,j*.74)+32*ridge(3*a-.2,j*.53+.55)+10*ridge(11*a,j*.41)+4*ridge(27*a,.5*j)
        const wave=1.39*ridge(26*a+u*.53,4.2+u*1.13)+.53*ridge(46*a+u*.94,u*1.76)
        const y=-5+Math.max(15,H)*smooth(.0,1.,u)+wave*9.1*u+7.1*rnd()
        p.push(d*cos(a),y,d*sin(a))
        const shade=.57+.32*rnd()+.11*wave
        c.push(.071*shade,.116*shade,.158*shade)
        const m=p.length/3-1
        if(i&&k)idx.push(m-n-2,m-n-1,m,m-n-2,m,m-1)
      }
    }
    mesh(landscape,surface(p,idx,c),hill,false)
  }
  const original=['Perimeter survey','Aerial perspective'].map(name=>scene.getObjectByName(name))
  return time=>{
    const show=time>=cut.seam && time<duration
    landscape.visible=show
    for(const layer of original)if(layer)layer.visible=!show||time>=overlook
  }
}
