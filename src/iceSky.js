import * as T from 'three'

// One small, repeatable, mipmapped noise field. All coordinates are light-
// or world-relative, so the cloud shadows don't move with the camera.
export function weatherNoise() {
  let state = 45821
  const values = new Uint8Array(256 * 256)
  for (let i = 0; i < values.length; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    values[i] = state >>> 24
  }
  const field = new T.DataTexture(values, 256, 256, T.RedFormat)
  field.wrapS = field.wrapT = T.RepeatWrapping
  field.minFilter = T.LinearMipmapLinearFilter
  field.magFilter = T.LinearFilter
  field.generateMipmaps = field.needsUpdate = true
  return field
}

export const iceSky = /* glsl */`
  uniform float clock;
  uniform sampler2D weather;
  float wnoise(vec2 v) { return textureLod(weather, (v + .5) / 256., 0.).r; }
  float softNoise(vec2 v) {
    vec2 f=fract(v);
    return wnoise(floor(v)+f*f*(3.-2.*f));
  }
  // Cloud cover is fixed in sun space. The ground and the air above
  // it always sample the same broad patches of winter sunshine.
  float sunBreak(vec2 uv) {
    vec2 axis = normalize(campusSunDir.xz);
    vec2 q = vec2(dot(uv, vec2(-axis.y,axis.x)), dot(uv, axis));
    vec2 cloud = q*vec2(.067,.018);
    float outer = softNoise(cloud+vec2(1.2,11.5));
    float w = .73*outer+.27*softNoise(cloud*2.23+vec2(15.8,4.7));
    return .241+.759*smoothstep(.318,.61,w);
  }
  float bell(float x) { return exp(-x*x); }
  vec3 horizon(float facing) {
    vec3 day = mix(vec3(.371,.651,.988),vec3(1.244,.807,.534),facing);
    vec3 late = mix(vec3(.39,.162,.198),vec3(.926,.294,.107),facing);
    return mix(day,late,wsDusk);
  }
  // Two distant decks of wind-sheared cloud. The boundaries share the
  // same noise field as their interiors so the illuminated undersides
  // are attached to the clouds even when looking straight up.
  vec2 cloudBank(vec2 p) {
    vec2 u = p + vec2(.58,.42)*(softNoise(p*.71)-.5);
    float n = .491*softNoise(u)+.275*softNoise(2.36*u+7.)+
              .145*wnoise(5.24*u-19.)+.065*wnoise(12.6*u)+.024*wnoise(23.9*u);
    float coverage = smoothstep(.383,.552,n);
    return vec2(coverage,smoothstep(.366,.493,n)*(1.-smoothstep(.493,.566,n)));
  }
  vec3 winterSky(vec3 d, vec3 sun, vec3 photo, float mu) {
    float y = max(0.,d.y);
    vec2 azimuth = normalize(d.xz+vec2(.00001));
    vec2 axis = normalize(sun.xz);
    float facing = max(0.,dot(azimuth,axis));
    float front = pow(facing,4.);
    float heart = pow(facing,37.);
    float luma = dot(photo,vec3(.239,.67,.091));
    vec3 cloud = mix(vec3(luma),photo,.65);
    vec2 plane = mat2(.84,-.543,.543,.84)*d.xz/(y+.12);
    vec2 bank = cloudBank(plane*vec2(.81,2.16)+vec2(21.2,3.));
    float feather = smoothstep(.015,.14,y)*(1.-smoothstep(.55,.97,y));
    if(wsDusk<.5) {
      vec3 blue = mix(vec3(.014,.131,.337),vec3(.034,.344,.724),exp(-2.88*y));
      vec3 sky = mix(horizon(front),blue,1.-exp(-6.31*y));
      // A directional density gradient gives winter cumulus a shadowed
      // belly and a narrow sunlit lining. Add a separate veil of high ice.
      vec2 site=plane*vec2(1.975,2.73)+vec2(21.4,3.28);
      vec2 roll=vec2(.125,.088)*softNoise(6.43*site)+vec2(-.048,.056)*softNoise(16.52*site);
      site+=roll;
      vec2 deck=cloudBank(site);
      vec2 delta=mat2(.84,-.543,.543,.84)*axis;
      vec2 top=cloudBank(site+delta*.138);
      vec2 base=cloudBank(site-delta*.119);
      float vapour=smoothstep(.17,.961,deck.x);
      float silver=max(0.,deck.x-top.x);
      float billow=.61*softNoise(site*3.8+15.)+.27*softNoise(site*9.5)+.12*wnoise(site*25.);
      float grey=clamp(.48*top.x+.38*base.x+.34*billow-.067,.0,1.);
      vec3 puff=mix(vec3(1.34,1.23,1.15),vec3(.219,.331,.58),grey);
      puff+=vec3(.865,.59,.345)*silver*(.47+.53*front);
      puff+=vec3(1.,.54,.196)*front*(.28+.49*deck.y);
      float edge=smoothstep(.07,.25,y)*(1.-smoothstep(.71,.98,y));
      sky=mix(sky,puff,vapour*edge*.856);
      sky+=cloud*vec3(.081,.109,.152);
      float veil=pow(mu,21.)*(1.-.55*vapour*edge);
      sky+=vec3(1.,.695,.343)*(veil*.642+pow(mu,122.)*.419);
      sky+=vec3(1.,.796,.442)*2.12*(1.-smoothstep(.011,.018,length(d-sun)));
      return sky;
    }
    // Only the horizon and the undersides of the clouds still receive
    // sunlight. Cold, high clouds overlap the very last line of colour.
    float height = y+.011*azimuth.x-.012*azimuth.y;
    vec3 zenith = vec3(.027,.069,.216);
    vec3 mid = vec3(.098,.181,.372)+vec3(.061,.012,.064)*front;
    vec3 twilight = mix(vec3(.285,.119,.17),vec3(.68,.197,.137),front);
    vec3 sky = mix(horizon(front),twilight,smoothstep(.026,.145,height));
    sky = mix(sky,mid,smoothstep(.078,.302,height));
    sky = mix(sky,zenith,smoothstep(.235,.69,height));
    float heat = (.36+.34*front+.30*heart);
    sky += vec3(1.53,.454,.094)*bell((height-.088)*17.)*heat;
    sky += vec3(.253,.019,.008)*bell((height-.162)*11.)*heat;
    sky += cloud*vec3(.046,.072,.172);
    float low = 1.-smoothstep(.067,.32,height);
    vec3 shade = mix(vec3(.156,.057,.11),vec3(.038,.066,.168),smoothstep(.086,.35,height));
    vec3 copper = vec3(.97,.342,.165)*low*(.45+.55*front);
    sky = mix(sky,shade+copper*.106,.81*bank.x*feather);
    sky += bank.y*feather*(copper*.598+vec3(.088,.013,.042));
    vec2 strata = cloudBank(plane*vec2(1.43,6.27)+vec2(6.2,12.9));
    float strand = bell((y-.163)*6.1)*smoothstep(.028,.087,y);
    sky = mix(sky,shade+copper*.167,strata.x*strand*.72);
    sky += vec3(1.08,.116,.023)*strata.y*strand*(.22+.57*front)*low;
    return sky;
  }
`
