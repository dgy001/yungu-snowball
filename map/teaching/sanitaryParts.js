import * as T from 'three'
// Fitted facing for the rectangular CAD fixtures. The back, rim and sensor
// follow the source block. The channel is open at the top and narrows at the drain.
function china(){
  const profile=[[0,.318],[.075,.322],[.134,.354],[.172,.414],[.203,.476],
    [.216,.516],[.222,.563],[.222,.956],[.215,.966],[.19,.962],
    [.163,.854],[.162,.624],[.124,.552],[.031,.513],[0,.511]]
  const p=[],uv=[],idx=[]
  const n=28
  for(let j=0;j<profile.length;j++){
    const [r,y]=profile[j]
    for(let i=0;i<=n;i++){
      const a=2*Math.PI*i/n
      const ease=t=>Math.sign(t)*Math.abs(t)**.78
      const c=ease(Math.cos(a)),s=ease(Math.sin(a))
      const h=j>=6&&j<=10 ? (y-.561)*Math.min(1,Math.max(0,1-(c+.57)*1.6))+.561 : y
      p.push(-.136+r*1.026*c,h,r*s);uv.push(i/n,j/14)
      if(i&&j){
        const u=p.length/3-1
        idx.push(u-n-2,u-1,u,u-n-2,u,u-n-1)
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(idx);g.computeVertexNormals()
  return g
}
const shell=china()
const halo=new T.SphereGeometry(1,16,10)
const chrome='#a9b3b5'
export function fixtureParts(type,id,{box,tube,part,rounded,detail}){
  if(type==='serviceBack'){
    box('#cdc7bb',-.292,.56,0,.595,1.12,1,7)
    box('#e5dfd3',-.273,1.126,0,.655,.045,1.006,7)
    box('#ada99e',.006,.052,0,.024,.105,1)
    return
  }
  if(type==='returnTile'){
    // Recessed waterproof panel on the two sides of the service return.
    // It joins the shaft to the back of the wash counter, never the lobby.
    box('#ddd9cd',0,1.938,0,.554,3.874,.016,7)
    box('#9c9992',0,.055,.011,.554,.109,.017)
    for(const s of [-1,1])box('#bfbbb4',.266*s,1.938,.011,.013,3.874,.009,5)
    for(let j=1;j<7;j++)box('#c4bfb6',0,j*.6,.009,.525,.004,.003)
    const c=id?'#6398ab':'#c87f85'
    box('#ede9df',0,1.465,.022,.352,.433,.034,7)
    box(c,0,1.465,.041,.321,.402,.009,7)
    const porcelain='#fffef8'
    part(halo,porcelain,0,1.577,.05,.029,.029,.008,7)
    part(rounded,porcelain,0,1.476,.051,.078,.116,.012,7)
    if(!id)for(let i=0;i<7;i++)
      box(porcelain,0,1.477-.013*i,.051,.084+.009*i,.014,.012)
    for(const s of [-1,1]){
      part(rounded,porcelain,s*.024,1.37,.051,.025,.109,.012,7)
      part(rounded,porcelain,s*.058,1.474,.051,.019,.107,.012,7,0,0,s*(id?.095:.321))
    }
    return
  }
  const white='#f8f7ee'
  // The inner well remains hollow. A separate back supports the sensor.
  part(rounded,white,-.32,.779,0,.1,.542,.355,7)
  part(rounded,white,-.276,.965,0,.115,.272,.316,7)
  part(shell,'#e2e5df',0,0,0,1,1,1,7)
  tube('#77868b',-.123,.519,0,.068,.011,5)
  tube('#334040',-.123,.526,0,.049,.008,5)
  for(const k of [-1,0,1])box(chrome,-.123,.534,.012*k,.041,.003,.004,5)
  part(rounded,'#acb7b3',-.218,1.015,0,.024,.121,.088,5)
  part(rounded,'#1e333c',-.203,1.025,0,.009,.081,.049,7)
  tube('#c2c7c1',-.263,.259,0,.085,.283,5)
  box('#aaa7a1',-.309,.198,0,.129,.077,.079,5)
  detail(true)
  box('#82baa2',-.197,1.056,0,.004,.005,.019,4)
  box('#788884',-.195,.976,0,.006,.009,.028,5)
}
