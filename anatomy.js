const side='M0 44 L11 42 Q10 56 15 58 L37 66 Q50 68 51 88 Q54 110 58 123 Q65 134 66 151 L72 177 Q75 183 81 188 Q86 195 82 194 L76 190 L82 205 Q82 210 78 206 L72 195 L76 211 Q75 215 72 211 L67 196 L69 211 Q68 215 65 210 L62 196 L62 207 Q60 211 59 206 L58 190 L59 178 Q53 157 46 144 L41 127 L32 100 Q24 123 28 142 Q39 167 39 188 Q40 211 32 241 Q28 255 29 266 Q34 285 25 312 L21 339 Q23 349 30 355 Q33 364 15 362 Q7 362 8 355 L9 339 Q9 319 5 296 Q2 281 6 265 Q3 254 5 244 Q-1 206 0 194'
const mirror=d=>'<path d="'+d+'"/><path transform="scale(-1 1)" d="'+d+'"/>'
function person(back,head){
let face=back?'M-7 42 Q-5 46 -6 51 M7 42 Q5 46 6 51':'M-12 23 Q-9 21 -5 23 M5 23 Q9 21 12 23 M-11 26 Q-8 28 -5 26 M5 26 Q8 28 11 26 M0 27 L-1 33 L1 33 M-4 37 Q0 39 4 37'
return '<g fill="#f9fcfb" stroke="#528681" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round">'+(head?'<path d="M-11 42 L-12 55 Q-14 59 -21 61 Q0 72 21 61 Q14 59 12 55 L11 42"/>':(back?'<path stroke="none" d="M-11 41 H11 L0 194Z"/>':'')+mirror(back?side.replace('M0 44 L11 42 Q10 56 15 58 L37 66','M11 42 C10 57 15 58 37 66'):side)+'<path stroke="none" d="M-1 45 H1 V194 H-1Z"/>')+
(back?'<path d="M-11 42 Q-12 38 -15 33 C-18 34 -21 20 -16 24 C-20 -3 20 -3 16 24 C21 20 18 34 15 33 Q12 38 11 42"/>':'<path d="M-16 24 C-20 -3 20 -3 16 24 C21 20 18 34 15 33 Q14 41 5 46 Q0 49 -5 46 Q-14 41 -15 33 C-18 34 -21 20 -16 24Z"/>')+'<g fill="none" stroke="#90b4ae" stroke-width=".85"><path d="'+face+'"/>'+
(head?'':mirror(back?'M0 66 V158 M12 81 Q32 69 24 104 Q20 112 12 104 M0 194 Q17 202 31 190 M11 252 Q18 249 25 253 M47 126 L53 127':'M3 74 Q14 69 29 70 M32 100 Q29 94 30 87 M6 104 Q19 114 28 103 M0 144 v3 M0 191 Q10 179 25 173 M11 247 Q17 260 24 247 M43 128 L51 125'))+'</g></g>'
}
function anatomy(head){return [false,true].map((b,i)=>'<g transform="translate('+(i?272:92)+' '+(head?52:2)+') scale('+(head?4:1)+')">'+person(b,head)+'</g>').join('')}
function ink(s){
let d='', [x,y]=s.p[0],a=42
if(s.b===2){
 let rand=()=>((a=a*16807%2147483647)/2147483647)
 for(let [u,v] of s.p){
 if(d&&Math.hypot(u-x,v-y)<4)continue
 x=u;y=v
 for(let i=0;i<19;i++){let r=13*Math.sqrt(rand()),t=rand()*6.283;d+='M'+(x+r*Math.cos(t)).toFixed(1)+' '+(y+r*Math.sin(t)).toFixed(1)+'h.01'}
 }
}else d='M'+s.p.join(' ')+'h.01'
return '<path fill="none" stroke-linejoin="round" stroke-linecap="round" stroke="'+s.c+'" stroke-width="'+[5,22,2.3][s.b]+'" opacity="'+(s.b===1?.43:1)+'" d="'+d+'"/>'
}
function drawing(e,h){return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 364 370" width="728" height="740">'+anatomy(h)+e.m.filter(s=>s.h===h).map(ink).join('')+'</svg>'}
