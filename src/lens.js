import {sundial} from './festivalSun.js'
import {evening,day} from './festivalMaterials.js'
import {storm} from './festivalAir.js'
import { bloom } from './bloom.js'
import * as T from 'three'
import { weatherNoise, iceSky } from './iceSky.js'
import { paneGLSL, windowLight } from './windowLight.js'
import { interiorLight } from './interiorLight.js'
import { shafts, airGLSL } from './shafts.js'
import { dustMotes } from './dustMotes.js'
// Screen-space contact shading. Reconstruct local geometry from the depth buffer,
// and compare with a spiral of nearby taps. No second geometry pass.
export function lens(r, scene, campusLight) {
  const compact = matchMedia('(pointer: coarse)').matches
  const windows = windowLight(compact || r.capabilities.maxTextureSize < 4096)
  windows.bake(r,scene,campusLight.prepareWindow)
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    colorSpace: T.SRGBColorSpace,
    samples: compact ? 0 : Math.min(2, r.capabilities.maxSamples),
  })
  const u = {
    show: {value:new T.Vector4()},
    horizonPlate:{value:evening},
    wsDusk: {value: 0},
    ...windows.uniforms,
    weather: { value: weatherNoise() },
    garlands: { value: campusLight.garlands },
    clock: { value: 0 },
    camWorld: { value: new T.Matrix4() },
    campusShelter: { value: campusLight.shelterMap },
    campusSunDir: { value: campusLight.sunDir },
    sunShadowMap: { value: null },
    sunShadowMatrix: { value: new T.Matrix4() },
    hasSunShadow: { value: 0 },
    portrait: { value: 0 },
    frame: { value: target.texture },
    depthMap: { value: target.depthTexture },
    pixel: { value: new T.Vector2() },
    projection: { value: new T.Vector4() },
  }
  const vertexShader = `varying vec2 vUv;
    void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`
  const screen = new T.Mesh(new T.PlaneGeometry(2,2), null)
  const flat = new T.OrthographicCamera(-1,1,1,-1,0,1)
  const common = /* glsl */`
  varying vec2 vUv;uniform vec2 pixel;
  uniform vec4 projection;
  uniform sampler2D frame,depthMap,campusShelter;uniform float portrait;
  uniform highp sampler2DShadow sunShadowMap;
  uniform mat4 camWorld,sunShadowMatrix;
  uniform vec3 campusSunDir;
  uniform float hasSunShadow;
  uniform vec4 show;
  uniform float wsDusk;
  float hash12(vec2 q){vec3 v=fract(q.xyx*vec3(.1031,.11369,.13787));v+=dot(v,v.yzx+19.19);return fract((v.x+v.y)*v.z);}
  float swell(vec2 p){
   vec2 f=fract(p),i=floor(p); f=f*f*(3.-2.*f);
   return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+1.),f.x),f.y);
  }
  ${iceSky}
  ${sundial}
  ${paneGLSL}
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
    float edge = smoothstep(.006, .19, min(min(sc.x, 1. - sc.x), min(sc.y, 1. - sc.y))) * step(.0, sc.z) * step(sc.z, 1.);
    if (edge <= .001) return farSun;
    float bias = .00020 + .00032 * (1. - clamp(dot(N, normalize(campusSunDir)), 0., 1.));
    // A fixed filter in shadow texels stays locked to the surface.
    vec2 d = vec2(.92,.48)/vec2(textureSize(sunShadowMap,0));
    float s = texture(sunShadowMap,vec3(sc.xy,sc.z-bias));
    for(int i=0;i<4;i++){
      s+=texture(sunShadowMap,vec3(sc.xy+d,sc.z-bias));
      d=vec2(-d.y,d.x);
    }
    return mix(farSun, s * .2, edge);
  }
  float sampleSunVol(vec3 q, vec2 sunSlope) {
    if (hasSunShadow > .5) {
      vec4 sc = sunShadowMatrix * vec4(q, 1.);
      sc.xyz /= sc.w;
      if (all(greaterThan(sc.xy, vec2(.01))) && all(lessThan(sc.xy, vec2(.99))) && sc.z > 0. && sc.z < 1.) {
        float edge = min(min(sc.x,1.-sc.x),min(sc.y,1.-sc.y));
        float nearSun = texture(sunShadowMap, vec3(sc.xy, sc.z - .0004));
        if (edge>.19) return nearSun;
        return mix(campusSunAt(q,sunSlope),nearSun,smoothstep(.01,.19,edge));
      }
    }
    return campusSunAt(q, sunSlope);
  }
  vec3 positionAt(vec2 uv){
    float z=texture2D(depthMap,uv).x;
    float d=projection.w/(2.*z-1.+projection.z);
    return vec3((uv*2.-1.)*projection.xy,-1.)*d;
  }
  `
  const drawAir = shafts(screen,flat,vertexShader,u,common,compact)
  const pass = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: u, vertexShader,
    fragmentShader: /* glsl */`
  ${common}
  ${airGLSL}
  uniform highp sampler3D garlands;
  ${interiorLight}
  ${storm}
  // Use one exposure across the campus. A gentle shoulder preserves
  // the texture of lit snow, window trim and white paper.
  vec3 finishWinter(vec3 light) {
    float edge = dot(vUv-.5,vUv-.5);
    vec3 x = max(light,vec3(0.))*(1.144-edge*(.79+.19*portrait));
    float y = dot(x,vec3(.239,.671,.09));
    x = mix(vec3(y),x,1.145);
    // A curved toe preserves blue-black silhouettes. Move the shoulder
    // down slightly on warm highlights to keep their hue.
    x *= (.634+.417*smoothstep(.003,.227,y))*(1.+.112*wsDusk);
    x += vec3(.0012,.0034,.007)*exp(-19.*y);
    x = max(x,vec3(.0));
    vec3 high = max(x-.385,vec3(0.));
    x = min(x,vec3(.385))+high/(1.+1.42*high);
    return clamp(x+vec3(.002,.0028,.0045),0.,.995);
  }
  vec3 campusAtmosphere(vec3 src, vec3 p, vec3 n) {
    vec3 eye = camWorld[3].xyz;
    vec3 world = (camWorld * vec4(p, 1.)).xyz;
    float dist = length(p);
    vec3 D = normalize(world - eye);
    vec3 L = campusSunDir;
    float mu = clamp(dot(D,L),0.,1.);
    vec2 sunSlope = L.xz/L.y;
    vec3 sunColor = mix(vec3(1.,.686,.37),vec3(1.,.361,.148),wsDusk);
    float daylight = 1.-wsDusk*.68;
    float lum = dot(src,vec3(.26,.63,.11));
    vec3 airLight = scatter(dist);
    if (texture2D(depthMap,vUv).r>=.9999999) return winterSky(D,L,src,mu)+airLight;

    vec3 N = normalize(mat3(camWorld)*n);
    // Restore the common normal of broad, level floors. This also
    // damps quantisation of distant depth at low grazing angles.
    if (abs(N.y)>.986) N=normalize(mix(N,vec3(0.,sign(N.y),0.),smoothstep(.986,.9996,abs(N.y))));
    vec2 stUV = vec2((world.x + 50.) / 300., 1. - (world.z + 250.) / 340.);
    vec4 site = texture2D(campusShelter,clamp(stUV,.001,.999));
    float roofH = (site.r*255.-1.)*.125;
    float isIndoor = smoothstep(.39,1.44,roofH-world.y);
    float underground = 1.-smoothstep(-2.34,-1.32,world.y);
    isIndoor = max(isIndoor,underground);
    float openSky = mix(site.a,0.,underground);
    float grain = mix(swell((world.xz+world.y)*35.),.5,smoothstep(3.,10.,dist));
    float horizonLight = pow(mu,8.);
    float west = max(0.,dot(normalize(D.xz+vec2(.00001)),normalize(L.xz)));
    float band = pow(west,6.)*bell((D.y-.076)*5.2);
    vec3 gardenUV = (world+vec3(50.,4.,250.))/vec3(300.,36.,340.);
    float bulbs = texture(garlands,clamp(gardenUV,.0,1.)).r*(1.-isIndoor)*smoothstep(-.12,.0,world.y);
    float vis = (1.-underground)*seeCampusSun(world,N,sunSlope);
    float gap = sunBreak(world.xz-world.y*sunSlope);
    float sunVis = vis*mix(.016+.984*gap,.014,isIndoor);
    float pane,skylight;
    vec3 paneLight;
    vec3 glass, indirect;
    windowLightAt(world,N,D,pane,skylight,paneLight,glass,indirect);
    float windowFacing = max(0.,dot(N,paneLight));
    float face = max(0.,dot(N,L));
    float up = clamp(.44+.56*N.y,0.,1.);
    vec3 inward = mix(vec3(.114,.175,.293),vec3(.14,.181,.301),wsDusk);
    vec3 skyFill = mix(vec3(.163,.307,.483),vec3(.105,.182,.359),wsDusk);
    inward += skyFill*(.47+.53*windowFacing)*skylight;
    vec3 bounce = mix(vec3(.113,.062,.035),vec3(.126,.061,.038),wsDusk);
    inward += bounce*(.47+.53*max(0.,-N.y))*(.58+.64*skylight);
    vec3 outward = mix(vec3(.116,.173,.297),vec3(.115,.162,.289),wsDusk);
    outward += up*openSky*mix(vec3(.128,.175,.267),vec3(.092,.117,.197),wsDusk);
    outward += vec3(.135,.093,.053)*max(0.,-N.y);
    // Soft blue skylight and warm light bouncing up from the deck
    // distinguish reveals, piers and the underside of each overhead beam.
    float poolHall=smoothstep(125.91,126.86,world.x)*(1.-smoothstep(159.,160.14,world.x))*
                   smoothstep(-28.84,-28.07,world.z)*(1.-smoothstep(-6.86,-6.21,world.z-.1135*(world.x-131.)))*
                   (1.-smoothstep(9.33,9.96,world.y))*smoothstep(-1.,-.18,world.y);
    float rake=.52+.48*dot(N,normalize(vec3(.48,.55,-1.)));
    inward *= vec3(.89,.969,1.047)*(.535+.804*rake);
    inward *= mix(vec3(1.),vec3(.50,.752,.897),poolHall);
    vec3 ambient = mix(outward,inward,isIndoor);
    ambient = mix(ambient,vec3(.171,.227,.349),underground);

    vec3 base = max(src,vec3(.00001));
    // Give the shadow side of a column a soft return from the water.
    ambient += poolHall*vec3(.002,.043,.071)*max(0.,-N.y+.25);
    vec3 albedo = mix(base,pow(base,vec3(.64)),.57);
    vec3 light = base*ambient;
    light += indirect*albedo*(1.-.67*wsDusk);
    // Skylight on the sunward edges of door jambs and side faces.
    float wrap=max(.0,dot(N,normalize(vec3(.51,.16,-1.))));
    light += albedo*isIndoor*skylight*vec3(.209,.243,.364)*wrap*wrap;
    float sideFace=abs(N.x)*.67+max(0.,N.z)*.33;
    light += (1.-isIndoor)*albedo*(.21+.79*openSky)*vec3(.087,.131,.204)*sideFace;
    light += practicals(world,N,D,base,lum,isIndoor);
    // Diffuse paper, painted walls and whiteboards return more light
    // to the eye than the darker furniture under the same illumination.
    light += (1.-.8*poolHall)*isIndoor*smoothstep(.392,.79,lum)*base*vec3(.078,.065,.054);
    vec3 Rw = reflect(D,N);
    float gloss = max(0.,dot(Rw,L));
    float ice = smoothstep(.25,.76,base.b)*smoothstep(.64,.88,N.y);
    float glint = pow(gloss,32.) * mix(.022,.138,ice) * (.23+grain*grain);
    float strength = mix(1.61,2.41,isIndoor);
    float edge = pow(1.-clamp(dot(-D,N),0.,1.),4.);
    float grass = smoothstep(.021,.147,src.g-src.b)*smoothstep(.73,.92,N.y)*(1.-isIndoor);
    vec3 leaf = mix(vec3(1.),vec3(.423,.798,1.15),grass);
    vec3 key = (albedo*(.047+strength*face)+glint)*sunVis*daylight*sunColor;
    light += key*leaf;
    // Warm side transmission on the foliage silhouettes. It falls off
    // toward the trunks and is occluded by buildings just like the key.
    float foliage=(1.-isIndoor)*smoothstep(.9,3.,world.y)*(1.-smoothstep(11.,15.,world.y))*
                   smoothstep(.016,.087,src.g-src.b)*(1.-smoothstep(.26,.47,lum));
    float fibre=pow(mu,3.)*smoothstep(.24,.92,abs(N.y)+edge);
    light+=vec3(.44,.204,.046)*foliage*fibre*(.09+.91*vis)*daylight;
    // Light scattered back from the snow onto the lower storeys.
    float drift=exp(-.28*max(0.,world.y))*(.45+.55*max(.0,-N.y));
    light+=vec3(.342,.193,.109)*albedo*drift*(1.-isIndoor)*openSky*daylight;
    // Warm return on the reveals and lintels immediately next to glass.
    vec3 bay=world-vec3(143.02,7.12,-28.23);
    float reveal=exp(-1.36*abs(bay.z))*exp(-1.5*max(0.,abs(bay.y)-.74))*
          smoothstep(-5.24,-3.18,bay.x)*(1.-smoothstep(7.49,9.25,bay.x));
    light+=reveal*vec3(.483,.261,.091)*(.105+base)*(1.-.72*wsDusk);
    light += poolHall*base*vec3(.037,.15,.174)*max(.0,dot(N,normalize(vec3(.19,-.56,.91))))*
                      exp(-.19*max(0.,world.y));
    if(wsDusk>.5) {
      // A narrow remnant of the sunset on horizontal surfaces.
      vec2 facing = normalize(Rw.xz+vec2(.00001));
      float grazing = pow(max(0.,dot(facing,normalize(L.xz))),19.);
      light += (1.-isIndoor)*sunVis*grazing*vec3(.095,.016,.009)*(.1+edge)*max(N.y,0.);
    }
    light += grass*vec3(.003,.019,.024);
    light += vec3(.009,.017,.032)*ice*(1.-isIndoor)*openSky;
    light += vec3(.113,.179,.234)*(.04+.246*edge)*(1.-sunVis)*openSky*albedo;
    light += albedo*skylight*vec3(.19,.111,.052)*smoothstep(.0,.31,windowFacing)*(1.-.44*wsDusk);
    if(pane>.0) {
      vec3 tint = mix(vec3(1.,.534,.173),vec3(1.,.343,.167),wsDusk);
      float spec = pow(max(0.,dot(Rw,paneLight)),38.);
      float intensity = 3.22;
      light += tint*pane*(albedo*(.203+intensity*windowFacing)+.38*spec
                  +smoothstep(.83,.99,N.y)*(.058+.303*edge))*(1.-.748*wsDusk);
    }
    // Satin floors keep a broad, rough lobe. Their window reflection
    // is intersected with the actual aperture, even when it is offscreen.
    float polishFloor = smoothstep(.88,.98,N.y)*isIndoor*(1.-underground);
    float sheen=pow(1.-clamp(-D.y,0.,1.),3.);
    light += polishFloor*sheen*vec3(.031,.036,.048)*(.42+.58*skylight);
    if(skylight>.001) {
      float polish = .4+.6*smoothstep(.063,.46,lum);
      float grainLine = swell(world.xz*vec2(2.9,13.));
      light += glass*polish*(.074+.55*edge)*(.84+.24*grainLine)*mix(vec3(1.),vec3(.83,.37,.28),wsDusk);
    }
    // Warm bounce on the ceiling reveal directly over the string lights.
    vec3 relative = world-vec3(130.6,8.31,-91.72);
    float garland = exp(-1.97*length(vec3(max(abs(relative.x)-3.6,0.),relative.yz)));
    light += base*vec3(.941,.47,.149)*garland;
    float height = max(.0,world.y);
    // The luminous points remain distinct from a soft pool of reflected
    // tungsten light under each tree. The snow itself does not emit light.
    float tungsten = bulbs*(.132+bulbs*1.31);
    vec3 festive = vec3(1.,.444,.114)*tungsten*(.331+albedo*1.16);
    light += festive*(.042+wsDusk*.31);
    // Shaded snow receives diffuse skylight, even if the direct shadow
    // buffer is completely black. Raking light still has a sharp terminator.
    float frost = (1.-isIndoor)*smoothstep(.7,.97,N.y)*smoothstep(.085,.264,src.b);
    light += frost*mix(vec3(.013,.024,.054),vec3(.021,.024,.062),wsDusk)*(.74+.26*openSky);
    if (wsDusk>.5 && isIndoor<.99) {
      float lamplit = smoothstep(.56,.968,src.r)*smoothstep(.093,.429,src.r-src.b);
      light += (1.-isIndoor)*vec3(.965,.388,.213)*lamplit*base*.251*(1.-.82*max(0.,N.y));
    }
    // On a cold evening only the upper storeys and the thin specular
    // ridges of the snow can still see the sun. Weight the light by
    // the exposed surface and the angle of reflection.
    float ridge = (1.-isIndoor)*openSky;
    float high = smoothstep(2.6,15.,world.y);
    float rim = pow(max(0.,dot(normalize(Rw.xz+vec2(.0001)),normalize(L.xz))),11.);
    vec3 sunset = mix(vec3(1.,.524,.205),vec3(1.,.134,.045),wsDusk);
    light += sunset*(.15+.102*wsDusk)*ridge*high*albedo*(.204+.77*face);
    light += sunset*ridge*frost*rim*(.064+.068*wsDusk)*(.23+.77*edge)*(.37+.63*grain);
    // Dusk has no visible solar disc. Keep the paving and the snow
    // from reflecting one back at grazing angles.
    float paving = wsDusk*(1.-isIndoor)*smoothstep(.76,.97,N.y);
    float peak = max(max(light.r,light.g),light.b);
    light /= 1.+paving*max(0.,peak-.36)*1.46;
    float aerial = 1.-exp(-max(0.,dist-6.)*(.0041+.0018*horizonLight));
    float haze = aerial*(1.-isIndoor*.78)*(.68+.32*exp(-height*.06));
    if(show.y>.01){
      float d=length(world.xz-vec2(5.5,0.));
      float local=1.-smoothstep(13.,26.,d);
      haze*=1.-.79*local*show.y;
    }
    vec3 mist = horizon(mix(horizonLight,band,.614))*mix(.58,.63,wsDusk);
    mist += vec3(.318,.104,.058)*band*wsDusk;
    // The closest dark forms keep their local colours. Cold air separates
    // them from distant walls and a warmer low band of snow haze.
    float layer = exp(-.33*max(0.,world.y))*smoothstep(11.,83.,dist);
    mist=mix(mist,vec3(.28,.548,.897),(.58-.49*west)*(1.-wsDusk));
    mist+=vec3(.304,.139,.057)*layer*west;
    light = mix(light,mist,haze);
    light += (1.-isIndoor)*vec3(.091,.164,.271)*layer*(1.-.76*wsDusk);
    // Preserve the jacket and visor against the bright field on the title screen.
    light += portrait*(1.-smoothstep(2.3,5.2,dist))*base*(.165+.102*wsDusk);
    // Small-scale occlusion still modulates the glow against the dark.
    return light+airLight;
  }
  void main(){
    vec3 p=positionAt(vUv);
    // One-sided differences keep the normal of a tile when a thin
    // chair leg or rail crosses the neighbouring pixel.
    vec2 h=vec2(pixel.x,0.), v=vec2(0.,pixel.y);
    vec3 l=p-positionAt(vUv-h), r=positionAt(vUv+h)-p;
    vec3 b=p-positionAt(vUv-v), t=positionAt(vUv+v)-p;
    vec3 dx=abs(l.z)<abs(r.z)?l:r;
    vec3 dy=abs(b.z)<abs(t.z)?b:t;
    vec3 n=normalize(cross(dx,dy));
    float sum=0.;
    if(p.z> -92.){
      vec2 d=vec2(.914,.406);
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
    color*=1.-vec3(1.,.91,.79)*min(.62,sum*.356);
    vec3 blur=vec3(0.);
    for(int j=0;j<4;j++){
      vec2 d=vec2(j<2?-1.:1.,j==1||j==2?-1.:1.);
      blur+=texture2D(frame,vUv+d*pixel*1.6).rgb;
    }
    color+=.052*(color-blur*.25);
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
    if(show.x>0. && show.x<12.8){
      float focus=mix(3.9,1.6,smoothstep(4.8,6.18,show.x))+18.*smoothstep(6.2,8.94,show.x);
      float radius=clamp(abs(1.-focus/max(.03,-p.z)),.0,1.);
      float blurScale=mix(.013,.0012,smoothstep(6.17,7.71,show.x));
      if(radius>.12){
        vec3 soft=vec3(0.);float weights=.0;
        vec2 axis=vec2(.93,.37);
        for(int j=0;j<18;j++){
          vec2 shift=axis*radius*blurScale*sqrt((float(j)+.5)/18.)*vec2(pixel.x/pixel.y,1.);
          vec3 sampleColor=texture2D(frame,vUv+shift).rgb;
          float w=1.+dot(sampleColor,sampleColor)*.62;
          soft+=sampleColor*w;weights+=w;
          axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
        }
        color=mix(color,soft/weights,.74*smoothstep(.13,.7,radius));
      }
    }
    if(show.w<0. && -p.z<71.){
      // Look through the loaded boughs. The field is in focus from the cut.
      float r=1.-smoothstep(10.,71.,-p.z);
      vec3 soft=vec3(0.);
      vec2 axis=vec2(.34,.94);
      for(int i=0;i<24;i++){
        vec2 shift=axis*sqrt((float(i)+.5)/24.)*.023*vec2(pixel.x/pixel.y,1.)*r;
        soft+=texture2D(frame,vUv+shift).rgb;
        axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
      }
      color=mix(color,soft/24.,.96*smoothstep(.03,.57,r));
    }
    if(show.x>.1){
      vec3 f=negativePrint(max(vec3(0.),color),p,n);
      float glow=smoothstep(.61,1.,max(f.r,max(f.g,f.b)));
      gl_FragColor=sRGBTransferOETF(vec4(f,glow*.27));
      return;
    }
    vec3 radiance=campusAtmosphere(max(color,vec3(0.)),p,n);
    if(show.x+show.y>0.)radiance=festivalGrade(radiance,p,color);
    float lum=dot(radiance,vec3(.262,.629,.109));
    float hot=max(0.,lum-.27);
    gl_FragColor=vec4(finishWinter(radiance),smoothstep(.26,.69,lum)*hot/(hot+.64));
    gl_FragColor=sRGBTransferOETF(gl_FragColor);
  }`,
  })
  // Run the Three.js subpixel filter after shading so it also resolves
  // procedural shadows and silhouettes reconstructed from depth.
  const graded=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const finish=bloom(screen,flat,vertexShader,graded,u.pixel,compact)
  const bulbs=campusLight.bulbs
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
        gl_PointSize=clamp(diameter*projectionMatrix[1][1]*5./(gl_Position.w*pixel.y),4.,170.);
      }`,
    fragmentShader:`
      uniform sampler2D depthMap;
      uniform float wsDusk;
      varying vec3 screenLight;
      void main(){
        if(texture2D(depthMap,screenLight.xy).r<screenLight.z-.000032)discard;
        vec2 st=gl_PointCoord-.5;
        float r=length(st)*2.;
        float halo=pow(max(0.,1.-r),3.45)*.218+.5*exp(-8.*r);
        vec3 c=vec3(1.,.498,.115)*halo+vec3(1.,.873,.631)*(1.-smoothstep(.066,.105,r));
        gl_FragColor=vec4(c,(.71+.29*wsDusk));
      }`
  })
  glimmers.add(new T.Points(geo,shine))
  const motes = dustMotes(u,compact)
  const dims = new T.Vector2()
  return (cam, home, time, dusk, festival) => {
    if(festival)u.show.value.copy(festival.tone)
    u.horizonPlate.value=dusk?evening:day
    u.clock.value = time
    u.wsDusk.value = +!!dusk
    r.getDrawingBufferSize(dims)
    if (target.width !== dims.x || target.height !== dims.y) target.setSize(dims.x, dims.y)
    u.portrait.value = home ? 1 : 0
    u.camWorld.value.copy(cam.matrixWorld)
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
    drawAir(r,dims)
    screen.material = pass
    graded.setSize(dims.x,dims.y)
    r.setRenderTarget(graded)
    r.render(screen,flat)
    finish(r,dims)
    r.autoClear=false
    r.render(motes,cam)
    if(!festival?.tone.x)r.render(glimmers,cam)
    festival?.glow(r,cam,u)
    r.autoClear=true
  }
}
