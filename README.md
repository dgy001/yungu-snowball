# 云谷雪球大战

云谷同学校园共建项目。用 Three.js 做一个能在学校走廊、教室、操场和露台打雪仗的圣诞游戏。当前是一个本地玩家和七个电脑选手，支持四院或年级淘汰和占点。

[下载试玩](https://github.com/dgy001/yungu-snowball/releases/latest) · [认领任务](https://github.com/dgy001/yungu-snowball/issues) · [操作说明](docs/PLAY.md) · [修地图教程](docs/MAP.md) · [协作约定](AGENTS.md)

## 校园复原版

本分支新增宿舍、剧场、泳馆和地库等区域，提供 31 个开局地点。按原模型修复食堂入口、宿舍两端和教学街。18 间教室恢复两端的门，走廊和露台都能通行。室内篮球馆低于走廊 1 米，可瞄准篮圈按 F 触发暴雪连投。游泳馆支持入水和上岸。查看[室内实机对照与验收范围](docs/RESTORATION.md)。要试玩本分支，请打开随附的单文件 HTML，或从本份源码运行 `npm ci` 和 `npm run build`。上方的 Release 链接指向线上已发布版本，可能与本分支不同。

## 第一次来

1. 想先玩一局就下载上面的 Release 附件 `index.html`，用电脑 Chrome 打开。发现问题按 **B**，再按 **K**，把定位串和截图留在 Issue 里。
2. 挑一件事，例如 [宿舍门牌 #9](https://github.com/dgy001/yungu-snowball/issues/9)、[玻璃门 #3](https://github.com/dgy001/yungu-snowball/issues/3)、[雪球反馈 #6](https://github.com/dgy001/yungu-snowball/issues/6) 或 [联机原型 #8](https://github.com/dgy001/yungu-snowball/issues/8)。先看留言，评论认领具体范围，同一区域先协调。
3. 在自己的分支动手，完成后提 Pull Request，写上 `Closes #9` 这样的关联语句。给同学留一条能复现和试玩的路线。

## 开发

安装 Node.js 22.17+ 或 24 LTS，下面以宿舍任务为例

```sh
git clone https://github.com/dgy001/yungu-snowball.git
cd yungu-snowball
git switch -c map/9-dorm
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

### 交给自己的 AI

> 先读 README、AGENTS.md 和我要做的 Issue。如果看不到私有 Issue，先让我贴正文。复现后只改认领的范围。地图优先做独立补丁，保留其他人的改动。加针对性检查，运行 npm run check、npm test 和 npm run build。列出改过的文件、试玩步骤和没测的地方，等我看过再提交。

确认改动后，`git add` 指定本次修改的文件，运行 `git commit` 和 `git push -u origin HEAD`，到 GitHub 发 PR。下一项任务从最新 main 新开分支。

校园模型、标志及贴图请在授权范围内使用。原始 Blender 文件、学生资料与账号密钥不进仓库。第三方资产说明见 [操作说明](docs/PLAY.md) 和 [字体许可](OFL.txt)。
