// Local light pools in the school reception gallery, on the lower storey
// only. Do not project the timber ceiling onto the library directly above.
export const visitorLight=`
 if(wp.x>12.34&&wp.x<25.28&&wp.y>=-.009&&wp.y<5.61&&wp.z> -120.63&&wp.z< -97.886) {
   bool coffee=wp.x<20.95 && wp.z> -113.892 && wp.z< -106.09;
   float cove=abs(wp.x-24.41);
   float nearGlass=exp(-.296*abs(wp.z+97.9))*(1.-.878*dusk);
   float strip=abs(mod(wp.z+117.39+1.387,2.774)-1.387);
   float down=exp(-.72*(wp.x-22.77)*(wp.x-22.77)-.86*strip*strip);
   float edgeWash=exp(-1.419*cove*cove)*(.84+.16*cos(wp.z*6.391));
   float side=abs(wp.x-16.48);
   float lamp=exp(-.694*(wp.z+111.32-.851*(wp.x-16.48))*(wp.z+111.32-.851*(wp.x-16.48))-.211*side*side);
   float fill=clamp(.53+.098*down+.396*nearGlass+.15*edgeWash+.38*lamp,0.,1.19);
   if(kind==5.||kind==12.){
     float shade=.64+.58*tone.r+.119*(rep-.44);
     vec3 oak=mix(vec3(.398,.197,.068),vec3(.564,.334,.151),smoothstep(.243,.465,pigment.g));
     if(wp.x>24.618&&wp.z> -113.81&&wp.z< -102.17&&wp.y<2.8){
       vec2 seams=vec2((wp.z+113.732)/.884,wp.y/.6988);
       float joint=1.-smoothstep(.003,.014+fwidth(seams.x),abs(fract(seams.x+.5)-.5));
       shade*=.958+.071*hash(floor(seams))-.28*joint;
     }
     if(wp.y>3.311||coffee)oak*=vec3(.947,.896,.849);
     base=oak*shade;
     nDelta*=.134;rug=.518;
     totalEmissiveRadiance=base*(vec3(.303,.235,.162)+vec3(.617,.352,.143)*(edgeWash+.37*down+.38*lamp))*access;
   }else if(wp.y<.017&&ns.y>.87&&wp.x>17.13){
     vec2 axis=wp.xz-vec2(22.532,-117.36),second=wp.xz-vec2(22.92,-112.062);
     float occl=0.;
     for(int i=0;i<2;i++){
       vec2 q=i==0?axis:second;
       q=i==0?mat2(.9831,.183,-.183,.9831)*q:mat2(.9894,-.1455,.1455,.9894)*q;
       float leg=length(q);
       vec2 seat=vec2(q.x,abs(q.y)-.783);
       float zone=dot(seat,seat);
       occl=max(occl,.49*exp(-9.9*zone)+.59*exp(-39.*leg*leg)+.125*exp(-1.86*dot(q,q)));
       vec2 feet=abs(seat)-vec2(.247,.223);
       occl=max(occl,.767*exp(-184.*dot(feet,feet)));
     }
     float line=1.-smoothstep(.001,.005+fwidth(wp.z),abs(fract((wp.z+98.291)*.752+.5)-.5));
     float sheen=exp(-2.27*abs(wp.x-22.78))*exp(-2.62*strip*strip);
     float contact=(.426+.604*access)*(1.-min(.88,occl));
     base=vec3(.641,.591,.51)*(.897+.119*rep+.068*chips.b-.091*line)*contact;
     totalEmissiveRadiance=base*vec3(.286,.241,.171)+vec3(.151,.122,.074)*sheen*contact;
     nDelta*=.08;rug=.383;
   }else if(kind==10.&&pigment.g>.366&&abs(ns.y)<.17){
     base=mix(base,vec3(.752,.648,.493)*(.913+.119*rep),.61);
     totalEmissiveRadiance+=base*.18*access;
   }
   if(kind==0.&&pigment.r>.834&&wp.y>.764&&wp.y<1.24&&coffee){
     base=vec3(.824,.737,.59)*(.936+.094*rep);
     nDelta*=.04;rug=.312;
   }
   if(nearGlass>.01 && wp.y<.03&&ns.y>.84)totalEmissiveRadiance+=base*vec3(.581,.663,.689)*nearGlass;
   if((coffee||wp.x>17.98||wp.z< -113.8)&&kind!=11.){
     totalEmissiveRadiance+=base*vec3(.595,.469,.278)*fill*(.415+.585*access);
   }
   if(wp.x>24.511&&wp.y<2.879&&wp.y>1.29)totalEmissiveRadiance+=base*vec3(.366,.274,.128)*edgeWash*smoothstep(1.61,2.81,wp.y);
   if(kind==11.&&coffee)totalEmissiveRadiance+=vec3(2.761,1.476,.551);
 }
`
