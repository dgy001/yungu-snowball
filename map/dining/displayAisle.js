// Preserve the frames, original print proportions and full steel feet.
// Centre the two free-standing boards on the fixed lights between the
// three actual entrances. Positions in metres, around the original sill.
export const boards=[
  {old:-88.4565,z:-89.185,x:75.116},
  {old:-87.2865,z:-86.535,x:75.114}
]
const slide=.27
export const boardCuts=boards.map(({old,x})=>({
  type:'cut',min:[x-.32,.001,old-.654],max:[x+.32,2.29,old+.654]
}))
// Exact ends along the aisle. Include a ball radius and half a step of
// clearance across the thin steel face for the 22 cm projectile sweep.
const impact=.14
export const boardSolids=boards.flatMap(({x,z})=>[
  {type:'collider',min:[x+slide-.194,.01,z-.5],max:[x+slide+.194,.06,z+.5]},
  {type:'collider',min:[x+slide-impact,.01,z-.458],max:[x+slide+impact,2.27,z+.458]}
])
export function separateBoards(root){
  root.traverse(m=>{
    if(!m.isMesh||m.position.y!==0||!['Campus203','CampusDetails','CampusArt'].includes(m.name))return
    const g=m.geometry
    if(!g.boundingBox)g.computeBoundingBox()
    const {min,max}=g.boundingBox
    if(max.x<74.91||min.x>75.32||min.y>2.28||max.y<0||min.z> -86.77||max.z< -88.97)return
    const pos=g.getAttribute('position')
    let moved=false
    for(let i=0;i<pos.count;i+=3){
      let board
      for(let j=i;j<i+3;j++){
        const x=pos.getX(j),y=pos.getY(j),z=pos.getZ(j)
        const side=boards[z< -87.87?0:1]
        if(x<74.919||x>75.312||y<.005||y>2.277||Math.abs(z-side.old)>.503||(board&&side!==board)){
          board=null
          break
        }
        board=side
      }
      if(!board)continue
      for(let j=i;j<i+3;j++){
        pos.setX(j,pos.getX(j)+slide)
        pos.setZ(j,board.z+pos.getZ(j)-board.old)
      }
      moved=true
    }
    if(moved){
      pos.needsUpdate=true
      g.computeBoundingBox()
      g.computeBoundingSphere()
    }
  })
}
