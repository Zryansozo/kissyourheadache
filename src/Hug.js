// Still version for reduced motion, quiet mode and browsers without WebGL.
export default function Hug(){
  return <svg className="hugStill" viewBox="0 0 440 370" aria-hidden="true" stroke="#56373a" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
    <defs>
      <radialGradient id="teal" cx=".33" cy=".26" r=".8"><stop stopColor="#479fac"/><stop offset="1" stopColor="#145978"/></radialGradient>
      <radialGradient id="sun" cx=".33" cy=".26" r=".8"><stop stopColor="#ffe393"/><stop offset="1" stopColor="#ffb121"/></radialGradient>
    </defs>
    <ellipse cx="216" cy="328" rx="182" ry="27" fill="#bc5778" opacity=".2" stroke="none"/>
    <rect x="53" y="251" width="330" height="79" rx="22" fill="#f882a6"/>
    <path d="M198 252h38v77h-38z" fill="#fff1df"/>
    <rect x="26" y="214" width="379" height="65" rx="30" fill="#ffb2c9"/>
    <g fill="url(#teal)">
      <ellipse cx="169" cy="189" rx="121" ry="97"/>
      <ellipse cx="167" cy="199" rx="98" ry="79" fill="#fff0c8"/>
      <g transform="rotate(10 151 120)">
        <path d="M53 111Q44 63 59 32L106 57Q141 42 191 56L236 30Q248 69 241 107C263 215 51 222 53 111Z"/>
        <path d="M69 119Q90 52 149 96Q197 48 225 111C242 194 57 201 69 119Z" fill="#fff0c8"/>
        <path d="M95 118q11 5 23 0m57 0q12 4 23 0m-71 20q20 9 40 0" fill="none"/>
        <path d="M129 138l4-9 5 10m19 0 5-9 4 9" fill="white" strokeWidth="2"/>
        <ellipse cx="96" cy="132" rx="13" ry="6" fill="#ffabb1" stroke="none"/>
      </g>
      <ellipse cx="317" cy="209" rx="55" ry="47"/>
      <ellipse cx="81" cy="241" rx="40" ry="46" fill="#ffefc0"/>
      <circle cx="81" cy="246" r="22" fill="#d49869"/>
    </g>
    <g fill="url(#sun)">
      <ellipse cx="266" cy="209" rx="65" ry="57"/>
      <g transform="rotate(-14 269 149)">
        <circle cx="269" cy="149" r="67"/>
        <path d="M268 84l-8-21m9 20 7-27m-6 27 20-19M224 147q9 8 18 0m37 0q11 9 21 0" fill="none"/>
        <ellipse cx="300" cy="165" rx="13" ry="6" stroke="none" fill="#fa8790"/>
        <path d="M234 162q20-13 39 0q22 23-27 23q-55-1-12-23" fill="#ffe9b3"/>
      </g>
      <ellipse cx="225" cy="214" rx="42" ry="17" transform="rotate(17 225 214)"/>
      <ellipse cx="279" cy="260" rx="28" ry="15" fill="#ffdb94"/>
    </g>
    <path d="M91 174Q79 232 188 239C235 239 225 199 197 201Q150 203 118 170" fill="url(#teal)"/>
    <path d="M327 196q36-25 40 13q-3 37-46 32q-27-9 6-45" fill="url(#teal)"/>
    <path d="M310 42c-24-25-56 12 0 40 55-31 22-64 0-40Z" fill="#fb5e8c" transform="translate(-66 -17)"/>
  </svg>
}


