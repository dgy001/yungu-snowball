import {cut} from './festivalRig.js'
// Integrate scattered light to the first surface in view space. All density
// fields move in metres so the tracking camera can cross the dust and mist.
export const storm = /* glsl */`
uniform sampler2D horizonPlate;
float billow(vec3 p) {
  vec3 a=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  vec2 uv=a.xz+f.xz+vec2(37.,17.)*a.y;
  return mix(wnoise(uv),wnoise(uv+vec2(37.,17.)),f.y);
}
float stormBank(vec3 p) {
  return .544*billow(p)+.271*billow(p*2.18+41.)+.131*billow(p*4.6-17.)+.054*billow(p*10.1);
}
vec3 plate(vec3 ray) {
  vec2 st=vec2(atan(ray.z,ray.x)*.159155+mix(.852,.613,wsDusk),
    mix(.225,.021,wsDusk)+mix(.491,.624,wsDusk)*asin(clamp(ray.y,-.01,1.)));
  vec3 c=texture2D(horizonPlate,st).rgb;
  return pow(c,vec3(1.14))*mix(vec3(1.18,1.3,1.4),vec3(1.26,1.16,1.03),wsDusk);
}
vec3 blizzard(vec3 raw,vec3 eye,vec3 ray,float depth,vec3 key){
  float t=show.x;
  float low=0.,high=154.;
  vec2 band=(vec2(low,high)-eye.y)/(ray.y+.00001);
  float start=max(.0,min(band.x,band.y));
  float end=min(min(depth,1160.),max(band.x,band.y));
  if(end<=start)return raw;
  float size=(end-start)/33.;
  float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  float tr=1.;
  vec3 scatter=vec3(0.);
  float rim=max(0.,dot(ray,key));
  vec3 cool=mix(vec3(.119,.196,.287),vec3(.033,.062,.108),wsDusk);
  vec3 gold=mix(vec3(1.33,.98,.56),vec3(1.54,.638,.175),wsDusk);
  for(int j=0;j<33;j++){
    vec3 q=eye+ray*(start+(float(j)+seed)*size);
    vec3 rel=q-vec3(5.5,0.,0.);
    float r=length(rel.xz);
    float h=q.y;
    float sigma=0.;
    vec3 tint=vec3(0.);
    if(t<18.4&&r<85.&&h<59.){
      float age=t-5.88;
      float rise=max(0.,age-1.02);
      float seam=abs(rel.z+.232*rel.x+1.31*sin(rel.x*.57));
      float line=(1.-smoothstep(.2,2.81+age,seam))*(1.-smoothstep(12.,26.,r));
      float front=4.16*age+rise*3.1;
      float rush=(1.-smoothstep(1.,9.+rise,abs(r-front)))*(1.-smoothstep(.3,2.11+rise,h));
      float stem=1.-smoothstep(9.7,18.+age*2.,r);
      float height=.4+rise*6.93;
      float cloud=(line+stem*1.2)*(1.-smoothstep(height*.25,height,h))+.82*rush;
      if(cloud>.001 && age>0.){
        vec3 p=rel*vec3(.49,.67,.49)/(1.+.52*age)-vec3(-.27,.786,.295)*age;
        float f=stormBank(p);
        float den=cloud*smoothstep(.227,.719,f)*show.w*(1.-.28*smoothstep(6.9,8.5,t)*(1.-smoothstep(8.6,9.93,t)));
        den*=.86+.26*stormBank(p*4.3);
        float shadow=stormBank(p+key*.47);
        float sun=clamp(.32+1.91*(f-shadow)+.42*h/max(height,.1)+.17*rim,0.,1.);
        float band=abs(q.z-.214*rel.x);
        float back=smoothstep(1.4,9.7,band+max(0.,rel.x))+.27*rim;
        float side=smoothstep(.31,.76,sun+.23*(f-.51));
        tint=mix(cool*.72,gold*.83,clamp(side*side*back*back,0.,1.));
        sigma=den*(.056+.005*rim);
      }
    }
    if(h>41. && t>17.5){
      vec3 p=rel*vec3(.0131,.0261,.0131)+vec3(.021*t,-.013*t,30.3);
      float altitude=(h-41.)/113.;
      float mask=smoothstep(.0,.24,altitude)*(1.-smoothstep(.46,1.,altitude));
      float f=stormBank(p)+.173*(billow(5.32*p)-.5);
      float den=mask*smoothstep(.25,.716,f)*smoothstep(9.33,15.6,t)*(.053+.012*wsDusk);
      den*=mix(.097,1.,smoothstep(136.,316.,r)+.21*smoothstep(.48,.91,f));
      den*=mix(.17,1.,smoothstep(17.14,19.69,t));
      den*=mix(1.,.29,smoothstep(19.,22.,t)*(1.-smoothstep(188.,390.,r)));
      if(den>.0001){
        float sun=clamp(.08+1.39*(f-billow(p+key*.46))+.85*altitude+.23*rim,0.,1.);
        float cover=1.-.67*(1.-smoothstep(49.,182.,length(rel.xz+key.xz*82.)));
        vec3 lit=mix(cool*.52,gold*.56,sun*sun*cover);
        lit+=gold*pow(rim,16.)*.32;
        tint=mix(tint,lit,den/(sigma+den));
        sigma+=den;
      }
    }
    float absorb=1.-exp(-size*sigma);
    scatter+=tr*tint*absorb;
    tr*=1.-absorb;
    if(tr<.012)break;
  }
  return raw*tr+scatter;
}
// Horizontal banks among the leaders. Veils closer than the bark can
// obscure it, while layers beyond it stop at the first opaque surface.
vec3 cloudDecks(vec3 base,vec3 eye,vec3 ray,float depth,vec3 key){
  float t=show.x;
  float begin=55.;
  float end=min(depth,(815.-eye.x)/max(.015,ray.x));
  if(ray.y>0.)end=min(end,(864.-eye.y)/ray.y);
  if(end<=begin)return base;
  float stepM=(end-begin)/56.;
  float seed=hash12(gl_FragCoord.xy);
  vec3 radiance=vec3(.0);
  float trans=1.;
  float rim=pow(max(.0,dot(ray,key)),8.);
  float strength=smoothstep(15.4,18.8,t);
  vec3 cool=mix(vec3(.147,.27,.47),vec3(.017,.039,.09),wsDusk);
  vec3 sun=mix(vec3(1.18,.87,.49),vec3(1.45,.578,.178),wsDusk);
  for(int i=0;i<56;i++){
    vec3 q=eye+ray*(begin+stepM*(float(i)+seed));
    float y=q.y;
    vec2 coord=q.xz+vec2(3.72,-8.64)*(t-22.);
    float bank=smoothstep(18.76,23.06,t)*smoothstep(-74.,261.,q.x);
    float ceiling=533.+q.x*.078+q.z*.034;
    float ocean=bank*(1.-smoothstep(32.,119.,abs(y-ceiling+21.)));
    float low=1.-smoothstep(8.,51.,abs(y-386.-.098*q.x));
    float mid=1.-smoothstep(3.,24.,abs(y-571.+.091*q.z));
    float high=1.-smoothstep(2.,19.,abs(y-729.-.043*q.z-.017*q.x));
    float shape=max(ocean,low+mid+high);
    if(shape<.01)continue;
    vec3 p=vec3(coord.x*.0089,q.y*.0397,coord.y*.0094);
    vec3 pp=vec3(coord.x*.016,y*.022,coord.y*.018);
    float rolls=.0;
    if(ocean>.001){
      rolls=stormBank(pp)+.27*(billow(pp*5.11)-.5)+.116*(billow(pp*10.71)-.5);
    }
    float f=stormBank(p)+.248*(billow(p*5.41)-.5)+.101*(billow(p*11.74)-.5);
    float rho=smoothstep(.33,.68,f-.287*(1.-shape));
    float shelf=smoothstep(-.061,.172,(ceiling-y)*.0044+rolls-.51);
    rho=mix(rho,shelf,bank);
    if(rho<.001)continue;
    float sigma=(ocean*.022+low*.012+mid*.0121+high*.0079)*rho*strength;
    sigma*=smoothstep(68.,232.,length(q-eye));
    float shadow=.55*billow(p+key*vec3(.41,.74,.46))+.45*billow(p*2.18+41.+key*.82);
    float sky=smoothstep(485.,max(486.,ceiling+36.),y);
    float bleed=smoothstep(.29,.79,(ceiling-y)*.0045+billow(pp+vec3(.83,.52,.18)));
    float flank=smoothstep(-.02,.37,(f-shadow)+.06+.21*ocean*sky);
    float outSun=smoothstep(108.,221.,length(q.xz-vec2(15.,0.)+key.xz*170.));
    float silver=(.12+.83*flank)*(.11+.89*outSun);
    vec3 lit=mix(cool*.92,sun*.74,silver*silver)+sun*rim*(.055+.29*silver);
    float diffusion=smoothstep(.12,.84,.052+.81*sky+.4*rolls-.321*bleed);
    vec3 cloud=mix(cool*.762,sun*.736,diffusion*(.59+.41*rolls));
    cloud+=sun*rim*.36*(.4+.6*sky);
    lit=mix(lit,cloud,bank);
    lit=mix(lit,sun*.92,smoothstep(.68,.94,flank)*.113);
    float penumbra=smoothstep(72.,251.,length(vec2(q.z-key.z*q.x,(q.y-634.-q.x*key.y)*.57)));
    float cleared=smoothstep(-82.,160.,q.x);
    lit=mix(cool*.86,lit,.12+.88*max(penumbra,cleared));
    lit+=sun*rim*rim*(.062+.61*flank*flank)*max(penumbra,cleared);
    float tr=exp(-stepM*sigma);
    radiance+=lit*(1.-tr)*trans;
    trans*=tr;
    if(trans<.016)break;
  }
  return base*trans+radiance;
}

// The camera is now in the opening under the high canopy. Keep a low
// cloud bank on the far side of the school, behind the perimeter trees.
vec3 schoolFromAbove(vec3 src,vec3 w,vec3 eye,vec3 normal){
  float t=show.x;
  vec3 delta=w-eye;
  float dist=length(delta);
  vec3 ray=normalize(delta);
  vec3 sun=normalize(vec3(1.,mix(.69,.18,wsDusk),.39));
  vec3 N=normalize(mat3(camWorld)*normal);
  float r=length(w.xz-vec2(5.5,0.));
  float shell=1.-smoothstep(28.,67.,w.y);
  float up=smoothstep(.32,.96,N.y);
  float vis=campusSunAt(w,campusSunDir.xz/campusSunDir.y);
  float shadow=(1.-smoothstep(20.,135.,r))*(1.-smoothstep(32.,88.,w.y));
  float lit=vis*(1.-shadow);
  vec3 blue=mix(vec3(.47,.65,.88),vec3(.25,.383,.633),wsDusk);
  vec3 gold=mix(vec3(1.,.915,.721),vec3(1.36,.714,.286),wsDusk);
  float facing=max(0.,dot(N,sun));
  vec3 c=src*(blue+gold*lit*(.22+.46*facing+.24*up));
  // Raised clay catches the low sun beneath the crown. Preserve the
  // actual torn markings in the frame instead of overlaying intact lanes.
  if(w.y<2.75 && w.y>-.49 && abs(w.z)<72.4 && abs(w.x-5.5)<34.){
    float bank=smoothstep(-.18,.91,w.y);
    c*=vec3(1.23,1.35,1.37);
    c+=src*bank*vec3(1.17,.95,.69)*(.29+max(0.,dot(N,sun)));
  }
  float glow=smoothstep(.42,.82,src.r)*smoothstep(.04,.26,src.r-src.b);
  c+=vec3(.86,.47,.15)*glow;
  vec3 coord=(w+vec3(50.,4.,250.))/vec3(300.,36.,340.);
  float lamps=texture(garlands,clamp(coord,0.,1.)).r;
  c+=vec3(1.,.51,.12)*(.228+wsDusk*.29)*lamps*shell;
  float crown=smoothstep(38.,76.,w.y);
  c=mix(c,src*vec3(1.07,.968,.993),crown);
  float fog=1.-exp(-.00051*max(0.,dist-49.));
  float sunset=pow(max(0.,dot(sun,ray)),4.);
  vec3 air=mix(vec3(.36,.482,.64),vec3(.23,.263,.371),wsDusk)+sunset*gold*.65;
  c=mix(c,air,fog);
  vec3 bank=mix(vec3(.56,.717,.902),vec3(.588,.436,.349),wsDusk);
  vec2 limit=(abs(w.xz-vec2(102.,-62.))-vec2(170.,163.));
  float edge=max(limit.x,limit.y);
  float mist=stormBank(vec3(w.xz*.019,t*.084));
  float roll=smoothstep(-48.,73.,edge+67.*(mist-.43));
  float fall=roll*(1.-smoothstep(17.,99.,w.y));
  float altitude=dot(ray,sun);
  bank=mix(air*.91,bank+gold*.18,smoothstep(.22,.95,mist+max(.0,altitude)*.53));
  float far=smoothstep(210.,442.,dist);
  bank*=.58+.73*mist;
  c=mix(c,bank,fall);
  float warm=smoothstep(.31,.8,src.r)*smoothstep(.043,.226,src.r-src.b);
  c+=warm*vec3(.42,.25,.09)*(1.-fall);
  c+=air*far*.076;
  c+=gold*.099*sunset;
  return c;
}

// Three gaps between the cloud shadow and the canopy. Intersect their
// edges in the sun plane, so the stripe on the soil lines up with the fog.
float breaks(vec3 w){
  vec2 p=w.xz-w.y*vec2(2.77,.59);
  float u=p.y-.32*(p.x-5.5);
  float v=p.x+.32*p.y;
  float warp=9.7*(softNoise(vec2(v*.034,u*.04))-.5);
  float shafts=.87*bell((u+24.+warp)*.105)+.91*bell((u-12.+warp)*.258)
              +.74*bell((u-21.+warp)*.076)+.66*bell((u-63.+warp)*.044);
  return clamp(shafts*(.49+.81*softNoise(vec2(v*.017,u*.127)))+
    smoothstep(48.,123.,abs(u))*.6,.0,1.);
}
vec3 strikingLight(vec3 c,vec3 w,vec3 eye,float facing) {
  float sun=breaks(w);
  float forward=max(.0,dot(normalize(w-eye),normalize(vec3(1.,.36,.214))));
  vec3 fire=mix(vec3(1.,.754,.436),vec3(1.,.418,.145),wsDusk);
  vec3 col=c*(vec3(.228,.479,.738)+sun*fire*(2.09+1.08*facing));
  float dist=length(w-eye);
  vec3 dir=normalize(w-eye);
  float start=min(dist,max(.0,(eye.y-53.)/max(-dir.y,.0001)));
  float span=min(125.,dist-start);
  float veil=0.;
  for(int i=0;i<12;i++){
    vec3 a=eye+(start+span*(float(i)+.5)/12.)*dir;
    float window=breaks(a);
    veil+=window*window*(1.-smoothstep(17.,53.,a.y));
  }
  col+=fire*(.17+1.21*pow(forward,6.))*min(1.,span*.029)*veil/12.;
  return col;
}

// Preserve the photographed cloud shapes but give them a cool shadow,
// a thin copper edge and a bright, local opening behind the rising stem.
vec3 gildedSky(vec3 d,vec3 key,float a){
  float high=smoothstep(14.,21.,show.x);
  vec3 v=d;
  v.y=mix(d.y,d.y*.668-.041,high);
  vec3 c=plate(v);
  float y=dot(c,vec3(.23,.68,.09));
  float angle=length(key-d);

  float bank=smoothstep(.07,.72,y);
  float coarse=stormBank(vec3(d.xz*3.7,d.y*7.9));
  float glitter=smoothstep(.17,.72,1.3*y+.21*(coarse-.5));
  vec3 cold=mix(vec3(.033,.079,.138),vec3(.011,.033,.071),wsDusk);
  vec3 blue=mix(vec3(.218,.496,.708),vec3(.111,.234,.362),wsDusk);
  vec3 gold=mix(vec3(1.,.783,.465),vec3(1.35,.482,.133),wsDusk);
  float horizon=exp(-4.21*max(.0,d.y));
  float band=exp(-7.45*abs(d.y-.063))*(.51+.49*a);
  float peak=exp(-7.25*angle);
  vec3 sky=mix(cold,blue,.06+.72*bank)*(.33+1.05*glitter);
  sky+=c*(.056+.158*bank)*(.57+1.12*horizon);
  sky+=gold*(band*(.12+.38*glitter)+peak*(.39+1.42*glitter))*mix(.79,1.14,wsDusk);
  sky+=vec3(1.25,.62,.211)*peak*peak*(2.26+4.25*glitter);
  sky+=vec3(1.,.855,.57)*(3.1*exp(-26.*angle)+8.*(1.-smoothstep(.012,.019,angle)));
  // As the crown transits the opening, only the low horizon stays hot.
  // Leave a dark, textured patch behind the star for the ignition.
  float total=smoothstep(18.05,21.06,show.x);
  float clear=1.-smoothstep(.045,.27,d.y);
  sky*=mix(vec3(1.),vec3(.067,.15,.272)+vec3(.48,.137,.033)*clear,total);
  sky+=total*vec3(.86,.146,.019)*exp(-14.*abs(d.y-.067))*(.21+glitter);
  return sky;
}

vec3 negativePrint(vec3 color,vec3 p,vec3 n) {
  vec3 eye=camWorld[3].xyz;
  vec3 w=(camWorld*vec4(p,1.)).xyz;
  vec3 d=normalize(w-eye),key=lightOpening();
  float dist=length(p);
  float sun=max(.0,dot(key,d));
  float sky=step(.99999991,texture2D(depthMap,vUv).r);
  vec3 normal=normalize(mat3(camWorld)*n);
  float face=max(.0,dot(normal,key));
  float radial=length(w.xz-vec2(5.5,0.));
  vec3 cool=mix(vec3(.397,.67,.938),vec3(.24,.423,.691),wsDusk);
  vec3 amber=mix(vec3(1.1,.773,.413),vec3(1.51,.662,.167),wsDusk);
  vec3 light;
  if(show.w<0.){
    vec3 aerial=schoolFromAbove(color,w,eye,n);
    light=strikingLight(aerial,w,eye,face);
  }else{
    float canopy=smoothstep(52.,108.,w.y)*(1.-smoothstep(337.,485.,radial));
    float side=.5+.5*dot(normal,normalize(vec3(.17,.34,1.)));
    float rim=pow(clamp(1.+dot(normal,d),.0,1.),2.);
    float bark=1.-smoothstep(12.,43.,radial);
    float gate=breaks(w);
    vec3 ground=color*(cool*(.35+.73*side)+amber*face*(.46+gate*1.73));
    ground+=color*amber*(gate*.92+rim*1.6)*(.18+.82*side);
    ground=mix(ground,color*(cool*.85+amber*2.3*face+.28),canopy);
    ground+=color*vec3(.278,.389,.491)*bark;
    float fg=1.-smoothstep(12.,36.,w.y);
    if(show.x<${cut.fall}){
      float sweep=smoothstep(-2.,2.,w.x+13.+(w.z-3.)*.31-13.*(show.x-5.89));
      ground=mix(ground,color*(cool*.83+amber*(.12+1.71*sweep)*(.14+gate)),fg);
    }
    if(show.x>=${cut.fall}&&show.x<${cut.vault} && fg>.0)
      ground=mix(ground,strikingLight(color,w,eye,face),fg);
    float extinction=1.-exp(-dist*(.00036+.00009*wsDusk));
    vec3 fog=mix(vec3(.104,.183,.29),vec3(.042,.068,.146),wsDusk)+pow(sun,12.)*amber*.143;
    ground=mix(ground,fog,extinction*(1.-.88*canopy));
    if(radial>670. && dist>700. && sky<.5){
      float clouds=stormBank(w*vec3(.006,.019,.006));
      float snowfield=billow(w*vec3(.059,.073,.062));
      float cold=smoothstep(.36,.73,normal.y+.65*(clouds-.5)+.38*(snowfield-.5));
      vec3 rock=mix(vec3(.026,.039,.047),vec3(.39,.437,.487),cold)*
                (.31+.69*face)*(.16+1.37*clouds);
      float veil=.22+.49*smoothstep(840.,2180.,dist);
      veil+=.22*(1.-smoothstep(97.,271.,w.y));
      fog+=amber*(.232+.56*pow(sun,17.));
      ground=mix(rock,fog,veil);
    }
    light=mix(ground,gildedSky(d,key,sun),sky);
    light=blizzard(light,eye,d,dist,key);
    if(show.x>=${cut.sky})light=cloudDecks(light,eye,d,dist,key);
    vec2 shafts=texture2D(air,vUv).rg;
    shafts*=shafts;
    float range=smoothstep(.4,7.9,dist);
    float strength=range*(1.-.86*sky);
    // Clouds clip the light into long fans. The pattern is angular in
    // world space and the branch silhouettes provide the occlusion.
    vec3 tangent=normalize(cross(key,vec3(0.,1.,0.)));
    vec2 plane=vec2(dot(d,tangent),dot(d,cross(tangent,key)));
    float r=max(.001,length(plane));
    vec2 sector=plane/r;
    float f=.62*softNoise(sector*9.+7.)+.24*softNoise(sector*27.-17.)+.14*softNoise(sector*63.);
    float streak=smoothstep(.37,.73,f);
    float below=smoothstep(-.16,.56,-sector.y+.13*sector.x);
    float open=mix(below,.52,smoothstep(17.1,18.5,show.x));
    float rays=(.21+1.12*streak*streak)*smoothstep(.014,.27,r)*open;
    float closing=smoothstep(18.,21.64,show.x);
    light=mix(light,light*vec3(.126,.179,.31),closing*(1.-sky)*(1.-.62*canopy));
    float fan=(.86*shafts.r+.21*shafts.g)*(.62+rays*2.21);
    fan*=1.-.56*step(${cut.sky},show.x);
    light+=amber*(1.-.91*closing)*range*(strength+.16*sky)*fan;
    float outer=smoothstep(.11,.39,r)*(1.-smoothstep(.42,.92,r));
    float cloudBreak=.36+.79*stormBank(vec3(d*5.7+vec3(show.x*.062,0.,0.)));
    float soft=smoothstep(.41,.72,mix(f,softNoise(sector*6.),.51));
    light+=amber*sky*outer*cloudBreak*soft*soft*.274*(.21+.79*open)*pow(sun,7.);
    // The upper fog bank is in front of the ridge, behind the needles.
    float sheet=smoothstep(18.4,22.64,show.x)*smoothstep(728.,1380.,dist);
    float crest=bell((d.y+.143)*10.);
    float eddy=stormBank(vec3(d.xz*9.+show.x*.062,d.y*32.));
    light+=sheet*crest*mix(vec3(.019,.031,.061),vec3(.51,.166,.064),smoothstep(.33,.86,eddy));
    light+=amber*shafts.g*.78*(rim+face)*color.r;
  }
  float exposure=mix(1.05,1.24,wsDusk);
  vec3 x=max(vec3(0.),light*exposure);
  float l=dot(x,vec3(.22,.69,.09));
  x*=.81+.32*smoothstep(.035,.33,l);
  x*=1.055-.92*dot(vUv-.5,vUv-.5);
  vec3 high=max(vec3(0.),x-.378);
  x=min(x,vec3(.378))+high/(1.+high*1.53);
  x+=vec3(.0015,.003,.006)*exp(-x*13.);
  float grain=hash12(gl_FragCoord.xy+fract(show.x*13.7))-.5;
  return max(vec3(0.),x+grain*.014*sqrt(x+.04));
}
vec3 festivalGrade(vec3 light,vec3 p,vec3 color) {
  vec3 world=(camWorld*vec4(p,1.)).xyz;
  vec3 rel=world-vec3(5.5,0.,0.);
  float radius=length(rel.xz);
  float near=1.-smoothstep(36.,101.,radius);
  float shade=near*(1.-smoothstep(12.,84.,rel.y));
  float foot=(1.-smoothstep(10.7,12.62,radius))*(1.-smoothstep(.07,1.03,abs(rel.y)));
  float open=underTree(world);
  vec3 fire=mix(vec3(1.14,.673,.29),vec3(1.21,.456,.162),wsDusk);
  if(open>.001) {
    float sun=sunlitNeedles(world);
    float lit=seeCampusSun(world,vec3(0.,1.,0.),campusSunDir.xz/campusSunDir.y);
    float flank=smoothstep(9.,21.,radius);
    float graze=smoothstep(-.19,.94,dot(normalize(rel.xz+.001),normalize(campusSunDir.xz)));
    float direct=sun*sun*lit*(.34+.66*flank);
    float edge=mix(.3,1.,sun)*graze;
    light*=mix(vec3(1.),vec3(.451,.59,.77)+vec3(1.29,.89,.527)*direct,open);
    light+=fire*color*open*(.84*direct+.442*edge);
  }
  light*=mix(vec3(1.),vec3(.54,.66,.78),shade)*(1.-.58*foot);
  light+=color*vec3(.092,.118,.17)*near*smoothstep(.0,2.,rel.y);
  float high=smoothstep(86.,128.,rel.y)*(1.-smoothstep(160.,202.,radius));
  // Bounce from snow under the ramp. Let the creases stay dark and
  // lift the textured banks and paint, including on the shaded bend.
  light+=color*open*vec3(.068,.087,.105)*(1.-.71*foot);
  return mix(light,color+vec3(.023,.031,.037),high);
}`
