import {thresholds} from './treadPlan.js'
// Tread-space distances in metres. Reuse the UV channel of untextured
// B1 stone. A landing, a wall and the underside never receive a stripe.
// The two stair wells at the east court turn in opposite directions.
function down(u,v,alongV){
  if(alongV)return u< -5.85 || (u>58&&u<61&&v> -98&&v< -93)?-1:1
  if(u<14)return v< -121.09?-1:1
  if(u<55)return u<36?-1:1
  if(v< -150||v> -87&&v< -84)return -1
  if(u<100)return 1
  if(u<126.8&&v< -70.92)return 1
  if(v< -65)return v< -68.99?-1:1
  return v< -32.68||v> -30.59?-1:1
}
export function treadCoordinates(p,finish){
  let uv
  for(let j=0;j<p.length;j+=9){
    if(finish[j/3*4]!==16||p[j+1]>-.039||Math.abs(p[j+1]-p[j+4])>.002||Math.abs(p[j+1]-p[j+7])>.002)continue
    const a=p[j],b=p[j+2],c=p[j+3],d=p[j+5],e=p[j+6],f=p[j+8]
    if((d-b)*(e-a)-(c-a)*(f-b)<=0)continue
    const s=.0019446
    const U=[a+s*b,c+s*d,e+s*f],V=[b-s*a,d-s*c,f-s*e]
    const w=Math.max(...U)-Math.min(...U),h=Math.max(...V)-Math.min(...V)
    // The export splits a restored tread at the floor seam. Every
    // triangle in that tread, even a 1 mm sliver, shares its actual
    // edge. A bounding box per fragment would leave a diagonal notch.
    const rise=p[j+1]
    let shared=false
    if(rise>-.46){
      for(const [alongV,left,right,first,...cuts] of thresholds){
        const axis=alongV?V:U,other=alongV?U:V
        if(Math.min(...other)<left-.003||Math.max(...other)>right+.003)continue
        for(let k=0;k<cuts.length;k+=2){
          const low=k?cuts[k-2]:first,high=cuts[k]
          if(Math.abs(rise-cuts[k+1])>.002||Math.min(...axis)<low-.003||Math.max(...axis)>high+.003)continue
          const sign=cuts[1]<cuts.at(-1)?-1:1
          uv??=new Float32Array(p.length/3*2)
          for(let i=0;i<3;i++){
            const at=j/3*2+i*2
            uv[at]=Math.max(0,Math.min(high-low,sign>0?high-axis[i]:axis[i]-low))
            uv[at+1]=low-high
          }
          shared=true;break
        }
        if(shared)break
      }
    }
    if(shared)continue
    if(Math.max(w,h)<.61||Math.min(w,h)<.226||Math.min(w,h)>.323)continue
    const v=w>h,axis=v?V:U,len=v?h:w
    const sign=down((a+c+e)/3,(b+d+f)/3,v)
    const front=sign>0?Math.max(...axis):Math.min(...axis)
    uv??=new Float32Array(p.length/3*2)
    for(let i=0;i<3;i++){
      const k=j/3*2+i*2
      uv[k]=(front-axis[i])*sign
      uv[k+1]=-len
    }
  }
  return uv
}
// A thin textured traction insert and the contact shadow of the next
// riser. Filter both edges in screen space to avoid flicker from above.
export const treadFinish=`
 if(stairs && surfaceUV.y<-.22 && wp.y<-.038 && ns.y>.87 && orig==126.){
   float d=surfaceUV.x;
   float aa=clamp(.57*fwidth(d),.0014,.052);
   float near=1.-smoothstep(.015,.043,aa);
   float strip=(1.-smoothstep(.012-aa,.012+aa,abs(d-.043)))*near;
   float edge=(1.-smoothstep(.001,.008+aa,d))*near;
   float shadow=1.-smoothstep(.0,.072+aa,-surfaceUV.y-d);
   float worn=.95+.10*chips.b;
   float toneGain=mix(.96+.13*rep,.37*worn,strip)*(1.-.23*shadow)+.12*edge;
   base*=toneGain;
   totalEmissiveRadiance*=toneGain;
   rug=mix(rug,.84,strip);
 }
 // The two auditorium aisles are carpeted and have irregular half steps.
 // Keep the low amber markers on the wall side. The upper pair of
 // stone treads belongs to the original building, outside the carpet.
 if(orig==126.&&kind==36.&&wa.x>.9&&surfaceUV.y>.99){
   float side=abs(wp.z-.0019446*wp.x+110.408);
   vec2 dd=abs(vec2(side-8.935,surfaceUV.x-.021));
   vec2 aa=clamp(.6*fwidth(vec2(side,surfaceUV.x)),vec2(.001),vec2(.043));
   vec2 strip=1.-smoothstep(vec2(.074,.008)-aa,vec2(.074,.008)+aa,dd);
   float pool=exp(-17.*length(vec2(dd.x*.65,dd.y)));
   totalEmissiveRadiance+=vec3(1.,.602,.217)*(.92*strip.x*strip.y+.138*pool);
   base*=.79+.21*smoothstep(.002,.039,surfaceUV.x);
 }
 if(ns.y>.88 && wp.y<-.065 && wp.y> -4.27 && wp.x>39.39 && wp.x<56.45 &&
    wp.z> -119.57 && wp.z< -101.064){
   float across=abs(wp.z-.0019446*wp.x+110.408);
   float u=wp.x+.0019446*wp.z;
   bool carpet=kind==36.&&orig==126.&&surfaceUV.y<0.&&surfaceUV.x>=-.002;
   bool stone=u>=55.474&&u<56.075&&
     ((u<55.774&&abs(wp.y+.2052)<.004)||(u>=55.774&&abs(wp.y+.1026)<.004));
   if(across>7.675&&across<9.175&&(carpet||stone)){
     float edge=carpet?surfaceUV.x:u-(u<55.774?55.474:55.774);
     float tail=carpet?-surfaceUV.y:.30-edge;
     float aa=clamp(.54*fwidth(u),.001,.045);
     float fade=1.-smoothstep(.022,.058,aa);
     float inset=1.-smoothstep(.018-aa,.018+aa,abs(edge-.041));
     float rib=.84+.16*smoothstep(.001,.003+aa,abs(edge-.041));
     float shadow=(1.-smoothstep(.0,.092+aa,tail))*.29;
     float lamp=(1.-smoothstep(.073,.084+fwidth(across),abs(across-8.935)));
     float sheen=inset*fade;
     float scuff=.84+.19*rep;
     vec3 metalEdge=vec3(.242,.179,.103)*scuff*rib;
     base=mix(base*(1.-shadow),metalEdge,sheen*.84);
     totalEmissiveRadiance*=1.-shadow;
     totalEmissiveRadiance+=vec3(1.,.679,.32)*sheen*(.063+lamp*.91);
     totalEmissiveRadiance+=vec3(.147,.068,.018)*lamp*exp(-16.*edge);
     rug=mix(rug,.498,sheen);
   }
 }
`
