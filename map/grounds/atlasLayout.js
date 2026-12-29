// True north lies about 18° towards negative X from the long
// Z-axis of the athletics field. Rotate presentation only, never shared poses.
export const north=[-1/Math.sqrt(10),3/Math.sqrt(10)]
const co=-north[1],si=-north[0]
export const tilt=Math.atan2(si,co)
const main=[[-77,119],[258,119],[244,5],[156,-142],[115,-245],[-77,-245]]
const south=[[-39,-282],[106,-278],[173,-470],[18,-493],[-35,-344]]
const profiles={all:main.concat(south),main,south:south.concat([[90,-236]])}
const overview=new Set(['田径场','教学楼中庭','中心广场','宿舍前院','食堂','风雨球场','多功能厅舞台'])
const names=new Set(['田径场','宿舍前院','中心广场','风雨球场','教学楼中庭','食堂','多功能厅舞台','弹簧教室','屋顶花园','游泳馆','室内篮球馆','空中庭院'])
export const mapState={region:'all',zoom:1,dx:0,dy:0,highlight:null}
export function mapRegion(region='all'){
  Object.assign(mapState,{region,zoom:1,dx:0,dy:0,highlight:null})
}
export function frame(w,h,state=mapState) {
  const small=w<820||h<490, sidebar=small?0:264
  const left=small?6:22,right=w-sidebar-(small?6:42),top=h<490?48:72,bottom=h-(h<490?30:46)
  const x=(right+left)/2,y=(top+bottom)/2
  const pts=profiles[state.region]
  const xs=pts.map(([x,z])=>co*x-si*z),ys=pts.map(([x,z])=>si*x+co*z)
  const a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys)
  const scale=Math.max(.18,Math.min((right-left-30)/(b-a),(bottom-top-16)/(d-c)))*state.zoom
  const ox=x-(a+b)*scale/2+state.dx,oy=y-(c+d)*scale/2+state.dy
  const project=(x,z)=>[ox+(co*x-si*z)*scale,oy+(si*x+co*z)*scale]
  return {ox,oy,scale,left,right,top,bottom,small,x,y,project}
}
export function magnify(w,h,factor,px,py) {
  const f=frame(w,h)
  const old=mapState.zoom
  mapState.zoom=Math.min(5,Math.max(.75,old*factor))
  const k=mapState.zoom/old
  mapState.dx=k*mapState.dx+((px??f.x)-f.x)*(1-k)
  mapState.dy=k*mapState.dy+((py??f.y)-f.y)*(1-k)
  pan(w,h,0,0)
}
export function pan(w,h,dx,dy){
  const f=frame(w,h),r=mapState.zoom
  const clamp=(u,d)=>Math.max(-d,Math.min(d,u))
  mapState.dx=clamp(mapState.dx+dx,(f.right-f.left)*r*.48)
  mapState.dy=clamp(mapState.dy+dy,(f.bottom-f.top)*r*.48)
}
// Layout and hit-test in screen coordinates so labels stay upright, retain
// a touch target and never inherit the bearing of the map below them.
export function layout(f,places,pin=null,player=null) {
  const used=[],labels=[]
  const {left,right,top,bottom,scale,small}=f
  const reserve=(x,y,hw,hh)=>used.push({x,y,hw,hh})
  // Match the compass, metre bar and touch tools rather than hiding
  // labels afterwards and leaving invisible click targets.
  reserve(right-27,top+30,15,23)
  reserve(left+62,bottom-22,56,16)
  reserve(right-27,bottom-74,23,68)
  if(small)reserve(left+105,top+19,102,15)
  const tools=used.slice()
  if(player)reserve(...f.project(player.x,player.z),13,12)
  if(pin)reserve(...f.project(pin.x,pin.z),6,5)
  const important=q=>q===mapState.highlight?4:q===pin?3:q.primary?2:overview.has(q.name)?1.5:names.has(q.name)?1:0
  // Reserve dots before placing type. At the same X,Z (e.g. the courtyard
  // and its deck) only one dot fits. Keep its true position and let players
  // choose the occupied level, rather than shifting the dot onto a path.
  const candidates=[]
  for(const area of [...places].sort((a,b)=>important(b)-important(a))){
    const [px,py]=f.project(area.x,area.z)
    if(px<left+3||px>right-3||py<top+3||py>bottom-3)continue
    if(tools.some(p=>Math.abs(px-p.x)<=p.hw+3&&Math.abs(py-p.y)<=p.hh+3))continue
    const shared=candidates.find(q=>(q.px-px)**2+(q.py-py)**2<49)
    if(shared){
      shared.nearby.push(area)
      continue
    }
    const importance=important(area)
    const major=importance>0
    if(!major&&scale<(small?1.64:1.91))continue
    if(importance===1&&scale<1.29)continue
    if(small&&scale<.72&&importance<2&&!['中心广场','田径场','教学楼中庭','宿舍前院','食堂'].includes(area.name))continue
    candidates.push({area,px,py,importance,major,nearby:[area]})
  }
  for(const q of candidates)reserve(q.px,q.py,3,3)
  for(const {area,px,py,importance,major,nearby} of candidates){
    const size=small?(major?12:11):major?14:12
    const hw=Array.from(area.name).reduce((v,c)=>v+(/[\x00-\x7f]/.test(c)?.298:.5)*size,6)
    let best=Infinity,at
    const hh=small?9:10.5
    // A displaced name can suggest a different building. Keep the text
    // next to the dot or defer it to a closer zoom or a search result.
    const limit=importance>=3?102:major?37:24
    const gap=7
    const xs=[0,hw*.54,-hw*.54,hw+gap,-hw-gap,hw+17,-hw-17]
    const heights=[-hh-gap,hh+gap,0,-hh-16,hh+16,-hh-27,hh+27]
    if(importance>=3)heights.push(-54,54,-76,76,-98,98)
    for(const dy of heights)for(const dx of xs){
      const x=Math.max(left+hw,Math.min(right-hw,px+dx)), y=py+dy
      if(y<top+11||y>bottom-11)continue
      const edge=Math.hypot(Math.max(0,Math.abs(x-px)-hw),Math.max(0,Math.abs(dy)-hh))
      if(edge<gap-1||edge>limit)continue
      const score=edge+.17*Math.abs(x-px)+(dy>0?1:0)
      if(score>=best)continue
      if(used.some(p=>Math.abs(p.x-x)<hw+p.hw+3&&Math.abs(p.y-y)<hh+p.hh+1.75))continue
      best=score;at={x,y,hw,hh}
    }
    if(!at)continue
    used.push(at)
    labels.push({...at,area,px,py,size,major,nearby})
  }
  return labels
}
// Hit the painted label first, then its dot, then the short touch margin.
// A shared dot opens a floor choice. Its text still goes directly to the label.
export function targets(labels,x,y) {
  let text,mark,best=12,radius=8
  for(const q of labels){
    const dx=Math.max(0,Math.abs(x-q.x)-q.hw),dy=Math.abs(y-q.y)
    if(!dx&&dy<=q.hh)return [q.area]
    const gap=Math.hypot(x-q.px,y-q.py)
    if(gap<radius){radius=gap;mark=q}
    const score=Math.hypot(dx,dy)
    if(score<best){best=score;text=q.area}
  }
  return mark?mark.nearby:text?[text]:[]
}
export function hit(labels,x,y) {
  return targets(labels,x,y)[0]??null
}
