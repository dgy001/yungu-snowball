import * as T from 'three'
import {rect,disc,slab} from './southPlan.js'

// Batched flat-shaded extrusions. The large shapes read the same loops as
// the collision index. Separate detail batches keep fine rails and window
// reveals off the draw list when playing on the main campus.
export function siteMesh(scene,grain,evening) {
  const batches=new Map()
  const materials=new Map()
  function material(kind) {
    if(materials.has(kind))return materials.get(kind)
    const pane=kind==='window', frost=kind==='screen', glow=kind==='lamp'
    const mat=new T.MeshStandardMaterial({
      vertexColors:true,side:T.DoubleSide,metalness:pane?.38:.045,
      roughness:pane?.215:.78,envMapIntensity:pane?1.48:.6,
      transparent:frost,opacity:frost?.36:1,depthWrite:!frost,
      emissive:glow?0xffdda4:0x000000,emissiveIntensity:glow?.76:0,
    })
    mat.customProgramCacheKey=()=> 'south/'+kind
    mat.onBeforeCompile=shader=>{
      shader.uniforms.siteGrain={value:grain}
      shader.uniforms.night=evening
      shader.vertexShader='varying vec3 sitePoint;\n'+shader.vertexShader
        .replace('#include <begin_vertex>','#include <begin_vertex>\n sitePoint=position;')
      shader.fragmentShader='varying vec3 sitePoint;uniform sampler2D siteGrain;uniform float night;\n'+shader.fragmentShader
        .replace('#include <color_fragment>',`#include <color_fragment>
          vec3 pos=sitePoint;
          vec2 grainP=pos.xz*.89+vec2(pos.y*.73,pos.y*.12);
          float fine=texture2D(siteGrain,grainP).r;
          diffuseColor.rgb*=.887+.22*fine;
          ${kind==='stone'?`
          vec2 gap=abs(fract(pos.xz*.925)-.5);
          diffuseColor.rgb*=.98-.16*smoothstep(.483,.498,max(gap.x,gap.y));
          `:''}
          ${kind==='boards'?`
          vec2 uv=mat2(.887,-.462,.462,.887)*(pos.xz-vec2(71.,-422.));
          float plank=floor(uv.y*5.25);
          float seam=abs(fract(uv.y*5.25)-.5);
          float join=abs(fract(uv.x*.317+plank*.337)-.5);
          float annual=texture2D(siteGrain,vec2(uv.x*.265,uv.y*10.)).r;
          diffuseColor.rgb*=.88+.17*annual+.049*sin(plank*33.)-.24*smoothstep(.437,.497,seam)-.17*smoothstep(.495,.5,join);
          `:''}
          ${kind==='grass'?`
          float drift=texture2D(siteGrain,grainP*.058).r;
          float frost=smoothstep(.298,.68,drift+.16*(fine-.5));
          diffuseColor.rgb=mix(diffuseColor.rgb*(.66+.43*fine),vec3(.724,.79,.843),.88*frost);
          `:''}
          ${kind==='paving'?`
          float drift=texture2D(siteGrain,grainP*.045).r;
          float frost=smoothstep(.475,.823,drift+.22*(fine-.5));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.829,.89),.36*frost);
          `:''}
          ${kind==='coil'?`
          float t=pos.y*13.1;
          diffuseColor.rgb*=.74+.24*cos(6.283*t)*(1.-smoothstep(.18,.7,fwidth(t)));
          `:''}
          ${kind==='city'?`
          float vertical = fract((pos.x+pos.z)*.33);
          diffuseColor.rgb*=.81+.42*smoothstep(.05,.08,vertical);
          `:''}
          ${pane?`
          float part=fract(pos.y/4.2);
          float blind=(sin(pos.y*88.)*.5+.5)*smoothstep(.5,.82,part);
          diffuseColor.rgb*=.55+.6*part+.25*blind;
          `:''}`)
        .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
          ${kind==='city'?`
          float room=sin(dot(floor(pos.xz*.16),vec2(12.134,7.189))+floor(pos.y/3.72)*14.51);
          totalEmissiveRadiance+=night*vec3(.57,.31,.146)*smoothstep(.78,.83,room);
          `:''}
          ${pane?`
          float s=sin(dot(floor(pos.xz*.22),vec2(11.2,62.)))+sin(floor(pos.y/4.2)*3.236);
          float lamp=smoothstep(.27,.66,s);
          totalEmissiveRadiance+=mix(vec3(.044,.069,.087),vec3(.58,.333,.157),lamp*night)*(.31+.9*part);
          `:'totalEmissiveRadiance+=diffuseColor.rgb*(.042+.027*night);'}`)
    }
    materials.set(kind,mat)
    return mat
  }
  function group(pts,kind,detail){
    const [x,z]=pts[0], size=detail?58:115
    const key=[kind,Math.floor(x/size),Math.floor(z/size),+detail].join('/')
    if(!batches.has(key))batches.set(key,{kind,detail,xyz:[],rgb:[]})
    return batches.get(key)
  }
  const colours=new Map()
  function paint(color){
    if(!colours.has(color))colours.set(color,new T.Color(color))
    return colours.get(color)
  }
  function vertex(batch,p,y,col,w=1) {
    batch.xyz.push(p[0],y,p[1])
    batch.rgb.push(col.r*w,col.g*w,col.b*w)
  }
  function quad(batch,a,b,y,h,k,l,tone){
    const col=paint(tone)
    for(const [p,v,w]of [[a,y,.71],[a,h,1],[b,l,1],[a,y,.71],[b,l,1],[b,k,.71]])vertex(batch,p,v,col,w)
  }
  function sheet(batch,pts,y,tone,down=false){
    const c=paint(tone)
    const triangles=pts.length===4?[[0,1,2],[0,2,3]]:T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[])
    for(const [i,j,k]of triangles){
      const a=pts[i],b=pts[j],d=pts[k]
      const flip=((b[0]-a[0])*(d[1]-a[1])>(b[1]-a[1])*(d[0]-a[0]))!==down
      vertex(batch,a,y,c);vertex(batch,flip?d:b,y,c);vertex(batch,flip?b:d,y,c)
    }
  }
  function solid(pts,y,h,tone,top=tone,side='wall',detail=false,under=tone) {
    const b=group(pts,side,detail)
    sheet(b,pts,h,top)
    if(h-y>.032&&y>.03)sheet(b,pts,y,under,true)
    if(h-y>.009)for(let i=0;i<pts.length;i++)quad(b,pts[i],pts[(i+1)%pts.length],y,h,y,h,tone)
  }
  const line=(a,b,w,y,h,tone,detail=false,side='wall')=>solid(rect(a,b,w),y,h,tone,tone,side,detail)
  const pole=(p,y,h,r,tone,detail=false)=>solid(disc(p,r,8),y,h,tone,tone,'wall',detail)
  const box=(p,w,d,y,h,c,a=0,detail=false)=>solid(slab(p,w,d,a),y,h,c,c,'wall',detail)
  const path=(pts,w,y,h,color,detail=false)=>{
    for(let i=1;i<pts.length;i++)line(pts[i-1],pts[i],w,y,h,color,detail)
  }
  function build(){
    for(const {kind,detail,xyz,rgb} of batches.values()){
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
      geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
      geo.computeVertexNormals()
      geo.computeBoundingSphere()
      const mesh=new T.Mesh(geo,material(kind))
      mesh.name='Campus · '+kind
      mesh.castShadow=kind!=='paving'&&kind!=='grass'&&kind!=='screen'&&kind!=='lamp'
      mesh.receiveShadow=kind!=='lamp'
      mesh.userData.range=detail?93:442
      scene.add(mesh)
    }
    batches.clear()
  }
  return {solid,line,pole,box,path,build}
}

// A physical sign, including both mounting and text plane. angle gives
// the direction of its outward normal in X,Z coordinates.
export function enamel(scene,p,y,angle,w,h,paint){
  const image=document.createElement('canvas')
  image.width=Math.max(320,Math.min(1536,Math.round(w*225)))
  image.height=Math.max(110,Math.round(image.width*h/w))
  const ctx=image.getContext('2d')
  ctx.scale(image.width/w,image.height/h)
  paint(ctx,w,h)
  const tex=new T.CanvasTexture(image)
  tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
  const material=new T.MeshStandardMaterial({map:tex,emissiveMap:tex,emissive:0xcfcfcf,roughness:.67,transparent:true,alphaTest:.36})
  const sign=new T.Mesh(new T.PlaneGeometry(w,h),material)
  sign.name='Campus · enamel'
  sign.userData.range=Math.min(385,Math.max(68,36*Math.max(w,h)))
  sign.rotation.y=Math.PI/2-angle
  sign.position.set(p[0],y,p[1])
  scene.add(sign)
  return sign
}
export function plaque(scene,p,y,angle,w,h,text,sub,background='#204657',ink='#fff4dc'){
  return enamel(scene,p,y,angle,w,h,(ctx,w,h)=>{
    ctx.scale(.01,.01);w*=100;h*=100
    ctx.fillStyle=background;ctx.fillRect(0,0,w,h)
    ctx.fillStyle=ink;ctx.textAlign='center';ctx.textBaseline='middle'
    const font=' "PingFang SC","Microsoft YaHei",sans-serif'
    ctx.font='600 '+(h*(sub?.505:.62))+'px'+font
    ctx.fillText(text,w/2,h*(sub?.394:.513),w*.94)
    if(sub){
      ctx.fillStyle='#f6c678';ctx.font='600 '+h*.164+'px Arial,'+font
      ctx.fillText(sub,w/2,h*.793,w*.9)
    }
  })
}

// World-space bounds include the rotated signs and every tree instance.
// Apply the same slab test as the main school, independently of the sun.
// A sign facing away from the player has no back surface or cast shadow.
export function siteVisibility(site,shadeLayer) {
  const objects=[]
  site.updateWorldMatrix(true,true)
  site.traverse(m=>{
    if(!m.isMesh)return
    const box=new T.Box3().setFromObject(m)
    const normal=m.isInstancedMesh||!(m.geometry instanceof T.PlaneGeometry)?null:
      new T.Vector3(0,0,1).transformDirection(m.matrixWorld)
    objects.push({m,box,normal,centre:box.getCenter(new T.Vector3()),casts:m.castShadow})
  })
  const delta=new T.Vector3()
  return (eye,view,sun,hidden)=>{
    for(const {m,box,normal,centre,casts} of objects){
      const near=!m.userData.range||box.distanceToPoint(eye)<m.userData.range
      const seen=near&&view.intersectsBox(box)&&
        (!normal||normal.dot(delta.subVectors(eye,centre))>0)&&!(hidden&&hidden(box))
      m.castShadow=casts&&sun.intersectsBox(box)
      m.visible=seen||m.castShadow
      m.layers.set(seen?0:shadeLayer)
    }
  }
}
