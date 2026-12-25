// Footprints match the raised turf inside the edging in CampusScene. Dimensions
// in metres. Play structures are interpretations of the 01:25–01:29 fly-through.
export const hut = {x:95.5,z:-60.25,y:10.128}
export const swing = {x:109.25,z:-60.5,y:10.114}
export const youngTrees = [
  [93.25,10.128,-61.5,4.48],
  [111.5,10.114,-59,3.69],
  [97.5,10.106,-47.75,4.07],
  [108,10.121,-49.25,4.83]
]
export function playSolids(){
  const ops=[]
  const add=(x,y,z,w,h,d)=>ops.push({type:'collider',min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]})
  const {x,y,z}=hut
  add(x,y,z,1.97,.265,1.97)
  // A lattice with two real sightlines and a low porch, open at both sides.
  for(const [lo,hi] of [[.26,.771],[.92,1.176],[1.448,1.875]])
    add(x,y+lo,z-.97,1.97,hi-lo,.079)
  for(const a of [-1,1])for(const b of [-1,1])add(x+a,y,z+b,.102,1.934,.102)
  // A stepped collision underside follows each half of the pitched roof.
  for(let i=-5;i<=5;++i){
    const h=2.644-.584*Math.abs(i*.25)
    add(x+i*.25,y+h-.148,z,.24,.193,2.69)
  }
  for(const a of [-1,1]){
    const {x,y,z}=swing
    for(const b of [-1,1])for(let j=0;j<4;++j)
      add(x+a,y+.477*j,z+b*(.65625-.1875*j),.092,.481,.12)
    add(x+.43*a,y+.354,z,.603,.134,.262)
  }
  add(swing.x,swing.y+1.878,swing.z,2.38,.11,.094)
  for(const [tx,ty,tz,h] of youngTrees) {
    add(tx,ty,tz,.21,h*.81,.21)
  }
  return ops
}
