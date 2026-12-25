// The square follows the teaching block, rotated 0.1114 degrees.
// Project one continuous joint pattern across the restored floor tiles,
// including the mesh split at the old export's -26 cm height cutoff.
export const arcadeLight=`
 if(wp.x> -8.63 && wp.x<84.68 && wp.z> -151.4 && wp.z< -120.6 &&
    wp.y>=-.345 && wp.y<=-.144 && ns.y>.925){
   vec2 plaza=wp.xz-vec2(34.052,-135.918);
   plaza+=vec2(plaza.y,-plaza.x)*.0019446;
   vec2 grid=plaza/vec2(.90,.45);
   grid.x+=.5*mod(floor(grid.y),2.);
   vec2 fine=abs(fract(grid+.5)-.5);
   vec2 joint=1.-smoothstep(vec2(.001),vec2(.005,.009)+fwidth(grid)*.83,fine);
   float tile=hash(floor(grid));
   float edge=abs(length(vec2(max(0.,7.48-abs(plaza.x)),abs(plaza.y)-7.65))-5.6);
   float band=1.-smoothstep(.128,.142+fwidth(edge),edge);
   vec3 stone=mix(vec3(.359,.355,.333),vec3(.205,.223,.231),band);
   stone*=.817+.108*tile+.083*rep+.096*depthGrain+.077*tone.r;
   base=stone*(1.-.29*max(joint.x,joint.y));
   rug=.72-.105*band+.072*rep;
   access=.8+.2*groundAO;
   nDelta=(chips.rg-.5)*.10;
   // Snow catches the outdoor low points. Keep the covered paving dry.
   frost=(1.-roof)*smoothstep(.46,.97,openSky)*(.08+.5*frostPatch);
   if(kind==57.){
     float along=plaza.x/.059;
     float slot=1.-smoothstep(.17,.25+fwidth(along),abs(fract(along)-.5));
     float centre=abs(abs(plaza.y)-7.65);
     base=mix(vec3(.121,.138,.145),vec3(.023,.029,.032),slot*(1.-smoothstep(.099,.128,centre)));
     rug=.47;metal=.39;frost=0.;
   }
   totalEmissiveRadiance=base*(.061+.107*roof)*vec3(1.,.97,.92);
 }
`
