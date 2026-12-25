// B1 north service stair. Stair_Geometry.008 stops after ten rises.
// Inferred continuation within the existing Floor_Geometry.062 opening:
// same 280 mm going, same 4.30 / 30 rise. Coordinates in building U,V.
export const skew=.0019446
export const rise=4.3/30
export const pitch=.28
const change=-4.3/3
export const flightsInWell=[
  {left:81.174,right:82.474,foot:-163.803,dir:1,h:2*change},
  {left:82.574,right:83.874,foot:-161.423,dir:-1,h:change},
]
export const northDescent=[
  [83.53,-164.65,0],[83.53,-160.54,change],[82.13,-160.54,change],
  [82.13,-164.55,2*change],[83.55,-164.55,2*change],[83.55,-160.5,-4.25],
]
export const midDeck=[81.174,83.874,-161.283,-159.183,change]
export const slab=.162
// Rails share their lines with the rendered profile. A step underneath a
// railing is still a floor. A snowball can travel through the open gaps.
export const railLines=[]
export const uprights=[]
for(const {left,right,foot,dir,h}of flightsInWell){
  for(const u of [left+.046,right-.046]){
    for(const off of [.535,.99])railLines.push([u,foot,dir,h+rise+off])
    for(const i of [0,3,6,9])uprights.push([u,foot+dir*i*pitch,h+(i+1)*rise])
  }
}
function merge(col,a,b){
  let j=0
  while(j<col.length&&col[j+1]<a-.0001)j+=2
  let k=j
  while(k<col.length&&col[k]<=b+.0001){
    a=Math.min(a,col[k]);b=Math.max(b,col[k+1]);k+=2
  }
  col.splice(j,k-j,a,b)
}
export function fitNorthWell(jambs,changed,read,protect,index){
  for(let i=325;i<=338;i++)for(let j=-660;j<=-635;j++){
    const x=i/4,z=j/4,k=index(x,z)
    if(protect(k,-3.15,1.18))continue
    const prev=jambs.get(k),original=read(x,z)
    function column(x,z){
      const u=x+z*skew,v=z-x*skew
      const base=prev?prev(x,z):original
      if(u<81.174||u>83.948||v< -164.27||v> -159.183)return base
      // Retain the original lower slab, the first flight and all storeys
      // overhead. Only the two temporary stops are removed.
      const a=[]
      const exit=u>82.574&&u<83.874&&v< -163.65
      const turn=u<82.534&&v< -163.55&&v> -164.13
      for(let r=0;r<base.length;r+=2){
        const l=base[r],h=base[r+1]
        // Wall .039 ends at U=81.174. Its last rounded cell projects
        // 13 cm inside the return. Keep its floor and the B1 door head.
        if(u<81.39 && v< -159.34 && l===-4.25 && h===-.25){
          a.push(l,l);continue
        }
        if(exit && h>=-.16&&h<=1.19&&l>=-.45)continue
        if(turn && h> -2.83&&h< -1.64 && l> -3.35)continue
        a.push(l,h)
      }
      if(exit && v<= -163.943)merge(a,-.2,0)
      if(turn && v<= -163.803)merge(a,2*change-.25,2*change)
      if(v>=midDeck[2]&&u<=midDeck[1])merge(a,change-slab,change)
      for(const f of flightsInWell){
        if(u<f.left||u>f.right)continue
        const n=(v-f.foot)*f.dir/pitch
        if(n>=0&&n<9)merge(a,f.h+n*rise-slab,f.h+(Math.floor(n)+1)*rise)
        if(f.dir<0&&n<0&&v<midDeck[2])merge(a,change-slab,change)
      }
      for(const [p,q,d,h]of railLines){
        const n=(v-q)*d/pitch
        if(n<-.035||n>9.035||Math.abs(u-p)>.025)continue
        merge(a,h+n*rise-.024,h+n*rise+.024)
      }
      for(const [p,q,h]of uprights)
        if(Math.abs(u-p)<.023&&Math.abs(v-q)<.023)merge(a,h-.135,h+.99)
      return a
    }
    jambs.set(k,column)
    changed.set(k,column(x,z))
  }
}
export function wellRail(x,y,z,r=0){
  if(x<81.19||x>84.5||z< -164.1||z> -160.91||y< -3.04||y>1.35)return false
  const u=x+z*skew,v=z-x*skew
  for(const [p,q,d,h] of railLines){
    if(Math.abs(u-p)>.025+r)continue
    const n=(v-q)*d
    if(n< -r||n>2.52+r)continue
    if(Math.abs(y-h-n*rise/pitch)<=.097+1.14*r)return true
  }
  for(const [p,q,h] of uprights)
    if(Math.abs(u-p)<=.023+r&&Math.abs(v-q)<=.023+r&&y>=h-.143-r&&y<=h+1.065+r)return true
  return false
}
export function atWellRail(x,y,z){
  if(x<81.19||x>84.5||z< -164.1||z> -160.91||y< -3.1||y>1)return false
  const u=x+z*skew,v=z-x*skew
  for(const [p,q,d,h]of railLines){
    const n=(v-q)*d
    if(n<-.178||n>2.698||Math.abs(u-p)>.205)continue
    const top=h+n*rise/pitch
    if(y<top+.013&&y+1.04>top-.55)return true
  }
  return false
}
