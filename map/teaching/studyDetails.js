import {upperWing} from './upperPlan.js'
import {specialistRooms} from './specialistPlan.js'
import {roomUses} from './roomUse.js'
import * as T from 'three'
import {clouds,drapes,rearWalls} from './surveyFittings.js'
import {longLights} from './roomLighting.js'

export function installDetails(stage){
  for(const [f,i,x,y,z,q,w,d,top] of clouds){
    stage('soffit',0,x,y+3.24,z,0,Math.min(.147,top-3.23),w,d)
    // A shadow reveal, two return air slots, smoke sensor and access hatch.
    for(const k of [-1,1]){
      stage('reveal',0,x,y+3.24,z+k*(d/2-.062),0,1,w-.13,1)
      stage('reveal',0,x+k*(w/2-.062),y+3.24,z,1,1,d-.13,1)
      stage('grille',0,x+k*(w/2-.59),y+3.24,z,1,1,Math.min(2.35,d*.27),1)
    }
    stage('hatch',0,x-w*.206,y+3.24,z-d*.166,0)
  }
  for(const [,,x,y,z,l] of longLights)stage('linear',0,x,y+3.24,z,0,1,l,1)
  for(const [f,i,x,y,z,q,s] of drapes)if(!specialistRooms.has(f*1000+i))stage('folds',(f+i+3)%3,x,y,z,q)
  for(const [f,i,x,y,z,q,length] of rearWalls) {
    if(roomUses.has(f*1000+i))continue
    const n=Math.min(16,Math.floor(length/.45)),step=length/n
    const dx=[0,-1,0,1][q],dz=[1,0,-1,0][q]
    stage('artRail',0,x,y,z,q,1,1,length)
    for(let j=0;j<n;j++){
      const s=(j-(n-1)*.5)*step
      stage(upperWing(f,i)?'journal':'sheet',(i*13+f*7+j*5)%16,x+dx*s,y,z+dz*s,q,1,1,Math.min(1.2,step/.423))
    }
  }
}

// Continuous pleated cloth. The hem flares slightly, with folds tightest at the rail.
function curtain(rows,cols){
  const p=[],ix=[],st=[]
  for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
    const t=j/cols,a=t*Math.PI*14,h=i/rows
    const x=Math.sin(a+.32*h*h+Math.sin(t*13)*.56)*(.047+.018*h)+.009*Math.sin(2*a+1.51)
    const y=3.105-h*(3.055-.008*Math.cos(a*.5)-.017*Math.sin(15*t))
    const z=(t-.5)*(.44+.156*h)+.027*h*h*Math.sin(8*t)-.013
    p.push(x,y,z);st.push(t,1-h)
    if(i&&j){
      const stride=cols+1,n=i*stride+j
      ix.push(n-stride-1,n-1,n,n-stride-1,n,n-stride)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  g.setIndex(ix);g.computeVertexNormals()
  const normals=g.attributes.normal,copy=ix.slice().reverse().map(i=>i+p.length/3)
  g.setAttribute('position',new T.Float32BufferAttribute(p.concat(p),3))
  g.setAttribute('uv',new T.Float32BufferAttribute(st.concat(st),2))
  g.setAttribute('normal',new T.Float32BufferAttribute([...normals.array,...normals.array.map(x=>-x)],3))
  g.setIndex(ix.concat(copy))
  return g
}
// Both sides and all seven folds remain, even through an upper-storey pane.
const pleats=curtain(10,60), distantPleats=curtain(2,30)
const print=new T.PlaneGeometry(.36,.367)
export function studyParts(type,v,{box,part,tube,detail,distant=false}){
  if(type==='linear'){
    box('#efefea',0,-.116,0,1,.085,.126,5)
    box('#aba9a2',0,-.148,0,.996,.023,.115,5)
    box('#fff8ec',0,-.159,0,.995,.023,.104,3)
    for(const s of [-1,0,1]){
      box('#b3b1aa',s*.392,-.048,0,.0024,.088,.014,5)
      box('#eeeeea',s*.392,-.005,0,.008,.016,.051)
    }
  }else if(type==='soffit'){
    box('#f6f5ef',0,.5,0,1,1,1,40)
  }else if(type==='reveal'){
    box('#b6b3aa',0,-.003,0,1,.007,.014)
  }else if(type==='grille'){
    box('#dadbd9',0,-.008,0,1,.022,.174,5)
    for(const s of [-1,0,1])box('#7b7c79',0,-.021,s*.039,.989,.009,.024)
    detail(true)
    for(let j=-3;j<=3;j++)box('#dedcd8',j*.127,-.028,0,.003,.007,.134)
  }else if(type==='hatch'){
    box('#bfbfb9',0,-.004,0,.565,.011,.566)
    box('#f3f2ed',0,-.011,0,.55,.012,.554,40)
    tube('#ecece5',.7,-.024,0,.136,.045)
    tube('#aaaaa7',.7,-.05,0,.119,.017)
    tube('#f9f8f3',.7,-.062,0,.096,.016)
    detail(true)
    box('#a9554b',.72,-.072,0,.009,.005,.013)
  }else if(type==='folds'){
    const tint=['#c1bdb3','#b9baba','#adb0b3'][v%3]
    box('#e3dfd7',0,3.12,0,.091,.041,.573,5)
    box('#e9e7e2',0,3.178,0,.042,.095,.051,5)
    part(distant?distantPleats:pleats,tint,0,0,0,1,1,1,2)
    detail(true)
    for(let i=-3;i<=3;i++)box('#bebbb2',0,3.088,i*.061,.018,.051,.016,5)
  }else if(type==='artRail'){
    box('#d6c2a3',-.005,2.823,0,.024,.386,1,1)
    box('#dfd8c8',-.024,3.03,0,.043,.022,1,5)
  }else if(type==='sheet'){
    const a=.024*Math.sin(5.69*v),y=2.82+.013*Math.cos(7.12*v)
    box('#f9f3e9',-.024,y,0,.012,.393,.384,0,a)
    part(print,'#fff',-.032,y,0,1,1,1,70+v,0,-Math.PI/2,a)
    detail(true)
    box(v%2?'#ce663d':'#948770',-.047,3.004,.027,.026,.024,.016)
  }
}
