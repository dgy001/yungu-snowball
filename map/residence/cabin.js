import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {banks} from './liftPlan.js'
import {residenceHeights} from './floors.js'
// The cabin is a close-up layer. Render through the aperture into the live
// landing, so a closed shaft always remains solid for the rest of the map.
export function makeCabin(r){
 const room=new T.Scene(),cam=new T.PerspectiveCamera(73,1,.015,8)
 room.add(new T.HemisphereLight(0xfff2db,0xdde1ef,1.55))
 const lamp=new T.PointLight(0xfff3df,3.2,3.8,1.4)
 lamp.position.set(0,1.95,-.82);room.add(lamp)
 const panels=[],leaves=[]
 function box(x,y,z,w,h,d,c){
   const g=new T.BoxGeometry(w,h,d).translate(x,y,z)
   const rgb=new T.Color(c),a=[]
   for(let i=0;i<24;i++)a.push(rgb.r,rgb.g,rgb.b)
   g.setAttribute('color',new T.Float32BufferAttribute(a,3))
   panels.push(g)
 }
 function bake(){
   const m=new T.Mesh(mergeGeometries(panels.splice(0)),new T.MeshPhongMaterial({vertexColors:true,shininess:26,specular:0x393531}))
   room.add(m);return m
 }
 const trim='#626160',ebony='#373938',oak='#bf9362'
 box(0,1.1,-1.56,1.42,2.22,.04,ebony)
 box(0,1.1,-1.525,1.22,2.2,.018,'#b9b3a7')
 box(0,1.37,-1.505,1.11,.95,.02,'#70868c')
 box(0,.006,-.77,1.42,.012,1.55,'#777570')
 box(0,.016,-.77,1.32,.009,1.44,'#d1c9ba')
 box(0,2.2,-.77,1.42,.042,1.55,'#f3ead8')
 box(0,.81,-1.45,1.26,.047,.047,trim)
 for(const s of [-1,1]){
   box(.707*s,1.1,-.77,.052,2.21,1.56,ebony)
   for(let j=0;j<7;j++)box(.678*s,1.13,-.114-.218*j,.014,2.106,.212,j%2?oak:'#b78e68')
   box(.61*s,.81,-.84,.044,.05,1.26,trim)
   for(const z of [-.34,-1.31])box(.647*s,.804,z,.081,.052,.046,trim)
   box(.55*s,1.09,-.009,.3,2.21,.064,'#b8b4ae')
   box(.407*s,1.06,-.002,.035,2.12,.118,trim)
   box(.44*s,2.164,-.77,.097,.026,1.424,'#fff5d6')
 }
 box(-.544,1.17,-.052,.124,.93,.032,ebony)
 for(let i=0;i<7;i++)box(-.544,1.4-.078*i,-.078,.042,.043,.022,i===0?'#e6b965':'#d9d3bf')
 box(0,2.153,0,1.42,.181,.14,'#95938d')
 box(0,.009,0,.85,.019,.139,trim)
 bake()
 for(const s of [-1,1]){
   box(.2*s,1.034,.008,.398,2.062,.037,'#bfbcb6')
   box(.005*s,1.034,.009,.009,2.05,.04,trim)
   leaves.push(bake())
 }
 return ({open,turn,inside})=>{
   leaves[0].position.x=-open*.403;leaves[1].position.x=open*.403
   cam.aspect=innerWidth/innerHeight
   cam.fov=cam.aspect<1?84:73;cam.updateProjectionMatrix()
   cam.position.set(0,.84+.018*Math.sin(inside*6.28),1.22-2.29*inside)
   cam.rotation.set(.125,-Math.PI*turn,0,'YXZ')
   r.autoClear=false
   r.clearDepth()
   r.render(room,cam)
   r.autoClear=true
 }
}

// Backlit wayfinding on the original headers. One atlas for both stair
// entrances and both landing indicators. No pillars across the doorways.
export function landingSigns(scene){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=1536
 const ctx=canvas.getContext('2d')
 const pieces=[]
 function sign(x,y,z,angle,w,h,row,text,accent){
   const top=row*100
   ctx.fillStyle='#203039';ctx.fillRect(0,top,1024,100)
   ctx.fillStyle=accent;ctx.fillRect(0,top,13,100)
   ctx.textAlign='center';ctx.font='bold 62px system-ui'
   ctx.save();ctx.translate(512,top+70);ctx.scale(1024*h/(100*w),1)
   ctx.fillText(text,0,0);ctx.restore()
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let j=0;j<4;j++)uv.setY(j,1-(top+2+96*(1-uv.getY(j)))/1536)
   g.rotateY(Math.PI/2-angle).translate(x,y,z);pieces.push(g)
 }
 for(const [f,y]of residenceHeights.entries()){
   for(const {x,z,angle}of banks){
     sign(x+Math.cos(angle)*.154,y+2.29,z+Math.sin(angle)*.154,angle,1.04,.187,f,'↕   电梯    '+(f+1)+' F','#ffda91')
   }
   const stairs=f?[[211.92,61.24,-1.591],[162.0,35.14,-.619]]:[[212.06,58.68,-1.591],[163.9,33.53,-.619]]
   for(const [x,z,a]of stairs)sign(x,y+2.29,z,a,1.26,.202,7+f,
     (f===6?'↓':f===0?'↑':'↑↓')+'   楼梯    '+(f+1)+' F','#c8f5eb')
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
 scene.add(new T.Mesh(mergeGeometries(pieces),new T.MeshBasicMaterial({map:tex})))
}
