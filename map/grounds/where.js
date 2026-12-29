import { displayLocation } from './location.js'
import { residenceFloor } from '../residence/routes.js'
import { storeys } from '../teaching/stairAccess.js'

export function teachingFloor(y) {
  let nearest=0
  for(let i=1;i<storeys.length-1;i++)
    if(Math.abs(storeys[i]-y)<Math.abs(storeys[nearest]-y))nearest=i
  return nearest
}

// A single altitude lookup cannot distinguish a sunken court from B1,
// the spectator tier from the stage, or the dormitory's seven levels
// from the five in the teaching wings.
function level(p,name) {
  if(p.flying||name==='校园上空'||name==='教学楼中庭')return ''
  if(/屋面|屋顶/.test(name))return 'RF'
  if(/步桥|冰面|地库坡道|看台|弯道|田径场|广场|^室外|步道|车道|前院|林地|沿线|绿地|草地|号门|荆大路/.test(name))return ''
  if(p.z< -245){
    if(name==='天空之城')return '2F'
    if(name==='四季庭院'||name==='幼儿园门廊')return '1F'
    if(name==='幼儿园环廊')return p.y>8?'3F':p.y>3.7?'2F':'1F'
    return ''
  }
  if(name==='多功能厅舞台')return '舞台层'
  if(name==='剧场后台')return 'B1'
  if(name==='剧场观众席')return p.y<-.2?'阶梯席':'后排'
  if(name==='风雨球场'||name==='室内篮球馆'||name==='羽毛球馆')return '下沉层'
  if(name==='游泳馆')return '泳池层'
  if(name.includes('地库')||p.y< -2)return 'B1'
  const dorm=residenceFloor(p)
  if(dorm>=0)return (dorm+1)+'F'
  if(name==='校园'||name==='阶梯展厅')return ''
  return (teachingFloor(p.y)+1)+'F'
}
export function where(p) {
  const title=displayLocation(p),suffix=level(p,title)
  return suffix?title+' · '+suffix:title
}
