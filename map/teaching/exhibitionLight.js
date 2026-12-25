// Restrict the varnish to the four terraces and narrow approach, never
// the floor below or the slab and second flight visible above them.
export const exhibitionLight=`
 if(wp.x>59.06&&wp.x<72.169&&wp.z> -202.8&&wp.z< -191.62&&wp.y>-.018&&wp.y<9.91){
    vec2 p=wp.xz-vec2(62.433,-195.606);
    p.y=-p.y;
    float sun=(1.-.95*dusk)*exp(-.118*(72.-wp.x));
    vec3 warm=vec3(1.,.733,.405);
    bool tier=p.x>-.024&&p.y>-.024&&p.y<4.872;
    bool landing=p.x>5.418&&p.y>=4.85;
    if((tier||landing)&&(deck||stairs||matteWall)&&wp.y>.009&&wp.y<1.516&&ns.y>-.22){
       bool narrow=p.x>7.611&&p.y<3.344;
       float pitch=narrow?.125:.375;
       float v=p.x<p.y&&p.x<2.572?p.x:p.y;
       float along=p.x<p.y&&p.x<2.572?p.y:p.x;
       float index=floor(.47+wp.y/pitch);
       vec2 grainUV=vec2(.208*along,(wa.y>.8?v:wp.y)*1.211)+vec2(.17,.391)*index;
       float grain=texture2D(grainTex,grainUV).g;
       float seam=abs(fract(along*.549+index*.293+.5)-.5);
       float joint=1.-smoothstep(.0006,.0019+fwidth(along)*.56,seam);
       float rim=wa.y>.8?(v-(index-1.)*(narrow?.28:.840)):(wp.y-(index*pitch));
       float edge=1.-smoothstep(.002,.017+fwidth(rim),abs(rim));
       float recess=wa.y>.8?1.-.24*exp(-19.*abs(v-index*(narrow?.28:.84))):.716;
       base=mix(vec3(.544,.171,.031),vec3(.876,.414,.098),grain)*
         (.975+.057*rep+.049*hash(vec2(index,15.))-.168*joint)*recess;
       base+=warm*edge*.094;
       nDelta*=.051;metal=0.;rug=.367;
       float view=pow(1.-clamp(dot(ns,normalize(cameraPosition-wp)),0.,1.),3.);
       float glint=sun*view*wa.y*wa.y*(.577+.41*smoothstep(.09,.151,abs(sin(wp.z*2.265))));
       totalEmissiveRadiance=base*(vec3(.34)+warm*.318+.466*sun)*access+vec3(.25,.229,.211)*glint;
    }else if((matteWall||deck)&&wp.y<5.592){
       float oak=exp(-.365*abs(wp.y-1.15)-.41*max(0.,62.89-wp.x));
       base*=vec3(1.023,.989,.914);
       totalEmissiveRadiance+=base*(.19*sun+warm*(.085+oak*.145));
    }
 }`
export const exhibitionGlow=`
 if(studioP.x>59.06&&studioP.x<72.18&&studioP.z> -202.76&&studioP.z< -191.6&&
    studioP.y<9.97&&finish!=3.&&finish!=4.){
   float light=(.265+.382*(1.-dusk)*exp(-.153*(72.-studioP.x)));
   totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.883,.716)*light;
 }`
