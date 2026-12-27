import type { Show } from '../engine/types'
import { archive } from './archive'

// Times are in milliseconds. Spare time within each scene is an intentional hold.
export const demo:Show={
  assets:archive,
  initial:{clock:'03:13',date:'2006年8月18日 星期五',windows:['player','qq','ie'],
    playing:true,friend:'rain',page:'forum',messages:[]},
  scenes:[
    {title:'旧帖',duration:13000,actions:[
      ['wait',740],['move','#post-1 .body-copy',790,.57,.63],['wait',930],
      ['move','#post-1 img',650,.76,.45],['wait',460],
      ['scroll',192,490],['move','#post-2 .body-copy',530,.69,.68],['wait',1360],['scroll',364,620],
      ['move','#post-3 .body-copy',670,.33,.48],['wait',670],
      ['move','#post-4 .body-copy',530,.27,.38],['wait',490],
      ['move','#post-3 .posted',510,.91,.83],['focus','#post-3 .posted',1.74,1020,'slow'],
      ['wait',1390],['reset',910]
    ]},
    {title:'灰头像',duration:8000,actions:[
      ['wait',310],['alert',{from:'rain',time:'03:14',text:'在吗？你坐的还是17号吧。'}],
      ['wait',990],['move','#tray-qq',1080],['wait',430],['click'],['open','qq'],
      ['move','#friend-rain',910,.34,.78],['focus','#friend-rain',1.87,690],['wait',1530],
      ['click','double'],['chat','rain'],['reset',780],['shake',350],['wait',510]
    ]},
    {title:'同一台电脑',duration:10000,actions:[
      ['move','#friend-ip',670],['ip',true],['focus','#ip-tip',1.96,820],['wait',1630],
      ['ip',false],['reset',610],
      ['message',{from:'rain',time:'03:14',text:'你拍漏了一个人。放大看后门。',photo:true}],
      ['wait',680],['move','#chat-file',690],['click','double'],
      ['open','viewer'],['wait',440],['move','#photo-image',670,.23,.32],['click'],
      ['zoom',2.8,.23,.32,740],['wait',2100],['close','viewer']
    ]},
    {title:'删掉重打',duration:13000,actions:[
      ['move','#draft',710,.15,.31],['click'],['focus','#draft',1.84,980],
      ['type',[
        {spell:'ni',words:['你','尼','拟','泥']},{spell:'shi',words:['是','时','事','市']},
        {spell:'shui',words:['水','谁','睡','税'],hold:485},{pause:605},{erase:1},
        {spell:'shui',words:['水','谁','睡','税'],pick:1,hold:430},{literal:'？'},
        {pause:890},{erase:4},{pause:390},
        {spell:'ni',words:['你','泥','尼']},{spell:'zai',words:['在','再','载']},
        {spell:'nali',words:['哪里','那里','那俚']},{literal:'？'}
      ]],
      ['wait',320],['move','#send',460],['click'],['send'],['reset',770],
      ['message',{from:'rain',time:'03:14',text:'就在你后面。等右下角的时间和我一样。'}]
    ]},
    {title:'03:14',duration:8000,actions:[
      ['wait',1640],['move','#clock',1180],['focus','#clock',3.65,1620,'slow'],
      ['wait',750],['clock','03:14'],['sound','knock'],['glitch',1],['wait',380],['glitch',0],
      ['wait',1150],['reset',1040]
    ]},
    {title:'请勿回头',duration:8000,actions:[
      ['tape',true],['open','player'],['sound','noise'],['focus','#player',1.96,630,'out'],['glitch',2],
      ['wait',460],['glitch',0],['wait',590],['reset',560],
      ['error','千千静听','读取文件时发生错误。\n无法播放“末班车 - 夜间电台.mp3”。'],
      ['wait',750],['error','Windows - 系统错误','网络上有重名。\n计算机名：XINGHE-17'],
      ['wait',500],['glitch',1],['error','腾讯QQ','您的号码已在另一地点登录。'],
      ['wait',360],['error','Windows - 系统错误','检测到重复的登录会话。'],
      ['wait',320],['glitch',3],['error','Windows - 系统错误','已有用户正在使用本机。'],
      ['wait',330],['error','Windows - 系统错误','已有用户正在使用本机。'],
      ['wait',310],['glitch',2],['sound','noise'],['wait',360],['glitch',0],
      ['error','来自 17 号机的消息','你刚才删掉的那句，我看见了。\n我是听雨。'],['focus','.dialog:last-of-type',1.48,800]
    ]}
  ]
}
