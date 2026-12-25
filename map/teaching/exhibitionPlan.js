// North atrium, 03:17–03:22. Four 37.5 cm galleries turn a corner on
// their west ends. The east approach has 12 much smaller, 12.5 cm steps.
// The upper flight is behind the landing, over an open strip of ground.
export const northEntry=[
  [71.04,-194.14,0],[71.04,-195.51,0],[71.04,-199.41,1.5],
  [71.04,-201.746,1.5],[68.36,-201.746,1.5],[63.60,-201.746,3.89],
  [62.55,-201.746,3.918],[59.09,-201.746,5.8],[57.85,-201.746,5.8],
  [57.85,-199.75,5.8]
]
export const onExhibit=p=>p.x>59.01&&p.x<72.087&&p.z> -202.74&&p.z< -195.46&&
  p.y>.206&&p.y<5.61&&Math.abs(terraceY(p.x,p.z)-p.y)<.333
export const atriumFloor=p=>p.x>59.08&&p.x<72.31&&p.z> -202.75&&p.z< -191.70&&
  (p.y>=-.14&&p.y<=.211||onExhibit(p))

export function terraceY(x,z){
  if(z< -200.92 && x<67.88)
    return 1.5+Math.max(0,Math.min(15,(67.865-x)/.28))*(2.39/15)+
      Math.max(0,Math.min(12,(62.448-x)/.28))*(1.91/12)
  if(z< -198.68 && x>67.86)return 1.50
  if(z< -200.46)return 0
  if(x>=70.07)return Math.min(1.50,Math.max(0,.125*Math.ceil((-z-195.598)/.28)))
  return .375*Math.max(0,Math.min(4,Math.ceil((x-62.427)/.841),Math.ceil((-z-195.59)/.84)))
}
// Shelves and tables stand on the actual slab. Leave x=66.7, the
// east stair and the complete north return free for sprinting.
export const exhibits=[
  ['plinth',0,62.852,-197.37,.375,1,1.81,.599,.412],
  ['plinth',1,63.747,-196.044,.375,0,1.159,.543,.556],
  ['ceramic',0,64.996,-195.976,.375,0,1.223,.219,.193],
  ['ceramic',3,68.219,-195.965,.375,0,1.559,.284,.182],
  ['panel',0,63.988,-196.929,.75,0,.938,.186,.303],
  ['ceramic',1,65.16,-196.877,.75,0,1.224,.26,.22],
  ['panel',1,68.36,-196.86,.75,0,2.03,.26,.322],
  ['panel',2,65.2,-197.844,1.125,0,1.396,.211,.311],
  ['panel',3,68.35,-197.867,1.125,0,1.891,.265,.35],
  ['plinth',2,65.6,-198.805,1.5,0,.883,.497,.247],
  ['ceramic',2,63.746,-199.456,.75,1,1.184,.225,.218],
  ['panel',4,64.665,-199.434,1.125,1,1.3,.228,.297],
  ['vane',0,65.598,-199.499,1.5,0,.677,.552,1.451]
]
// Use the same placement in the overhead solids and the renderer.
export const atriumPanels=[]
for(const [a,b,c,d,n] of [[59.134,68.046,-198.59,-192.064,4],[68.046,72.033,-202.705,-192.064,2]]){
  const rows=Math.ceil((d-c)/2.41),dx=(b-a)/n,dz=(d-c)/rows
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    atriumPanels.push([a+(i+.5)*dx,c+(j+.5)*dz,dx,dz])
  }
}
export function exhibitionSolids(){
  const out=[]
  function box(x,z,y,w,d,h){
    out.push({type:'collider',min:[x-w/2,y,z-d/2],max:[x+w/2,y+h,z+d/2]})
  }
  for(const [k,v,x,z,y,q,w,d,h] of exhibits){
    box(x,z,y,q?d:w,q?w:d,k==='plinth'?h*(1+[.414,.421,.729][v]):h)
  }
  box(62.6,-202.68,2.165,.834,.172,.647)
  for(const x of [60.412,63.269,66.124])box(x,-199.726,4.839,.099,.099,.761)
  for(const [x,z,w,d]of atriumPanels)box(x,z,9.586,w,d,.314)
  return out
}
