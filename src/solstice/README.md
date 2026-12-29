# 破土的树木与环境素材

这些文件来自 [Poly Haven](https://polyhaven.com/license) 的 CC0 素材，已转换成离线构建使用的格式。所有材质与几何数据随 HTML 打包。网页运行时不访问素材站点。

| 文件 | 来源和用途 |
| --- | --- |
| `silverFir.bin`、`sprig.webp` | [Fir Tree 01](https://polyhaven.com/a/fir_tree_01) 的 A 株高细节模型。保留枝杈的三角网格，将针叶顶点按体素聚合，重塑树冠比例，估算日光、天光遮蔽。小枝的颜色和遮罩合为带透明通道的纹理。 |
| `cedar.jpg`、`ridge.jpg` | [Bark Brown 02](https://polyhaven.com/a/bark_brown_02) 的树皮颜色和 OpenGL 法线。 |
| `turf.jpg`、`grit.jpg` | [Rocky Terrain 02](https://polyhaven.com/a/rocky_terrain_02) 的地表颜色和法线，叠加操场白线、霜和草叶。 |
| `undercut.jpg`、`loam.jpg` | [Excavated Soil Wall](https://polyhaven.com/a/excavated_soil_wall) 的土层颜色和法线，供断面和带土的根使用。 |
| `root.jpg` | [Roots](https://polyhaven.com/a/roots) 的漫反射纹理，用于草皮下的细根和碎块。 |
| `evening.jpg`、`clear.jpg` | [Belfast Sunset (Pure Sky)](https://polyhaven.com/a/belfast_sunset_puresky) 与 [Cloud Layers](https://polyhaven.com/a/cloud_layers) 的天空全景，裁剪天空部分并缩放。近处云层、尘土与远山由实时着色器和几何体生成。 |

## 树冠文件格式

`festivalTree.js` 以小端序读取连续的三个 uint32，分别为针叶簇数、枝条顶点数和索引数。其后依次为以下数据。

1. 46,152 条 10 字节记录。每条以三个 int16 保存 XYZ，再用四个 uint8 表示日光、天光、密度和固定随机数。
2. 12,892 个枝条顶点，每个用三个 int16 保存 XYZ。两类坐标的量化步长均为 1/64 米，原点在树根处。
3. 64,266 个 uint16 索引，每三个索引组成一个三角形。

主干、外侧木质分叉、垂根、盘山步道、木屋和灯光都在运行时生成。通行面仍由 `../festivalPaths.js` 提供，客户端与联机房间共用。
