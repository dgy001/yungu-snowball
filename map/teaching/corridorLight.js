// Confine the warm uplighting and floor sheen to the same soffit. No
// rendered reflection texture or sampled scenery on the opposite wall.
export const corridorLight=`
 if(story>=1.&&wp.x>84.2&&wp.x<134.5&&abs(wp.z+(story==1.?80.9:75.5))<2.7){
   float gz=wp.z+(story==1.?80.9:75.5);
   float fade=smoothstep(84.2,85.,wp.x)*(1.-smoothstep(133.7,134.5,wp.x));
   if((deck||kind==14.)&&ns.y>.82&&abs(delta)<.146) {
      float mask=fade*(1.-smoothstep(2.2,2.68,abs(gz)));
      float strip=abs(mod(wp.x-84.898+1.425,2.8504)-1.425);
      float lit=exp(-.97*strip*strip-.79*pow(abs(abs(gz)-1.193),2.));
      float returnLight=pow(.5+.5*cos((wp.x-109.525)*.748),4.);
      float recess=1.-.25*returnLight*smoothstep(1.,2.49,-gz);
      vec3 ceramic=vec3(.611,.55,.453)*(.883+.103*rep+.054*tone);
      float edge=.76+.24*smoothstep(.0,.895,2.59-abs(gz));
      base=mix(base,ceramic,mask*.72)*mix(1.,edge*recess,mask);
      rug=mix(rug,.395,mask);
      totalEmissiveRadiance*=mix(vec3(1.),vec3(.94,.887,.819)*recess*edge,mask);
      totalEmissiveRadiance+=vec3(.126,.111,.085)*lit*mask*contact;
   }else if(matteWall&&wa.y<.2&&delta>.11&&delta<3.24){
      float bounce=smoothstep(.12,2.18,delta)*fade;
      totalEmissiveRadiance+=base*vec3(.098,.062,.015)*bounce;
   }
 }
`
