import type { ReactNode } from 'react'

const palettes:Record<string,string[]>={
  steel:['#fff','#d5e6f5','#7488a8','#364466'], blue:['#98eeff','#2b99fb','#1253c6','#082479'],
  green:['#e5ffa2','#84d841','#39a214','#207305'],gold:['#fff9bf','#ffdf5f','#f19a12','#b35205'],
  red:['#ffdcbb','#fc7d56','#dc2108','#8d0b08'],ink:['#666e80','#333c56','#171b2c','#050715'],
  aqua:['#e4ffff','#61e9f1','#129fc8','#0f5aa5'],paper:['#fff','#fffcf6','#d9e2eb','#8ba8bc']
}
const u=(id:string)=>'url(#i-'+id+')'
const monitor=<g strokeLinejoin="round">
  <path d="M8 35l1 6 14 4 11-4-1-7-12-3z" fill={u('steel')} stroke="#445478"/>
  <path d="M5 7L18 2l21 5v26l-9 5-25-5z" fill={u('steel')} stroke="#495677"/>
  <path d="M31 12l8-5v26l-8 5z" fill="#59667b"/><path d="M5 7l26 5v26L5 33z" fill={u('paper')} stroke="#747b98"/>
  <path d="M8 11l20 4v17L8 28z" fill={u('blue')} stroke="#273555" strokeWidth="2"/>
  <path d="M9 12l18 4-1 7-17-1z" fill="#63d7ff" opacity=".54"/><path d="M22 34h5" stroke="#5a709a" strokeWidth="2"/>
  <path d="M26 34h2" stroke="#9dff6b" strokeWidth="2"/>
</g>
const globe=<g>
  <circle cx="24" cy="24" r="20" fill={u('blue')} stroke="#074380"/>
  <path fill={u('green')} d="M7 18l4-8 9-5 7 4-4 4-5-1-1 5-4 3 8 5 4 1 2 5-5 5-1 6-4-5-1-9-6-4zm23-9 7 3 5 9-4 1-3-4-3 1-4-5zm3 12-6 5 4 4 6 1 4-5z"/>
  <ellipse cx="19" cy="13" rx="10" ry="5" fill="white" opacity=".38" transform="rotate(-20 19 13)"/>
</g>
const doc=<path d="M10 2h22l8 9v34H10zM32 2v10h8" stroke="#54739b" strokeWidth="1.5" fill={u('paper')}/>
const arrow=<g><circle cx="24" cy="24" r="21" fill={u('green')} stroke="#408239" strokeWidth="1.4"/>
  <path d="M7 22a18 18 0 0 1 34 0q-18-10-34 0" fill="#fff" opacity=".28"/>
  <path d="M22 11L9 24l13 13v-9h15v-8H22z" fill="white" stroke="#478c37" strokeWidth=".6"/></g>
const icons={
  windows:<g transform="skewX(-11) translate(5 1)" stroke="#0003" strokeWidth=".7">
    <path d="M4 8Q13 2 22 6v17q-9-4-18 2z" fill={u('red')}/><path d="M24 7q9 4 18-2v17q-9 6-18 2z" fill={u('green')}/>
    <path d="M4 27q9-6 18-2v17q-9-4-18 2z" fill={u('blue')}/><path d="M24 26q9 4 18-2v17q-9 6-18 2z" fill={u('gold')}/>
  </g>,
  pc:monitor,
  folder:<g strokeLinejoin="round">
    <path d="M3 10l16-5 6 5 17-3 1 29L4 43z" fill={u('gold')} stroke="#997029"/>
    <path d="M8 9l27-5 1 24-27 5z" fill={u('paper')} stroke="#7787a5"/>
    <path d="M13 13l18-4m-17 8 16-3" stroke="#6587b1" strokeWidth="1.3"/>
    <path d="M3 20l15-2 4-4 23-3-3 26L4 43z" fill={u('gold')} stroke="#a75c07"/>
    <path d="M4 22l14-2 4-4 22-3-5 7-33 6z" fill="#fff39b"/></g>,
  network:<><g transform="translate(8 -1) scale(.89)">{globe}</g><g transform="translate(0 13) scale(.76)">{monitor}</g></>,
  trash:<g strokeLinejoin="round">
    <path d="M7 9l5 31q11 9 24 0l5-31" fill={u('paper')} stroke="#51657c"/>
    <ellipse cx="24" cy="9" rx="17" ry="6" fill="#798da7" stroke="#fff" strokeWidth="2"/>
    <path d="M10 6l8-4 8 8 7-7 5 5-10 5-13-2z" fill="#e2e8ed"/>
    <path d="M17 26l5-8 6 6m2 0 2 8h-7m-1 1h-7l-1-6" stroke="#46ad39" fill="none" strokeWidth="4"/>
    <path d="M16 26l4-1-3-3m12 3 2-5-5 2m-3 11 4 4v-8" fill="#388b20"/></g>,
  ie:<g>
    <path d="M10 19C30-5 53-1 39 18" stroke="#2065af" strokeWidth="3" fill="none"/>
    <path fill={u('blue')} stroke="#073784" strokeWidth=".7" fillRule="evenodd" d="M46 27H16q0 10 10 10 6 0 8-6h11C39 50 5 48 5 25 5-2 47-2 46 27M17 20h17c-2-10-15-10-17 0"/>
    <path d="M26 6C5 15-10 56 17 39-4 49 15 13 31 5" fill="#2caeff" stroke="#1453ad"/>
    <path d="M13 15Q27-1 42 16Q26 5 13 15" fill="#d7f6ff" opacity=".65"/></g>,
  qq:<g strokeLinejoin="round" strokeWidth="1.15">
    <path d="M8 38q-8 7 12 6l4-3 5 3q20 1 11-6l-10-4z" fill={u('gold')} stroke="#b95500"/>
    <path d="M11 19C10-3 38-4 37 19 47 30 46 41 39 33 34 45 14 44 9 33 2 42 1 31 11 19" fill={u('ink')} stroke="#141527"/>
    <ellipse cx="24" cy="29" rx="12" ry="11" fill="#fff"/>
    <g fill="#fff"><ellipse cx="19" cy="11" rx="3.5" ry="5"/><ellipse cx="29" cy="11" rx="3.5" ry="5"/></g>
    <ellipse cx="20" cy="12" rx="1.4" ry="2.6"/><ellipse cx="28" cy="12" rx="1.4" ry="2.6"/>
    <path d="M13 18q10-7 22 0-11 7-22 0" fill={u('gold')}/>
    <path d="M10 19q14 6 28 0l1 5q-10 4-20 2l-1 8-6-1 1-8-5-2z" fill={u('red')} stroke="#a51409"/>
  </g>,
  chat:<><path d="M3 6h40v28H22L9 44V34H3z" fill={u('aqua')} stroke="#1c4a8d" strokeWidth="2"/><path d="M9 14h25M9 20h26M9 26h15" stroke="white" strokeWidth="3"/></>,
  player:<g>
    <circle cx="23" cy="24" r="20" fill={u('aqua')} stroke="#054085" strokeWidth="1.8"/>
    <circle cx="23" cy="24" r="17" fill={u('blue')}/><path d="M10 19Q13 6 32 9L21 20z" fill="#fff" opacity=".47"/>
    <path d="M16 32V14l20-6v21m-20-9 20-6" stroke="#fff" strokeWidth="3.5" fill="none"/>
    <ellipse cx="11" cy="33" rx="7" ry="5" fill="#fff"/><ellipse cx="31" cy="29" rx="7" ry="5" fill="#fff"/></g>,
  viewer:<><path d="M4 7h40v34H4z" fill={u('gold')} stroke="#86632d"/><path d="M7 10h34v28H7z" fill={u('aqua')}/>
    <circle cx="32" cy="18" r="5" fill="#ffff98"/><path d="M7 33l13-15 8 10 4-4 9 10v4H7z" fill={u('green')}/></>,
  globe,back:arrow,forward:<g transform="translate(48 0) scale(-1 1)">{arrow}</g>,
  stop:<>{doc}<path d="M15 16l19 22m0-22L15 38" stroke="#d22519" strokeWidth="6"/></>,
  refresh:<>{doc}<path d="M14 26q3-17 19-8l-5 2 9 3-1-12-3 5q-17-11-19 10m22 1q-5 16-19 8l6-2-11-3 1 12 4-5q16 11 19-10" fill="#159736" stroke="#278d31" strokeWidth="2"/></>,
  home:<><path d="M7 23l17-16 17 16v19H7z" fill={u('gold')} stroke="#5d5554"/><path d="M17 42V26h12v16" fill={u('blue')}/><path d="M3 24L24 4l21 20" stroke="#b43a23" strokeWidth="7" fill="none"/></>,
  search:<><path d="M17 29L4 44" stroke="#0b3777" strokeWidth="8"/><path d="M13 30L3 41" stroke="#39aaff" strokeWidth="3"/><circle cx="29" cy="18" r="15" fill={u('aqua')} stroke="#725532" strokeWidth="3"/><path d="M19 16q3-8 11-8" fill="none" stroke="white" strokeWidth="3"/></>,
  star:<path d="M24 2l6 14 16 2-12 11 3 16-13-8-14 8 3-16L2 18l16-2z" fill={u('gold')} stroke="#bd7510" strokeWidth="1.6"/>,
  history:<><circle cx="24" cy="24" r="17" stroke="#7d6534" strokeWidth="3" fill="#fff9da"/><path d="M24 11v14l8 5" stroke="#28669b" strokeWidth="3" fill="none"/>
    <path d="M6 17a20 20 0 1 1-1 12" stroke="#239c42" strokeWidth="5" fill="none"/><path d="M1 6l1 17 15-4" fill="#269138"/></>,
  mail:<><path d="M3 9H45V40H3z" fill={u('gold')} stroke="#906919" strokeWidth="2"/><path d="M3 10l21 19 21-19" fill="#fff3cf" stroke="#a27129" strokeWidth="2"/></>,
  print:<>{doc}<path d="M3 15h42v21H3z" stroke="#343a4a" fill={u('steel')}/><path d="M11 29h26v15H11z" fill="white" stroke="#525f7e"/><path d="M15 34h18m-18 5h18" stroke="#4867a1" strokeWidth="2"/></>,
  volume:<><path d="M3 17h9L26 6v36L12 31H3z" fill={u('gold')} stroke="#66370c" strokeWidth="2"/><path d="M30 15q8 8 0 18m5-24q14 14 0 30" fill="none" stroke="#052052" strokeWidth="3"/></>,
  error:<><circle cx="24" cy="24" r="21" fill={u('red')} stroke="#9d190e"/><path d="M14 14l20 20m-20 0 20-20" stroke="white" strokeWidth="6"/></>,
  help:<><circle cx="24" cy="24" r="21" fill={u('blue')}/><text fill="white" x="14" y="37" fontSize="36" fontWeight="bold">?</text></>,
  note:<>{doc}<path d="M15 16h18M15 22h18M15 28h18M15 34h13" stroke="#52789b" strokeWidth="2"/></>,
  notepad:<g strokeLinejoin="round">
    <path d="M9 8h30v36H9z" fill={u('paper')} stroke="#48668b" strokeWidth="1.6"/>
    <path d="M9 8h30v7H9z" fill={u('aqua')} stroke="#1c5d99" strokeWidth="1.4"/>
    <path d="M14 4v7M21 4v7M28 4v7M35 4v7" stroke="#2c3e5a" strokeWidth="2.4" strokeLinecap="round"/>
    <path d="M14 21h20M14 27h20M14 33h15" stroke="#5b7aa1" strokeWidth="2"/>
  </g>,
  cmd:<g strokeLinejoin="round">
    <path d="M5 9h38v30H5z" fill={u('ink')} stroke="#48648f" strokeWidth="1.8"/>
    <path d="M5 9h38v7H5z" fill={u('blue')} stroke="#13459e" strokeWidth="1.4"/>
    <path d="M11 23l7 5-7 5M21 33h10" fill="none" stroke="#eef5ff" strokeWidth="3" strokeLinecap="square"/>
  </g>,
  shield:<g strokeLinejoin="round">
    <path d="M24 3L6 10v13c0 12 8 19 18 22 10-3 18-10 18-22V10z" fill={u('red')} stroke="#7c0a08" strokeWidth="1.8"/>
    <path d="M24 7L10 12.5v10c0 9 6 14.8 14 17.4 8-2.6 14-8.4 14-17.4v-10z" fill={u('gold')} opacity=".92"/>
    <path d="M24 14v12" stroke="#990c08" strokeWidth="4.4" strokeLinecap="round"/>
    <circle cx="24" cy="32.5" r="2.6" fill="#990c08"/>
  </g>,
  lan:<g strokeLinejoin="round">
    <rect x="4" y="6" width="22" height="17" rx="2" fill={u('blue')} stroke="#09387a" strokeWidth="1.6"/>
    <rect x="7" y="9" width="16" height="11" fill={u('aqua')}/>
    <rect x="22" y="24" width="22" height="17" rx="2" fill={u('green')} stroke="#1c640d" strokeWidth="1.6"/>
    <rect x="25" y="27" width="16" height="11" fill="#e5ffd8"/>
    <path d="M15 23v10h7M33 24V14h-7" fill="none" stroke="#ffdf5f" strokeWidth="2.8"/>
  </g>,
  radio:<g strokeLinejoin="round">
    <circle cx="24" cy="24" r="20" fill={u('ink')} stroke="#355589" strokeWidth="1.8"/>
    <path d="M14 15a14 14 0 0 0 0 18M34 15a14 14 0 0 1 0 18" fill="none" stroke="#61e9f1" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M18 19a8 8 0 0 0 0 10M30 19a8 8 0 0 1 0 10" fill="none" stroke="#ffdf5f" strokeWidth="2.5" strokeLinecap="round"/>
    <circle cx="24" cy="24" r="4" fill={u('red')} stroke="#fff" strokeWidth="1.2"/>
    <path d="M24 28v11" stroke="#c8dcf5" strokeWidth="2.8"/>
  </g>,
  his:<g strokeLinejoin="round">
    <rect x="6" y="4" width="36" height="40" rx="2" fill={u('paper')} stroke="#3e628f" strokeWidth="1.8"/>
    <rect x="6" y="4" width="36" height="9" fill={u('blue')} stroke="#114699" strokeWidth="1.2"/>
    <path d="M21 17h6v5h5v6h-5v5h-6v-5h-5v-6h5z" fill={u('red')} stroke="#8f0d0a" strokeWidth="1.2"/>
    <path d="M13 38h22" stroke="#5b7aa1" strokeWidth="2"/>
  </g>,
  tianya:<g strokeLinejoin="round">
    <circle cx="24" cy="24" r="20" fill={u('blue')} stroke="#09387a" strokeWidth="1.6"/>
    <path d="M8 29q8-7 16-2t16-2" fill="none" stroke="#98eeff" strokeWidth="3.2" strokeLinecap="round"/>
    <path d="M10 35q7-5 14-1t14-1" fill="none" stroke="#fff" strokeWidth="2.2" opacity=".82"/>
    <path d="M24 8l2.4 5.5 6 .6-4.5 3.9 1.4 5.8-5.3-3.1-5.3 3.1 1.4-5.8-4.5-3.9 6-.6z" fill={u('gold')} stroke="#9d5807" strokeWidth="1"/>
  </g>,
  disc:<><circle cx="24" cy="24" r="20" fill={u('steel')} stroke="#454c65"/><path d="M24 24L6 16Q7 9 18 5L24 24l16 8-8 9" fill="#f8f1c4"/><circle cx="24" cy="24" r="5" fill="#e2ebff" stroke="#384b74"/></>,
  trashFull:<g strokeLinejoin="round">
    <path d="M7 9l5 31q11 9 24 0l5-31" fill={u('paper')} stroke="#51657c"/>
    <path d="M9 11l7-8 7 6 8-6 8 7-9 5-14-1z" fill="#fffdf2" stroke="#7c8ea4" strokeWidth="1.2"/>
    <path d="M13 8l6-5 6 5" fill="#f5e9bd" stroke="#8b7c54" strokeWidth="1.1"/>
    <ellipse cx="24" cy="11" rx="17" ry="5" fill="#798da7" stroke="#fff" strokeWidth="1.6"/>
    <path d="M17 27l5-7 6 5m2 0 2 7h-7m-1 1h-7l-1-6" stroke="#46ad39" fill="none" strokeWidth="3.6"/>
  </g>,
  doc:<g strokeLinejoin="round">
    {doc}
    <rect x="7" y="13" width="22" height="19" rx="1.5" fill={u('blue')} stroke="#09387a" strokeWidth="1.4"/>
    <text x="11" y="27" fill="#fff" fontSize="14" fontWeight="bold" fontFamily="Georgia,serif">W</text>
    <path d="M16 36h18M16 40h14" stroke="#5b7aa1" strokeWidth="2"/>
  </g>,
  xls:<g strokeLinejoin="round">
    {doc}
    <rect x="7" y="13" width="22" height="19" rx="1.5" fill={u('green')} stroke="#1c640d" strokeWidth="1.4"/>
    <text x="12" y="27" fill="#fff" fontSize="14" fontWeight="bold" fontFamily="Arial,sans-serif">X</text>
    <path d="M16 36h18M16 40h18" stroke="#468b46" strokeWidth="2"/>
  </g>,
  wav:<g strokeLinejoin="round">
    {doc}
    <path d="M14 27h4l3-9 4 16 3-11 3 4h5" fill="none" stroke="#1670c9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
  </g>,
  rar:<g strokeLinejoin="round">
    <rect x="8" y="6" width="32" height="11" rx="2" fill={u('red')} stroke="#7c120d" strokeWidth="1.4"/>
    <rect x="8" y="18" width="32" height="11" rx="2" fill={u('blue')} stroke="#0d3b80" strokeWidth="1.4"/>
    <rect x="8" y="30" width="32" height="11" rx="2" fill={u('green')} stroke="#1d6810" strokeWidth="1.4"/>
    <rect x="20" y="5" width="8" height="37" fill={u('gold')} stroke="#8f5b0d" strokeWidth="1.2"/>
  </g>,
  editor:<g strokeLinejoin="round">
    <rect x="6" y="6" width="36" height="36" rx="3" fill={u('ink')} stroke="#495f85" strokeWidth="1.6"/>
    <path d="M11 14h26M11 21h18M11 28h22M11 35h14" stroke="#8fd6ff" strokeWidth="2.4"/>
    <path d="M31 20l9 9-6 6-9-9z" fill={u('gold')} stroke="#9d5d0a" strokeWidth="1.2"/>
  </g>,
  minesweeper:<g strokeLinejoin="round">
    <rect x="5" y="5" width="38" height="38" fill={u('steel')} stroke="#525c73" strokeWidth="1.6"/>
    <circle cx="24" cy="24" r="10" fill={u('ink')} stroke="#050715"/>
    <path d="M24 8v32M8 24h32M13 13l22 22M35 13L13 35" stroke="#171b2c" strokeWidth="3.2" strokeLinecap="round"/>
    <circle cx="20" cy="20" r="2.6" fill="#fff"/>
  </g>,
  game:<g strokeLinejoin="round">
    <circle cx="24" cy="24" r="19" fill={u('gold')} stroke="#8c4e08" strokeWidth="1.8"/>
    <circle cx="24" cy="24" r="12" fill="none" stroke="#181c28" strokeWidth="2.4"/>
    <path d="M24 6v10M24 32v10M6 24h10M32 24h10" stroke="#181c28" strokeWidth="2.6"/>
    <circle cx="24" cy="24" r="2.5" fill={u('red')}/>
  </g>,
  station:<g strokeLinejoin="round">
    <rect x="5" y="7" width="38" height="30" rx="4" fill={u('green')} stroke="#1c5e14" strokeWidth="1.8"/>
    <rect x="10" y="12" width="28" height="12" rx="1.5" fill={u('aqua')} stroke="#184775" strokeWidth="1.2"/>
    <circle cx="14" cy="31" r="3" fill={u('gold')}/><circle cx="34" cy="31" r="3" fill={u('gold')}/>
    <path d="M8 42h32M12 37l-4 5M36 37l4 5" stroke="#364466" strokeWidth="2.6" strokeLinecap="round"/>
  </g>,
  audio:<g strokeLinejoin="round">
    <rect x="5" y="7" width="38" height="34" rx="3" fill={u('ink')} stroke="#2a5778" strokeWidth="1.8"/>
    <path d="M8 24h5l3-10 4 20 4-16 4 12 3-6h9" fill="none" stroke="#5eff9d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </g>,
  explorer:<g strokeLinejoin="round">
    <path d="M3 10l16-5 6 5 17-3 1 29L4 43z" fill={u('gold')} stroke="#997029"/>
    <path d="M3 20l15-2 4-4 23-3-3 26L4 43z" fill={u('gold')} stroke="#a75c07"/>
    <circle cx="32" cy="31" r="9" fill={u('aqua')} stroke="#154d8f" strokeWidth="2"/>
    <path d="M38 37l6 6" stroke="#154d8f" strokeWidth="3.5" strokeLinecap="round"/>
  </g>,
  dialup:<g strokeLinejoin="round">
    <rect x="6" y="25" width="36" height="14" rx="2" fill={u('steel')} stroke="#38445c" strokeWidth="1.6"/>
    <circle cx="13" cy="32" r="2.2" fill="#4ce364"/><circle cx="20" cy="32" r="2.2" fill="#ffe159"/>
    <path d="M27 32h10" stroke="#485978" strokeWidth="2.4"/>
    <path d="M12 19c4-7 20-7 24 0l3 4-7 2-3-4h-10l-3 4-7-2z" fill={u('gold')} stroke="#7c4a08" strokeWidth="1.5"/>
  </g>,
  postoffice:<g strokeLinejoin="round">
    <rect x="5" y="6" width="38" height="28" rx="2" fill={u('steel')} stroke="#343d52" strokeWidth="1.7"/>
    <rect x="9" y="10" width="30" height="20" fill="#0d1e16" stroke="#1e3d2d" strokeWidth="1.3"/>
    <path d="M13 17h10M13 22h16M13 26h8" stroke="#5ff09a" strokeWidth="2"/>
    <path d="M16 35h16l4 7H12z" fill={u('steel')} stroke="#3d4963" strokeWidth="1.4"/>
  </g>
} satisfies Record<string,ReactNode>

export type IconKey=keyof typeof icons
export function Symbols(){
  return <svg style={{position:'absolute',width:0,height:0}} aria-hidden="true"><defs>
    {Object.entries(palettes).map(([name,colors])=><linearGradient id={'i-'+name} key={name} x1="12%" y1="0" x2="65%" y2="100%">
      {colors.map((c,i)=><stop key={c} offset={[0,.32,.78,1][i]} stopColor={c}/>)}
    </linearGradient>)}
    {(Object.keys(icons) as IconKey[]).map(id=><symbol id={'icon-'+id} key={id} viewBox="0 0 48 48">{icons[id]}</symbol>)}
  </defs></svg>
}
export function Icon({name,size=16}:{name:IconKey;size?:number}){
  return <svg className="icon" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true"><use href={'#icon-'+name}/></svg>
}
