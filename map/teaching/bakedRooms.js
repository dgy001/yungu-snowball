// Last cell of daylight.webp. Coordinates are in metres. All probes are
// baked against the actual layout with classroom furniture in place.
// [storey, west, north, east, south, pixel x, pixel y, transpose]
export const [density,roomTiles]=[14, [[0, 0.82, -174.01, 51.012, -165.421, 400, 653, 1],
  [0, 0.92, -228.658, 42.86, -219.9, 2, 263, 0],
  [0, 30.058, -211.708, 42.478, -202.959, 526, 1132, 1],
  [1, 0.38, -168.091, 51, -159.201, 270, 653, 1],
  [1, 0.39, -222.721, 51.02, -213.785, 2, 391, 0],
  [1, 84.255, -92.173, 126.43, -83.42, 2, 135, 0],
  [2, 0.387, -162.763, 51.036, -153.797, 907, 2, 1],
  [2, 17.389, -216.519, 59.507, -207.546, 663, 716, 1],
  [2, 75.744, -37.554, 109.535, -28.126, 526, 653, 1],
  [2, 84.26, -86.901, 134.893, -77.939, 139, 653, 1],
  [3, 0.321, -162.577, 55.22, -153.493, 2, 2, 0],
  [3, 16.93, -112.771, 34.103, -97.957, 794, 1023, 0],
  [3, 50.641, -216.371, 72.092, -205.573, 794, 717, 1],
  [3, 58.957, -186.122, 69.361, -173.751, 900, 1236, 0],
  [3, 67.224, -72.526, 72.882, -46.175, 526, 1311, 1],
  [3, 75.742, -37.554, 122.15, -28.127, 2, 716, 1],
  [3, 84.26, -86.901, 134.893, -77.939, 776, 2, 1],
  [4, 75.81, -23.017, 92.77, -11.673, 598, 135, 1],
  [4, 84.26, -86.901, 134.893, -77.939, 2, 522, 0]]]

const dec=n=>n.toFixed(3)
const row=([,l,t,r,b,x,y,flip])=>
  `if(p.x>=${dec(l)} && p.x<=${dec(r)} && p.y>=${dec(t)} && p.y<=${dec(b)})
     return vec2(${x+2112}.5,${1416+y}.5)+${density}.0*(p-vec2(${dec(l)},${dec(t)})).${flip?'yx':'xy'};`

// Generate a branch per strip, shared by the building and instanced props.
// LOD 0 is prefiltered and has a 2 px border. Coarser atlas levels contain
// neighbouring rooms. Never use derivatives across a tile boundary.
export const interiorUV=`
vec2 roomPixel(vec2 p,float fl) {
 ${[0,1,2,3,4].map(k=>'if(fl=='+k+'.){\n'+roomTiles.filter(a=>a[0]===k).map(row).join('\n')+'\n}').join('else ')}
 return vec2(-1.);
}
vec4 roomFlux(sampler2D atlas,vec2 px) {
 vec2 uv=px/vec2(3168.,2832.);
 vec4 rays=textureLod(atlas,vec2(uv.x,1.-uv.y),0.);
 rays.a=max(0.,2.*rays.a-1.004);
 return rays;
}
`

// R,G describe the floor. B,A describe an independent plane at 77 cm.
// Limit the latter to horizontal table tops, never wall displays or glass.
export const receivedLight=`
 if (ns.y>.8 && ((abs(delta)<.085 && (deck || kind==14.)) ||
           (delta>.69 && delta<.785 && !matteWall && !lampFace))) {
    vec2 px=roomPixel(wp.xz,story);
    if (px.x>0.) {
       vec4 probes=roomFlux(daylightMap,px);
       vec2 exposure=delta<.1 ? probes.rg : probes.ba;
       float shaft=exposure.g*(1.-dusk);
       vec3 weight=mix(vec3(.388,.414,.456),vec3(.906,.918,.936),exposure.r);
       base*=weight;
       totalEmissiveRadiance*=weight;
       totalEmissiveRadiance+=base*vec3(1.02,.876,.638)*shaft;
    }
 }
`
export const objectLight=`
 float deskSun=1.;
 float heightAtBase=studioP.y-(fy<.5 ? 0. : 1.5+4.3*fy);
 if (heightAtBase>=-.02 && heightAtBase<1.15 &&
     finish!=3. && finish!=4. && (finish<40. || finish==46.)) {
   vec2 px=roomPixel(studioP.xz,fy);
   if (px.x>0.) {
     vec4 probes=roomFlux(deskFlux,px);
     float raised=smoothstep(.32,.698,heightAtBase);
     float fade=1.-smoothstep(.812,1.15,heightAtBase);
     float occ=mix(probes.r,probes.b,raised);
     vec3 weight=mix(vec3(.491,.521,.566),vec3(.882,.892,.913),occ);
     deskSun=mix(1.,.132+.868*probes.a,fade);
     weight=mix(vec3(1.),weight,fade);
     float shaft=probes.a*(1.-dusk)*raised*fade*(.16+.84*w.y);
     diffuseColor.rgb*=weight;
     totalEmissiveRadiance*=weight;
     totalEmissiveRadiance+=diffuseColor.rgb*vec3(.688,.573,.392)*shaft;
   }
 }
`
