// Restrict the resilient orange finish to the training strip, room-side of
// the glass and inside the railing. Exposed ceiling treatment continues
// down the three bays but stops before the main school gallery.
export const fitnessLight=`
 if(wp.x>92.714 && wp.x<117.914 && wp.z< -72.56 && wp.z> -77.97 && wp.y>5.745 && wp.y<9.916) {
   float south=-72.715+.001945*(wp.x-101.13);
   float north=-77.886+.001945*(wp.x-101.13);
   float margin=min(wp.z-north,south-wp.z);
   float foot=wp.y-5.8;
   if(margin>0. && ns.y>.85 && abs(foot)<.051 && (deck||kind==14.)){
     float rim=1.-smoothstep(.005,.185,margin);
     vec2 cells=abs(fract(vec2((wp.x-92.714)/1.4,(wp.z-north)/1.296)+.5)-.5);
     float seam=1.-smoothstep(.001,.004+fwidth(wp.x)*.51,min(cells.x,cells.y));
     float edge=min(wp.x-92.714,117.914-wp.x);
     float grain=texture2D(grainTex,wp.xz*2.912).r;
     float pool=cos((wp.x-96.37)*2.244)*cos((wp.z+74.50)*2.285);
     vec3 rubber=vec3(.756,.183,.025)*(.761+.161*grain+.086*rep-.072*seam);
     base=mix(vec3(.29,.145,.084),rubber,smoothstep(.032,.055,edge));
     base*=(.84+.158*access)*(1.-.38*rim);
     totalEmissiveRadiance=base*(vec3(.441,.354,.254)*(.94+.16*pool)+vec3(.141,.155,.179)*(1.-dusk)*smoothstep(.09,.78,margin));
     vec2 uv=(wp.xz-vec2(92.714,-77.97))*18.+vec2(12.5,8.5);
     if(uv.x>=240.)uv+=vec2(-224.,128.);
     uv=(uv+vec2(1792.,1816.))/vec2(2048.,2080.);
     float shade=textureLod(artMap,vec2(uv.x,1.-uv.y),.0).r;
     base*=.252+.748*shade;
     totalEmissiveRadiance*=.124+.876*shade;
     rug=.639;metal=.0;nDelta*=.18;
   }else if(deck&&ns.y<-.75&&foot>4.01&&margin>.01){
     base=vec3(.714,.52,.342)*(.91+.138*rep);
     totalEmissiveRadiance=base*vec3(.472,.281,.191);
   }else if(matteWall&&wp.z>north-.014&&margin<.19&&abs(ns.y)<.3){
     float bounce=.1+.249*(1.-smoothstep(.1,2.21,foot));
     totalEmissiveRadiance+=base*vec3(.914,.338,.108)*bounce;
     if(foot<.113)base*=.562;
   }
 }
`

