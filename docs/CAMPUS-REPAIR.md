# 云谷雪球大战 · 校园地图修复记录

基于 [main 的 20ce548](https://github.com/dgy001/yungu-snowball/commit/20ce5482c3def4587f8808be3905cdddcf474c86)。原来的 31 个开局编号、0.84 米眼高和比赛规则保留。校外远景、无法逐间核实的室内陈设以及部分开口按游戏需要模拟。这里的坐标和导航仅供游戏使用。

## 三条试走路线

1. **从主校区去幼儿园**。选「中心广场」，按 **M** 搜索「四季庭院」。从教学楼旁进入木步桥，沿活动场旁的木步道进门廊。再选「天空之城」，走楼梯到二层。点地图双圈可以在同一平面位置选不同楼层。
2. **从后排走到舞台**。选「多功能厅舞台」，导航到「剧场观众席」，再到「剧场后廊」。原来标作多功能厅的宿舍区域改叫「宿舍活动厅」。点旧控制室下的定位串，角色会在上方平台着地。
3. **从教室走到屋顶**。选「弹簧教室」，搜索「D421」，再标记「屋顶花园」。检查门槛、楼梯转折和左上角的楼层。用飞行到达孤立屋面后，先按指引返回可走的落点。

## 主要变化与依据

| 范围 | 游戏中的变化 | 依据和保留的限制 |
| --- | --- | --- |
| 方位与地名 | 全校图近似朝北，小地图随视线转动。改正弯道、广场、楼梯和河岸的方向。旧名称仍可搜索。 | 依据[设计方总图与航拍](https://www.archina.com/index.php?a=show&g=works&id=159133&m=index)和[建筑设计资料](https://www.mjd.co.jp/zh-CHS/projects/26188/)，以田径场、弧形宿舍、步桥和河道作参照。北向在游戏平面的近似向量为 `(-1,3)/√10`。原坐标不旋转。 |
| 校门与街道 | 1 号门接灯彩街，2 号门接荆大路。补入接送车道、路标、过街线、路侧绿化和西侧车行桥，移除重复道路和重叠远景楼体。 | 对照[校方访校信息](https://www.yungu.org/news/detail?id=68)中的中英地址、总图和 [World Imagery](https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9)。门楼尺寸、标牌样式和校外楼体只做近似复原。 |
| 步桥与南地块 | 按河岸线连接两端栏杆、铺板和碰撞。补入幼儿园门廊、椭圆环廊、四季庭院、二层平台、活动场、球场和接送区。桥上和桥下使用不同的高度、导航与地图符号。 | 参考[校方建校记录](https://www.yungu.org/news/detail?id=115)和[幼儿园地址](https://www.yungu.org/news/detail?id=51)。儿童教室内部、平台精确尺寸和屋面设备排布未获竣工资料核实。旧截图的 `X 141.627，Z −222.08` 位于滨河林地。实际游戏步桥南端在 `X 66，Z −313` 附近。 |
| 教学楼 | 按房间边界和实际楼层分配名称，修正门口家具、窗台、楼梯、露台门槛、绿化屋面和天窗。二楼 12 处窗下墙和三楼 6 处落地开口分开处理。 | 对照[校方公开模型存档](https://github.com/dgy001/yungu-snowball/releases/tag/v0.3.0-r27)和游戏基础模型。三楼窗型存在模型差异。B9 侧梯续接的两段沿用游戏补建。三到五楼的 6 处浅凹位保留原背墙，模拟楼层导视用于区分门洞。 |
| 多功能厅与食堂 | 分开舞台、后台、阶梯席、后排、控制室和后廊。调整 375 个座位的靠背、过道和照明。整理食堂桌椅、档口和取餐动线。 | 剧场参照[设计方室内照片](https://www.archina.com/index.php?a=show&g=works&id=159133&m=index)，食堂与学习中心参考[探校实景](https://m.igo.cn/kp/info/details/510127.shtml)。375 是游戏模型的座位数。 |
| 学习中心与模拟布置 | 阅读区加入圆形书架、围合座位和书车。加入椭圆实验桌。共享工位、讨论座等推定用途在位置栏提示「模拟布置」。 | [建校记录](https://www.yungu.org/news/detail?id=115)和照片可以支持家具类型。`map/teaching/roomUse.js` 的 78 处推定布置并未逐间核实。房间内部索引与真实门牌分开，保留有可读标牌依据的 D421。 |
| 宿舍与看台 | 区分宿舍外廊、前院、门厅、活动厅和附房。打开两扇宿舍端门与四扇看台器材间门，保留玻璃挡球。封住看台下原先可以落入的空腔。 | 门扇角度属于游戏通行调整，不能据此判断现实开闭状态。门牌只沿用可辨认的信息，模糊小字改成游戏导向图。 |
| 仍需实景核对 | 篮球馆侧边 `X 80.4，Z −70.81` 附近，低处有空隙，上部有墙，两边地面又有约一米高差。 | 整校模型与楼层模型均未显示完整门洞，保留墙体，使用已确认的通道导航。其他不确定处按表中说明处理。 |

## 实测范围

- `npm run check` 和 `npm test` 的 367 项检查通过。36 场固定种子模拟赛共 194,400 个逻辑帧。另测 216 次弹簧教室走跑、36 条室内路线。
- 50 个地点逐一作为出发点，分别到其余 49 个目的地，以普通速度和冲刺重放，4,900 次全部到达。另测新开的 6 道门附近 348 次往返及幼儿园环廊 189 个可站立位置的 378 次返程。抽查的 70 处可站立高位均能取得并完成回中心广场的路线。
- 按模型范围以 0.265 米间距扫描可站点，78 间教室和 50 个其他房间合计，误显示「教学走廊」从 2,881 / 59,661 降至 0 / 59,756。家具移动使采样总数改变。独立走廊、专用陈列物和近似外框不计入这个指标。
- 392 条开口中心线在两侧各 0.62 米处测试正反走跑和雪球通路。两侧扩至 0.9 米时，386 条通过，另外 6 条是上述有背墙的浅凹位。这个数字不能解释为每扇门外两米都没有家具。
- 8 种屏幕尺寸、3 个区域、4 档缩放，复核 1,538 个可见圆点和地名。Chrome 打开 `npm run build` 生成的离线 HTML，检查旧定位、鼠标、键盘、模拟触屏、双指缩放、选择楼层和取消导航。未用实体手机。
- 两种本机服务各用两个客户端运行 `npm run test:rooms`，均通过。使用独立测试目录和临时测试公钥，连接限制在回环地址。没有连接真实服务器或进行外部部署。
- 18 个机位的浏览器动画回调在复测时均约 33 毫秒一帧。另做连续渲染计时，两版在不同时段的差异较大，部分室内机位修复版耗时更高。未验证所有设备都能稳定 60 帧。
- 保留 `tools/base.json` 的九个原始分块和 `src/land.js`、`src/paths.js`、`src/levels.webp`、`src/shelter.webp`。修复在加载时叠加。没有把外部照片、卫星图或独立校园素材包嵌入游戏。

## 同机位对照

以下图片来自游戏。左列为原版，右列为修复版。带界面的画面按相同定位串启动。其他画面在同一相机、光线和视角下隐藏界面采集。地图前后采用同一玩家位置，方向和范围已调整。

### 01 · 全校与两岸

| 核对点 | 原版 | 修复版 |
| --- | --- | --- |
| 全校地图 | ![全校地图原版](campus-check/map-before.jpg) | ![全校地图修复版](campus-check/map-after.jpg) |
| 1 号门 · 灯彩街 | ![1 号门 · 灯彩街原版](campus-check/Ogate1-before.jpg) | ![1 号门 · 灯彩街修复版](campus-check/Ogate1-after.jpg) |
| 2 号门 · 荆大路 | ![2 号门 · 荆大路原版](campus-check/Egate-before.jpg) | ![2 号门 · 荆大路修复版](campus-check/Egate-after.jpg) |
| 幼儿园门廊 | ![幼儿园门廊原版](campus-check/Cdoor-before.jpg) | ![幼儿园门廊修复版](campus-check/Cdoor-after.jpg) |
| 天空之城 · 2F | ![天空之城 · 2F原版](campus-check/Osky-before.jpg) | ![天空之城 · 2F修复版](campus-check/Osky-after.jpg) |
| 主校区桥头 | ![主校区桥头原版](campus-check/Pout-before.jpg) | ![主校区桥头修复版](campus-check/Pout-after.jpg) |

### 02 · 位置与楼层

| 核对点 | 原版 | 修复版 |
| --- | --- | --- |
| 中心广场 · 第一处 | ![中心广场 · 第一处原版](campus-check/plaza-before.jpg) | ![中心广场 · 第一处修复版](campus-check/plaza-after.jpg) |
| 宿舍前院 | ![宿舍前院原版](campus-check/dorm-before.jpg) | ![宿舍前院修复版](campus-check/dorm-after.jpg) |
| 剧场观众席 · 后排 | ![剧场观众席 · 后排原版](campus-check/auditorium-before.jpg) | ![剧场观众席 · 后排修复版](campus-check/auditorium-after.jpg) |
| 多功能厅舞台 | ![多功能厅舞台原版](campus-check/stage-before.jpg) | ![多功能厅舞台修复版](campus-check/stage-after.jpg) |

### 03 · 门窗与通道

| 核对点 | 原版 | 修复版 |
| --- | --- | --- |
| B1 门口 · 三联柜移位 | ![B1 门口 · 三联柜移位原版](campus-check/Arack-before.jpg) | ![B1 门口 · 三联柜移位修复版](campus-check/Arack-after.jpg) |
| 二楼连廊 · 教室入口 | ![二楼连廊 · 教室入口原版](campus-check/door-before.jpg) | ![二楼连廊 · 教室入口修复版](campus-check/door-after.jpg) |
| 看台器材间 | ![看台器材间原版](campus-check/Vfront2-before.jpg) | ![看台器材间修复版](campus-check/Vfront2-after.jpg) |
| 成对浅凹位 · 3F | ![成对浅凹位 · 3F原版](campus-check/stair-before.jpg) | ![成对浅凹位 · 3F修复版](campus-check/stair-after.jpg) |

### 04 · 教室边界

| 核对点 | 原版 | 修复版 |
| --- | --- | --- |
| L1-North-C03 | ![L1-North-C03原版](campus-check/L1-North-C03-before.jpg) | ![L1-North-C03修复版](campus-check/L1-North-C03-after.jpg) |
| L4-South-C02 | ![L4-South-C02原版](campus-check/L4-South-C02-before.jpg) | ![L4-South-C02修复版](campus-check/L4-South-C02-after.jpg) |

### 05 · 家具与光线

| 核对点 | 原版 | 修复版 |
| --- | --- | --- |
| 多功能厅 · 暮光 | ![多功能厅 · 暮光原版](campus-check/Lstage2-1-before.jpg) | ![多功能厅 · 暮光修复版](campus-check/Lstage2-1-after.jpg) |
| 学习中心 · 阅读岛 | ![学习中心 · 阅读岛原版](campus-check/Iseats-before.jpg) | ![学习中心 · 阅读岛修复版](campus-check/Iseats-after.jpg) |
| 食堂 · 档口和座位 | ![食堂 · 档口和座位原版](campus-check/Jgrade-before.jpg) | ![食堂 · 档口和座位修复版](campus-check/Jgrade-after.jpg) |
| 教学楼绿化屋面 | ![教学楼绿化屋面原版](campus-check/Hgarden-before.jpg) | ![教学楼绿化屋面修复版](campus-check/Hgarden-after.jpg) |
