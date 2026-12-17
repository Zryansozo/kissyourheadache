import { useId } from 'react';
const ink = '#703e40';
export function Bow(){
  return <svg viewBox="0 0 100 70" aria-hidden="true" fill="#ff90ac" stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <path d="M47 31Q20 -4 9 12C0 25 1 58 15 59Q30 61 50 41Q87 72 94 50Q102 16 86 9Q74 4 47 31Z"/>
    <path d="M26 29l19 6-17 7m46-14-18 8 17 5" fill="none" stroke="#c34c70"/>
    <rect x="38" y="21" width="25" height="28" rx="11" fill="#ff779b"/>
    <path d="M14 24q1-10 9-7m24 13 3-2" stroke="#ffe3eb"/>
  </svg>
}
export function Heart({x=0,y=0,s=1,r=0,color='#ff799b'}){
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} strokeWidth="3.4">
    <path fill={color} d="M0 21C-46 -5 -15 -30 0 -13C18 -31 43 -4 0 21Z"/>
    <path d="M-14 -5q1-5 6-5" fill="none" stroke="#fff5f7"/>
  </g>
}
const sparkle = "M0 -18Q2 -2 13 0Q2 2 0 18Q-2 2 -13 0Q-2 -2 0 -18Z"
export function LilyIcon(){
  return <svg aria-hidden="true" viewBox="-52 -52 104 104"><Lily/></svg>
}
function Lily(){
  return <g stroke="#954558" strokeWidth="2.3" strokeLinejoin="round">
    {[0,120,240,60,180,300].map((a,i)=><g key={a} transform={'rotate('+a+')'}>
      <path d="M0 5C-23-14-9-38 5-46C1-32 27-21 0 5Z" fill={i<3?'#ffa1bd':'#fff6ed'}/>
      <path d="M0 0Q-3-17 4-36Q9-17 0 0" fill="#ff809f" stroke="none"/>
      <path d="M-6-19h.4m12-4h.4m-13 9h.4m12-3h.4" strokeLinecap="round"/>
    </g>)}
    {[-55,-22,12,48,86].map(a=><g key={a} transform={'rotate('+a+')'}>
      <path d="M0 3Q-3-8 1-18" stroke="#a88335" fill="none"/>
      <ellipse cx="1" cy="-18" rx="4.5" ry="2.4" fill="#b54619" stroke="none"/>
    </g>)}
  </g>
}
export function Kitty({mood='mail', goodnight=false}){
  const id=useId().replace(/:/g,'');
  const shade=name=>'url(#'+name+id+')';
  const sleep = mood==='sleep', mail=mood==='mail'
  return <svg className="kitty" viewBox="0 0 480 338" fill="#fffaf3" stroke={ink} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <defs>
      {[['white','#ffffff','#fffaf8','#edcfc9'],['red','#ff7998','#f92f60','#bf1544'],['paper','#fff2f2','#ffccdc','#ec8cae'],['seal','#ffa9bd','#fd5485','#ce335b']].map(([name,a,b,c])=>
        <radialGradient key={name} id={name+id} cx=".39" cy=".31" r=".72">
          <stop stopColor={a}/><stop offset=".66" stopColor={b}/><stop offset="1" stopColor={c}/>
        </radialGradient>)}
    </defs>
    <ellipse cx="240" cy="314" rx="150" ry="14" fill="#e588a3" opacity=".23" stroke="none"/>
    <g fill="#ffda87" strokeWidth="2.8">
      <path transform="translate(63 163) rotate(9)" d={sparkle}/>
      <path transform="translate(389 81) scale(.8)" d={sparkle}/>
      <path transform="translate(408 238)" d={sparkle}/>
      <path transform="translate(85 266) scale(.62)" d={sparkle}/>
    </g>
    <Heart x={94} y={89} r={-18} s={.88}/>
    <Heart x={417} y={154} r={19} s={.81} color="#ffa2bc"/>
    <Heart x={55} y={218} r={-15} s={.42} color="#ffacc3"/>
    <g fill="#e78b9c" stroke="none"><circle cx="110" cy="139" r="4"/><circle cx="360" cy="39" r="4"/><circle cx="435" cy="202" r="4"/><circle cx="68" cy="115" r="3"/></g>
    <path d="M152 197Q95 310 183 314H299Q386 307 328 191Z"/>
    <g fill={shade("white")} stroke="#38232a" strokeWidth="6">
      <path d="M119 98Q111 61 124 29Q131 10 198 46Q240 37 282 46Q349 10 356 29Q369 61 361 98C403 189 327 219 240 219S77 189 119 98Z"/>
      {[1,-1].map(side=><g key={side} transform={'translate(240 0) scale('+side+' 1)'}>
        <ellipse cx="69" cy="134" rx="9" ry="12.5" stroke="none" fill="#23191b"/>
        <path d="M116 126l34-5m-33 27 28 5m-39 16 32 16"/>
      </g>)}
      <ellipse cx="240" cy="150" rx="12" ry="8.5" strokeWidth="4.5" fill="#ffda33"/>
      <g transform="translate(308 63) rotate(21)" fill={shade("red")}>
        <path d="M0-10Q-54-62-57-8Q-62 48-18 23L0 11Q55 59 56 10Q61-46 20-25Z"/>
        <path d="M-15-6C-38-17-40 18-15 8M15-6C38-17 40 18 15 8" fill="none" strokeWidth="4"/>
        <circle r="19"/>
      </g>
    </g>
    {goodnight && <g className="landing"><Heart x={233} y={86} s={.86} r={-10}/></g>}
    {mail && <g transform="rotate(3 240 250)">
      <rect x="115" y="194" width="250" height="125" rx="13" fill="#d55779"/>
      <rect x="115" y="188" width="250" height="125" rx="13" fill="#ffb5c7"/>
      <path d="M119 306l106-78q15-9 30 0l106 78" strokeWidth="3.5" fill="#ffd4de"/>
      <g className="flap">
        <path d="M117 198q0-10 13-10h220q12 0 13 10l-110 70q-13 8-26 0Z" fill={shade("paper")} strokeWidth="4"/>
        <path d="M130 197l110 70 110-70" fill="none" stroke="#ee91a7" strokeWidth="2.6" strokeDasharray="6 7"/>
        <Heart x={240} y={259} s={1.32} color="#ce405a"/>
        <Heart x={240} y={254} s={1.32} color={shade("seal")}/>
      </g>
      <g className="mailInsert" opacity="0"><rect x="144" y="137" width="192" height="78" rx="7" fill="#fff7e7"/><Heart x={240} y={173} s={.98}/></g>
    </g>}
    {sleep && <><path className="blanket" d="M108 221Q238 190 372 221L395 308Q240 326 85 308Z" fill="#dcbbe9"/><path d="M125 240q115-20 230 0" stroke="white" strokeDasharray="9 10"/><text x="350" y="76" stroke="none" fill={ink} fontSize="36">z Z</text></>}
    {mood==='hug' && <Heart x={240} y={239} s={3.5}/>}
    {mood==='kiss' && <g className="gift"><Heart x={235} y={52} s={1.12}/><Heart x={240} y={251} s={1.6}/></g>}
    {mood==='flowers' && <g className="gift">
      <path d="M164 219L228 308Q240 315 252 308L316 219Z" fill="#ffc6d8"/>
      <path d="M236 264Q165 245 142 175Q206 184 236 264M244 264Q315 245 338 175Q274 184 244 264" fill="#91be83" strokeWidth="3"/>
      <g transform="translate(186 220) rotate(-25) scale(.9)"><Lily/></g>
      <g transform="translate(294 220) rotate(25) scale(.9)"><Lily/></g>
      <g transform="translate(240 215) scale(1.14)"><Lily/></g>
      <g transform="translate(211 254)"><svg width="58" height="41"><Bow/></svg></g>
    </g>}
    {[161,319].map((x,i)=><g key={x} transform={`translate(${x} ${204}) rotate(${i?9:-9})`}>
       <rect x="-24" y="-18" width="48" height="42" rx="21" fill={shade("white")} stroke="#38232a"/>
    </g>)}
  </svg>
}
export function Bhaku({green}){
  return <svg viewBox="0 0 160 172" aria-hidden="true" stroke={ink} strokeWidth="3" strokeLinejoin="round" fill={green?'#8fbea0':'#efbb60'}>
    <path d="M73 15a8 8 0 1 1 7 8v6L24 54h112L80 29" fill="none"/>
    <path d="M60 30l-25 11-23 56 19 9 18-35-3 86q34 9 68 0l-3-86 18 35 19-9-23-56-25-11Z" fill="#fff6e4"/>
    <path d="M60 30l-14 9 5 43-12 77q41 10 82 0l-12-77 5-43-14-9-20 24Z"/>
    <path d="M60 30l20 24-28 31m28-31 20-24M105 86l2 73" fill="none"/>
    <path d="M49 77h62v11H49Z" fill="#ef8e96"/>
    <path d="M46 149q34 8 68 0" stroke="#fff4cd" strokeDasharray="5 4" fill="none"/>
  </svg>
}
export function Jar(){
  return <svg viewBox="0 0 200 200" aria-hidden="true" stroke={ink} strokeWidth="3" fill="#fff9">
    <path d="M51 38v18Q28 65 28 87v82q0 18 22 18h100q22 0 22-18V87q0-22-23-31V38Z"/>
    {Array.from({length:12},(_,i)=><g key={i} transform={`translate(${60+i%3*40} ${164-Math.floor(i/3)*24}) rotate(${i%2?20:-23})`}>
      <rect x="-21" y="-12" width="42" height="24" rx="3" fill={['#ffb2c9','#ffdea7','#ffcddd','#eacdf7'][i%4]}/>
      <path d="M-19-10L0 3l19-13" fill="none" strokeWidth="2"/>
    </g>)}
    <rect x="41" y="23" width="118" height="25" rx="8" fill="#ff9ab3"/>
    <path d="M48 59h104" stroke="#bd5573" strokeWidth="7"/>
    <Heart x={100} y={57}/>
    <path d="M39 90v47" stroke="white" strokeLinecap="round" strokeWidth="6"/>
  </svg>
}




