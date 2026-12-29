// The announcer's platform, the back of the seating banks and the two
// curved returns have no ground-level openings. A height sample alone
// admits a second "storey" below them. Exclude the four real equipment
// rooms behind the glass doors and the garage directly below.
function enclosed(x,z){
  if(x<42.21||x>49.11)return false
  const d=Math.abs(z)
  if(d<5.52)return true
  if(d>6.86&&d<17.64)return x>=44.14&&x<46.24
  if(d<18.78||d>22.35||x<44.14)return false
  return Math.hypot(Math.max(0,x-45.52),d-18.61)<3.74
}
export function fillStand(changed,read,protect,index){
  for(let x=42.25;x<49.13;x+=.25)for(let z=-22.25;z<22.26;z+=.25){
    if(!enclosed(x,z))continue
    const k=index(x,z)
    if(protect(k,0,2.81))continue
    const col=read(x,z)
    const i=col.findIndex((v,n)=>n%2===1&&v===0&&col[n+1]>.78&&col[n+1]<=2.751)
    if(i>=0)changed.set(k,[...col.slice(0,i),...col.slice(i+2)])
  }
}
export function standApron(x,y,z){
  if(y>=-.15&&y<=1.36&&enclosed(x,z))return {x:41.25,y:.044,z}
}
