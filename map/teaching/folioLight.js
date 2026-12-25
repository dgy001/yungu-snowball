// Localised to the library end. The original floor and risers are used,
// not a second plane covering a stair, glass panel or handrail.
export const folioLight=`
 if(wp.x>22.346&&wp.x<40.632&&wp.z> -117.543&&wp.z< -108.642&&wp.y>5.758&&wp.y<14.226){
   bool upper=wp.y>9.951;
   float h=wp.y-(upper?10.1:5.8);
   float north=-117.038+.10716*(wp.x-33.18);
   float fromWall=wp.z-north;
   bool bay=wp.x>25.218&&wp.z>north&&wp.z< -108.669;
   if(wp.x>34.697&&wp.z> -114.301)bay=false;
   vec3 bounce=vec3(1.,.738,.45);
   float warm=exp(-.304*abs(wp.x-27.346));
   if((deck||kind==14.)&&bay&&h<.06&&h>-.077&&ns.y>.81){
     float edge=exp(-2.987*abs(fromWall-.38))*float(wp.x>29.56);
     float wash=exp(-3.281*abs(wp.z+109.091))*float(wp.x<30.);
     float lamps=abs(mod(wp.x-29.57,1.687)-.844);
     float spots=exp(-1.26*(lamps*lamps+(wp.z+115.96)*(wp.z+115.96)));
     float ao=1.-.315*exp(-abs(fromWall-.256)*4.87);
     base=vec3(.685,.557,.427)*(.891+.19*rep)*ao;
     totalEmissiveRadiance=base*(.413+.149*warm+(.269*spots+.548*edge+.317*wash)*bounce);
     nDelta*=.079;rug=.511;
   }else if((deck||kind==14.)&&(bay||upper)&&ns.y<-.84&&h>4.04&&h<4.14){
     base=vec3(.231,.192,.15)*(.797+.274*rep);
     totalEmissiveRadiance=base*.365;
     nDelta*=.056;rug=.96;
   }else if(matteWall&&wa.y<.19&&wp.x>24.984&&fromWall>-.114){
     float glow=exp(-1.217*abs(h-2.018));
     base*=vec3(.988,.894,.779);
     totalEmissiveRadiance+=base*bounce*(.27+.185*warm+.098*glow);
   }
 }
`
