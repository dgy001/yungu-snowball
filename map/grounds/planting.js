import * as T from 'three'
import {seed} from './gardenCraft.js'
import {position} from './landmarkPlan.js'
import {green,ink,navy,teal,grey,white,yellow,red,orange} from './siteKit.js'
const {PI,cos,sin,sqrt}=Math
const twigColours=['#5b7536','#689247','#7a973e','#85a348','#aec557','#9aa83d']
const redColours=['#b65939','#91463e','#78293a','#a43f32','#98362c','#d58542']
// Small V-fold leaves retain the outline of the model's shrubs. The same
// vertex buffer includes the foliage in the roof garden and smaller shoots.
export function foliage(group){
  const P=[],C=[],I=[]
  const rnd=seed(4829),tint=new T.Color()
  function v(x,y,z,f){P.push(x,y,z);C.push(f*tint.r,f*tint.g,f*tint.b)}
  function leaf(x,y,z,a,l,w,h){
    const i=P.length/3,u=cos(a),b=sin(a)
    v(x,y,z,.53)
    v(x+u*l*.46-w*b,y+h*.64,z+b*l*.46+w*u,.94)
    v(x+u*l*.5,y+h*.5-.004,z+b*l*.5,1)
    v(x+u*l*.46+w*b,y+h*.61,z+b*l*.46-w*u,.91)
    v(x+u*l,y+h,z+b*l,1.21)
    I.push(i,i+1,i+2,i+1,i+4,i+2,i+2,i+4,i+3,i+3,i,i+2)
  }
  function shrub(x,y,z,r,h,n,red=false){
    const palette=red?redColours:twigColours
    for(let i=0;i<n;i++){
      const p=(i+.5)/n, theta=i*2.39996,dr=sqrt(1-p*p),a=cos(theta),b=sin(theta)
      const u=x+r*dr*a,w=z+r*dr*b,t=y+h*p-.046
      const frost=p>.59&&sin(u*14)+sin(w*26)+sin(w*15+u*3)+rnd()>.99
      for(let j=0;j<4;j++){
        tint.set(frost&&j<3?'#e1ebee':palette[Math.floor(rnd()*6)])
        const len=.054+.087*rnd()
        leaf(u,t,w,theta+2.8*rnd()-1.4,len,.012+rnd()*.022,.034+rnd()*.086)
      }
    }
  }
  function clump(x,y,z,w,n,red){
    for(let j=0;j<n;j++){
      tint.set((red?redColours:twigColours)[Math.floor(rnd()*6)])
      const f=.4+.62*rnd()
      leaf(x,y,z,j*2.39996,w*f,.017+.025*f,w*(1.61-f))
    }
  }
  function finish(){
    if(!I.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(P,3))
    g.setAttribute('color',new T.Float32BufferAttribute(C,3))
    g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere()
    const m=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    m.name='Winter planting'
    m.receiveShadow=true
    group.add(m)
  }
  return {shrub,clump,finish}
}
export function lawnEdges(group){
  const f=foliage(group)
  // Bottom, shoulder and crown measured separately, not a row of spheres.
  const bushes=[[106.682,10.528,-47.6],[106.301,10.522,-58.592],[111.961,10.528,-51.184],[111.58,10.522,-62.178],
    [92.691,10.514,-47.114],[92.31,10.536,-58.108],[97.589,10.536,-61.692],[97.97,10.514,-50.7]]
  for(const [i,[x,y,z]]of bushes.entries())f.shrub(x,y-.207,z,.557,.439,479,i<4)
  const random=seed(1238)
  for(const [x,y,z]of [[94.95,10.128,-59.88],[108.94,10.114,-60.37],[95.33,10.106,-48.93],[109.32,10.121,-49.41]]){
    for(let i=0;i<215;i++){
      const a=(random()-.5)*7,b=(random()-.5)*5.2
      f.clump(x+a+.034*b,y-.004,z+b-.034*a,.012+.026*random(),5,false)
    }
  }
  f.finish()
}

const glass=new T.MeshStandardMaterial({color:'#d9f1e5',opacity:.35,transparent:true,metalness:.18,roughness:.17,side:T.DoubleSide,depthWrite:false})
const colours=['#956344','#8b5232','#986343','#ac7351']
export function beds(c,f){
  const {s,plank,pad,bar,rod,ball,box,print,contact,rng}=c
  const key=s.key,small=key==='flowers'||key==='veggies'
  const w=small?2.032:2.849,d=small?1.054:1.658
  contact(w*1.48,d*1.59,0,0,.033)
  box('#4d3923',0,.304,0,w-.108,.617,d-.102)
  for(const sign of [-1,1]){
    for(let j=0;j<5;j++){
      const y=.064+j*.137
      plank(colours[j%4],0,y,sign*(d-.063)/2,w,.131,.067)
      plank(colours[(j+1)%4],sign*(w-.064)/2,y,0,d-.124,.131,.067,PI/2)
    }
    for(const a of [-1,1]){
      box('#574f42',sign*(w/2-.052),.327,a*(d/2-.041),.121,.72,.111)
      for(const y of [.075,.33,.599])ball('#aca096',sign*(w/2-.052),y,a*(d/2+.014),.015,.015,.012)
    }
    plank('#bb9060',0,.703,sign*(d/2-.04),w+.029,.06,.094)
    plank('#b68052',sign*(w/2-.04),.703,0,d-.151,.06,.092,PI/2)
    for(let i=0;i<6;i++)
      ball('#e0e8ee',(rng()-.5)*(w-.35),.735,sign*(d/2-.04),rng()*.124+.08,.025,.054)
  }
  if(small){
    for(let j=0;j<14;j++){
      const x=j%7*.272-.82,z=j<7?.197:-.195
      const h=.11+rng()*.103
      f.clump(...position(s,x,.609,z),.194,26,j%3===0)
      if(key==='flowers')for(let a=0;a<4;a++) {
        const t=a*1.74,Y=.681+h+rng()*.075
        rod('#536c37',[x,.628,z],[x+.084*cos(t),Y,z+.08*sin(t)],.006)
        ball([orange,yellow,'#e8d7ba','#a73b4d'][j%4],x+.084*cos(t),Y,z+.08*sin(t),.036)
      }
    }
  }else if(key==='nursery'){
    for(let i=-1;i<=1;i+=2)box(teal,i*1.313,1.284,0,.071,1.31,.125)
    for(let i=0;i<7;i++)box('#56817b',0,.968+i*.158,0,2.71,.09,.068)
    for(let i=-4;i<=4;i++)box('#648a74',i*.287,1.417,0,.028,.98,.144)
    for(const a of [-1,1])for(let j=-3;j<=3;j++){
      const x=j*.348
      f.shrub(...position(s,x,.589,a*.461),.143,.212,32)
      let last=[x,.641,a*.372]
      for(let i=1;i<=9;i++){
        const p=[x+.082*sin(i*1.4+j),.659+i*.133,a*(.118+.12/i)]
        rod('#45792e',last,p,.008)
        f.clump(...position(s,...p),.065,4,false)
        if(rng()>.78)ball(rng()>.3?'#c43b24':'#ed9624',p[0]-.034,p[1]-.026,p[2]+a*.055,.049)
        last=p
      }
    }
  }else{
    for(let i=0;i<6;i++)for(let j=-1;j<=1;j++)f.shrub(...position(s,-1.064+i*.427,.632,j*.46),.174,.235,53,j===1&&i%2===1)
    for(let i=-2;i<=2;i++){
      const x=i*.689
      for(const b of [-1,1])box(teal,x,b>0?.87:1.12,b*.77,.043,b>0?.352:.837,.044)
      bar(teal,[x,1.55,-.829],[x,1.048,.829],.053,.045)
    }
    for(const b of [-1,1]){
      box(teal,0,b>0?1.062:1.54,.804*b,2.81,.049,.056)
      box(white,0,b>0?.872:1.133,b*.775,2.731,b>0?.31:.762,.012,0,0,0,glass)
      box(white,b*1.376,1.017,0,.012,.63,1.531,0,0,.16,glass)
    }
    for(let i=-1;i<=1;i++)box('#83a89c',0,1.3-.167*i,.554*i,2.759,.016,.022)
    box(white,0,1.3,0,2.765,.022,1.733,0,0,.296,glass)
    for(let i=-2;i<=2;i++){
      pad('#f1f4ed',.509*i,1.56,-.796,.552,.037,.116)
    }
  }
  print(key,0,.417,d/2+.021,.646,.204)
}
