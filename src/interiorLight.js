// Local electric light survives under roofs where the sky cannot reach.
// Positions are in campus metres. The reflected pools deliberately track
// the pitch of each row of luminaires as the viewer moves along the floor.
export const interiorLight = /* glsl */`
  float rowDistance(float s,float spacing) { return abs(mod(s+spacing*.5,spacing)-spacing*.5); }
  // The water shader owns the detailed reflections and the wave
  // normal. Walls receive only the broad, faint return from the surface.
  vec3 poolLight(vec3 p,vec3 n,vec3 base) {
    vec3 local=p-vec3(143.60826,-.15,-17.40346);
    float water=(1.-smoothstep(.02,.09,abs(local.y)))*max(0.,n.y);
    vec2 edge=max(abs(local.xz)-vec2(12.5,8.),vec2(0.));
    float falloff=exp(-.84*max(0.,local.y)-.49*length(edge));
    float wave=.74+.16*sin(local.x*3.+local.y*6.+clock*2.)+
                    .10*sin(local.z*4.1+local.y*5.-clock*1.27);
    vec3 tint=base*vec3(.06,.34,.46);
    vec3 wash=vec3(.022,.144,.191)*(.1+base)*falloff*wave;
    return mix(wash,tint,water);
  }
  vec3 practicals(vec3 p, vec3 n, vec3 D, vec3 base, float lum, float enclosed) {
    float floorFacing = max(0.,n.y);
    float wallFacing = 1.-abs(n.y);
    vec3 amber = vec3(1.,.505,.194);
    vec3 arctic = vec3(.215,.49,.792);
    float warm = smoothstep(.032,.24,base.r-base.b);
    // Pale walls and fresh snow also approach white. Only lift a bulb
    // or tube, never a whole sunlit wall.
    float lamp = smoothstep(.86,.995,base.r)*warm;
    vec3 c = base*vec3(1.06,.88,.67)*lamp*(.64-.45*wsDusk)*(1.-.84*floorFacing);
    if (enclosed<.01) return c;
    float ceiling = smoothstep(.59,.99,-n.y);
    float strip = smoothstep(.65,.979,lum);
    c += strip*enclosed*(.05+1.08*ceiling)*vec3(1.,.784,.56)*(.81-.803*wsDusk);
    vec3 bounce = base * (.36+.64*floorFacing);
    vec3 accent = vec3(0.);
    vec2 q = p.xz;
    if (p.y<-.33 && (p.z< -129. || (p.z< -36. && p.x>60. && p.y< -1.3))) {
      // The two car parks have no daylight. Separate their decks from the
      // sports halls above and alternate cold tubes and amber wayfinding.
      bool north = p.z< -95.;
      float y = p.y+(north?4.30:5.80);
      vec2 origin = vec2(2.2,north ? -151.7 : -67.7);
      vec2 gap = vec2(8.4,5.6);
      vec2 cell = floor((q-origin)/gap+.5);
      vec2 g = q-origin-cell*gap;
      float shaft = bell(g.x*.442)*bell(g.y*.645);
      vec2 ref = q + D.xz*max(0.,(north?3.34:4.44)-y)/max(.07,-D.y);
      vec2 rc = floor((ref-origin)/gap+.5);
      vec2 s = ref-origin-rc*gap;
      float blur = .31+.15*wnoise(p.xz*23.);
      float reflection = bell(max(0.,abs(s.x)-.94)/blur)*bell(s.y/blur)*floorFacing;
      float hot = bell(rowDistance(q.x-(north?.48:75.89),8.4)*.72);
      vec3 glow = mod(cell.x+cell.y,3.)<.1?amber:arctic;
      accent = base*(arctic*.091+glow*1.36*shaft+amber*hot*(.23+wallFacing*1.08));
      accent += (mod(rc.x+rc.y,3.)<.1?amber:arctic)*reflection*.37 + glow*.127*shaft;
      accent += amber*hot*wallFacing*.159*bell((y-1.43)*1.65);
    } else if(p.x>125.95 && p.x<160.5 && p.z> -28.68 && p.z< -6.67+.1135*(p.x-131.)+.26 &&
              p.y<9.92 && p.y>-.65 && (p.x>126.6 || n.x>.42)) {
      accent = poolLight(p,n,base)*(1.+.64*wsDusk);
    } else if(p.y<10.8 && p.z> -6. && p.z<61. && p.x>75. && p.x<148.) {
      vec2 bay=mat2(.992114,-.125338,.125338,.992114)*q;
      vec2 offsets = bay.x<110.12 ? vec2(85.89,98.98) : vec2(121.47,135.81);
      float dz=rowDistance(bay.y+.18,10.742);
      float spotA = bell((bay.x-offsets.x-1.5)*.32)*bell(dz*.32);
      float spotB = bell((bay.x-offsets.y+1.5)*.32)*bell(dz*.32);
      accent=(.131+base)*(spotA*arctic+spotB*amber)*(.22+floorFacing*2.67);
    } else if(p.x>60. && p.x<75. && p.z> -119. && p.z< -101. && p.y<5.3 && p.y>-.1) {
      vec2 centre = vec2(66.8,-111.9)+vec2(-.34,.28)*(4.31-p.y);
      float pool = bell(length(q-centre)*.78);
      accent += (base+.06)*amber*4.75*pool;
    } else if(p.x>78. && p.x<126. && p.z> -73. && p.z< -11. && p.y<9.92) {
      bool basket = p.z< -37.69;
      vec2 first = basket? vec2(81.5325,-67.955):vec2(85.568,-28.72);
      vec2 pitch = basket? vec2(6.5415,8.5625):vec2(6.176,6.2935);
      vec2 off = mod(q-first+pitch*.5,pitch)-pitch*.5;
      float spot = exp(-dot(off,off)*.19);
      float hi = smoothstep(5.2,7.4,p.y);
      accent += (base+.052)*mix(arctic,amber,float(basket))*
                   (.024+1.71*spot)*(hi+.65*floorFacing+.36*wallFacing);
    } else if(p.x>80.5 && p.x<132. && p.z> -98.4 && p.z< -76.4 && p.y<3.68){
      float u = rowDistance(p.x-84.337,8.4);
      float v = rowDistance(p.z+83.62,8.4);
      float sconce = exp(-.37*(u*u+v*v));
      float wash = exp(-.53*pow(abs(p.y-1.94),2.));
      float under = bell(min(abs(p.z+84.58),abs(p.z+79.94))*.61);
      accent = mix(amber,vec3(.56,.103,.034),wsDusk)*((base+.102)*sconce*(.55+wash*1.83)+.15*under*bounce);
    } else if(p.x>25.2 && p.x<50. && abs(p.z+110.73)<10.9 && p.y<5.56){
      float centre = abs(p.z+110.73);
      float h = 4.06-p.y;
      float spot = bell(rowDistance(centre,max(.53,1.464-.113*h))*.98)*bell((p.x-30.529-.26*h)*.75);
      accent = base*(amber*spot*2.4+vec3(.42,.232,.119)*wallFacing*.49+arctic*.154);
    } else if(p.x>159. && p.x<196. && p.z>39. && p.z<67. && p.y<5.1) {
      // A pair of warm downlights on the far side of the multipurpose room.
      vec2 beam = (q-vec2(184.7,53.2))*vec2(.27,.49);
      float beam2 = exp(-dot(beam,beam)) + .53*bell(length(beam+vec2(1.84,1.72)));
      accent += amber*(.018+base)*beam2*(.7+1.34*floorFacing);
    } else if(p.y>4.95 && p.x>154. && p.z>13.){
      float h = mod(p.y-5.03,3.36);
      float s = bell(rowDistance(p.x-208.3,4.14)*1.08);
      accent += (base+.08)*amber*bell((p.z-56.38)*.71)*(.17+.92*s)*(.51+wallFacing);
      accent += base*arctic*.26*bell((h-1.32)*1.24)*wallFacing;
    } else {
      float wall = smoothstep(.16,.82,abs(n.x)+abs(n.z));
      float stripFloor = min(rowDistance(p.z+80.91,4.24),rowDistance(p.x-67.,4.2));
      float sheen = bell(stripFloor*1.93)*floorFacing;
      accent += (base+.041)*amber*(.125*sheen+.52*wall*warm);
    }
    // Warm nosings and cool reflected light along the three narrow stair
    // flights. Use distance along each run, not a horizontal world grid.
    vec2 run = vec2(-1.);
    if(abs(p.z+95.90)<1.43) run = vec2(65.8-p.x, p.z+95.90);
    else if(abs(p.x+4.5)<1.48) run = vec2(-159.25-p.z, p.x+4.5);
    // The east flight backs onto the pool. Its wall lights stop
    // at the stair side of the solid partition, including the landing.
    else if(p.z< -28.55 && abs(p.z+29.3)<1.47) run = vec2(p.x-128.5,p.z+29.3);
    if(run.x>-.49 && run.x<5.71 && p.y>-.15 && p.y<22.) {
      float fade=smoothstep(-.49,.15,run.x)*(1.-smoothstep(4.52,5.71,run.x));
      float line=bell((abs(run.y)-.828)*6.);
      float side=bell((abs(run.y)-.89)*2.13);
      float lamp=bell((run.x-4.47)*.81);
      accent += fade*((base+.091)*amber*(2.57*line*floorFacing+side*.52+1.46*lamp)
                      + arctic*(.086+base)*.42*(1.-lamp));
    }
    return c + accent*enclosed*(.54-.29*wsDusk);
  }
`
