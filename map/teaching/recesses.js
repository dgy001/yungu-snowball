// Corners with separate entrances get their own meshes in commonsPlan.
// Move the parts with them. Keep the lamp grids where they were recorded.
export function detachBays(f,i,list){
  switch(f*1000+i){
    case 23:return list.filter(([k,,z])=>k==='light'||z> -186.47)
    case 1023:return list.filter(([k,x,z])=>k==='light'||x<63||z< -177.18)
    case 2117:return list.map(a=>a[0]==='plant'?['plant',71.17,-14.183,3]:a)
      .concat([['light',69.06,-18.521,1,4.1,4.1],['light',69.06,-15.494,1,4.1,4.1]])
    case 4008:return list.filter(([k,x,z])=>k!=='plant'||z> -108.13||x<53.82)
    case 4151:return list.map(a=>a[0]==='locker'&&a[1]<38?['locker',43.772,-122.48,1]:a)
    default:return list
  }
}

// Quarter turns, panel front faces -X. The top-floor gallery wall slopes
// 10.68 cm south per metre east. Use the same transforms for shot contacts.
const slope=.1068
export const readingPrints=[
  [1,73.991,14.4,-22.813,3],
  [0,16.008,5.8,-115.081,3],
  [1,16.008,10.1,-115.081,3],
  [2,69.314,5.8,-174.016,1],
  [3,70.752,5.8,-174.014,1],
  ...[51.858,53.38,54.902].map((x,i)=>
    [i+1,x,18.7,-116.014+slope*(x-51.85),3+Math.atan(slope)*2/Math.PI]),
]
export function printSolids(){
  const out=[]
  for(const [,x,y,z,q]of readingPrints){
    const c=Math.cos(q*Math.PI/2),s=Math.sin(q*Math.PI/2)
    for(let j=-3;j<=3;j++){
      const u=x-.073*c-.196*j*s,v=z-.073*s+.196*j*c
      const w=.098*Math.abs(s)+.072*Math.abs(c),d=.098*Math.abs(c)+.072*Math.abs(s)
      out.push({type:'collider',min:[u-w,y+.613,v-d],max:[u+w,y+2.17,v+d]})
    }
  }
  return out
}
