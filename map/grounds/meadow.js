// Camera-independent cover baked from Campus_Lawn, outer lawn caps and
// the verge. Sample only the upper skin of the *existing* winter ground.
// Do not add a horizontal plane over cut-outs, sunken courts or water.
export const meadow = `
   vec2 bounds=max(vec2(-50.,-250.)-p,p-vec2(250.,90.));
   if(max(bounds.x,bounds.y)<0.){
     vec3 bed=texture2D(meadowMap,terrainUV).rgb;
     float clipEast=1.-smoothstep(233.,236.,p.x);
     float zone=smoothstep(.04,.92,bed.r)*clipEast*(1.-smoothstep(-5.,0.,max(bounds.x,bounds.y)));
     // The flecks in the close photograph must not form regular rows at
     // the scale of the whole quad. Rotate the two physical weave sizes.
     vec2 clump=mat2(.819,.574,-.574,.819)*p;
     vec3 blades=fetchTile(sportsMap,vec2(2.),2.,clump/3.1);
     vec3 broad=fetchTile(sportsMap,vec2(2.),2.,vec2(-p.y,p.x)/5.82);
     float bare=texture2D(grainTex,.11*clump+wind.xy*.14).r;
     vec3 sward=mix(broad,blades,smoothstep(.39,.82,bare));
     float straw=smoothstep(.005,.15,sward.r-sward.g+.046);
     vec3 hue=mix(vec3(.69,.81,.55),vec3(1.07,.827,.58),straw);
     vec3 grass=pow(sward,vec3(2.2))*hue*(.47+.51*bare);
     float roots=bed.b;
     float cover=bed.g;
     float windrow=texture2D(grainTex,clump*.031).r-.72;
     float ridge=coverNoise+.26*windrow+.12*(sward.g-.51)+.083*(chips.y-.5);
     float edgeLight=(1.-smoothstep(.035,.42,bed.r))*.091;
     // The crown breaks snowfall; the nearest ring of thawed, dark
     // turf is anchored at the surveyed trunk rather than the crown.
     float amount=smoothstep(.581,.667,ridge+edgeLight-.129*cover-.117*roots);
     grass*=1.-.38*roots-.18*cover;
     groundColor=mix(groundColor,grass,zone);
     groundAO*=1.-zone*(.24*roots+.084*cover);
     frost=mix(frost,.015+.985*amount,zone);
     nDelta=mix(nDelta,(chips.rg-.5)*.61+vec2(sward.r-sward.g,sward.g-sward.b)*.19,
                (1.-amount)*zone);
     rug=mix(rug,.893,(1.-amount)*zone);
   }
`
