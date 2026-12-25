// CampusScene Mesh_RevisionSteps_042. The four seating banks are rotated
// together, but each uses a different tread depth. The 14 narrow aisles
// split the adjacent double-height tiers into six half-steps.
const c=.99211407,s=.12533826
const inSpan=(v,a,b)=>v>=a&&v<b
function tier(distance,aisle){
  const n=Math.min(6,Math.max(0,Math.ceil(distance)))
  return aisle ? n : n+(n&1)
}
export function rainTier(x,z){
  const u=c*x+s*z,v=c*z-s*x
  if(u<69.7736||u>149.7736||v< -15.3517||v>41.1483)return
  if(u<73.3736&&v<23.8983){
    const west=tier((u-70.6426)/.51724,
      inSpan(v,-9.2017,-7.2017)||inSpan(v,6.3983,8.3983)||inSpan(v,21.2983,23.2983))
    // L-shaped meeting of the wide tiers at the northwest corner.
    return v< -11.6517 ? Math.min(west,tier((v+14.4586)/.5316,false)):west
  }
  if(u<109.3736&&v< -11.6517){
    return tier((v+14.4586)/.5316,
      inSpan(u,75.3736,77.1736)||inSpan(u,87.3736,89.3736)||inSpan(u,101.1736,102.9736))
  }
  if(v>=-14.0017&&v< -11.4017&&(inSpan(u,112.5736,125.8736)||
     inSpan(u,127.6736,129.7736)||inSpan(u,131.3736,144.7736))){
    return tier((v+13.37414)/.373567,
      inSpan(u,115.9736,118.1736)||inSpan(u,127.7236,129.7236)||
      inSpan(u,137.3736,139.8736)||inSpan(u,141.7236,143.5236))
  }
  if(u>=146.7736&&(inSpan(v,.5983,8.3983)||inSpan(v,11.5983,19.8983)||
      inSpan(v,23.6483,30.7483)||inSpan(v,34.7983,41.1483))){
    return tier((149.04948-u)/.431035,
      inSpan(v,5.2003,8.2783)||inSpan(v,16.4953,19.7783)||
      inSpan(v,27.8373,30.6283)||inSpan(v,38.5453,41.0283))
  }
}
export const tierHeight=n=>n? -n*25/120:0
