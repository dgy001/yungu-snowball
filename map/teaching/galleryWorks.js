import * as T from 'three'
import {printRoom} from '../grounds/printRoom.js'
import {workCases,workH} from './worksPlan.js'
import {paints,exhibitInk} from './worksArt.js'
import {model} from './worksModels.js'
import {softShadow} from './venueFabric.js'

export function galleryWorks(fixtures){
 const paper=printRoom(768,2560,.47)
 exhibitInk(paper)
 const groups=workCases.map(([k,x,h,z,w,d])=>{
  const group=fixtures('Student work · '+k,(parts,root)=>{
    const {part,origin,unit,tube,satin,lit}=parts
    const print=paper.batch(root,'Work in progress')
    const theta=Math.PI*.5
    origin(x,h,z,-theta)
    const oak='#d5ab78',edge='#ad784d',dark=paints[k][2]
    const box=(c,a,b,r,l,v,u,m)=>part(unit,c,a,b,r,l,v,u,0,0,0,m)
    const printAt=(key,a,b,r,l,v)=>print.face(key,x+r,h+b,z-a,l,v,theta)
    // Wall, rebated plinth, plywood casework, shelf lighting and door rails.
    box(edge,0,1.164,.016,w,2.325,.057)
    box('#514234',0,.09,d*.48,w-.081,.18,d-.097)
    box('#8c6749',0,.389,d*.48,w-.028,.528,d-.05)
    const doors=Math.max(2,Math.round(w/.59))
    for(let i=0;i<doors;i++){
      const u=(w-.03)/doors,a=(i+.5-.5*doors)*u
      box(i%3?'#daaf7d':'#d3a974',a,.385,d-.021,u-.009,.517,.037)
      box('#7b593d',a,.597,d+.0005,.111,.02,.011)
      box('#4b4438',a,.578,d+.009,.123,.012,.024,satin)
    }
    box(oak,0,.692,d*.5,w,.087,d)
    box('#ffdfaf',0,.652,d-.004,w-.017,.012,.01)
    box('#bfa287',0,.716,d*.5,w-.07,.009,d-.045)
    box(dark,0,workH-.086,d/2,w,.172,d)
    box(oak,0,workH-.017,d/2,w+.007,.034,d+.01)
    box('#3b332a',0,2.177,d*.864,w-.04,.03,.087)
    box('#fff2cf',0,2.157,d*.864,w-.087,.018,.066,lit)
    for(const s of [-1,1]){
      box(oak,s*(w/2-.022),1.471,d*.5,.045,1.491,d)
      box('#725039',s*(w/2-.051),1.471,d-.036,.015,1.491,.019)
      box('#482f20',s*(w/2-.06),1.472,.077,.021,1.49,.049)
      box('#ffdaa8',s*(w/2-.064),1.47,.102,.016,1.422,.021,lit)
    }
    printAt(k+'back',0,1.465,.051,w-.087,1.482)
    printAt(k,0,2.285,d+.002,.883,.147)
    // A flush clear cover. No environment cube or screen-space reflection.
    const glass=new T.Mesh(new T.PlaneGeometry(w-.085,1.481),new T.MeshStandardMaterial({
      transparent:true,opacity:.061,depthWrite:false,color:'#aed4d5',roughness:.19
    }))
    glass.position.set(x+d-.018,h+1.471,z);glass.rotation.y=theta;root.add(glass)
    model(parts,k,w,d)
    print.finish()
    softShadow(root,[[x+d-.175,h+.014,z,.843,w+.51]])
  })
  // Indirect light only on the small exhibits behind the glazed doors.
  const materials=new Set(group.children.filter(o=>o.isInstancedMesh&&o.material.isMeshStandardMaterial).map(o=>o.material))
  for(const m of materials){
    m.onBeforeCompile=s=>{
      s.vertexShader='varying float objectHeight;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nobjectHeight=(instanceMatrix*vec4(position,1.)).y;')
      s.fragmentShader='varying float objectHeight;\n'+s.fragmentShader.replace('#include <color_fragment>',`
       #include <color_fragment>
       float h=objectHeight-10.10;
       h-=4.3*floor((h+.04)/4.3);
       float amount=.18+.61*smoothstep(.45,1.58,h);
       diffuseColor.rgb*=.78+.22*smoothstep(.0,.23,h);
       totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.835,.617)*amount;
      `)
    }
    m.customProgramCacheKey=()=>'exhibit-light'
  }
  return {x,h,z,group}
 })
 return p=>{
   for(const {x,h,z,group} of groups)group.visible=p.x>x-.4&&Math.abs(p.y-h)<4.5&&
     (p.x-x)**2+(p.z-z)**2<42*42
 }
}
