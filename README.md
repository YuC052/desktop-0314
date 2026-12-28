# 03:14 · 千禧年中文互联网桌面怪谈

原创多集复古桌面自动演出引擎，每集六幕 60 秒。人物、消息、网址和故事均为虚构。建议在装有宋体的桌面浏览器上预览或录屏。

## 内置剧集（第一季完整 4 集 · 每集 60 秒）

- **EP01 · 03:14 星河网吧**（`?ep=ep01`）：百度贴吧旧帖、灰头像 QQ 来信、IP 溯源、删掉重打与 7 连报错弹窗。
- **EP02 · 深夜空间访客**（`?ep=ep02`）：2006 QQ 空间异常访客、自动打字 XP 记事本、光标夺权、瑞星风格杀毒警报、Windows XP 蓝屏（BSOD）与开/结尾字幕卡。
- **EP03 · 追踪 17 号机**（`?ep=ep03`）：XP 命令提示符 `cmd.exe`（`ping` / `netstat` / `whoami` 遭远端反控对话）、千千静听实时窥视歌词、网页刷新乱码、自己给自己发来的离线 QQ 消息与黑屏反光。
- **EP04 · 寻人启事的真正名字**（`?ep=ep04`）：第一季终章大反转——东河新闻网更正寻人启事、网管《值班交接单.txt》、本人灰色离线 QQ 头像、活着的「听雨」上线呼唤、`shutdown` 强制关机遭拒与 03:14 蓝屏循环。

## 启动与构建

```bash
npm install
npm run dev          # 启动 Vite 开发预览（默认 http://127.0.0.1:5173/）
npm run typecheck    # TypeScript 严格类型检查
npm test             # 多集引擎、虚拟时钟与剧本预检单元测试
npm run test:e2e     # 无头浏览器 EP01-EP04 × 16:9/9:16 全流程 E2E 验收
npm run test:render  # 离线 MP4 渲染与音画同步冒烟验证
npm run render -- --ep=ep01 --aspect=9:16   # 一键导出抖音 1080×1920 高清 MP4 成片
npm run build:all    # 类型检查 + Vite 构建 + 同步更新 offline/ 与 outputs/0314-Preview.html
```

### 一键导出高清 MP4 成片（免手动录屏）

内置无头浏览器确定性时钟步进 + `OfflineAudioContext` 离屏混音 + `ffmpeg-static` 封装管线（`tools/render.mjs`），0 掉帧、0ms 音画同步，自动兼容 `public/sfx/` 自定义真声与 BT.709 色彩标定：

```bash
# 导出单集抖音竖屏（1080×1920, 30fps, H.264 + 192kbps AAC）
npm run render -- --ep=ep01 --aspect=9:16

# 一键批量导出第一季全部 4 集（输出至 outputs/videos/）
npm run render -- --ep=all --aspect=9:16

# 导出 B 站横屏 60fps 无损管道母带
npm run render -- --ep=ep04 --aspect=16:9 --fps=60 --lossless

# 查看全部参数（--crf / --scale / --duration / --out / --aspect=both）
npm run render -- --help
```

- 未安装依赖时运行 `npm run dev` 会自动回退到 `offline/` 预编译快照。
- 运行 `npm run build:all` 会生成独立可双击预览的单文件 `outputs/0314-Preview.html`（内置多集切换，自动内嵌 `public/images/` 与 `public/sfx/` 自定义音效）。

## 录屏控制与参数

- 初始画面停在第一帧，点击 **播放** 或按 `Space` 开始（首次交互解锁浏览器音效）。
- `H` 隐藏/显示导演控制条，`F` 全屏，`R` 重播，`Shift + R` 隐藏控制条并重播，`←` / `→` 按幕跳转；输入框内先按 `Esc` 退出编辑。
- 支持 **16:9 横屏（1920×1080）** 与 **9:16 竖屏（1080×1920）** 一键切换，并在竖屏聚焦宽元素（如聊天输入框）时自动保护左侧输入区不被裁切。
- 网址参数：`?ep=ep02` 指定集数；`?aspect=9:16&clean` 直接进入竖版净屏；`?autoplay` 自动播放。

## 扩展剧本与自定义音效

- `src/scripts/episodes/`：多集注册表（`index.ts`、`ep01.ts`～`ep04.ts`）；复制任意一集并在 `index.ts` 注册即可上线新剧集。
- 支持的演出动作：常规键鼠与镜头（`move` / `click` / `focus` / `reset` / `scroll` / `navigate` / `type` / `zoom` / `shake` / `glitch` / `tape`）+ 恐怖道具动作（`hijack` 光标夺权、`notepad` / `notepadType` 记事本自打字、`cmd` / `cmdLine` / `cmdType` XP 命令提示符、`av` 杀毒警报、`blackout` 黑屏闪断、`bsod` 经典蓝屏、`titlecard` 开闭幕字幕卡）。
- `src/engine/validate.ts`：自动预检幕长溢出、无效好友/页面/窗口/音效 ID、空选择器与输入法候选项越界。
- `public/sfx/`：放入 `qq / knock / key / click / double / error / noise / tape / alarm / bsod / heartbeat`（`.wav / .mp3 / .ogg / .m4a`）即可自动覆盖内置 Web Audio 合成音效；见 `public/sfx/README.txt`。

## 云端 Remote Agents 支持

仓库已配置 `.agents/environment.json` 与 `AGENTS.md`。在 Antigravity App / Web / Mobile 中将目标环境切换到 **Remote** 并关联本 GitHub 仓库后，云端环境会自动安装依赖并启动预览服务，关掉电脑也可持续在云端执行任务。
