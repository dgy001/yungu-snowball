// Finish the actual stair mesh, including the horizontal landings. The
// height mask excludes the slab beneath it and the parallel 3F corridor.
export const stairLight=`
 if(wp.x>20.89&&wp.x<51.24&&wp.z> -123.08&&wp.z< -117.14+.10716*(wp.x-50.)&&wp.y>5.74&&wp.y<18.54){
    float u=wp.x;
    float y0=5.80+4.3/29.*(clamp((50.51-u)/.28,0.,17.)+clamp((42.11-u)/.28,0.,12.))+
      4.3/30.*(clamp((34.32-u)/.28,0.,15.)+clamp((26.02-u)/.28,0.,15.));
    float h=wp.y-y0;
    float back=-117.14+.10716*(u-50.)-wp.z;
    float sky=(1.-.912*dusk)*exp(-.383*max(0.,wp.z+122.78));
    vec3 bounce=vec3(1.,.674,.318);
    if((stairs||deck||kind==14.)&&abs(h)<.266&&ns.y>-.27){
      bool face=wa.y<.32;
      vec2 grainUV=vec2(wp.z*.145,(face?wp.y:wp.x)*.882);
      float level=floor((wp.y-5.8)*6.82+.42);
      grainUV+=vec2(.061,.169)*level;
      float grain=texture2D(grainTex,grainUV).g;
      float pitch=u>34.44?.148276:.143333;
      float nosing=face?1.-smoothstep(.007,.021+fwidth(wp.y),abs(fract((wp.y-(u>34.44?5.8:10.1))/pitch+.503)-.5)*pitch):0.;
      float joint=abs(fract((wp.x-.033)*3.57143+.5)-.5);
      float seam=1.-smoothstep(.001,.007+fwidth(wp.x),joint*.28);
      vec3 oak=mix(vec3(.639,.248,.047),vec3(.791,.341,.073),grain);
      float dir=face?.754:1.;
      float albedo=dir*(.938+.106*hash(vec2(level,16.))+.046*rep-.066*seam)+.17*nosing;
      float edge=.71+.29*smoothstep(.335,.832,back);
      base=albedo*oak*edge;
      nDelta*=.035;
      rug=.439; metal=0.;
      float view=1.-max(0.,dot(ns,normalize(cameraPosition-wp)));
      float glint=sky*view*view*float(!face)*(.73+.27*cos((wp.x-48.12)*4.49));
      totalEmissiveRadiance=base*(vec3(.439,.349,.21)+.28*bounce+.28*sky)*access+
        vec3(.23,.219,.199)*glint;
    }else if(kind==15.&&h>.68&&h<1.24&&wa.y>.5&&pigment.g<.158){
      base=vec3(.331,.131,.035)*(.869+.241*rep);
      metal=.015;rug=.427;totalEmissiveRadiance=base*.413;
    }else if(matteWall&&h>-.15&&h<6.88){
      float amber=exp(-.65*back);
      base*=vec3(1.,.951,.836);
      totalEmissiveRadiance+=base*(bounce*(.14+.29*amber)+.3*sky);
    }
 }
`
export const stairBounce=`
 if(studioP.x>21.15&&studioP.x<51.03&&studioP.z> -123.11&&studioP.y>5.76&&studioP.y<18.525&&
    studioP.z < -116.998+.10716*(studioP.x-50.) && finish!=3. && finish!=4.){
   float offset=-117.139+.10716*(studioP.x-50.)-studioP.z;
   float front=smoothstep(.027,.335,offset);
   float glow=.5+.5*cos((studioP.x-23.)*2.214);
   float cover=1.-smoothstep(.56,1.26,offset);
   float dust=cover*(.532+.467*front)+.31*(1.-cover);
   float woodlight=dust*(.362+.188*glow+.28*(1.-dusk));
   diffuseColor.rgb*=vec3(1.043,.978,.856)*(.861+.149*front);
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.695,.378)*woodlight;
 }
`
