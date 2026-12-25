// Shared finish of Floor_Geometry.143 and Ground_Geometry. Both use
// 27 · 错缝条石 · 米灰混拼. Continue the staggered coursing across their join.
// The eave follows the residence arc. Its light should not jump between
// 25 cm roof-mask texels along the curve.
export const forecourtLight=`
   if(kind==14. && wp.y>.068 && wp.y<.082 && ns.y>.96 &&
      wp.x>154.9 && wp.x<225.4 && wp.z>17.45 && wp.z<66.9){
     float cov=smoothstep(38.85,41.38,radius)*(1.-smoothstep(46.15,47.62,radius));
     float radial=(radius-39.58)/.30;
     vec2 block=vec2(arc*.98+.5*mod(floor(radial),2.),radial);
     vec2 offset=abs(fract(block+.5)-.5);
     vec2 joint=1.-smoothstep(vec2(.001),vec2(.004,.009)+fwidth(block)*.77,offset);
     float stone=hash(floor(block));
     float course=hash(vec2(1.,floor(radial)));
     float wear=rep*.081+depthGrain*.067+.066*tone.r;
     base=vec3(.421,.402,.346)*(.77+.12*stone+.05*course+wear);
     base*=1.-.24*max(joint.x,joint.y);
     access=(.77+.21*groundAO)*mix(1.,touch,.80);
     rug=.62+.09*stone;
     nDelta=(chips.rg-.5)*.068;
     frost=(1.-cov)*(.036+.32*frostPatch);
     totalEmissiveRadiance=base*vec3(1.,.95,.86)*(.053+.27*cov)*access;
   }
`
