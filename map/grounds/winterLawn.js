// Do not blanket the original four turf surfaces and the two long strips
// either side of the green roof in solid white. Stone borders keep their snow.
export const winterLawn=`
 if(ns.y>.86){
   bool garden=kind==6.&&wp.y>23.36&&wp.y<23.73&&p.x>6.2&&p.x<66.5&&p.y> -123.6&&p.y< -99.76;
   bool courtLawn=kind==0.&&wp.y>10.101&&wp.y<10.135&&p.x>91.&&p.x<114.&&p.y> -63.6&&p.y< -45.94;
   if((garden||courtLawn)&&pigment.g>pigment.r*1.27&&pigment.g>pigment.b*1.59){
     float moss=texture2D(grainTex,p*vec2(.84,.66)).r;
     float tips=texture2D(iceMap,p*vec2(3.3,1.62)).b;
     vec3 stem=mix(vec3(.059,.104,.032),vec3(.252,.31,.061),clamp(.68*moss+.32*tips,0.,1.));
     base=stem*(.52+.62*wind.r+.41*chips.b);
     float pitched=sin(p.x*1.62)*.018;
     frost=(garden?.10:.045)+(garden?.79:.56)*smoothstep(.593,.743,coverNoise+.057*(moss-.5)+pitched);
     nDelta=mix((chips.rg-.5)*.48,nDelta,frost);rug=.894;
     if(courtLawn){
       vec2 hutDist=max(abs(p-vec2(95.5,-60.25))-vec2(1.05,1.05),0.);
       float shelter=exp(-dot(hutDist,hutDist)*5.);
       frost*=1.-shelter;access*=1.-.49*shelter;
     }
   }
   if(kind==17.&&wp.y>9.736&&wp.y<10.106&&p.x>75.93&&p.x<125.7&&p.y> -72.7&&p.y< -37.79) {
     base=mix(vec3(.127,.153,.17),vec3(.19,.218,.234),rep);
     nDelta*=.26;rug=.8;frost=min(frost,.035+.47*frostPatch);
   }
 }
`
