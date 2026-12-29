// Only two reading floors and the north stretch of window seats. Use
// coordinates of opaque surfaces rather than projecting a light through glass.
export const libraryLight=`
 if((story==1.||story==2.)&&wp.z> -123.482&&wp.z< -97.93&&wp.x>29.65&&wp.x<67.41){
   bool glazingRun=wp.z < -116.31 && wp.x>51.14;
   bool lowerStacks=story==1. && wp.z > -114.32 && wp.x>34.12;
   bool mainStacks=story==2. && wp.z> -113.9 && wp.z< -102.67;
   bool bridge=wp.z<= -113.89 && wp.z>= -116.31 && wp.x>51.14;
   if(glazingRun||lowerStacks||mainStacks||bridge) {
     float vellum=.883+.158*rep+.083*tone.r;
     float windowFill=glazingRun?exp(-.41*abs(wp.z+123.48))*(1.-dusk):0.;
     float edgeGlow=lowerStacks?exp(-.66*max(0.,-wp.z-99.03)):0.;
     float lightPath=lowerStacks?exp(-abs(wp.x-63.74)*.48):0.;
     vec3 ref=vec3(1.,.801,.56);
     if((deck||kind==14.)&&ns.y>.72&&abs(delta)<.1){
        // A soft warm linoleum around the shelves rolls into the darker
        // ginger strip beside the tall panes. Avoid blue floor-grid seams.
        vec3 cork=mix(vec3(.643,.547,.422),vec3(.53,.209,.047),float(glazingRun)*smoothstep(.04,1.74,-wp.z-116.31));
        if(bridge)cork=vec3(.504,.338,.173);
        vec3 grain=texture2D(grainTex,wp.xz*vec2(.178,.692)).rgb;
        base=cork*(.91+.159*grain.g)*vellum*contact;
        base*=vec3(1.,.998,.977)*(.863+.16*power+.08*sampleLight.g);
        nDelta*=.043;rug=.53;
        totalEmissiveRadiance=base*(vec3(.429,.393,.352)+vec3(.53,.658,.87)*windowFill+ref*(.251*power+.44*edgeGlow+.156*lightPath));
        // Narrow, diffused sheen from the actual continuous window bank.
        float graze=1.-max(0.,dot(ns,normalize(cameraPosition-wp)));
        float mullion=smoothstep(.0,.28,abs(mod(wp.x-50.84,2.8)-1.4));
        totalEmissiveRadiance+=vec3(.154,.165,.19)*windowFill*graze*(.455+.545*mullion)*contact;
     }else if((deck||kind==14.||matteWall)&&ns.y<-.83&&delta>3.91){
        vec3 lin=glazingRun?vec3(.19,.126,.063):vec3(.237,.211,.175);
        float fadeAtDoor=smoothstep(0.,1.42,min(wp.x-(story==1.?34.12:29.65),67.41-wp.x));
        float reveal=1.-smoothstep(.10,1.12,wp.z+102.67);
        fadeAtDoor*=story==2.?reveal:1.;
        base=mix(base,lin*(.862+.216*rep),fadeAtDoor);nDelta*=.11;
        totalEmissiveRadiance=base*(.215+.18*power+.17*sampleLight.g);
        rug=.91;
     }else if(matteWall&&wa.y<.26&&delta>.03){
        base*=vec3(1.,.956,.886)*(.82+.185*smoothstep(.1,1.65,delta));
        totalEmissiveRadiance+=base*ref*(.263+.411*edgeGlow+.107*lightPath)*contact;
     }
   }
 }
`
export const libraryBounce=`
 if(studioP.x>29.6&&studioP.x<67.49&&studioP.z> -123.49&&studioP.z< -97.9&&
    studioP.y>5.74&&studioP.y<14.22&&(studioP.x>51.1||studioP.z> -114.32)){
    float h=studioP.y-(studioP.y>9.95?10.1:5.8);
    float wallWash=studioP.y<9.8?exp(-1.32*abs(studioP.z+98.50)):0.;
    float along=exp(-1.03*abs(studioP.x-63.90));
    float stacks=1.-smoothstep(2.64,3.18,h);
    if(finish!=3.&&finish!=4.){
      float amber=wallWash*(.42+.95*smoothstep(.3,2.49,h))+.201*along;
      vec3 brass=vec3(1.,.682,.309);
      diffuseColor.rgb*=mix(vec3(.94,.895,.806),vec3(1.05,.982,.89),stacks);
      totalEmissiveRadiance+=diffuseColor.rgb*brass*stacks*(.361+amber);
      if(h>3.08)totalEmissiveRadiance+=diffuseColor.rgb*vec3(.171,.117,.065);
    }
 }
`

// The reading room slab is also present in the separate survey mesh. It
// has no baked classroom light tile. Finish both exports identically,
// after the gallery lighting pass and before contact shadows are drawn.
export const readingFloor=`
 if(deck&&wp.y>5.74&&wp.y<5.863&&ns.y>.84&&wp.x>34.69&&wp.x<58.42&&wp.z> -116.73&&wp.z< -98.15){
   float t=exp(-.49*abs(wp.z+98.47));
   float line=mod(wp.x-36.673,3.61);
   float wash=exp(-1.25*pow(abs(line-1.805),2.));
   float d=min(wp.z+116.73,58.42-wp.x);
   float lit=.836+.127*wash+.217*t+.094*smoothstep(-114.,-106.,wp.z);
   vec3 warm=vec3(.646,.559,.423)*(.915+.148*rep)*lit;
   float edge=smoothstep(0.,.81,d)*smoothstep(34.69,35.04,wp.x);
   base=mix(base,warm,edge);
   totalEmissiveRadiance=mix(totalEmissiveRadiance,warm*vec3(1.57,1.33,1.044)*(.832+.221*access),edge);
   nDelta*=.19;rug=.48;
 }
`
