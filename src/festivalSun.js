import {cut} from './festivalRig.js'

// The moving silhouette, the sky and the flare all see the same source.
// In the low angle under the crown the light is a second opening higher
// in the cloud ceiling. The key in the other shots stays near the horizon.
export const sundial=/* glsl */`
float sunlitNeedles(vec3 p) {
  vec2 coord=p.xz-vec2(5.5,0.)-p.y*campusSunDir.xz/campusSunDir.y;
  vec2 wind=normalize(campusSunDir.xz);
  vec2 uv=vec2(dot(coord,vec2(-wind.y,wind.x)),dot(coord,wind));
  // Break up the pools and penumbrae, keeping the plate stable in world space.
  float v=uv.x+5.5*(softNoise(uv*vec2(.079,.055))-.5);
  float gap=bell((v-20.)*.212)+.73*bell((v-29.)*.12)
           +.89*bell((v+19.)*.164)+.9*bell((v+32.)*.294);
  float channel=softNoise(vec2(uv.x*.87,uv.y*.091)+vec2(.3,12.));
  float wedge=bell((uv.y*.088-v*.061))*.52;
  return clamp(gap*(.45+channel*.74)+wedge,.0,1.);
}
float underTree(vec3 p) {
  vec3 a=p-vec3(5.5,0.,0.);
  float edge=length(vec2(a.x,max(.0,abs(a.z)-31.)));
  return (1.-smoothstep(26.,36.,edge))*smoothstep(-.61,.0,p.y)*(1.-smoothstep(56.,94.,p.y));
}

vec3 lightOpening() {
  float t=show.x;
  if(t>=${cut.vault} && t<${cut.sky})return normalize(vec3(1.,1.33,-.24));
  if(t>=${cut.sky})return normalize(vec3(1.,mix(.26,.114,wsDusk),.382));
  return normalize(vec3(1.,mix(.34,.193,wsDusk),.193));
}`

// Integrate visibility towards the projected opening. The depth texture
// includes the moving branches, thrown stones and the alpha-tested needles.
// Store angular coverage instead of light, so the receiving surface and
// its distance can be considered at full resolution in the film pass.
export const eclipse=/* glsl */`
void sunFan() {
  vec3 axis=lightOpening()*mat3(camWorld);
  if(axis.z>=-.18){gl_FragColor=vec4(0.);return;}
  vec2 sun=.5-.5*axis.xy/(axis.z*projection.xy);
  vec2 toSun=sun-vUv;
  float sep=length(toSun*projection.xy);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  float vis=0.,weight=0.,rim=0.;
  for(int i=0;i<44;i++){
    float u=(float(i)+jitter)/44.;
    vec2 uv=vUv+toSun*u;
    vec2 e=min(uv,1.-uv);
    float frame=smoothstep(.001,.036,min(e.x,e.y));
    float sky=step(.9999999,texture2D(depthMap,uv).x)*frame;
    float w=.35+u*u;
    vis+=sky*w;
    weight+=w;
    rim+=sky*(1.-smoothstep(.0,.027,u*sep));
  }
  float face=smoothstep(.19,.68,-axis.z);
  float falloff=face*exp(-3.54*sep);
  gl_FragColor=vec4(sqrt(vis/weight*falloff),sqrt(min(1.,rim*.28)*falloff),0.,.5);
}`
