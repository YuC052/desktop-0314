# desktop-0314 — 千禧年中文互联网桌面怪谈自动演出引擎

## 项目定位
基于 Vite + React 19 + TypeScript 搭建的 2006 年 Windows XP 复古桌面怪谈自动演出引擎（《03:14 · 千禧年中文互联网桌面怪谈》），用于 16:9（1920×1080）与 9:16（1080×1920）录屏成片输出。

## 视觉铁律（修改 UI 时必须严格遵守）
- 严禁现代扁平化、毛玻璃、大圆角卡片风。
- 严格保持 Windows XP Luna 蓝主题、3D 凸起/凹陷 1px 边框、草绿“开始”按钮与亮蓝托盘。
- 主字体保持 `SimSun`（宋体）12px 及经典表格排版（2006 百度贴吧 / 地方新闻 / 404 / 乱码页）。
- 剧情与 UI 彻底解耦：所有演出顺序与台词均写在 `src/scripts/demo.ts` 与 `src/scripts/archive.ts`。

## 目录结构
- `src/engine/`：`clock.ts`（虚拟时钟）、`director.ts`（剧本导演与跳幕重建）、`ime.ts`（智能 ABC 拼音模拟）、`motion.ts`（贝塞尔鼠标与虚拟摄像机）、`store.ts`、`layout.ts`、`types.ts`、`validate.ts`（剧本静态预检）。
- `src/components/xp/`：`Desktop.tsx`、`Window.tsx`、`Icon.tsx`。
- `src/components/apps/`：`QQ.tsx`（QQ 2006）、`Browser.tsx`（IE 6.0）、`Media.tsx`（千千静听 & 图片查看器）、`Face.tsx`。
- `src/audio/AudioBus.ts`：Web Audio 合成音效 + `public/sfx/` 自动覆盖 + 单页 HTML 内嵌音效（`window.__EMBEDDED_SFX__`）。
- `src/scripts/`：`demo.ts`（6 幕 60 秒示范剧本）、`archive.ts`（角色/贴吧/新闻/音频/图片配置）。
- `tools/`：`dev.mjs`（有依赖走 Vite、无依赖回退 `offline/`）、`build-offline.mjs`（零硬编码生成 `offline/` 与单页 `outputs/0314-Preview.html`）、`sounds.mjs`。
- `tests/`：`engine.test.mjs`（引擎与剧本单测）、`e2e.mjs`（真实无头浏览器 16:9 / 9:16 回归验收）。

## 常用命令
- `npm run dev` — 启动开发预览（默认 `http://127.0.0.1:5173/`）
- `npm run typecheck` — TypeScript 严格类型检查
- `npm test` — 运行引擎与剧本单测
- `npm run test:e2e` — 运行无头 Chrome/Chromium 横竖屏 E2E 回归验收
- `npm run build:all` — 执行类型检查 + Vite 构建 + 同步生成 `offline/` 与 `outputs/0314-Preview.html`

## 云端 Remote Agent 接管说明
- 仓库已内置 `.agents/environment.json`，云端会话启动后会自动执行 `npm ci` 并启动 `dev` 预览服务。
- 此前已完成：Codex 初版引擎迁移与 Git 初始化、QQ 切页重播失靶修复、暂态弹窗重置、IE6 菜单完善、剧本预检、9:16 竖屏特写防左裁切修复、Web Audio 午夜磁带旋律与音效升级、无硬编码离线/单页打包管线及自动化测试。
- 可继续推进的方向：接入真实 `public/sfx/` 音效素材、扩展新剧本/多集切换、增加 WebM/帧序列内置录制导出功能。
