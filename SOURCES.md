# 来源、权利与依赖核对

## 原创部分

下表各行的作者均为《夜航灯门》项目交付方（使用 Codex 辅助开发），版本 1.0.0，原创部分适用 [LICENSE.md](LICENSE.md) 的 MIT 条款和明示授权，包括 AI 训练、微调、评测与改写加工。原始功能条件来自委托方公开题目，作为约束列入题面，相关权利仍归原权利人。其余设定、车辆轮廓、模型顶点、灯门、赛道、HUD、验证输入与程序均在本题中创作。无复用游戏资产、商标贴图、采样音乐、收费素材、联网资源、生产数据、玩家数据、有效凭证或私人记录。字体用系统回退，不分发字体文件。上游法定署名原样保留。

表内 P 分别展开为 `starter`、`solution`，同名文件在各自目录各存一份。证据按整组列出，组内每一份文件使用相同来源与许可。

|文件|具体来源与内容|
|---|---|
|README.md、brief/README.md、ACCEPTANCE.md、AGENT.md、DESIGN.md|依据原始题目编写的运行说明、赛道任务、验收、评分和迭代记述|
|SOURCES.md、LICENSE.md、.gitignore、audit.mjs|本清单、MIT 许可及附加授权、工程忽略项和本地审计脚本|
|P/package.json、P/tsconfig.json、P/serve.mjs|手写工程配置和仅监听回环地址的静态服务、构建脚本|
|P/package-lock.json|npm 10.9.8 生成的 v3 版本清单和完整性元数据，上游包各按下表授权|
|P/index.html、P/style.css|起点预览界面或成品布局、矢量按键、分段进度与驾驶状态视觉反馈|
|P/src/course.ts|固定种子、灯门里程与顺序、道路检查表、初态数据结构|
|P/src/sky.ts|固定种子生成的分层楼群、天际线、车站列车、天空与落日纹理|
|P/src/form.ts|四边形批次、发光贴片和立体几何工具|
|P/src/coupe.ts|自制车身断面、轮胎、尾翼、灯、喷口与底盘|
|P/src/world.ts|正交场景、赛道、灯门、设施、车辆展示、道路射线拾取|
|starter/src/main.ts|静态模型预览及试钟、按键反馈|
|solution/src/main.ts|60 Hz 驱动、输入、观测事件及 Web Audio 短促振荡器反馈，仅点按与赛况提示|
|solution/src/rules.ts、solution/src/hud.ts|校验、速度、路线、胜负、界面和重开逻辑|
|solution/judge/cases.mjs、solution/judge/replay.mjs|按题面独立列出的时刻表、期望值与时钟夹具、故障注入|
|solution/judge/check.mjs、solution/judge/live.mjs、solution/judge/starter.mjs|结果比较、报告、实时时钟试玩和起始工程验收|
|evidence/starter/events.json 与 starter.png|本地 Chromium 实跑起始工程得到的输入输出和画面|
|evidence/replay/events.json、frames.ndjson.gz 及该目录全部 PNG|本地预设键盘序列、逐帧期望与实测、实际画布和 HUD 截图|
|evidence/live/events.json 及该目录全部 PNG|正常浏览器时钟键盘和鼠标试玩记录及原始截图|
|evidence/fault/events.json、frames.ndjson.gz、ready.png、failure.png|仅在一次测试的网络响应内注入阈值错误后得到的反例数据与截图|
|evidence/build.txt|本机两工程独立安装、构建与启动测试记录，去除环境绝对路径|

## 第三方部分

仅分发锁文件及下列上游许可和署名，在用户机器由 npm 按锁安装。没有打入 node_modules、浏览器、字体、构建产物或外部游戏资源。版本、包源 URL、SHA-512 完整性字段可在两份锁中按 `node_modules/<包名>` 核实。下表的许可路径均相对 `licenses/`，与该包发布归档内同名文件逐字节核对。上游信息来自本次安装包 package.json、LICENSE、NOTICE 和各锁。运行 `node audit.mjs` 校验直接及间接依赖、许可文件与回放证据。

|精确包及来源|作者 / 权利署名|用途|许可及文件|
|---|---|---|---|
|[three@0.170.0](https://www.npmjs.com/package/three/v/0.170.0)|three.js authors / mrdoob|两工程运行时直接依赖|MIT · three/LICENSE|
|[typescript@5.8.3](https://www.npmjs.com/package/typescript/v/5.8.3)|Microsoft Corporation|两工程编译器|Apache-2.0 · typescript/LICENSE.txt、ThirdPartyNoticeText.txt|
|[@types/three@0.170.0](https://www.npmjs.com/package/@types/three/v/0.170.0)|DefinitelyTyped 贡献者、Microsoft|两工程直接类型依赖|MIT · @types/three/LICENSE|
|[@tweenjs/tween.js@23.1.3](https://www.npmjs.com/package/@tweenjs/tween.js/v/23.1.3)|Tween.js authors、Robert Penner|经 @types/three|MIT · @tweenjs/tween.js/LICENSE|
|[@types/stats.js@0.17.4](https://www.npmjs.com/package/@types/stats.js/v/0.17.4)|DefinitelyTyped 贡献者、Microsoft|经 @types/three|MIT · @types/stats.js/LICENSE|
|[@types/webxr@0.5.24](https://www.npmjs.com/package/@types/webxr/v/0.5.24)|DefinitelyTyped 贡献者、Microsoft|经 @types/three|MIT · @types/webxr/LICENSE|
|[@webgpu/types@0.1.74](https://www.npmjs.com/package/@webgpu/types/v/0.1.74)|WebGPU Developers|经 @types/three|BSD-3-Clause · @webgpu/types/LICENSE|
|[fflate@0.8.4](https://www.npmjs.com/package/fflate/v/0.8.4)|Arjun Barrett|经 @types/three|MIT · fflate/LICENSE|
|[meshoptimizer@0.18.1](https://www.npmjs.com/package/meshoptimizer/v/0.18.1)|Arseny Kapoulkine|经 @types/three|MIT · meshoptimizer/LICENSE.md|
|[playwright@1.66.0](https://www.npmjs.com/package/playwright/v/1.66.0)|Microsoft Corporation|仅成品测试直接依赖|Apache-2.0 · playwright/LICENSE、NOTICE、ThirdPartyNotices.txt|
|[playwright-core@1.66.0](https://www.npmjs.com/package/playwright-core/v/1.66.0)|Microsoft Corporation|经 playwright|Apache-2.0 · playwright-core/LICENSE、NOTICE、ThirdPartyNotices.txt|

另附上游内嵌组件许可清单原文，署名和各组件许可见文件内逐项条目。随 Playwright 1.66.0 发布的文件为 `playwright/lib/matchers/expect.js.LICENSE`、`playwright/lib/transform/babelBundle.js.LICENSE`、`playwright/lib/transform/esmLoader.js.LICENSE`。随 playwright-core 1.66.0 发布的文件为 `playwright-core/lib/serverRegistry.js.LICENSE`、`playwright-core/lib/utilsBundle.js.LICENSE`、`playwright-core/lib/webp_codec.LICENSE`。

分发时保留 MIT 版权与许可、BSD 的版权和条件及免责声明，不借用权利人名义背书。保留 Apache 2.0 全文、适用 NOTICE、第三方声明并标注上游修改。本题未修改上游包。工程运行时将 three.module.min.js 和三维库许可复制到本地 dist。Node.js、npm、Chromium 为独立安装的运行工具，不作为数据集素材。原创授权不替代任何上游条款。
