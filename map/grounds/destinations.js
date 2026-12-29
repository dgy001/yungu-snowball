// Navigation pins are independent of the 31 match slots and their saved IDs.
// Use a reachable point on the correct storey, including the two layers of
// the auditorium and the two levels in the centre of the kindergarten.
const at=(name,x,y,z,detail,search='',primary=false)=>({name,x,y,z,detail,search,primary,landing:true})
export const gates=[
  at('1 号门',150,.018,78.1,'灯彩街','一号门 北门 灯彩街 Gate 1',true),
  at('2 号门',-40.3,-.122,-89,'荆大路 269 号','二号门 荆大路 Gate 2',true),
]
export const landmarks=[
  ...gates,
  at('滨河步桥',80.78,1.414,-277.56,'主校区 ↔ 幼儿园','人行桥 连桥',true),
  at('云谷幼儿园',70,.018,-388,'南地块 · 门廊','幼儿园入口',true),
  at('天空之城',71,4.218,-422,'幼儿园 · 2F','中心平台',true),
  at('四季庭院',71,-.122,-422,'幼儿园 · 1F','春夏秋冬 中庭'),
  at('幼儿园小球场',-1,-.031,-335,'幼儿园 · 室外','足球场',true),
  at('幼儿园活动场',45.74,-.047,-329.9,'幼儿园 · 室外','跑道'),
  at('幼儿园门口',-13,-.017,-367,'荆大路 209 号','幼儿园 园门',true),
  at('学习中心阅读区',27,6.018,-112.5,'学习中心 · 2F','图书馆 书架',true),
  at('学习中心书梯',52.1,5.768,-121.32,'学习中心 · 2F → 4F','书墙 阶梯'),
  at('D421',80.155,14.393,-33.134,'D 楼 · 4F','D421 教室 教学楼',true),
  at('剧场观众席',59.5,.018,-112.25,'多功能厅 · 后排','礼堂 报告厅 音乐厅'),
  at('剧场后廊',63.115,.018,-117.5,'多功能厅 · 1F','礼堂 报告厅 音乐厅'),
  at('旸谷学院中心',20.34,5.768,-104.812,'教学楼 · 2F · 模拟布置','学院'),
  at('黑盒剧场',59.25,14.393,-107,'教学楼 · 4F · 模拟布置','小剧场 黑盒子'),
]
export const aliases=new Map([
  ['滨河西广场','东广场'],['D 楼东梯','D 楼西梯'],['中庭西北梯','中庭东南梯'],['教学楼东梯','北区西梯'],
  ['滨河草地','栈道 北岸栈道 南岸栈道 滨河 河畔'],['冬日教室','普通教室 节日布置 圣诞'],
  ['多功能厅舞台','剧场舞台 剧场 礼堂 报告厅 音乐厅 演出'],['食堂','餐厅 档口 餐饮'],
  ['宿舍活动厅','宿舍一楼 公共活动厅'],['弹簧教室','教学楼 伸缩教室 玻璃'],
  ['田径场','操场 足球场 跑道'],['风雨球场','室外球场 篮球场 雨棚'],
  ['室内篮球馆','体育馆 篮球场'],['羽毛球馆','体育馆'],['游泳馆','体育馆 泳池'],
  ['中心广场','北侧林地 圆形广场 台阶'],['教学楼地库','北区地库 停车场 B1'],['球馆地库','停车场 B1'],
])
export function pinnedLabel({x,y,z}){
  if(y>-.4&&y<1.85){
    if(x>136.7&&x<155.2&&z>74.5&&z<=86)return '1 号门'
    if(x>=-46&&x< -27&&z> -96&&z< -81.6)return '2 号门'
    if(x>=-46&&x< -37.5&&z> -213&&z< -199)return '荆大路侧门'
    if(x<-40.4&&z>=-245)return '荆大路'
    if(z>74.2&&x>=163.3&&x<225.5)return '宿舍外侧车道'
    if(z>75.1&&x>=59&&x<136.7)return '风雨球场外侧车道'
    if(z>80&&x>=-35&&x<239)return '灯彩街沿线'
  }
  if(Math.abs(y-14.4)<1.57&&x>75.94&&x<84.139&&z> -37.614&&z< -28.44)return 'D421'
  if(x>19.16&&x<25.25&&z> -115.48&&z< -105.7&&Math.abs(y+4.232)<.62)return '剧场后台'
}

// The arena is sunken, the auditorium occupies two levels, and the two
// accessible roofs are at different elevations. A metre tally cannot name them.
const details=new Map([
  ['冬日教室','教学楼 · 2F · 节日布置'],
  ['田径场看台','田径场 · 上排'],['剧场控制室','多功能厅 · 控制室层'],
  ['球馆屋顶','风雨球场 · 屋面'], ['屋顶花园','教学楼 · 屋面'],
  ['多功能厅舞台','剧场 · 舞台层'],['空中庭院','体育馆上方 · 3F'],
  ['室内篮球馆','体育馆 · 下沉层'],['羽毛球馆','体育馆 · 下沉层'],
  ['游泳馆','体育馆 · 泳池层'],['风雨球场','有顶球场 · 下沉层'],
  ['宿舍活动厅','宿舍 · 1F'],['宿舍客厅','宿舍 · 2F'],
  ['弹簧教室','教学楼 · 2F'],['教学楼地库','教学楼 · B1'],['球馆地库','体育馆 · B1'],
])
const outside=new Set(['田径场','教学楼中庭','滨河西广场','宿舍前院','中心广场','南弯道','北弯道','连廊广场','滨河草地'])
export function placeDetail(p){
  return p.detail??details.get(p.name)??(outside.has(p.name)?'主校区 · 室外':
    p.y>22?'屋面':p.y< -2?'B1':p.y>1.45?Math.max(2,Math.round((p.y-1.5)/4.3)+1)+'F':'1F')
}

// An old link or sign may still use the local axis names. Allow those
// as queries only. An exact current name always wins the Enter key.
const flat=s=>s.normalize('NFKC').toLowerCase().replace(/[\s·]/g,'')
export function findPlaces(places,text) {
  const query=flat(text)
  if(!query)return places
  function rank(p){
    const name=flat(p.name)
    if(name===query)return 0
    if(name.startsWith(query))return 1
    if(name.includes(query))return 2
    const alternate=[p.search,aliases.get(p.name),placeDetail(p)]
    if(alternate.some(t=>t&&flat(t).includes(query)))return 3
    return 4
  }
  return places.map(p=>[p,rank(p)]).filter(([,r])=>r<4).sort((a,b)=>a[1]-b[1]).map(([p])=>p)
}
