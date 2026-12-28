import { useEffect,useLayoutEffect,useRef,useState } from 'react'
import { useStage } from '../context'
import { XPWindow } from '../xp/Window'
import { Icon,type IconKey } from '../xp/Icon'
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
    <p className="forum-end"><a onClick={()=>store.scroll(0)}>返回顶部</a>　|　<a onClick={()=>d.browse('forum')}>返回{forum.bar}</a>　　©2006 Baidu</p>
  </div>
}
function WebPage(){
  const {assets:{news},d,s}=useStage()
  switch(s.web.page){
    case 'forum':return <Forum/>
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
    case 'broken':return <pre className="broken">{Array.from({length:32},(_,i)=>i%5===2?'\n FILE_'+String(i).padStart(4,'0')+'　烫烫烫　锟斤拷　屯屯屯　╳\n':'涓婃満璁板綍　锟斤拷锟斤拷　0x00FF　鍏抽棴鏂囦欢澶辫触　▒▒　灏氭湭鐧诲嚭\n').join('')}</pre>
  }
}
export function Browser(){
  const {s,assets,store,d}=useStage()
  const {page,scroll,progress,history,index}=s.web
  const site=assets.web[page]
  const [address,setAddress]=useState(site.url)
  const [menu,setMenu]=useState('')
  const [status,setStatus]=useState('')
  const content=useRef<HTMLDivElement>(null)
  useEffect(()=>{setMenu('');setStatus('')},[s.revision])
  useLayoutEffect(()=>{setAddress(site.url);setMenu('')},[site.url])
  useLayoutEffect(()=>{if(content.current)content.current.scrollTop=scroll},[scroll,page,s.aspect])
  function go(){
    const key=(Object.keys(assets.web) as Page[]).find(p=>assets.web[p].url===address)
    d.browse(key??'missing')
  }
  const historyGo=(i:number)=>{if(history[i])d.browse(history[i],i)}
  const menuItems=['文件(F)','编辑(E)','查看(V)','收藏(A)','工具(T)','帮助(H)'] as const
  const menuOffsets:Record<string,number>={'文件(F)':8,'编辑(E)':58,'查看(V)':108,'收藏(A)':158,'工具(T)':208,'帮助(H)':258,'历史记录':192}
  const pageEntries=(Object.keys(assets.web) as Page[]).map(k=>({
    icon:'ie' as IconKey, label:assets.web[k].title, run:()=>d.browse(k)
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
