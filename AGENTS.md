# desktop-0314 — 千禧年中文互联网桌面怪谈自动演出引擎（长期连载多季版）

## 项目定位
基于 Vite + React 19 + TypeScript 搭建的多季千禧年中文互联网复古桌面怪谈自动演出引擎（《03:14 · 东河环网档案》），目前已实装 **第一季～第三季共 12 集**（2004 / 2006 / 2008 三时代，每集 6 幕精准 60 秒），并在 `docs/STORY_BIBLE.md` 中完整规划了 S1–S7 七节点长篇连载架构。

## 视觉铁律（修改 UI 时必须严格遵守）
- 严禁现代扁平化、毛玻璃、大圆角卡片风。
- 严格保持 Windows XP Luna 蓝主题、3D 凸起/凹陷 1px 边框、草绿“开始”按钮与亮蓝托盘。
- 主字体保持 `SimSun`（宋体）12px 及经典表格排版（2004–2008 百度贴吧 / QQ 空间 3.0 / FM 93.14 网络电台直播页 / 飞鸽传书 IPMSG 2004 / Outlook Express 6 / 瑞星红黄杀毒警报 / XP 经典蓝屏 BSOD）。
- 剧情与 UI 彻底解耦：所有演出顺序与台词均写在 `src/scripts/episodes/` 与分季资产文件（`archive.ts`、`season2.ts`、`season3.ts`）。

## 目录结构
- `docs/`：`STORY_BIBLE.md`（S1–S7 长期连载世界观、七节点版图、人物档案与跨季伏笔矩阵）、`SEASON2_SEASON3_SCRIPTS.md`（第二、三季 8 集完整分幕剧本手稿）。
- `src/engine/`：`clock.ts`（虚拟时钟）、`director.ts`（剧本导演与跳幕重建）、`ime.ts`（智能 ABC 拼音模拟）、`motion.ts`（贝塞尔鼠标、光标夺权 `hijack` 与虚拟摄像机）、`store.ts`、`layout.ts`、`types.ts`、`validate.ts`（静态预检，覆盖 9 大应用、6 类网页、14 种音效与邮件 ID）。
- `src/components/xp/`：`Desktop.tsx`（含 8 图标安全槽 `desktopSlot`、BSOD / 黑屏闪断 / 字幕卡 / 夺权光标层）、`Window.tsx`、`Icon.tsx`。
- `src/components/apps/`：`QQ.tsx`（支持 2004/2006/2008 时代标题与离线灰化）、`Browser.tsx`（IE 6.0，含贴吧 / 动态主人 QQ 空间 / **FM 93.14 午夜电台直播页** / 新闻 / 404 / 自定义乱码页）、`LanMessenger.tsx`（**飞鸽传书 IPMSG 2004**）、`MailClient.tsx`（**Outlook Express 6**）、`Notepad.tsx`、`CommandPrompt.tsx`、`Media.tsx`、`Face.tsx`。
- `src/audio/AudioBus.ts`：Web Audio 14 种合成音效（含 `lan` / `radio` / `dialup` 及 8 秒午夜磁带旋律）+ `public/sfx/` 自动覆盖 + 单页 HTML 内嵌音效。
- `src/scripts/`：`episodes/index.ts`（三季 12 集注册表，支持 `ep01`–`ep12` 与 `s1e01`–`s3e04` 别名）、`episodes/ep01.ts`～`ep12.ts`、`archive.ts`（S1）、`season2.ts`（S2）、`season3.ts`（S3）。
- `public/images/`：`cafe.png` / `wall.png`（S1）、`lab.jpg` / `wall-s2.jpg`（S2）、`radio.jpg` / `wall-s3.jpg`（S3）。
- `tests/`：`engine.test.mjs`（三季 12 集引擎与预检单测）、`e2e.mjs`（无头 Chrome 三季全 12 集 × 16:9/9:16 与单页预览 E2E 回归）、`render.test.mjs`。

## 常用命令
- `npm run dev` — 启动开发预览（支持 `?ep=s2e01&aspect=9:16&clean`）
- `npm run typecheck` — TypeScript 严格类型检查
- `npm test` — 运行三季 12 集引擎与剧本预检单测
- `npm run test:e2e` — 运行无头 Chrome 三季全流程 E2E 回归验收（`QA_SHOTS=1` 输出实机截图）
- `npm run build:all` — 执行类型检查 + Vite 构建 + 同步生成 `offline/` 与 `outputs/0314-Preview.html`

## 下一步高价值连载方向
- **第四季《NODE-05 · 市医院旧病案库 17 号检索机》（2009）**：承接 EP12 周宇与许言结盟线索，回收三季伏笔人物「寂寞沙洲冷」，新增复古 HIS 病案检索终端与飞信道具。
- **第五季《NODE-06 · 东河老火车站调度室》（2010）** & **第六季《NODE-01 · 1999 东河旧邮电局》**（Windows 98 / 163 拨号模式）。
