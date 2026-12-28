将自有素材放在本目录中，刷新开发预览即可。生产版需再次 npm run build:all（单页预览会自动内嵌）。
qq / knock / key / click / double / error / noise / tape / alarm / bsod / heartbeat / lan / radio / dialup / beeper / printer
分别指：
- qq        QQ 消息提示音
- knock     后门敲门声
- key       薄膜键盘敲击声
- click     鼠标单击
- double    鼠标双击
- error     Windows XP 错误弹窗提示音
- noise     CRT 电流与花屏杂音
- tape      千千静听背景磁带循环音轨
- alarm     杀毒软件高危警报音
- bsod      蓝屏继电器断电 / 啸叫声
- heartbeat 恐怖低频心跳声
- lan       飞鸽传书 IPMSG 2004 / 邮件接收提示音
- radio     FM 93.14 午夜电台调频底噪与载波啸叫
- dialup    老式 56k 拨号调制解调器握手音
- beeper    医院老式心电监护仪急促双嘀与长鸣
- printer   旧病案库针式打印机/条码检索咔哒声

推荐小写文件名；每个名称只放一种扩展名 .wav / .mp3 / .ogg / .m4a。解码失败自动回退内置 Web Audio 合成音效。
例如 qq.wav、tape.mp3、alarm.wav。请勿在这里放入无权使用的录音。
