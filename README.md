# 03:14 · 千禧年中文互联网桌面怪谈

原创演示，共六幕，60 秒。人物、消息、网址和故事为虚构。建议在装有宋体的桌面浏览器上录屏。

## 启动与构建

```bash
npm install
npm run dev          # 启动 Vite 开发预览（默认 http://127.0.0.1:5173/）
npm run typecheck    # TypeScript 严格类型检查
npm test             # 引擎与剧本预检单元测试
npm run test:e2e     # 无头浏览器 16:9 / 9:16 全流程 E2E 验收
npm run build:all    # 类型检查 + Vite 构建 + 同步更新 offline/ 与 outputs/0314-Preview.html
```

- 未安装依赖时运行 `npm run dev` 会自动回退到 `offline/` 预编译快照。
- 运行 `npm run build:all` 会生成独立可双击预览的单文件 `outputs/0314-Preview.html`（自动内嵌 `public/images/` 与 `public/sfx/` 中放入的自定义音效）。

## 录屏控制

- 初始画面停在第一帧，点击 **播放** 或按 `Space` 开始（首次交互解锁浏览器音效）。
- `H` 隐藏/显示导演控制条，`F` 全屏，`R` 重播，`Shift + R` 隐藏控制条并重播，`←` / `→` 按幕跳转；输入框内先按 `Esc` 退出编辑。
- 支持 **16:9 横屏（1920×1080）** 与 **9:16 竖屏（1080×1920）** 一键切换，且竖屏聚焦宽元素（如聊天输入框）时会自动保护左侧输入区不被裁切。
- 网址参数：`?aspect=9:16&clean` 直接进入竖版净屏；`?autoplay` 自动播放。

## 改剧本与换音效

- `src/scripts/demo.ts`：定义演出顺序与幕长（毫秒）；`src/scripts/archive.ts`：定义角色、贴吧帖子、新闻、照片路径与歌词。
- `src/engine/validate.ts`：自动预检幕长溢出、无效好友/页面/窗口 ID 与输入法候选项越界。
- `public/sfx/`：放入 `qq / knock / key / click / double / error / noise / tape`（`.wav / .mp3 / .ogg / .m4a`）即可自动覆盖内置 Web Audio 合成音效；见 `public/sfx/README.txt`。

## 云端 Remote Agents 支持

仓库已配置 `.agents/environment.json` 与 `AGENTS.md`。在 Antigravity App / Web / Mobile 中将目标环境切换到 **Remote** 并关联本 GitHub 仓库后，云端环境会自动安装依赖并启动预览服务，关掉电脑也可持续在云端执行任务。
