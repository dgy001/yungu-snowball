import {rainPoint} from './rainFloor.js'

// Only the narrow stair lanes, not the seat terraces. The covered
// courts rotate 7.2 degrees relative to the teaching building.
export const courtSteps=[]
function lane(u,v,s,t,height=-1.25) {
  const [x,z]=rainPoint(u,v),[a,b]=rainPoint(s,t)
  courtSteps.push({id:'rain'+courtSteps.length,name:'风雨球场侧梯',
    points:[{x,z,y:.018},{x:a,z:b,y:height+.018}]})
}
// The first three land at the north fence. The 15 cm strip below
// the last full tread is narrower than the player. Keep the screen.
for(const u of [76.274,88.374,102.074])lane(u,-14.91,u,-12.03,-1.25*5/6)
for(const u of [117.074,128.724,138.624,142.624])lane(u,-13.79,u,-11.08)
for(const v of [6.74,18.14,29.23,39.78])lane(149.59,v,146.47,v)
for(const v of [-8.202,7.398,22.298])lane(70.18,v,73.68,v)

// Each pair starts at the upper landing. The two mirrored flights in
// the badminton corridor share the middle depression, not a doorway.
for(const [i,[x,z,u,v]]of [
  [82.45,-24,85.1,-24],
  ...[-62.52,-53.53,-47.11,-39.22].map(z=>[77.76,z,81,z]),
  [133.1,-35.2,130.23,-35.2],[113.56,-9.83,113.56,-12.72],
  [119,-31.71,121.83,-31.71],[124.69,-31.71,121.83,-31.71],
  [123.9,-64.64,123.9,-61.56],
].entries()){
  courtSteps.push({id:'gym'+i,name:'下沉球馆台阶',
    points:[{x,z,y:.018},{x:u,z:v,y:-.982}]})
}
