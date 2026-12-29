// Hinges, not centred cut-outs. Source groups in stadium.bin and rooms.bin
// contain both movable and fixed pieces. Turn only the leaf, its glass,
// handle and plate. Coordinates use the unmodified survey's X,Z axes.
const turn=Math.atan2(.209,.818)
export const stores=[
  {x:48.78,z:7.955,hinge:.4225,half:.453,len:.845},
  {x:48.78,z:-7.955,hinge:.4435,half:.453,len:.845},
  {x:48.78,z:14.875,hinge:.5135,half:.523,len:.985},
  {x:48.78,z:-14.875,hinge:.5135,half:.523,len:.985},
]
export const endDoors=[
  {x:157.535,z:20.922},{x:160.208,z:19.56},
]
const c=Math.cos(Math.PI*.15),s=Math.sin(Math.PI*.15)
const signShift=-.76
// A range designates whole triangles in the frozen model packet. Keep the
// frames and both surrounding windows fixed even where vertices coincide.
const standLeaves={
  28:[[9512,9548,1],[16061,16109,1],[9548,9584,3],[16301,16349,3]],
  29:[[10991,11027,0],[18270,18318,0],[11027,11063,2],[18510,18558,2]],
  37:[[0,12,1],[36,48,3]],
  38:[[0,12,0],[36,48,2]],
}
const endLeaves={
  2:[[1182,1194,0],[1170,1182,1]],
  34:[[19,31,0],[276,288,0],[7,19,1],[264,276,1]],
  65:[[48,60,0],[36,48,1]],
}
function rotate(p,start,end,x,z,angle){
  const u=Math.cos(angle),v=Math.sin(angle)
  for(let i=start*9;i<end*9;i+=3){
    const dx=p[i]-x,dz=p[i+2]-z
    p[i]=x+dx*u-dz*v
    p[i+2]=z+dx*v+dz*u
  }
}
export function swingGroundDoors(p,packet,stand){
  if(stand&&(packet===29||packet===72)){
    // Shift the freestanding sign and its feet clear of the first opening.
    for(let i=0;i<p.length;i+=9){
      let sign=true
      for(let j=i;j<i+9;j+=3)if(p[j]<49.61||p[j]>50.13||p[j+1]<.01||p[j+1]>1.7||
        p[j+2]<6.08||p[j+2]>8.02){sign=false;break}
      if(sign)for(let j=i+2;j<i+9;j+=3)p[j]+=signShift
    }
  }
  const groups=(stand?standLeaves:endLeaves)[packet]
  if(!groups)return
  for(const [start,end,id] of groups){
    if(stand){
      const door=stores[id]
      rotate(p,start,end,id===0?48.794:48.768,door.z+door.hinge,id===0?-Math.PI/2:-turn)
    }else{
      const door=endDoors[id]
      rotate(p,start,end,door.x+c*.388,door.z-s*.388,-Math.PI/2)
    }
  }
}

// Cross-sections in the direction of travel (t) and along the wall (w).
// The sub-cell leaves stop both an avatar and a ball. Retain the original
// soffit, risers, floor slabs, garage and any independently authored edits.
export function fitGroundDoors(jambs,changed,read,protect,index){
  function fit(x0,x1,z0,z1,y,h,profile){
    for(let i=Math.floor(x0*4);i<=Math.ceil(x1*4);i++)
      for(let j=Math.floor(z0*4);j<=Math.ceil(z1*4);j++){
        const x=i/4,z=j/4,k=index(x,z)
        if(protect(k,y,h))continue
        const prior=jambs.get(k), old=read(x,z),open=[],shut=[]
        for(let n=0;n<old.length;n+=2){
          const lo=old[n],hi=old[n+1]
          if(lo<=y)open.push(lo,Math.min(y,hi))
        }
        if(!open.length||open.at(-1)<y-.04)open.push(y,y)
        shut.push(...open)
        shut[shut.length-1]=h
        for(let n=0;n<old.length;n+=2)if(old[n+1]>h){
          const lo=Math.max(h,old[n]),hi=old[n+1]
          open.push(lo,hi)
          if(lo>h)shut.push(lo,hi)
          else shut[shut.length-1]=hi
        }
        const sample=(u,v)=>{
          const t=profile(u,v)
          return t===1?shut:t===0?open:prior?prior(u,v):old
        }
        jambs.set(k,sample)
        const col=sample(x,z)
        if(col!==old)changed.set(k,col)
      }
  }
  for(const {x,z,hinge,half,len} of stores){
    fit(x-1.18,x+.37,z-.71,z+.71,0,2.073,(u,v)=>{
      const t=x-u,w=v-z
      if(t<-.31||t>1.161||Math.abs(w)>half+.142)return
      if(t>=-.076&&t<.084&&Math.abs(w)>half)return 1
      if(t>=-.033&&t<=len+.029&&Math.abs(w-hinge)<.036)return 1
      if(t>=len-.227&&t<len-.055&&Math.abs(w-hinge)<.091)return 1
      if(Math.abs(w)<half||Math.abs(t)<.28||t>.24&&t<len+.154)return 0
    })
  }
  fit(49.53,50.22,5.24,8.24,0,1.61,(x,z)=>{
    if(x<49.59||x>50.185||z<5.29||z>8.22)return
    const d=z-signShift
    if(x>=49.797&&x<=49.98&&d>=6.096&&d<=8.004)return 1
    if(x>=49.65&&x<=50.118&&Math.abs(Math.abs(d-7.05)-.875)<.057)return 1
    return 0
  })
  for(const {x,z} of endDoors){
    fit(x-1.32,x+1.37,z-1.37,z+1.39,.125,2.124,(u,v)=>{
      const t=(u-x)*s+(v-z)*c,w=(u-x)*c-(v-z)*s
      if(t<-.43||t>1.039||Math.abs(w)>.543)return
      if(Math.abs(t+.018)<.118&&Math.abs(w)>=.389)return 1
      if(t>=-.025&&t<=.792&&Math.abs(w-.38)<.047)return 1
      if(t>.635&&t<.695&&w>.28&&w<.39)return 1
      if(Math.abs(w)<.39||t>.109)return 0
    })
  }
}

// Street nodes land at whole metres. Rejoin the street on the free side
// of the parked cars and the arcade, even from behind a swung door.
export const doorWings=[
  [45,-23,16,46,[[49.5,14.875],[49.5,-14.875],[49.5,7.955],[49.5,-7.955]]],
  [152,10,18,21,[[159,16],[155.5,18.5]]],
]

// Avoid compressing the diagonal last hop through the curved facade into
// a line grazing the handle. A sprint advances on X, then on Z, each tick.
export function alignEndDoors(start,path,visible){
  if(!path)return path
  let result,prev=start
  for(let i=0;i<path.length;i++){
    const next=path[i]
    if(Math.abs(prev.y)<.32 && Math.abs(next.y)<.32 &&
      Math.min(prev.x,next.x)<161.6&&Math.max(prev.x,next.x)>156.3&&
      Math.min(prev.z,next.z)<22.3&&Math.max(prev.z,next.z)>18.4){
      for(const {x,z} of endDoors){
        const a=(prev.x-x)*s+(prev.z-z)*c,b=(next.x-x)*s+(next.z-z)*c
        if(a*b>=0)continue
        const w=(p)=>(p.x-x)*c-(p.z-z)*s
        if(Math.abs((b*w(prev)-a*w(next))/(b-a))>.405)continue
        const before=a<0?-.72:1.097,after=a<0?1.097:-.72
        const line=[prev]
        for(const d of [before,.125,after])if((a-d)*(b-d)<0)
          line.push({x:x+d*s,z:z+d*c,y:.143})
        if(line.length===1)break
        line.push(next)
        if(line.slice(1).every((p,j)=>visible(line[j],p))){
          result??=path.slice(0,i)
          result.push(...line.slice(1,-1))
        }
        break
      }
    }
    result?.push(next)
    prev=next
  }
  return result??path
}

// A closed normal-width wall spans several physics samples. An open
// glass leaf can be entirely between two of them, including at an angle.
export function nearGroundDoor(x,y,z){
  return y>-.84&&y<3.14&&(
    (x>46.64&&x<50.41&&Math.abs(z)>6.22&&Math.abs(z)<16.91)||
    (x>156.27&&x<161.84&&z>18.06&&z<22.78))
}
