import {residenceHeights} from './floors.js'
// Centres and outward normals of the two Playable_Elevators door pairs.
// Land outside the steel sill, on the floor shared with the stair landing.
export const banks=[
 {name:'东侧电梯',x:207.96,z:61.54,angle:-1.591},
 {name:'西侧电梯',x:163.7,z:38.676,angle:-.619}
]
export function landing(bank,floor){
 const {x,z,angle}=banks[bank]
 return {x:x+1.22*Math.cos(angle),z:z+1.22*Math.sin(angle),y:residenceHeights[floor]}
}
export function nearLift(p){
 if(!p||p.out||p.flying||p.x<160||p.x>211||p.z<35||p.z>62)return
 for(const [bank,b]of banks.entries()){
   const x=p.x-b.x,z=p.z-b.z,c=Math.cos(b.angle),s=Math.sin(b.angle)
   if(x*c+z*s<.08||x*c+z*s>2.35||Math.abs(z*c-x*s)>1.07)continue
   const floor=residenceHeights.findIndex(y=>Math.abs(p.y-y)<.26)
   if(floor!==-1)return {bank,floor}
 }
}
