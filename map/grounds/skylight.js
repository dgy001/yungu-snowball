import * as T from 'three'
import { bridgeFinish } from './bridgeFinish.js'
import sunlight from './sun.bin'

// The roof stays dynamic. Day and evening store the height of the first
// opaque surface along two solar directions. One WebGL sampler is shared
// between the roof query, both depth maps and the local sky view factor.
export async function skyAtlas(cover) {
  const stream=new Blob([sunlight]).stream().pipeThrough(new DecompressionStream('gzip'))
  const maps=new Uint8Array(await new Response(stream).arrayBuffer())
  const w=3000,h=3400,n=w*h
  if(maps.length!==n*2.25) throw Error('Invalid sunlight atlas')
  const c=document.createElement('canvas')
  c.width=1200
  c.height=1360
  const ctx=c.getContext('2d')
  ctx.drawImage(cover.image,0,0)
  const roof=ctx.getImageData(0,0,c.width,c.height).data
  const rgba=new Uint8Array(n*4)
  for(let z=0;z<h;z++){
    const row=Math.floor((z+.5)*.4)*1200
    let p=(h-z-1)*w*4
    for(let x=0,i=z*w;x<w;x++,i++){
      rgba[p++]=roof[(row+Math.floor((x+.5)*.4))*4]
      rgba[p++]=maps[i]
      rgba[p++]=maps[n+i]
      rgba[p++]=maps[2*n+(z>>1)*1500+(x>>1)]
    }
  }
  const field=new T.DataTexture(rgba,w,h,T.RGBAFormat)
  field.minFilter=field.magFilter=T.LinearFilter
  field.needsUpdate=true
  return field
}

export const sunProject = `
float skyTest(vec2 uv,float y,float blur){
  vec2 h=texture2D(shelterMap,uv).gb;
  float depth=mix(h.x,h.y,dusk)*31.875;
  return smoothstep(-blur,blur,y-depth);
}
float beamAt(vec3 at,vec3 n){
  if(at.y < -0.25) return 0.;
  vec2 sunSlope=mix(vec2(1.,-.52)/.86,vec2(1.,.39)/.46,dusk);
  vec2 hit=at.xz-at.y*sunSlope;
  vec2 uv=vec2((hit.x+50.)/300.,1.-(hit.y+250.)/340.);
  if(any(lessThan(uv,vec2(.003)))||any(greaterThan(uv,vec2(.997))))return 1.;
  float dist=distance(at,cameraPosition);
  float scatter=.082+.094*clamp(dist/84.,0.,1.);
  float y=at.y+.16+.086*(1.-abs(n.y));
  vec2 t=vec2(.062/300.,.062/340.);
  float b=skyTest(uv+vec2(.9,-.45)*t,y,scatter)+skyTest(uv-vec2(.9,-.45)*t,y,scatter);
  // Keep the former light-map edge from tracing a straight cut across the
  // river and the plank path. The nearby contact shadow is still dynamic.
  vec2 extent=vec2(300.,340.)*(min(uv,1.-uv)-.003);
  float field=smoothstep(0.,6.,min(extent.x,extent.y));
  if(dist>36.) return mix(1.,b*.5,field);
  b+=skyTest(uv+vec2(.45,.9)*t,y,scatter)+skyTest(uv-vec2(.45,.9)*t,y,scatter);
  return mix(1.,b*.25,field);
}`

export const siteFinish = `
 ${bridgeFinish}
 // Stone, narrow seating slats and turf follow the measured five risers.
 // The wood inset is a finish from the designer's plaza photograph.
 vec2 plaza=wp.xz-vec2(109.3,-133.);
 float r=length(plaza);
 if(wp.y<1.11 && wp.y>-.12 && r<16.35){
   float angular=atan(plaza.y,plaza.x);
   float radius=r-10.10;
   float course=clamp(floor((radius+.035)/1.18),0.,4.);
   float run=radius-course*1.18;
   float joint=abs(fract(angular*32./6.28318+.5)-.5);
   if(r<10.09 && wp.y<-.045 && kind==3. && ns.y>.8){
     vec2 grid=(plaza+vec2(.03,.15))/vec2(.9,.6);
     vec2 tile=abs(fract(grid+.5)-.5);
     vec2 mask=1.-smoothstep(vec2(.0015),vec2(.005)+fwidth(grid),tile);
     float noise=.78+.22*rep+.13*hash(floor(grid));
     base=vec3(.52,.497,.459)*noise*(1.-.29*max(mask.x,mask.y));
     base*=1.-.078*step(9.6,r);
     nDelta=(chips.rg-.5)*.06;rug=.57;
     frost=.025+.5*smoothstep(.68,.77,coverNoise+.052*smoothstep(8.,10.,r));
     access=.98;
   }else if(run>-.04 && wp.x>110. && r>10.08 && r<16.2 && kind==0. && abs(wp.y-(.02+course*.25))<.24){
     if(ns.y>.76 && run>.214 && wp.y<.05+course*.25){
       if(course<4. && (course==1. || course==3.)){
         float rings=abs(fract(angular*484./6.28318+.5)-.5);
         float gap=1.-smoothstep(.008,.021+fwidth(angular)*75.,rings);
         float plank=hash(vec2(course,floor(angular*484./6.28318)));
         base=vec3(.214,.149,.108)*(.56+.40*rep+.38*plank-.32*gap);
         nDelta*=.10; rug=.615;
       }else {
         base=vec3(.098,.155,.044)*(.32+.95*chips.b+.54*wind.g);
         nDelta=(chips.rg-.5)*.3;
       }
       frost=.09+.72*smoothstep(.63,.739,coverNoise);
     }else{
       float seam=1.-smoothstep(.0015,.0045+fwidth(angular)*5.,joint);
       base=vec3(.51,.49,.448)*(.79+.28*rep-.27*seam);
       frost=.55*smoothstep(.47,.84,ns.y)*(.25+.75*frostPatch);
       rug=.65;nDelta*=.22;
     }
   }
 }
 // Exposed paving and masonry use a finer grain than piled snow.
 if(wa.y>.91 && wp.y<.10 && wp.y>-.13 && (kind==6.||kind==7.||kind==3.) && roof<.25){
    frost*=.62;
    nDelta=mix((chips.rg-.5)*.124,nDelta,frost);
    rug=max(rug,.56);
 }
 if(kind==42.)access=.73+.23*(1.-exp(-.61*max(wp.y,0.)));
 if(kind==43.)totalEmissiveRadiance+=vec3(1.,.89,.64)*(.12+.87*dusk);
 `
