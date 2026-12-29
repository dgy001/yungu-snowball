import {gardenLevel} from './roofPlantPlan.js'
import {estimatedLayout} from '../teaching/roomUse.js'
import {pinnedLabel} from './destinations.js'
import {southName,streetAt} from './southContact.js'
import {lowName} from '../teaching/lowSteps.js'
import {stairName,onUpperDeck} from '../teaching/stairPlan.js'
import {onResidencePaving} from '../residence/paving.js'
import {rainGrade} from '../sports/rainFloor.js'
import {atriumFloor} from '../teaching/exhibitionPlan.js'
import { onReadingStair } from '../teaching/readingStair.js'
import { teachingLabel } from '../teaching/teachingLabel.js'
import { bridgeTop, onWalk } from './promenade.js'
import { channel } from './banks.js'
import { mouth, overDrive, section } from '../sports/ramp.js'
import { inPool, sportLevel } from '../sports/levels.js'
import { inTheatre } from '../teaching/theatre.js'
import { residenceFloor } from '../residence/routes.js'
import { roofAt } from './roofs.js'
import { stack } from '../../src/terrain.js'
import { openGround } from './openGround.js'

// Separate the layer the player occupies from the descriptive game fit-out.
const simulatedActivities=new Set([
 '旸谷学院中心','黑盒剧场','形体舞蹈室','音乐教室','协作区','实验教室','创作教室','自习教室','阅读教室','小组教室',
 '创作区','学习区','实验区','研讨区','小组学习区','共享学习区','会议室','科学教室','阅读区'
])
export function displayLocation(p) {
  const name=locationName(p)
  return (estimatedLayout(p)?.[2]===name||simulatedActivities.has(name))
    ? name+' · 模拟布置' : name
}
export function locationName(p) {
  const named=pinnedLabel(p)
  if(named)return named
  if (atriumFloor(p)) return '阶梯展厅'
  if (onReadingStair(p)) return '学习中心书梯'
  if (onWalk(p) && bridgeTop(p.x,p.z)!==undefined) return '滨河步桥'
  if (p.y<1.28 && p.y>-.4 && Math.hypot(p.x-109.3,p.z+133)<16.06) return '中心广场'
  if (p.y<.2 && channel(p.x,p.z)!==undefined && !(p.z < -250 && streetAt(p.x,p.z))) return '滨河冰面'
  if(p.z<=-245)return southName(p)
  if (mouth(p.x,p.z) || (p.y< -2.4 && overDrive(p.x,p.z) && Math.abs(section(p.z)[0]-p.x)<3.7))
    return '看台地库坡道'
  const roof=roofAt(p)
  if (roof) return roof.name
  const stair=lowName(p)??stairName(p)
  if(stair)return stair
  if(gardenLevel(p,stack))return '绿化屋面'
  if(onUpperDeck(p))return '教学楼屋面'
  if(!p.flying&&p.y>24.35&&p.y<27.8&&Math.abs(stack(p.x,p.z).at(-1)+.018-p.y)<.16){
    if(p.x>152&&p.x<232&&p.z>12&&p.z<72)return '宿舍屋面'
    if(p.x>75&&p.x<138&&p.z> -89&&p.z< -77)return '教学楼屋面'
  }
  if(p.y>-.06&&p.y<.2&&onResidencePaving(p.x,p.z))return '宿舍外廊'
  const dorm=residenceFloor(p)
  if (dorm>0) {
    if(p.x>203.57 && p.x<210.85 && p.z>52.41 && p.z<60.17)return '宿舍客厅'
    return '宿舍'
  }
  // The curved facade cuts through the rectangular route grid. Project the
  // ceiling of the actual ground-floor bay, never the rectangle onto the lawn.
  if (p.y>-.32 && p.y<2 && p.x>153 && p.x<232 && p.z>13 && p.z<71) {
    const col=stack(p.x,p.z)
    const covered=col.some((height,i)=>!(i%2) && height>2.7 && height<5.25)
    if(covered){
      // The canopy also covers the paving in front of the two end doors.
      if(p.x<165.5 && (p.x-157.535)*.454+(p.z-20.922)*.891<0)return '宿舍外廊'
      if (p.x>220 && p.z>51 && p.z<59) return '宿舍洗衣房'
      if (p.x>168 && p.x<193 && p.z>45 && p.z<57) return '宿舍活动厅'
      return p.z>=66 ? '宿舍附房' : '宿舍门厅'
    }
    return '宿舍前院'
  }
  if (p.y> -1.81 && p.y<2.5 && rainGrade(p.x,p.z)!==undefined)return '风雨球场'
  if (sportLevel(p)) {
    if (inPool(p.x,p.z)) return '游泳馆'
    return p.z < -39 ? '室内篮球馆' : '羽毛球馆'
  }
  if (inTheatre(p)) {
    if (p.x>=61.55) return '剧场后廊'
    if (p.x>=34.55 || p.y< -3.94) return '剧场观众席'
    return '多功能厅舞台'
  }
  if (p.y < -2) return p.z < -78.2 && p.y > -5.1 ? '教学楼地库' : '球馆地库'
  // The stair landings protrude into two galleries. Do not label an entire
  // straight hall as a staircase simply because the stair start is closer.
  if (p.y>-.35 && p.y<21) {
    if(p.x>65.13 && p.x<69.49 && p.z> -97.86 && p.z< -94.27)return 'D 楼东梯'
    if(p.y<8 && p.x> -7.99 && p.x< -2.22 && p.z> -160.74 && p.z< -156.86)return '教学楼东梯'
    if(p.x>124.31 && p.x<129.31 && p.z> -31.87 && p.z< -28.21)return '中庭西北梯'
  }
  if (p.y<1.7 && p.x>4.16 && p.x<13.65 && p.z> -165.34 && p.z< -157.04)return '书谷'
  if (p.y>-.36 && p.y<1.8 && p.x>122.01 && p.x<126.03 && p.z>=-76.24 && p.z< -69.4)
    return p.z < -72.94 ? '食堂' : '食堂侧廊'
  if (p.y>-.36 && p.y<1.8 && p.x>75.85 && p.x<122.01 && p.z>=-76.24 && p.z< -72.98)
    return '食堂'
  if (p.y<1.8 && p.z< -76.24 && !(p.x>126.31 && p.z> -78.34) && p.z> -98.2 && p.x>75.85 && p.x<135) return '食堂'
  if (p.y<1.8 && p.z< -76 && p.z> -98 && p.x>=68 && p.x<75.85) return '体育展廊'
  if (p.y> -.4 && p.y<1.5 && p.x>=130 && p.x<159 && p.z> -31 && p.z< -6) return '游泳馆'
  const teaching=teachingLabel(p)
  if (teaching) return teaching
  const {x,y,z}=p
  if(y>8.94 && y<11.82 && x>75.8 && x<125.41 && z> -72.84 && z< -37.36)return '空中庭院'
  if(y<1.83 && x>4.24 && x<25.12 && z> -120.31 && z< -98.15)return '展陈大厅'
  if(y>-.25 && y<1.83 && x>=73 && x<=89 && z>=-131 && z<=-116 && stack(x,z).includes(9.625))return '临河连廊'
  if(y<1.83 && x>58 && x<73.45 && z> -123.47 && z< -99.52)return '钢琴长廊'
  if(y<1.83 && x>59 && x<72 && z> -228.59 && z< -219.86)return '项目工坊'
  if(y<1.83 && x>125.5 && x<135.3 && z> -78.43 && z< -31.38)return '体育馆侧厅'
  if(y> -1.7 && y<21.33 && x> -10 && z< -3.27 &&
    ((z> -232.5 && z< -97 && x<85) || (z> -98 && x>58 && x<161))) {
    // A gallery can be open to one side. Use the overhead slab at the
    // player's location, not the topmost storey in the plan projection.
    const col=stack(x,z)
    for(let i=0;i<col.length;i+=2){
      if(col[i]-y>=1.62 && col[i]-y<6.2)return '教学走廊'
    }
    if(y>2.2)return '露台'
  }
  return openGround(p)
}
