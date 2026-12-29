import * as T from 'three'
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js'

// The tone pass keeps pre-shoulder highlight energy in alpha. Only those
// pixels can scatter into the lens. Downsample the signal before spreading
// it, so it doesn't flicker when a small lamp moves across a pixel boundary.
export function bloom(quad, camera, vertexShader, graded, pixel, compact) {
  const levels = Array.from({length:5},() => new T.WebGLRenderTarget(1,1,{depthBuffer:false}))
  const options = { vertexShader, depthTest:false, depthWrite:false }
  const reduce = new T.ShaderMaterial({
    ...options,
    uniforms: { image:{value:null}, extract:{value:false} },
    fragmentShader: /* glsl */`
      varying vec2 vUv;
      uniform sampler2D image;
      uniform bool extract;
      vec3 tap(vec2 p) {
        vec4 c = texture2D(image,p);
        return extract ? c.rgb*c.rgb*c.a : c.rgb;
      }
      void main() {
        vec2 size = 1./vec2(textureSize(image,0));
        vec2 d = size*(extract?.5:.79);
        vec3 a = tap(vUv+d)+tap(vUv-d)+tap(vUv+vec2(d.x,-d.y))+tap(vUv+vec2(-d.x,d.y));
        gl_FragColor = vec4(.25*a,1.);
      }`,
  })
  const spread = new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const diffuse = new T.ShaderMaterial({
    ...options,
    uniforms:{small:{value:levels[1].texture}, midBloom:{value:levels[2].texture},
      large:{value:levels[3].texture}, wide:{value:levels[4].texture}},
    fragmentShader:/* glsl */`
      varying vec2 vUv;
      uniform sampler2D small,midBloom,large,wide;
      vec3 tent(sampler2D map) {
        vec2 d=.94/vec2(textureSize(map,0));
        vec2 x=vec2(d.x,0.), y=vec2(0.,d.y);
        return (.25*texture2D(map,vUv).rgb+.1875*(texture2D(map,vUv+x).rgb+texture2D(map,vUv-x).rgb+
            texture2D(map,vUv+y).rgb+texture2D(map,vUv-y).rgb));
      }
      void main(){
        vec3 glow=tent(small)*.26+tent(midBloom)*.28+tent(large)*.26+tent(wide)*.2;
        gl_FragColor=vec4(sqrt(glow),1.);
      }`,
  })
  const final = new T.ShaderMaterial({
    ...options,
    uniforms:{tDiffuse:{value:graded.texture},resolution:pixel,diffusion:{value:spread.texture}},
    fragmentShader: 'uniform sampler2D diffusion;\n' + FXAAShader.fragmentShader.replace(
      'gl_FragColor = ApplyFXAA( tDiffuse, resolution.xy, vUv );', /* glsl */`
        vec3 c = ApplyFXAA(tDiffuse,resolution.xy,vUv).rgb;
        vec3 blur = texture2D(diffusion,vUv).rgb;
        vec3 veil = vec3(.98,.855,.714)*blur*blur;
        // Suppress the interior of a bright patch. The transition into
        // shade carries most of the glow and the source retains its colour.
        vec3 spread = veil*(1.-.71*c);
        gl_FragColor=vec4(sqrt(c*c+spread*(1.-c*c)*.39),1.);`),
  })
  return (r, dims) => {
    const scale = compact ? 3 : 2
    let src=graded
    quad.material=reduce
    for (let i=0; i<levels.length; i++) {
      const level=levels[i]
      const divisor=scale*(1<<i)
      level.setSize(Math.ceil(dims.x/divisor),Math.ceil(dims.y/divisor))
      reduce.uniforms.image.value=src.texture
      reduce.uniforms.extract.value=i===0
      r.setRenderTarget(level)
      r.render(quad,camera)
      src=level
    }
    spread.setSize(levels[1].width,levels[1].height)
    quad.material=diffuse
    r.setRenderTarget(spread)
    r.render(quad,camera)
    quad.material=final
    r.setRenderTarget(null)
    r.render(quad,camera)
  }
}
