{
'use strict';
/* ================= CONSTANTES ================= */
const DD='https://ddragon.leagueoflegends.com/cdn/';
const CD='https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/';
const RAR=[
  {k:'Commune',c:'#a4adbd',ess:5,craft:40,p:40},
  {k:'Peu commune',c:'#d6a46b',ess:10,craft:100,p:52},
  {k:'Épique',c:'#8fd3ff',ess:25,craft:250,p:64},
  {k:'Légendaire',c:'#d9a8ff',ess:80,craft:800,p:76},
  {k:'Mythique',c:'#5ff3e6',ess:200,craft:2000,p:86},
  {k:'Ultime',c:'#ffd35e',ess:500,craft:5000,p:95}
];
const SIGN={'Demacia':'Lux','Noxus':'Darius','Ionia':'Ahri','Piltover & Zaun':'Jinx','Freljord':'Ashe','Shurima':'Azir','Targon':'Leona','Bilgewater':'MissFortune','Îles obscures':'Thresh','Ixtal':'Qiyana','Bandle':'Teemo','Néant':'Kaisa','Runeterra':'Aatrox'};
const RCOL={'Demacia':'#d9c38a','Noxus':'#e84057','Ionia':'#f08bb0','Piltover & Zaun':'#0ac8b9','Freljord':'#9fd8ff','Shurima':'#f0b84a','Targon':'#b9a6ff','Bilgewater':'#3fb3a6','Îles obscures':'#4fe3a0','Ixtal':'#7bd96a','Bandle':'#ffb35e','Néant':'#c06bff','Runeterra':'#c89b3c'};
const TIERS=[
  {n:'Fer',a:'#4b4040',b:'#a89488'},{n:'Bronze',a:'#6b3f22',b:'#e0a070'},{n:'Argent',a:'#56677d',b:'#e3ebf5'},
  {n:'Or',a:'#8a6216',b:'#ffe08a'},{n:'Platine',a:'#1d6e68',b:'#9ff5e8'},{n:'Émeraude',a:'#0c6a3e',b:'#6ff0a8'},
  {n:'Diamant',a:'#3044b0',b:'#c4d2ff'},{n:'Maître',a:'#6a2a9a',b:'#eab8ff'},{n:'Grand Maître',a:'#8f1c30',b:'#ff9a9a'},
  {n:'Challenger',a:'#1f5fa8',b:'#ffe6a0'}
];
const DIV=['IV','III','II','I'];
const LANES=['TOP','JUNGLE','MID','ADC','SUPPORT'];
const TAGL={Fighter:[0,1],Tank:[0,1,4],Mage:[2,4],Assassin:[2,1],Marksman:[3],Support:[4]};
const TAGFR={Fighter:'Combattant',Tank:'Tank',Mage:'Mage',Assassin:'Assassin',Marksman:'Tireur',Support:'Support'};
const MAXE=10,EREG=6*60e3,MAXT=5,TREG=10*60e3;
const FOES=['TeemoMain2009','Gank Pas Stp','FF à 15','Mid ou Feed','Wardless Wonder','Flash sur D','Jungle Diff','Baron Throw','Smite Volé','Yasuo 0/10','Le Roi du Lag','Inting Ezreal','Ping Manquant','Support Payé','Tilted Tower','Pas de Ward','Dragon Âme Feu','Nexus Fragile','Pentakill Rêvé','Ganker Fou'];

/* ================= MISSIONS ================= */
// t: card | region(r,n) | wins(n) | open(n) | tier(k,n) | line(l,n) | guess(n) | total(n)
const MIS=[
 [{t:'card',name:'Garen sanguin'},{t:'region',r:'Demacia',n:8},{t:'open',n:5}],
 [{t:'card',name:'PROJET : Zed'},{t:'region',r:'Ionia',n:15},{t:'wins',n:5}],
 [{t:'card',name:'Jinx gardienne des étoiles'},{t:'line',l:'Fleur spirituelle',n:5},{t:'tier',k:2,n:12}],
 [{t:'card',name:'Dieu-roi Garen'},{t:'region',r:'Noxus',n:25},{t:'wins',n:20}],
 [{t:'card',name:'Thresh du pulsar sombre'},{t:'guess',n:10},{t:'tier',k:3,n:5}],
 [{t:'card',name:'Yasuo héraut de la nuit genèse'},{t:'region',r:'Piltover & Zaun',n:60},{t:'wins',n:40}],
 [{t:'card',name:'K/DA Ahri prestige'},{t:'line',l:'PROJET',n:15},{t:'tier',k:4,n:5}],
 [{t:'card',name:"Vayne voleuse d'âmes"},{t:'total',n:400},{t:'wins',n:80}],
 [{t:'card',name:'Lux élémentaliste'},{t:'tier',k:4,n:15},{t:'open',n:300}],
 [{t:'card',name:"Jinx fracturée d'Arcane"},{t:'total',n:1000},{t:'wins',n:200}]
];
const DAILY=[
 {id:'o3',txt:'Ouvre 3 boosters',k:'open',n:3},
 {id:'o6',txt:'Ouvre 6 boosters',k:'open',n:6},
 {id:'w1',txt:'Gagne 1 match classé',k:'win',n:1},
 {id:'w3',txt:'Gagne 3 matchs classés',k:'win',n:3},
 {id:'p3',txt:'Joue 3 matchs classés',k:'play',n:3},
 {id:'n2',txt:'Obtiens 2 nouvelles cartes',k:'new',n:2},
 {id:'n5',txt:'Obtiens 5 nouvelles cartes',k:'new',n:5},
 {id:'g2',txt:'Devine 2 champions',k:'guess',n:2},
 {id:'e1',txt:'Obtiens une carte Épique ou mieux',k:'epic',n:1},
 {id:'c1',txt:'Fabrique une carte à l\'Atelier',k:'craft',n:1}
];

/* ================= ÉTAT ================= */
let D,CARDS=[],BYID={},CH=[],REG=[],LINES={},BYREG=[],BYLINE={},V='';
const KEY='hexpocket_save_v1';
const fresh=()=>({ess:300,en:MAXE,enT:Date.now(),bonus:3,tk:MAXT,tkT:Date.now(),own:{},set:0,stats:{open:0,wins:0,games:0,guess:0,craft:0},rank:{s:0,lp:0,peak:0,streak:0},team:[0,0,0,0,0],claimed:{},daily:{},guess:{},seen:false});
let st=fresh();
try{const x=JSON.parse(localStorage.getItem(KEY));if(x)st={...fresh(),...x,stats:{...fresh().stats,...(x.stats||{})},rank:{...fresh().rank,...(x.rank||{})}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};

/* ================= OUTILS ================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('fr-FR');
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const hash=n=>{let x=(n*2654435761)>>>0;x^=x>>>15;return x};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const champ=c=>CH[c.ch];
const region=c=>REG[champ(c).r];
const img=c=>c.fb?CD+c.fb:`${DD}img/champion/loading/${champ(c).dd}_${c.num}.jpg`;
const splash=c=>`${DD}img/champion/splash/${champ(c).dd}_${c.num}.jpg`;
const square=dd=>`${DD}${V}/img/champion/${dd}.png`;
const power=c=>RAR[c.t].p+hash(c.id)%9;
const owned=c=>st.own[c.id]||0;
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),2600)}

function regen(){
  const now=Date.now();
  if(st.en>=MAXE)st.enT=now;else{const g=Math.floor((now-st.enT)/EREG);if(g>0){st.en=Math.min(MAXE,st.en+g);st.enT+=g*EREG;if(st.en>=MAXE)st.enT=now}}
  if(st.tk>=MAXT)st.tkT=now;else{const g=Math.floor((now-st.tkT)/TREG);if(g>0){st.tk=Math.min(MAXT,st.tk+g);st.tkT+=g*TREG;if(st.tk>=MAXT)st.tkT=now}}
}
const energy=()=>st.en+st.bonus;
function useEnergy(){if(st.bonus>0)st.bonus--;else{if(st.en===MAXE)st.enT=Date.now();st.en--}}
const mmss=ms=>`${Math.floor(ms/60000)}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}`;

/* ================= RANG ================= */
function tierOf(s){return s<28?Math.floor(s/4):s-21}
function rankLabel(s){return s<28?`${TIERS[tierOf(s)].n} ${DIV[s%4]}`:TIERS[tierOf(s)].n}
function needLP(s){return s<28?100:s<30?200:Infinity}
function emblem(ti,big){
  const T=TIERS[ti],id='em'+ti+(big?'b':'')+Math.random().toString(36).slice(2,6);
  const wings=Math.min(ti,6);
  let w='';for(let i=0;i<wings;i++){const y=34+i*7,x=8-i*1.2;w+=`<path d="M${50-24} ${y} L${x} ${y-10+i} L${50-22} ${y+8}Z" fill="url(#${id})" opacity=".85"/><path d="M${50+24} ${y} L${100-x} ${y-10+i} L${50+22} ${y+8}Z" fill="url(#${id})" opacity=".85"/>`}
  const crown=ti>=7?`<path d="M34 16 L40 6 L46 14 L50 3 L54 14 L60 6 L66 16Z" fill="url(#${id})"/>`:'';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.b}"/><stop offset="1" stop-color="${T.a}"/></linearGradient></defs>${w}${crown}<path d="M50 12 L76 26 L76 58 L50 88 L24 58 L24 26Z" fill="url(#${id})" stroke="#0008" stroke-width="2"/><path d="M50 22 L68 32 L68 56 L50 77 L32 56 L32 32Z" fill="#0a1426" opacity=".85"/><path d="M50 32 L60 44 L50 64 L40 44Z" fill="${T.b}"/></svg>`;
}

/* ================= MISSIONS : PROGRESSION ================= */
function cntRegion(r){const ri=REG.indexOf(r);return BYREG[ri].filter(owned).length}
function cntTier(k){let n=0;for(const c of CARDS)if(c.t>=k&&owned(c))n++;return n}
function cntLine(name){const id=Object.keys(LINES).find(k=>LINES[k]===name);return (BYLINE[id]||[]).filter(owned).length}
function cntTotal(){let n=0;for(const k in st.own)if(st.own[k])n++;return n}
function misProg(m){
  switch(m.t){
    case 'card':{const c=CARDS.find(x=>x.name===m.name);return [c&&owned(c)?1:0,1]}
    case 'region':return [cntRegion(m.r),m.n];
    case 'wins':return [st.stats.wins,m.n];
    case 'open':return [st.stats.open,m.n];
    case 'tier':return [cntTier(m.k),m.n];
    case 'line':return [cntLine(m.l),m.n];
    case 'guess':return [st.stats.guess,m.n];
    case 'total':return [cntTotal(),m.n];
  }
}
function misText(m){
  switch(m.t){
    case 'card':{const c=CARDS.find(x=>x.name===m.name);return `Trouve la carte <b>${esc(m.name)}</b> dans l'extension <b>${esc(c?region(c):'?')}</b>`}
    case 'region':return `Possède <b>${m.n}</b> cartes différentes de <b>${esc(m.r)}</b>`;
    case 'wins':return `Remporte <b>${m.n}</b> matchs classés (au total)`;
    case 'open':return `Ouvre <b>${m.n}</b> boosters (au total)`;
    case 'tier':return `Possède <b>${m.n}</b> cartes ${esc(RAR[m.k].k)} ou mieux`;
    case 'line':return `Possède <b>${m.n}</b> cartes de la ligne <b>${esc(m.l)}</b>`;
    case 'guess':return `Devine <b>${m.n}</b> champions au zoom (au total)`;
    case 'total':return `Possède <b>${m.n}</b> cartes différentes`;
  }
}
const misDone=m=>{const [a,b]=misProg(m);return a>=b};
const tierDone=ti=>MIS[ti].every(misDone);
const misReward=ti=>150*(ti+1);
function unclaimed(){const ti=tierOf(st.rank.s);let n=0;for(let t=0;t<=ti;t++)MIS[t].forEach((m,i)=>{if(misDone(m)&&!st.claimed[t+'-'+i])n++});
  const d=dailyState();d.ids.forEach(id=>{const q=DAILY.find(x=>x.id===id);if((d.prog[q.k]||0)>=q.n&&!d.claimed[id])n++});return n}
function dailyState(){
  const day=today();
  if(st.daily.day!==day){let h=hash(+day.replace(/-/g,''));const pool=[...DAILY],ids=[];while(ids.length<3){const q=pool.splice(h%pool.length,1)[0];if(!ids.some(i=>DAILY.find(x=>x.id===i).k===q.k))ids.push(q.id);h=hash(h+7)}st.daily={day,ids,prog:{},claimed:{}}}
  return st.daily;
}
function bump(k,n=1){const d=dailyState();d.prog[k]=(d.prog[k]||0)+n}

/* ================= CARTES (HTML) ================= */
function cardHTML(c,o={}){
  const n=owned(c),ghost=o.ghost&&!n;
  return `<div class="card t${c.t}${ghost?' ghost':''}${o.cls?' '+o.cls:''}" data-id="${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)}, ${RAR[c.t].k}">
  <div class="in"><img src="${img(c)}" alt="" loading="${o.eager?'eager':'lazy'}" decoding="async" onerror="this.style.opacity=0">
  ${o.pw?`<span class="pw">⚔ ${power(c)}</span>`:''}${o.qty&&n>1?`<span class="qty">×${n}</span>`:''}
  <div class="cbar"><b>${ghost?'???':esc(c.name)}</b><span>${esc(champ(c).name)} · ${esc(region(c))}</span></div></div><i class="gem"></i></div>`;
}
function tilt(el){
  if(!el)return;
  el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');el.style.setProperty('--ry',(x-.5)*20+'deg');el.style.setProperty('--rx',(.5-y)*20+'deg')});
  el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg')});
}
function openModal(html){$('mbox').innerHTML=`<button class="mclose ghost" id="mclose" aria-label="Fermer">✕</button>`+html;$('modal').classList.add('on');$('mclose').onclick=closeModal}
function closeModal(){$('modal').classList.remove('on');$('mbox').innerHTML=''}
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});

function showCard(id){
  const c=BYID[id],n=owned(c),R=RAR[c.t],ch=champ(c);
  const lines=c.lines.map(l=>LINES[l]).filter(Boolean);
  openModal(`<div class="detail"><div>${cardHTML(c,{eager:1,cls:'big'})}</div><div>
    <span class="badge" style="background:${R.c}">${R.k}</span>
    <h2 style="margin-top:10px">${esc(c.name)}</h2>
    <p class="mute">${esc(ch.name)}, ${esc(ch.title)}</p>
    <dl><dt>Extension</dt><dd>${esc(region(c))}</dd><dt>Rôle</dt><dd>${ch.tags.map(t=>TAGFR[t]||t).join(' · ')}</dd><dt>Postes</dt><dd>${lanesOf(c).map(i=>LANES[i]).join(' · ')}</dd><dt>Puissance</dt><dd>⚔ ${power(c)}</dd>${lines.length?`<dt>Ligne</dt><dd>${lines.map(esc).join(', ')}</dd>`:''}<dt>Possédée</dt><dd>${n?'×'+n:'Non'}</dd><dt>Valeur</dt><dd><span class="ess"></span> ${R.ess}</dd></dl>
    <div class="row">${n?`<button class="ghost" id="dis" ${n<2?'disabled':''}>Désenchanter un doublon (+${R.ess*2})</button>`:`<button class="gold" id="craft" ${st.ess<R.craft?'disabled':''}>Fabriquer · <span class="ess"></span> ${fmt(R.craft)}</button>`}
    <a class="ghost" style="display:inline-flex;align-items:center;min-height:44px;padding:0 14px;border-radius:10px;color:var(--ink);text-decoration:none;font-weight:700" href="${splash(c)}" target="_blank" rel="noopener">Splash art ↗</a></div>
    ${!n?`<p class="small mute" style="margin-top:10px">Tu as <span class="ess"></span> ${fmt(st.ess)} Essence bleue.</p>`:''}
  </div></div>`);
  tilt($('mbox').querySelector('.card'));
  if($('craft'))$('craft').onclick=()=>{if(st.ess<R.craft)return;st.ess-=R.craft;st.own[c.id]=1;st.stats.craft++;bump('craft');save();hud();toast(`${c.name} fabriquée !`);showCard(id);rerender()};
  if($('dis'))$('dis').onclick=()=>{if(owned(c)<2)return;st.own[c.id]--;st.ess+=R.ess*2;save();hud();showCard(id);rerender()};
}
document.addEventListener('click',e=>{const el=e.target.closest('.card[data-id]');if(el&&!el.closest('.reveal')&&!el.closest('.nozoom')&&!el.closest('#mbox')){showCard(+el.dataset.id)}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'){const el=e.target.closest&&e.target.closest('.card[data-id]');if(el&&!el.closest('.reveal')&&!el.closest('.nozoom'))showCard(+el.dataset.id)}});

/* ================= HUD & ROUTER ================= */
function hud(){
  regen();
  $('hEn').textContent=energy()+(st.bonus?'':'');
  $('hEss').textContent=fmt(st.ess);
  $('hRank').innerHTML=emblem(tierOf(st.rank.s))+`<span>${rankLabel(st.rank.s)}</span>`;
  $('mDot').classList.toggle('on',unclaimed()>0);
}
let view='boosters';
const VIEWS={};
function go(v){view=VIEWS[v]?v:'boosters';if(location.hash.slice(1)!==view)history.replaceState(null,'','#'+view);document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===view));rerender();window.scrollTo(0,0)}
function rerender(){VIEWS[view]();hud()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){go(b.dataset.v)}});
addEventListener('hashchange',()=>go(location.hash.slice(1)));

/* ================= BOOSTERS ================= */
function packArt(ri){const dd=SIGN[REG[ri]];return `${DD}img/champion/loading/${dd}_0.jpg`}
VIEWS.boosters=()=>{
  const ri=st.set,r=REG[ri],cards=BYREG[ri],have=cards.filter(owned).length,e=energy();
  const ti=tierOf(st.rank.s),pin=MIS[ti].find(m=>!misDone(m));
  const odds=[['Commune',RAR[0].c,'≈ 50 %'],['Peu commune',RAR[1].c,'≈ 40 %'],['Épique',RAR[2].c,'1 garantie'],['Légendaire',RAR[3].c,'1 sur 6'],['Mythique',RAR[4].c,'1 sur 12'],['Ultime',RAR[5].c,'1 sur 50']];
  $('app').innerHTML=`<section class="bwrap">
  <div>
    <h1>Ouvre un <em>booster</em>.</h1>
    <div class="setgrid" id="sets">${REG.map((x,i)=>{const h=BYREG[i].filter(owned).length;return `<button class="setbtn" aria-pressed="${i===ri}" data-s="${i}"><img src="${square(SIGN[x])}" alt="" loading="lazy"><div><span>${esc(x)}</span><small>${h}/${BYREG[i].length}</small></div></button>`}).join('')}</div>
    <div class="panel" style="display:grid;gap:14px">
      <div class="row" style="justify-content:space-between"><div><h2>${esc(r)}</h2><p class="mute small">${have}/${cards.length} cartes · 6 cartes par booster · 1 Épique ou mieux garantie</p></div><div class="bar" style="width:140px"><i style="width:${have/cards.length*100}%"></i></div></div>
      <div><div class="row small" style="justify-content:space-between"><b>${e} énergie${st.bonus?` <span class="mute">(dont ${st.bonus} bonus)</span>`:''}</b><span class="mute" id="enNext"></span></div>
      <div class="energy">${Array.from({length:MAXE},(_,i)=>`<i class="${i<st.en?'on':''}"></i>`).join('')}</div></div>
      <div class="row"><button class="gold" id="open1" style="flex:1" ${e<1?'disabled':''}>Ouvrir <small style="opacity:.6">(Espace)</small></button><button class="ghost" id="openAll" ${e<2?'disabled':''}>Tout ouvrir (${e})</button></div>
      ${pin?`<div class="pinned">📌 <b>Mission ${esc(TIERS[ti].n)}</b> — ${misText(pin)} <span class="mute">(${misProg(pin).join('/')})</span></div>`:''}
      <details><summary class="small mute" style="cursor:pointer">Contenu et taux de ce booster</summary><div class="rates" style="margin-top:10px">${odds.map(o=>`<div><span style="width:100px">${o[0]}</span><b><i style="width:${{'≈ 50 %':50,'≈ 40 %':40,'1 garantie':100,'1 sur 6':17,'1 sur 12':8,'1 sur 50':2}[o[2]]}%;background:${o[1]}"></i></b><span class="mute" style="width:80px;text-align:right">${o[2]}</span></div>`).join('')}
      <p class="mute small" style="margin-top:6px">${[0,1,2,3,4,5].map(t=>`${RAR[t].k} : ${cards.filter(c=>c.t===t).length}`).join(' · ')}</p></div></details>
    </div>
  </div>
  <div class="packzone"><div class="pack" id="pack" tabindex="0" role="button" aria-label="Ouvrir un booster ${esc(r)}" style="--rc:${RCOL[r]}"><img src="${packArt(ri)}" alt=""><div class="shade"></div><div class="sheen"></div><div class="band">HEXPOCKET · 6 CARTES</div><div class="lbl"><h3>${esc(r)}</h3><small>Extension ${ri+1}/${REG.length}</small></div></div><p class="mute small">Clique sur le booster pour l'ouvrir</p></div>
  </section>`;
  $('sets').onclick=ev=>{const b=ev.target.closest('[data-s]');if(b){st.set=+b.dataset.s;save();rerender()}};
  $('open1').onclick=()=>openPacks(1);$('openAll').onclick=()=>openPacks(energy());
  $('pack').onclick=()=>openPacks(1);$('pack').onkeydown=ev=>{if(ev.key==='Enter')openPacks(1)};
  tickEn();
};
function tickEn(){const el=$('enNext');if(!el)return;el.textContent=st.en<MAXE?`+1 dans ${mmss(EREG-(Date.now()-st.enT))}`:'Énergie pleine'}

function rollTier(slot){
  const x=Math.random();
  if(slot<3)return x<.6?0:1;
  if(slot<5)return x<.62?1:x<.97?2:3;
  return x<.02?5:x<.10?4:x<.27?3:2;
}
function drawPack(ri){
  const pool=BYREG[ri],by=t=>pool.filter(c=>c.t===t),out=[];
  for(let s=0;s<6;s++){let t=rollTier(s),p=by(t);while(!p.length&&t>0){t--;p=by(t)}out.push(pick(p))}
  return out.sort((a,b)=>a.t-b.t);
}
let REV={pull:[],i:0,multi:false};
function openPacks(n){
  regen();n=Math.min(n,energy());if(n<1){toast("Plus d'énergie ! Elle se recharge toute seule.");return}
  const pk=$('pack');
  const pull=[];
  for(let k=0;k<n;k++){useEnergy();for(const c of drawPack(st.set)){const isNew=!owned(c);st.own[c.id]=(st.own[c.id]||0)+1;st.ess+=RAR[c.t].ess;if(isNew){bump('new');st.stats.news=(st.stats.news||0)+1}if(c.t>=2)bump('epic');pull.push({c,isNew})}}
  st.stats.open+=n;bump('open',n);save();
  REV={pull,i:0,multi:n>1};
  if(pk&&!matchMedia('(prefers-reduced-motion:reduce)').matches){pk.classList.add('shake');setTimeout(()=>{pk.classList.remove('shake');pk.classList.add('tear')},550);setTimeout(startReveal,950)}else startReveal();
}
function startReveal(){
  let r=$('reveal');if(!r){r=document.createElement('div');r.id='reveal';r.className='reveal';r.setAttribute('role','dialog');r.setAttribute('aria-label','Ouverture du booster');document.body.appendChild(r)}
  r.classList.add('on');document.body.style.overflow='hidden';
  REV.multi?revealAll():revealOne();
}
function revealOne(){
  const {pull,i}=REV,{c,isNew}=pull[i],R=RAR[c.t],left=pull.length-i-1;
  $('reveal').innerHTML=`<div class="count">Carte ${i+1} / ${pull.length}</div>
  <div class="pile">${Array.from({length:Math.min(left,4)},(_,k)=>`<div class="back" style="transform:translate(${(k+1)*6}px,${(k+1)*5}px)"></div>`).reverse().join('')}<div style="position:relative">${c.t>=4?`<div class="burst" style="background:radial-gradient(circle,${R.c}66,transparent 60%)"></div>`:''}${cardHTML(c,{eager:1,cls:'flip g'+c.t})}</div></div>
  <div class="rmeta"><span class="badge" style="background:${R.c}">${R.k}</span><span>${esc(c.name)}</span>${isNew?'<span class="new">NOUVEAU</span>':''}<span class="mute"><span class="ess"></span> +${R.ess}</span></div>
  <div class="row" style="justify-content:center">${left?`<button class="gold" id="rNext">Carte suivante <small style="opacity:.6">(Espace)</small></button><button class="ghost" id="rAll">Tout révéler</button>`:`<button class="gold" id="rDone">Terminer</button>${energy()?`<button class="ghost" id="rAgain">Rouvrir (${energy()})</button>`:''}`}</div>`;
  if(c.t>=3){const f=document.createElement('div');f.className='flash';f.style.background=`radial-gradient(circle,${R.c},transparent 70%)`;$('reveal').appendChild(f)}
  tilt($('reveal').querySelector('.card'));
  if($('rNext'))$('rNext').onclick=()=>{REV.i++;revealOne()};
  if($('rAll'))$('rAll').onclick=revealAll;
  if($('rDone'))$('rDone').onclick=endReveal;
  if($('rAgain'))$('rAgain').onclick=()=>{endReveal();openPacks(1)};
}
function revealAll(){
  const {pull}=REV;
  const tot=pull.reduce((a,{c})=>a+RAR[c.t].ess,0),news=pull.filter(p=>p.isNew).length;
  let list=pull;
  if(REV.multi&&pull.length>18){list=[...pull].sort((a,b)=>b.c.t-a.c.t||b.isNew-a.isNew).slice(0,18)}
  $('reveal').innerHTML=`<div class="count">${REV.multi?`${pull.length/6} boosters ouverts`:'Ton booster'}</div>
  <div class="grid6${list.length>6?' many':''}">${list.map(({c,isNew})=>`<div>${cardHTML(c,{cls:'flip g'+(c.t>=2?c.t:0)})}${isNew?'<div style="text-align:center;margin-top:4px"><span class="new">NOUVEAU</span></div>':''}</div>`).join('')}</div>
  ${list.length<pull.length?`<p class="mute small">Meilleures cartes affichées · ${pull.length} cartes au total · ${[5,4,3,2].map(t=>{const k=pull.filter(p=>p.c.t===t).length;return k?`${k} ${RAR[t].k}`:''}).filter(Boolean).join(' · ')}</p>`:''}
  <div class="rmeta"><span><span class="ess"></span> +${fmt(tot)} Essence bleue</span><span class="new">${news} nouvelle${news>1?'s':''}</span></div>
  <div class="row" style="justify-content:center"><button class="gold" id="rDone">Terminer</button>${energy()?`<button class="ghost" id="rAgain">Rouvrir (${energy()})</button>`:''}</div>`;
  $('reveal').querySelectorAll('.card').forEach(tilt);
  $('rDone').onclick=endReveal;if($('rAgain'))$('rAgain').onclick=()=>{endReveal();openPacks(1)};
}
function endReveal(){$('reveal').classList.remove('on');$('reveal').innerHTML='';document.body.style.overflow='';rerender()}

/* ================= COLLECTION ================= */
let CV={mode:'reg',sel:null,rar:'all',own:'all',q:'',lim:120};
VIEWS.collection=()=>{
  const tot=cntTotal();
  if(CV.sel===null){
    const lines=Object.keys(BYLINE).filter(k=>BYLINE[k].length>=4).sort((a,b)=>BYLINE[b].length-BYLINE[a].length);
    const items=CV.mode==='reg'?REG.map((r,i)=>({k:'r'+i,n:r,img:square(SIGN[r]),list:BYREG[i]})):lines.map(k=>({k:'l'+k,n:LINES[k],img:img(BYLINE[k][0]),list:BYLINE[k]}));
    $('app').innerHTML=`<div class="view-head"><div><h1>Ta <em>collection</em></h1><p>${fmt(tot)} / ${fmt(CARDS.length)} cartes différentes · ${Math.round(tot/CARDS.length*1000)/10} % du jeu</p></div>
    <div class="ctabs"><button class="ghost" aria-pressed="${CV.mode==='reg'}" data-m="reg">Extensions</button><button class="ghost" aria-pressed="${CV.mode==='line'}" data-m="line">Lignes de skins</button></div></div>
    <div class="setlist">${items.map(it=>{const h=it.list.filter(owned).length;return `<button data-k="${it.k}"><img src="${it.img}" alt="" loading="lazy" style="object-position:top"><div><b>${esc(it.n)}</b><div class="small mute">${h} / ${it.list.length}${h===it.list.length?' · ✔ Complet':''}</div><div class="bar"><i style="width:${h/it.list.length*100}%"></i></div></div></button>`}).join('')}</div>`;
    $('app').querySelector('.ctabs').onclick=e=>{const b=e.target.closest('[data-m]');if(b){CV.mode=b.dataset.m;rerender()}};
    $('app').querySelector('.setlist').onclick=e=>{const b=e.target.closest('[data-k]');if(b){CV.sel=b.dataset.k;CV.lim=120;rerender();window.scrollTo(0,0)}};
    return;
  }
  const isReg=CV.sel[0]==='r',key=CV.sel.slice(1);
  const base=isReg?BYREG[+key]:BYLINE[key],name=isReg?REG[+key]:LINES[key];
  const q=CV.q.trim().toLowerCase();
  let list=base.filter(c=>(CV.rar==='all'||c.t==+CV.rar)&&(CV.own==='all'||(CV.own==='yes'?owned(c):!owned(c)))&&(!q||c.name.toLowerCase().includes(q)||champ(c).name.toLowerCase().includes(q)));
  const h=base.filter(owned).length;
  $('app').innerHTML=`<div class="view-head"><div><button class="ghost" id="back" style="min-height:36px;margin-bottom:12px">← Toutes les ${isReg?'extensions':'lignes'}</button><h1>${esc(name)}</h1><p>${h} / ${base.length} cartes</p></div><div style="width:min(320px,100%)"><div class="bar"><i style="width:${h/base.length*100}%"></i></div></div></div>
  <div class="filters"><input id="fq" type="search" placeholder="Chercher un champion ou un skin…" value="${esc(CV.q)}"><select id="fr" aria-label="Rareté"><option value="all">Toutes raretés</option>${RAR.map((r,i)=>`<option value="${i}" ${CV.rar==i?'selected':''}>${r.k}</option>`).join('')}</select><select id="fo" aria-label="Possession"><option value="all">Toutes</option><option value="yes" ${CV.own==='yes'?'selected':''}>Possédées</option><option value="no" ${CV.own==='no'?'selected':''}>Manquantes</option></select></div>
  <div class="cgrid">${list.slice(0,CV.lim).map(c=>cardHTML(c,{ghost:1,qty:1})).join('')||'<p class="mute">Aucune carte ne correspond.</p>'}</div>
  ${list.length>CV.lim?`<div class="more"><button class="ghost" id="more">Afficher plus (${list.length-CV.lim})</button></div>`:''}`;
  $('back').onclick=()=>{CV.sel=null;CV.q='';rerender()};
  $('fq').oninput=e=>{CV.q=e.target.value;clearTimeout(CV.t);CV.t=setTimeout(()=>{rerender();const f=$('fq');f.focus();f.setSelectionRange(f.value.length,f.value.length)},250)};
  $('fr').onchange=e=>{CV.rar=e.target.value;rerender()};
  $('fo').onchange=e=>{CV.own=e.target.value;rerender()};
  if($('more'))$('more').onclick=()=>{CV.lim+=120;rerender()};
};

/* ================= ARÈNE ================= */
const lanesOf=c=>[...new Set(champ(c).tags.flatMap(t=>TAGL[t]||[]))].sort();
function synergies(cards){
  const out=[];cards=cards.filter(Boolean);
  const rc={};cards.forEach(c=>rc[region(c)]=(rc[region(c)]||0)+1);
  const [br,bn]=Object.entries(rc).sort((a,b)=>b[1]-a[1])[0]||['',0];
  out.push({on:bn>=3,t:bn>=5?`5 × ${br} +12 %`:`3 même région +6 %`,v:bn>=5?.12:bn>=3?.06:0});
  const lc={};cards.forEach(c=>c.lines.forEach(l=>lc[l]=(lc[l]||0)+1));
  const [bl,ln]=Object.entries(lc).sort((a,b)=>b[1]-a[1])[0]||['',0];
  out.push({on:ln>=2,t:ln>=2?`${ln} × ${LINES[bl]} +${Math.min(ln*3,15)} %`:'2 même ligne de skins +6 %',v:ln>=2?Math.min(ln*.03,.15):0});
  const main=cards.filter((c,i)=>TAGL[champ(c).tags[0]]&&TAGL[champ(c).tags[0]].includes(st.team.indexOf(c.id))).length;
  out.push({on:main>=3,t:`${main}/5 au poste principal +${main*2} %`,v:main*.02});
  return out;
}
function teamCards(){return st.team.map(id=>id&&owned(BYID[id]||{id:-1})?BYID[id]:null)}
function autoTeam(){
  const used=new Set(),team=[0,0,0,0,0];
  const mine=CARDS.filter(owned).sort((a,b)=>power(b)-power(a));
  for(const l of [3,4,2,1,0]){const c=mine.find(c=>!used.has(c.ch)&&lanesOf(c).includes(l));if(c){team[l]=c.id;used.add(c.ch)}}
  st.team=team;save();
}
function foeTeam(s){
  const target=40+s*1.85,team=[],used=new Set();
  for(let l=0;l<5;l++){
    const want=target+rnd(-9,9);let t=0;for(let k=0;k<6;k++)if(RAR[k].p<=want-2)t=k;
    let pool=CARDS.filter(c=>c.t===t&&!used.has(c.ch)&&lanesOf(c).includes(l));
    if(!pool.length)pool=CARDS.filter(c=>!used.has(c.ch)&&lanesOf(c).includes(l));
    const c=pick(pool);used.add(c.ch);team.push(c);
  }
  return team;
}
let MATCH=null;
VIEWS.arena=()=>{
  regen();
  if(!st.team.some(Boolean)&&CARDS.some(owned))autoTeam();
  const s=st.rank.s,ti=tierOf(s),need=needLP(s),tc=teamCards(),full=tc.every(Boolean);
  const syn=synergies(tc),bonus=syn.reduce((a,x)=>a+x.v,0);
  const tp=tc.reduce((a,c)=>a+(c?power(c):0),0);
  const blocked=st.rank.lp>=need&&!tierDone(ti);
  $('app').innerHTML=`<div class="view-head"><div><h1>L'<em>Arène</em> classée</h1><p>Compose ton équipe de 5, affronte des invocateurs et grimpe d'Iron IV jusqu'à Challenger. Pour passer au palier suivant, termine les missions de rang.</p></div></div>
  <section class="arena">
    <div class="panel rankcard">
      ${emblem(ti,1)}
      <h2>${rankLabel(s)}</h2>
      ${need<Infinity?`<div class="bar"><i style="width:${Math.min(100,st.rank.lp/need*100)}%"></i></div><p class="small"><b>${st.rank.lp}</b> / ${need} LP${st.rank.streak>1?` · 🔥 ${st.rank.streak} victoires d'affilée`:''}</p>`:`<p class="small"><b>${st.rank.lp}</b> LP</p>`}
      ${blocked?`<p class="pinned small">Promotion bloquée : termine les <a href="#missions" style="color:var(--gold2)">missions ${esc(TIERS[ti].n)}</a>.</p>`:''}
      <div class="ladder" title="Progression">${Array.from({length:31},(_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div>
      <p class="small mute">Meilleur rang : ${rankLabel(st.rank.peak)} · ${st.stats.wins} V / ${st.stats.games-st.stats.wins} D</p>
      <div class="row" style="justify-content:center"><span class="pill"><span class="bolt" style="background:linear-gradient(#ffd35e,#c89b3c)"></span>${st.tk}/${MAXT} tickets</span><span class="small mute" id="tkNext">${st.tk<MAXT?`+1 dans ${mmss(TREG-(Date.now()-st.tkT))}`:''}</span></div>
    </div>
    <div class="panel">
      <div class="row" style="justify-content:space-between"><h2>Ton équipe</h2><div class="row"><span class="pill">⚔ ${Math.round(tp*(1+bonus))}</span><button class="ghost" id="auto">Équipe auto</button></div></div>
      <div class="team nozoom" style="margin-top:14px">${LANES.map((L,i)=>`<div class="slot"><span class="lane">${L}</span>${tc[i]?`<div data-slot="${i}">${cardHTML(tc[i],{pw:1})}</div>`:`<div class="empty" data-slot="${i}">+</div>`}</div>`).join('')}</div>
      <div class="syn">${syn.map(x=>`<span class="${x.on?'':'off'}">${esc(x.t)}</span>`).join('')}</div>
      <button class="gold" id="play" style="width:100%" ${!full||st.tk<1?'disabled':''}>${!full?'Complète ton équipe':st.tk<1?'Plus de tickets':'Lancer une partie classée'}</button>
      <div id="match"></div>
    </div>
  </section>`;
  $('auto').onclick=()=>{autoTeam();rerender()};
  $('app').querySelector('.team').onclick=e=>{const sl=e.target.closest('[data-slot]');if(sl)pickFor(+sl.dataset.slot)};
  $('play').onclick=playMatch;
};
function pickFor(l){
  const cur=st.team[l],usedCh=new Set(st.team.filter((id,i)=>id&&i!==l).map(id=>BYID[id]&&BYID[id].ch));
  const opts=CARDS.filter(c=>owned(c)&&lanesOf(c).includes(l)&&!usedCh.has(c.ch)).sort((a,b)=>power(b)-power(a));
  openModal(`<h2>Choisis ton ${LANES[l]}</h2><p class="mute small" style="margin-top:6px">${opts.length} cartes éligibles · un champion par équipe</p>
  <input id="pq" type="search" placeholder="Filtrer…" style="width:100%;margin-top:12px">
  <div class="picker nozoom" id="pick">${opts.slice(0,200).map(c=>`<div data-p="${c.id}" ${c.id===cur?'style="outline:3px solid var(--gold);border-radius:12px"':''}>${cardHTML(c,{pw:1})}</div>`).join('')||'<p class="mute">Aucune carte possédée pour ce poste. Ouvre des boosters !</p>'}</div>`);
  $('pick').onclick=e=>{const p=e.target.closest('[data-p]');if(p){st.team[l]=+p.dataset.p;save();closeModal();rerender()}};
  $('pq').oninput=e=>{const q=e.target.value.toLowerCase();$('pick').querySelectorAll('[data-p]').forEach(d=>{const c=BYID[+d.dataset.p];d.style.display=(c.name+' '+champ(c).name).toLowerCase().includes(q)?'':'none'})};
}
function playMatch(){
  regen();if(st.tk<1)return;
  if(st.tk===MAXT)st.tkT=Date.now();st.tk--;
  const me=teamCards(),foe=foeTeam(st.rank.s),s0=st.rank.s;
  const mb=1+synergies(me).reduce((a,x)=>a+x.v,0),fb=1+rnd(0,.12);
  const lanes=me.map((c,i)=>{const a=power(c)*mb*rnd(.82,1.18),b=power(foe[i])*fb*rnd(.82,1.18);return {a,b,w:a>=b}});
  const wins=lanes.filter(x=>x.w).length,win=wins>=3;
  st.stats.games++;bump('play');
  let lp,msg='',up=false;
  const ti0=tierOf(s0);
  if(win){st.stats.wins++;bump('win');st.rank.streak++;lp=18+Math.floor(rnd(0,9))+(st.rank.streak>=3?4:0);st.rank.lp+=lp;st.ess+=20+ti0*10;
    while(st.rank.lp>=needLP(st.rank.s)){
      const s=st.rank.s,leaving=s>=28||s%4===3;
      if(leaving&&!tierDone(tierOf(s))){st.rank.lp=needLP(s);msg=`Promotion bloquée : termine les missions ${TIERS[tierOf(s)].n} !`;break}
      st.rank.lp-=needLP(s);st.rank.s++;up=true;
    }
  }else{st.rank.streak=0;lp=-(13+Math.floor(rnd(0,7)));st.rank.lp=Math.max(0,st.rank.lp+lp)}
  if(st.rank.s>st.rank.peak){
    for(let s=st.rank.peak+1;s<=st.rank.s;s++){const ti=tierOf(s),newTier=tierOf(s-1)!==ti;st.ess+=newTier?400*(ti+1):100*(ti+1);if(newTier)st.bonus+=5}
    st.rank.peak=st.rank.s;
  }
  save();
  const name=pick(FOES),tierUp=tierOf(st.rank.s)>ti0;
  MATCH={me,foe,lanes,win,lp,name,msg,up,tierUp};
  rerender();
  const m=$('match');
  m.innerHTML=`<div class="match"><p class="small mute" style="text-align:center">Contre <b style="color:var(--ink)">${esc(name)}</b> · ${rankLabel(s0)}</p>${lanes.map((x,i)=>`<div class="lanerow ${x.w?'w':'l'}"><div class="side l"><img src="${img(me[i])}" alt=""><div><b>${esc(champ(me[i]).name)}</b><div class="small mute">${Math.round(x.a)}</div></div></div><div class="vs">${LANES[i]}</div><div class="side r"><img src="${img(foe[i])}" alt=""><div><b>${esc(champ(foe[i]).name)}</b><div class="small mute">${Math.round(x.b)}</div></div></div></div>`).join('')}<div id="res"></div></div>`;
  const rows=m.querySelectorAll('.lanerow'),fast=matchMedia('(prefers-reduced-motion:reduce)').matches;
  rows.forEach((r,i)=>setTimeout(()=>r.classList.add('on'),fast?0:350+i*550));
  setTimeout(()=>{
    $('res')&&($('res').innerHTML=`<div class="result ${win?'win':'lose'}">${win?'VICTOIRE':'DÉFAITE'}<div class="small" style="font-family:Inter">${wins}/5 voies gagnées · ${lp>0?'+':''}${lp} LP${win?` · +${20+ti0*10} Essence`:''}</div></div>${msg?`<p class="pinned small" style="margin-top:10px">${esc(msg)}</p>`:''}`);
    if(up)celebrate();
  },fast?0:350+5*550);
}
function celebrate(){
  const s=st.rank.s,ti=tierOf(s);
  openModal(`<div style="text-align:center;display:grid;gap:12px;justify-items:center;padding:10px"><div style="width:200px">${emblem(ti,1)}</div><p class="mute">Promotion !</p><h1>${rankLabel(s)}</h1><p>${tierOf(s-1)!==ti?`Nouveau palier : <b>+${fmt(400*(ti+1))} Essence</b> et <b>+5 énergie bonus</b>. De nouvelles missions de rang sont disponibles.`:`+${fmt(100*(ti+1))} Essence bleue`}</p><button class="gold" id="cOk">Continuer</button></div>`);
  $('cOk').onclick=closeModal;
}

/* ================= MISSIONS ================= */
VIEWS.missions=()=>{
  const ti=tierOf(st.rank.s),d=dailyState();
  $('app').innerHTML=`<div class="view-head"><div><h1>Missions</h1><p>Les missions de rang débloquent ta promotion vers le palier suivant de l'Arène. Les quêtes du jour se renouvellent à minuit.</p></div></div>
  <h2 style="margin-bottom:12px">Quêtes du jour</h2>
  <div class="daily">${d.ids.map(id=>{const q=DAILY.find(x=>x.id===id),p=Math.min(d.prog[q.k]||0,q.n),ok=p>=q.n,cl=d.claimed[id];return `<div class="mis ${cl?'done':''}"><span class="ck">${cl?'✓':''}</span><div><b>${esc(q.txt)}</b><div class="small mute">+120 Essence · +1 énergie</div></div>${ok&&!cl?`<button class="gold claim" data-d="${id}">Réclamer</button>`:`<span class="pr">${p}/${q.n}</span>`}<div class="bar mbar"><i style="width:${p/q.n*100}%"></i></div></div>`}).join('')}</div>
  <h2 style="margin:32px 0 12px">Missions de rang</h2>
  <div class="tiers">${TIERS.map((T,t)=>{const lock=t>ti;return `<div class="panel tier ${lock?'locked':''}">${emblem(t)}<div><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="font-size:20px">${T.n}</h3><span class="small mute">${lock?'🔒 Atteins ce palier pour débloquer':tierDone(t)?'✔ Promotion débloquée':`${MIS[t].filter(misDone).length}/3 · requis pour la promotion`}</span></div>
    <div class="mlist">${MIS[t].map((m,i)=>{const [a,b]=misProg(m),ok=a>=b,cl=st.claimed[t+'-'+i];return `<div class="mis ${ok?'done':''}"><span class="ck">${ok?'✓':''}</span><div>${lock&&m.t==='card'?'Trouve une carte secrète…':misText(m)}<div class="small mute">+${misReward(t)} Essence</div></div>${!lock&&ok&&!cl?`<button class="gold claim" data-m="${t}-${i}">Réclamer</button>`:`<span class="pr">${cl?'Réclamée':`${fmt(Math.min(a,b))}/${fmt(b)}`}</span>`}${!ok?`<div class="bar mbar"><i style="width:${Math.min(100,a/b*100)}%"></i></div>`:''}</div>`}).join('')}</div></div></div>`}).join('')}</div>`;
  $('app').onclick=e=>{
    const b=e.target.closest('[data-m]');if(b&&view==='missions'){st.claimed[b.dataset.m]=1;st.ess+=misReward(+b.dataset.m.split('-')[0]);save();toast('Récompense récupérée !');rerender()}
    const q=e.target.closest('[data-d]');if(q&&view==='missions'){const d=dailyState();d.claimed[q.dataset.d]=1;st.ess+=120;st.bonus+=1;save();toast('+120 Essence · +1 énergie');rerender()}
  };
};

/* ================= JEUX ================= */
let G=null;
const GMAX=5;
function newRound(){
  const pool=CARDS.filter(c=>!c.fb);const c=pick(pool),ch=champ(c);
  const others=[...new Set(CH.filter((x,i)=>i!==c.ch&&x.tags[0]===ch.tags[0]).map(x=>x.name))].sort(()=>Math.random()-.5).slice(0,3);
  G={c,opts:[ch.name,...others].sort(()=>Math.random()-.5),z:0,x:rnd(20,80),y:rnd(15,55),done:false};
}
VIEWS.jeux=()=>{
  const day=today();if(st.guess.day!==day)st.guess={day,n:0};
  if(!G)newRound();
  const left=GMAX-st.guess.n,Z=[700,380,200],rew=[60,35,15];
  const z=G.done?100:Z[G.z];
  $('app').innerHTML=`<div class="view-head"><div><h1>Mini-<em>jeux</em></h1><p>Devine le champion à partir d'un zoom sur son splash art. Moins tu dézoomes, plus tu gagnes.</p></div></div>
  <section class="games">
    <div class="panel">
      <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Devine le champion</h2><span class="pill">${left}/${GMAX} aujourd'hui</span></div>
      <div class="zoomimg" style="background-image:url('${splash(G.c)}');background-size:${z}%;background-position:${G.done?'center':G.x+'% '+G.y+'%'}"></div>
      ${left<=0&&!G.done?`<p class="pinned" style="margin-top:12px">Reviens demain pour 5 nouvelles manches !</p>`:`
      <div class="choices">${G.opts.map(o=>`<button class="ghost ${G.done?(o===champ(G.c).name?'ok':o===G.pickd?'ko':''):''}" data-g="${esc(o)}" ${G.done?'disabled':''}>${esc(o)}</button>`).join('')}</div>
      <div class="row" style="margin-top:12px;justify-content:space-between">${G.done?`<p>${G.pickd===champ(G.c).name?`✔ Bravo ! C'était <b>${esc(G.c.name)}</b> · +${rew[G.z]} Essence`:`✘ C'était <b>${esc(G.c.name)}</b>`}</p><button class="gold" id="gNext" ${left<=0?'disabled':''}>${left<=0?'Terminé pour aujourd\'hui':'Manche suivante'}</button>`:`<span class="small mute">Gain actuel : <span class="ess"></span> ${rew[G.z]}</span><button class="ghost" id="gZoom" ${G.z>=2?'disabled':''}>Dézoomer</button>`}</div>`}
    </div>
    <div class="panel" style="display:grid;gap:14px">
      <h2>Sauvegarde</h2>
      <p class="small mute">Ta partie est stockée dans ce navigateur. Copie ce code pour la garder ou la transférer sur un autre appareil.</p>
      <textarea id="sv" readonly></textarea>
      <div class="row"><button class="ghost" id="cp">Copier le code</button></div>
      <textarea id="imp" placeholder="Colle un code de sauvegarde ici…"></textarea>
      <div class="row"><button class="ghost" id="ld">Importer</button><button class="ghost" id="rs" style="color:var(--red)">Réinitialiser</button></div>
      <h2 style="margin-top:8px">Statistiques</h2>
      <p class="small">${st.stats.open} boosters ouverts · ${fmt(cntTotal())} cartes différentes · ${st.stats.wins} victoires · ${st.stats.guess} champions devinés · ${st.stats.craft} cartes fabriquées</p>
    </div>
  </section>`;
  $('sv').value=btoa(unescape(encodeURIComponent(JSON.stringify(st))));
  $('cp').onclick=()=>{navigator.clipboard.writeText($('sv').value).then(()=>toast('Code copié !'),()=>{$('sv').select();toast('Sélectionne et copie le texte')})};
  $('ld').onclick=()=>{try{const x=JSON.parse(decodeURIComponent(escape(atob($('imp').value.trim()))));if(!x.own)throw 0;st={...fresh(),...x};save();toast('Sauvegarde importée !');rerender()}catch(e){toast('Code invalide')}};
  $('rs').onclick=()=>{if($('rs').dataset.ok){localStorage.removeItem(KEY);st=fresh();save();toast('Partie réinitialisée');rerender()}else{$('rs').dataset.ok=1;$('rs').textContent='Sûr ? Re-clique pour tout effacer'}};
  const ch=$('app').querySelector('.choices');
  if(ch)ch.onclick=e=>{const b=e.target.closest('[data-g]');if(!b||G.done)return;G.done=true;G.pickd=b.dataset.g;st.guess.n++;if(G.pickd===champ(G.c).name){st.ess+=rew[G.z];st.stats.guess++;bump('guess')}save();rerender()};
  if($('gZoom'))$('gZoom').onclick=()=>{G.z++;rerender()};
  if($('gNext'))$('gNext').onclick=()=>{newRound();rerender()};
};

/* ================= CLAVIER & TIMERS ================= */
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeModal()}
  if(e.key!==' '||e.target.closest('input,textarea,select,button'))return;
  const r=$('reveal');
  if(r&&r.classList.contains('on')){e.preventDefault();($('rNext')||$('rDone')).click();return}
  if(view==='boosters'&&!$('modal').classList.contains('on')){e.preventDefault();openPacks(1)}
});
setInterval(()=>{const e0=st.en,t0=st.tk;regen();if(st.en!==e0||st.tk!==t0){save();if(view==='boosters'||view==='arena')rerender()}hud();tickEn();const t=$('tkNext');if(t)t.textContent=st.tk<MAXT?`+1 dans ${mmss(TREG-(Date.now()-st.tkT))}`:''},1000);

/* ================= DÉMARRAGE ================= */
function welcome(){
  openModal(`<div style="display:grid;gap:14px;padding:6px"><h1>Bienvenue sur <em>HexPocket</em></h1>
  <p>Collectionne les <b>${fmt(CARDS.length)} cartes</b> : chaque skin de chaque champion de League of Legends, rangé par région de Runeterra.</p>
  <ul style="margin:0;padding-left:20px;display:grid;gap:6px"><li><b>Boosters</b> — 6 cartes, la rareté suit le vrai tier du skin (Épique, Légendaire, Mythique, Ultime…).</li><li><b>Arène</b> — compose une équipe de 5 et grimpe d'Iron IV à Challenger.</li><li><b>Missions</b> — chaque palier a ses missions, à finir pour être promu.</li><li><b>Atelier</b> — clique sur une carte manquante de ta collection pour la fabriquer avec ton Essence bleue.</li></ul>
  <p class="mute small">Cadeau de bienvenue : 300 Essence et 3 énergies bonus.</p><button class="gold" id="wOk">C'est parti</button></div>`);
  $('wOk').onclick=()=>{st.seen=true;save();closeModal()};
}
fetch('data.json').then(r=>r.json()).then(d=>{
  D=d;V=d.v;REG=d.regions;LINES=d.lines;
  CH=d.champs.map(c=>({dd:c[0],name:c[1],title:c[2],tags:c[3],r:c[4]}));
  CARDS=d.cards.map(x=>({id:x[0],ch:x[1],num:x[2],name:x[3],t:x[4],lines:x[5],fb:x[6]||0}));
  CARDS.sort((a,b)=>CH[a.ch].name.localeCompare(CH[b.ch].name,'fr')||a.num-b.num);
  CARDS.forEach(c=>BYID[c.id]=c);
  BYREG=REG.map((_,i)=>CARDS.filter(c=>CH[c.ch].r===i));
  CARDS.forEach(c=>c.lines.forEach(l=>(BYLINE[l]=BYLINE[l]||[]).push(c)));
  dailyState();
  go(location.hash.slice(1)||'boosters');
  if(!st.seen)welcome();
}).catch(err=>{$('app').innerHTML='<p class="loading">Impossible de charger les données du jeu. Recharge la page.</p>';console.error(err)});
}
