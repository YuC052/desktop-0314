import type { Face as FaceId,Presence } from '../../engine/types'
const colors:Record<FaceId,string>={
  girl:'#a0e7ff',dog:'#fbd783',boy:'#8ec6ee',cat:'#cbe9fa',flower:'#a8eb75',
  moon:'#184487',duck:'#81cce8',sun:'#ffbf44',star:'#67c8eb'
}
export function Face({id,size=23,status}:{id:FaceId;size?:number;status?:Presence}){
  const human=id==='girl'||id==='boy',cat=id==='cat',dog=id==='dog'
  const skin=human?'#ffddae':cat?'#eff3ef':dog?'#d38d45':id==='moon'?'#fff5a6':'#ffdf41'
  const hair=id==='girl'?'#883a27':'#182349'
  return <span className={'face '+(status==='离线'?'offline':'')} style={{width:size,height:size}}>
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      <rect width="40" height="40" fill={colors[id]}/>
      <path d="M0 33L40 3V0H0z" fill="#fff" opacity=".23"/>
      {id==='flower'&&Array.from({length:10},(_,i)=><ellipse key={i} cx="20" cy="8" rx="5" ry="8" fill={i%2?'#fff':'#fff2ff'} stroke="#ffb7b7" transform={'rotate('+i*36+' 20 20)'}/>)}
      {id==='moon'&&<path d="M4 4l2 4 4 1-4 2-2 4-1-4-3-2 3-1m30-4 1 3 4 1-4 2-1 4-2-4-3-2 3-1" fill="white"/>}
      {human&&<><path d="M5 40q4-16 15-15 12 0 15 15z" fill={id==='girl'?'#ee617f':'#3655b4'} stroke="#15194a"/>
        <path d="M3 27Q-2 1 18 3L15 0Q41-1 37 28L32 34 5 31Z" fill={hair}/></>}
      {(cat||dog)&&<path d={cat?'M5 21L3 3l12 9h11l10-9-1 19':'M10 26q-16-4-6-19 4-5 12 3h9q15-14 15 6-1 10-10 9'} fill={dog?'#743f25':skin} stroke="#343039" strokeWidth="1.4"/>}
      <ellipse cx="20" cy="21" rx={id==='flower'?11:14.5} ry={id==='flower'?11:13.7} fill={skin} stroke="#694c34" strokeWidth="1.15"/>
      {human&&<path d="M3 20Q3 4 19 4q17 0 18 18L26 11l2 7-9-8-3 7-3-4Z" fill={hair}/>}
      {(dog||cat)&&<ellipse cx="20" cy="27" rx="9" ry="7" fill="white"/>}
      {[14,26].map(x=><g key={x}><ellipse cx={x} cy="21" rx="2.4" ry={human?4:3} fill="#232034"/>
        <circle cx={x-.6} cy="19.7" r="1" fill="#fff"/><ellipse cx={x+(x===14?-3:3)} cy="25" rx="2.3" ry="1.4" fill="#f77868" opacity=".7"/></g>)}
      <path d="M16 27q4 5 8 0" stroke="#642c19" strokeWidth="1.35" fill="none"/>
      {(cat||dog)&&<ellipse cx="20" cy="25" rx="2.6" ry="1.8" fill="#473634"/>}
      {cat&&<path d="M1 24l11 2m-10 4 10-2m16-2 11-2m-11 4 10 2" stroke="#633f3e"/>}
      {id==='duck'&&<ellipse cx="20" cy="27" rx="9" ry="3.5" fill="#ff8d1b" stroke="#a56129"/>}
    </svg>
    {status==='离开'&&<i className="away"/>}
    {status==='在线'&&<i className="online"/>}
  </span>
}
