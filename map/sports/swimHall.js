// The pool is 25 m long, 16 m wide and follows the slight skew of the
// original tiled perimeter. The seven old strips stay as the immersed cables.
// The hollow discs are soft floating lane dividers. Swimming crosses them.
export const poolX=143.60826,poolZ=-17.40346,angle=.0019446
export function poolPoint(dx,dz) {
  return [poolX+dx-dz*angle, poolZ+dz+dx*angle]
}
export function floats(n,j){
  const x=Math.abs(n-99.5)
  if(x>60)return '#ec502a'
  if(x<2||Math.abs(x-40)<2)return '#182c54'
  if(Math.abs(j)===3)return '#f3b327'
  return (Math.floor(n/8)+Math.abs(j))%2?'#1f5b98':'#ecb730'
}
// Beams end on the existing piers. The glass above the long wall is clear.
export const beams=[134.604,143.004,151.404]
export const soffits=[-26.74,-25.56,-24.32,-23.08,-21.84,-20.6,-19.36,-18.12,-16.88,-15.64,-14.4,-13.16,-11.92,-10.68,-9.44,-8.2]
export const sconces=[
 [130.31,-28.132,1],[134.625,-27.422,1],[143.025,-27.406,1],[151.424,-27.389,1],[155.73,-28.378,1],
 [130.31,-7.213,-1],[134.588,-7.416,-1],[143,-6.458,-1],[151.38,-5.499,-1],
]
export function swimVolumes(){
  const result=[]
  function beam(x,z,w,d,h){result.push({type:'collider',min:[x-w/2,h,z-d/2],max:[x+w/2,9.9,z+d/2]})}
  for(const x of beams)beam(x,-17.39,.61,20.53,8.95)
  for(const z of soffits)beam(poolX,z,30.6,.245,9.46)
  return result
}
export function natatorium(kit){
  const {origin,part,unit,tube,lit,satin}=kit
  startingBlocks(kit)
  origin(poolX,-.131,poolZ,angle)
  // One shared batch, with the thin seams resolved by real silhouettes.
  for(let j=-3;j<=3;j++)for(let i=0;i<200;i++){
    const u=(i-99.5)*.125
    part(tube,floats(i,j),u,0,j*2.5,.072,.116,.072,0,0,Math.PI/2)
  }
  origin(0,0,0)
  for(const x of beams){
    part(unit,'#eee6d6',x,9.427,-17.39,.61,.952,20.53)
    part(unit,'#cecac1',x,8.944,-17.39,.635,.044,20.55)
  }
  for(const z of soffits){
    part(unit,'#f3f0e7',poolX,9.686,z,30.6,.458,.245)
    part(unit,'#dddcd6',poolX,9.459,z,30.605,.024,.262)
  }
  for(const z of [-26.91,-7.89]){
    part(unit,'#f6f2e9',143.6,9.31,z,30.86,1.18,.29)
    part(unit,'#a89981',143.6,8.706,z,30.78,.042,.32)
    part(unit,'#fff5d5',143.6,8.678,z,30.68,.018,.077,0,0,0,lit)
  }
  for(const [x,z,s]of sconces) {
    part(unit,'#d0c7b5',x,4.82,z+s*.047,.51,.095,.097,0,0,0,satin)
    part(unit,'#fff8dc',x,4.863,z+s*.12,.64,.026,.174,0,0,0,lit)
    part(unit,'#f6eee2',x,4.809,z+s*.171,.684,.112,.078)
    part(unit,'#fff4d4',x,4.748,z+s*.152,.562,.014,.095,0,0,0,lit)
  }
}

// Six amber starting blocks seen in the high school film (02:59).
// The broad east deck has clear approaches between blocks. The toe of the
// starting plate stops at the coping, outside the swim plane.
export const starts=Array.from({length:6},(_,j)=>poolPoint(12.912,(j-2.5)*2.5))
export function startingVolumes() {
  return starts.flatMap(([x,z])=>[
    {type:'collider',min:[x-.284,0,z-.24],max:[x+.257,.537,z+.24]},
    {type:'collider',min:[x-.394,.435,z-.314],max:[x+.385,.633,z+.314]},
  ])
}
export function startingBlocks({origin,part,unit,round,tube,satin}){
  const white='#fff9e9',amber='#fbb11b',blue='#314075',steel='#dedfdd'
  // The press-formed side cheeks are independent of the non-slip deck.
  for(const [lane,[x,z]]of starts.entries()){
    origin(x,0,z,angle)
    part(round,'#9fa5aa',0,.035,0,.58,.066,.509,0,0,0,satin)
    part(unit,white,.021,.284,0,.438,.472,.437)
    part(unit,amber,-.257,.426,0,.224,.161,.447,0,0,.345)
    for(const s of [-1,1]){
      part(round,amber,-.007,.433,s*.244,.733,.177,.062,0,0,.091)
      part(round,amber,-.008,.307,s*.235,.498,.354,.069)
      part(tube,steel,-.398,.276,s*.212,.022,.213,.022,0,0,.15,satin)
      for(const a of [-1,1])part(tube,'#a9a699',-.126+a*.176,.409,s*.276,.016,.011,.016,0,Math.PI/2,0,satin)
      // Discrete dark numerals inset into either cheek.
      const marks=['bc','abdeg','abcdg','bcfg','acdfg','acdefg'][lane]
      for(const k of marks){
        const dx='bc'.includes(k)?.052:'ef'.includes(k)?-.052:0
        const height=k==='a'?.108:k==='d'?-.108:k==='g'?0:'bf'.includes(k)?.054:-.054
        part(unit,'#18273c',-.012-dx*s,.336+height,s*.278,dx?.027:.123,dx?.109:.025,.005)
      }
    }
    part(tube,steel,-.386,.185,0,.022,.458,.022,0,Math.PI/2,0,satin)
    part(unit,white,-.005,.523,0,.762,.087,.61,0,0,.104)
    part(unit,blue,-.009,.573,0,.767,.026,.608,0,0,.104)
    part(unit,blue,.256,.654,0,.18,.026,.433,0,0,.598)
    for(const s of [-1,1])part(unit,amber,.27,.625,.217*s,.17,.094,.026,0,0,.413)
  }
}
