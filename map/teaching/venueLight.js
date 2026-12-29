import {auditoriumFinish} from './auditoriumFinish.js'
import {visitorLight} from './visitorLight.js'
import {fitnessLight} from '../sports/fitnessLight.js'
import {courtLight} from '../sports/courtLight.js'
// Local finishes sampled by room, never a full-screen grade. Lighting on
// an interior surface is clipped to the corresponding volume.
export const venueLight=`
 if(dining&&wp.y>-.05&&wp.y<3.64) {
   // The dining tables and the pickup queue are 8.4 m apart.
   // Project a pair of light cones on the four actual faces of each pier.
   vec2 col=wp.xz-vec2(84.337,-83.621);
   col.y-=col.x*.001945;
   bool backRow=col.y< -4.2;
   if(backRow)col.x-=col.x<4.0?-.084:.016;
   vec2 span=vec2(abs(mod(col.x+4.2,8.4)-4.2),min(abs(col.y),abs(col.y+8.4)));
   float glow=exp(-.89*dot(span,span));
   float lampHeight=abs(wp.y-1.946);
   float tangent=min(span.x,span.y)/(.142+.202*lampHeight);
   float fixture=exp(-tangent*tangent-lampHeight*lampHeight*3.63)*smoothstep(.036,.182,lampHeight);
   fixture*=float(wp.x>83.79&&wp.x<126.768&&max(span.x,span.y)<.442);
   float perimeter=exp(-.37*abs(wp.z+97.88));
   float strip=min(abs(wp.z+94.1),abs(wp.z+88.53));
   strip=min(strip,min(abs(wp.z+84.58),abs(wp.z+79.94)));
   float aisle=.72+.28*exp(-.38*strip*strip);
   // Tile signed chair rows using gaps between the moulded shells. Blue
   // seats must keep their full colour across the back and seat pan.
   if(wp.x>84.72&&wp.x<127.37&&wp.y>.016&&wp.y<.784&&wp.z< -84.62&&wp.z> -96.28&&kind==10.&&pigment.r>.813&&pigment.g>.785){
     float u=wp.x+(wp.z+90.)*.001945;
     float v=wp.z-(wp.x-85.74)*.001945;
     float lane=u<97.3?88.631:u<108.?99.13:u<118.?109.5:119.34;
     float row=floor((u-lane)/2.37+.5);
     float z0=v< -92.?-95.40:v< -88.12?-90.61:-87.155;
     float index=floor((v-z0+.82)/.82);
     float g=mod(index+3.*row+float(u>lane+row*2.37)+floor(lane),8.);
     bool blueChair=(g<1.) && wp.y>.37;
     vec3 mould=blueChair?vec3(.027,.063,.119):vec3(.838,.831,.793);
     base=mould*(.766+.183*rep)*(.644+.356*smoothstep(.18,.77,wp.y));
     totalEmissiveRadiance=base*(blueChair?.295:.238);
     rug=.43;metal=.024;nDelta*=.13;
   }
   float bay=floor((col.x+4.2)/8.4);
   bool espresso=bay==1.||bay==4.;
   if(span.x<.445&&span.y<.448&&wp.y>.018&&wp.y<3.55&&(kind==10.||kind==0.)){
      float reveal=smoothstep(.042,.095,wp.y)*(1.-smoothstep(3.433,3.542,wp.y));
      vec3 cover=espresso?vec3(.039,.044,.065):vec3(.807,.811,.789);
      float seam=1.-.11*(1.-smoothstep(.001,.007,abs(min(span.x,span.y)-.351)));
     base=cover*(.86+.207*rep)*(.54+.46*reveal)*seam;
      totalEmissiveRadiance=base*.187;
      nDelta*=.08;rug=.54;
   }
   if(timber&&ns.y>.76&&wp.y>.726&&wp.y<.796) {
     base=vec3(.805,.807,.773)*(.843+.185*tone.r);
     totalEmissiveRadiance=base*.36;
     rug=.46;nDelta*=.101;
   }
   if(wp.y<.032&&wp.y>-.03&&timber&&ns.y>.77){
     float fine=.946+.154*texture2D(grainTex,wp.zx*vec2(.14,.69)).r;
     vec2 hUV=vec2((wp.x-59.)/76.,1.-(wp.z+99.)/24.);
     float ao=texture2D(artMap,clamp(hUV,.001,.999)*vec2(1520./2048.,.5)).r;
     vec2 planks=wp.xz*vec2(.657,5.38);
     planks.x+=floor(planks.y)*.613;
     vec2 gap=abs(fract(planks+.5)-.5);
     vec2 cuts=1.-smoothstep(vec2(.002),vec2(.004)+fwidth(planks)*.98,gap);
     float slip=.902+.12*hash(floor(planks))-.135*max(cuts.x,cuts.y);
     float contact=smoothstep(.378,1.07,max(span.x,span.y));
     base=vec3(.256,.222,.189)*fine*(.63+.538*tone.r)*slip*(.21+.79*ao)*(.68+.32*contact);
     totalEmissiveRadiance=base*.16;
     rug=.253; nDelta*=.102;
   }
   if(wp.y<.032 && wp.y>-.03 && ns.y>.77 && (kind==14.||deck)){
     float joint=abs(fract(wp.x*.8333)-.5);
     float grout=smoothstep(.485,.499,joint)*(1.-smoothstep(.015,.07,fwidth(wp.x)));
     float footing=smoothstep(.35,.92,max(span.x,span.y));
     base=vec3(.64,.612,.551)*(.895+.15*rep-.115*grout)*(.648+.352*footing);
     totalEmissiveRadiance=base*.302;
     rug=.34;nDelta*=.11;
   }
   if(wp.z< -96.42&&wp.x>118.25&&wp.x<132.&&wp.y<1.29){
     float dx=wp.x<126.4?wp.x-122.067:wp.x-128.216;
     float bx=abs(dx-2.35*clamp(floor(dx/2.35+.5),wp.x<126.4?-1.:0.,1.));
     float under=1.-smoothstep(.322,.773,abs(wp.z+97.643));
     float pad=1.-smoothstep(.241,.611,abs(bx-.831));
     float foot=1.-smoothstep(.115,.482,length(vec2(bx,wp.z+97.643)));
     float blind=smoothstep(0.,1.,max(0.,wp.y));
     float shade=1.-.527*max(pad*under,foot)*(1.-blind);
     base*=shade;
     totalEmissiveRadiance*=shade;
   }
   if(wp.y>3.28&&wp.y<3.59&&ns.y<-.82){
     base=mix(base,vec3(.838,.84,.818),matteWall?.78:0.);
     totalEmissiveRadiance+=vec3(.265,.256,.239)*exp(-strip*strip*3.);
   }
   if(wp.y<.08 && ns.y>.87) {
     vec3 ray=reflect(normalize(wp-cameraPosition),ns);
     vec2 q=wp.xz+ray.xz*3.52/max(.06,ray.y);
     float end=smoothstep(80.5,82.,q.x)*(1.-smoothstep(130.,131.22,q.x));
     float led=min(min(abs(q.y+94.08),abs(q.y+88.53)),min(abs(q.y+84.58),abs(q.y+79.94)));
     float spec=exp(-led*led*1.98)*(.71+.29*cos((q.x-81.)*2.244))*end;
     totalEmissiveRadiance+=vec3(.156,.154,.14)*spec*smoothstep(.065,.28,ray.y);
   }
   if((kind==10.||kind==0.) && wp.y<.92 && wp.z> -77.11&&pigment.r>pigment.g*1.29){
     base=vec3(.52,.304,.131)*(.59+.82*tone.r);
   }
   totalEmissiveRadiance+=base*(.29+access*.71)*(vec3(.713,.676,.619)*aisle+vec3(.33,.357,.389)*perimeter*(1.-.72*dusk)+vec3(.118,.094,.061)*glow);
   totalEmissiveRadiance+=vec3(1.,.866,.695)*fixture*(espresso?.442:.568);
   if(wp.z> -77.606&&wp.x>84.89&&wp.x<125.477&&
      (wp.x<100.444||wp.x>107.092)&&wp.y>.032&&wp.y<2.188){
     float spill=exp(-2.483*(wp.y-1.67)*(wp.y-1.67));
     float warm=spill*(.46+.535*access);
     if(wp.y>1.064&&wp.z> -76.502&&matteWall){
       base=vec3(.39,.297,.21)*(.77+.41*rep);
       totalEmissiveRadiance=base*.47;
     }
     totalEmissiveRadiance+=vec3(.394,.287,.195)*warm;
     if(wp.y<.911&&wp.y>.038&&pigment.r>pigment.b*1.12){
        base*=vec3(.864,.738,.65);
        totalEmissiveRadiance+=base*.187*exp(-19.*abs(wp.y-.889));
     }
   }
 }
 if(wp.x>126.85&&wp.x<160.22&&wp.z> -28.53&&wp.z< -6.26&&wp.y>-.42&&wp.y<9.928) {
   float edge=abs(wp.z+17.33);
   if(kind==34.) {
     // Preserve deep blue floor stripes under the moving reflected image.
     // The water has its own indirect light. Do not add plaster wall lights.
     totalEmissiveRadiance=base*vec3(.62,.675,.694);
     base*=.492;
   }else if(kind==35.) {
     base=vec3(.048,.13,.17);
     totalEmissiveRadiance=.12*base;
   }else if(wp.y>-.08){
     float cove=smoothstep(7.4,10.2,edge)*smoothstep(8.27,9.52,wp.y);
     // Only the piers and end bays carry sconces, never the glazing.
     float u=min(abs(mod(wp.x-134.61+4.2,8.4)-4.2),abs(wp.x-130.31));
     if(wp.z< -17.33) u=min(u,abs(wp.x-155.73));
     float poolLamp=exp(-u*u*1.42-(wp.y-4.91)*(wp.y-4.91)*1.8)*smoothstep(9.3,9.9,edge);
     vec3 tint=vec3(.59,.545,.422)*(.69+.31*abs(ns.y));
     totalEmissiveRadiance+=base*(tint*(.82+.18*access)+vec3(.12,.21,.25)*(1.-dusk)*smoothstep(.3,6.,edge));
     totalEmissiveRadiance+=vec3(.85,.548,.212)*(poolLamp*.27+cove*.55)*access;
   }
 }
 ${courtLight}
 ${fitnessLight}
 ${visitorLight}
 if(orig==127.&&wp.x>203.63&&wp.x<210.71&&wp.y>5.10&&wp.y<7.845&&wp.z>52.58&&wp.z<60.05){
   float trackLight=exp(-.364*(wp.x-209.71)*(wp.x-209.71)-.154*(wp.z-56.67)*(wp.z-56.67));
   totalEmissiveRadiance+=base*vec3(.535,.393,.213)*(.47+.63*trackLight)*access;
   if(kind==10.&&wp.x>210.30&&wp.z>57.62&&wp.z<58.84)base*=vec3(1.,.541,.319);
 }
 if(!underSeats&&wp.x>25.294&&wp.x<60.1&&wp.z> -119.69&&wp.z< -100.86&&wp.y<5.59&&wp.y> -4.25){
   float s=abs(wp.z+110.31);
   float projector=exp(-.118*abs(wp.x-25.61)-.21*max(0.,s-3.45));
   float stage=exp(-.041*pow(abs(wp.x-29.95),2.)-.064*s*s);
   totalEmissiveRadiance+=base*(vec3(.24,.119,.046)+vec3(.26,.29,.35)*projector+vec3(.96,.58,.243)*stage)*access;
 }
 ${auditoriumFinish}
`
