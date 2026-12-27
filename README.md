# 夜航灯门 · Three.js 困难赛车竞速题

|原始验收条款|文件路径与复验命令（命令在对应工程目录内执行）|输入、阈值和边界|本版实测与证据|
|---|---|---|---|
|1. 一道完整的「赛车竞速·Three.js」题：原始需求、起始工程/素材、运行环境、参考成品齐全。|[题面](brief/README.md)、[起点](starter/src/main.ts)、[成品](solution/src/main.ts)、各自 package-lock.json。两目录各执行 `npm ci`、`npm run build`、`npm run dev`|Node 22、Chromium WebGL2。单独复制 starter 仍须能安装、构建、启动，见车、赛道、灯门、时钟和按键反馈。两套服务能独立运行|两工程构建均通过，分别请求 6 个资源全部 HTTP 200。起点 Enter、D、Esc、A、R 通过。[启动日志](evidence/build.txt) · [起点实图](evidence/starter/starter.png)|
|2. 参考工程能在所述环境运行，游戏可玩、任务可验收。|[成品规则](solution/src/rules.ts)、[真实输入](solution/judge/live.mjs)，在 solution 运行 `npm run live`|正常时钟点发车、点路面、A/D、Esc、三门后选右、R 后故意错色。暂停冻结，点天空无效，右道 42 秒获胜，首门错色无成绩|L01 共 15 项断言通过。首局第 2520 步胜余 8 秒，重开第 600 步负。[实测](evidence/live/events.json) · [结局图](evidence/live/live-win.png)|
|3. 至少一种验收材料（可执行测试或 Agent 试玩含 rubric），两种更佳。|[回放程序](solution/judge/replay.mjs) 在 solution 运行 `npm test`，另按 [Agent 手册](AGENT.md) 运行 `npm run dev` 逐局留图|种子 15247，预设真实键盘输入，正常脚本退出 0，错一帧非零。人工四项各 1 分，须 4/4 即 100/100|35,527 个逻辑步比较、35,813 项断言通过，37 张回放截图。[报告](evidence/replay/events.json) · [逐步记录](evidence/replay/frames.ndjson.gz)。人工评分留待执行|
|4. 每项验收对应原始需求，有明确达标条件。|[逐项映射](ACCEPTANCE.md)、[帧表](solution/judge/cases.mjs)，solution 中 `npm test` 及单独 `npm run fault`|2040 后 D、0 后 D、全程左。第三门余 16 秒、终点余 8 秒；早到余 26 秒选左；余 1500 步左、1499 步右。负对照须恰在 1500 步报差并退出 1|正线胜，错色与错道分别在 600、2520 步负，极限赛 20 处全过。边界一致，[故障记录](evidence/fault/events.json) 首差为 T06 第 1500 步|
|5. 附工程与素材来源及授权说明。|[逐文件来源](SOURCES.md)、[原创授权](LICENSE.md)、[上游声明](licenses/)，两边安装后在根目录 `node audit.mjs`|核对原创训练、评测和改写授权；两锁中每个直接或间接包都要有版本、来源、许可，许可原文与安装文件不符即失败|起点 9 项、成品 11 项，去重 11 个包版本，22 份上游许可和声明。逐文件对照通过|

![夜航灯门起跑画面](evidence/replay/ready.png)

## 先开一局

使用桌面 Chromium、WebGL2、中文系统字体，推荐 1280×720 以上横屏。验证环境为 macOS arm64、Node.js 22.22.3、npm 10.9.8、TypeScript 5.8.3、Three.js 0.170.0、Playwright 1.66.0 的 Chromium 160.0.8195.19。两工程没有共享依赖目录。首次安装需 npm 源和浏览器下载可用，已有相应缓存可复用。运行时资源全部本地加载。

从仓库根目录启动参考成品。

```sh
cd solution
npm ci
npm run build
npm run dev
```

打开终端给出的 http 回环地址。服务默认随机空闲端口，支持 `PORT=0`，Ctrl+C 停止。dev 在启动前重新构建，修改源码后需重启服务。不能双击 HTML 代替服务。

- 标准赛按 **Enter** 发车。保持左道穿蓝、黄、红三门。在“红门通过”出现后点 **D** 或右侧路面。第 42 秒从右道冲线，余 8 秒。**A** 选左，**Esc** 暂停或恢复，**R** 回发车区。
- 过门看该步剩余时间，≥25 秒选左，否则选右。路线会锁存到下一门。颜色判定优先，错色立即失去成绩。保持左道到终点也会失败。
- 想争取更多余时，按住 **W** 使用总共 10 秒的双速。空格制动优先。发车区按 **X** 切到极限赛，额外通过 20 处避障、核验与限速点，按屏幕最近目标操作。过限速带保持空格到提示合格。音效按钮只切换原创短反馈。

## 独立发题与复验

可单发 `brief/`、`starter/`，随附 `LICENSE.md`、`SOURCES.md` 与 `licenses/`。起点是静态模型预览与试钟，留出正式规则供开发者实现，无需引用 solution。先停止另一个服务，在仓库根目录执行。

```sh
cd starter
npm ci
npm run build
npm run dev
```

检查 Enter 试钟、D 换道、Esc 冻结、A 返回、R 复位。按 Ctrl+C。以下命令假设上面两工程均已安装并构建，从仓库根目录执行，浏览器安装只需一次，有匹配缓存可跳过。

```sh
cd solution
npx playwright install chromium
npm run smoke
npm test
npm run live
cd ..
node audit.mjs
```

脚本自行启动和关闭独立回环服务。Linux 缺少浏览器共享库时需先配置 Playwright 的 Chromium 系统依赖。每次报告写到新的 `solution/reports/` 子目录。若移动了起点，可将绝对路径传给 `npm run smoke -- <目录>`。其余成品测试不依赖起点。

**单独运行负对照。** 在 solution 执行 `npm run fault`。它只改这次浏览器收到的规则文本，将 25 秒处的包含等号判断改为严格大于。应见 `FIRST_DIFFERENCE`、T06、frame=1500、route 期望 0 实际 1，进程退出码 **1**。其他失败原因或意外退出 0 均不合格。磁盘代码不被注入。

## 证据导航

[预览](evidence/starter/) · [受控逐步核对](evidence/replay/) · [正常时间试玩](evidence/live/) · [故障负对照](evidence/fault/) · [改版、AI 轨迹与反馈](DESIGN.md)

数字字段中 frame 是已完成步，remaining 和 score 均以 1/60 秒为单位，score 为 null 表示无成绩。units 除以 60 得米。lane 是实际车道，route 是最近一次指定道，0 左、1 右。splits 按门序记录过门步，routes 依次记录各门指定道。每步一行，用下面的命令在根目录读取正线第三门，不需额外工具。

```sh
node --input-type=module -e "import fs from 'node:fs'; import z from 'node:zlib'; const rows=z.gunzipSync(fs.readFileSync('evidence/replay/frames.ndjson.gz')).toString().trim().split('\n'); console.log(rows.map(x=>JSON.parse(x)).find(x=>x.label==='T01' && x.frame===2040))"
```

![极限赛避障](evidence/replay/T15-155.png)
