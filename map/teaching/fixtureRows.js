// Visible survey of the two lower floors. There are pairs of 290 x 170 mm
// faces 360 mm apart. Keep their centres, pitches, and the 2 mm/m wall skew.
// x,z at the front rim; q points into the aisle. Upper floors have a different plan.
export const fixtures = [
  ...[-219.771,-220.471,-221.171,-221.871,-222.571,-223.251].map((z,j)=>[0,-6.939+.0014*j,z,0]),
  ...Array.from({length:6},(_,j)=>[1,-6.899+.00118*j,-214.062-.65*j,0]),
  [1,-3.446,-148.928,2],[1,-3.444,-149.848,2],
  ...[-77.666,-78.366,-79.066,-79.766,-80.466,-82.616,-83.316,-84.016].map(z=>[1,60.136-(z+77.666)*.0019,z,0]),
  ...Array.from({length:3},(_,j)=>[1,75.165+j*.65,-162.097+.00125*j,3]),
  ...Array.from({length:4},(_,j)=>[1,76.88+.00126*j,-162.648-.65*j,2]),
]
// A support spine behind the row that would otherwise be suspended in air.
// Leave the high window and the gaps between the end returns as modelled.
export const serviceBack=[-7.305,-221.506,4.035]

// On other floors the ceramic fronts are absent, but the ends of 0.55 m
// dividers still define individual 650 mm bays. Skip the half bay by the shaft.
export const upperFixtures=[]
for(const f of [2,3]){
  for(let j=0;j<4;j++)upperFixtures.push([f,76.985-.00125*j,-164.60+.65*j,2])
  for(let j=0;j<3;j++)upperFixtures.push([f,75.17+.65*j,-161.997+.00125*j,3])
}
// The unpartitioned end against the -38.429 riser faces the last basin.
// Fit a shallow wall-hung end bowl here. It has a 28 cm projection and
// leaves the return around the shared plumbing spine open to the lobby.
for(const f of [2,3,4]){
  upperFixtures.push([f,131.16,-38.215,1,.58])
  for(let j=1;j<5;j++)upperFixtures.push([f,131.16+.65*j,-38.067+.00125*j,1])
}
export const allFixtures=[...fixtures,...upperFixtures]
