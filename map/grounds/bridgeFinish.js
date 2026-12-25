import * as T from 'three'
import { fins } from './footbridge.js'

// A narrow chamfer catches the sky on both sides. Keep the entire curved
// run in one instanced draw, with darker feet and a powder-coated cap.
export function installFins(scene){
  const profile=new T.Shape()
  const u=.033,v=.026,r=.004
  profile.moveTo(-u+r,-v)
  for(const [x,y] of [[u-r,-v],[u,-v+r],[u,v-r],[u-r,v],[-u+r,v],[-u,v-r],[-u,-v+r]])profile.lineTo(x,y)
  profile.closePath()
  const geo=new T.ExtrudeGeometry(profile,{bevelEnabled:false,depth:1.499,steps:1})
  geo.rotateX(-Math.PI/2)
  const pos=geo.getAttribute('position'), rgb=new Float32Array(pos.count*3)
  for(let i=0;i<pos.count;i++){
    const y=pos.getY(i)
    const paint=new T.Color(y>1.38?0xf5eeda:0xd4cab2)
    paint.multiplyScalar(y<.06?.64:1).toArray(rgb,3*i)
  }
  geo.setAttribute('color',new T.BufferAttribute(rgb,3))
  const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.472,metalness:.085,emissive:0x3d3528})
  const row=new T.InstancedMesh(geo,finish,fins.length)
  const m=new T.Matrix4()
  fins.forEach(([x,y,z,angle],i)=>{
    row.setMatrixAt(i,m.makeRotationY(angle).setPosition(x,y-.019,z))
  })
  row.name='River walkway · enamel blades'
  row.castShadow=row.receiveShadow=true
  scene.add(row)
}

export const bridgeFinish=`
 if(orig==126.&&wp.z< -219.82&&wp.z> -240.28&&wp.x>89.24&&wp.x<144.11&&wp.y<2.69) {
   if(kind==12.&&surfaceUV.x>8.){
     float l=surfaceUV.x-10.;
     float v=surfaceUV.y;
     float n=l/.156;
     float bw=fwidth(n), d=abs(fract(n+.5)-.5);
     float cut=(1.-smoothstep(.006,.023+bw*.61,d))*(1.-smoothstep(.16,.61,bw));
     float plank=hash(vec2(17.,floor(n)));
     float warp=texture2D(grainTex,vec2(v*.153,n*.196)).r;
     float grain=texture2D(grainTex,vec2(v*.434,n*1.12)).r;
     float grime=.965-.18*exp(-17.*(1.-abs(v)));
     float tint=(.907+.16*plank)*(.715+.311*warp+.218*grain);
     base=vec3(.47,.211,.109)*tint*(1.-.71*cut)*grime;
     totalEmissiveRadiance=base*.098;
     access=.984;
     nDelta=vec2(.105*(warp-.48),.083*(grain-.48));
     rug=.56+.11*grain+.12*cut;
     frost=.016+.65*smoothstep(.788,.988,abs(v))*smoothstep(.45,.72,coverNoise);
   }
   if(kind==15.&&pigment.g>.106&&pigment.b<.139) {
     base=vec3(.697,.641,.511)*(.896+.115*rep);
     access=.942;metal=.199;rug=.374;nDelta*=.045;
     totalEmissiveRadiance=base*.054;
     frost=.3*frost;
   }
 }
`
