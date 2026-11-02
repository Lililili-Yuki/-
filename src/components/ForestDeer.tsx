export function ForestDeer({ stage = 0 }: { stage?: number }) {
  const night = stage >= 3;
  return <svg viewBox="0 0 380 250" role="img" aria-label={`${night ? '星夜森林中' : '林间'}的小鹿${stage >= 2 ? '，系着陶土色围巾' : stage >= 1 ? '，鹿角长出新芽' : ''}`} className="forest-deer">
    <circle cx="285" cy="52" r="27" fill={night ? '#f6e8b9' : '#ead4a3'}/>
    {night && <g fill="#e6d8b2"><circle cx="105" cy="35" r="2"/><circle cx="332" cy="67" r="2"/><circle cx="141" cy="64" r="1.5"/><path d="M64 47v10m-5-5h10M329 26v10m-5-5h10" stroke="#e6d8b2" strokeWidth="2"/></g>}
    <path d="M15 202Q95 135 195 181T378 177V230H0Z" fill="#dce6ce"/>
    <path d="M260 181V98M310 184V126M49 196V125" stroke="#8ca58a" strokeWidth="5" strokeLinecap="round"/>
    <path d="M260 42L218 143H302Z" fill="#a9bf9c"/><path d="M310 83L280 158H340Z" fill="#b9cba8"/>
    <path d="M49 82L18 163H80Z" fill="#bfd0af"/>
    <ellipse cx="173" cy="213" rx="74" ry="8" fill="#c5d5b5"/>
    <path d="M128 172L126 209M177 178L184 209" stroke="#a87952" strokeWidth="12" strokeLinecap="round"/>
    <ellipse cx="151" cy="167" rx="49" ry="32" fill="#c99d72"/>
    <path d="M184 169Q213 143 207 110L185 111L170 157Z" fill="#c99d72"/>
    <path d="M189 100Q164 91 168 75Q190 75 196 95M207 96Q222 72 237 80Q233 101 211 105" fill="#c99d72"/>
    <path d="M192 85L181 57L166 48M181 57L184 39M209 84L217 54L234 42M217 54L211 35" fill="none" stroke="#936b4c" strokeWidth="6" strokeLinecap="round"/>
    <ellipse cx="200" cy="111" rx="25" ry="30" fill="#d6b18b"/>
    {stage >= 1 && <g fill="#5f8060"><path d="M182 51Q164 31 162 47Q162 58 182 51Z"/><path d="M219 52Q231 24 239 38Q241 52 219 52Z"/></g>}
    {stage >= 2 && <g fill="#b57455"><path d="M181 133Q196 145 215 135L213 146Q197 155 178 143Z"/><path d="M185 143L193 144L188 174L177 169Z"/></g>}
    <ellipse cx="204" cy="124" rx="15" ry="15" fill="#f6e5ca"/>
    <circle cx="190" cy="109" r="3" fill="#4e5142"/><circle cx="212" cy="109" r="3" fill="#4e5142"/>
    <path d="M199 120Q204 117 208 120Q204 127 199 120" fill="#665341"/>
    <path d="M111 158L99 143" stroke="#c99d72" strokeWidth="10" strokeLinecap="round"/>
    <g fill="#f4dfbd"><ellipse cx="135" cy="157" rx="4" ry="6"/><ellipse cx="153" cy="151" rx="4" ry="6"/><ellipse cx="167" cy="164" rx="4" ry="6"/><ellipse cx="144" cy="176" rx="4" ry="6"/></g>
    <path d="M81 211L77 196M81 211L90 200M241 210L247 196" stroke="#89a37b" strokeWidth="3" strokeLinecap="round"/>
  </svg>;
}
