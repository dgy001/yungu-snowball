import { insideTrack } from '../sports/pitch.js'
import { arcadeFloor } from './arcade.js'
import { mainBank } from './watercourse.js'

// The nearest start is often on the other side of a fence, building or
// river. Only enter here once the actual slab, room and stair checks fail.
export function openGround({x,y,z}) {
  const az=Math.abs(z)
  if(x>41.9 && x<49.48 && az<22.52 && y>-.23 && y<4.55){
    if(y<1.65&&x>46.25&&x<48.96&&az>6.92&&az<17.62)return '看台器材间'
    return '田径场看台'
  }
  if(y>2.2)return '校园上空'
  if(y< -1.84)return '校园'
  if(insideTrack(x,z)){
    if(az<=33 || (az<=36.5&&x>=-17.925&&x<=28.925))return '田径场'
    return z>0?'北弯道':'南弯道'
  }
  if(x< -10.3){
    if(z< -227)return '滨河步道'
    if(z< -99)return '教学楼外侧步道'
    if(z< -79.5)return '校门广场'
  }
  if(z<=-228.6)return x<mainBank(z)?'滨河步道':'滨河林地'
  if(x>=84.6){
    const bank=mainBank(z)
    if(x>bank)return '滨河林地'
    if(z< -203.9&&z>=-221.8&&x>93.55)return '滨河草地'
    if(z< -154)return x<100?'教学楼外侧步道':'滨河绿地'
    if(z< -98.25){
      if(x<95.75)return '教学楼外侧步道'
      if(x<130.5&&z> -154&&z< -109.5)return '广场绿地'
      return x>bank-7?'滨河步道':'滨河绿地'
    }
    if(x>135.3&&z< -30.9){
      if(x>bank-6)return '滨河步道'
      if(x<=171.32&&z>=-59.3)return '滨河西广场'
      return '滨河绿地'
    }
    if(x>=159 && z<1.1)return x>bank-6?'滨河步道':'滨河绿地'
    if(x>=154 && z>=1.1)return x>233.4?'宿舍外侧步道':'宿舍前院'
  }
  if(z< -151.375)return '教学楼中庭'
  if(z< -120.625 && (arcadeFloor(x,z)!==undefined||x>=-8.625))return '连廊广场'
  if(z< -98.2)return x<4.21?'校门广场':'教学楼外侧步道'
  if(z< -80.4&&x<4.21)return '校门广场'
  if(z< -77)return '教学楼外侧步道'
  if(x>59.5&&z< -7.8)return '体育馆外侧步道'
  if(x>59.5)return '风雨球场外侧步道'
  if(x>50.9||(x>42.1&&az<36.5))return '看台外侧步道'
  if(z>78.36)return '灯彩街沿线'
  return '田径场外沿'
}
