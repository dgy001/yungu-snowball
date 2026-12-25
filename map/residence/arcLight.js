// Two rows per storey in the 16 px separator between winter art and the
// residence sheet. R,G = near and wide aperture coverage, B = distance
// to a wall light. The second row measures ceiling strips, wall depth,
// and whether there is actually a corridor here, not a service core.
// Read level zero at row centres: mipmapping would mix different floors.
export const passageLight = `
 if(wp.y>5.055 && wp.y<24.22 && radius>52.39 && radius<54.145 &&
    arc> -75.7 && arc<18.66 && rel>-.087 && rel<2.23 && !lampFace) {
   float line=1026.5+2.*floor((wp.y-4.86)/3.36);
   float along=arc*.9;
   float u=(along+68.5)/86.;
   vec3 lumen=textureLod(artMap,vec2(u,1.-line/2080.),0.).rgb;
   vec3 profile=textureLod(artMap,vec2(u,1.-(line+1.)/2080.),0.).rgb;
   float jamb=53.85+.26*profile.g;
   float acrossHall=jamb-radius;
   float flush=smoothstep(52.39,52.46,radius);
   float corridor=profile.b*flush;
   float glassSpread=mix(lumen.r,lumen.g,.32+.66*smoothstep(.05,1.37,acrossHall));
   float wallGap=lumen.b*2.8;
   float ledGap=max(0.,profile.r*3.2-.209);
   float bulb=exp(-4.91*wallGap*wallGap-2.4*acrossHall*acrossHall);
   float pool=exp(-1.46*ledGap*ledGap-.85*(radius-53.14)*(radius-53.14));
   vec3 skylight=vec3(.598,.801,1.)*(1.-dusk*.844);
   vec3 amber=vec3(1.,.738,.456)*(.75+.69*dusk);
   if(kind==14. && ns.y>.8 && abs(rel)<.062) {
     // Warm-grey wear layer. The joints follow the curve, not a square
     // world-space grid. Use the inner wall as a raised edge contact.
     float side=min(radius-52.416,acrossHall);
     float foot=.62+.38*smoothstep(.0,.26,side);
     float pad=along/1.21;
     float gap=abs(fract(pad+.5)-.5);
     float cut=1.-smoothstep(.0007,.002+fwidth(pad),gap);
     float fleck=.825+.13*rep+.072*depthGrain+.054*hash(vec2(floor(pad),line));
     vec3 finishTile=pigment*vec3(1.12,1.075,1.01)*fleck*(1.-.22*cut);
     base=mix(base,finishTile*foot,corridor);
     access=mix(access,.863,corridor);
     vec3 flood=skylight*(.16+.97*glassSpread)+amber*(.13+.49*pool+.28*bulb);
     totalEmissiveRadiance=mix(totalEmissiveRadiance,finishTile*foot*flood,corridor);
     // A narrow satin highlight only for an actual opening in this same
     // bay. Intersect a local reflected ray with the inner window radius.
     // No environment image or sampled geometry from another room.
     vec3 ray=reflect(normalize(wp-cameraPosition),vec3(0.,1.,0.));
     float dir=dot(ray.xz,across/radius);
     float path=max(0.,54.1-radius)/max(.05,dir);
     float h=ray.y*path;
     if(path<2.7 && dir>.12 && h>1.02 && h<2.29 &&
        cameraPosition.y>wp.y && cameraPosition.y<wp.y+2.21 &&
        length(cameraPosition.xz-vec2(207.8,7.63))>52.42) {
       vec2 target=across+ray.xz*path;
       float au=(54.*atan(target.x,target.y)+68.5)/86.;
       float light=textureLod(artMap,vec2(clamp(au,.001,.999),1.-line/2080.),0.).r;
       float streak=light*smoothstep(1.02,1.39,h)*(1.-smoothstep(1.94,2.29,h));
       totalEmissiveRadiance+=skylight*.067*streak*foot*corridor*(1.-smoothstep(1.85,2.7,path));
     }
     rug=mix(rug,.441,corridor);
   }else if(matteWall && wa.y<.3 && rel<2.191) {
     float inner=smoothstep(.11,1.,acrossHall);
     float wall=1.-smoothstep(-.026,.012,-acrossHall);
     float top=smoothstep(1.84,2.199,rel);
     float time=2.09-rel;
     float fan=exp(-wallGap*wallGap/(.021+.36*time*time))*
         exp(-1.65*abs(1.966-rel))*exp(-4.38*abs(acrossHall));
     float edge=1.-smoothstep(0.,.096,abs(rel));
     float nearSill=exp(-3.4*abs(rel-1.195));
     float daylight=mix(.077+.51*nearSill,.41+.38*top,inner)*glassSpread;
     vec3 glow=skylight*daylight+amber*(.156*pool+.14*bulb+.72*fan);
     float ambient=.84-.17*top-.24*edge+.096*pool;
     vec3 bounce=base*glow;
     float weight=corridor*wall;
     base*=mix(1.,ambient,weight);
     totalEmissiveRadiance=mix(totalEmissiveRadiance,
       totalEmissiveRadiance*ambient+bounce,weight);
   }else if(matteWall && rel>2.12 && ns.y<-.82) {
     vec3 returnLight=skylight*glassSpread*.72+amber*(.36*bulb+.28*pool);
     totalEmissiveRadiance+=corridor*base*returnLight;
   }else if(matteWall && ns.y>.87 && rel>1.14 && rel<1.26 && radius>53.87) {
     totalEmissiveRadiance+=base*skylight*glassSpread*.65*corridor;
   }
 }
`
