import * as T from 'three'

// 03:27, 03:30, 03:51. Bevel the foam and make real compartments so that
// the navy return shelf is readable from both ends of the gallery.
const cotton='#f6bc1d',velvet='#74afbf',ink='#30414a'
const page=new T.PlaneGeometry()
const disk=new T.CylinderGeometry(.5,.5,1,24)
function bentBack(){
  const path=new T.Shape()
  path.moveTo(.174,-.156)
  path.bezierCurveTo(.222,-.12,.271,-.08,.305,.132)
  path.bezierCurveTo(.31,.187,.372,.188,.375,.129)
  path.bezierCurveTo(.371,-.036,.32,-.142,.238,-.191)
  path.lineTo(.174,-.156)
  const profile=path.getPoints(4)
  const geo=new T.LatheGeometry(profile,22,Math.PI*.04,Math.PI*.92)
  const pos=geo.attributes.position
  for(let i=0;i<pos.count;i++){
    const a=pos.getX(i),b=pos.getY(i),c=pos.getZ(i)
    pos.setXYZ(i,-a+.047,b*(.796+a*.874)+a*.634,c)
  }
  geo.computeVertexNormals()
  return geo
}
const shell=bentBack()
const blue=['#243840','#314252','#1551a4','#616c72','#243643','#235aaf']
const bindings=['#d6aa7c','#f7eac1','#506e7b','#be4c2b','#175387']
export function bayParts(k,v,{box,part,rounded,tube,detail}){
  const pad=(...a)=>part(rounded,...a)
  if(k==='cubes'){
    box('#263747',0,.063,0,.446,.126,2.592)
    for(let j=-3;j<=3;j++)for(let i=0;i<3;i++){
      const n=(i*11+j*11+56+v*3)%13
      const color=blue[n%6],z=.376*j,y=.097+.351*i
      box(color,0,y+.178,z-.188,.478,.351,.022)
      box(color,0,y,z,.478,.025,.376)
      if(i===2)box(color,0,y+.35,z,.478,.026,.376)
      if(j===3)box(color,0,y+.178,z+.188,.478,.354,.022)
      if(n%4<2)box(color,0,y+.17,z,.457,.341,.359)
      else {
        box('#222e39',0,y+.17,z,.026,.342,.351)
        for(const s of [-1,1])if((s*i+j+4)%3!==0){
          const m=(13+j+5*i+2*s)%16
          const w=.226+.021*(n%4),h=.264+.014*(n%3)
          box(bindings[m%5],.102*s,y+.02+h*.5,z,.048,h,w,7)
          part(page,'#ffffff',.128*s,y+.02+h*.5,z,w*.981,h*.98,1,232+m,0,s*Math.PI/2)
        }
      }
    }
    return
  }
  if(k==='crossSeat'){
    // Four short arms share a raised square core, without a solid rectangle
    // at the corners. Each section carries an independent stitched cushion.
    for(let [u,z] of [[0,0],[.538,0],[-.538,0],[0,.538],[0,-.538]]){
      pad('#9b711b',u,.049,z,.463,.098,.466,2)
      pad('#eaaa13',u,.232,z,.535,.328,.536,2)
      pad('#f9cd37',u,.396,z,.534,.039,.534,2)
      pad(cotton,u,.425,z,.532,.082,.532,2)
    }
    return
  }
  if(k==='shellChair'){
    const tint=v===2?'#a5c3c4':velvet
    for(const a of [-1,1])for(const b of [-1,1]){
      const x=a*.199,z=b*.192
      box('#875931',x,.19,z,.042,.373,.041,1,-b*.175,0,a*.19)
      tube('#373938',x+a*.032,.014,z+b*.033,.039,.026,5)
    }
    part(disk,'#517b85',.011,.375,0,.59,.117,.59,2)
    part(disk,tint,.016,.442,0,.613,.125,.62,2)
    part(shell,tint,0,.537,0,1,1,1.007,2)
    return
  }
  if(k==='discTable'){
    part(disk,'#373739',0,.028,0,.391,.047,.391,5)
    tube(ink,0,.244,0,.061,.444,5)
    part(disk,'#b57941',0,.469,0,.613,.043,.613,1)
    part(disk,'#f6d4a4',0,.493,0,.618,.024,.618,1)
    detail(true)
    box('#ede6da',.006,.524,-.027,.19,.031,.249,0,0,.204)
    part(page,'white',.006,.541,-.027,.19,.249,1,238,-Math.PI/2,.204)
  }
}
