import type { Props } from '../engine/types'

export const archive: Props = {
  wallpaper:'./images/wall.png',
  photo:{name:'DSC00314.JPG',src:'./images/cafe.png',date:"'06  08  17   03:14"},
  me:{id:'me',nick:'风过无痕',number:'37561902',face:'boy',signature:'天亮以前，不说再见。',status:'在线',ip:'192.168.0.17',location:'东河市  星河网吧'},
  groups:[
    {name:'我的好友',friends:[
      {id:'sea',nick:'蓝色の海',number:'12831005',face:'girl',status:'在线',signature:'新空间开张了~',ip:'192.0.2.15',location:'广东省 深圳市'},
      {id:'dog',nick:'鈊随风飞',number:'269603144',face:'dog',status:'在线',signature:'隐身中，勿扰',ip:'192.0.2.22',location:'四川省 成都市'},
      {id:'summer',nick:'夏天的橘子',number:'62173841',face:'flower',status:'在线',signature:'永远有多远？',ip:'192.0.2.46',location:'江苏省 南京市'},
      {id:'night',nick:'寂寞沙洲冷',number:'311558076',face:'moon',status:'离开',signature:'掛機，回來再聊',ip:'192.0.2.96',location:'东河市 电信'},
      {id:'rain',nick:'听雨',number:'402178691',face:'cat',status:'离线',signature:'17号机卡和耳机落桌上，醒了拿。',ip:'192.168.0.17',location:'东河市  星河网吧  17号机'},
      {id:'bird',nick:'孤单北半球',number:'46780032',face:'duck',status:'离线',signature:'',ip:'192.0.2.44',location:'浙江省 宁波市'}
    ]},
    {name:'高中同学',folded:true,friends:[{id:'chen',nick:'小陈',number:'37210027',face:'sun',status:'在线',signature:'放假了',ip:'192.0.2.29',location:'东河市 电信'}]},
    {name:'陌生人',folded:true,friends:[]},{name:'黑名单',folded:true,friends:[]}
  ],
  web:{
    forum:{title:'百度贴吧_东河吧_有人记得东街的星河网吧吗？',url:'http://post.baidu.com/f?kz=12780314'},
    news:{title:'寻人启事 - 东河新闻网',url:'http://www.dhnews.example/2006/0817/0541.htm'},
    missing:{title:'找不到网页',url:'http://www.xinghe.example/bbs/17.html'},
    broken:{title:'锟斤拷 - 无标题文档',url:'http://www.xinghe.example/17/log.txt'},
    qzone:{title:'听雨的深夜空间 - Q-Zone 3.0',url:'http://402178691.qzone.qq.com/'}
  },
  forum:{bar:'东河吧',title:'有人记得东街的星河网吧吗？',posts:[
    {author:'风过无痕',date:'2006-8-18 02:47',text:'昨晚跟周宇（听雨）在17号机通宵，他半夜先回了，白色耳机还落我包里。\n走前我明明关了机，刚导出照片，怎么就我那台还亮着？',photo:true},
    {author:'218.76.＊.＊',date:'2006-8-18 02:51',text:'17号机不是昨晚出事了吗？说是听雨失踪了，有人看见他往后门走，可那门都封半年了。',link:'东河新闻网：寻人启事',page:'news'},
    {author:'听雨',date:'2006-8-18 03:14',text:'17号机的，耳机不用还了。\n你拍照的时候，我就在后门。'},
    {author:'路过的鱼',date:'2006-8-18 02:59',text:'楼上的发帖时间怎么回事？现在才三点不到啊。'},
    {author:'东街小灵通',date:'2006-8-18 03:02',text:'旧地址谁还能打开？',link:'星河网吧留言板',page:'missing'},
    {author:'219.140.＊.＊',date:'2006-8-18 03:06',text:'在机房找到的上机记录，谁帮忙看看。',link:'17号机上机记录.txt',page:'broken'}
  ]},
  news:{site:'东河新闻网',title:'寻人启事：东街青年于昨日凌晨失去联系',date:'2006年08月17日  17:26',
    article:['本报讯　据东街星河网吧上机卡登记信息，家住汽车站宿舍的周宇（男，21岁，网名“听雨”）昨日凌晨在17号机上网后失去联系。',
      '值班人员回忆，凌晨三时许见17号机一人起身向后门走去，桌边尚留有未取走的耳机袋。该后门已封闭半年。',
      '因开卡人为周宇，网吧方面已按其登记信息报案。如有线索，请与东街社区值班室联系。']},
  track:{name:'末班车 - 夜间电台',length:204,lyrics:[
    [0,'末班车　·　夜间电台'],[5,'穿过东街最后一盏灯'],[10,'旧站牌下 空着一个人'],[15,'等一班 不会来的车'],
    [21,'广播里 又叫了你的名'],[26,'夜雨打湿玻璃上的字'],[31,'我看见一扇门'],[36,'谁留着一盏灯'],
    [41,'等你回身　等你回身'],[46,'末班车早已开走'],[50,'我还在你的身后'],[58,'⋯ ⋯']]}
}
