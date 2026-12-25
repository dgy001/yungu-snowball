// Use an empty patch at the foot of the existing indoor light atlas.
// RG stores periodic slopes and B approximates the convergence of light.
// Evaluate one deterministic wave spectrum while the level loads.
const span=224,pad=16
export function waterSheet() {
  const w=span,h=span,size=w*h
  const out=new Uint8Array(size*4)
  const dx=new Float32Array(size),dz=new Float32Array(size)
  const compression=new Float32Array(size)
  const xx=new Float32Array(w),xz=new Float32Array(w)
  const tau=Math.PI*2
  for(let k=0;k<34;k++){
    const r=3.45+20*(k/34)**1.39, a=2.399963*k
    const u=Math.round(r*Math.cos(a)),v=Math.round(r*Math.sin(a))
    const s=(1+.044*r)**-1.2
    const ax=s*u/r,az=s*v/r
    for(let i=0;i<w;i++){
      const b=tau*u*i/w+k*3.57
      xx[i]=Math.sin(b)
      xz[i]=Math.cos(b)
    }
    for(let j=0;j<h;j++){
      const b=tau*v*j/h,x=Math.sin(b),z=Math.cos(b)
      for(let i=0,l=j*w;i<w;i++,l++){
        const gradient=xz[i]*z-xx[i]*x
        dx[l]+=ax*gradient;dz[l]+=az*gradient
        compression[l]+=(xx[i]*z+xz[i]*x)*s*r
      }
    }
  }
  const byte=x=>Math.min(255,Math.max(0,Math.round(x)))
  for(let i=0;i<size;i++){
    out[4*i]=byte(127.5+dx[i]*20)
    out[4*i+1]=byte(127.5+dz[i]*20)
    out[4*i+3]=255
    out[4*i+2]=byte(233/(1+.008*(compression[i]-24)**2))
  }
  return out
}

export function paintWaves(ctx){
  const n=span+2*pad,patch=ctx.createImageData(n,n),src=waterSheet()
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=4*(((j+span-pad)%span)*span+((i+span-pad)%span))
    for(let h=0;h<4;h++)patch.data[4*(j*n+i)+h]=src[k+h]
  }
  ctx.putImageData(patch,1536,1816)
}

// Local reflections end at one of the four walls or the roof. The south
// glazing follows the splayed facade. Only the colours of the inner surfaces,
// frames, wall washers and illuminated windows are returned.
export const poolOptics=`
vec3 swimBounce(vec3 o,vec3 r,float sunset){
 vec3 lo=vec3(126.65,-.15,-28.42),hi=vec3(159.99,9.44,-6.67);
 vec3 t=abs(mix(lo,hi,step(vec3(0.),r))-o)/max(abs(r),vec3(.00001));
 t.y=r.y>0.?t.y:999.;
 float side=r.z-.1135*r.x;
 float toSouth=(-6.67+.1135*(o.x-131.)-o.z)/max(.0001,side);
 t.z=min(r.z<0.?t.z:999.,toSouth);
 float nearHit=min(t.x,min(t.y,t.z));
 vec3 p=o+r*nearHit;
 float sun=1.-.81*sunset;
 if(nearHit==t.y){
   vec2 beams=abs(mod(p.xz-vec2(134.604,-26.74)+vec2(4.2,.62),vec2(8.4,1.24))-vec2(4.2,.62));
   float rib=max(1.-smoothstep(.11,.23,beams.y),1.-smoothstep(.24,.49,beams.x));
   float line=min(abs(p.z+26.91),abs(p.z+7.89));
   return vec3(.518,.479,.38)*(.621+.379*sun)*(1.-.447*rib)+vec3(2.4,1.8,1.)*exp(-line*line*19.);
 }
 bool end=t.x<=t.z;
 float along=end?p.z+27.38:p.x-134.61;
 float post=abs(mod(along+4.2,8.4)-4.2);
 float jamb=abs(mod(along+.6,1.2)-.6);
 float opening=1.-smoothstep(4.96,5.41,p.y);
 float high=smoothstep(5.8,6.04,p.y)*(1.-smoothstep(8.47,8.62,p.y));
 float glass=max(opening,high);
 if(end&&r.x<0.)glass=0.;
 if(!end&&r.z<0.&&p.x<138.77)glass=0.;
 if(!end)glass*=smoothstep(.39,.72,post);
 float sill=smoothstep(.09,.35,p.y);
 float frame=mix(.082,1.,smoothstep(.023,.116,jamb));
 vec3 plaster=vec3(.426,.419,.363)*(.53+.47*sun);
 vec3 pane=mix(vec3(.078,.157,.158),vec3(1.06,1.131,1.19),smoothstep(1.22,3.55,p.y))*sun;
 float lamp=exp(-.66*post*post-1.53*(p.y-5.2)*(p.y-5.2));
 return mix(plaster,pane*frame,glass*sill)+vec3(.81,.607,.371)*lamp;
}
vec3 waveSample(vec2 st){
 vec2 px=vec2(1552.,1832.)+fract(st)*224.;
 vec2 uv=vec2(px.x/2048.,1.-px.y/2080.);
 vec2 screen=fwidth(st)*224.;
 float level=clamp(log2(max(max(screen.x,screen.y),1.)),0.,3.);
 return textureLod(artMap,uv,level).rgb-vec3(.5,.5,.205);
}
`

// Keep the original swimming plane and four gameplay impulse rings. Reflection
// and underwater markings use the same normal, with a shorter, refracted path
// for the latter. No reflection from the next room, sprites or characters.
export const waterSurface=`
   if(kind==34.){
     vec3 eye=normalize(cameraPosition-wp);
     vec2 centered=p-vec2(143.60826,-17.40346);
     vec3 lazy=waveSample(centered*vec2(.172,.215)+vec2(-.043,.025)*waterClock);
     vec3 shortWave=waveSample(centered.yx*vec2(.31,-.371)+vec2(-.042,-.052)*waterClock);
     vec3 capillary=waveSample(centered*vec2(-.719,.707)+vec2(-.176,.120)*waterClock);
     vec2 ripple=lazy.xy*.279+shortWave.yx*vec2(-.178,.181)+capillary.xy*vec2(-.067,.079);
     float dist=distance(cameraPosition,wp);
     ripple*=.95+.17*smoothstep(2.,12.,dist);
     for(int i=0;i<4;i++){
       float age=waterClock-waves[i].z;
       if(age<0.||age>1.3)continue;
       vec2 delta=p-waves[i].xy;
       float d=length(delta);
       float q=d-.15-1.5*age;
       ripple+=delta/max(d,.04)*sin(q*29.)*exp(-q*q*38.)*(1.-age/1.3)*waves[i].w*.19;
     }
     vec3 surf=normalize(vec3(ripple.x,1.,ripple.y));
     vec3 refraction=refract(-eye,surf,.75);
     vec2 xy=centered+refraction.xz*1.99/max(.12,-refraction.y);
     xy=mat2(1.,-.0019446,.0019446,1.)*xy;
     vec2 pool=abs(xy);
     float lane=abs(mod(xy.y,2.5)-1.25);
     float lines=max(min(.104-lane,10.51-pool.x),min(.51-lane,.106-abs(pool.x-10.41)));
     float rim=max(pool.x-12.5,pool.y-8.);
     float band=smoothstep(-.037,.037,lines)*(1.-smoothstep(7.5,7.65,pool.y));
     vec2 grid=xy*5.;
     vec2 gap=smoothstep(vec2(.0),vec2(.026)+fwidth(grid),abs(fract(grid+.5)-.5));
     vec3 water=mix(vec3(.005,.292,.39),vec3(.004,.046,.102),band);
     float lens=lazy.z*.32+shortWave.z*.22;
     water*=.758+.226*min(gap.x,gap.y)+lens+.262*lazy.y;
     water=mix(water,vec3(.016,.212,.275),smoothstep(-.07,.2,rim));
     float edge=min(12.51-abs(centered.x),8.01-abs(centered.y));
     water*=.69+.31*smoothstep(.0,.51,edge);
     float cosView=clamp(dot(eye,surf),.0,1.);
     float fresnel=.039+.723*pow(1.-cosView,4.);
     vec3 ray=reflect(-eye,surf);
     float up=smoothstep(-.055,.092,ray.y);
     ray.y=max(.009,ray.y);
     vec3 reflected=swimBounce(wp,ray,dusk);
     vec3 reflectedBlue=mix(vec3(.007,.089,.139),reflected,up);
     vec3 poolTone=water*(1.-.31*dusk);
     base=mix(poolTone,reflectedBlue,clamp(fresnel,.04,.72));
     // Damp and darken water within a few centimetres of the hollow floats.
     float v=centered.y-.0019446*centered.x;
     float distanceToLane=abs(mod(v+1.25,2.5)-1.25);
     float shadow=1.-smoothstep(.049,.163,distanceToLane);
     base*=1.-.38*shadow;
     nDelta=ripple*.72;
     rug=.294;
     metal=.026;
   }
`

