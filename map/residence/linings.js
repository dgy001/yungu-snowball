// The street-facing glass in bays.bin follows each level. The old room
// assembly, however, stamps L2 plaster across the clear panes on L3–7.
// Retire ONLY the positively matched L2 corridor film, stool, trim, seal
// and its 14 wall lights before unpacking the six complete surveys from linings.bin. All bedrooms,
// balconies and the 4,792 other faces with the same wall paint stay put.
// [rooms.bin packet, [packet length, first, end, …]]; end is exclusive.
const runs = new Map([
  [127, [2601,1609,1667,2027,2102]],
  [128, [5410,3719,3897,4227,4432]],
  [133, [7217,5672,5742,6180,6282]],
  [134, [714,316,600]],
  [138, [8223,6100,6296,6512,6763]],
  [139, [281,169,281]],
  [142, [3029,1664,1892,2170,2465]],
  [145, [8711,6607,6818,7034,7291]],
  [148, [5941,5156,5216,5326,5402]],
  [151, [13474,8934,9040,9258,9387]],
  [154, [3487,2148,2288,2792,2969]],
  [158, [15575,0,21,7884,7894,7894,8082]],
  [159, [7785,110,130,4084,4114,4114,4302]],
  [164, [17408,82,110,12257,12275,12275,12463]],
  [165, [1445,0,14,14,28,28,34,34,48,387,413,413,601,601,789]],
  [168, [10822,0,34,6394,6432,6432,6620]],
  [169, [234,0,18,34,46,46,234]],
  [172, [5002,0,16,16,30,30,36,36,44,2142,2190,2190,2378,2378,2566]],
  [174, [10780,0,13,13,26,26,32,32,38,6646,6684,6684,6872,6872,7060]],
  [176, [16561,140,159,12249,12261,12261,12449]],
  [178, [12114,150,169,8393,8412,8412,8600]],
  [181, [9301,0,20,5158,5187,5187,5375]]
])

export function liningMask(packet, count, copies) {
  const run = runs.get(packet)
  if (!run) return
  if (copies !== 6 || run[0] !== count) throw Error('Residence lining base changed')
  const omit = new Uint8Array(count)
  for (let i=1; i<run.length; i+=2) omit.fill(1, run[i], run[i+1])
  return omit
}

// Only these eight surveyed fabric materials on the six identical interior
// levels are superseded. Window assemblies have separate per-storey geometry.
export const recovered = new Set([0x4d8b83,0xdfdcd2,0xa1abb5,0xe3e0d6,0x7f90a7,0x495db8,0xe7e9e5,0x3e4b67])
