import {eclipse} from './festivalSun.js'
import * as T from 'three'

// Half-resolution single scattering. The alpha channel stores the ray
// endpoint, so the upsampling kernel can reject shafts across silhouettes.
export function shafts(quad, camera, vertexShader, state, common, compact) {
  const target = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const smooth = new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  state.air = { value: smooth.texture }
  const steps = compact ? 22 : 42
  const integrate = new T.ShaderMaterial({
    depthTest: false, depthWrite: false, uniforms: state, vertexShader,
    fragmentShader: common + /* glsl */`
      ${eclipse}
      void main() {
        if(show.x>0.){
          sunFan();
          return;
        }
        vec3 p = positionAt(vUv);
        float dist = length(p);
        vec3 eye = camWorld[3].xyz;
        vec3 D = normalize(mat3(camWorld)*p);
        vec2 slope = campusSunDir.xz/campusSunDir.y;
        float mu = max(0.,dot(D,campusSunDir));
        // A stratified 4x4 lattice covers the gaps between taps
        // without changing its phase on each animation frame.
        vec2 ij=mod(floor(gl_FragCoord.xy),4.);
        float jitter=(.5+mod(ij.x*5.+ij.y*12.,16.))/16.;
        float fir = .0;
        float local = 0., direct = 0., forward = 0., veil = 0.;
        vec2 axis=normalize(campusSunDir.xz);
        float len = min(dist,39.);
        if (len>.10) {
          for (int i=0;i<${steps};i++){
            float t = (float(i)+jitter)/${steps}.;
            // More samples near the player, without a jump at the far split.
            float r = len*t*(.68+.32*t);
            float ds = len*(.68+.64*t)/${steps}.;
            vec3 q = eye + D*r;
            if (q.y>-.25) {
              float lit = sampleSunVol(q,slope);
              vec2 foot = q.xz-q.y*slope;
              float ray = wnoise(foot*vec2(.064,.16));
              float wisp = sunBreak(foot);
              float mass = ds*lit*exp(-.051*r);
              if(show.y>.99){
                float under=underTree(q);
                if(under>.001){
                  float light=sunlitNeedles(q);
                  float face=smoothstep(9.,16.,length(q.xz-vec2(5.5,.0)));
                  fir+=mass*under*light*light*face;
                  mass*=mix(1.,.16+.52*light,under);
                }
              }
              direct += mass*(.009+wisp*wisp*(.78+.31*ray));
              // Long breaks in the cloud deck. Project world points
              // along the sun, so gaps stay put when passing a tree.
              vec2 crosswind=vec2(dot(foot,vec2(axis.y,-axis.x)),dot(foot,axis));
              float bands=softNoise(crosswind*vec2(.269,.031)+vec2(17.5,4.1));
              float gap=smoothstep(.47,.77,bands+.17*(ray-.5));
              float streak=wnoise(crosswind*vec2(1.29,.062));
              veil+=mass*gap*(.32+.99*streak)*exp(-.089*max(0.,q.y));
            }
            vec2 beam=dustLight(q,D);
            if(beam.x>0.) {
              float drift = wnoise(q.xy*vec2(.88,1.62)+q.z*vec2(-.53,.67)+clock*.006);
              float energy=beam.x*ds*smoothstep(.31,1.76,r)*exp(-.036*r)*(.77+.45*drift);
              local += energy;
              forward += energy*beam.y;
            }
          }
        }
        // Keep the extinction small. Let a beam end at the first visible
        // surface so the unlit side of an object stays in shade.
        vec3 sun = mix(vec3(1.,.568,.199),vec3(1.,.179,.063),wsDusk);
        // Sunlight has a narrow forward lobe and a softer veil where the ray
        // crosses open air. A beam blocked by an eave leaves a cold gap.
        float air=1.-exp(-direct*.038);
        vec3 fog = sun*air*(.032+.207*pow(mu,9.)+.19*pow(mu,32.))*(1.-.64*wsDusk);
        fog+=mix(vec3(1.,.64,.29),vec3(1.,.384,.116),wsDusk)*(1.-exp(-fir*.133))*
              (.179+.38*pow(mu,5.))*(1.-.51*wsDusk);
        fog+=sun*(1.-exp(-.082*veil))*(.025+.398*pow(mu,4.))*(1.-.52*wsDusk);
        // Saturate long paths smoothly, including a view down the shaft.
        float cloud=1.-exp(-local*.198);
        fog += mix(vec3(.524,.357,.17),vec3(.325,.148,.076),wsDusk)*cloud;
        // Only light already transmitted through open, unoccluded
        // panes has a forward-scattering peak.
        float phase = min(1.,forward/max(.0001,local));
        fog += (1.-wsDusk)*vec3(1.,.627,.267)*cloud*
               (.129*pow(phase,10.)+.46*pow(phase,86.)+1.67*pow(phase,370.));
        gl_FragColor = vec4(sqrt(max(fog,vec3(0.))*.5),dist/(dist+8.));
      }
    `,
  })
  // A small, depth-aware resolve removes the marching pattern on thin
  // strips of light. Do not spread a bright sample over a nearby chair.
  const resolve = new T.ShaderMaterial({
    depthTest:false,depthWrite:false,vertexShader,
    uniforms:{raw:{value:target.texture}},
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      uniform sampler2D raw;
      void main() {
        vec2 texel = 1./vec2(textureSize(raw,0));
        vec4 centre = texture2D(raw,vUv);
        vec3 sum = vec3(0.);
        float total = 0.;
        for (int i=0; i<9; i++) {
          vec2 d = vec2(i%3,i/3)-1.;
          vec4 tap = texture2D(raw,vUv+d*texel);
          float weight = (1.-.247*dot(d,d))/(1.+2913.*(tap.a-centre.a)*(tap.a-centre.a));
          sum += weight*tap.rgb*tap.rgb;
          total += weight;
        }
        gl_FragColor=vec4(sqrt(sum/total),centre.a);
      }
    `,
  })
  return (r, dims) => {
    const scale = compact ? 3 : 2
    target.setSize(Math.ceil(dims.x/scale), Math.ceil(dims.y/scale))
    quad.material = integrate
    r.setRenderTarget(target)
    r.render(quad,camera)
    smooth.setSize(target.width,target.height)
    quad.material = resolve
    r.setRenderTarget(smooth)
    r.render(quad,camera)
  }
}

export const airGLSL = /* glsl */`
  uniform sampler2D air;
  vec3 scatter(float dist) {
    vec2 size = vec2(textureSize(air,0));
    vec2 st = vUv*size-.5;
    vec2 f = fract(st);
    float z = dist/(dist+8.);
    vec3 sum = vec3(0.);
    float total = .0001;
    for(int i=0; i<4; i++) {
      vec2 d = vec2(i%2,i/2);
      vec4 a = texture2D(air,(floor(st)+d+.5)/size);
      vec2 w = mix(1.-f,f,d);
      float k = (w.x*w.y+.30)/(1.+4300.*(a.a-z)*(a.a-z));
      sum += (a.rgb*a.rgb)*k;
      total += k;
    }
    return sum*(2./total);
  }
`
