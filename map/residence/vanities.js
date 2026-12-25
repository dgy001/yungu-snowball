import * as T from 'three'
import {cabinets} from './vanityPlan.js'
import photos from './vanities.webp'

// One inward-facing, first-hit panorama per room, cast from its own mesh.
// A room-sized proxy corrects the view from a child's eye or a jump without
// reflecting another floor or requiring twelve extra camera passes.
function mirrorGlass(group){
  const sheet=new T.TextureLoader().load(photos)
  sheet.colorSpace=T.SRGBColorSpace
  sheet.anisotropy=4
  sheet.flipY=false
  const plane=new T.PlaneGeometry()
  const depth=[]
  const m=new T.ShaderMaterial({
    uniforms:{views:{value:sheet}},
    vertexShader:`
      attribute float deep;
      varying vec2 coords,extent;
      varying vec3 ray;
      varying vec2 tile;
      varying float rear;
      void main(){
        mat4 local=modelMatrix*instanceMatrix;
        vec4 p=local*vec4(position,1.);
        vec3 v=p.xyz-cameraPosition;
        vec3 u=normalize(local[0].xyz),n=normalize(local[2].xyz);
        ray=vec3(dot(v,u),v.y,-dot(v,n));
        coords=uv-.5;
        extent=vec2(length(local[0].xyz),length(local[1].xyz));
        float id=float(gl_InstanceID);
        tile=vec2(mod(id,4.),floor(id*.25));
        rear=deep;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D views;
      varying vec2 coords,extent,tile;
      varying vec3 ray;
      varying float rear;
      void main(){
        vec2 p=coords*extent+vec2(0.,.0445);
        vec3 v=normalize(ray);
        vec2 bound=vec2(extent.x*.5+.033,v.y>0.?1.017:1.648);
        vec2 wall=(bound-sign(v.xy)*p)/max(abs(v.xy),vec2(.0001));
        float t=min(min(wall.x,wall.y),rear/max(.0001,v.z));
        vec2 dir=atan(p+t*v.xy,vec2(max(t*v.z-.087,.018)))*vec2(1.,-1.);
        vec2 uv=clamp(.5+dir/3.124,vec2(.012),vec2(.988));
        vec3 reflected=texture2D(views,(tile+uv)/vec2(4.,3.)).rgb;
        vec2 border=(.5-abs(coords))*extent;
        float edge=min(border.x,border.y);
        float seam=abs(fract((coords.x+.5)*4.+.5)-.5)*extent.x*.25;
        float aa=max(fwidth(seam)*.61,.0005);
        float joint=1.-smoothstep(.002-aa,.003+aa,seam);
        reflected=reflected*vec3(.933,.975,1.01)+vec3(.021,.027,.029);
        reflected+=vec3(.179,.156,.122)*exp(-65.*edge);
        reflected=mix(reflected,vec3(.162,.137,.105),joint*.78);
        gl_FragColor=vec4(reflected,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const glass=new T.InstancedMesh(plane,m,cabinets.length)
  const object=new T.Object3D()
  for(const [i,[x,z,q,w,[a,b,u,v]]]of cabinets.entries()){
    const s=Math.sin(q),c=Math.cos(q)
    depth.push(((a+u)/2-x)*s+((b+v)/2-z)*c)
    object.position.set(x+.006*s,6.8565,z+.006*c)
    object.scale.set(w-.006,.822,1)
    object.rotation.y=q
    object.updateMatrix()
    glass.setMatrixAt(i,object.matrix)
  }
  plane.setAttribute('deep',new T.InstancedBufferAttribute(Float32Array.from(depth),1))
  glass.name='Residence · local reflections'
  glass.computeBoundingSphere()
  group.add(glass)
}
const arch=new T.TubeGeometry(new T.CatmullRomCurve3([
  [0,.807,0],[0,.953,0],[0,.985,.02],[0,.991,.085],[0,.978,.119],[0,.944,.137],
].map(p=>new T.Vector3(...p))),15,.0128,9,false)

function bowlShape(){
  // Cross sections of a recessed ceramic bowl. The original white top
  // remains below the lip, with a drain at its lowest visible point.
  const pts=[],index=[],col=[],steps=40
  const rows=[[.974,.802,'#afa998'],[1,.816,'#e4e2d7'],[.988,.838,'#f6f2e6'],[.936,.844,'#ffffff'],
              [.893,.841,'#e8e9e0'],[.848,.832,'#a9afad'],[.72,.82,'#cad1cd'],[.56,.811,'#f5f6f1'],[0,.806,'#d2d7cf']]
  for(const [j,[s,y,c]]of rows.entries()){
    const colour=new T.Color(c)
    for(let i=0;i<steps;i++){
      const a=i*Math.PI*2/steps
      const soft=t=>Math.sign(t)*Math.sqrt(Math.abs(t))
      pts.push(.281*s*soft(Math.cos(a)),y,.157*s*soft(Math.sin(a)))
      col.push(...colour.toArray())
      const k=i+steps*j,l=j*steps+(i+1)%steps
      if(j)index.push(k-steps,l,k,l-steps,l,k-steps)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setIndex(index)
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  geo.computeVertexNormals()
  return geo
}
const porcelain=bowlShape()
export function vanities(group,{part,origin,unit,round,tube,satin,lit}){
  mirrorGlass(group)
  const china=new T.MeshStandardMaterial({vertexColors:true,roughness:.22,emissive:0x453e34,side:T.DoubleSide})
  const chrome=new T.MeshStandardMaterial({roughness:.18,metalness:.34,emissive:0x241d13})
  const hues=['#496c78','#c66d48','#637c5a','#b5a893','#77989c','#615d7b']
  for(const [i,[x,z,q,w]] of cabinets.entries()){
    origin(x,5.16,z,-q)
    const metal='#d8d5cb'
    part(unit,'#a89d86',0,1.258,.004,w-.038,.014,.024,0,0,0,satin)
    part(unit,'#fff3d7',0,1.249,.004,w-.057,.008,.014,0,0,0,lit)
    part(unit,'#513d29',0,.731,.341,w-.063,.031,.016)
    for(const s of [-1,1]){
      const a=s*w*.25
      part(porcelain,'#ffffff',a,0,.18,1,1,1,0,0,0,china)
      part(tube,'#75787a',a,.809,.178,.032,.006,.032,0,0,0,satin)
      part(tube,metal,a,.814,.178,.023,.004,.023,0,0,0,chrome)
      part(tube,'#8a8883',a,.807,.013,.033,.014,.033,0,0,0,chrome)
      part(arch,metal,a,0,.014,1,1,1,0,0,0,chrome)
      part(tube,'#958f87',a,.943,.151,.016,.012,.016,0,0,0,chrome)
      part(tube,metal,a+s*.014,.92,.013,.021,.055,.021,0,0,Math.PI/2,chrome)
      part(round,metal,a+s*.038,.953,.027,.013,.078,.015,0,.29,0,chrome)
    }
    // A soap pump, beaker and one or two brushes stay off the tap axes.
    const s=i%2?1:-1
    const colour=hues[i%hues.length]
    part(round,colour,-s*.065,.872,.147,.081,.141,.079,0,0,0,satin)
    part(unit,'#e3dbbf',-s*.065,.877,.187,.055,.055,.002)
    part(tube,'#323643',-s*.065,.955,.147,.017,.037,.017)
    part(round,'#343439',-s*.065,.977,.164,.018,.012,.061)
    part(tube,'#e1dfcd',s*.066,.863,.112,.043,.122,.043,0,0,0,satin)
    part(tube,'#5b625e',s*.066,.925,.112,.039,.002,.039)
    for(let j=0;j<=((i+1)%2);j++){
      const t=j?1:-1
      part(tube,j?'#678da7':'#82a899',s*.066+t*.023,.968,.119,.005,.107,.005,0,0,-t*.24)
      part(round,'#eae9e4',s*.066+t*.037,1.022,.119,.013,.024,.011,0,0,-t*.24)
    }
  }
}
