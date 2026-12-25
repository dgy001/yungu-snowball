// Points midway between the two surveyed deck edges, in X, Y, Z order.
// The rise belongs to the deck. The ice remains below it.
export const centreline = [
  [89.5332, 0.0, -238.3885],
  [90.9601, 0.0916, -237.8122],
  [92.3799, 0.1827, -237.2361],
  [93.792, 0.2731, -236.6612],
  [95.1959, 0.3623, -236.0886],
  [96.591, 0.45, -235.5193],
  [97.9767, 0.5358, -234.9543],
  [99.3525, 0.6192, -234.3944],
  [100.7178, 0.7, -233.8408],
  [102.0723, 0.7778, -233.2941],
  [103.4152, 0.8523, -232.7554],
  [104.7461, 0.9231, -232.2253],
  [106.0644, 0.9899, -231.7046],
  [107.3697, 1.0526, -231.194],
  [108.6614, 1.1107, -230.6939],
  [109.9389, 1.1641, -230.2052],
  [111.2017, 1.2124, -229.728],
  [112.4493, 1.2556, -229.2629],
  [113.6811, 1.2934, -228.8102],
  [114.8966, 1.3257, -228.3699],
  [116.0952, 1.3523, -227.9425],
  [117.2765, 1.3731, -227.528],
  [118.4401, 1.388, -227.1266],
  [119.5856, 1.397, -226.7383],
  [120.7129, 1.4, -226.3636],
  [121.822, 1.397, -226.0026],
  [122.9128, 1.388, -225.6557],
  [123.9859, 1.3731, -225.3234],
  [125.0413, 1.3523, -225.0061],
  [126.0798, 1.3257, -224.7044],
  [127.1017, 1.2934, -224.4187],
  [128.1076, 1.2556, -224.1495],
  [129.0981, 1.2124, -223.897],
  [130.0738, 1.1641, -223.6615],
  [131.0351, 1.1107, -223.4432],
  [131.9827, 1.0526, -223.2421],
  [132.9171, 0.9899, -223.0582],
  [133.8386, 0.9231, -222.8912],
  [134.7479, 0.8523, -222.741],
  [135.6452, 0.7778, -222.6071],
  [136.5311, 0.7, -222.4891],
  [137.406, 0.6192, -222.3864],
  [138.2701, 0.5358, -222.2985],
  [139.124, 0.45, -222.2247],
  [139.9679, 0.3623, -222.1642],
  [140.8022, 0.2731, -222.1163],
  [141.6273, 0.1827, -222.0801],
  [142.4434, 0.0916, -222.0548],
  [143.2509, -0.0, -222.0394],
]
export function bridgeTop(x,z) {
  if (z< -240.4||z> -220.08||x<89.15||x>143.99) return
  let i=1,j=centreline.length-1
  while(i<j) {
    const h=(i+j)>>1
    if(centreline[h][0]<x)i=h+1
    else j=h
  }
  const [a,h,b]=centreline[i-1],[u,k,v]=centreline[i]
  const t=Math.max(0,Math.min(1,(x-a)/(u-a)))
  if (Math.abs(z-b-(v-b)*t)<1.82) return h+t*(k-h)
}
// Five concentric treads of the riverside amphitheatre.
export function ringTop(x,z) {
  if(x<109.1||x>125.45||z< -149.3||z> -116.7)return
  const r=Math.hypot(x-109.3,z+133)
  if(r<10||r>16.06)return
  return .02+.25*Math.min(4,Math.max(0,Math.floor((r-10.10+.035)/1.18)))
}
export function gradeAt(x,z) {
  return z< -220 ? bridgeTop(x,z) : ringTop(x,z)
}
export function onWalk(p) {
  const h=gradeAt(p.x,p.z)
  return h!==undefined && Math.abs(p.y-h)<.32
}
// A height limit gives the navigator the same choice of strip as walking.
// One grid coordinate can contain the bridge, ice, railings and a canopy.
export function outsideHeight(x,z,readFloor) {
  const h=gradeAt(x,z)
  return readFloor(x,z,h===undefined ? .24 : h+(z< -220 ? .18 : .365))
}
