# 云谷雪球大战

云谷同学校园共建项目。用 Three.js 做一个能在学校走廊、教室、操场和露台打雪仗的圣诞游戏。当前是一个本地玩家和七个电脑选手，支持四院或年级淘汰和占点。

[下载试玩](https://github.com/dgy001/yungu-snowball/releases/latest) · [认领任务](https://github.com/dgy001/yungu-snowball/issues) · [操作说明](docs/PLAY.md) · [协作约定](AGENTS.md)

## 开发

安装 Node.js 22.17+ 或 24 LTS，克隆后执行

```sh
npm ci
npm run dev
```

在浏览器打开 http://127.0.0.1:4173 ，改代码后刷新，页面会重新构建。比赛中按 B 显示坐标，按 K 复制位置。把同学发的 `#at=...` 接在开发地址尾部，刷新并开始游戏，会从对应位置和朝向出发。使用默认出生点时删掉井号及后面的部分。

```sh
npm run check
npm test
npm run build
```

快速检查地图后，完整测试会跑楼梯、教室、导航和模拟对局。打包后直接用 Chrome 打开 `dist/index.html`。每个 PR 及 main 更新都会触发 GitHub Actions，成功后在 [Actions](https://github.com/dgy001/yungu-snowball/actions) 对应运行的 Artifacts 下载试玩包，解压打开 index.html。

校内私有协作。校园模型、标志及贴图请在授权范围内使用。原始 Blender 文件、学生资料与账号密钥不进仓库。第三方资产说明见 [操作说明](docs/PLAY.md) 和 [字体许可](OFL.txt)。
