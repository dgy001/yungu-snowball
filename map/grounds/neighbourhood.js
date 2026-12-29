import {westStreet,westWidth,farJunction} from './outerRoads.js'
import { siteMesh } from './siteMesh.js'
import { move,slab,mix,streetLamps,crossStreet } from './southPlan.js'

// Distant masses only. The aerial shows a hollow square office block
// across the intersection, lower buildings behind the east verge, and
// a second cluster across the road south of the kindergarten.
export function neighbourhood(scene,grain,evening){
  const {solid,box,line,pole,build}=siteMesh(scene,grain,evening)
  const slate='#486273',cap='#e0e9eb',grey='#bdc7cb',cedar='#a39c8a',pale='#d2d8d6'
  function block(x,z,w,d,floors,angle=0,c=grey,base=-.32) {
    const pos=(u,v)=>move(move([x,z],angle,u),angle+Math.PI/2,v)
    const h=base+3.72*floors,p=[x,z]
    solid(slab(p,w,d,angle),base,h,slate,cap,'city')
    for(let i=1;i<=floors;i++){
      const u=base+3.72*i
      solid(slab(p,w+1.41,d+1.4,angle),u-.89,u+.048,c,cap)
    }
    const n=Math.round(w/6.9)
    for(const s of [-1,1])for(let k=0;k<=n;k++){
      box(pos(w*(k/n-.5),s*(d/2+.085)),k%3?.384:1.026,.284,base,h-.26,pale,angle)
    }
    for(let k=-1;k<=1;k+=2)box(pos(k*w*.258,.65),w*.24,d*.48,h,h+1.79,cedar,angle)
    box(p,w+2.08,d+2.08,h+.04,h+.292,cap,angle)
    for(const s of [-1,1])box(pos(s*w*.5,0),.295,d,h+.15,h+.656,pale,angle)
  }
  for(const z of [177,255])block(-158,z,128,18,6,0,pale)
  for(const x of [-213,-103])block(x,216,17,60,6,0,pale)
  for(const [x,z,w,d,n] of [
    [-172,-64,63,24,3],[-172,-103,69,25,3],[-207,-168,54,29,5],
    [-155,-212,44,16,3],[-117,-256,26,39,5],[-188,-284,41,19,4],
    [-140,-315,27,20,3],[-235,-325,83,30,4],[-134,-391,56,17,2],
    [-119,-449,84,16,3],[-201,-442,40,36,5]
  ])block(x,z,w,d,n,z<-235?.276:.014,n===3?cedar:grey)
  for(const [x,z,w,d,n] of [
    [-22,-560,38,27,8],[21,-565,32,21,3],[52,-551,43,32,5],
    [101,-531,27,24,8],[143,-519,30,23,6],[211,-512,23,24,10],
    [250,-488,27,30,9],[292,-491,27,21,11],[337,-473,33,37,10],
    [298,-540,42,29,11],[192,-573,43,38,12],[346,-529,28,24,12]
  ])block(x,z,w,d,n,.305)
  // Trees in front of the northern skyline stay well beyond the play fence.
  for(let j=0;j<11;j++){
    const x=-121+49*j
    if(x>116&&x<242)continue
    block(x,333+Math.cos(j*7)*46,34,21,6+Math.round(3*Math.sin(j*1.1)),.13)
  }
  // The western road continues across the river. It is distinct from the
  // wooden crossing that joins the two parcels on foot.
  function street(road,width){
    for(let i=1;i<road.length;i++){
      const a=road[i-1],b=road[i],n=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2
      const d=Math.hypot(b[0]-a[0],b[1]-a[1])
      const start=a===westStreet[0]?16:a===farJunction?12:0
      const end=d-(b===farJunction?12:0)
      const p=mix(a,b,start/d),q=mix(a,b,end/d)
      line(a,b,width,-.59,-.071,'#59676d')
      if(i>1)pole(a,-.58,-.072,width/2,'#59676d')
      line(p,q,.166,-.07,-.061,'#c5a566')
      for(const s of [-1,1]){
        const at=u=>move(u,n,s*(width/2-.24))
        line(at(p),at(q),.44,-.137,.046,pale)
        const flank=u=>move(u,n,s*4.08)
        for(let k=start;k<end-2.25;k+=5.4)line(flank(mix(a,b,k/d)),flank(mix(a,b,(k+2.24)/d)),.164,-.071,-.052,pale)
      }
    }
  }
  street(westStreet,westWidth)
  street([crossStreet.at(-1),farJunction],21)
  for(const {p,angle} of streetLamps){
    pole(p,-.18,7.68,.115,'#525b61')
    box(move(p,angle,1),2.32,.25,7.57,7.735,'#4d6168',angle)
    solid(slab(move(p,angle,1.646),.955,.37,angle),7.534,7.61,pale,pale,'lamp')
  }
  build()
}
