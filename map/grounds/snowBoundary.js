// Shared by the real ground shader and the offline, top-down GPU slice.
import {arcadeCut} from './arcade.js'
import { hallBounds } from '../teaching/theatre.js'
import { openings } from '../teaching/sublevel.js'
import {well} from '../sports/rainFloor.js'
import {galleryMask} from '../sports/recesses.js'
export const snowBoundary = `
 float id=floor(finish.x+.5);
 ${galleryMask}
 ${arcadeCut}
 // Only remove the continuous winter ground within the surveyed opening.
 if((id==0.||id==3.)&&wp.x>62.&&wp.x<153.&&wp.z> -7.&&wp.z<74.){
   vec2 uv=mat2(.99211407,-.12533826,.12533826,.99211407)*wp.xz;
   float u=uv.x,v=uv.y;
   if(u>${well[0]}&&u<${well[1]}&&v>${well[2]}&&v<${well[3]})discard;
   if((u>74.57&&u<146.78&&v> -11.405&&v<54.503)||
      (u>70.64&&u<109.38&&v> -14.46&&v<23.9)||
      (u>70.769&&u<74.579&&v>=23.9&&v<53.104)||
      (v> -13.376&&v< -11.39&&((u>112.571&&u<125.88)||(u>127.671&&u<129.78)||(u>131.371&&u<144.78)))||
      (u>146.77&&u<149.052&&((v>.595&&v<8.403)||(v>11.595&&v<19.903)||(v>23.645&&v<30.753)||(v>34.795&&v<41.154))))discard;
 }
 if(wp.x>43.36 && wp.x<50.84 && wp.z>35.46 && wp.z<71.92 && (id==0. || id==3.)) discard;
 if(id==0. && wp.x>76. && wp.x<157. && wp.z< -9. && wp.z> -74.){
   vec2 q=wp.xz-vec2(143.60826,-17.40346);
   if(abs(q.x+.0019446*q.y)<12.51 && abs(q.y-.0019446*q.x)<8.01)discard;
   if(wp.x<128. && texture2D(courtMap,((wp.xz-vec2(76.,-73.5))*4.+.5)/vec2(208.,256.)).r>.001)discard;
 }
 if(id==0. && wp.x<136. && wp.x> -8. && wp.z< -27. && wp.z> -166.){
 ${[hallBounds, ...openings].map(([a, b, c, d]) => `if(wp.x>=${a.toFixed(3)} && wp.x<=${b.toFixed(3)} && wp.z>=${c.toFixed(3)} && wp.z<=${d.toFixed(3)})discard;`).join('\n')}
 }
`
