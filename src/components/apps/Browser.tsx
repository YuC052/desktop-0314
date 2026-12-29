import { useEffect,useLayoutEffect,useRef,useState } from 'react'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'
import { Icon,type IconKey } from '../xp/Icon'
import { Face } from './Face'
import type { Page } from '../../engine/types'

function Forum(){
  const {assets:{forum,photo},d,store,s}=useStage()
  const [search,setSearch]=useState(forum.bar.replace(/吧$/,''))
  useEffect(()=>{setSearch(forum.bar.replace(/吧$/,''))},[s.revision,forum.bar])
  return <div className="forum">
    <div className="bd-nav"><a onClick={()=>d.browse('forum')}>百度首页</a> | <a>登录</a> | <a>注册</a> | <a>帮助</a></div>
    <div className="bd-header">
      <div className="baidu"><strong>Bai</strong><i><em/><em/><em/><em/><b>du</b></i><strong>百度</strong><span>贴吧</span></div>
      <div className="bd-search">
        <div>{['新闻','网页','贴吧','知道','MP3','图片','更多>>'].map(k=>k==='贴吧'?<b key={k}>{k}</b>:<a key={k} onClick={()=>d.browse(k==='新闻'?'news':k==='网页'?'forum':'missing')}>{k}</a>)}</div>
        <form onSubmit={e=>{e.preventDefault();d.browse(search.includes(forum.bar.slice(0,-1))?'forum':'missing')}}>
          <input aria-label="搜索贴吧" value={search} onChange={e=>setSearch(e.target.value)}/><button className="classic">进入贴吧</button>
        </form>
      </div>
    </div>
    <div className="crumb"><a onClick={()=>d.browse('forum')}>百度贴吧</a> &gt; <a>{forum.bar}</a> &gt; <b>浏览贴子</b>
      <span><a>吧内搜索</a>　<a onClick={()=>d.browse('news')}>本地新闻</a></span></div>
    <table className="topic"><colgroup><col style={{width:116}}/><col/></colgroup><tbody>
      <tr><th colSpan={2}><small>共 {forum.posts.length} 篇贴子</small><b>{forum.title}</b></th></tr>
      {forum.posts.map((post,i)=><tr key={i} id={'post-'+(i+1)}>
        <td className="author"><a>{post.author}</a><div>{i+1} 楼</div></td>
        <td className="post-body">
          <div className="body-copy">{post.text}</div>
          {post.photo&&<button className="post-photo" onClick={()=>store.open('viewer')}><img src={photo.src} alt={photo.name}/><span>{photo.date}</span></button>}
          {post.page&&<a className="post-link" onClick={()=>d.browse(post.page!)}>{post.link}</a>}
          <div className="post-footer"><span className="posted">{post.date}</span>　<a onClick={()=>d.browse('missing')}>回复此发言</a>　<a>删除</a></div>
        </td>
      </tr>)}
    </tbody></table>
    <p className="forum-end"><a onClick={()=>store.scroll(0)}>返回顶部</a>　|　<a onClick={()=>d.browse('forum')}>返回{forum.bar}</a>　　©{forum.year ?? '2006'} Baidu</p>
  </div>
}
function Qzone(){
  const {assets:{qzone,photo},d,store}=useStage()
  const q=qzone ?? {
    owner:'听雨的深夜空间',
    ownerNick:'听雨',
    ownerNumber:'402178691',
    ownerFace:'cat' as const,
    ownerStatus:'离线' as const,
    readCount:17,
    subtitle:'天亮以前，不说再见。',
    mood:'凌晨三点，机房只剩下一盏灯。',
    entryTitle:'[置顶] 别再去星河网吧 17 号机了',
    entryDate:'2006-08-17 03:14',
    entryLines:['昨晚关灯前我明明把所有机器都关了。','照片里后门站着的那个人，穿的是我的外套。'],
    albumTitle:'星河网吧_旧相册 (1)',
    visitors:[
      {name:'风过无痕',face:'boy' as const,time:'02:49',note:'东河市'},
      {name:'寂寞沙洲冷',face:'moon' as const,time:'02:56',note:'东河市'},
      {name:'听雨',face:'cat' as const,time:'03:14',note:'来自 17 号机',eerie:true}
    ],
    guestbook:[
      {author:'夏天的橘子',time:'2006-08-17 21:10',text:'踩踩空间~ 好久没见你上线了，怎么头像一直灰着？'},
      {author:'218.76.＊.＊',time:'2006-08-18 02:53',text:'别点那张合照，后门封了半年了，里面根本不该有人。'}
    ]
  }
  return <div className="qzone">
    <div className="qz-topbar">
      <span>Q-Zone 3.0</span>
      <div><a onClick={()=>d.browse('forum')}>贴吧</a> | <a onClick={()=>d.browse('news')}>新闻</a> | <a onClick={()=>store.open('qq')}>QQ 面板</a></div>
    </div>
    <header className="qz-banner">
      <div className="qz-stars" aria-hidden="true">✦ ✧ ★ ･ ｡ ﾟ ☆ ∴ ｡ *</div>
      <h1>{q.owner}</h1>
      <p>{q.subtitle}</p>
      <nav className="qz-nav">
        <b>主页</b><a onClick={()=>store.scroll(0)}>日志</a><a onClick={()=>store.open('viewer')}>相册</a>
        <a onClick={()=>store.scroll(220)}>留言板</a><a onClick={()=>d.browse('broken')}>个人档</a>
      </nav>
    </header>
    <div className="qz-grid">
      <aside className="qz-side">
        <section className="qz-box">
          <h3>空间主人</h3>
          <div className="qz-owner">
            <Face id={q.ownerFace ?? 'cat'} size={46} status={q.ownerStatus ?? '离线'}/>
            <div><b>{q.ownerNick ?? '听雨'}</b><small>{q.ownerNumber ?? '402178691'}</small><p>{q.mood}</p></div>
          </div>
        </section>
        <section className="qz-box" id="qzone-visitors">
          <h3>最近访客</h3>
          {q.visitors.map((v,i)=><div key={i} id={v.eerie?'visitor-eerie':undefined} className={'qz-visitor'+(v.eerie?' eerie':'')}>
            <Face id={v.face} size={22} status={v.eerie?'离线':'在线'}/>
            <div><b>{v.name}</b><small>{v.time} · {v.note}</small></div>
          </div>)}
        </section>
      </aside>
      <div className="qz-main">
        <section className="qz-box" id="qzone-entry">
          <h3>最新日志</h3>
          <h4>{q.entryTitle}</h4>
          <div className="qz-date">发表于 {q.entryDate}　分类：深夜随笔　阅读({q.readCount ?? 17})</div>
          {q.entryLines.map((line,i)=><p key={i}>{line}</p>)}
          <div className="qz-album">
            <div className="qz-album-head"><b>{q.albumTitle}</b><span>点击查看大图</span></div>
            <button id="qzone-photo" className="qz-photo" onClick={()=>store.open('viewer')} onDoubleClick={()=>store.open('viewer')}>
              <img src={photo.src} alt={photo.name}/><span>{photo.date}</span>
            </button>
          </div>
        </section>
        <section className="qz-box" id="qzone-guestbook">
          <h3>留言板</h3>
          {q.guestbook.map((g,i)=><div key={i} className="qz-msg">
            <div><b>{g.author}</b><span>{g.time}</span></div>
            <p>{g.text}</p>
          </div>)}
        </section>
      </div>
    </div>
  </div>
}
function RadioPage(){
  const {assets:{radio,photo},d,s,store}=useStage()
  const r=radio ?? {
    station:'东河市午夜网络电台',
    freq:'FM 93.14 MHz',
    program:'《末班车夜话》',
    host:'夜班DJ阿沉',
    listeners:16,
    live:true,
    statusText:'立体声 64kbps · Windows Media 直播流',
    notice:'热线仅限东河本地网段接入',
    studioLabel:'演播室导播监控 (CAM-17)',
    posts:[]
  }
  const live=s.radio.live
  return <div className="radio-page">
    <div className="rd-topbar">
      <span><Icon name="radio" size={14}/> {r.station} · 2008 在线直播版</span>
      <div><a onClick={()=>d.browse('forum')}>东河夜话吧</a> | <a onClick={()=>d.browse('news')}>东河新闻</a> | <a onClick={()=>store.open('mail')}>听众来信</a></div>
    </div>
    <header className="rd-banner">
      <div className="rd-freq-box">
        <span className={'rd-lamp '+(live?'on':'off')}>{live?'● ON AIR':'■ OFFLINE'}</span>
        <b>{r.freq}</b>
        <small>{r.program} · 值班：{r.host}</small>
      </div>
      <div className="rd-stat" id="radio-listeners">
        <span>当前在线听众</span>
        <strong className={s.radio.listeners===17||s.radio.listeners>=300||s.radio.posts.some(p=>p.eerie)?'eerie':''}>{s.radio.listeners} 人</strong>
      </div>
    </header>
    <div className="rd-grid">
      <aside className="rd-side">
        <section className="rd-box">
          <h3>播控台状态
            <button id="radio-mic" aria-pressed={s.radio.micMuted}
              onClick={()=>store.patch({radio:{...s.radio,micMuted:!s.radio.micMuted}})}>
              {s.radio.micMuted?'■ 话筒已关':'● 话筒开'}
            </button>
          </h3>
          <div className="rd-meter" aria-hidden="true">
            {Array.from({length:18},(_,i)=><i key={i} style={{height:live&&!s.radio.micMuted?`${6+((i*7)%12)}px`:'3px'}}/>)}
          </div>
          <p className="rd-sub">{r.statusText}</p>
          <p className="rd-notice">{r.notice}</p>
        </section>
        <section className="rd-box">
          <h3>{r.studioLabel}</h3>
          <button id="radio-photo" className="rd-photo" onClick={()=>store.open('viewer')} onDoubleClick={()=>store.open('viewer')}>
            <img src={photo.src} alt={photo.name}/>
            <span>{photo.date}</span>
          </button>
        </section>
      </aside>
      <section className="rd-box rd-wall" id="radio-wall">
        <h3>实时点歌与匿名热线墙</h3>
        {s.radio.posts.map((p,i)=><article key={i} id={'radio-post-'+(i+1)} className={'rd-post'+(p.eerie?' eerie':'')}>
          <div className="rd-post-head">
            <b>{p.author}</b>
            {p.song&&<span className="rd-song">♪ {p.song}</span>}
            <time>{p.time}</time>
          </div>
          <p>{p.text}</p>
        </article>)}
      </section>
    </div>
  </div>
}
function TianyaPage(){
  const {assets:{tianya,photo},d,store}=useStage()
  const t=tianya ?? {
    board:'莲蓬鬼话',
    title:'深夜在市医院地下旧病案库值班，1999年的封存袋里掉出一张去年失踪主播的工牌',
    clicks:314,
    replies:17,
    year:'2009',
    posts:[]
  }
  return <div className="tianya">
    <div className="ty-topbar">
      <span><Icon name="tianya" size={14}/> <b>天涯社区</b> · tianya.cn</span>
      <div><a onClick={()=>d.browse('tianya')}>天涯首页</a> | <a onClick={()=>d.browse('forum')}>东河贴吧</a> | <a onClick={()=>d.browse('news')}>东河新闻</a> | <a onClick={()=>store.open('his')}>病案终端</a></div>
    </div>
    <div className="ty-crumb">
      <span>当前位置：<a onClick={()=>d.browse('tianya')}>天涯社区</a> &gt; <a>天涯杂谈</a> &gt; <b>{t.board}</b></span>
      <small>点击：{t.clicks}　回复：{t.replies}</small>
    </div>
    <header className="ty-title-bar">
      <h1>{t.title}</h1>
      <div className="ty-sub"><span>只看楼主</span>　|　<a onClick={()=>store.open('viewer')}>看图模式</a>　|　<span>收藏本帖</span></div>
    </header>
    <div className="ty-posts">
      {t.posts.map((p,i)=><article key={i} id={'ty-post-'+(i+1)} className={'ty-post'+(p.eerie?' eerie':'')}>
        <div className="ty-post-meta">
          <span>{i===0?'【楼主】':`${i}楼`}　作者：<b>{p.author}</b></span>
          <time className="ty-date">回复日期：{p.date}</time>
        </div>
        <div className="ty-post-body">
          <div className="ty-copy">{p.text}</div>
          {p.photo&&<button id="ty-photo" className="ty-photo" onClick={()=>store.open('viewer')} onDoubleClick={()=>store.open('viewer')}>
            <img src={photo.src} alt={photo.name}/><span>{photo.date}</span>
          </button>}
          {p.page&&<a className="ty-link" onClick={()=>d.browse(p.page!)}>{p.link}</a>}
        </div>
      </article>)}
    </div>
    <p className="ty-end"><a onClick={()=>store.scroll(0)}>返回顶部</a>　|　<a onClick={()=>d.browse('tianya')}>返回{t.board}</a>　　©1999-{t.year ?? '2009'} 天涯社区 Tianya.cn</p>
  </div>
}
function ParcelPage(){
  const {assets:{parcel},d}=useStage()
  const p=parcel ?? {
    siteTitle:'中国邮政 · 国内给据邮件跟踪查询',
    trackingNo:'XA 1999 0314 2010',
    itemNote:'邮电三楼',
    sender:'陈建国（东河老邮电宿舍）',
    shippedDate:'2010-11-12',
    arrivedDate:'2011-01-07',
    totalCount:56,
    records:[]
  }
  return <div className="parcel-page" id="parcel-page">
    <div className="pc-topbar">
      <span><b>中国邮政 CHINA POST</b> · 国内给据邮件跟踪查询系统</span>
      <div><a onClick={()=>d.browse('parcel')}>重新查询</a> | <a onClick={()=>d.browse('news')}>东河新闻</a></div>
    </div>
    <div className="pc-summary">
      <div className="pc-sum-row">
        <div><span>邮件号码：</span><code>{p.trackingNo}</code></div>
        <div><span>包裹备注：</span><b className="pc-note">{p.itemNote}</b></div>
        <div><span>寄出日期：</span><b>{p.shippedDate}</b></div>
      </div>
      <div className="pc-sum-row">
        <div><span>寄件人：</span><span>{p.sender}</span></div>
        <div><span>到件日期：</span><span>{p.arrivedDate}</span></div>
        <div><span>投递记录：</span><b className="pc-count" id="parcel-count">共 {p.totalCount} 条投递记录</b></div>
      </div>
    </div>
    <div className="pc-table-wrap">
      <table className="pc-table">
        <thead>
          <tr>
            <th style={{width:'26%'}}>日期 / 时间</th>
            <th style={{width:'42%'}}>经转局 / 投递班</th>
            <th style={{width:'32%'}}>投递状态</th>
          </tr>
        </thead>
        <tbody>
          {p.records.map((r,i)=><tr key={r.date+'-'+i} id={i===0?'parcel-earliest':i===p.records.length-1?'parcel-latest':undefined} className={i===0?'earliest':''}>
            <td><code>{r.date}</code> <small>{r.time}</small></td>
            <td>{r.location}</td>
            <td className="pc-status">{r.status}</td>
          </tr>)}
        </tbody>
      </table>
    </div>
  </div>
}
function WebPage(){
  const {assets:{news,brokenText},d,s}=useStage()
  switch(s.web.page){
    case 'forum':return <Forum/>
    case 'qzone':return <Qzone/>
    case 'radio':return <RadioPage/>
    case 'tianya':return <TianyaPage/>
    case 'parcel':return <ParcelPage/>
    case 'news':return <div className="news">
      <h1>{news.site}</h1><div className="news-nav"><a onClick={()=>d.browse('forum')}>首页</a>　|　东河新闻　|　社会民生　|　教育　|　服务　|　分类信息</div>
      <h2>{news.title}</h2><div className="news-date">{news.date}　　来源：{news.site}</div>
      {news.article.map((p,i)=><p key={i}>{p}</p>)}
      <hr/><a onClick={()=>d.browse('forum')}>【返回贴吧】</a><a onClick={()=>d.browse('broken')}>【相关附件】</a>
    </div>
    case 'missing':return <div className="missing"><h2><Icon name="note" size={31}/> 无法找到该页</h2><hr/>
      <p>您正在搜索的页面可能已经删除、更名或暂时不可用。</p><p>请尝试以下操作：</p>
      <ul><li>确保浏览器的地址栏中显示的网站地址的拼写和格式正确无误。</li>
        <li>单击 <a onClick={()=>d.browse('forum')}>后退</a> 按钮，尝试另一链接。</li>
        <li>打开 <a onClick={()=>d.browse('broken')}>站点目录</a>，然后寻找指向您感兴趣信息的链接。</li></ul>
      <b>HTTP 404 - 未找到文件</b><p>Internet Explorer</p></div>
    case 'broken':return <pre className="broken">{brokenText ?? Array.from({length:32},(_,i)=>i%5===2?'\n FILE_'+String(i).padStart(4,'0')+'　烫烫烫　锟斤拷　屯屯屯　╳\n':'涓婃満璁板綍　锟斤拷锟斤拷　0x00FF　鍏抽棴鏂囦欢澶辫触　▒▒　灏氭湭鐧诲嚭\n').join('')}</pre>
  }
}
export function Browser(){
  const {s,assets,store,d}=useStage()
  const {page,scroll,progress,history,index}=s.web
  const site=assets.web[page] ?? {title:'天涯社区 - 莲蓬鬼话',url:'http://www.tianya.cn/publicforum/content/no16/1/314005.shtml'}
  const [address,setAddress]=useState(site.url)
  const [menu,setMenu]=useState('')
  const [status,setStatus]=useState('')
  const content=useRef<HTMLDivElement>(null)
  useEffect(()=>{setMenu('');setStatus('')},[s.revision])
  useLayoutEffect(()=>{setAddress(site.url);setMenu('')},[site.url])
  useLayoutEffect(()=>{if(content.current)content.current.scrollTop=scroll},[scroll,page,s.aspect,s.windows.ie.open,s.windows.ie.mini])
  function go(){
    const key=(Object.keys(assets.web) as Page[]).find(p=>assets.web[p]?.url===address)
    d.browse(key??'missing')
  }
  const historyGo=(i:number)=>{if(history[i])d.browse(history[i],i)}
  const menuItems=['文件(F)','编辑(E)','查看(V)','收藏(A)','工具(T)','帮助(H)'] as const
  const menuOffsets:Record<string,number>={'文件(F)':8,'编辑(E)':58,'查看(V)':108,'收藏(A)':158,'工具(T)':208,'帮助(H)':258,'历史记录':192}
  const pageEntries=(Object.keys(assets.web) as Page[]).filter(k=>assets.web[k]).map(k=>({
    icon:(k==='radio'?'radio':k==='tianya'?'tianya':'ie') as IconKey, label:assets.web[k]!.title, run:()=>d.browse(k)
  }))
  const menuActions:Record<string,{icon:IconKey;label:string;run:()=>void}[]>={
    '文件(F)':[
      {icon:'ie',label:'新建窗口 · 百度贴吧',run:()=>d.browse('forum')},
      {icon:'refresh',label:'重新加载当前页',run:()=>d.browse(page,index)},
      {icon:'print',label:'打印(P)...',run:()=>store.error('打印','尚未安装打印机。')},
      {icon:'stop',label:'关闭(C)',run:()=>store.close('ie')}
    ],
    '编辑(E)':[
      {icon:'search',label:'在当前页查找...',run:()=>store.scroll(Math.min(364,scroll+180))},
      {icon:'note',label:'查看原始记录',run:()=>d.browse('broken')}
    ],
    '查看(V)':[
      {icon:'refresh',label:'刷新(R)',run:()=>d.browse(page,index)},
      {icon:'home',label:'回到页面顶部',run:()=>store.scroll(0)},
      {icon:'note',label:'源文件(C)',run:()=>d.browse('broken')}
    ],
    '收藏(A)':pageEntries,
    '历史记录':pageEntries,
    '工具(T)':[
      {icon:'mail',label:'打开腾讯 QQ',run:()=>store.open('qq')},
      {icon:'player',label:'打开千千静听',run:()=>store.open('player')},
      {icon:'viewer',label:'Windows 图片查看器',run:()=>store.open('viewer')}
    ],
    '帮助(H)':[
      {icon:'ie',label:'关于 Internet Explorer',run:()=>store.error('关于 Internet Explorer','Microsoft Internet Explorer 6.0\n版本：6.0.2900.2180.xpsp_sp2')}
    ]
  }
  const busy=progress<1
  return <XPWindow title={site.title+' - Microsoft Internet Explorer'} id="ie">
    <div className="ie-menu tool-row"><i className="grip"/>
      {menuItems.map(k=><button key={k} className={menu===k?'menu-open':''} onClick={()=>setMenu(menu===k?'':k)}>{k}</button>)}
      <span className="ie-flag"><Icon name="windows" size={19}/></span>
    </div>
    <div className="ie-tools tool-row">
      <i className="grip"/>
      <button disabled={index===0} onClick={()=>historyGo(index-1)}><Icon name="back" size={25}/>后退<span className="caret"/></button>
      <button disabled={index===history.length-1} onClick={()=>historyGo(index+1)}><Icon name="forward" size={25}/><span className="caret"/></button>
      <button title="停止" onClick={()=>d.stopLoad()}><Icon name="stop" size={23}/></button>
      <button title="刷新" onClick={()=>d.browse(page,index)}><Icon name="refresh" size={23}/></button>
      <button title="主页" onClick={()=>d.browse('forum')}><Icon name="home" size={23}/></button>
      <i className="divider"/><button onClick={()=>d.browse('news')}><Icon name="search" size={24}/>搜索</button>
      <button onClick={()=>setMenu(menu==='收藏(A)'?'':'收藏(A)')}><Icon name="star" size={23}/>收藏夹</button>
      <button title="历史记录" onClick={()=>setMenu(menu==='历史记录'?'':'历史记录')}><Icon name="history" size={22}/></button>
      <i className="divider"/><button title="邮件" onClick={()=>store.open('qq')}><Icon name="mail" size={22}/><span className="caret"/></button>
      <button title="打印" onClick={()=>store.error('打印','尚未安装打印机。')}><Icon name="print" size={23}/></button>
    </div>
    {menu&&<div className="ie-dropdown raised" style={{left:menuOffsets[menu]??145}} onMouseLeave={()=>setMenu('')}>{(menuActions[menu]??pageEntries).map(item=>
      <button key={item.label} onClick={()=>{setMenu('');item.run()}}><Icon name={item.icon}/>{item.label}</button>)}</div>}
    <div className="address tool-row"><i className="grip"/>地址(D)
      <div className="address-edit inset"><Icon name="ie"/><input aria-label="地址" value={address} onChange={e=>setAddress(e.target.value)}
        onFocus={e=>e.target.select()} onKeyDown={e=>{if(e.key==='Enter')go()}}/>
        <button className="drop" onClick={()=>setMenu(menu?'':'历史记录')}><span className="caret"/></button>
        {busy&&<i style={{width:progress*100+'%'}}/>}
      </div>
      <button onClick={go} className="goto"><Icon name="forward" size={19}/>转到</button><i className="divider"/>链接 <b>»</b>
    </div>
    <div ref={content} className="webpage inset" onClick={()=>setMenu('')}
      onMouseOver={e=>{const a=(e.target as Element).closest('a');setStatus(a?'快捷方式：'+a.textContent:'')}}>
      <WebPage/>
    </div>
    <div className="ie-status"><span><Icon name="ie" size={14}/>{busy?'正在打开网页 '+site.url+' ...':status||'完成'}</span>
      <span className="ie-progress">{busy&&<i style={{width:progress*100+'%'}}/>}</span>
      <span><Icon name="globe" size={14}/>Internet</span><i className="sizer"/></div>
  </XPWindow>
}
