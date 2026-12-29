import {shoulder,extension,overlook,duration} from './festival.js'
import * as T from 'three'

// Direct light and diffraction after grading. The depth test is in metres,
// so the pinpoints do not leak through the trunk at long viewing distances.
export function lanterns(points) {
  const scene=new T.Scene()
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points.flatMap(p=>p.slice(0,3)),3))
  geo.setAttribute('lightData',new T.Float32BufferAttribute(points.flatMap(p=>p.slice(3)),3))
  const u={depthMap:{value:null},pixel:{value:new T.Vector2()},moment:{value:0},clock:{value:0}}
  const mat=new T.ShaderMaterial({
    uniforms:u,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 lightData;
      uniform vec2 pixel;
      uniform float moment,clock;
      varying vec3 projected;
      varying float level,kind,chroma,slack;
      void main(){
        float size=lightData.x, s=lightData.y;
        kind=lightData.z;
        vec3 p=position+vec3(5.5,0.,0.);
        p.y+=max(.0,position.y-${shoulder.toFixed(1)})*${extension-1};
        chroma=s;
        level=0.;
        if(kind==0.){
          float t=moment-19.79-position.y*.0074-s*.68;
          level=1.21*smoothstep(.0,.72,t)*(.96+.14*sin(clock*(1.1+1.2*s)+375.*s));
          level+=.27*exp(-abs(t-.47)*4.);
          size*=10.3;
          if(moment>=${overlook} && moment<${duration} && position.y<90.)size*=3.35;
        }else if(kind==1.){
          level=.82*smoothstep(22.94,23.75,moment)+1.18*exp(-abs(moment-23.73)*3.92);
          size=155.;
        }
        vec4 mv=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mv;
        projected=.5+.5*gl_Position.xyz/gl_Position.w;
        slack=(kind==1.?31.:(p.y>78.?2.6:.12))*projectionMatrix[3][2]*(-.5)/(mv.z*mv.z);
        float diameter=size*.5*projectionMatrix[1][1]/(-mv.z*pixel.y);
        gl_PointSize=clamp(diameter,kind==0.?3.:2.,kind==1.?590.:92.);
        if(kind!=1.)level*=smoothstep(.69,2.96,diameter);
        if(level<.002 || p.y<.016 || -mv.z<.52)gl_Position=vec4(0.,0.,2.,1.);
      }`,
    fragmentShader:`
      uniform sampler2D depthMap;
      varying vec3 projected;
      varying float level,kind,chroma,slack;
      void main(){
        if(texture2D(depthMap,projected.xy).r<projected.z-slack-.00000011)discard;
        vec2 q=gl_PointCoord*2.-1.;
        float d=length(q);
        if(d>=1.)discard;
        vec3 amber=vec3(1.,.49,.139);
        vec3 core=vec3(1.,.92,.68);
        vec3 c=amber*pow(1.-d,3.05)*.53+core*(1.-smoothstep(.041,.225,d));
        if(kind==0.){
          if(chroma<.18)c*=vec3(.81,1.19,1.92);
          else if(chroma>.95)c*=vec3(1.04,.39,.16);
          else c*=vec3(1.,.93,.82);
        }
        if(kind==1.) {
          vec2 a=abs(q);
          float ray=exp(-a.x*123.)+.71*exp(-a.y*132.)+.41*exp(-abs(a.x-a.y)*133.);
          c=amber*(.77*exp(-3.84*d)+.72*ray*(1.-d))+
            core*(.98*exp(-14.*d)+.14*ray*(1.-d));
        }
        gl_FragColor=vec4(c,level);
      }`
  })
  const glow=new T.Points(geo,mat)
  glow.frustumCulled=false
  scene.add(glow)
  return (r,cam,lens,t,clock)=>{
    u.pixel.value.copy(lens.pixel.value)
    u.depthMap.value=lens.depthMap.value
    u.moment.value=t
    u.clock.value=clock
    r.render(scene,cam)
  }
}
