# desktop-0314 — 千禧年中文互联网桌面怪谈自动演出引擎（长期连载多季版）

## 项目定位
基于 Vite + React 19 + TypeScript 搭建的多季千禧年中文互联网复古桌面怪谈自动演出引擎（《03:14 · 东河环网档案》），目前已实装 **第一季～第五季共 20 集**（2004 / 2006 / 2008 / 2009 / 2010 五时代，每集 6 幕精准 60 秒），并自第五季起引入独立的人物身份档案与个人/公共桌面配置系统（`src/profiles/` 与 `src/desktop/`）。

## 视觉铁律（修改 UI 时必须严格遵守）
- 严禁现代扁平化、毛玻璃、大圆角卡片风。
- 严格保持 Windows XP Luna 蓝主题、3D 凸起/凹陷 1px 边框、草绿“开始”按钮与亮蓝托盘。
- 主字体保持 `SimSun`（宋体）12px 及经典表格排版（2004–2009 百度贴吧 / QQ 空间 3.0 / FM 93.14 网络电台直播页 / 天涯社区·莲蓬鬼话 / 飞鸽传书 IPMSG 2004 / Outlook Express 6 & Foxmail 6.5 / 医院老式 HIS 病案检索终端 v2.4 / 瑞星红黄杀毒警报 / XP 经典蓝屏 BSOD）。
- 剧情与 UI 彻底解耦：所有演出顺序与台词均写在 `src/scripts/episodes/` 与分季资产文件（`archive.ts`、`season2.ts`、`season3.ts`、`season4.ts`）。

## 目录结构
- `docs/`：`STORY_BIBLE.md`（S1–S7 长期连载世界观、七节点版图、人物档案与跨季伏笔矩阵）、`SEASON2_SEASON3_SCRIPTS.md`（EP05–EP12）、`SEASON4_SCRIPTS.md`（第四季 EP13–EP16 完整分幕剧本手稿）。
- `src/engine/`：`clock.ts`（虚拟时钟）、`director.ts`（剧本导演与跳幕重建）、`ime.ts`（智能 ABC 拼音模拟）、`motion.ts`（贝塞尔鼠标、光标夺权 `hijack` 与虚拟摄像机）、`store.ts`、`layout.ts`、`types.ts`、`validate.ts`（静态预检，覆盖 10 大应用、7 类网页、16 种音效、邮件与病案 ID）。
- `src/components/xp/`：`Desktop.tsx`（含 8 图标安全槽 `desktopSlot`、BSOD / 黑屏闪断 / 字幕卡 / 夺权光标层）、`Window.tsx`、`Icon.tsx`。
- `src/components/apps/`：`QQ.tsx`（支持 2004/2006/2008/2009 时代标题与离线灰化）、`Browser.tsx`（IE 6.0，含贴吧 / 动态主人 QQ 空间 / FM 93.14 午夜电台直播页 / **2009 天涯社区·莲蓬鬼话** / 新闻 / 404 / 自定义乱码页）、`HisArchive.tsx`（**医院 HIS 病案检索终端 v2.4**）、`LanMessenger.tsx`（飞鸽传书 IPMSG 2004）、`MailClient.tsx`（Outlook Express 6 / **Foxmail 6.5**）、`Notepad.tsx`、`CommandPrompt.tsx`、`Media.tsx`、`Face.tsx`。
- `src/audio/AudioBus.ts`：Web Audio 16 种合成音效（含 `lan` / `radio` / `dialup` / `beeper` / `printer` 及 8 秒午夜磁带旋律）+ `public/sfx/` 自动覆盖 + 单页 HTML 内嵌音效。
- `src/profiles/`：`characters.ts`（全剧统一人物身份与 QQ 备注表）、`zhouyu.ts`、`xuyan.ts`、`suhe.ts`、`luchen.ts`、`publicPcs.ts`（车站/医院公共电脑配置）。
- `src/desktop/`：`profiles.ts`、`filesystem.ts`（XP 资源管理器虚拟文件系统、修改时间、缺缩略图与重开体积增长）、`shortcuts.ts`。
- `src/components/apps/`：新增 `Explorer.tsx`（XP 资源管理器缩略图/详情视图）与 `StationDesk.tsx`（票务/双轨音频/托运清退三模式工作台），以及升级后的动态档案扫描看图器（`Media.tsx`）和 QQ 备注/幽灵计数（`QQ.tsx`）。
- `src/scripts/`：`episodes/index.ts`（五季 20 集注册表，支持 `ep01`–`ep20` 与 `s1e01`–`s5e04` 别名）、`episodes/ep01.ts`～`ep20.ts`、`archive.ts`、`season2.ts`、`season3.ts`、`season4.ts`、`season5.ts`。
- `public/images/`：`cafe.png` / `wall.png`（S1）、`lab.jpg` / `wall-s2.jpg`（S2）、`radio.jpg` / `wall-s3.jpg`（S3）、`hospital.jpg` / `wall-s4.jpg`（S4）。
- `tools/`：`dev.mjs`、`build-offline.mjs`（同步生成 `offline/`、`outputs/0314-Preview.html` 与 `offline/0314-Preview.html`）、`render.mjs`（基于 `__RENDER_STAGE__.catalog` 的多季动态 MP4 批量渲染器，支持 `--ep=all / s1..s4 / ep05-ep08 / s4e01`）。
- `tests/`：`engine.test.mjs`（四季 16 集引擎、渲染器参数解析与预检单测）、`e2e.mjs`（无头 Chrome 四季全 16 集 × 16:9/9:16 与单页预览 E2E 回归）、`render.test.mjs`（跨季 MP4 渲染与 BT.709 / AAC 音轨校验）。

## 常用命令
- `npm run dev` — 启动开发预览（默认 4:3，支持 `?ep=s5e04&aspect=4:3&clean` 及 `16:9` / `9:16`）
- `npm run typecheck` — TypeScript 严格类型检查
- `npm test` — 运行五季 20 集引擎、4:3 布局与剧本预检单测
- `npm run test:e2e` — 运行无头 Chrome 五季全流程（4:3 / 16:9 / 9:16）E2E 回归验收（`QA_SHOTS=1` 输出实机截图）
- `npm run test:render` — 运行跨季离线 MP4（默认 4:3 + 16:9/9:16）渲染与音画同步校验
- `npm run render -- --ep=ep20 --aspect=4:3` — 导出高清 MP4 成片至 `outputs/videos/`（默认 4:3 1440×1080）
- `npm run build:all` — 执行类型检查 + Vite 构建 + 同步生成 `offline/`、`offline/0314-Preview.html` 与 `outputs/0314-Preview.html`

## 下一步高价值连载方向
- **第五季《NODE-06 · 东河老火车站调度室》（2010，EP17–EP20）**：承接 EP16 铁三角携 `K314` 病案号赴站台线索，新增绿皮车票务/调度终端、迅雷 5 与豆瓣小组道具，深挖 1999 年 `K314` 次末班车真相。
- **第六季《NODE-01 · 1999 东河旧邮电局》（EP21–EP24）**（Windows 98 / 163 拨号模式，揭晓沈砚渡口计划起源）与 **第七季《NODE-07》**。
