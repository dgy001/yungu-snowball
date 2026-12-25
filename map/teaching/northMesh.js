import * as T from 'three'
import {carve} from '../../src/architecture.js'
import {skew,flightsInWell,pitch,rise,midDeck,slab,railLines,uprights} from './northWell.js'

// Remove the temporary guards across the two unfinished ends. The north
// door, jambs, floor edges and rail alongside the original stair stay put.
const openings=[
 ['Campus201',[82.892,.0001,-163.865],[84.193,1.12,-163.759]],
]
// Filter complete triangles of the lower transverse rail at unpack time.
// Clipping a post at floor level leaves its mounting face in the stone.
export function northStop(p,i){
  if(p[i]<81.47||p[i]>82.96||p[i+2]< -163.73||p[i+2]> -163.63)return false
  for(let j=i;j<i+9;j+=3){
    const u=p[j]+skew*p[j+2],v=p[j+2]-skew*p[j]
    if(u<81.18||u>82.615||v< -163.866||v> -163.811||
      p[j+1]< -2.871||p[j+1]> -1.764)return false
  }
  return true
}
export function connectNorthWell(root){
  for(const [name,min,max] of openings){
    let cut=0
    root.traverse(m=>{
      if(!m.isMesh||m.name!==name||m.position.y!==0)return
      const g=carve(m.geometry,{min,max})
      if(g===m.geometry)return
      g.computeBoundingBox()
      g.computeVertexNormals()
      m.geometry=g
      cut++
    })
    if(!cut)throw Error('North stair guard not found in '+name)
  }
  const mesh=new T.Mesh(northGeometry())
  mesh.name='CampusNorthReturn'
  root.add(mesh)
}
const stone=[175,173,166,16],metal=[52,62,72,15],wall=[153,157,157,38]
export function northGeometry(){
  const positions=[],colors=[],surfaces=[],uv=[]
  // Input points are [U,Y,V]. Orient each face against the actual
  // outward normal, including the two mirrored sides of the return.
  function face(a,b,c,normal,paint,distance){
    const x=b.map((v,i)=>v-a[i]),y=c.map((v,i)=>v-a[i])
    const d=(x[1]*y[2]-x[2]*y[1])*normal[0]+(x[2]*y[0]-x[0]*y[2])*normal[1]+(x[0]*y[1]-x[1]*y[0])*normal[2]
    if(Math.abs(d)<1e-9)return
    for(const [u,h,v]of (d>0?[a,b,c]:[a,c,b])){
      positions.push((u-v*skew)/(1+skew**2),h,(v+u*skew)/(1+skew**2))
      colors.push(paint[0],paint[1],paint[2])
      surfaces.push(paint[3],0,normal[1]>0?209:174,126)
      uv.push(distance?distance(v):0,distance?-pitch:0)
    }
  }
  function plane(a,b,c,d,n,paint,dist){
    face(a,b,c,n,paint,dist)
    face(c,d,a,n,paint,dist)
  }
  function prism(left,right,edges,paint,nose){
    const list=edges.map(([v,h])=>new T.Vector2(v,h))
    const triangles=T.ShapeUtils.triangulateShape(list,[])
    for(const side of [left,right]){
      const pts=edges.map(([v,h])=>[side,h,v])
      for(const [a,b,c]of triangles)face(pts[a],pts[b],pts[c],[side===left?-1:1,0,0],paint)
    }
    const sign=T.ShapeUtils.isClockWise(list)?-1:1
    for(let i=0;i<edges.length;i++){
      const [v,h]=edges[i],[z,y]=edges[(i+1)%edges.length]
      const n=[0,(v-z)*sign,(y-h)*sign]
      const dist=nose && n[1]>0 && h===y && Math.abs(Math.abs(v-z)-pitch)<.001? t=>Math.abs(t-v):null
      plane([left,h,v],[right,h,v],[right,y,z],[left,y,z],n,paint,dist)
    }
  }
  function slabBox(x0,x1,z0,z1,h,s,paint){
    prism(x0,x1,[[z0,h],[z1,h],[z1,h-s],[z0,h-s]],paint)
  }
  for(const {left,right,foot,dir,h}of flightsInWell){
    const profile=[[foot,h-slab]]
    for(let i=0;i<9;i++){
      const height=h+(i+1)*rise
      profile.push([foot+dir*i*pitch,height],[foot+dir*(i+1)*pitch,height])
    }
    profile.push([foot+dir*9*pitch,h+9*rise-slab])
    prism(left,right,profile,stone,true)
  }
  slabBox(...midDeck,slab,stone)
  slabBox(82.574,83.874,-161.423,-161.283,midDeck[4],slab,stone)
  // Tie the side rail of the surviving first flight into the return.
  slabBox(82.565,82.606,-163.86,-163.795,-1.745,1.135,metal)
  slabBox(82.406,82.61,-163.861,-163.781,-1.71,.049,metal)
  // Close the two exposed ends of the original 60 mm parapet.
  for(const u of [82.574,83.874])
    slabBox(u-.005,u+.005,-164.004,-163.942,1.1,1.1,wall)
  for(const [p,q,dir,h]of railLines){
    const end=q+dir*9*pitch,top=h+9*rise
    prism(p-.024,p+.024,[[q,h+.023],[end,top+.023],[end,top-.023],[q,h-.023]],metal)
  }
  for(const [u,v,h]of uprights){
    slabBox(u-.021,u+.021,v-.021,v+.021,h+.989,1.138,metal)
    slabBox(u-.036,u+.036,v-.036,v+.036,h+.012,.023,metal)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('color',new T.Uint8BufferAttribute(colors,3,true))
  g.setAttribute('_finish',new T.Uint8BufferAttribute(surfaces,4,true))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  g.computeBoundingBox()
  return g
}
