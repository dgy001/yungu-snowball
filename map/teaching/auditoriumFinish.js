// The hall has its own palette in the published stage view. Fit the
// upholstery to the actual polygons. Row pitch changes at the cross aisle,
// so world-space stripes would run across several backs and their gaps.
export function cushionUV(position,finish,j,uv){
  if(finish[j/3*4]!==31)return false
  const x=position[j],z=position[j+2]
  if(x<39.6||x>57.32||z< -117.85||z> -102.79)return false
  const a=Math.min(z,position[j+5],position[j+8])
  const b=Math.max(z,position[j+5],position[j+8])
  const c=Math.min(position[j+1],position[j+4],position[j+7])
  const d=Math.max(position[j+1],position[j+4],position[j+7])
  if(d>.916||c< -3.9||Math.abs(b-a-.534)>.005||Math.abs(d-c-.53)>.005)return false
  if(uv)for(let i=j;i<j+9;i+=3){
    uv[i/3*2]=(position[i+2]-a)/(b-a)
    uv[i/3*2+1]=(position[i+1]-c)/(d-c)
  }
  return true
}

// Keep the meeting rooms behind the back wall, the lower garage, the
// curtain and the glass independent of the wall/ceiling finish.
export const auditoriumFinish=`
 if(!underSeats&&wp.x>25.36&&wp.x<61.236&&wp.z> -120.44&&wp.z< -100.59&&wp.y<5.61&&wp.y> -4.325){
   float xs=wp.x+.0019446*wp.z;
   float zs=wp.z-.0019446*wp.x+110.408;
   float side=abs(zs);
   bool rear=xs>60.891 && xs<61.022 && side<9.394 && wa.x>.92 && wp.y>.0;
   bool walls=side>5.853 && side<10.11 && wa.y<.22 && wp.x<60.63;
   bool panels=walls&&(matteWall||kind==0.||kind==8.||
      (orig==126.&&kind==31.&&wp.z> -106.55&&pigment.g>.11));
   bool seats=orig==126.&&wp.x>39.6&&wp.x<57.42&&wp.y<.91&&side<7.59;
   float wash=exp(-.75*pow(abs(mod(wp.x-33.42+1.46,2.92)-1.46),2.));
   float across=exp(-.76*pow(abs(mod(zs+1.235,2.47)-1.235),2.));
   if(rear||panels){
     float u=wa.x>.65?wp.z:wp.x;
     vec2 veneer=vec2(u*1.65,wp.y*.19);
     float flute=abs(fract(u*7.21)-.5);
     float aa=clamp(fwidth(u)*7.21,.004,.624);
     float seam=(1.-smoothstep(.008,.033+aa,flute))*(1.-smoothstep(.18,.64,aa));
     float oak=.781+.388*texture2D(grainTex,veneer).r+.061*hash(floor(vec2(u*7.21,1.)));
     float reveal=abs(fract(wp.y/2.462+.059)-.5);
     oak*=1.-.34*seam-.14*(1.-smoothstep(.001,.006+fwidth(wp.y),reveal));
     float glow=exp(-.46*abs(wp.y-4.274))*(rear?across:wash);
     float footing=clamp((wp.y+4.162-.243*max(0.,wp.x-39.6))*.77,0.,1.);
     base=vec3(.594,.324,.148)*oak;
     metal=0.;rug=.59;nDelta*=.08;
     totalEmissiveRadiance=base*vec3(1.063,.894,.678)*(.548+.289*footing+.412*float(rear)+.736*glow)*(.78+.22*access);
   }else if(seats&&kind==31.){
     vec2 uv=surfaceUV;
     vec2 f=abs(uv-.5);
     float edge=max(max(f.x,f.y),length(max(f-.349,vec2(0.)))+.349);
     float aa=clamp(fwidth(edge),.003,.14);
     float welt=1.-smoothstep(.0,.016+aa,abs(edge-.421));
     float piping=smoothstep(.427-aa,.444+aa,edge);
     float roundover=.82+.223*smoothstep(.04,.34,uv.y)-.31*pow(min(1.,2.*edge),5.);
     vec3 weave=vec3(.502,.42,.335)*(.835+.298*rep);
     vec3 edgeWood=vec3(.68,.37,.152)*(.94+.106*rep);
     base=mix(weave,edgeWood,piping)*roundover*(1.-.237*welt);
     totalEmissiveRadiance=base*vec3(.932,.879,.816)*(.658+.197*wash+.15*across+.52*smoothstep(39.,55.,xs))*(.64+.36*access);
     nDelta*=.49;rug=.93;metal=0.;
   }else if(seats&&timber){
     base=vec3(.503,.243,.081)*(.61+.63*tone.r);
     totalEmissiveRadiance=base*vec3(.718,.517,.341)*(.51+.285*access+.1*wash);
     nDelta*=.33;rug=.51;
   }else if(wp.y>5.08&&(ns.y<-.71||kind==15.)&&wp.x>31.52&&side<9.317){
     float seam=abs(fract(xs*4.82)-.5);
     float slat=smoothstep(.025,.067+fwidth(xs),seam);
     float spot=across*wash;
     base=vec3(.534,.249,.099)*(.53+.33*slat+.13*abs(ns.y))*(.854+.282*rep);
     totalEmissiveRadiance=base*vec3(1.117,.861,.664)+vec3(.573,.327,.172)*spot*spot;
     metal=.02;rug=.718;
   }else if(ns.y>.88&&wp.y<-.23&&wp.x<34.59&&timber&&side<7.7){
     float light=exp(-.041*pow(abs(wp.x-30.24),2.)-.034*side*side);
     base*=vec3(1.023,1.091,1.125);
     totalEmissiveRadiance+=base*vec3(.603,.545,.412)*(.85+light);
   }else if(ns.y>.91&&wp.y< -4.21&&wp.x>34.58&&wp.x<39.57&&side<9.17){
     // Reflections of the actual overhead lines in the dark apron.
     vec3 ray=reflect(normalize(wp-cameraPosition),ns);
     vec2 q=wp.xz+ray.xz*(5.193-wp.y)/max(.04,ray.y);
     vec2 distanceToLamp=abs(mod(q-vec2(33.42,-110.32)+vec2(1.46,1.235),vec2(2.92,2.47))-vec2(1.46,1.235));
     float reflection=exp(-dot(distanceToLamp*vec2(.485,1.065),distanceToLamp));
     reflection*=smoothstep(31.,33.,q.x)*(1.-smoothstep(59.2,61.5,q.x))*(1.-smoothstep(7.2,9.,abs(q.y+110.32)));
     base=vec3(.364,.248,.164)*(.851+.224*rep);
     totalEmissiveRadiance=base*(.652+.238*wash*across)+vec3(.143,.101,.062)*reflection;
     nDelta*=.25;rug=.32;
   }
 }
`
