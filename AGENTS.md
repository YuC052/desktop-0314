# desktop-0314 — 千禧年中文互联网桌面怪谈自动演出引擎

## 项目定位
基于 Vite + React 19 + TypeScript 搭建的 2006 年 Windows XP 复古桌面怪谈自动演出引擎（《03:14 · 千禧年中文互联网桌面怪谈》），支持多集剧集切换与 16:9（1920×1080）/ 9:16（1080×1920）双画幅录屏成片输出。

## 视觉铁律（修改 UI 时必须严格遵守）
- 严禁现代扁平化、毛玻璃、大圆角卡片风。
- 严格保持 Windows XP Luna 蓝主题、3D 凸起/凹陷 1px 边框、草绿“开始”按钮与亮蓝托盘。
- 主字体保持 `SimSun`（宋体）12px 及经典表格排版（2006 百度贴吧 / QQ 空间 3.0 / 地方新闻 / 404 / 乱码页 / 瑞星风格红黄杀毒警报 / XP 经典蓝屏 BSOD）。
- 剧情与 UI 彻底解耦：所有演出顺序与台词均写在 `src/scripts/episodes/` 与 `src/scripts/archive.ts`。

## 目录结构
- `src/engine/`：`clock.ts`（虚拟时钟）、`director.ts`（剧本导演与跳幕重建）、`ime.ts`（智能 ABC 拼音模拟）、`motion.ts`（贝塞尔鼠标、光标夺权 `hijack` 与虚拟摄像机）、`store.ts`、`layout.ts`、`types.ts`、`validate.ts`（剧本静态预检）。
- `src/components/xp/`：`Desktop.tsx`（含 BSOD / 黑屏闪断 / 字幕卡 / 夺权光标层）、`Window.tsx`（含 XP 报错窗与 2006 杀毒警报窗）、`Icon.tsx`。
- `src/components/apps/`：`QQ.tsx`（QQ 2006，支持本人头像离线灰化）、`Browser.tsx`（IE 6.0，含贴吧 / 2006 QQ 空间 / 新闻 / 404 / 乱码）、`Notepad.tsx`（XP 记事本）、`CommandPrompt.tsx`（XP 黑底白字 `cmd.exe`）、`Media.tsx`（千千静听 & 图片查看器）、`Face.tsx`。
- `src/audio/AudioBus.ts`：Web Audio 11 种合成音效（含 8 秒午夜磁带旋律、`alarm`、`bsod`、`heartbeat`）+ `public/sfx/` 自动覆盖 + 单页 HTML 内嵌音效（`window.__EMBEDDED_SFX__`）。
- `src/scripts/`：`episodes/index.ts`（第一季 4 集注册表）、`episodes/ep01.ts`～`ep04.ts`、`demo.ts`、`archive.ts`。
- `tools/`：`dev.mjs`（有依赖走 Vite、无依赖回退 `offline/`）、`build-offline.mjs`（零硬编码生成 `offline/` 与单页 `outputs/0314-Preview.html`）、`render.mjs`（Headless Chrome 虚拟时钟 + `OfflineAudioContext` 离屏混音 + `ffmpeg-static` 一键导出 1080p MP4 成片）、`sounds.mjs`。
- `tests/`：`engine.test.mjs`（多集引擎、虚拟时钟与音轨录制单测）、`e2e.mjs`（真实无头浏览器 EP01-EP04 × 16:9/9:16 回归验收）、`render.test.mjs`（离线 MP4 编码、BT.709 与非静音 AAC 音轨校验）。

## 常用命令
- `npm run dev` — 启动开发预览（默认 `http://127.0.0.1:5173/`，支持 `?ep=ep02&aspect=9:16&clean`）
- `npm run typecheck` — TypeScript 严格类型检查
- `npm test` — 运行多集引擎与剧本单测
- `npm run test:e2e` — 运行无头 Chrome/Chromium EP01-EP04 横竖屏 E2E 回归验收（`QA_SHOTS=1` 输出截图）
- `npm run test:render` — 运行离线 MP4 渲染与音画同步校验
- `npm run render -- --ep=all --aspect=9:16` — 批量导出第一季全 4 集 1080×1920 高清 MP4 成片至 `outputs/videos/`
- `npm run build:all` — 执行类型检查 + Vite 构建 + 同步生成 `offline/` 与 `outputs/0314-Preview.html`

## 云端 Remote Agent 接管说明
- 仓库已内置 `.agents/environment.json`，云端会话启动后会自动执行 `npm ci` 并启动 `dev` 预览服务。
- 已完成里程碑：
  1. 1.0 引擎迁移、Git 初始化、QQ 切页重播失靶修复、暂态弹窗重置、IE6 菜单完善、剧本预检、9:16 竖屏特写防左裁切、无硬编码离线/单页构建管线。
  2. 内容与道具扩展：XP 记事本（自打字）、XP 命令提示符 `cmd.exe`、2006 QQ 空间、杀毒警报弹窗、经典 XP 蓝屏（BSOD）、黑屏闪断、开/结尾字幕卡、鼠标夺权物理动效、3 种新增恐怖合成音效，以及完整的第一季 4 集连贯剧本（EP01～EP04 终章大反转）。
  3. 成片渲染管线：虚拟时钟步进（`?capture`）+ `OfflineAudioContext` 离屏 44.1kHz 立体声混音 + `ffmpeg-static` H.264（BT.709）/ AAC 一键批量导出 1080p MP4（`npm run render`）。
- 下一步高价值方向：接入 `public/sfx/` 真实拟音素材包，或开启第二季新题材剧集（校园贴吧 / 午夜电台 / Windows 98 机房）。
