import {cushionUV} from './auditoriumFinish.js'
// CampusScene Stair_Geometry.012 and .013. Both aisles have the same
// profile, including half steps, the cross aisle and the two pale stones
// at the top. Each pair is the downhill edge (school U) and tread height.
const profile=[
 [38.43,-4.3],[39.2742,-4.192],[39.5742,-4.0839],[40.3742,-3.9354],
 [40.6742,-3.7868],[41.4742,-3.6382],[41.7742,-3.4897],[42.5742,-3.2916],
 [42.8742,-3.1926],[43.6742,-2.9945],[43.9742,-2.8955],[44.7742,-2.6974],
 [45.0742,-2.5983],[45.8742,-2.4003],[46.1742,-2.3012],[46.9742,-2.1032],
 [47.2742,-2.0041],[47.7742,-1.9051],[48.0743,-1.806],[48.3743,-1.707],
 [50.2743,-1.623],[50.5743,-1.5391],[51.3743,-1.3339],[51.6743,-1.2313],
 [52.4743,-1.0261],[52.7743,-.9235],[53.5743,-.7182],[53.8743,-.6156],
 [54.6743,-.4104],[54.9743,-.3078],[55.4743,-.2052],[55.7743,-.1026],[56.0743,0],
]
const skew=.0019446
export const aisleAxes=[-118.833,-101.983]
function step(u){
  let lo=0,hi=profile.length
  while(hi-lo>1){
    const mid=(lo+hi)>>1
    if(u<profile[mid][0])hi=mid
    else lo=mid
  }
  return lo
}
export function fitAisles(jambs,changed,read,protect,index,snap){
  // Three independent meshes agree within the clear 1.40 m between the
  // wall and the end seats. A coarse wall cell can cover a whole step.
  for(const axis of aisleAxes){
    for(let x=38.5;x<=57.75;x+=.25)for(let z=Math.floor(axis)-1;z<axis+1.25;z+=.25){
      const u=x+skew*z,v=z-skew*x,k=index(x,z)
      if(Math.abs(v-axis)>.826)continue
      const prior=jambs.get(k)
      const original=read(x,z),i=step(u-.126),j=step(u+.126)
      function fit(r,col){
        const h=profile[r][1]
        return protect(k,h-.11,h+1.46)?col:snap(h-.105,h+1.46,h,col)
      }
      const first=fit(i,original),second=i===j?first:fit(j,original)
      const split=profile[j][0]
      function local(px,pz){
        const s=px+skew*pz
        // A 2F bookcase can share this cell with a sunken theatre step.
        // Preserve its exact outline and fit only the aisle's height range.
        const col=prior?prior(px,pz):original
        if(Math.abs(pz-skew*px-axis)>.7 || s<profile[0][0] || s>57.32)return col
        if(col!==original)return fit(s<split?i:j,col)
        return s<split?first:second
      }
      jambs.set(k,local)
      changed.set(k,local(x,z))
    }
  }
}
// Measure along the actual run. Individual treads are split between
// several triangles, sometimes across a section boundary. Store signed
// distances to the two real edges instead of outlining each triangle.
export function aisleCoordinates(position,finish){
  let uv
  for(let j=0;j<position.length;j+=9){
    if(finish[j/3*4]===31){
      if(!uv && cushionUV(position,finish,j))uv=new Float32Array(position.length/3*2)
      if(uv)cushionUV(position,finish,j,uv)
      continue
    }
    if(finish[j/3*4]!==36)continue
    const y=position[j+1]
    const x=(position[j]+position[j+3]+position[j+6])/3
    const z=(position[j+2]+position[j+5]+position[j+8])/3
    const v=Math.abs(z-skew*x+110.408),u=x+skew*z
    if(v<7.672||v>9.178||u<39.274||u>55.475)continue
    const flat=Math.abs(y-position[j+4])<.002&&Math.abs(y-position[j+7])<.002
    const i=step(flat?u:u+.002)
    if(flat){
      if(Math.abs(y-profile[i][1])>.003)continue
    }else{
      // Only a front riser has constant U. Skip the side returns and
      // the reverse skin of the carpet, which extends below the slab.
      if(Math.abs(u-profile[i][0])>.002||
         Math.abs(position[j]+skew*position[j+2]-u)>.002||
         Math.abs(position[j+3]+skew*position[j+5]-u)>.002||
         Math.abs(Math.max(y,position[j+4],position[j+7])-profile[i][1])>.003)continue
    }
    uv??=new Float32Array(position.length/3*2)
    for(let r=j;r<j+9;r+=3){
      const s=position[r]+skew*position[r+2]
      uv[r/3*2]=flat?s-profile[i][0]:profile[i][1]-position[r+1]
      uv[r/3*2+1]=flat?s-profile[i+1][0]:1
    }
  }
  return uv
}
function point(u,h,v){
  const d=1+skew*skew
  return {x:(u-v*skew)/d,z:(v+u*skew)/d,y:h+.018}
}
export const aisleLights=aisleAxes.flatMap((v,i)=>profile.slice(1,-1)
  .map(([u,y],k)=>point(u+.039,y-.062,v+(i?.547:-.547)))
  .filter((_,i)=>i%2===0))
export const seatAisles=aisleAxes.map((v,i)=>({
  id:'aisle'+i,name:i?'剧场北侧过道':'剧场南侧过道',
  points:[point(56.94,0,v),point(38.86,-4.3,v)]
}))
export const eastReturn={id:'eastReturn',name:'球馆地库西侧台阶',
  points:[point(125.68,-5.5,-71.908),point(127.32,-5.8,-71.908)]}
