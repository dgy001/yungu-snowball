// Floor and run IDs are local survey indices, not school room numbers.
// Each window's lower rail was checked on the model in the direction of
// the wall. The two-door columns are narrower than the original tall bays.
const glazing = [
  [],
  [830,831,847,850,908],
  [914,915,916,917,970,971,972,973,974],
  [830,831,950,952,954],
  [830,831,950,952,954],
]
export const shallowBank=(f,id,x)=>glazing[f].includes(id)&&!(id===847&&x<6)||
  (f===2||f===3)&&id===845&&x>102 || id===862 || id===863 || id===864
// Back planes are 15-20 mm in front of the nearest post. Stop each run
// before the reveals. Leave the full clear width at doors and glass returns.
export const addedBanks=[
  [0,860,26.381,-211.9,3,3],
  [0,861,42.583,-211.882,3,3],
  [0,862,11.517,-219.838,1,2],
  [0,863,36.58,-211.941,3,9],
  [1,864,29.31,-151.492,3,2],
  [3,865,32.586,-151.047,3,5],
  [3,866,40.52,-151.026,3,3],
  [3,867,38.79,-151.035,3,3],
  [4,868,81.86,-23.058,3,9],
  [4,869,89.13,-23.039,3,12],
]
export function bankLayout(f,i,x,n){
  const narrow=shallowBank(f,i,x),width=.435*n,filmed=filmedFour(f,i)
  const low=narrow&&!filmed
  const tiers=low?2:3, height=filmed?1.786:low?.899:1.642
  const columns=narrow?Math.ceil(n*1.5):n
  return {low,height,columns,tiers,pitch:width/columns,width}
}

// D 4F, inner court. The high-school film (00:56, 01:33) shows three rows
// in front of a fixed glazed band. Keep the lower rail of the actual glass
// and the narrower modules. Neither of the doorways on the east return
// receives a locker. The end bank by the stair is already on a solid wall.
export function filmedFour(f,i){
  return f===3 && (i===830||i===831||i===950||i===952||i===954||i===955)
}
