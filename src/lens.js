import * as T from 'three'
import {lightGLSL} from '../map/teaching/winterLight.js'
// Screen-space contact shading. Reconstruct local geometry from the depth buffer,
// and compare with a spiral of nearby taps. No second geometry pass.
export function lens(r, winter, bulbs, campusLight) {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    colorSpace: T.SRGBColorSpace,
    samples: Math.min(2, r.capabilities.maxSamples),
  })
  // A quarter-size prefilter retains the warm haloes of the small string lights.
  const glow = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const u = {
    ...winter.uniforms,
    camWorld: { value: new T.Matrix4() },
    projMat: { value: new T.Matrix4() },
    campusShelter: { value: campusLight.shelterMap },
    campusSunDir: { value: campusLight.sunDir },
    sunShadowMap: { value: null },
    sunShadowMatrix: { value: new T.Matrix4() },
    hasSunShadow: { value: 0 },
    glow: { value: glow.texture },
    portrait: { value: 0 },
    frame: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    projection: { value: new T.Vector4() },
  }
  const pass = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: u,
    vertexShader: `varying vec2 vUv;
  void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `
  varying vec2 vUv;uniform vec2 pixel;
  uniform vec4 projection;
  uniform sampler2D frame,depthMap,glow,campusShelter;uniform float portrait;
  uniform highp sampler2DShadow sunShadowMap;
  uniform mat4 camWorld,projMat,sunShadowMatrix;
  uniform vec3 campusSunDir;
  uniform float hasSunShadow;
  ${lightGLSL}
  float campusSunAt(vec3 q, vec2 sunSlope) {
    vec2 hit = q.xz - q.y * sunSlope;
    vec2 uv = vec2((hit.x + 50.) / 300., 1. - (hit.y + 250.) / 340.);
    if (any(lessThan(uv, vec2(.003))) || any(greaterThan(uv, vec2(.997)))) return 1.;
    vec2 h = texture2D(campusShelter, uv).gb;
    float depth = mix(h.x, h.y, wsDusk) * 31.875;
    return smoothstep(-.22, .22, q.y + .18 - depth);
  }
  float seeCampusSun(vec3 q, vec3 N, vec2 sunSlope) {
    float farSun = campusSunAt(q, sunSlope);
    if (hasSunShadow < .5) return farSun;
    vec4 sc = sunShadowMatrix * vec4(q + N * .025, 1.);
    sc.xyz /= sc.w;
    float edge = smoothstep(.0, .12, min(min(sc.x, 1. - sc.x), min(sc.y, 1. - sc.y))) * step(.0, sc.z) * step(sc.z, 1.);
    if (edge <= .001) return farSun;
    float bias = .00020 + .00032 * (1. - clamp(dot(N, normalize(campusSunDir)), 0., 1.));
    float phi = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.283185;
    vec2 d = vec2(cos(phi), sin(phi)) * (1.35 / 2048.);
    float s = 0.;
    for (int i = 0; i < 5; i++) {
      float rad = sqrt((float(i) + .5) / 5.);
      s += texture(sunShadowMap, vec3(sc.xy + d * rad, sc.z - bias));
      d = mat2(-.73737, .67549, -.67549, -.73737) * d;
    }
    return mix(farSun, s * .2, edge);
  }
  float sampleSunVol(vec3 q, vec2 sunSlope) {
    if (hasSunShadow > .5) {
      vec4 sc = sunShadowMatrix * vec4(q, 1.);
      sc.xyz /= sc.w;
      if (all(greaterThan(sc.xy, vec2(.01))) && all(lessThan(sc.xy, vec2(.99))) && sc.z > 0. && sc.z < 1.) {
        return texture(sunShadowMap, vec3(sc.xy, sc.z - .0004));
      }
    }
    return campusSunAt(q, sunSlope);
  }
  vec3 positionAt(vec2 uv){
    float z=texture2D(depthMap,uv).x;
    float d=projection.w/(2.*z-1.+projection.z);
    return vec3((uv*2.-1.)*projection.xy,-1.)*d;
  }
  vec3 campusAtmosphere(vec3 src, vec3 p, vec3 n) {
    vec3 eye = camWorld[3].xyz;
    vec3 world = (camWorld * vec4(p, 1.)).xyz;
    float dist = length(p);
    vec3 D = normalize(world - eye);
    vec3 L = normalize(campusSunDir);
    float mu = clamp(dot(D, L), 0., 1.);
    float rnd = hash12(gl_FragCoord.xy);
    vec2 sunSlope = mix(vec2(1., -.52) / .86, vec2(1., .39) / .46, wsDusk);
    // Exact winterLight.js golden afternoon sun color & daylight attenuation
    vec3 sunColor = vec3(1., .595, .231);
    float daylight = 1. - wsDusk * .92;
    float lum = dot(src, vec3(.26, .63, .11));
    float grain = swell((world.xz + world.y) * 45.);
    float woodGrain = swell(world.xz * vec2(2.8, 156.)) * .48 + swell(world.xz * vec2(.135, 41.)) * .52;
    float isIndoor = 0.;
    float indoorEye = 0.;
    float openSky = 1.;
    float sunVis = 1.;
    float underground = 1. - smoothstep(-1.4, -0.4, world.y);
    if (eye.y > -0.5) {
      vec2 eUV = vec2((eye.x + 50.) / 300., 1. - (eye.z + 250.) / 340.);
      if (all(greaterThan(eUV, vec2(.002))) && all(lessThan(eUV, vec2(.998)))) {
        vec4 eSite = texture2D(campusShelter, eUV);
        indoorEye = smoothstep(.46, 1.32, (eSite.r * 255. - 1.) * .125 - eye.y);
      }
    }
    vec3 color = src;
    vec3 N = vec3(0., 1., 0.);
    if (dist >= 245.) {
      // Exact winterLight.js exterior sky grading (lines 212-219)
      vec3 ice = src * vec3(.87, .93, 1.06);
      ice += sunColor * (.075 * pow(mu, 11.) + .695 * pow(mu, 117.) + 2.65 * pow(mu, 930.)) * daylight;
      vec3 blue = src * vec3(.22, .30, .62) + vec3(.019, .03, .07);
      blue += vec3(.18, .068, .026) * pow(mu, 10.);
      color = mix(ice, blue, wsDusk);
    } else {
      float nLen = length(n);
      N = nLen > .001 ? normalize(mat3(camWorld) * n) : vec3(0., 1., 0.);
      vec2 tUV = vec2((world.x + 50.) / 300., 1. - (world.z + 250.) / 340.);
      bool inBounds = all(greaterThan(tUV, vec2(.002))) && all(lessThan(tUV, vec2(.998)));
      if (inBounds) {
        vec4 site = texture2D(campusShelter, tUV);
        float roofH = (site.r * 255. - 1.) * .125;
        isIndoor = smoothstep(.46, 1.32, roofH - world.y) * (1. - underground);
        openSky = site.a;
        sunVis = underground > .9 ? 0. : seeCampusSun(world, N, sunSlope);
      } else {
        sunVis = seeCampusSun(world, N, sunSlope);
      }
      // Self-luminous fixture & warm window protection (exact winterLight.js mood)
      float halo = smoothstep(.84, .99, lum) * mix(.45, 1., max(isIndoor, wsDusk));
      float warmEmissive = smoothstep(.55, .90, src.r) * smoothstep(.05, .28, src.r - src.b);
      // TRUE winterLight.js moody deep indoor & outdoor ambient
      vec3 ambInDay = vec3(.215, .262, .370)
        + (.35 + .65 * max(0., N.y * .5 + .5)) * openSky * vec3(.214, .268, .329)
        + vec3(.14, .075, .035) * (.41 + .59 * max(0., -N.y))
        + vec3(.025, .022, .018) * (.2 + grain);
      float underLamp = .5 + .5 * exp(-pow(abs(mod(world.z + 1.39, 2.78) - 1.39), 2.) * .83);
      vec3 ambInDusk = vec3(.165, .182, .295)
        + openSky * vec3(.04, .13, .285)
        + vec3(.213, .127, .036) * underLamp * (.35 + .65 * max(N.y, 0.));
      vec3 ambIn = mix(ambInDay, ambInDusk, wsDusk) * mix(.91, 1.07, woodGrain);

      vec3 ambOutDay = vec3(.26, .33, .47)
        + (.35 + .65 * max(0., N.y)) * openSky * vec3(.14, .19, .26)
        + vec3(.06, .038, .02) * (.3 + .7 * max(0., -N.y));
      vec3 ambOutDusk = vec3(.21, .28, .55) + vec3(.03, .04, .08) * openSky;
      vec3 ambOut = mix(ambOutDay, ambOutDusk, wsDusk);

      vec3 ambient = mix(mix(ambOut, ambIn, isIndoor), vec3(.28, .32, .38), underground);
      vec3 litSrc = src * mix(1., .68, isIndoor * sunVis * daylight * smoothstep(.55, .92, lum));
      vec3 shade = litSrc * ambient;
      shade += src * vec3(1.05, .90, .69) * halo * mix(.42, 1.32, wsDusk);
      shade += src * vec3(1.15, .82, .45) * warmEmissive * (.20 + .95 * wsDusk);

      // TRUE winterLight.js blazing golden afternoon sunlight (lines 177-182)
      float face = max(0., dot(N, L));
      float glint = pow(max(0., dot(reflect(D, N), L)), 25.);
      vec3 albedo = mix(litSrc, pow(max(litSrc, vec3(.00001)), vec3(.63)), .53);
      vec3 keySunCol = mix(sunColor, vec3(1., .55, .14), isIndoor * .65);
      float sunStrength = mix(2.35, 3.16, isIndoor);
      vec3 radiance = albedo * keySunCol * (.22 + face * sunStrength);
      radiance += keySunCol * glint * .38;
      shade += radiance * sunVis * daylight;
      // Low-sunset golden rim on sunlit exterior facades in Dusk mode
      shade += albedo * vec3(1., .46, .16) * (.14 + face * 1.15) * sunVis * wsDusk * (1. - isIndoor * .5);
      shade += vec3(.003, .005, .009) * (1. - lum);

      // Silky 5-tap softly blurred warm architectural floor reflection (INDOOR FLOORS ONLY)
      if (isIndoor > .35 && N.y > .88 && dist < 28. && underground < .8) {
        float floorFade = smoothstep(.88, .97, N.y) * (1. - smoothstep(18., 28., dist));
        vec2 st = world.xz;
        float damp = smoothstep(.43, .80, swell(st * 1.5) * .5 + swell(st * .83 + 9.) * .36);
        float shine = pow(1. - max(0., -D.y), 3.);
        vec3 R = reflect(normalize(p), n);
        float t = .16 + rnd * .14;
        float hitAlpha = 0.;
        vec2 hitUV = vUv;
        if (R.y > .0) {
          float prevT = 0.;
          for (int i = 0; i < 10; i++) {
            vec3 q = p + R * t;
            vec4 clip = projMat * vec4(q, 1.);
            if (clip.w <= .05) break;
            vec2 uv = clip.xy / clip.w * .5 + .5;
            if (any(lessThan(uv, vec2(.005))) || any(greaterThan(uv, vec2(.995)))) break;
            float hitZ = -positionAt(uv).z;
            float diff = -q.z - hitZ;
            if (diff > 0. && diff < .45 + .06 * t) {
              float lo = prevT, hi = t;
              for (int b = 0; b < 2; b++) {
                float mid = (lo + hi) * .5;
                vec4 mc = projMat * vec4(p + R * mid, 1.);
                vec2 muv = mc.xy / mc.w * .5 + .5;
                if (-(p + R * mid).z > -positionAt(muv).z) hi = mid; else lo = mid;
              }
              vec4 fc = projMat * vec4(p + R * hi, 1.);
              hitUV = fc.xy / fc.w * .5 + .5;
              float edgeX = smoothstep(.0, .08, min(hitUV.x, 1. - hitUV.x));
              float edgeY = smoothstep(.0, .08, min(hitUV.y, 1. - hitUV.y));
              hitAlpha = edgeX * edgeY * (1. - smoothstep(10., 22., hi));
              break;
            }
            prevT = t;
            t += .22 + float(i) * .26;
          }
        }
        float blurRad = .0032 + .0055 * (1. - damp);
        vec3 ssrCol = vec3(0.);
        if (hitAlpha > .001) {
          vec2 bd = vec2(.37, .88);
          for (int j = 0; j < 5; j++) {
            vec2 suv = clamp(hitUV + bd * blurRad * (.45 + float(j) * .28), vec2(.003), vec2(.997));
            ssrCol += texture2D(frame, suv).rgb;
            bd = mat2(-.73737, .67549, -.67549, -.73737) * bd;
          }
          ssrCol *= .2;
        }
        vec3 warmFallback = mix(vec3(.24, .27, .34), vec3(.12, .15, .26), wsDusk) + sunVis * sunColor * .25 * daylight;
        vec3 gleam = mix(warmFallback, ssrCol * mix(.55, .45, wsDusk), hitAlpha) * (vec3(1.19, .934, .68) + daylight * sunColor * .29);
        float r = clamp((.045 + .22 * shine + .12 * damp) * floorFade * isIndoor, 0., .38);
        float grid = min(abs(fract((st.x - .06) / .8) - .5), abs(fract((st.y - .04) / .8) - .5));
        float joint = (1. - smoothstep(.001, .004, grid)) * isIndoor * .17 * floorFade;
        vec3 tile = mix(shade, gleam, r) * (.89 + .13 * grain + .05 * swell(st * vec2(.57, 29.)));
        tile *= 1. - joint;
        tile += sunVis * keySunCol * (.14 + shine * .56) * daylight * isIndoor * floorFade;
        shade = mix(shade, tile, floorFade * isIndoor);
      }
      // Subtle distant aerial mist fade matching winterLight.js perspective
      vec3 mistTone = mix(vec3(.56, .68, .82), vec3(.12, .16, .30), wsDusk) * .35;
      color = mix(shade, mistTone, smoothstep(120., 245., dist) * (1. - isIndoor));
    }
    // 12-step volumetric golden sunbeams (exact winterLight.js lines 222-233)
    float rayLen = min(dist, 30.);
    float isInterior = max(isIndoor, indoorEye);
    float worldNy = length(n) > .001 ? normalize(mat3(camWorld) * n).y : 0.;
    float ceilingBlock = (1. - smoothstep(-.65, -.15, worldNy)) * step(dist, 45.) * isInterior;
    if (daylight > .05 && rayLen > .6 && (eye.y > -.5 || world.y > -.5)) {
      float acc = 0.;
      for (int i = 0; i < 12; i++) {
        vec3 q = eye + D * ((float(i) + rnd) * rayLen * (1. / 12.));
        if (q.y > -.3) acc += sampleSunVol(q, sunSlope);
      }
      float shaftLen = min(rayLen, mix(14., 10., isInterior));
      float shaftMask = mix(.55, 1.0, isInterior) * (1. - underground * .9);
      color += sunColor * daylight * (acc * (1. / 12.)) * shaftLen * (.010 + .038 * pow(mu, 7.)) * shaftMask;
      float wallBlock = max(isInterior * (1. - sunVis) * (1. - smoothstep(16., 38., dist)), ceilingBlock);
      color += daylight * sunColor * pow(mu, 24.) * .085 * mix(.22, 1., smoothstep(30., 160., dist)) * (1. - wallBlock);
    }
    // Exact winterLight.js filmic tone curve & highlight chroma (lines 234-237)
    color = color / (1. + max(color - vec3(.37), vec3(0.)) * .69);
    color = mix(vec3(dot(color, vec3(.27, .66, .07))), color, 1.128);
    color = max(vec3(0.), color - vec3(.005, .004, .001));
    return color;
  }
  void main(){
    vec3 p=positionAt(vUv);
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    float sum=0.;
    if(p.z> -92.){
      float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
      vec2 d=vec2(cos(angle),sin(angle));
      float rad=clamp(.66/(-p.z*projection.y*2.*pixel.y),3.,57.);
      for(int i=0;i<8;i++){
        float f=(float(i)+1.)/8.;
        vec3 v=positionAt(vUv+d*pixel*(1.5+rad*f*f))-p;
        float len=length(v);
        float c=max(0.,dot(n,v)/(len+.007)-.085);
        sum+=c*(1.-smoothstep(.065,.85,len));
        d=mat2(-.737,.675,-.675,-.737)*d;
      }
    }
    vec3 color=texture2D(frame,vUv).rgb;
    color*=1.-vec3(1.,.91,.79)*min(.48,sum*.231);
    vec3 blur=vec3(0.);
    for(int j=0;j<4;j++){
      vec2 d=vec2(j<2?-1.:1.,j==1||j==2?-1.:1.);
      blur+=texture2D(frame,vUv+d*pixel*1.6).rgb;
    }
    color+=.112*(color-blur*.25);
    if(portrait>.5 && p.z< -3.5){
      float radius=smoothstep(3.5,13.,-p.z);
      vec3 far=vec3(0.);
      vec2 dir=vec2(1.,0.);
      for(int j=0;j<14;j++){
        vec2 offset=radius*sqrt(float(j+1)/14.)*dir*pixel*2.08;
        far+=texture2D(frame,vUv+offset).rgb;
        dir=mat2(-.737,.675,-.675,-.737)*dir;
      }
      color=mix(color,far/14.,.76*radius);
    }
    // Keep original winterLight.js intact inside the 40 surveyed classrooms;
    // run the refined campusAtmosphere everywhere else with seamless blending.
    if(wsStrength<.999)color=mix(campusAtmosphere(color,p,n),color,wsStrength);
    if(wsStrength>.001)color=afternoon(color,p,n,vUv);
    vec3 bloom=texture2D(glow,vUv).rgb;
    vec2 v=vec2(1.,0.);
    for(int i=0;i<6;i++){
      bloom+=texture2D(glow,vUv+pixel*v*float(i+3)*2.1).rgb;
      v=mat2(-.737,.675,-.675,-.737)*v;
    }
    color+=vec3(1.,.85,.73)*bloom*mix(.056,.078,wsDusk)*(1.-smoothstep(.54,.97,color.b));
    color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,1.032);
    float vig=dot(vUv-.5,vUv-.5);
    color*=1.035-vig*(.505+portrait*.13);
    color=max(vec3(.0),color*(.86+.18*smoothstep(.012,.23,color))+.003);
    color=pow(color,vec3(1.018,1.015,1.004));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
  }`,
  })
  const lights = new T.ShaderMaterial({
    uniforms: u,
    depthTest: false,
    depthWrite: false,
    vertexShader: pass.vertexShader,
    fragmentShader: `
      varying vec2 vUv;uniform vec2 pixel;uniform sampler2D frame;
      void main(){
        vec3 light=vec3(0.);
        for(int i=0;i<4;i++){
          vec2 d=vec2(i<2?-1.:1.,i==1||i==2?-1.:1.);
          vec3 c=texture2D(frame,vUv+d*pixel).rgb;
          light+=c*smoothstep(.60,.99,c.r)*(.38+.62*max(c.r-c.b,0.));
        }
        gl_FragColor=vec4(light*.25,1.);
      }`,
  })
  const glimmers=new T.Scene(),geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(bulbs.flatMap(k=>k.slice(0,3)),3))
  geo.setAttribute('diameter',new T.Float32BufferAttribute(bulbs.map(k=>k[3]),1))
  const shine=new T.ShaderMaterial({
    uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute float diameter;
      uniform vec2 pixel;
      varying vec3 screenLight;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        screenLight=.5+.5*gl_Position.xyz/gl_Position.w;
        gl_PointSize=clamp(diameter*projectionMatrix[1][1]*5./(gl_Position.w*pixel.y),18.,224.);
      }`,
    fragmentShader:`
      uniform sampler2D depthMap;
      uniform float wsStrength,wsDusk;
      varying vec3 screenLight;
      void main(){
        if(texture2D(depthMap,screenLight.xy).r<screenLight.z-.000032)discard;
        vec2 st=gl_PointCoord-.5;
        float r=length(st)*2.;
        float halo=pow(max(0.,1.-r),3.45)*.25+.5*exp(-8.*r);
        vec3 c=vec3(1.,.498,.115)*halo+vec3(1.,.873,.631)*(1.-smoothstep(.066,.105,r));
        gl_FragColor=vec4(c,wsStrength*(.65+.49*wsDusk));
      }`
  })
  glimmers.add(new T.Points(geo,shine))
  const screen = new T.Mesh(new T.PlaneGeometry(2, 2), pass)
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const dims = new T.Vector2()
  return (scene, cam, home) => {
    if (!winter.uniforms.wsStrength.value && matchMedia('(pointer: coarse)').matches) {
      r.render(scene, cam)
      return
    }
    r.getDrawingBufferSize(dims)
    if (target.width !== dims.x || target.height !== dims.y) target.setSize(dims.x, dims.y)
    glow.setSize(Math.ceil(dims.x / 4), Math.ceil(dims.y / 4))
    u.portrait.value = home ? 1 : 0
    u.camWorld.value.copy(cam.matrixWorld)
    u.projMat.value.copy(cam.projectionMatrix)
    const m = cam.projectionMatrix.elements
    u.projection.value.set(1 / m[0], 1 / m[5], m[10], m[14])
    u.pixel.value.set(1 / dims.x, 1 / dims.y)
    if (!campusLight.sunLight.shadow.map?.depthTexture) r.shadowMap.needsUpdate = true
    r.setRenderTarget(target)
    r.render(scene, cam)
    const sm = campusLight.sunLight.shadow.map
    if (sm?.depthTexture) {
      u.sunShadowMap.value = sm.depthTexture
      u.sunShadowMatrix.value.copy(campusLight.sunLight.shadow.matrix)
      u.hasSunShadow.value = 1
    } else {
      u.hasSunShadow.value = 0
    }
    screen.material = lights
    r.setRenderTarget(glow)
    r.render(screen, flat)
    screen.material = pass
    r.setRenderTarget(null)
    r.render(screen, flat)
    if(winter.uniforms.wsStrength.value&&winter.festive()){
      r.autoClear=false
      r.render(glimmers,cam)
      r.autoClear=true
    }
  }
}
