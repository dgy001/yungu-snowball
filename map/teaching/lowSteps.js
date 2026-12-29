import {fitAisles} from './aisleSteps.js'
// Flight origins are the bottom edges in the local U,V axes of the school.
// Widths are the inner limits common to CampusScene, the school GLBs and
// the live mesh. The metal returns at the sides have their own columns.
export const standAisles=[-19.45,-6.45,6.45,19.45]
export const boothDoors=[-115.14,-105.43]
const schoolSkew=.0019446
export const boothHeight=x=>Math.min(1.2,Math.max(0,(63.86-x)*.8))
const runs=[
 // axis, lower edge, pitch, risers, first floor, rise, clear left/right, apron each end
 [0,63.524,-.25,6,0,.2,-106.064,-105.058,.93,.28],
 [0,63.524,-.25,6,0,.2,-115.769,-114.77,.93,.58],
 [1,-161.283,-.28,10,-4.3,4.3/30,82.69,83.764,.36,.26],
 // The top step extends 26 cm past the stage itself. Along the open
 // side of each stair, the floor stays at orchestra level right up to
 // the stage wall. Resolve it even in a shared 25 cm cell.
 [0,34.554,-.26,3,-4.3,.2,-105.333,-104.346,.56,.75,schoolSkew,-1],
 [0,34.554,-.26,3,-4.3,.2,-116.466,-115.483,.56,.75,schoolSkew,1],
 // Back of stage, the two changes of level below the teaching street,
 // and the twelve shallow steps next to the exhibition benches.
 [1,-105.433, .30,4,-4.3,.15,23.64,25.00,.28,.27],
 [1,-115.383,-.30,4,-4.3,.15,23.64,24.90,.28,.27],
 [0,61.964,.27,4,-4.9,.15,-86.26,-84.74,.19,.19],
 [1,-87.463,-.28,10,-5.5,.12,84.25,85.56,.22,.22],
 [1,-195.743,-.28,12,0,.125,69.83,71.51,.23,.27],
 // Two 15 cm steps beside the lower door of the east sports stair.
 [0,126.5744,-.25,2,-5.8,.15,-72.60,-71.216,.99,.91],
 // The running track is level. Only the four 1.14 m aisles rise
 // between the banners. They use the stadium axes, without rotation.
 ...standAisles.map(z=>[0,42,.34,18,0,.155,z-.534,z+.534,.22,.50,0]),
 // Sunken gym. Independent banks opening from the hall on three sides.
 [0,84.524,-.30,7,-1,1/7,-25.43,-22.94,.28,.29],
 [0,80.274,-.35,7,-1,1/7,-54.56,-52.82,.28,.29],
 [0,80.274,-.35,7,-1,1/7,-48.14,-46.43,.28,.29],
 [0,80.274,-.35,7,-1,1/7,-40.76,-38.11,.28,.29],
 [0,130.674,.30,7,-1,1/7,-37.11,-32.95,.19,.20],
 [1,-12.433,.30,7,-1,1/7,112.46,114.49,.18,.18],
 [0,120.874,-.28,6,-1,1/6,-32.57,-31.30,.19,.29],
 [0,122.674,.28,6,-1,1/6,-32.57,-31.30,.19,.29],
 [1,-62.483,-.30,7,-1,1/7,122.44,125.68,.19,.25],
 // Northernmost west court steps narrow at the pier on the upper landing.
 [0,80.274,-.35,7,-1,1/7,-63.211,-62.01,.22,.82],
]
function snap(low,high,h,span){
  // Keep the basement and the top of the room independent. Cut only
  // from shin to head in the clear strip, leaving the real soffit.
  const a=[]
  function add(l,r){
    if(a.length&&a.at(-1)>=l)a[a.length-1]=Math.max(r,a.at(-1))
    else a.push(l,r)
  }
  for(let i=0;i<span.length;i+=2)if(span[i]<low)add(span[i],Math.min(span[i+1],low))
  add(low,h)
  for(let i=0;i<span.length;i+=2)if(span[i+1]>high)add(Math.max(span[i],high),span[i+1])
  return a
}
export function fitLowSteps(jambs,changed,read,protect,index){
  fitAisles(jambs,changed,read,protect,index,snap)
  for(const [axis,start,pitch,n,base,rise,left,right,before,after,skew=schoolSkew,open=0] of runs){
    const leftEdge=open<0 ? left-.43 : left
    const rightEdge=open>0 ? right+.43 : right
    const end=start+(n-1)*pitch
    const low=pitch<0?end-after:start-before
    const high=pitch<0?start+before:end+after
    const lo=low-.55,hi=high+.55
    for(let t=Math.floor(lo*4);t<=Math.ceil(hi*4);t++){
      for(let r=Math.floor((leftEdge-.42)*4);r<=Math.ceil((rightEdge+.42)*4);r++){
        const x=(axis?r:t)/4,z=(axis?t:r)/4,k=index(x,z)
        if(jambs.has(k))continue
        const side=axis?x+skew*z:z-skew*x
        const run=axis?z-skew*x:x+skew*z
        if(side<leftEdge-.126||side>rightEdge+.126||run<low-.126||run>high+.126)continue
        const original=read(x,z),levels=new Map()
        const order=u=>Math.min(n,Math.max(0,Math.ceil((u-start)/pitch)))
        // With a 25 cm tread the two cell edges can touch two
        // different nosings. Include every height in between.
        const a=order(run-.126),b=order(run+.126)
        for(let j=open?0:Math.min(a,b);j<=(open?n:Math.max(a,b));j++){
          const h=base+rise*j
          if(protect(k,h-.11,h+1.39))continue
          levels.set(j,snap(h-.105,h+1.39,h,original))
        }
        if(!levels.size)continue
        function local(px,pz){
          const a=axis?px+skew*pz:pz-skew*px
          const s=axis?pz-skew*px:px+skew*pz
          if(a<leftEdge||a>rightEdge||s<low||s>high)return original
          if(a<left||a>right)return levels.get(s<=33.774 ? n : 0)??original
          return levels.get(order(s))??original
        }
        jambs.set(k,local)
        changed.set(k,local(x,z))
      }
    }
  }
}

// High spectator decks are continuous only on their own side of the
// announcer's section. They do not meet across the middle of the stand.
export const standHeight=x=>Math.min(2.79,Math.max(0,.155*Math.ceil((x-42)/.34)))
const stands=standAisles.map((z,i)=>({
  id:'stand'+i,section:z>0?'south':'north',name:'田径场看台',
  points:[{x:41.52,y:.044,z},{x:48.16,y:2.808,z}],
}))
const booth=boothDoors.map((z,i)=>({
  id:'booth'+i,section:'booth',name:'剧场控制室侧梯',
  points:[{x:64.3,y:.018,z},{x:62,y:1.218,z}],
}))
const service={id:'service',section:'service',name:'教学楼地库侧梯',
  points:[{x:83.55,y:-4.232,z:-160.5},{x:83.55,y:-2.857,z:-164.36}]}
export const lowRuns=[...stands,...booth,service]
// Map destinations only. They are not match spawns or control points.
export const stairPlaces=[
  {name:'田径场看台',x:48.16,z:12.5,y:2.768,landing:true},
  {name:'剧场控制室',x:63.43,z:-110.46,y:1.268,landing:true},
]
export function lowSection(p){
  if(p.flying||p.swimming||p.y>3.05)return
  const {x,z,y}=p
  if(x>41.91&&x<48.62&&Math.abs(z)>5.86&&Math.abs(z)<20.63&&y>.082){
    const lane=stands.find(s=>Math.abs(s.points[0].z-z)<.559)
    if((lane||x>47.85)&&Math.abs(y-standHeight(x))<.354)return z>0?'south':'north'
  }
  if(x>61.36&&x<63.84&&z> -115.8&&z< -104.74&&y>.145&&y<1.49){
    const side=boothDoors.some(v=>Math.abs(v-z)<.626)
    if(Math.abs(y-(side?boothHeight(x):1.2))<.26)return 'booth'
  }
  if(x>63.75&&x<64.95&&z> -114.4&&z< -106.27&&Math.abs(y-1.2)<.17)return 'booth'
  // The former dead-end service run belongs to the full B9 descent.
}
export function lowName(p){
  const section=lowSection(p)
  if(section==='booth'&&p.y>=1.18)return '剧场控制室'
  if(section)return lowRuns.find(r=>r.section===section).name
}

// The slab of the raised control booth enclosed a second, empty 1.25 m
// pocket. It has no entrance. Join it to its supporting floor, preserving
// both outside passages, both stairs, the garage, and the booth itself.
export const belowBooth=(x,z,y)=>x>=61.625&&x<64.875&&z>=-114.125&&z< -106.375&&y>=-.12&&y<1.18
export function fitBoothBase(changed,read,protect,index){
  for(let x=61.75;x<=64.75;x+=.25)for(let z=-114;z<=-106.5;z+=.25){
    const k=index(x,z)
    if(protect(k,0,1.25))continue
    const col=read(x,z)
    const at=col.findIndex((v,i)=>i%2===1&&v===0&&col[i+1]===1.25)
    if(at>=0)changed.set(k,[...col.slice(0,at),...col.slice(at+2)])
  }
}
