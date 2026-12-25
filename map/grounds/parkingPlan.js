// Surveyed stall centres in the two car parks. Vehicles, bay codes and
// liveries are winter match dressing. Keep both banks of arrivals clear.
export const northFloor = -4.3, gymFloor = -5.8
export const fleet = []
function row(y,z,dir,slots){
  for(const [x,model,colour,reverse=false] of slots)
    fleet.push({x,y,z,dir:reverse?-dir:dir,model,colour})
}
row(northFloor,-159.6,1,[[4.635,'car','#a64934'],[13.035,'van','#edb32f'],[21.485,'car','#eff2e6'],[38.285,'car','#657e88']])
row(northFloor,-147.5,-1,[[-3.695,'car','#617269',true],[9.105,'car','#ebedea'],[21.455,'van','#edb32f'],[46.665,'car','#b05238']])
row(northFloor,-141.5,1,[[2.145,'car','#586777'],[18.955,'car','#8f3332'],[35.895,'van','#edb32f']])
row(northFloor,-129.23,-1,[[7.125,'car','#d4d7d8'],[21.425,'car','#385264',true],[40.875,'car','#b1b6ad']])
row(gymFloor,-66.4,1,[[63.405,'car','#c2412b'],[77.605,'car','#e1e5eb'],[94.405,'van','#178594'],[96.905,'van','#e1e4da',true]])
row(gymFloor,-54.51,-1,[[71.685,'car','#13324c'],[88.48,'van','#e1e4da'],[105.285,'car','#b8582b',true]])
row(gymFloor,-48.45,1,[[63.265,'car','#e8ddd4'],[80.065,'car','#b1b9b9'],[99.365,'van','#178594']])
row(gymFloor,-35.55,-1,[[65.595,'car','#768689'],[94.345,'car','#eef4f6']])

// y, half width, rear, front. The same cross sections make both the paint
// shell and its stepped collision envelope. Front is local +Z.
export const profiles={
  van:[[.19,.873,-2.313,2.29],[.33,.956,-2.389,2.377],[.77,.958,-2.391,2.359],
       [1.055,.945,-2.369,2.207],[1.134,.926,-2.362,1.784],
       [2.014,.852,-2.266,1.129],[2.129,.807,-2.216,1.002],[2.185,.728,-2.15,.908]],
  car:[[.173,.827,-1.989,2.067],[.332,.898,-2.101,2.137],[.68,.909,-2.121,2.114],
       [.853,.897,-2.095,1.966],[.98,.869,-2.067,1.103],
       [1.487,.723,-1.797,.363],[1.552,.678,-1.648,.244],[1.579,.56,-1.334,.094]]
}
export function vehicleVolumes(){
  const result=[]
  for(const {x,y,z,model,dir}of fleet){
    const p=profiles[model]
    for(let i=1;i<p.length;i++){
      const [h,w,r,f]=p[i], [a,b,c,d]=p[i-1]
      const w0=Math.max(w,b)-.045, z0=Math.min(r,c)+.061,z1=Math.max(f,d)-.061
      result.push({type:'collider',min:[x-w0,y+(i===1?0:a),z+(dir>0?z0:-z1)],
        max:[x+w0,y+h,z+(dir>0?z1:-z0)]})
    }
  }
  return result
}
