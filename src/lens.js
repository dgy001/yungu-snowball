import * as T from 'three'
// Screen-space contact shading. Reconstruct local geometry from the depth buffer,
// and compare with a spiral of nearby taps. No second geometry pass.
export function lens(r) {
  const target = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
    colorSpace: T.SRGBColorSpace,
    samples: Math.min(devicePixelRatio > 1.3 ? 2 : 4, r.capabilities.maxSamples),
  })
  // A quarter-size prefilter retains the warm haloes of the small string lights.
  const glow = new T.WebGLRenderTarget(1, 1, { depthBuffer: false })
  const u = {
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
  uniform sampler2D frame,depthMap,glow;uniform float portrait;
  vec3 positionAt(vec2 uv){
    float z=texture2D(depthMap,uv).x;
    float d=projection.w/(2.*z-1.+projection.z);
    return vec3((uv*2.-1.)*projection.xy,-1.)*d;
  }
  void main(){
    vec3 p=positionAt(vUv);
    vec3 n=normalize(cross(dFdx(p),dFdy(p)));
    float sum=0.;
    if(p.z> -92.){
      float angle=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283;
      vec2 d=vec2(cos(angle),sin(angle));
      float rad=clamp(.66/(-p.z*projection.y*2.*pixel.y),3.,57.);
      for(int i=0;i<12;i++){
        float f=(float(i)+1.)/12.;
        vec3 v=positionAt(vUv+d*pixel*(1.5+rad*f*f))-p;
        float len=length(v);
        float c=max(0.,dot(n,v)/(len+.007)-.085);
        sum+=c*(1.-smoothstep(.065,.85,len));
        d=mat2(-.737,.675,-.675,-.737)*d;
      }
    }
    vec3 color=texture2D(frame,vUv).rgb;
    color*=1.-vec3(1.,.91,.79)*min(.48,sum*.154);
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
    vec3 bloom=texture2D(glow,vUv).rgb;
    vec2 v=vec2(1.,0.);
    for(int i=0;i<8;i++){
      bloom+=texture2D(glow,vUv+pixel*v*float(i+3)*1.86).rgb;
      v=mat2(-.737,.675,-.675,-.737)*v;
    }
    color+=vec3(1.,.85,.73)*bloom*.045*(1.-smoothstep(.54,.97,color.b));
    color=mix(vec3(dot(color,vec3(.2126,.7152,.0722))),color,1.078);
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
  const screen = new T.Mesh(new T.PlaneGeometry(2, 2), pass)
  const flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const dims = new T.Vector2()
  return (scene, cam, home) => {
    if (matchMedia('(pointer: coarse)').matches) {
      r.render(scene, cam)
      return
    }
    r.getDrawingBufferSize(dims)
    if (target.width !== dims.x || target.height !== dims.y) target.setSize(dims.x, dims.y)
    glow.setSize(Math.ceil(dims.x / 4), Math.ceil(dims.y / 4))
    u.portrait.value = home ? 1 : 0
    const m = cam.projectionMatrix.elements
    u.projection.value.set(1 / m[0], 1 / m[5], m[10], m[14])
    u.pixel.value.set(1 / dims.x, 1 / dims.y)
    r.setRenderTarget(target)
    r.render(scene, cam)
    screen.material = lights
    r.setRenderTarget(glow)
    r.render(screen, flat)
    screen.material = pass
    r.setRenderTarget(null)
    r.render(screen, flat)
  }
}
