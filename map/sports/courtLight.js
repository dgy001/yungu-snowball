// The upper-surface paint is part of indoor.bin, including the blue lines,
// green mats and return steps. Keep those triangles at their measured height.
// Light centres are fitted independently to the 28 basketball downlights
// and 18 outer badminton fittings. The two halls have different pitches.
export const courtLight=`
 if(wp.x>78.21 && wp.x<126.05 && wp.z> -73.15 && wp.z< -10.02 && wp.y> -1.151 && wp.y<9.91){
   vec2 gym=wp.xz-vec2(101.157,-55.111);
   gym=mat2(1.,-.0019446,.0019446,1.)*gym;
   bool hoops=gym.y<17.42;
   vec2 pitch=hoops?vec2(6.5415,8.5625):vec2(6.176,6.2935);
   vec2 first=hoops?vec2(-19.6245,-12.844):vec2(-15.589,26.391);
   vec2 last=hoops?vec2(6.,3.):vec2(5.,2.);
   vec2 cell=(gym-first)/pitch;
   vec2 offset=(cell-clamp(floor(cell+.5),vec2(0.),last))*pitch;
   float pool=exp(-.091*dot(offset,offset));
   float warmth=.897+.133*pool+.009*rep;
   bool skin=wp.x>80.285 && wp.x<122.45 && wp.z> -73.045 && wp.z< -11.8;
   if(orig==126.&&wp.y<-.967&&ns.y>.83&& (timber||kind==33.)){
     float corner=hoops?min(16.76-abs(gym.y),20.651-abs(gym.x)):min(10.01-abs(gym.y-32.76),16.38-abs(gym.x));
     float falloff=.663+.337*smoothstep(-.64,2.9,corner);
     if(timber){
       float plank=floor(gym.x*7.35);
       float phase=fract(plank*.633978);
       vec2 board=vec2(gym.x*7.35,gym.y*.614+phase);
       vec2 span=abs(fract(board+.5)-.5);
       vec2 cover=max(fwidth(board),vec2(.0008));
       vec2 seam=(1.-smoothstep(vec2(.001),vec2(.007)+cover*.64,span))*(1.-smoothstep(vec2(.051),vec2(.72),cover));
       float f=texture2D(grainTex,vec2(gym.x*1.35+phase,gym.y*.169)).r;
       float maple=.813+.114*hash(floor(board))+.159*f+.096*tone.r-.115*max(seam.x,seam.y);
       base=vec3(.657,.447,.224)*maple;
       totalEmissiveRadiance=base*vec3(.719,.762,.818)*warmth;
       rug=.317;metal=.039;
     }else{
       float rubber=texture2D(grainTex,gym*2.613).r;
       base=vec3(.059,.353,.216)*(.918+.132*rubber);
       totalEmissiveRadiance=base*vec3(.335,.373,.433)*warmth;
       rug=.675;
     }
     nDelta*=.122;
     // Elliptical reflections are cut at the end of each grid. A view
     // through the dividing net cannot introduce another court's lights.
     vec3 ray=reflect(normalize(wp-cameraPosition),vec3(0.,1.,0.));
     vec2 hit=gym+mat2(1.,-.0019446,.0019446,1.)*ray.xz*(hoops?9.412:8.664)/max(.06,ray.y);
     vec2 delta=hit-first;
     vec2 nearGrid=clamp(floor(delta/pitch+.5),vec2(0.),last);
     vec2 d=delta-nearGrid*pitch;
     float dotLight=exp(-dot(d,d)*1.83)+.246*exp(-dot(d,d)*.22);
     float soft=(.719+.224*rep)*smoothstep(.083,.76,ray.y);
     if(hoops&&gym.x*hit.x<0.)soft*=.034;
     if((hit.y-17.42)*(gym.y-17.42)<0.)soft=0.;
     vec3 glow=vec3(.638,.534,.416)*dotLight*soft;
     if(hoops){
       float wall=max(0.,(-17.38-gym.y)/min(-.001,ray.z));
       float x=gym.x+ray.x*wall, y=wall*ray.y-1.;
       float windows=step(ray.z,-.001)*smoothstep(5.63,6.71,y)*(1.-smoothstep(8.25,10.37,y));
       windows*=1.-smoothstep(18.1,21.2,abs(x));
       windows*=.43+.57*smoothstep(.3,.92,abs(mod(x+4.2,8.4)-4.2));
       if(gym.x*x<0.)windows*=.12;
       glow+=vec3(.286,.332,.372)*windows*(.65+.35*rep)*(1.-dusk*.64);
     }
     base*=falloff*warmth;
     totalEmissiveRadiance=(totalEmissiveRadiance+glow*(timber?1.:.23))*falloff;
   }else if(kind==10. && orig==126. && wp.y<-.953 && pigment.b>pigment.r*4. && ns.y>.6){
     base=vec3(.012,.12,.373)*(.868+.16*rep);
     totalEmissiveRadiance=base*.46;
   }else if(hoops&&wp.z< -71.47 && wp.y<1.195 && wp.x>83.98&&wp.x<118.26&&
       ((orig==126.&&kind==10.&&pigment.b>pigment.r*3.)||(kind==0.&&pigment.g>pigment.r*4.))){
     // Rolled-up banks: the step fronts are distinct sheets, with a
     // darker return, alternating end caps, and tread lips between leaves.
     float g=mod((wp.y+1.)*3.68,1.);
     float gap=abs(mod(gym.x+17.066,.528)-.264);
     float edge=(.66+.34*smoothstep(.0,.115,g))*(.664+.336*smoothstep(.0,.021,gap));
     float insert=pigment.g>.205?1.:0.;
     base=mix(vec3(.009,.131,.649),vec3(.026,.343,.899),insert)*(.75+.31*rep)*edge;
     totalEmissiveRadiance=base*vec3(.57,.599,.742)*(.76+.24*pool);
     rug=.489;nDelta*=.116;
   }else if(skin&&wp.y>-.992&&wp.y<4.814 &&
     (kind==5. || (timber&&abs(ns.y)<.935))&&pigment.r>pigment.b*1.52) {
     // Perforated birch absorption panels between the pilasters.
     vec2 holes=vertical*32.;
     float limit=1.-smoothstep(.112,.72,max(fwidth(holes.x),fwidth(holes.y)));
     float voids=(1.-smoothstep(.082,.146,length(fract(holes)-.5)))*limit;
     float joint=abs(mod(vertical.x+.599,1.2)-.6);
     float gap=1.-smoothstep(.002,.008+fwidth(vertical.x)*.42,joint);
     float light=.735+.14*pool+.084*rep+.185*tone.r;
     base=vec3(.553,.354,.167)*light*(1.-.41*voids-.14*gap);
     totalEmissiveRadiance=base*vec3(.622,.588,.459)*(.67+.33*access);
     nDelta*=.14;rug=.631;
   }else if(skin&&wp.y>7.1&&wp.y<9.912){
     float spot=exp(-.37*dot(offset,offset));
     if(lampFace||(kind==0.&&pigment.r>.83&&pigment.b>.69&&wp.y<8.48&&wp.y>7.34)){
       totalEmissiveRadiance+=vec3(2.7,2.35,1.97);
     }else if(ns.y<-.32||kind==15.||kind==4.||kind==0.){
       float truss=kind==15.||kind==0.?1.:0.;
       vec3 steel=mix(vec3(.685,.658,.601),vec3(.499,.496,.473),truss);
       base=mix(base,steel,.53);
       totalEmissiveRadiance+=base*vec3(.605,.525,.435)*(.327+.45*pool+.696*spot)*access;
       totalEmissiveRadiance+=vec3(.387,.294,.175)*spot*access;
       nDelta*=.14;
     }
   }else if(skin&&kind==10.&&wp.y>-.152&&pigment.g>.29&&wp.y<5.63){
     totalEmissiveRadiance+=base*vec3(.409,.326,.181)*access*warmth;
   }
 }
`

