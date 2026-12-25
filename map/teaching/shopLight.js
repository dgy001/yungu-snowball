// The bright perimeter is glazed on two sides. Bound the wash to the
// actual fittings, below the slatted ceiling, away from the meeting bays.
export const shopLight=`
 if(wp.y>-.014&&wp.y<3.59&&wp.x>4.419&&wp.x<10.494&&wp.z> -105.805&&wp.z< -98.129
    &&(wp.x>5.65||wp.z< -100.74)){
    float front=exp(-.502*max(0.,wp.x-4.48))*(1.-.975*dusk);
    float south=exp(-.398*max(0.,-wp.z-98.13))*(1.-.904*dusk);
    float bay=abs(fract((wp.x-5.5)/2.+.5)-.5)*2.;
    float track=abs(fract((wp.z+105.13)/1.775+.5)-.5)*1.775;
    float key=.145*exp(-1.32*(track*track+bay*bay));
    if(matteWall){
       base*=vec3(.824,.788,.721)*(.74+.26*smoothstep(.0,.41,3.49-wp.y));
       totalEmissiveRadiance+=base*vec3(1.,.839,.55)*(.141+key+.187*front+.17*south);
    }
 }`
export const shopBounce=`
 if(studioP.x>4.43&&studioP.x<10.56&&studioP.z> -105.873&&studioP.z< -98.112&&studioP.y<3.82&&studioP.y>-.032&&finish!=3.){
    float side=exp(-.44*(studioP.x-4.48))*(1.-.96*dusk);
    float south=exp(-.45*abs(studioP.z+98.12))*(1.-.917*dusk);
    float pool=.272+.125*cos((studioP.x-5.49)*3.142);
    float cupboard=1.-smoothstep(.019,.534,studioP.z+105.728);
    float fall=(1.-.39*cupboard)*(.765+.235*smoothstep(0.,.367,studioP.y));
    float fold=pow(.5+.5*cos(studioP.z*113.+studioP.x*4.),2.);
    if(studioP.x<6.795&&studioP.z> -100.708&&studioP.y<2.207)
        fall*=.73+.237*fold;
    float glow=.226*exp(-1.51*abs(studioP.z+104.916));
    float energy=.676-.104*smoothstep(.15,.8,side)+.038*cos(2.63*studioP.x);
    diffuseColor.rgb*=vec3(1.016,.999,.973)*fall*energy;
    totalEmissiveRadiance*=fall*.759;
    totalEmissiveRadiance+=diffuseColor.rgb*(vec3(1.,.798,.526)*(pool*.725+glow)+.224*side+.387*south+.074);
    if(finish==47.){
      vec2 t=(studioP.xz-vec2(4.48,-105.79))/.795;
      vec2 seam=1.-smoothstep(vec2(.001),vec2(.003)+fwidth(t),abs(fract(t+.5)-.5));
      float gleam=pow(1.-clamp(dot(w,normalize(cameraPosition-studioP)),0.,1.),2.13);
      float beam=smoothstep(.056,.142,abs(fract((studioP.z+104.311)/1.136+.5)-.5));
      float contact=smoothstep(.043,.456,min(studioP.z+105.303,abs(studioP.z+98.39)));
      float edge=abs(studioP.z+101.055)-.31;
      float under=1.-smoothstep(-.146,.452,max(edge,abs(studioP.x-8.71)-1.18));
      float cashier=length(max(abs(studioP.xz-vec2(6.053,-103.128))-vec2(.27,.576),0.));
      float shade=1.-.39*under-.37*exp(-5.*cashier);
      vec3 floorCol=vec3(.61,.455,.27)*(.919+grain*.102-.08*max(seam.x,seam.y))*(.77+contact*.23)*shade;
      diffuseColor.rgb=floorCol;
      totalEmissiveRadiance=floorCol*(.283+.42*side+.491*south)+vec3(.404,.419,.419)*gleam*(.21+.35*beam)*(side+south)*shade;
    }
 }`
