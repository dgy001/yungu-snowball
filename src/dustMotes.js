import * as T from 'three'
import { paneGLSL } from './windowLight.js'

// Repeat a deterministic volume in world space. Only its outer, invisible
// shell wraps around the eye. No particle spawns or resets at a doorway.
export function dustMotes(uniforms,compact) {
  const count=compact?24000:58900
  const points=new Float32Array(count*3)
  let seed=16469
  for(let i=0;i<points.length;i++) {
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    points[i]=seed/4294967296
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(points,3))
  const material=new T.ShaderMaterial({
    uniforms, transparent:true, depthWrite:false, depthTest:false,
    blending:T.AdditiveBlending,
    vertexShader:/* glsl */`
      uniform vec2 pixel;
      uniform float clock;
      varying float alpha;
      ${paneGLSL}
      void main() {
        vec3 size=vec3(26.,17.,26.);
        float seed=position.x*45.+position.y*31.;
        float scale=fract(seed*5.41);
        float t=clock*(.157+.147*scale);
        vec3 drift=vec3(.111*sin(t+seed),.128*cos(t*.73+seed)+clock*(.009-.021*scale),.069*sin(t*.59+seed*3.));
        vec3 d=mod(position*size+drift-cameraPosition+.5*size,size)-.5*size;
        float dist=length(d);
        vec3 q=cameraPosition+d;
        vec4 mv=modelViewMatrix*vec4(q,1.);
        gl_Position=projectionMatrix*mv;
        gl_PointSize=1.;
        alpha=0.;
        if(mv.z>-.15 || abs(d.y)>8.3 || dist>12.7 || any(greaterThan(abs(gl_Position.xy),vec2(gl_Position.w*1.01)))) return;
        float beam=dustLight(q,d/dist).x;
        if(beam<.008) return;
        float sizePx=(.0103+.035*scale*scale)*projectionMatrix[1][1]/(2.*dist*pixel.y);
        gl_PointSize=clamp(1.+sizePx,1.72,4.35);
        float falloff=smoothstep(.19,1.2,dist)*(1.-smoothstep(9.,12.7,dist))*(1.-smoothstep(7.,8.3,abs(d.y)));
        alpha=falloff*min(.76,.62*sqrt(beam))*(.325+.675*scale)*(.87+.13*sin(t*.72+seed));
      }`,
    fragmentShader:/* glsl */`
      uniform sampler2D depthMap;
      uniform vec2 pixel;
      varying float alpha;
      void main() {
        if(alpha<.002 || gl_FragCoord.z>texture2D(depthMap,gl_FragCoord.xy*pixel).r) discard;
        float r=length(gl_PointCoord-.5)*2.;
        gl_FragColor=vec4(1.,.823,.596,alpha*(1.-smoothstep(.08,1.,r)));
      }`
  })
  const motes=new T.Points(geo,material)
  motes.frustumCulled=false
  return motes
}
