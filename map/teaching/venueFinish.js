// Restrict the two finishes to actual interior faces of the shell. In
// particular the north wall is a dog-leg, not an axis-aligned rectangle.
export const venueFinish=`
 if(wp.x>=50.805&&wp.x<=67.813&&wp.z< -97.901&&wp.z> -116.225&&wp.y>=14.391&&wp.y<=18.518){
   float north=(wp.x<59.608?-116.197+.1068*(wp.x-51.551):-116.233+.1068*(wp.x-59.681));
   bool pier=wp.x>=58.26&&wp.x<59.63&&wp.z< -115.29&&wp.z> -116.14;
   bool inner=(wp.z>=north||pier)&&wp.x>=50.847;
   if(wp.x>66.837&&wp.z>-100.13&&wp.z< -98.543&&ns.y>.69)inner=false;
   if(inner&&(matteWall||deck||kind==0.)){
     float h=wp.y-14.4;
     if(h>4.073&&ns.y<-.78){
       base=vec3(.097,.127,.137)*(.86+.127*rep);
       totalEmissiveRadiance=base*.195;
     }else if(h<.022&&ns.y>.88){
       base=vec3(.056,.207,.227);
       totalEmissiveRadiance=base*.249;
     }else if(h>.002&&wa.y<.27){
       float t=wa.x>.69?wp.z:wp.x;
       float bay=abs(mod(t+.819,1.638)-.819);
       float bounce=exp(-.542*(h-1.38)*(h-1.38)-bay*bay*.45);
       float pool=.68+.36*exp(-abs(h-1.276)*1.65);
       base=mix(vec3(.012,.011,.02),vec3(.103,.114,.133),bounce*pool);
       base*=.688+.323*smoothstep(0.,.31,h);
       if(h<.073)base=vec3(.56);
       totalEmissiveRadiance=base*.58;
     }
     nDelta*=.036;rug=.9;metal=0.;
   }
 }
 if(wp.x>13.65&&wp.x<25.236&&wp.z< -98.001&&wp.z> -115.38&&wp.y>=5.786&&wp.y<10.19){
   float h=wp.y-5.8;
   bool inner=(wp.x>19.0&&wp.x<22.292)||(wp.x>13.657&&wp.x<19.015&&wp.z> -111.275&&wp.z< -101.829);
   if(deck&&ns.y>.8&&abs(h)<.031&&wp.x>22.248&&wp.x<25.24&&wp.z< -108.681)inner=true;
   if(stairs&&wp.x>22.389&&wp.z< -109.232&&!(abs(wp.y-8.321)<.2&&ns.y<-.4)){
     float grain=texture2D(grainTex,wp.xz*vec2(.374,1.343)).r;
     base=vec3(.805,.357,.094)*(.593+grain*.653)*(.72+.28*max(ns.y,0.));
     totalEmissiveRadiance=base*.473;
     rug=.46;nDelta*=.28;
   }else if(inner&&deck&&h>4.075&&h<4.117&&wa.y>.86){
     base=vec3(.161,.145,.128)*(.8+.306*rep);
     totalEmissiveRadiance=base*.33;
     nDelta*=.2;rug=.91;
   }else if(inner&&deck&&abs(h)<.031&&ns.y>.89){
     float sun=exp(-.223*abs(wp.z+98.))*(.54+.46*smoothstep(18.,20.,wp.x));
     float stripe=wp.x+.296*(wp.z+98.);
     float reflection=1.-.82*exp(-45.*pow(abs(mod(stripe-.97,2.4)-1.2),2.));
     base=vec3(.672,.543,.431)*(.903+.148*rep);
     float overhead=abs(mod(wp.z+.84,1.882)-.941);
     float rail=min(abs(wp.x-15.395),min(abs(wp.x-18.526),abs(wp.x-21.592)));
     float spot=exp(-1.34*rail*rail-overhead*overhead*1.26);
     base*=.94+.1*spot;
     totalEmissiveRadiance=base*(.41+.54*sun*reflection+.087*spot);
     nDelta*=.12;rug=.57;
   }else if(inner&&matteWall&&wa.y<.21&&h<4.096){
     float axis=wa.x>.69?wp.z:wp.x;
     float delta=abs(mod(axis,1.89)-.945);
     float lamp=exp(-delta*delta*1.74-1.4*abs(h-2.742));
     base*=vec3(1.033,.959,.889);
     totalEmissiveRadiance=base*vec3(.56,.475,.397)*(.81+lamp*.94);
   }
 }
`
