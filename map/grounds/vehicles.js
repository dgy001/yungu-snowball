import * as T from 'three'
import {profiles} from './parkingPlan.js'
import {softShadow} from '../teaching/venueFabric.js'

// A loft follows the sill, wheel shoulder, belt, glass, roof rails and crown.
// Keep the corner tangents so the headlamps wrap around instead of floating.
const {PI,cos,sin}=Math
function loft(rows) {
  const coords=[],idx=[]
  for(const [i,[y,w,r,f]] of rows.entries()){
    const radius=Math.min(.19,w*.24)
    for(const [sx,sz]of [[1,1],[1,-1],[-1,-1],[-1,1]]){
      const sign=sx*sz
      for(let j=0;j<5;j++){
        const a=(sign===1?j:4-j)*PI/8
        coords.push(sx*(w-radius+radius*sin(a)),y,(sz===1?f:r)-sz*radius*(1-cos(a)))
      }
    }
    if(i>0)for(let j=0;j<20;j++){
      const a=(i-1)*20+j,b=(i-1)*20+(j+1)%20
      idx.push(a,b,a+20,b,b+20,a+20)
    }
  }
  const n=(rows.length-1)*20
  for(let j=1;j<19;j++)idx.push(0,j+1,j,n,n+j,n+j+1)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(coords,3))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}
const shells={}
for(const [key,p] of Object.entries(profiles))
  shells[key]=[loft(p.slice(0,5)),loft(p.slice(4,6)),loft(p.slice(5))]
const tyre=new T.LatheGeometry([[.54,-.305],[.83,-.313],[.937,-.282],[1,-.19],[1,.19],[.937,.282],[.83,.313],[.54,.305],[.54,-.305]].map(p=>new T.Vector2(...p)),24)
const rim=new T.CylinderGeometry(1,1,1,24)

export function vehicles(kit,root,print,cars){
  const {origin,part,unit,round,tube,satin}=kit
  const shadows=[],metal='#c9d1d2',rubber='#171c22'
  // Tinted glass has a local louvre highlight and a dark frit around
  // its border. Nothing samples the sky or a room across a solid floor.
  const glass=new T.MeshStandardMaterial({roughness:.29,metalness:.13})
  glass.onBeforeCompile=s=>{
    s.vertexShader='varying vec3 cabin;\n'+s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n cabin=position;')
    s.fragmentShader='varying vec3 cabin;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float f=clamp((cabin.y-0.98)/1.034,0.,1.);
      vec3 ray=reflect(normalize(vViewPosition),normalize(vNormal));
      float strip=abs(ray.y+.44+.09*ray.x);
      float shine=.019+.081*f+.15*(1.-smoothstep(.006,.064,strip));
      diffuseColor.rgb+=shine*vec3(.58,.76,.90);
    `)
  }
  for(const {x,y,z,model,colour,dir} of cars){
    const van=model==='van',north=y> -5
    const a=dir>0?0:PI
    const p=profiles[model]
    const [body,windows,top]=shells[model]
    const pod=(piece,c)=>part(piece,c,0,0,0,1,1,1,0,0,0,piece===windows?glass:satin)
    const box=(c,u,v,t,w,h,d,m,shape=unit)=>part(shape,c,u,v,t,w,h,d,0,0,0,m)
    origin(x,y,z,a)
    pod(body,colour)
    pod(windows,'#283b49')
    pod(top,van?'#eeeae0':colour)
    const wheel=van?.354:.331,axle=van?1.478:1.351
    const end=van?2.381:2.13,back=van?-2.391:-2.114
    const glassH=p[5][0]-p[4][0],sill=p[4][0]
    const width=p[2][1]
    const sideAngle=Math.atan((p[4][1]-p[5][1])/glassH)
    for(const s of [-1,1]){
      const u=s*(width-.056)
      // Recessed hub, spokes, tyre and the lower aero moulding.
      box('#232933',s*(width-.024),.31,0,.088,.121,axle*2-.48)
      for(const t of [-axle,axle]){
        const disc=(c,off,r,d,m)=>part(rim,c,u+s*off,wheel,t,r,d,r,0,0,PI/2,m)
        disc('#202329',.033,wheel+.044,.126)
        part(tyre,rubber,u,wheel,t,wheel,wheel,wheel,0,0,PI/2)
        disc('#636f77',.099,.21,.021,satin)
        disc('#333e44',.111,.18,.021)
        for(let j=0;j<6;j++){
          const angle=PI/3*j+.13
          part(unit,metal,u+s*.128,wheel+cos(angle)*.104,t+sin(angle)*.104,.018,.158,.047,0,angle,0,satin)
        }
        disc('#8c999b',.137,.051,.029,satin)
        disc('#e6ebeb',.153,.024,.011,satin)
        shadows.push([x+u*dir,y+.009,z+t*dir,.86,1.063])
      }
      // A-pillar to rear quarter, painted belt and real door pulls.
      const windowW=(p[4][1]+p[5][1])*.5
      const pillar=(t,w,angle=0)=>{
        const c=s*(windowW+.004)
        part(unit,'#131f2b',c,sill+glassH*.5,t,.024,glassH/Math.cos(angle),w,0,angle,s*sideAngle)
      }
      pillar(van?.123:-.195,.119)
      pillar(van?-1.19:-1.341,.077)
      const trim=van?1.096:.939
      box(metal,s*(p[4][1]+.003),sill-.008,van?-.325:-.49,.012,.022,van?3.643:2.758,satin)
      for(const f of [-1,1]){
        box('#202932',s*width,trim-.161,f*.283-.085,.027,.039,.184,satin,round)
        box(metal,s*(width+.014),trim-.155,f*.283-.085,.019,.026,.155,satin,round)
      }
      const mz=van?1.167:.651
      box('#18202b',s*(width+.024),sill+.04,mz,.206,.041,.079)
      box(colour,s*(width+.143),sill+.105,mz,.213,.123,.149,satin,round)
      box('#627681',s*(width+.143),sill+.111,mz-.07,.195,.097,.018,satin,round)
      if(van){
        const c=north?'#393739':'#123349'
        box(c,s*.957,.775,-.032,.015,.411,4.333)
        box(north?'#f9d881':'#70c7be',s*.964,.54,-.032,.013,.031,4.332)
        print.face(north?'shuttle':'athletics',x+s*.968*dir,y+.775,z-.151*dir,2.10,.385,a+s*PI/2)
        box('#495258',s*.623,2.213,-.474,.042,.077,2.41,satin)
      }
      // Lights mounted to the shoulder plane, not the sloping windscreen.
      box('#202932',s*.564,.625,end-.017,.491,.181,.069,satin,round)
      box('#c4d6dc',s*.564,.65,end+.02,.423,.092,.016,satin,round)
      box('#ecb453',s*.747,.601,end+.033,.055,.043,.011)
      box('#8f1923',s*.614,.715,back+.005,.391,.186,.071,satin,round)
      box('#e63927',s*.614,.741,back-.035,.358,.043,.018,satin)
      box('#ffd8af',s*.521,.671,back-.033,.114,.027,.017,satin)
      if(van)for(const u of [-.826,.826])
        box('#f29c26',u,2.097,s>0?1.039:-2.198,.093,.058,.065,satin,round)
    }
    // Wipers lie along the lower windscreen. Slope follows the loft.
    const slope=(p[5][3]-p[4][3])/glassH
    const wiperH=van?.076:.049
    for(const side of [-1,1]){
      const base=p[4][3]+wiperH*slope
      part(unit,'#1c2429',side*.359,sill+wiperH,base+.014,.62,.026,.019,-slope*.058,0,.058,satin)
      box('#1d272c',side*.359-.21,sill+.021,p[4][3]+.021*slope+.012,.037,.042,.038)
    }
    const belt=van?.941:.739
    box('#242d35',0,belt,back+.004,van?.019:.761,van?.46:.021,.033)
    if(van)box('#a52323',0,2.057,-2.253,.482,.046,.026,satin,round)
    box('#17202a',0,.427,end-.001,1.52,.165,.034,satin,round)
    box('#21272c',0,.34,back-.004,1.52,.127,.059,satin,round)
    box('#29363c',0,.675,end,.724,.213,.027,satin)
    for(let j=0;j<3;j++)box('#65717b',0,.624+j*.049,end+.017,.645,.014,.018,satin)
    box('#d9e1d9',0,.7,end+.032,.101,.059,.016,satin)
    for(const s of [-1,1]){
      const v=s>0?.441:.56,t=s>0?end:back
      box('#10191e',0,v,t+s*.027,.487,.162,.042)
      box('#295e67',0,v,t+s*.052,.452,.131,.012)
      print.face('fleet',x,y+v,z+(t+s*.062)*dir,.432,.126,a+(s===1?0:PI))
    }
    shadows.push([x,y+.014,z,3.55,van?7.13:6.48],[x,y+.012,z,2.753,van?5.99:5.34])
    for(const s of [-1,1])shadows.push([x,y+.013,z+s*1.175,3.375,van?4.371:3.81])
  }
  softShadow(root,shadows)
}
