# 云谷雪球大战 · 全校圣诞赛

打开 Release 附件或本地构建的 `index.html`，建议使用支持 WebGL 2 和 DecompressionStream 的新版 Chrome。单文件已包含校园模型、四枚院徽、纹理、字体和音效代码，运行时无需网络或本地服务器。比赛由 1 名本机玩家和 7 名电脑选手组成。

## 开局和移动

首页点选院徽或年级。开始按钮旁的比赛设置可以切换起点、玩法、光线、难度、时长和出局所需的命中次数。首次进入默认为宿舍二楼客厅、晴日雪景、四院淘汰赛、3 分钟。可选 2、3、5、10 分钟以及不限时。不限时对局在暂停菜单中点「结束并结算」。浏览器在本机保存偏好和个人最高淘汰数。

31 个起点共用一张校园地图。选中地点后可以切换晴日和暮光，预览会随之变化。默认第一人称眼高约 0.84 米。露天长按空格乘风升空，配合方向移动，松开后滑翔，到屋顶或地面会自动落脚。遇到顶棚需要先走到露天。按 M 打开全校地图会暂停比赛，点地名后继续，青绿色实线和方向箭头标出下一段步行路线。宿舍、教学楼、剧场和地库之间支持部分跨层路线，导航会引导你找到楼梯。飞行中或无法算出步行路线时，蓝色虚线只表示目标方向。再次点该地名或空白处即可取消标记。教学区小地图会根据高度切换楼层，金线表示楼梯。定位和通行标注只用于游戏。

### 直接试跑

- 选「宿舍客厅」，从二楼进入沿弧形走廊排列的寝室。到东西两端的楼梯可上下七层。按 M 标记「食堂」，沿路线下楼。
- 选「剧场舞台」，从舞台两侧的台阶走下去，再沿观众席边上的过道上到首层。也可选择「北区地库」，标记「球馆地库」体验地下通道。
- 更多实机截图和验收范围见[室内复原说明](RESTORATION.md)。

- 在比赛设置里选「弹簧教室」，从教学楼二层走廊出发。进左前方的圆窗木门，绕过第一排课桌，向右进入两组桌椅之间的过道，穿过打开的落地玻璃门就能到露台。门窗预先打开，无需按键。二楼两排共 12 间，三楼南侧 6 间。每间课室都能双向穿行。9 处低窗可直接跨过，较高的窗台需要跳跃，未滑开的玻璃仍会挡人和雪球。
- 在这些楼层，小地图的薄荷绿色短线表示门洞和低窗，金线表示楼梯。沿起点走廊向东直走能找到中庭东侧的三段楼梯，向西能到北区西梯。教学楼东侧两处楼梯已加入分层地图，南端验证了一至四楼，北端验证了二至四楼。

- 在「比赛设置」选择「D 楼西梯」。面朝楼梯直走，第一段到平台后向左转，沿着扶手绕回去。可步行往返一至五楼。北区西梯连通一至四楼，中庭东南梯的测试路线从二楼到五楼。
- 选择「食堂」可从取餐窗口和长桌之间起步。西侧走廊可去 D 楼，东侧通道可去室外。也可以从田径场按 M 点食堂，跟着箭头走。
- 选择「教学楼中庭」可在白色墙带和暖褐色立面之间打雪仗。按 L 查看暮光下的玻璃和灯串。

| 操作 | 电脑 |
| --- | --- |
| 移动和转身 | WASD 移动，触控板单指或鼠标转向。R 快速回头，双指滑动、方向键也可转向。暂停或比赛设置可调灵敏度，100% 采用所给 SKYSHIFT 的转向系数 |
| 投球 | 左键或 F 按住连投，右键或 C 按住拉近。前三球可以快速投出，之后仍可继续投球。按住 J 在当前视野内自动选取无遮挡的对手 |
| 飞行与躲避 | 轻点空格跳跃，长按升空，松开滑翔。Shift 冲刺，按住快跑。E 短暂反弹 |
| 雪浪 | 命中三次后按 Q，以自己为中心掀起雪浪 |
| 地图和镜头 | M 地图，V 切换第一或第三人称，第三人称可按住 Shift 用滚轮调距离。L 切换暮光或晴天。H 隐藏界面和手套，再按一次恢复，比赛继续进行 |
| 其他 | 按住 Tab 查看排行，P 或 Esc 暂停，暂停菜单可选择脱困 |

触屏建议横屏。左手滑动移动，右手滑动转向，轻点对手投雪球，按住右下角雪花键自动连投，长按跳跃升空。右侧「雪浪」就绪后可点按释放。右上方的定位图标打开地图。

Mac 触控板建议右手单指转向，左手按 F 投球。按住 J 会追投视野里的对手，手动转向有优先权。内嵌浏览器若不能锁定指针，到窗口边缘可改用 R、双指滑动或方向键。灵敏度保存在当前浏览器。移动速度、转向、跳跃、短冲刺与拉近参照用户提供的 SKYSHIFT。保留孩子眼高、雪球抛物线、反弹和雪浪。

## 在中庭试一局

从教学楼中庭出发，沿雪堡边缘跑动。小地图只短暂显示刚刚看到的对手，浅蓝弧线和左右声道的脚步声能提示有人接近。出现橙色弧线时，对手正在准备投球，可以按 Shift 闪开或按 E 反弹。

- 快速投球有三格储备，每 0.64 秒恢复一格。用完仍能以常规速度连投。淘汰对手会补满储备并重置冲刺，4 秒内再次淘汰会触发连续淘汰提示。
- 累计三次直接命中或反弹命中后，Q 雪浪就绪。它能推开 9 米内无遮挡的对手，扣两格。释放时会消耗能量，即使周围没有人。出局会清空能量。
- 连续命中时每一球之间的间隔不超过 2.7 秒，三连击可获得 5 秒暴雪连投。下一球命中时还会溅到 3.8 米内无遮挡的其他对手。溅射和雪浪本身不会反复积攒能量。
- 玩家 3.5 秒没有被击中会恢复一格，之后每 1.22 秒再回一格。只剩一格时会听到心跳声。

## 比赛规则

- 四院各 2 人。按院徽文件编号顺序为旸谷（橙）、容川（黑）、栖云（蓝）、含谿（紫）。选择年级则为 G11（蓝）和 G12（红）各 4 人。
- 淘汰赛中，每淘汰一名对手，全队得 1 分。队友之间不会扣格。默认三格耗尽后出局，约 2 秒后在交战位置附近回场，短暂保护在投球后解除。
- 占点赛每 45 秒换点。进入半径 5 米的圆圈，在同一层人数占优时每秒得 1 分，平手不计。右上角地图和顶部距离提示可以帮助找点。
- 时间到或不限时对局手动结算时，全队总分最高者获胜，同分并列。捡到金铃后可在 5 秒内快速连投。

## 场景、素材与限制

建筑、连廊、球馆、庭院及屋顶来自用户提供的 CampusScene.blend，操场、看台和标牌来自《操场.glb》。模型经过合并、精简、遮蔽和光照烘焙。四枚院徽从原图转制。节日装饰、积雪、远山、部分绿化及比赛道具为游戏创作。地名是便于指路的游戏标记。地图由合并后的三维几何生成，采用 25 厘米水平网格和分层的高度区间进行碰撞检测。可在校内室外、开放连廊和屋顶之间移动，部分室内没有建模或无法进入，细小栏杆和地面起伏可能有误差。为保证比赛通行，局部绿篱、玻璃和墙面做了开口，食堂座椅不单独阻挡移动。楼梯、楼板、白椅、金属桌腿和灯面从原始模型恢复，参照同一项目的 Waymark 导览核对踏步与楼层坐标。

桌面版使用雪面法线、玻璃反射探针、动态阴影、屏幕空间接触阴影和颜色调整。触屏设备省略屏幕空间后处理。画面为写实取向的实时渲染，选手是原创风格化冬装角色。首层、近处玻璃与改建的教学区门窗透出模型内外的实际场景。其他远处高层窗后采用带视差的通用室内环境图。当前画面仍有实时渲染和模型精度限制。源文件包内含运行所需的模型和数据，不重复打包原始 Blender 工程。校园模型和标志请在授权范围内使用。

基于原《云谷雪球赛》工程改编。天空使用 Poly Haven 的 [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky)，雪地使用 [Snow 01](https://polyhaven.com/a/snow_01) 的颜色、法线、粗糙度贴图，均按 CC0 使用。标题使用 Noto Sans SC 900 字形子集，见 OFL.txt。Web Audio 合成《铃儿响叮当》片段和音效。离线 HTML 内附 Three.js、Lucide、Outfit 和 Barlow Condensed 的许可文本。

### 教学楼室内参考

- [三菱地所设计在 ARCHINA 发布的杭州云谷学校项目](http://www.archina.com/index.php?g=works&m=index&a=show&id=159133) 展示了教室、灵活空间和露台的连通方式。项目动图中的走廊、圆窗木门、木格栅、线型灯、拼桌、深色椅子与露台推拉门用于造型和配色参考。
- [都市快报探访云谷新校区](https://www.163.com/dy/article/GB3EKTCA051492LM.html) 描述了弹簧教室两侧可打开的门窗和班级门口的书包柜。

本版保留校园模型的楼板、原始踏步与大部分墙体。按原有柱距重做 18 间教学空间的局部隔断、门窗和家具。原始栏杆、窗框、部分高层墙面重新从模型提取，楼梯扶手、侧梁、平台木饰面和灯光按游戏需要补绘。阶梯平台的颜色、教室数量和陈设、开口位置、低窗及圣诞白板均为游戏化处理，不能当作学校实际的房间用途或通行示意。纸面装饰为自绘，白板记号是固定彩绘。参考图片没有打入游戏。室内烘焙遮蔽图、装饰图集和可玩的几何已包含在源码包中。原始场景的离线加工脚本和原始素材不参与 npm 构建。

### 本次加入的贴图

[学校官网](https://www.yungu.org/about)和[三菱地所设计的项目介绍](https://www.mjd.co.jp/zh-CHS/projects/26188/)用于核对项目资料。[公开校园图片搜索](https://www.baidu.com/s?wd=杭州云谷学校%20校园%20教学楼%20实景%20设计%20Yungu%20school%20campus%20architect)用于对照白色墙带、暖褐墙面、深色窗框和操场配色，未将搜索结果的照片打包进游戏。食堂以 Blender 中的实录材质和既有布局为依据。track.jpg 是从原操场模型提取的天青缓冲区、短绒草坪、草坡和蓝色跑道纹理。hall.jpg 是按食堂几何烘焙的地面遮蔽。shelter.webp 用于屋顶遮雪，levels.webp 包含五层平面轮廓。

校园模型保留来自原工程的标志、印刷物和图片。school.webp 收录 38 张去重图片。cladding.jpg 与 relief.jpg 是按表面分类的颜色与法线、粗糙度图集。积雪还会根据烘焙的露天程度、遮蔽和地形方向混合。其余照片材质来自 Poly Haven，按 CC0 使用，在本地裁切或重组后嵌入单文件。

- 建筑与场地使用 [concrete_wall_004](https://polyhaven.com/a/concrete_wall_004)、[rectangular_facade_tiles](https://polyhaven.com/a/rectangular_facade_tiles)、[white_plaster_02](https://polyhaven.com/a/white_plaster_02)、[concrete_pavement](https://polyhaven.com/a/concrete_pavement)、[metal_plate_02](https://polyhaven.com/a/metal_plate_02)、[fine_grained_wood](https://polyhaven.com/a/fine_grained_wood)、[asphalt_snow](https://polyhaven.com/a/asphalt_snow)、[large_grey_tiles](https://polyhaven.com/a/large_grey_tiles)、[grey_plaster_03](https://polyhaven.com/a/grey_plaster_03)。
- 雪地及服装使用 [snow_floor](https://polyhaven.com/a/snow_floor)、[snow_field_aerial](https://polyhaven.com/a/snow_field_aerial)、[poly_wool_herringbone](https://polyhaven.com/a/poly_wool_herringbone)、[denim_fabric_04](https://polyhaven.com/a/denim_fabric_04)、[fabric_leather_02](https://polyhaven.com/a/fabric_leather_02)。
- 暮光天空及窗后环境使用 [belfast_sunset_puresky](https://polyhaven.com/a/belfast_sunset_puresky)、[newman_cafeteria](https://polyhaven.com/a/newman_cafeteria)、[art_studio](https://polyhaven.com/a/art_studio)、[empty_play_room](https://polyhaven.com/a/empty_play_room)、[university_workshop](https://polyhaven.com/a/university_workshop)。

## 重建

使用 Node.js 22.17+ 或 24 LTS，在包含 package.json 的源码目录执行以下命令。首次安装依赖需要网络。

```sh
npm ci
npm test
npm run build
```

产物在 dist/index.html。src/game.js 管理电脑选手、计分与换点。src/core.js 保存基础常量，src/campus.js 定义地点，src/motion.js 管理物理，src/navigation.js 管理寻路。地图改动见[修地图教程](MAP.md)。src/look.js 管理转向。src/paths.js 包含预先计算的地面通行网格，src/stairways.js 保存五组教学区楼梯路线。宿舍、剧场和地库路线分别在 map/residence/routes.js、map/teaching/theatre.js 和 map/teaching/sublevel.js。src/classrooms.js 定义三排教室的通道节点和室内寻路。src/land.js 内嵌从校园几何预处理的多层碰撞区间。src/field.js、src/materials.js、src/spray.js、src/feedback.js、src/players.js、src/mitten.js、src/lens.js 与 src/view.js 负责渲染。src/main.js 和 src/map.js 管理菜单、输入及地图。test.mjs 包括穿越校园的步行路线、室外各地标飞行落地、五组楼梯双向步行与跑步、18 间教室与 9 处低窗的 108 次双向通行测试、36 条同排室内导航路线、四场室内开局测试、七条双向通道、十条自动规划的地面路线、不同帧率下的触控板增量、跨区追踪、上下层隔离、占点轮换、手动结算、分队、雪堡遮挡、快速投球、雪浪、恢复和 36 局模拟比赛。
