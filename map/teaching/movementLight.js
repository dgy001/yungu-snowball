// Bounded reflection for the dance studio. Rays terminate on the FIRST
// of six room faces. The opposite panes, frames, blind returns, cabinetry
// and moving floor highlight are local approximations. Never sample the
// screen, global skybox, remote scene or other players through a wall.
const boxRay=`
   vec3 limit=mix(vec3(50.618,14.4,-216.331),vec3(72.075,19.52,-205.61),step(vec3(0.),bounce));
   vec3 hitDist=abs(limit-origin)/max(abs(bounce),vec3(.00001));
   float travel=min(hitDist.x,min(hitDist.y,hitDist.z));
   vec3 target=origin+travel*bounce;
   float height=target.y-14.4;
   bool vertical=hitDist.y>travel+.002;
   bool north=vertical&&hitDist.z<=hitDist.x&&bounce.z<0.;
   bool west=vertical&&hitDist.x<hitDist.z&&bounce.x<0.;
   float along=north?target.x-51.51:target.z+215.65;
   float u=mod(along,8.4);
   float hFrame=abs(mod(u+.616,1.23)-.616);
   float vFrame=abs(height-3.35);
   float inside=min(min(u,7.368-u),min(height-.908,(north?5.05:4.796)-height));
   inside=min(inside,(north?15.768:7.366)-along);
   inside=min(inside,along);
   float curtain=1.-smoothstep(.38,.62,abs(abs(u-3.684)-3.245));
`
export const movementMirror=`
 if(finish==45.){
   vec3 origin=studioP;
   vec3 normalAtMirror=normalize(cross(dFdx(studioP),dFdy(studioP)));
   vec3 bounce=reflect(normalize(origin-cameraPosition),normalAtMirror);
   ${boxRay}
   float edge=1.-.26*exp(-3.1*max(0.,height))-.16*exp(-4.6*max(0.,5.12-height));
   vec3 room=vec3(.72,.706,.651)*edge;
   if(!vertical){
     if(bounce.y<0.){
       room=vec3(.688,.404,.181)*(.95+.083*grain+.18*sky);
       float row=target.z*6.4;
       room*=.968+.044*fract(sin(floor(row)*8.977)*123.487);
     }else{
       vec2 uv=(target.xz-vec2(61.38,-210.945))/vec2(2.666,2.642);
       float spot=length(fract(uv)-.5);
       room=vec3(.67,.664,.629)+vec3(1.,.941,.84)*exp(-420.*spot*spot);
     }
   }else if(north||west){
     float frame=min(hFrame,vFrame);
     float mask=smoothstep(.012,.044,inside);
     vec3 outdoors=mix(vec3(1.06,1.25,1.448),vec3(.449,.693,1.212),smoothstep(-.105,.311,bounce.y));
     outdoors=mix(outdoors,vec3(.041,.069,.142),dusk);
     room=mix(room,mix(vec3(.082,.107,.129),outdoors,smoothstep(.016,.041,frame)),mask);
     room=mix(room,vec3(.517,.556,.595)*(.84+.189*cos(u*62.)),curtain*smoothstep(.02,.115,height)*step(0.,along)*step(along,north?15.9:7.417));
     // The wheeled display stands just inside the first northwest bay.
     float planeTime=(52.112-origin.x)/min(-.001,bounce.x);
     vec2 atScreen=origin.zy+planeTime*bounce.zy-vec2(-214.94,15.847);
     if(planeTime>0.&&planeTime<travel&&bounce.x<0.&&
       ((abs(atScreen.x)<.719&&abs(atScreen.y)<.425)||(abs(atScreen.x)<.113&&atScreen.y<0.)))room=vec3(.052,.072,.084);
   }else{
     float wallSection=hitDist.z<hitDist.x?target.x:target.z;
     if(height<2.748){
       room=mix(vec3(.395,.44,.461),vec3(.749,.773,.752),smoothstep(.023,.28,abs(fract(wallSection*.691)-.5)));
       if(abs(height-1.057)<.025||abs(height-.789)<.025)room=vec3(.554,.29,.094);
     }
     if(hitDist.z<hitDist.x&&(abs(target.x-57.86)<1.14||abs(target.x-70.583)<1.045)&&height<2.29)
       room=vec3(.558,.351,.161);
   }
   room*=vec3(.85,.96,.985)*(.779+.094*sky+.021*grain);
   diffuseColor.rgb=room*.214;
   totalEmissiveRadiance=room*.713;
 }
`

export const specialistLight=`
 if(wp.z< -173.745&&wp.x>29.99&&wp.x<72.14){
   bool dance=wp.y>14.37&&wp.y<19.53&&wp.x>50.665&&wp.x<72.095&&wp.z< -205.575&&wp.z> -216.315;
   bool rehearsal=wp.y>14.37&&wp.y<17.92&&wp.x>59.69&&wp.x<69.32&&wp.z> -186.163&&wp.z< -173.751;
   bool science=wp.y<3.496&&wp.x>30.064&&wp.x<42.49&&wp.z> -211.694&&wp.z< -202.93;
   if(dance||rehearsal||science){
     float dy=wp.y-(science?0.:14.4);
     float nearWall=dance?min(min(wp.x-50.675,72.08-wp.x),min(wp.z+216.27,-205.61-wp.z)):
       rehearsal?min(min(wp.x-59.73,69.32-wp.x),min(wp.z+186.156,-173.767-wp.z)):
       min(min(wp.x-30.076,42.48-wp.x),min(wp.z+211.655,-202.997-wp.z));
     float floorContact=(1.-.255*exp(-7.2*max(0.,nearWall)))*(.62+.38*contact);
     if(deck&&ns.y>.93&&abs(dy)<.082){
       float row=floor(wp.z*6.4);
       float jitter=fract(sin(row*8.977)*123.487);
       vec2 plank=vec2(wp.x*.582+jitter,wp.z*6.4);
       vec2 ends=min(fract(plank),1.-fract(plank));
       vec2 joint=1.-smoothstep(vec2(.0006,.004),vec2(.002,.016)+fwidth(plank)*.39,ends);
       float seam=max(joint.x,joint.y)*(1.-smoothstep(.074,.93,max(fwidth(plank.x),fwidth(plank.y))));
       float fiber=texture2D(grainTex,vec2(wp.z*1.672+jitter,wp.x*.358)).r;
       vec3 maple=mix(vec3(.603,.307,.112),vec3(.736,.441,.182),.51*jitter+.42*fiber+.07*rep);
       base=science?vec3(.628,.541,.354)*(.925+.123*rep):maple*(.90+.19*fiber-.11*seam);
       base*=floorContact;
       totalEmissiveRadiance=base*(vec3(.315,.299,.267)+sampleLight.g*vec3(.244,.298,.401)*(1.-dusk));
       nDelta*=.048;rug=dance?.357:.475;
       if(dance){
         vec3 origin=wp;
         vec3 bounce=reflect(normalize(origin-cameraPosition),vec3(0.,1.,0.));
         ${boxRay}
         float mask=float(north||west)*smoothstep(-.66,.44,inside)*(1.-curtain*.57);
         float band=(.76+.24*smoothstep(.012,.228,hFrame));
         float sheen=(.765+.245*fiber)*pow(1.-bounce.y,2.);
         totalEmissiveRadiance+=vec3(.613,.787,1.)*sheen*mask*band*(1.-.9*dusk);
         if(!vertical){
           vec2 q=(target.xz-vec2(61.38,-210.945))/vec2(2.666,2.642);
           vec2 d=fract(q)-.5;
           totalEmissiveRadiance+=vec3(.373,.281,.196)*exp(-26.*dot(d,d));
         }
       }
     }
     if(matteWall&&abs(ns.y)<.1&&dy>.013){
       vec3 plaster=vec3(.754,.731,.681);
       if(rehearsal&&dy<2.45)plaster=vec3(.53,.517,.504);
       base=plaster*(.95+.08*rep)*(.78+.22*smoothstep(.0,.49,dy));
       if(dy<.102)base*=vec3(.469,.427,.382);
       totalEmissiveRadiance=base*(.325+.14*sampleLight.g*(1.-dusk));
       nDelta*=.057;rug=.68;
     }
   }
 }
`

