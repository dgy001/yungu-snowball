import {classrooms} from '../../src/classrooms.js'

// The terrace rooms already have desks, chairs, a suspended board, a clock
// and a display wall. A full-height locker here covers that board. The
// 0.9 m low run ends short of both side aisles and below the lowest pin-up.
export const lowRuns=classrooms.map(({x,y,z},i)=>({
  x:x-3.64,y,z:z-4.51,n:12,pitch:.428,h:.891,d:.371,i
}))
export function lowSolids(){
  return lowRuns.map(({x,y,z,n,pitch,h,d})=>({
    type:'collider',min:[x,y,z-n*pitch/2-.012],max:[x+d,y+h,z+n*pitch/2+.012]
  }))
}
export function lowUnits(stage){
  for(const {x,y,z,n,pitch,h,d,i} of lowRuns){
    stage('caseBack',0,x,y,z,0,h,d,n*pitch)
    for(const s of [-1,1])stage('caseEdge',0,x,y,z+s*(n*pitch+.015)*.5,0,h,d)
    for(let k=0;k<n;k++)stage('lowBay',(k+i*5+Math.floor(k/3)*2)%6,x,y,z+(k-5.5)*pitch,0,.889,.836,1)
  }
}

// Retain the exact seat pans, sleds, uprights and desk locations. The 24
// backs are four small CAD boxes per seat. Match their individual cap faces
// before substituting curved, perforated shells in the same sockets. A room
// may straddle two campus chunks. Never partially replace an unrecognised set.
export function refitBacks(root){
  const rooms=classrooms.map(r=>({r,faces:[],tops:new Map()}))
  root.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.name.startsWith('CampusWing')||mesh.geometry.index)return
    const {position:p,_finish:finish,color}=mesh.geometry.attributes
    if(!finish||!color)return
    const offset=mesh.position
    for(let i=0;i<p.count;i+=3){
      if(Math.round(255*finish.getX(i))!==19||Math.round(255*color.getX(i))!==75)continue
      const a=p.getY(i)+offset.y, b=p.getY(i+1)+offset.y, c=p.getY(i+2)+offset.y
      const x=p.getX(i)+offset.x,z=p.getZ(i)+offset.z
      const set=rooms.find(({r})=>Math.abs(x-r.x)<3.05&&Math.abs(z-r.z+4.31)<3.14&&
        Math.min(a,b,c)>r.y+.49&&Math.max(a,b,c)<r.y+.79)
      if(!set)continue
      set.faces.push([mesh,i])
      if(Math.abs(a-set.r.y-.782)>.002||Math.abs(a-b)>.001||Math.abs(a-c)>.001)continue
      const center=(u,v,w)=>(Math.min(u,v,w)+Math.max(u,v,w))*.5
      const cx=center(x,p.getX(i+1)+offset.x,p.getX(i+2)+offset.x)
      const cz=center(z,p.getZ(i+1)+offset.z,p.getZ(i+2)+offset.z)
      // Every pair faces the table between the two chairs.
      const dz=cz-set.r.z+4.31
      const side=[-2.151,-.211,1.729].some(t=>dz>t&&dz<t+.91)?3:1
      set.tops.set([cx.toFixed(3),cz.toFixed(3)].join('/'),[cx,set.r.y,cz,side])
    }
  })
  const changes=new Map(),anchors=[]
  for(const {faces,tops} of rooms){
    if(faces.length!==24*48||tops.size!==24)continue
    anchors.push(...tops.values())
    for(const [mesh,start] of faces){
      if(!changes.has(mesh))changes.set(mesh,new Set())
      changes.get(mesh).add(start)
    }
  }
  for(const [mesh,skip] of changes){
    const g=mesh.geometry, kept=[]
    for(let j=0;j<g.attributes.position.count;j+=3)if(!skip.has(j))kept.push(j,j+1,j+2)
    g.setIndex(kept)
  }
  return anchors
}
