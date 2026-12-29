import {subsidence} from './festivalFaults.js'
import {rows} from './windowLight.js'
import {flight,rise,cut,advanceCamera} from './festivalRig.js'
import * as T from 'three'
import {valley} from './festivalValley.js'
import {centre,duration,inReveal,overlook} from './festival.js'
import {firTree,smooth,dice,mesh} from './festivalTree.js'
import {meadow,departure,swallowtail} from './festivalMacro.js'
import {rupture} from './festivalGround.js'
import {lanterns} from './festivalLights.js'
import {fieldOpening} from './materials.js'

const {sin,cos}=Math
function direct(cam,t) {
  const narrow=1-smooth(.54,1.59,cam.aspect)
  const {x,y,z,dx,dy,dz,fov,roll,near}=flight(t,narrow)
  cam.position.set(centre+x,y,z)
  cam.lookAt(centre+x+dx,y+dy,z+dz)
  cam.rotateZ(roll)
  cam.fov=fov
  cam.near=near
  cam.far=t>=cut.sky?2870:1660
}
function watcher(a,t) {
  if(a.out||Math.hypot(a.x-centre,a.z)>65)return a
  const x=a.x-centre,z=a.z,d=Math.hypot(x,z)
  const move=Math.max(0,29.7-d)*smooth(4.11,6.77,t)
  const f=1+move/Math.max(.01,d)
  const u=centre+(d<.01?move:x*f),v=z*f
  const settled=t>=cut.fall && Math.abs(a.y-.044)<.06
  return {...a,x:u,z:v,y:settled ? .044+subsidence(u,v) : a.y,fir:settled,vx:0,vz:0,
    theta:Math.atan2(-x,-z),guard:0,spark:0,arm:0,
    awe:.76*smooth(7.1,10.47,t)}
}

function closeup(parent){
  const {butterfly,beat}=swallowtail()
  parent.add(butterfly)
  butterfly.scale.setScalar(.00165)
  return t=>{
    butterfly.visible=t>=departure&&t<6.03
    if(!butterfly.visible)return
    const u=t-departure
    beat(t,1,.19*sin(t*8))
    butterfly.position.set(-6.25+2.72*u,1.86+.66*u+.46*u*u+.055*sin(6*u),2.44+1.56*u+.11*sin(u*14))
    butterfly.rotation.y=.58+.45*sin(u*7)
  }
}

function flock(parent){
  const rnd=dice(682),v=[],idx=[]
  const profile=[[-1,.63,-.12],[-.37,.13,.09],[0,0,0],[.37,.13,.09],[1,.63,-.12],
    [.41,.18,.38],[0,0,.14],[-.41,.18,.38]]
  const geo=new T.BufferGeometry(),state=[]
  for(let i=0;i<95;i++){
    const j=i*8,x=(rnd()-.5)*41,z=(rnd()-.5)*48,y=rnd()*9
    for(const [a,b,c] of profile){
      v.push(a,b,c)
      state.push(x,y,z,rnd()*.03+i)
    }
    idx.push(j,j+1,j+7,j+1,j+2,j+7,j+2,j+6,j+7,j+2,j+3,j+6,j+3,j+5,j+6,j+3,j+4,j+5)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geo.setAttribute('bird',new T.Float32BufferAttribute(state,4))
  geo.setIndex(idx)
  const clock={value:0}
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock},
    vertexShader:`uniform float clock;attribute vec4 bird;
    void main(){
      float age=max(0.,clock-8.-bird.y*.21);
      float seed=bird.w;
      vec3 v=position;
      v.y=abs(v.x)*(.18+.57*sin((12.+fract(seed*.31)*8.)*age+seed));
      v*=.53+.3*fract(seed*.74);
      v+=vec3(14.+bird.x+age*(2.1+bird.z*.057),19.+bird.y+age*6.2+3.*sin(seed+age*.81),bird.z+age*(bird.z*.32-2.7));
      gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);
    }`,
    fragmentShader:`void main(){gl_FragColor=vec4(.018,.022,.027,1.);}`})
  const birds=mesh(parent,geo,mat,false)
  birds.frustumCulled=false
  return t=>{clock.value=t;birds.visible=t>7.45&&t<16}
}

// Far below the star, silhouettes cross the warm flank of the cloud bank.
// Body axis, inner and outer wings move independently about the shoulders.
function skein(parent) {
  const geo=new T.BufferGeometry(),pos=[],index=[],seeds=[]
  const rng=dice(3218)
  for(let i=0;i<19;i++){
    const sign=i%2?1:-1,d=Math.ceil(i/2)
    const start=pos.length/3
    const a=sign*d*4.48+rng()*2,b=-4.24*d+rng()*4.2,c=(rng()-.5)*6.+.24*d
    function vert(x,y,z){
      seeds.push(a,b,c,i)
      pos.push(x,y,z)
    }
    for(const point of [[0,.02,.61],[-.087,.0,.04],[.096,0,.04],[0,.096,-.07],[0,0,-.47]])vert(...point)
    index.push(start,start+1,start+3,start,start+3,start+2,start+1,start+4,start+3,start+2,start+3,start+4)
    for(const s of [-1,1]){
      const j=pos.length/3
      vert(s*.02,.0,.105);vert(s*.02,.0,-.227)
      vert(.48*s,.048,.16);vert(.53*s,.014,-.09)
      vert(.936*s,-.14,-.155);vert(.928*s,-.15,-.22)
      index.push(j,j+1,j+2,j+1,j+2,j+3,j+2,j+3,j+4,j+4,j+5,j+3)
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('offset',new T.Float32BufferAttribute(seeds,4))
  geo.setIndex(index)
  const clock={value:0}
  const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock},
    vertexShader:`uniform float clock;
      attribute vec4 offset;
      void main(){
        float phase=clock*(14.1+1.32*fract(offset.w*.74))+offset.w*2.47;
        float glide=smoothstep(-.42,.36,sin(.089*phase));
        float x=abs(position.x);
        float dihedral=glide*(sin(phase)*.75+.18)+.142;
        float lift=min(.49,x)*sin(dihedral)+max(.0,x-.49)*sin(dihedral-.59*cos(phase));
        vec3 v=position;
        v.x*=cos(dihedral);
        v.y+=lift;
        float age=clock-24.;
        vec3 bird=vec3(-576.+offset.x+age*5.8,480.+offset.z+.16*cos(phase),-253.+offset.y+age*18.6);
        vec3 p=bird+1.69*vec3(v.x*.91+v.z*.411,v.y,v.z*.91-v.x*.411);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`void main(){gl_FragColor=vec4(.006,.009,.012,1.);}`})
  const f=mesh(parent,geo,mat,false)
  f.frustumCulled=false
  return t=>{f.visible=t>17. && t<overlook;clock.value=t}
}

// The existing window survey supplies centre, normal, dimensions and mullion
// spacing. Put the light inside the panes so outer frames still occlude it.
function eveningRooms(parent){
  const rnd=dice(2211),p=[],colors=[],face=[]
  for(const row of rows){
    const {centre:c,width,height,pitch}=row
    if(c.z< -150 || c.y<1 || c.y>25)continue
    const n=Math.max(1,Math.round(width/Math.max(.86,pitch)))
    const step=width/n
    const power=.29+rnd()*.61
    for(let k=0;k<n;k++){
      if(rnd()<.27)continue
      const glow=power*(.49+.51*rnd())
      const j=p.length/3
      for(const u of [k+.09,k+.91])for(const v of [.09,.84]){
        const x=c.clone().addScaledVector(row.right,step*u-width*.5).addScaledVector(row.normal,-.153)
        p.push(x.x-centre,x.y+(v-.5)*height,x.z)
        colors.push(glow*1.45,glow*.685,glow*.223)
      }
      face.push(j,j+1,j+2,j+1,j+3,j+2)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(face)
  return mesh(parent,geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false}),false)
}

export function festivalScene(scene,turf,sound) {
  const root=new T.Group()
  root.position.x=centre
  root.visible=false
  scene.add(root)
  let terrain,tree,ground,drawLights,last=-1,time=-1,clock=0,game=null,exit=0,opening,birds,grass,flightLine,rooms
  const tone=new T.Vector4()
  function construct(){
    if(tree)return
    const lights=[]
    tree=firTree(root,lights)
    ground=rupture(root,turf)
    grass=closeup(root)
    birds=flock(root)
    flightLine=skein(root)
    rooms=eveningRooms(root)
    terrain=valley(root,scene)
    drawLights=lanterns(lights)
  }
  function cue(g,t){
    if(game!==g){last=-1;game=g}
    if(t>last && t<duration)sound.score(last,t)
    last=t
  }
  return {
    tone,watcher,
    macro(r,cam,g){
      if(!(g.firTime>=0&&g.firTime<departure))return false
      const t=g.firTime
      cue(g,t)
      opening??=meadow()
      opening(r,cam.aspect,t)
      if(t>3.96)construct()
      return true
    },
    update(g,home,cam,dt,t){
      cam.near=.082
      cam.far=g.firTime>=duration?1430:690
      if(home||g.firTime<0){
        fieldOpening.value=0
        time=last=-1
        root.visible=false
        terrain?.(-1)
        tone.set(0,0,0,0)
        exit=0
        return false
      }
      construct()
      root.visible=true
      const showing=inReveal(g)
      time=g.firTime
      if(showing && g.online && last>=0){
        // Keep network interpolation on the same side of the cut as the field fog.
        time=advanceCamera(time,last,dt)
      }
      clock=showing?time:t
      const height=rise(time)
      const lit=smooth(22.92,23.71,time)
      tree(time,height,lit,clock)
      ground(time,g.dusk)
      grass(time)
      birds(time)
      flightLine(time)
      rooms.visible=showing&&time>=overlook&&!!g.dusk
      terrain(time)
      tone.set(showing?time:0,1+height/447,lit,
        showing&&time>=overlook ? -1 : smooth(5.49,8.41,time)*(1-smooth(11.8,18.71,time)))
      if(showing)direct(cam,time)
      else if(last>duration-.64&&last<duration)exit=.48
      cue(g,time)
      exit=Math.max(0,exit-dt)
      return showing
    },
    overlay(ctx,w,h,g){
      if(!g.online && g.firTime>=departure&&g.firTime<6.8){
        ctx.save()
        ctx.globalAlpha=.61*smooth(4.8,5.13,time)*(1-smooth(6.04,6.77,time))
        ctx.fillStyle='#fff9eb'
        ctx.shadowColor='#000'
        ctx.shadowBlur=6
        ctx.textAlign='right'
        ctx.font='500 '+Math.min(14,Math.max(11,w*.01))+'px system-ui'
        ctx.fillText(matchMedia('(pointer: coarse)').matches?'轻触跳过  ›':'空格键跳过',w-24,h-24)
        ctx.restore()
      }
      if(time>duration-.64){
        ctx.save()
        ctx.globalAlpha=smooth(duration-.64,duration-.025,time)
        ctx.fillStyle='#050913'
        ctx.fillRect(0,0,w,h)
        ctx.restore()
      }
    },
    comeback(ctx,w,h){
      if(!exit)return
      ctx.save()
      ctx.globalAlpha=smooth(0,.44,exit)
      ctx.fillStyle='#050913'
      ctx.fillRect(0,0,w,h)
      ctx.restore()
    },
    glow(r,cam,lens){
      if(time>=0)drawLights(r,cam,lens,time,clock)
    },
  }
}
