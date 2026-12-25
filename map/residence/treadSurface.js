// The dorm flights are sheared in plan. In each tower the first run is
// transverse to the switchbacks above. Distances are perpendicular to
// the leading edge, measured on the uninstanced rooms.bin tread meshes.
const entry=[[ -.8371,.5471 ],[ .0389,.99924 ]]
const upper=[[ .6389,.7693 ],[ -.99734,-.0729 ]]
export function towerCoordinates(pos,finish){
  let uv
  for(let j=0;j<pos.length;j+=9){
    if(finish[j/3*4]!==16)continue
    const h=pos[j+1]
    if(h<.2||Math.abs(h-pos[j+4])>.002||Math.abs(h-pos[j+7])>.002)continue
    const x=pos[j],z=pos[j+2],dx=pos[j+3]-x,dz=pos[j+5]-z,ex=pos[j+6]-x,ez=pos[j+8]-z
    if(dz*ex-dx*ez<.08)continue
    const tower=+(x>190), first=h<1.78
    const [a,b]=(first?entry:upper)[tower]
    const sign=first||(h-1.804)%3.36<1.68?1:-1
    const u=(a*dx+b*dz)*sign,v=(a*ex+b*ez)*sign
    const start=Math.min(0,u,v),depth=Math.max(0,u,v)-start
    const width=Math.max(0,b*dx-a*dz,b*ex-a*ez)-Math.min(0,b*dx-a*dz,b*ex-a*ez)
    if(Math.abs(depth-(first?.258:.209))>.004||width<.77||width>.94)continue
    uv??=new Float32Array(pos.length/3*2)
    uv.set([-start,-depth,u-start,-depth,v-start,-depth],j/3*2)
  }
  return uv
}

// Stored per-face vertex visibility differs by over 150 / 255 at
// identical stair corners. Follow world lighting and each real nose,
// never the diagonal cut between the two halves of the face.
export const towerLight=`
   if(stairs){
     visibility=.745+.048*ns.y+.041*rep;
     if(surfaceUV.y<-.20 && ns.y>.87){
       float d=surfaceUV.x;
       float aa=clamp(.57*fwidth(d),.001,.047);
       float keep=1.-smoothstep(.009,.034,aa);
       float edge=(1.-smoothstep(.001,.006+aa,d))*keep;
       float groove=1.-smoothstep(.008-aa,.008+aa,abs(d-.035));
       float rib=1.-smoothstep(.001,.0023+aa,abs(d-.035));
       float tail=1.-smoothstep(.0,.084+aa,-surfaceUV.y-d);
       visibility=(.84+.042*rep)*(1.-.34*tail)-keep*groove*(.36+.12*rib)+.102*edge;
     }
   }
`
