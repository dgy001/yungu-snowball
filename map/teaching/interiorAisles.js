// After the first pass through the front doors, check the *other* side of
// each bench. Positions here move real pieces, never disable collision.
// Coordinates in the original 25 cm floor grid. IDs are survey indices.
const layout=new Map([
  // This is a double-sided book case after readingLayout. Keep its end
  // against the wall beyond the group table and off the entrance axis.
  [55, {stackEnd:[[83.80,-118.70,2]]}],
  // Clear both west doors and the aisle along the worktop. Access the
  // central work area between the benches instead of through the chairs.
  [3152, {art:[[66.73,-191.65],[62.08,-191.65],[66.73,-188.78],[62.08,-188.78]],
    lectern:[[64.19,-187.43]]}],
  [3154, {study:[[66.73,-170.90],[62.08,-170.90],[66.73,-168.02],[62.08,-168.02]],
    lectern:[[64.19,-166.64]]}],
  // South-facing entrances, left and right of the existing column.
  [3158, {study:[[45.05,-160.405],[45.05,-156.465],[47.43,-160.405],[47.43,-156.465],
    [53.23,-160.405],[53.23,-156.465],[50.23,-160.405],[50.23,-156.465]]}],
  [3028, {art:[[45.12,-106.345],[45.12,-103.155],[45.12,-100.235]]}],
  // Keep a longitudinal aisle through the reading room and the workshop.
  [1012, {study:[[37.15,-205.46],[30.49,-205.75],[43.68,-205.46]],
    locker:[[30.47,-203.79],[47.03,-203.79],[36.36,-208.01],[40.33,-207.71],[47.03,-207.71]]}],
  [1016, {study:[[14.83,-205.63],[21.908,-205.48]],
    locker:[[21.632,-207.54],[16.94,-207.33]], shelf:[[15.805,-203.927]]}],
  [105, {pupil:[[82.49,-20.52]],group:[[80.03,-20.68],[82.18,-14.6]]}],
  // Twin rooms on adjacent floors. Preserve the full-width walkway to
  // the board from the west entry beneath the projecting upper cabinets.
  [2061, {group:[[80.18,-112.91],[74.919,-112.75]],plant:[[72.75,-112.53]]}],
  [3011, {group:[[80.06,-138.31],[74.906,-137.902]],plant:[[72.75,-137.78]]}],
  [2096, {group:[[68.889,-48.39],[71.046,-48.76],[71.08,-51.24]],sofa:[[68.18,-52.45,0]],plant:[[69.13,-53.91]]}],
  [2160, {group:[null,[132.377,-20.939,3]]}],
  [4170, {group:[null,[132.377,-20.939,3]]}],
  [87, {study:[[65.58,-77.13],[62.60,-77.13]],sofa:[[62.72,-81.19],[60.34,-81.19]]}],
  [1068, {lab:[-103.63,-101.21,-98.79,-87.27,-89.69,-92.11].map(z=>[78.576,z])}],
  [1087, {art:[-70.33,-67.91,-65.49,-63.07,-60.65,-48.47,-50.89,-53.31,-55.73,-58.15].map(z=>[69.936,z])}],
  // The teaching wall and lectern must be on the same side of the
  // stair core / return. Leave the connecting doors fully open.
  [23, {study:[null,null,[-5.365,-177.48]]}],
  [2114, {lectern:[[151.62,-17.713]]}],
  [3066, {lectern:[[91.2,-21.417]]}],
  [2117, {lectern:[[76.95,-21.47]],shelf:[[68.12,-21.32,0]]}],
  [3053, {sofa:[[71.353,-51.75,2]],study:[[68.81,-51.86]],plant:[[70.96,-53.14]]}],
  [3050, {study:[[127.87,-62.116,3]],shelf:[[129.045,-60.536]]}],
  // Stop short of the two L-shaped partitions, including the smaller
  // return into the adjoining high-ceilinged room.
  [1023, {lectern:[[70.291,-178.451]],board:[[69.96,-177.248]]}],
  [3046, {study:[[79.048,-82.03]],sofa:[[78.993,-79.202,3]],board:[[84.18,-81.319]]}],
  [4043, {lectern:[[150.67,-17.53]],pin:[null,[142.636,-17.673]]}],
])
// Four long laboratories originally had a cupboard or bookshelf directly
// in front of the writing wall. Replace only the obstructing bays with a
// freestanding demonstration desk. Keep the side and rear storage.
const demonstration=new Map([
  [13,[64.934,-212.82,3,(x,z)=>z< -213&&x<68]],
  [1031,[65.378,-172.556,3,(x,z)=>z< -172.5&&x>62&&x<69]],
  [3027,[35.407,-104.721,2,(x,z)=>x<35.3&&z> -108]],
  [3064,[150.277,-17.854,1,(x,z)=>z> -18&&x>146]],
])
export function interiorAisles(f,i,items){
  // Two separate preparation bays interrupt the 5F studio. Their casework
  // is laid out separately, with a clear path from the east entrance.
  if(f===4&&i===43)items=items.filter(([k,x,z])=>k==='light'||k==='shade'||x<151.18||z> -25.25)
  const demonstrationSite=demonstration.get(f*1000+i)
  if(demonstrationSite){
    const [x,z,q,overlap]=demonstrationSite
    items=items.filter(([k,a,b])=>!((k==='locker'||k==='shelf')&&overlap(a,b)))
    items.push(['lectern',x,z,q])
  }
  const plan=layout.get(f*1000+i)
  if(!plan)return items
  const cursor={}
  return items.map(item=>{
    const [kind,,,q,...rest]=item
    const j=cursor[kind]??0
    cursor[kind]=j+1
    const move=plan[kind]?.[j]
    return move?[kind,move[0],move[1],move[2]??q,...rest]:item
  })
}
