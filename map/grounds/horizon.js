import { retainLandscape } from './outerRoads.js'
import * as T from 'three'
import file from './skyline.bin'

// Paving, kerbs, road paint, lamp assemblies, the retained background blocks
// and the eleven separate hill meshes are kept in the coordinates of the model.
// These are outside the pitch. Moving the camera does not move the horizon.
const palette = {
  223:0xd5d7d8,325:0x445e61,798:0x8a6051,815:0xfff4dd,864:0x436477,866:0xb7b1a3,
  867:0x505962,873:0x767d59,879:0xb0afa6,881:0x4e6548,882:0xd9ded9,883:0xdeac38,
  888:0x808b8d,893:0xc4c6bd,1190:0x3a525f,
}
export async function horizon(scene, grain, dusk) {
  const stream = new Blob([file]).stream().pipeThrough(new DecompressionStream('gzip'))
  const raw = await new Response(stream).arrayBuffer()
  const view = new DataView(raw)
  const blocks = []
  let size=0
  for (let offset=0;offset<raw.byteLength;) {
    const id=view.getUint32(offset,true)
    const count=view.getUint32(offset+4,true)*3
    if (!palette[id]) throw Error('Unknown landscape surface '+id)
    const p=new Float32Array(raw,offset+8,count*3)
    // Snow and both branches now share the same shoreline. The archived
    // channel, its green side faces and the former far-bank walk overlap it.
    if(id!==864 && id!==881){
      const keep=retainLandscape(id,p)
      blocks.push({id,p:keep,count:keep.length/3})
      size+=keep.length/3
    }
    offset+=8+count*12
  }
  const geometry = new T.BufferGeometry(), xyz=new Float32Array(size*3),
    rgb=new Float32Array(size*3), kind = new Uint16Array(size)
  let j=0
  for(const {p,count,id} of blocks){
    const c=new T.Color(palette[id])
    xyz.set(p,j*3)
    kind.fill(id,j,j+count)
    for(let i=0;i<count;i++) c.toArray(rgb,(i+j)*3)
    j+=count
  }
  geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
  geometry.setAttribute('color',new T.BufferAttribute(rgb,3))
  geometry.setAttribute('kind',new T.BufferAttribute(kind,1))
  geometry.computeVertexNormals()
  const material=new T.ShaderMaterial({
    uniforms:{dusk,grain:{value:grain},mist:{value:scene.fog.color}},
    vertexColors:true,side:T.DoubleSide,
    vertexShader:`
    attribute float kind;
    varying vec3 albedo,point,face;
    varying float what;
    void main(){
      vec3 view=(modelViewMatrix*vec4(position,1.)).xyz;
      albedo=color; point=position; face=normal; what=kind;
      // Preserve the apparent angle of real hills beyond the 690m play camera.
      if(kind==325.)view*=min(1.,592./max(.001,length(view)));
      gl_Position=projectionMatrix*vec4(view,1.);
    }`,
    fragmentShader:`
    uniform float dusk;
    uniform vec3 mist;
    uniform sampler2D grain;
    varying vec3 albedo,point,face;
    varying float what;
    void main(){
      vec3 p=point;
      float d=distance(cameraPosition,p);
      vec3 n=normalize(face)*(gl_FrontFacing?1.:-1.);
      float key=max(0.,dot(n,normalize(mix(vec3(1.,.86,-.52),vec3(1.,.46,.39),dusk))));
      float id=floor(what+.5);
      float textureGrain=texture2D(grain,p.xz*.87+p.y*.09).x-.5;
      vec3 tint=vec3(.61,.76,.94)*(1.-.38*dusk)+mix(vec3(1.05,.83,.61),vec3(1.36,.63,.29),dusk)*key;
      vec3 col=albedo*tint*(.91+textureGrain*.48);
      float haze=1.-exp(-pow(d*(.00235+.00054*dusk),2.));
      if(id==325.){
        vec2 q=vec2(p.x*.86+p.z*.48,p.y*.38-p.z*.82);
        float trees=texture2D(grain,q*.014).r+.55*texture2D(grain,q*.072).g;
        vec3 rock=mix(vec3(.040,.082,.076),vec3(.12,.16,.148),clamp(key*.7+trees-.71,0.,1.));
        col=rock*tint+vec3(.03,.053,.078)*(.91+trees*.49);
        haze=min(.80,.17+.56*smoothstep(290.,1060.,d)+.164*(1.-smoothstep(1.,66.,p.y)));
        haze=mix(haze,.90,dusk*.24);
      }else if(id==815.){
        col=vec3(1.,.94,.81)*(1.+1.1*dusk);
      }else if(id==1190.){
        col+=vec3(.04,.052,.065)*(.7+.22*cos(p.y*7.));
      }else if(id==867.||id==879.||id==873.){
        float drift=texture2D(grain,p.xz*.048).r;
        float amount=id==867.?.073:id==873.?.49:.26;
        col=mix(col,vec3(.73,.80,.82)*tint,amount*smoothstep(.39,.7,drift+.24*textureGrain));
      }
      gl_FragColor=vec4(mix(col,mist,haze),1.);
      #include <colorspace_fragment>
    }`,
  })
  const surroundings=new T.Mesh(geometry,material)
  surroundings.name='Perimeter survey'
  scene.add(surroundings)
  // The lower hemisphere of the lighting HDRI is a blurred mirror. Limit it
  // to reflections, then grade the camera horizon to match the ground mist.
  const air=new T.Mesh(new T.SphereGeometry(676,40,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,transparent:true,uniforms:{mist:{value:scene.fog.color},dusk},
    vertexShader:`
      varying float y;
      void main(){
        y=position.y/676.;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }`,
    fragmentShader:`
      uniform vec3 mist;
      uniform float dusk;
      varying float y;
      void main(){
        float fade=1.-smoothstep(-.02,.17,y);
        gl_FragColor=vec4(mist,fade*(1.-.15*dusk*smoothstep(0.,.04,y)));
        #include <colorspace_fragment>
      }`
  }))
  air.name='Aerial perspective'
  air.frustumCulled=false
  air.renderOrder=-100
  scene.add(air)
}
