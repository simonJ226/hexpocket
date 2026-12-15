/* HexPocket — illustrations vectorielles originales : emblèmes de région, partenaires, dos de carte */
window.ART=(()=>{
'use strict';
let uid=0;const U=()=>'a'+(++uid);
const P={
 'Demacia':{a:'#f4e7c2',b:'#9a7b3c',bg:['#1d3f7a','#0c1e40'],
  d:`<path d="M50 18 L70 26 L70 52 Q70 70 50 82 Q30 70 30 52 L30 26 Z" fill="F" stroke="S" stroke-width="3"/>
     <path d="M30 34 Q12 30 4 16 Q14 34 8 44 Q18 40 30 46Z M70 34 Q88 30 96 16 Q86 34 92 44 Q82 40 70 46Z" fill="F"/>
     <path d="M50 32 L60 48 L50 66 L40 48Z" fill="S"/><path d="M50 40 L55 48 L50 57 L45 48Z" fill="F"/>`},
 'Noxus':{a:'#ff6b6b',b:'#5a0f14',bg:['#3a0c10','#120406'],
  d:`<path d="M50 88 L14 22 L50 36 L86 22 Z" fill="F" stroke="S" stroke-width="3"/>
     <path d="M50 36 L50 10 M30 30 L18 8 M70 30 L82 8" stroke="F" stroke-width="7" stroke-linecap="square"/>
     <path d="M50 46 L60 60 L50 74 L40 60Z" fill="S"/>`},
 'Ionia':{a:'#ffc2d6',b:'#b8406b',bg:['#5a1f45','#1d0c23'],
  d:`<g fill="F" stroke="S" stroke-width="2">${[0,72,144,216,288].map(r=>`<path transform="rotate(${r} 50 50)" d="M50 50 Q36 30 50 10 Q64 30 50 50Z"/>`).join('')}</g>
     <circle cx="50" cy="50" r="9" fill="S"/><circle cx="50" cy="50" r="4" fill="F"/>`},
 'Piltover & Zaun':{a:'#9ffff6',b:'#0a7f77',bg:['#0b3b4a','#071622'],
  d:`<g fill="F" stroke="S" stroke-width="1.5">${Array.from({length:10},(_,i)=>`<rect transform="rotate(${i*36} 50 50)" x="43" y="6" width="14" height="16" rx="2"/>`).join('')}<circle cx="50" cy="50" r="34"/></g>
     <path d="M50 30 L67 40 L67 60 L50 70 L33 60 L33 40Z" fill="S"/><circle cx="50" cy="50" r="8" fill="F"/>`},
 'Freljord':{a:'#e6f6ff',b:'#3d86c6',bg:['#1b4f7c','#0a1a30'],
  d:`<g stroke="F" stroke-width="5" stroke-linecap="round">${[0,60,120].map(r=>`<path transform="rotate(${r} 50 50)" d="M50 8 L50 92 M50 22 L40 12 M50 22 L60 12 M50 78 L40 88 M50 78 L60 88"/>`).join('')}</g>
     <path d="M50 38 L60 50 L50 62 L40 50Z" fill="S" stroke="F" stroke-width="2"/>`},
 'Shurima':{a:'#ffe08a',b:'#b8781c',bg:['#6b3f0c','#24130a'],
  d:`<g fill="F">${Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5} 50 50)" d="M50 6 L54 26 L46 26Z"/>`).join('')}</g>
     <circle cx="50" cy="50" r="22" fill="F" stroke="S" stroke-width="3"/><circle cx="50" cy="50" r="13" fill="S"/><path d="M42 52 Q50 40 58 52 Q50 48 42 52Z" fill="F"/>`},
 'Targon':{a:'#e8dcff',b:'#5e4bb3',bg:['#2b2160','#0b0a22'],
  d:`<path d="M6 88 L38 34 L50 52 L62 30 L94 88Z" fill="F" stroke="S" stroke-width="3"/>
     <path d="M62 30 L70 44 L62 40 L54 46Z" fill="#fff" opacity=".7"/>
     <path d="M50 4 L54 16 L66 16 L56 23 L60 35 L50 27 L40 35 L44 23 L34 16 L46 16Z" fill="F"/>`},
 'Bilgewater':{a:'#9ff0e2',b:'#1e6b64',bg:['#0d4642','#061a1c'],
  d:`<circle cx="50" cy="16" r="8" fill="none" stroke="F" stroke-width="5"/>
     <path d="M50 24 L50 84 M34 38 L66 38" stroke="F" stroke-width="7" stroke-linecap="round"/>
     <path d="M16 56 Q20 84 50 86 Q80 84 84 56" fill="none" stroke="F" stroke-width="7" stroke-linecap="round"/>
     <path d="M10 60 L16 50 L24 60Z M90 60 L84 50 L76 60Z" fill="F"/>`},
 'Îles obscures':{a:'#9fffd2',b:'#1a6b4a',bg:['#0f3b2e','#04110d'],
  d:`<path d="M50 8 Q80 18 80 48 Q80 66 68 72 L68 86 L58 80 L50 90 L42 80 L32 86 L32 72 Q20 66 20 48 Q20 18 50 8Z" fill="F" stroke="S" stroke-width="3"/>
     <path d="M34 46 Q40 38 46 48 Q40 56 34 46Z M66 46 Q60 38 54 48 Q60 56 66 46Z" fill="S"/><path d="M50 56 L46 64 L54 64Z" fill="S"/>`},
 'Ixtal':{a:'#c4ffad',b:'#2f7a2a',bg:['#1c4a1c','#08180a'],
  d:`<path d="M50 6 Q86 30 76 64 Q66 90 50 94 Q34 90 24 64 Q14 30 50 6Z" fill="F" stroke="S" stroke-width="3"/>
     <path d="M50 14 L50 90 M50 36 L34 26 M50 36 L66 26 M50 54 L30 44 M50 54 L70 44 M50 72 L36 64 M50 72 L64 64" stroke="S" stroke-width="3" stroke-linecap="round" fill="none"/>`},
 'Bandle':{a:'#ffd29a',b:'#c0602a',bg:['#5a2a5e','#1d0d22'],
  d:`<path d="M10 52 Q12 12 50 10 Q88 12 90 52 Q70 58 50 58 Q30 58 10 52Z" fill="F" stroke="S" stroke-width="3"/>
     <circle cx="32" cy="32" r="7" fill="S"/><circle cx="58" cy="24" r="6" fill="S"/><circle cx="72" cy="40" r="5" fill="S"/>
     <path d="M38 58 L36 88 Q50 94 64 88 L62 58Z" fill="F" stroke="S" stroke-width="3"/>`},
 'Néant':{a:'#e1a8ff',b:'#6a1fa8',bg:['#3a0f5a','#10041c'],
  d:`<g fill="F">${Array.from({length:10},(_,i)=>`<path transform="rotate(${i*36} 50 50)" d="M50 2 Q58 16 54 26 L46 26 Q42 16 50 2Z"/>`).join('')}</g>
     <ellipse cx="50" cy="50" rx="30" ry="22" fill="F" stroke="S" stroke-width="3"/><ellipse cx="50" cy="50" rx="8" ry="18" fill="S"/><ellipse cx="50" cy="44" rx="3" ry="5" fill="#fff" opacity=".8"/>`},
 'Runeterra':{a:'#f0d58c',b:'#7a5a1c',bg:['#3a2c10','#120d05'],
  d:`<circle cx="50" cy="50" r="40" fill="none" stroke="F" stroke-width="5"/><circle cx="50" cy="50" r="30" fill="none" stroke="F" stroke-width="2" stroke-dasharray="4 5"/>
     <path d="M50 18 L78 68 L22 68Z" fill="none" stroke="F" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="52" r="7" fill="F"/>
     ${[0,120,240].map(r=>`<circle transform="rotate(${r} 50 50)" cx="50" cy="6" r="4" fill="F"/>`).join('')}`}
};
function crest(r,o={}){
  const p=P[r]||P.Runeterra,id=U();
  const fill=o.flat?o.flat:`url(#${id})`;
  const body=p.d.replace(/"F"/g,`"${fill}"`).replace(/"S"/g,`"${o.dark||p.b}"`);
  return `<svg viewBox="0 0 100 100" class="crest" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${p.a}"/><stop offset="1" stop-color="${p.b}"/></linearGradient></defs>${body}</svg>`;
}
const colors=r=>P[r]||P.Runeterra;

/* ---------- Partenaires (créatures originales) ---------- */
const SKINS=[
 {n:'Classique',lv:1},{n:'Aurore',lv:4,h:40},{n:'Abysse',lv:8,h:-120},{n:'Couronne d\'or',lv:12,h:0,acc:'crown'},{n:'Cosmique',lv:16,h:150,acc:'stars'},{n:'Prisme',lv:20,h:0,acc:'halo',rainbow:1}
];
const SP={
 hexi:{name:'Hexi',c1:'#5ff3e6',c2:'#0a7f77',c3:'#e6fffb'},
 braise:{name:'Braisille',c1:'#ffb35e',c2:'#c0391f',c3:'#fff2c2'},
 givre:{name:'Givrelune',c1:'#cfe8ff',c2:'#4a6fd6',c3:'#ffffff'}
};
function partner(sp,skin=0,o={}){
  const s=SP[sp],k=SKINS[skin]||SKINS[0],id=U();
  const hue=k.h?`filter:hue-rotate(${k.h}deg) saturate(1.2)`:'';
  const g=`<defs><radialGradient id="${id}" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="${s.c3}"/><stop offset=".45" stop-color="${s.c1}"/><stop offset="1" stop-color="${s.c2}"/></radialGradient>
    <radialGradient id="${id}g" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="${s.c1}" stop-opacity=".55"/><stop offset="1" stop-color="${s.c1}" stop-opacity="0"/></radialGradient>
    ${k.rainbow?`<linearGradient id="${id}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5ec4"/><stop offset=".33" stop-color="#ffd35e"/><stop offset=".66" stop-color="#5ee9ff"/><stop offset="1" stop-color="#c3ff5e"/></linearGradient>`:''}</defs>`;
  const F=k.rainbow?`url(#${id}r)`:`url(#${id})`;
  const eyes=(x1,x2,y,r)=>`<g class="eyes"><ellipse cx="${x1}" cy="${y}" rx="${r}" ry="${r*1.25}" fill="#0b1426"/><ellipse cx="${x2}" cy="${y}" rx="${r}" ry="${r*1.25}" fill="#0b1426"/><circle cx="${x1+r*.35}" cy="${y-r*.45}" r="${r*.38}" fill="#fff"/><circle cx="${x2+r*.35}" cy="${y-r*.45}" r="${r*.38}" fill="#fff"/></g>`;
  let body='';
  if(sp==='hexi')body=`<path d="M38 30 L30 8 L48 24Z M82 30 L90 8 L72 24Z" fill="${F}" stroke="#0b1426" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M60 18 L94 36 L94 74 L60 94 L26 74 L26 36Z" fill="${F}" stroke="#0b1426" stroke-width="3" stroke-linejoin="round"/>
    <path d="M60 18 L60 40 M26 36 L44 46 M94 36 L76 46" stroke="#ffffff66" stroke-width="2"/>
    ${eyes(48,72,58,6)}<path d="M55 72 Q60 76 65 72" stroke="#0b1426" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="40" cy="70" r="4" fill="#ff8fb0" opacity=".6"/><circle cx="80" cy="70" r="4" fill="#ff8fb0" opacity=".6"/>`;
  if(sp==='braise')body=`<path d="M60 4 Q72 18 66 28 Q80 16 78 34 Q60 26 60 4Z M60 4 Q46 16 54 28 Q40 18 42 34 Q60 24 60 4Z" fill="#ffd35e" stroke="#0b1426" stroke-width="2"/>
    <ellipse cx="60" cy="62" rx="36" ry="32" fill="${F}" stroke="#0b1426" stroke-width="3"/>
    <path d="M28 76 Q14 84 10 70 Q20 74 26 66Z M92 76 Q106 84 110 70 Q100 74 94 66Z" fill="${F}" stroke="#0b1426" stroke-width="2.5"/>
    ${eyes(47,73,58,7)}<path d="M54 74 Q60 79 66 74" stroke="#0b1426" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="38" cy="70" r="4.5" fill="#ff5e5e" opacity=".55"/><circle cx="82" cy="70" r="4.5" fill="#ff5e5e" opacity=".55"/>`;
  if(sp==='givre')body=`<path d="M34 30 L28 6 L48 22Z M86 30 L92 6 L72 22Z" fill="${F}" stroke="#0b1426" stroke-width="2.5"/>
    <ellipse cx="60" cy="58" rx="36" ry="36" fill="${F}" stroke="#0b1426" stroke-width="3"/>
    <ellipse cx="60" cy="70" rx="20" ry="16" fill="#ffffffaa"/>
    <circle cx="46" cy="50" r="13" fill="#ffffffdd" stroke="#0b1426" stroke-width="2"/><circle cx="74" cy="50" r="13" fill="#ffffffdd" stroke="#0b1426" stroke-width="2"/>
    ${eyes(46,74,51,6.5)}<path d="M56 62 L60 68 L64 62Z" fill="#ffb35e" stroke="#0b1426" stroke-width="1.5"/>
    <path d="M26 64 Q16 74 22 86 M94 64 Q104 74 98 86" stroke="#0b1426" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  let acc='';
  if(k.acc==='crown')acc=`<path d="M42 ${sp==='hexi'?22:sp==='braise'?30:24} L46 8 L54 18 L60 2 L66 18 L74 8 L78 ${sp==='hexi'?22:sp==='braise'?30:24}Z" fill="#ffd35e" stroke="#7a5a1c" stroke-width="2"/>`;
  if(k.acc==='stars')acc=[[14,20],[104,28],[20,96],[100,98],[60,0]].map(([x,y],i)=>`<path transform="translate(${x} ${y}) scale(${.5+i%2*.3})" d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#fff6c2"/>`).join('');
  if(k.acc==='halo')acc=`<ellipse cx="60" cy="6" rx="22" ry="5" fill="none" stroke="#ffe08a" stroke-width="3"/>`;
  return `<svg viewBox="0 -6 120 112" class="partner ${o.cls||''}" aria-hidden="true" style="${hue}">${g}<ellipse cx="60" cy="60" rx="58" ry="52" fill="url(#${id}g)"/>${acc}${body}</svg>`;
}

/* ---------- Dos de carte ---------- */
const BACK=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="40" height="46" viewBox="0 0 40 46"><path d="M20 1 L39 12 L39 34 L20 45 L1 34 L1 12Z" fill="none" stroke="#c89b3c" stroke-opacity=".28" stroke-width="1.5"/></svg>')}")`;
return {crest,colors,partner,SKINS,SP,BACK};
})();
