import * as T from 'three'
import texture from './pennants.webp'
import {pennants} from './prizePlan.js'
// Separate UV islands so the crests and names read from both approaches.
export function houseRun({origin,part,unit,tube,satin},target){
  const points=[],uv=[],index=[]
  origin(0,0,0)
  for(const [i,x,y,z,w,h] of pennants){
    part(tube,'#995d25',x,y+h+.022,z,.023,w+.147,.023,0,0,Math.PI/2,satin)
    for(const a of [-1,1]){
      part(tube,'#39404a',x+a*.344,3.55,z,.008,.206,.008)
      part(unit,'#404549',x+a*.344,3.638,z,.083,.034,.076)
      part(tube,'#ddb262',x+a*(w/2+.067),y+h+.022,z,.031,.037,.031,0,0,Math.PI/2,satin)
    }
    for(const side of [-1,1])for(let j=0;j<=24;j++){
      const u=j/24
      for(let k=0;k<=8;k++){
        const v=k/8,n=points.length/3,t=1-v
        const fold=.016*Math.sin(23*u+i*.8)+.014*Math.sin(11*u+t*1.71)
        points.push(x+w*(u-.5),y+h*v-.023*t*Math.sin(u*3.142),z+t*fold+side*.002)
        uv.push((i+.005+.99*(side===1?u:1-u))/4,.004+v*.992)
        if(j&&k){
          if(side>0)index.push(n-10,n-1,n,n-10,n,n-9)
          else index.push(n-10,n,n-1,n-10,n-9,n)
        }
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  const map=new T.TextureLoader().load(texture)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const m=new T.Mesh(g,new T.MeshStandardMaterial({
    map,emissiveMap:map,emissive:0xffffff,emissiveIntensity:.42,roughness:.84,alphaTest:.52
  }))
  m.name='四院 · 体育展廊';m.receiveShadow=true
  target.add(m)
}
