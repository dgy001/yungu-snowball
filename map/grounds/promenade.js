// Points midway between the two surveyed deck edges, in X, Y, Z order.
// The rise belongs to the deck. The ice remains below it.
export const sourceLine = [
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
// The archived mesh lands on the wrong bank. The aerial and site plan show
// one crossing, between the end of the campus path and the play field. Keep
// the deck profile, cut timbers and piers together in the new alignment.
const [ax,,az]=sourceLine[0], [bx,,bz]=sourceLine.at(-1)
const L=Math.hypot(bx-ax,bz-az), c=(bx-ax)/L, s=(bz-az)/L
const dx=66-ax, dz=-312-az, span=Math.hypot(dx,dz)
export function onSite(x,z) {
  const t=((x-ax)*c+(z-az)*s)/L
  const u=((z-az)*c-(x-ax)*s)*1.48/span
  // Sections in the survey are more closely spaced towards the far end.
  const along=t-.316*t*(1-t)
  return [ax+dx*along-dz*u,az+dz*along+dx*u]
}
export const centreline = sourceLine.map(([x,y,z])=>{
  const [u,v]=onSite(x,z)
  return [u,y,v]
})

// Project onto both actual edges rather than assuming a constant width.
// At the skew ends the two corners are on different Z coordinates.
function edgeAt(edge,z){
  let l=1,r=edge.length-1
  while(l<r) {
    const i=(l+r)>>1
    if(edge[i][2]>z)l=i+1
    else r=i
  }
  const [x,h,a]=edge[l-1], [u,k,b]=edge[l]
  const t=(z-a)/(b-a)
  return [x+(u-x)*t,h+(k-h)*t]
}
// Half the span of the recovered deck sections, in millimetres. The
// cross slope stays level but the deck widens and the sections skew.
const offset = [
  [-156,1456],[-156,1460],[-154,1465],[-149,1470],[-141,1477],[-131,1484],[-118,1493],
  [-104,1503],[-86,1513],[-67,1523],[-45,1535],[-22,1548],[4,1560],[31,1573],
  [60,1586],[90,1599],[120,1613],[153,1627],[185,1640],[218,1654],[251,1668],
  [284,1682],[316,1697],[347,1711],[376,1725],[405,1740],[432,1754],[458,1769],
  [482,1782],[504,1796],[525,1808],[544,1819],[562,1830],[579,1839],[595,1847],
  [609,1854],[621,1859],[632,1864],[642,1867],[651,1869],[658,1870],[664,1870],
  [668,1871],[672,1869],[674,1867],[674,1865],[674,1862],[673,1858],[669,1854],
]
export const sourceEdges=[-1,1].map(sign=>sourceLine.map(([x,y,z],i)=>{
  const [u,v]=offset[i]
  return [x+sign*u*.001,y,z+sign*v*.001]
}))
export const edges=sourceEdges.map(edge=>edge.map(([x,y,z])=>{
  const [u,v]=onSite(x,z)
  return [u,y,v]
}))
function beyond(a,b,x,z){
  return (x-a[0])*(b[2]-a[2])-(z-a[2])*(b[0]-a[0])
}
export function bridgeSection(x,z){
  if(z> -236||z< -315.2||x<61||x>94)return
  const [a,b]=edges
  const [lx,lh]=edgeAt(a,z), [rx,rh]=edgeAt(b,z)
  const inset=Math.min(x-lx,rx-x)
  if(inset<-.33)return
  if(beyond(a[0],b[0],x,z)<-.45||beyond(a.at(-1),b.at(-1),x,z)>.45)return
  const top=Math.max(0,lh+(rh-lh)*(x-lx)/(rx-lx))
  return {top,inset}
}
export function bridgeTop(x,z) {
  return bridgeSection(x,z)?.top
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
