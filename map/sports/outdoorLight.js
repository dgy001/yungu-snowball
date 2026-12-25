// Track straight and infield, filmed from the perimeter at 0:13, 0:17.
// Registration, dimensions and elevations are still those of lanes.bin.
export const trackPaint=`
 if(id==4.||id==1.||id==2.){
    float micro=(1.-smoothstep(2.8,9.,distance(wp,cameraPosition)))*(grit-.5);
    float textureLight=clamp(dot(paint,vec3(.27,.54,.19))-.462,-.21,.188);
    float wear=1.+.077*(chips.r-.5)+.16*micro+.68*textureLight;
    if(id==2.){
       float pile=.5+.5*smoothstep(-.12,.12,cos(p.y*.864));
       groundColor=vec3(.156,.261,.045)*(.812+.183*pile)*wear;
       groundColor*=.38+.68*paint.g+.246*depthGrain+.136*chips.g;
    }else{
       vec3 surf=id==4.?vec3(.026,.103,.493):vec3(.009,.295,.683);
       groundColor=surf*wear*(.838+.341*paint.b+.08*(wind.b-.5));
    }
 }
`

export const canopyFinish=`
 if(wp.z> -7.&&wp.z<74.&&wp.x>63.&&wp.x<152.&&wp.y<11.48&&wp.y>-1.54){
   // Project into the rotated axes of the two steel canopies. The 4x5
   // floodlights are separate from the smaller fixtures along the road.
   vec2 bay=mat2(.992114,-.125338,.125338,.992114)*wp.xz;
   float off=bay.x<110.12?min(abs(bay.x-85.89),abs(bay.x-98.98)):min(abs(bay.x-121.47),abs(bay.x-135.81));
   float v=bay.y+.18;
   float dv=v-clamp(floor(v/10.742+.5),0.,4.)*10.742;
   float dd=off*off+dv*dv;
   if(kind==33.&&orig==126.&&wp.y< -1.19){
      float spot=exp(-.051*dd);
      float key=float(pigment.r>.14);
      bool foul=pigment.b<.257&&key<.5;
      vec3 mixcoat=foul?vec3(.051,.207,.147):key>.5?vec3(.121,.408,.211):vec3(.033,.152,.348);
      float slip=.92+.078*rep+.155*(chips.r-.25);
      float rubber=(hash(floor(wp.xz*252.))-.5)*(1.-smoothstep(.91,5.62,distance(wp,cameraPosition)));
      float flare=.49+.53*spot;
      base=mixcoat*slip*(1.+.205*rubber);
      totalEmissiveRadiance=base*(vec3(.26,.347,.412)+vec3(.376,.321,.271)*flare)*access;
      rug=.707;nDelta=(chips.xy-.5)*.179;frost=0.;
   }else if(wp.y>6.63&&bay.x>80.513&&bay.x<147.69&&bay.y> -9.88&&bay.y<52.8){
     if(kind==11.&&wp.y>8.86&&wp.y<9.31){
       totalEmissiveRadiance+=vec3(2.92,2.705,2.32);
     }else if(kind==15.||kind==4.||kind==0.||kind==2.){
       bool membrane=kind==0.&&pigment.r>.81;
       float lens=exp(-.297*dd);
       if(membrane&&ns.y<-.052){
         float soft=exp(-.042*dd);
         float weave=.962+.065*rep;
         base=vec3(.75,.746,.693)*weave;
         totalEmissiveRadiance=base*(vec3(.418,.413,.394)*(.961-.512*dusk)+vec3(.485,.409,.325)*(.27*soft+.89*lens));
         nDelta*=.061;rug=.852;
       }else if(!membrane){
         base=mix(base,vec3(.291,.342,.359)*(.884+.21*rep),.71);
         totalEmissiveRadiance+=base*vec3(.251,.261,.269)*(.64+lens);
         rug=.53;nDelta*=.167;
       }
     }
   }
 }
`
