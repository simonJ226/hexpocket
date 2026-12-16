{
'use strict';
/* ================= CONSTANTES ================= */
const VER=((document.currentScript&&document.currentScript.src.match(/v=(\d+)/))||[])[1]||String(Date.now());
const DD='https://ddragon.leagueoflegends.com/cdn/';
const CD='https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/';
const RAR=[
  {k:'Classique',c:'#a9b4c4',ess:5,craft:40,p:40},
  {k:'Standard',c:'#c79a62',ess:8,craft:80,p:48},
  {k:'Rare',c:'#4f86ff',ess:15,craft:150,p:56},
  {k:'Épique',c:'#3fd0e8',ess:25,craft:250,p:64,gem:'epic'},
  {k:'Légendaire',c:'#ff4a4a',ess:80,craft:800,p:74,gem:'legendary'},
  {k:'Mythique',c:'#d04bff',ess:200,craft:2000,p:84,gem:'mythic'},
  {k:'Ultime',c:'#ff9a2a',ess:500,craft:5000,p:92,gem:'ultimate'},
  {k:'Exalté',c:'#f5e27a',ess:800,craft:8000,p:96,gem:'exalted'},
  {k:'Transcendant',c:'#f2dcff',ess:1200,craft:12000,p:99,gem:'transcendent'}
];
const gemURL=t=>RAR[t].gem?`https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/v1/rarity-gem-icons/${RAR[t].gem}.png`:'';
const gemHTML=(t,cls='')=>RAR[t].gem?`<img class="gemi ${cls}" src="${gemURL(t)}" alt="">`:t===2?`<i class="gemr ${cls}"></i>`:'';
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
const PHM={Assassin:[1.18,1.05,.88],Fighter:[1.1,1.05,.95],Mage:[.98,1.15,1.02],Marksman:[.84,1,1.25],Tank:[.95,1,1.12],Support:[1.02,1.02,1.05]};
const PHN=['Phase de lane','Mid game','Late game','Fin de partie','Mort subite'];
const PHT=['5:00','15:00','25:00','35:00','45:00'];
const FEEDBACK_URL=''; // lien du Google Form à coller ici
const MAXT=5,TREG=10*60e3,PITY=10,EREG=6*60e3;
const FOES=['TeemoMain2009','Gank Pas Stp','FF à 15','Mid ou Feed','Wardless Wonder','Flash sur D','Jungle Diff','Baron Throw','Smite Volé','Le Roi du Lag','Ping Manquant','Support Payé','Tilted Tower','Pas de Ward','Âme Infernale','Nexus Fragile','Pentakill Rêvé','Ganker Fou','Roam Toujours','Farm Simulator'];

/* ================= PARTENAIRES ================= */
const PART={
 hexi:{bonus:'Essence',desc:l=>`+${l*2} % d'Essence bleue sur chaque carte`,unlock:'Ouvre 3 boosters',ok:()=>st.stats.open>=3},
 braise:{bonus:'Chance',desc:l=>`+${(l*.6).toFixed(1)} % de chance d'améliorer la rareté de la carte garantie`,unlock:'Atteins Bronze IV en Arène',ok:()=>st.rank.peak>=4},
 givre:{bonus:'Arène',desc:l=>`+${l} % de puissance d'équipe en Arène et tickets ${l*2} % plus rapides`,unlock:'Atteins Or IV en Arène',ok:()=>st.rank.peak>=12}
};
// quêtes de partenaire : débloquées une à une, selon le niveau du partenaire
const PQ={
 hexi:[{lv:1,txt:'Ouvre 5 boosters',k:'open',n:5},{lv:2,txt:'Obtiens 15 nouvelles cartes',k:'news',n:15},{lv:4,txt:"Fabrique 1 carte à l'Atelier",k:'craft',n:1},{lv:6,txt:'Ouvre 30 boosters',k:'open',n:30},{lv:9,txt:'Obtiens 3 cartes Légendaires ou mieux',k:'leg',n:3},{lv:12,txt:'Obtiens 100 nouvelles cartes',k:'news',n:100},{lv:16,txt:'Obtiens une carte Mythique ou mieux',k:'myth',n:1},{lv:20,txt:'Ouvre 150 boosters',k:'open',n:150}],
 braise:[{lv:1,txt:'Obtiens 1 carte Légendaire ou mieux',k:'leg',n:1},{lv:3,txt:'Ouvre 10 boosters',k:'open',n:10},{lv:5,txt:'Devine 3 champions',k:'guess',n:3},{lv:8,txt:'Obtiens 2 cartes Mythiques ou mieux',k:'myth',n:2},{lv:12,txt:'Obtiens 50 nouvelles cartes',k:'news',n:50},{lv:16,txt:'Obtiens 5 cartes Légendaires ou mieux',k:'leg',n:5},{lv:20,txt:'Obtiens 4 cartes Mythiques ou mieux',k:'myth',n:4}],
 givre:[{lv:1,txt:'Gagne 3 matchs classés',k:'wins',n:3},{lv:3,txt:'Utilise 2 Ultimes en Arène',k:'ult',n:2},{lv:5,txt:'Remporte 3 Dragons',k:'drake',n:3},{lv:8,txt:'Joue 15 matchs classés',k:'games',n:15},{lv:12,txt:'Gagne 20 matchs classés',k:'wins',n:20},{lv:16,txt:'Utilise 10 Ultimes',k:'ult',n:10},{lv:20,txt:'Gagne 50 matchs classés',k:'wins',n:50}]
};
const PLMAX=20;
const xpNeed=l=>40+l*30;
function plevel(xp){let l=1;while(l<PLMAX&&xp>=xpNeed(l)){xp-=xpNeed(l);l++}return {l,xp,need:l<PLMAX?xpNeed(l):0}}
const act=()=>st.partner.active;
const lvOf=k=>plevel(st.partner.xp[k]||0).l;
const alv=()=>act()?lvOf(act()):0;
const bonusOf=k=>act()===k?alv():0;
const maxE=()=>10+Math.floor(alv()/5);
const tReg=()=>TREG*(1-bonusOf('givre')*.02);
function addXP(n){const a=act();if(!a)return;const before=lvOf(a);st.partner.xp[a]=(st.partner.xp[a]||0)+n;const after=lvOf(a);if(after>before){const sk=ART.SKINS.find(s=>s.lv===after),q=PQ[a].find(q=>q.lv===after);toast(`${ART.SP[a].name} passe niveau ${after} !${sk?` Skin « ${sk.n} » débloqué.`:''}${q?' Nouvelle quête !':''}`);sfx('level')}}
function checkUnlocks(){for(const k in PART){if(!st.partner.un[k]&&PART[k].ok()){st.partner.un[k]=1;pqInit(k);if(!st.partner.active)st.partner.active=k;PEND.push(k)}}}
const PEND=[];
function flushUnlocks(){if(!PEND.length||REV.opening||$('modal').classList.contains('on')||($('reveal')&&$('reveal').classList.contains('on'))||(MATCH&&MATCH.stage!=='end'))return;partnerUnlocked(PEND.shift())}
function pqInit(k){if(!st.partner.q[k])st.partner.q[k]={i:0,base:st.stats[PQ[k][0].k]||0}}
function pqCur(k){const s=st.partner.q[k];if(!s)return null;const q=PQ[k][s.i];if(!q)return {done:true};const locked=lvOf(k)<q.lv;const p=Math.max(0,(st.stats[q.k]||0)-s.base);return {q,locked,p:Math.min(p,q.n),ok:!locked&&p>=q.n,i:s.i}}
function pqClaim(k){const c=pqCur(k);if(!c||!c.ok)return;const s=st.partner.q[k];s.i++;const nq=PQ[k][s.i];s.base=nq?(st.stats[nq.k]||0):0;st.ess+=150;st.bonus+=1;const a=st.partner.active;st.partner.active=k;addXP(100);st.partner.active=a;save()}
const pqReady=()=>Object.keys(PQ).some(k=>st.partner.un[k]&&(pqCur(k)||{}).ok);

/* ================= MISSIONS ================= */
const MIS=[
 [{t:'card',name:'Garen sanguin'},{t:'region',r:'Demacia',n:8},{t:'open',n:5}],
 [{t:'card',name:'PROJET : Zed'},{t:'region',r:'Ionia',n:15},{t:'wins',n:5}],
 [{t:'card',name:'Jinx gardienne des étoiles'},{t:'line',l:'Fleur spirituelle',n:5},{t:'tier',k:3,n:12}],
 [{t:'card',name:'Dieu-roi Garen'},{t:'region',r:'Noxus',n:25},{t:'wins',n:20}],
 [{t:'card',name:'Thresh du pulsar sombre'},{t:'guess',n:10},{t:'tier',k:4,n:5}],
 [{t:'card',name:'Yasuo héraut de la nuit genèse'},{t:'region',r:'Piltover & Zaun',n:60},{t:'wins',n:40}],
 [{t:'card',name:'K/DA Ahri prestige'},{t:'line',l:'PROJET',n:15},{t:'tier',k:5,n:5}],
 [{t:'card',name:"Vayne voleuse d'âmes"},{t:'total',n:400},{t:'wins',n:80}],
 [{t:'card',name:'Lux élémentaliste'},{t:'tier',k:5,n:15},{t:'open',n:300}],
 [{t:'card',name:"Jinx fracturée d'Arcane"},{t:'total',n:1000},{t:'wins',n:200}]
];
const DAILY=[
 {id:'o3',txt:'Ouvre 3 boosters',k:'open',n:3},{id:'o6',txt:'Ouvre 6 boosters',k:'open',n:6},
 {id:'w1',txt:'Gagne 1 match classé',k:'win',n:1},{id:'w3',txt:'Gagne 3 matchs classés',k:'win',n:3},
 {id:'p3',txt:'Joue 3 matchs classés',k:'play',n:3},{id:'n2',txt:'Obtiens 2 nouvelles cartes',k:'new',n:2},
 {id:'n5',txt:'Obtiens 5 nouvelles cartes',k:'new',n:5},{id:'g2',txt:'Devine 2 champions',k:'guess',n:2},
 {id:'e1',txt:'Obtiens une carte Épique ou mieux',k:'epic',n:1},{id:'c1',txt:"Fabrique une carte à l'Atelier",k:'craft',n:1},
 {id:'d1',txt:'Remporte un Dragon en Arène',k:'drake',n:1},{id:'u1',txt:'Utilise une Ultime en Arène',k:'ult',n:1}
];

/* ================= ÉTAT ================= */
let CARDS=[],BYID={},CH=[],REG=[],LINES={},BYREG=[],BYLINE={},V='';
const KEY='hexpocket_save_v1';
const fresh=()=>({ess:300,en:10,enT:Date.now(),bonus:3,tk:MAXT,tkT:Date.now(),own:{},set:0,pity:0,mute:false,
  stats:{open:0,wins:0,games:0,guess:0,craft:0,news:0,leg:0,myth:0,ult:0,drake:0,duels:0,duelw:0,evc:0},rank:{s:0,lp:0,peak:0,streak:0},team:[0,0,0,0,0],
  claimed:{},daily:{},guess:{},seen:false,gift:'',partner:{active:'',un:{},xp:{},skin:{},q:{}}});
let st=fresh();
function load(x){const f=fresh();return {...f,...x,stats:{...f.stats,...(x.stats||{})},rank:{...f.rank,...(x.rank||{})},partner:{...f.partner,...(x.partner||{}),q:{...((x.partner||{}).q||{})}}}}
try{const x=JSON.parse(localStorage.getItem(KEY));if(x)st=load(x)}catch(e){}
const save=()=>{st.ts=Date.now();try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}if(typeof schedulePush==='function')schedulePush();if(typeof schedAch==='function')schedAch()};

/* ================= OUTILS ================= */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Math.round(n).toLocaleString('fr-FR');
const rnd=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const hash=n=>{let x=(n*2654435761)>>>0;x^=x>>>15;return x};
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const reduced=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const champ=c=>CH[c.ch];
const region=c=>REG[champ(c).r];
const cls=c=>champ(c).tags[0];
const img=c=>c.fb?CD+c.fb:`${DD}img/champion/loading/${champ(c).dd}_${c.num}.jpg`;
const splash=c=>`${DD}img/champion/splash/${champ(c).dd}_${c.num}.jpg`;
const square=dd=>`${DD}${V}/img/champion/${dd}.png`;
const power=c=>RAR[c.t].p+hash(c.id)%9;
const owned=c=>st.own[c.id]||0;
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('on'),3000)}
const mmss=ms=>`${Math.floor(ms/60000)}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}`;

/* ================= SON (synthé WebAudio, aucun fichier) ================= */
let AC=null;
function sfx(k){
  if(st.mute)return;
  try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}
  const t=AC.currentTime,o=(f,d,type='sine',v=.12,at=0,f2)=>{const os=AC.createOscillator(),g=AC.createGain();os.type=type;os.frequency.setValueAtTime(f,t+at);if(f2)os.frequency.exponentialRampToValueAtTime(f2,t+at+d);g.gain.setValueAtTime(0,t+at);g.gain.linearRampToValueAtTime(v,t+at+.01);g.gain.exponentialRampToValueAtTime(.0001,t+at+d);os.connect(g).connect(AC.destination);os.start(t+at);os.stop(t+at+d+.02)};
  const noise=(d,v=.15,at=0,hp=1200)=>{const b=AC.createBuffer(1,Math.floor(AC.sampleRate*d),AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length);const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type='highpass';f.frequency.value=hp;g.gain.value=v;s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start(t+at)};
  ({tear:()=>{noise(.35,.25,0,900);o(180,.3,'triangle',.08,0,90)},
    flip:()=>{noise(.08,.12,0,2500);o(520,.08,'triangle',.05)},
    r2:()=>{o(660,.25,'sine',.1);o(990,.3,'sine',.07,.06)},
    r3:()=>{[523,659,784,1047].forEach((f,i)=>o(f,.4,'triangle',.09,i*.07))},
    r4:()=>{[392,523,659,784,1047,1319].forEach((f,i)=>o(f,.5,'triangle',.09,i*.06));noise(.6,.06,.1,4000)},
    r5:()=>{[262,330,392,523,659,784,1047,1319,1568].forEach((f,i)=>o(f,.7,'sawtooth',.05,i*.05));o(65,1.2,'sine',.25,0,40);noise(1,.08,.2,5000)},
    hum:()=>{o(110,.7,'sine',.09,0,150)},
    charge:()=>{o(90,1.2,'sawtooth',.06,0,600);noise(1,.05,.2,3000)},
    hit:()=>{noise(.12,.15,0,600);o(140,.15,'square',.05,0,70)},
    win:()=>{[523,659,784,1047].forEach((f,i)=>o(f,.35,'triangle',.1,i*.12));o(1047,.8,'sine',.08,.5)},
    lose:()=>{[392,330,262].forEach((f,i)=>o(f,.4,'triangle',.08,i*.18))},
    click:()=>o(800,.05,'square',.03),
    level:()=>{[659,880,1175].forEach((f,i)=>o(f,.3,'sine',.1,i*.09))},
    ult:()=>{o(80,.8,'sawtooth',.1,0,400);noise(.5,.1,.1,2000)}}[k]||(()=>{}))();
}

/* ================= PARTICULES ================= */
function burst(x,y,color,n=24,spread=160){
  if(reduced())return;
  const box=document.createElement('div');box.className='fx';box.style.left=x+'px';box.style.top=y+'px';
  for(let i=0;i<n;i++){const s=document.createElement('i');const a=Math.random()*Math.PI*2,d=spread*(.4+Math.random()*.8);s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=Math.random()<.3?'#fff':color;s.style.animationDelay=Math.random()*.1+'s';const z=3+Math.random()*6;s.style.width=s.style.height=z+'px';box.appendChild(s)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),1300);
}
function floatTxt(el,txt,color){
  if(!el)return;const b=el.getBoundingClientRect(),s=document.createElement('div');s.className='ftxt';s.textContent=txt;s.style.color=color;s.style.left=(b.left+b.width/2)+'px';s.style.top=b.top+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),1100);
}

/* ================= ÉNERGIE ================= */
function regen(){
  const now=Date.now(),M=maxE();
  if(st.en>=M)st.enT=now;else{const g=Math.floor((now-st.enT)/EREG);if(g>0){st.en=Math.min(M,st.en+g);st.enT+=g*EREG;if(st.en>=M)st.enT=now}}
  const TR=tReg();
  if(st.tk>=MAXT)st.tkT=now;else{const g=Math.floor((now-st.tkT)/TR);if(g>0){st.tk=Math.min(MAXT,st.tk+g);st.tkT+=g*TR;if(st.tk>=MAXT)st.tkT=now}}
}
const energy=()=>st.en+st.bonus;
function useEnergy(){if(st.bonus>0)st.bonus--;else{if(st.en>=maxE())st.enT=Date.now();st.en--}}

/* ================= RANG ================= */
const tierOf=s=>s<28?Math.floor(s/4):s-21;
const rankLabel=s=>s<28?`${TIERS[tierOf(s)].n} ${DIV[s%4]}`:TIERS[tierOf(s)].n;
const needLP=s=>s<28?100:s<30?200:Infinity;
let eid=0;
function emblem(ti){
  const T=TIERS[ti],id='em'+(++eid);
  const wings=Math.min(ti,6);let w='';
  for(let i=0;i<wings;i++){const y=34+i*7,x=8-i*1.2;w+=`<path d="M26 ${y} L${x} ${y-10+i} L28 ${y+8}Z" fill="url(#${id})" opacity=".85"/><path d="M74 ${y} L${100-x} ${y-10+i} L72 ${y+8}Z" fill="url(#${id})" opacity=".85"/>`}
  const crown=ti>=7?`<path d="M34 16 L40 6 L46 14 L50 3 L54 14 L60 6 L66 16Z" fill="url(#${id})"/>`:'';
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.b}"/><stop offset="1" stop-color="${T.a}"/></linearGradient></defs>${w}${crown}<path d="M50 12 L76 26 L76 58 L50 88 L24 58 L24 26Z" fill="url(#${id})" stroke="#0008" stroke-width="2"/><path d="M50 22 L68 32 L68 56 L50 77 L32 56 L32 32Z" fill="#0a1426" opacity=".85"/><path d="M50 32 L60 44 L50 64 L40 44Z" fill="${T.b}"/></svg>`;
}

/* ================= MISSIONS : PROGRESSION ================= */
const cntRegion=r=>BYREG[REG.indexOf(r)].filter(owned).length;
function cntTier(k){let n=0;for(const c of CARDS)if(c.t>=k&&owned(c))n++;return n}
function cntLine(name){const id=Object.keys(LINES).find(k=>LINES[k]===name);return (BYLINE[id]||[]).filter(owned).length}
function cntTotal(){let n=0;for(const k in st.own)if(st.own[k])n++;return n}
function misProg(m){
  switch(m.t){
    case 'card':{const c=CARDS.find(x=>x.name===m.name);return [c&&owned(c)?1:0,1]}
    case 'region':return [cntRegion(m.r),m.n];case 'wins':return [st.stats.wins,m.n];case 'open':return [st.stats.open,m.n];
    case 'tier':return [cntTier(m.k),m.n];case 'line':return [cntLine(m.l),m.n];case 'guess':return [st.stats.guess,m.n];case 'total':return [cntTotal(),m.n];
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
function dailyState(){
  const day=today();
  if(st.daily.day!==day){let h=hash(+day.replace(/-/g,''));const pool=[...DAILY],ids=[];while(ids.length<3){const q=pool.splice(h%pool.length,1)[0];if(!ids.some(i=>DAILY.find(x=>x.id===i).k===q.k))ids.push(q.id);h=hash(h+7)}st.daily={day,ids,prog:{},claimed:{}}}
  return st.daily;
}
function bump(k,n=1){const d=dailyState();d.prog[k]=(d.prog[k]||0)+n}
function unclaimed(){const ti=tierOf(st.rank.s);let n=0;for(let t=0;t<=ti;t++)MIS[t].forEach((m,i)=>{if(misDone(m)&&!st.claimed[t+'-'+i])n++});
  const d=dailyState();d.ids.forEach(id=>{const q=DAILY.find(x=>x.id===id);if((d.prog[q.k]||0)>=q.n&&!d.claimed[id])n++});return n}

/* ================= CARTES ================= */
function cardHTML(c,o={}){
  const n=owned(c),ghost=o.ghost&&!n,ch=champ(c),r=region(c);
  return `<div class="card t${c.t}${ghost?' ghost':''}${o.live?' live':''}${o.cls?' '+o.cls:''}" data-id="${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)}, ${RAR[c.t].k}">
  <div class="in"><img class="art" src="${img(c)}" alt="" loading="${o.eager?'eager':'lazy'}" decoding="async" onerror="this.style.opacity=0">
  <div class="foil"></div><div class="glare"></div>
  <span class="pw" data-p="${power(c)}"></span><span class="rc">${ART.crest(r)}</span>
  ${o.qty&&n>1?`<span class="qty">×${n}</span>`:''}
  <div class="plate"><img src="${square(ch.dd)}" alt="" loading="lazy"><div><b>${ghost?'???':esc(c.name)}</b><span>${esc(ch.name)} · ${TAGFR[ch.tags[0]]||''}</span></div></div></div>
  ${gemHTML(c.t,'cg')}</div>`;
}
function tilt(el){
  if(!el)return;
  el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');el.style.setProperty('--ry',(x-.5)*24+'deg');el.style.setProperty('--rx',(.5-y)*24+'deg');el.classList.add('hov')});
  el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');el.classList.remove('hov')});
}
function openModal(html,wide){$('mbox').className='mbox'+(wide?' wide':'');$('mbox').innerHTML=`<button class="mclose ghost" id="mclose" aria-label="Fermer">✕</button>`+html;$('modal').classList.add('on');$('mclose').onclick=closeModal}
function closeModal(){$('modal').classList.remove('on');$('mbox').innerHTML=''}
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});

function showCard(id){
  const c=BYID[id],n=owned(c),R=RAR[c.t];
  if(!DESC){loadDesc().then(()=>{if(!$('modal').classList.contains('on'))return;showCard(id)})}
  openModal(`<div class="detail"><div>${cardHTML(c,{eager:1,live:1,ghost:1})}<a class="btnlink ghost" style="margin-top:12px;justify-content:center" href="${splash(c)}" target="_blank" rel="noopener">Voir le splash art ↗</a></div><div>
    ${n?ficheHTML(c):`<div class="fiche locked" style="--fc:${R.c}"><span class="fstage">${gemHTML(c.t,'xs')}${R.k}</span><h2>Carte non découverte</h2><p class="mute">${esc(champ(c).name)} · ${esc(region(c))}. Ouvre des boosters ${esc(region(c))} ou fabrique-la à l'Atelier.</p></div>`}
    <div class="row" style="margin-top:14px">${n?`<span class="pill">×${n} possédée${n>1?'s':''}</span><button class="ghost" id="vit">${(st.vitrine||[]).includes(c.id)?'★ Retirer de la vitrine':'☆ Mettre en vitrine'}</button><button class="ghost" id="dis" ${n<2?'disabled':''}>Désenchanter un doublon (+${R.ess*2})</button>`:`<button class="gold big" id="craft" ${st.ess<R.craft?'disabled':''}>Fabriquer · <span class="ess"></span> ${fmt(R.craft)}</button><span class="small mute">Tu as ${fmt(st.ess)}</span>`}</div>
  </div></div>`,1);
  tilt($('mbox').querySelector('.card'));
  if($('craft'))$('craft').onclick=()=>{if(st.ess<R.craft)return;st.ess-=R.craft;st.own[c.id]=1;st.stats.craft++;bump('craft');if(c.t>=4)st.stats.leg++;if(c.t>=5)st.stats.myth++;save();sfx(rs(c.t));const b=$('mbox').querySelector('.card').getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/2,R.c,50,200);if(c.t>=5)confetti(R.c,60);toast(`${c.name} fabriquée !`);showCard(id);rerender()};
  if($('dis'))$('dis').onclick=()=>{if(owned(c)<2)return;st.own[c.id]--;st.ess+=R.ess*2;save();showCard(id);rerender()};
  if($('vit'))$('vit').onclick=()=>{st.vitrine=st.vitrine||[];const i=st.vitrine.indexOf(c.id);if(i>=0)st.vitrine.splice(i,1);else{st.vitrine.unshift(c.id);st.vitrine=st.vitrine.slice(0,3)}save();sfx('click');toast(i>=0?'Retirée de ta vitrine':'Ajoutée à ta vitrine (visible dans le classement)');showCard(id);rerender()};
}
document.addEventListener('click',e=>{const el=e.target.closest('.card[data-id]');if(el&&!el.closest('.reveal,.nozoom,#mbox'))showCard(+el.dataset.id)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest){const el=e.target.closest('.card[data-id]');if(el&&!el.closest('.reveal,.nozoom,#mbox'))showCard(+el.dataset.id)}});

/* ================= HUD & ROUTER ================= */
function hud(){
  regen();
  $('hEn').textContent=energy();
  $('hEss').textContent=fmt(st.ess);
  $('hRank').innerHTML=emblem(tierOf(st.rank.s))+`<span>${rankLabel(st.rank.s)}</span>`;
  $('mDot').classList.toggle('on',unclaimed()>0);
  $('pDot').classList.toggle('on',pqReady());
  if($('cDot'))$('cDot').classList.toggle('on',msReady());
  $('hMute').textContent=st.mute?'🔇':'🔊';
  $('hMute').setAttribute('aria-label',st.mute?'Activer le son':'Couper le son');
}
let view='boosters';const VIEWS={};
function go(v){if(MATCH&&MATCH.stage!=='end'&&v!=='arena'&&view==='arena'){toast('Match en cours ! Termine-le d\'abord.');history.replaceState(null,'','#arena');return}view=VIEWS[v]?v:'boosters';if(location.hash.slice(1)!==view)history.replaceState(null,'','#'+view);document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===view));{const cur=document.querySelector('#nav [aria-current=true]'),nv=$('nav');if(cur&&nv&&nv.scrollWidth>nv.clientWidth)nv.scrollTo({left:cur.offsetLeft-nv.clientWidth/2+cur.offsetWidth/2,behavior:'smooth'})}rerender();window.scrollTo(0,0)}
function rerender(){VIEWS[view]();hud()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){sfx('click');go(b.dataset.v)}});
addEventListener('hashchange',()=>go(location.hash.slice(1)));
$('hMute').onclick=()=>{st.mute=!st.mute;save();hud();sfx('click')};

/* ================= BOOSTERS ================= */
function packHTML(ri,id){
  const r=REG[ri],C=ART.colors(r),sig=shuffle(BYREG[ri].filter(c=>c.t===0)).slice(0,3);
  return `<div class="pack" ${id?`id="${id}"`:''} tabindex="0" role="button" aria-label="Ouvrir un booster ${esc(r)}" style="--p1:${C.bg[0]};--p2:${C.bg[1]};--pa:${C.a};--pb:${C.b}">
    <div class="strip"><span>HEXPOCKET</span></div>
    <div class="pbody"><div class="collage">${sig.map(c=>`<img src="${img(c)}" alt="">`).join('')}</div><div class="pglow"></div><div class="pcrest">${ART.crest(r)}</div>
    <div class="plbl"><h3>${esc(r)}</h3><small>6 CARTES · EXTENSION ${ri+1}</small></div></div><div class="sheen"></div></div>`;
}

/* ================= ÉVÉNEMENT DE LA SEMAINE ================= */
const EVL=['Merveilles hivernales','PROJET','Fleur spirituelle','K/DA','Lune de sang','Pulsar sombre','Gardiens des étoiles (saison 4)','Arcane','Infernaux','Cosmique',"Élus de l'hiver",'Fête à la piscine','Académie du combat','Monde des dragons','Hextech','Sorcière','True Damage','Héros de guerre','Donjons & Barons','Assemblée'];
const mondayOf=(d=new Date())=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
let EVC=null;
function curEvent(){
  const m=mondayOf(),key=`${m.getFullYear()}-${m.getMonth()+1}-${m.getDate()}`;
  if(EVC&&EVC.key===key)return EVC.E;
  const wk=Math.round((m-new Date(2026,11,14))/(7*864e5)),names=EVL.filter(n=>Object.values(LINES).includes(n));let E=null;
  if(names.length){const name=names[((wk%names.length)+names.length)%names.length],id=Object.keys(LINES).find(k=>LINES[k]===name),cards=(BYLINE[id]||[]).slice().sort((a,b)=>b.t-a.t);
    if(cards.length>=10){const end=new Date(m);end.setDate(end.getDate()+7);E={key,name,id,cards,end,steps:[5,10,Math.min(15,cards.length)]}}}
  EVC={key,E};return E;
}
const EVR=[{t:'500 Essence',f:()=>{st.ess+=500}},{t:'Booster Mythique garanti + 1 000 Essence',f:()=>{st.forceMyth=1;st.bonus+=1;st.ess+=1000}},{t:'2 500 Essence + 10 énergie',f:()=>{st.ess+=2500;st.bonus+=10}}];
function evLeft(E){const ms=E.end-Date.now();if(ms<=0)return 'se termine';const d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5),m=Math.floor(ms%36e5/6e4);return `fin dans ${d?d+' j ':''}${h} h${d?'':' '+String(m).padStart(2,'0')}`}
const evReady=E=>E&&E.steps.some((n,i)=>!(st.evq||{})[E.key+'-'+i]&&E.cards.filter(owned).length>=n);
function evBtn(E,on){
  const C=E.cards[0];
  return `<button class="evbtn" id="evb" aria-pressed="${on}"><img src="${splash(C)}" alt="" loading="lazy"><span class="evtag">★ Événement de la semaine${evReady(E)?' <i class="newdot"></i>':''}</span><b>${esc(E.name)}</b><small>${E.cards.filter(owned).length}/${E.cards.length} cartes · ${evLeft(E)}</small><em>${on?'Booster événement sélectionné':'Ouvrir ce booster'}</em></button>`;
}
function evQuests(E){
  const h=E.cards.filter(owned).length;st.evq=st.evq||{};
  return `<div class="evq" id="evq"><b class="small">Défis de l'événement</b>${E.steps.map((n,i)=>{const k=E.key+'-'+i,done=st.evq[k],ok=h>=n;return `<div class="evs ${done?'done':ok?'ready':''}"><span>Possède <b>${n}</b> cartes ${esc(E.name)} <span class="mute">(${Math.min(h,n)}/${n})</span><br><small class="mute">${EVR[i].t}</small></span>${done?'<span class="ck">✓</span>':ok?`<button class="gold" data-eq="${i}">Réclamer</button>`:''}</div>`}).join('')}</div>`;
}
function evClaim(E,i,b){
  const k=E.key+'-'+i;st.evq=st.evq||{};if(st.evq[k]||E.cards.filter(owned).length<E.steps[i])return;
  st.evq[k]=1;EVR[i].f();st.stats.evc++;save();sfx('r4');haptic([20,40,60]);const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top,'#f0d58c',40,180);toast(`Défi réussi : ${EVR[i].t}`);rerender();
}
function evPackHTML(E){
  const sig=E.cards.slice(0,3);
  return `<div class="pack evpack" id="pack" tabindex="0" role="button" aria-label="Ouvrir un booster événement ${esc(E.name)}" style="--p1:#2a1250;--p2:#0a1428;--pa:#f0d58c;--pb:#c86bff">
    <div class="strip"><span>ÉVÉNEMENT</span></div>
    <div class="pbody"><div class="collage">${sig.map(c=>`<img src="${img(c)}" alt="">`).join('')}</div><div class="pglow"></div><div class="pcrest evstar">★</div>
    <div class="plbl"><h3>${esc(E.name)}</h3><small>6 CARTES · ÉDITION LIMITÉE</small></div></div><div class="sheen"></div></div>`;
}
VIEWS.boosters=()=>{
  const E=curEvent(),evOn=!!(st.evOn&&E),ri=st.set,r=evOn?E.name:REG[ri],cards=evOn?E.cards:BYREG[ri],have=cards.filter(owned).length,e=energy();
  const ti=tierOf(st.rank.s),pin=MIS[ti].find(m=>!misDone(m)),a=act();
  const bc=evOn?E.cards[0]:BYREG[ri].find(c=>c.t===0);if(bc)$('bgart').style.backgroundImage=`url(${splash(bc)})`;
  $('app').innerHTML=`<section class="bwrap">
  <div>
    <h1>Ouvre un <em>booster</em>.</h1>
    ${E?evBtn(E,evOn):''}<div class="setgrid" id="sets">${REG.map((x,i)=>{const h=BYREG[i].filter(owned).length,C=ART.colors(x);return `<button class="setbtn" aria-pressed="${!evOn&&i===ri}" data-s="${i}"><span class="sic" style="background:linear-gradient(135deg,${C.bg[0]},${C.bg[1]})">${ART.crest(x)}</span><div><span>${esc(x)}${master(i)?' <i class="crown" title="Maître de région">♛</i>':''}</span><small>${h}/${BYREG[i].length}</small></div></button>`}).join('')}</div>
    <div class="panel" style="display:grid;gap:14px">
      <div class="row" style="justify-content:space-between"><div><h2>${esc(r)}</h2><p class="mute small">${evOn?`Événement · ${have}/${cards.length} cartes de la ligne · 2 cartes de la ligne par booster · <span id="evT">${evLeft(E)}</span>`:`${have}/${cards.length} cartes · 6 cartes · 1 Épique ou mieux garantie`}</p></div><div class="bar" style="width:140px"><i style="width:${have/cards.length*100}%"></i></div></div>
      <div><div class="row small" style="justify-content:space-between"><b>${e} énergie${st.bonus?` <span class="mute">(dont ${st.bonus} bonus)</span>`:''}</b><span class="mute" id="enNext"></span></div>
      <div class="energy">${Array.from({length:maxE()},(_,i)=>`<i class="${i<st.en?'on':''}"></i>`).join('')}</div></div>
      <div class="pity"><span>Légendaire ou mieux garantie dans <b>${PITY-st.pity}</b> booster${PITY-st.pity>1?'s':''}</span><div class="bar"><i style="width:${st.pity/PITY*100}%;background:linear-gradient(90deg,#9b5cff,#d79bff)"></i></div></div>
      <div class="row"><button class="gold big" id="open1" style="flex:1" ${e<1?'disabled':''}>Ouvrir <small>(Espace)</small></button><button class="ghost" id="openAll" ${e<2?'disabled':''}>Tout ouvrir (${e})</button></div>
      ${pin?`<div class="pinned">📌 <b>Mission ${esc(TIERS[ti].n)}</b> · ${misText(pin)} <span class="mute">(${misProg(pin).join('/')})</span></div>`:''}
      ${evOn?evQuests(E):''}
      <details><summary class="small mute" style="cursor:pointer">Contenu et taux de ce booster</summary><div class="rates" style="margin-top:10px">${[[0,'≈ 20 %',20],[1,'≈ 55 %',55],[2,'≈ 3 %',4],[3,'1 garantie',100],[4,'≈ 1 sur 5',20],[5,'≈ 1 sur 15',7],[6,'≈ 1 sur 65',2],[7,'≈ 1 sur 170',1],[8,'≈ 1 sur 330',1]].map(([t,l,w])=>`<div><span style="width:120px" class="row" >${gemHTML(t,'xs')}${RAR[t].k}</span><b><i style="width:${w}%;background:${RAR[t].c}"></i></b><span class="mute" style="width:80px;text-align:right">${l}</span></div>`).join('')}
      <p class="mute small" style="margin-top:6px">${RAR.map((R,t)=>`${R.k} : ${cards.filter(c=>c.t===t).length}`).join(' · ')}</p></div></details>
    </div>
  </div>
  <div class="packzone">${a?`<div class="buddy">${ART.partner(a,st.partner.skin[a]||0,{cls:'bob'})}<div class="bubble" id="bubble"></div></div>`:`<div class="buddy"><div class="egg small"></div><div class="bubble">${st.stats.open>=3?'Ton partenaire s\'éveille…':`Ouvre ${3-st.stats.open} booster${3-st.stats.open>1?'s':''} pour réveiller ton partenaire…`}</div></div>`}${evOn?evPackHTML(E):packHTML(ri,'pack')}<p class="mute small">Clique sur le booster pour le déchirer</p></div>
  </section>`;
  $('sets').onclick=ev=>{const b=ev.target.closest('[data-s]');if(b){st.set=+b.dataset.s;st.evOn=0;save();sfx('click');rerender()}};
  if($('evb'))$('evb').onclick=()=>{st.evOn=st.evOn?0:1;save();sfx('click');rerender()};
  if($('evq'))$('evq').onclick=ev=>{const b=ev.target.closest('[data-eq]');if(b)evClaim(E,+b.dataset.eq,b)};
  $('open1').onclick=()=>openPacks(1);$('openAll').onclick=()=>openPacks(energy());
  $('pack').onclick=()=>openPacks(1);$('pack').onkeydown=ev=>{if(ev.key==='Enter')openPacks(1)};
  tilt($('pack'));
  if(a){const c=pqCur(a),tips=[`Je sens quelque chose de rare dans ${r}…`,`Encore un ? Allez !`,`Plus que ${PITY-st.pity} avant la Légendaire assurée.`,`Bonus actif : ${PART[a].desc(alv())}.`];if(c&&c.q&&!c.locked)tips.push(`Ma quête : ${c.q.txt} (${c.p}/${c.q.n})`);if(c&&c.ok)tips.push('Ma quête est terminée, viens réclamer !');$('bubble').textContent=pick(tips)}
  tickEn();
};
function tickEn(){const ev=$('evT'),E0=ev&&curEvent();if(E0)ev.textContent=evLeft(E0);const el=$('enNext');if(!el)return;el.textContent=st.en<maxE()?`+1 dans ${mmss(EREG-(Date.now()-st.enT))}`:'Énergie pleine'}

function rollTier(slot,force){
  const x=Math.random();let t;
  if(slot<3)t=x<.03?2:x<.38?0:1;
  else if(slot<5)t=x<.03?4:x<.40?3:x<.46?2:1;
  else t=x<.003?8:x<.009?7:x<.024?6:x<.09?5:x<.25?4:3;
  if(slot===5&&t<8&&Math.random()<bonusOf('braise')*.006)t++;
  if(force&&t<4)t=4;
  if(slot===5&&st.forceMyth&&t<5){t=5;st.forceMyth=0}
  return t;
}
const nearT=(pool,t)=>{for(let d=0;d<9;d++)for(const x of d?[t-d,t+d]:[t]){if(x<0||x>8)continue;const p=pool.filter(c=>c.t===x);if(p.length)return pick(p)}return pick(pool)};
function drawPack(ri){
  const E=ri==='ev'&&curEvent(),force=st.pity>=PITY-1,out=[];
  for(let s=0;s<6;s++){const t=rollTier(s,s===5&&force),pool=E?(s>=4?E.cards:CARDS):BYREG[ri];out.push(nearT(pool,t))}
  const best=Math.max(...out.map(c=>c.t));st.pity=best>=4?0:st.pity+1;
  return out.sort((a,b)=>a.t-b.t);
}
let REV={pull:[],i:0,multi:false,state:'up'};
const haptic=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function shake(k=1){if(reduced())return;document.body.classList.remove('shk1','shk2','shk3');void document.body.offsetWidth;document.body.classList.add('shk'+k);setTimeout(()=>document.body.classList.remove('shk'+k),700)}
function openPacks(n){
  regen();n=Math.min(n,energy());if(n<1){toast("Plus d'énergie ! Elle se recharge toute seule.");return}
  if(REV.opening)return;REV.opening=true;
  const pk=$('pack'),pull=[],essB=1+bonusOf('hexi')*.02;
  const evp=st.evOn&&curEvent()?'ev':st.set;for(let k=0;k<n;k++){useEnergy();for(const c of drawPack(evp)){const isNew=!owned(c);st.own[c.id]=(st.own[c.id]||0)+1;st.ess+=Math.round(RAR[c.t].ess*essB);if(isNew){bump('new');st.stats.news++}if(c.t>=3)bump('epic');if(c.t>=4)st.stats.leg++;if(c.t>=5)st.stats.myth++;pull.push({c,isNew,n:st.own[c.id]})}}
  st.stats.open+=n;bump('open',n);checkUnlocks();addXP(10*n);save();
  const best=Math.max(...pull.map(p=>p.c.t));
  REV={pull,i:0,multi:n>1,state:'up',best,opening:true};
  if(pk&&!reduced()){
    const col=best>=4?RAR[best].c:ART.colors(REG[st.set]).a;
    pk.style.setProperty('--leak',col);pk.classList.add(best>=4?'godpack':'x');
    const dur=best>=6?1500:best>=4?1100:550;
    if(best>=4){sfx('charge');haptic([30,60,30,60,60])}
    setTimeout(()=>{sfx('tear');pk.classList.add('tearing');const b=pk.getBoundingClientRect();burst(b.left+b.width/2,b.top+30,col,best>=4?60:34,best>=4?320:230);if(best>=4)shake(2)},dur);
    setTimeout(()=>{REV.opening=false;startReveal()},dur+700);
  }else{REV.opening=false;startReveal()}
}
function startReveal(){
  let r=$('reveal');if(!r){r=document.createElement('div');r.id='reveal';r.className='reveal';r.setAttribute('role','dialog');r.setAttribute('aria-label','Ouverture du booster');document.body.appendChild(r)}
  r.style.setProperty('--rbg',ART.colors(REG[st.set]).bg[0]);
  r.classList.add('on');document.body.style.overflow='hidden';
  REV.multi?revealAll():revealOne();
}
const rs=t=>t>=6?'r5':t>=5?'r4':t>=4?'r3':t>=3?'r2':'flip';
function pips(){return `<div class="pips">${REV.pull.map((p,k)=>`<i class="${k<REV.i||(k===REV.i&&REV.state==='up')?'on':''}" style="--pc:${k<REV.i||(k===REV.i&&REV.state==='up')?RAR[p.c.t].c:'#33405a'}"></i>`).join('')}</div>`}
function revealOne(){
  const {pull,i}=REV,{c}=pull[i],R=RAR[c.t],left=pull.length-i-1;
  REV.state=c.t>=4?'down':'up';REV.charge=0;
  $('reveal').classList.toggle('tension',c.t>=4);
  $('reveal').innerHTML=`<div class="rbgsplash" id="rbs"></div><div class="rays" id="rays" style="--rc:${R.c}"></div>
  <div class="count">${pips()}<span>Carte <b>${i+1}</b> / ${pull.length}</span></div>
  <div class="pile" id="stage">${Array.from({length:Math.min(left,4)},(_,k)=>`<div class="cback" style="transform:translate(${(k+1)*6}px,${(k+1)*5}px) rotate(${(k+1)*1.2}deg)"></div>`).reverse().join('')}
   <div class="flipper ${REV.state==='down'?'':'on instant'} ${c.t>=4?'aura':''} ${c.t>=5?'quake':''}" id="flipper" style="--ac:${R.c}"><div class="face fback"><div class="cback"></div>${c.t>=4?`<svg class="ring" viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" pathLength="100" id="ringc"/></svg>`:''}</div><div class="face ffront">${cardHTML(c,{eager:1,live:1,cls:'g'+c.t})}</div></div><div class="banner" id="banner"></div></div>
  <div class="rmeta" id="rmeta"></div>
  <p class="hint" id="hint">${REV.state==='down'?'Maintiens la carte pour la révéler…':'Touche : carte suivante · Maintiens : voir la fiche'}</p>
  <div class="row" style="justify-content:center"><button class="ghost" id="rAll">Tout révéler</button></div>`;
  $('rAll').onclick=()=>{stopCharge();revealAll()};
  if(REV.state==='down'){$('rmeta').innerHTML=`<span class="tease" style="--tc:${R.c}">${c.t>=6?'Une lumière aveuglante…':c.t>=5?'La carte tremble…':'Quelque chose brille…'}</span>`;sfx('hum');haptic(40)}
  else{meta();climax(c)}
  const st0=$('stage');let tm=null,held=false;
  st0.onpointerdown=e=>{e.preventDefault();if(REV.state==='down'){startCharge();return}held=false;clearTimeout(tm);tm=setTimeout(()=>{held=true;zoomIn()},420)};
  const up=()=>{clearTimeout(tm);if(REV.state==='down'){if(REV.charging&&REV.charge<1)REV.auto=true;return}if(held){held=false;zoomOut();return}if(REV.justRevealed)return;tap()};
  st0.onpointerup=up;st0.onpointerleave=()=>{clearTimeout(tm);if(held){held=false;zoomOut()}};
  st0.oncontextmenu=e=>e.preventDefault();
}
function startCharge(){
  if(REV.charging)return;REV.charging=true;REV.auto=false;const {c}=REV.pull[REV.i];const t0=performance.now(),D=c.t>=6?1400:c.t>=5?1100:850;
  const ring=$('ringc'),f=$('flipper');f.classList.add('charging');
  let osc=null,g=null;try{if(!st.mute){AC=AC||new (window.AudioContext||window.webkitAudioContext)();osc=AC.createOscillator();g=AC.createGain();osc.type='sawtooth';osc.frequency.value=120;g.gain.value=.04;osc.connect(g).connect(AC.destination);osc.start()}}catch(e){}
  REV.stopOsc=()=>{try{osc&&osc.stop()}catch(e){}osc=null};
  const step=now=>{if(!REV.charging)return;const k=Math.min(1,(now-t0)/D);REV.charge=k;if(ring)ring.style.strokeDashoffset=100-k*100;f.style.setProperty('--ck',k);if(osc)osc.frequency.value=120+k*700;if(k>.5)haptic(10);
    if(k>=1){stopCharge();reveal();return}requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
function stopCharge(){REV.charging=false;if(REV.stopOsc)REV.stopOsc();const f=$('flipper');if(f)f.classList.remove('charging')}
function reveal(){
  const {c}=REV.pull[REV.i];REV.state='up';$('reveal').classList.remove('tension');
  $('flipper').classList.add('on');$('hint').textContent='Touche : carte suivante · Maintiens : voir la fiche';
  meta();climax(c);REV.justRevealed=true;setTimeout(()=>REV.justRevealed=false,700);
  const p=$('reveal').querySelector('.pips');if(p)p.outerHTML=pips();
}
function meta(){const {c,isNew,n}=REV.pull[REV.i],R=RAR[c.t];$('rmeta').innerHTML=`<span class="badge" style="--bc:${R.c}">${gemHTML(c.t,'s')}${R.k}</span><span>${esc(c.name)}</span>${isNew?'<span class="new stamp">NOUVEAU</span>':`<span class="mute small">doublon ×${n}</span>`}<span class="mute"><span class="ess"></span> +${Math.round(R.ess*(1+bonusOf('hexi')*.02))}</span>`}
function climax(c){
  const R=RAR[c.t],f=$('flipper');if(!f)return;sfx(rs(c.t));
  if(c.t<3)return;
  const b=f.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
  setTimeout(()=>burst(cx,cy,R.c,Math.min(120,c.t*14),c.t*55+60),180);
  if(c.t<4)return;
  haptic(c.t>=6?[80,40,80,40,200]:c.t>=5?[60,40,120]:[60,30,60]);
  shake(c.t>=6?3:c.t>=5?2:1);
  const fl=document.createElement('div');fl.className='flash';fl.style.background=`radial-gradient(circle,#fff,${R.c} 30%,transparent 75%)`;$('reveal').appendChild(fl);
  for(let k=0;k<(c.t>=6?3:c.t>=5?2:1);k++){const w=document.createElement('div');w.className='wave';w.style.setProperty('--wc',R.c);w.style.left=cx+'px';w.style.top=cy+'px';w.style.animationDelay=k*.18+'s';document.body.appendChild(w);setTimeout(()=>w.remove(),1600)}
  $('rays').classList.add('on');
  $('banner').innerHTML=`<div class="bn" style="--bc:${R.c}">${gemHTML(c.t,'b')}<b>${R.k.toUpperCase()}</b>${c.t>=6?'<small>Une des cartes les plus rares du jeu</small>':''}</div>`;
  if(c.t>=5){confetti(R.c,c.t>=6?140:70);setTimeout(()=>burst(cx,cy,'#ffffff',40,260),500)}
  if(c.t>=6){const s=$('rbs');s.style.backgroundImage=`url(${splash(c)})`;s.classList.add('on')}
}
function confetti(col,n){
  if(reduced())return;const box=document.createElement('div');box.className='confetti';
  for(let i=0;i<n;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'vw';p.style.background=Math.random()<.4?col:pick(['#f0e6d2','#c8aa6e','#fff',col]);p.style.animationDuration=1.6+Math.random()*1.6+'s';p.style.animationDelay=Math.random()*.5+'s';p.style.setProperty('--r',(Math.random()*720-360)+'deg');p.style.setProperty('--x',(Math.random()*120-60)+'px');box.appendChild(p)}
  document.body.appendChild(box);setTimeout(()=>box.remove(),4000);
}
function tap(){
  if(REV.busy||REV.multi)return;
  if(REV.state==='down'){startCharge();REV.auto=true;return}
  if(REV.i>=REV.pull.length-1){revealAll();return}
  REV.busy=true;$('flipper').classList.add('out');sfx('flip');
  setTimeout(()=>{REV.busy=false;REV.i++;revealOne()},reduced()?0:230);
}
let DESC=null;
const loadDesc=()=>DESC?Promise.resolve(DESC):fetch('desc.json?v='+VER).then(r=>r.json()).then(d=>DESC=d).catch(()=>DESC={});
const WEAK={Assassin:['Tank','Mage'],Mage:['Assassin','Marksman'],Marksman:['Assassin','Fighter'],Fighter:['Marksman','Assassin'],Tank:['Mage','Fighter'],Support:['Fighter','Mage']};
function ficheHTML(c){
  const ch=champ(c),R=RAR[c.t],p=power(c),cl=cls(c),lines=c.lines.map(l=>LINES[l]).filter(Boolean);
  const hp=p*2+20,qd=Math.round(p*.45/10)*10,rd=Math.round(p*1.3/10)*10,desc=(DESC&&DESC[c.id])||ch.blurb||'';
  const cost=n=>`<span class="cost">${'<i></i>'.repeat(n)}</span>`;
  return `<div class="fiche" style="--fc:${R.c}">
   <div class="fh"><div><span class="fstage">${c.t===0?'Classique':'Skin'} · ${esc(TAGFR[cl])}</span><h2>${esc(c.name)}</h2></div><div class="fpv"><small>PV</small><b>${hp}</b></div></div>
   <div class="fmeta"><span class="ic">${ART.crest(region(c))}</span>${esc(region(c))} · ${esc(ch.title)}</div>
   ${ch.passive?`<div class="fab"><span class="ftag">Talent</span><b>${esc(ch.passive)}</b><p>${esc(ch.name)} gagne +${Math.round(p/8)} % de puissance quand il joue à son poste principal.</p></div>`:''}
   ${ch.spells?`<div class="fat">${cost(1)}<b>${esc(ch.spells[0])}</b><span class="dmg">${qd}</span></div>
   <div class="fat">${cost(3)}<b>${esc(ch.spells[3])}</b><span class="dmg">${rd}${c.t>=4?'+':''}</span></div>${c.t>=4?`<p class="fnote">Ultime en Arène : ×${c.t>=5?'2,2':'1,8'} sur sa voie, une fois par match.</p>`:''}`:''}
   <div class="fwr"><div><small>Faiblesse</small>${esc(TAGFR[WEAK[cl][0]])} ×2</div><div><small>Résistance</small>${esc(TAGFR[WEAK[cl][1]])} −20</div><div><small>Postes</small>${lanesOf(c).map(i=>LANES[i]).join(' · ')}</div></div>
   ${desc?`<p class="flavor">${esc(desc.length>320?desc.slice(0,desc.lastIndexOf(' ',317))+'…':desc)}</p>`:''}
   <div class="ffoot"><span>${gemHTML(c.t,'xs')}${R.k}</span><span>${String(BYREG[champ(c).r].indexOf(c)+1).padStart(3,'0')}/${BYREG[champ(c).r].length}</span>${lines.length?`<span>${esc(lines[0])}</span>`:''}<span>Illus. Riot Games</span></div>
  </div>`;
}
function zoomIn(){
  const {c,isNew,n}=REV.pull[REV.i];
  const z=document.createElement('div');z.className='zoomov';z.id='zoomov';
  const draw=()=>{z.innerHTML=`<div class="zcard">${cardHTML(c,{eager:1,live:1})}</div><div class="zinfo">${ficheHTML(c)}<p class="small mute" style="margin-top:8px">${isNew?'Nouvelle carte !':'Exemplaires : '+n}</p></div>`};
  draw();$('reveal').appendChild(z);$('reveal').classList.add('zoomed');sfx('click');haptic(15);
  if(!DESC)loadDesc().then(()=>{if(z.isConnected)draw()});
}
function zoomOut(){const z=$('zoomov');if(z)z.remove();$('reveal').classList.remove('zoomed')}
function revealAll(){
  const {pull}=REV;REV.multi=true;$('reveal').classList.remove('tension');
  const tot=pull.reduce((a,{c})=>a+Math.round(RAR[c.t].ess*(1+bonusOf('hexi')*.02)),0),news=pull.filter(p=>p.isNew).length;
  const sorted=[...pull].sort((a,b)=>b.c.t-a.c.t||b.isNew-a.isNew);
  let list=pull.length>18?sorted.slice(0,18):pull;
  const best=sorted[0],bc=best.c;
  $('reveal').innerHTML=`<div class="rays ${bc.t>=4?'on':''}" style="--rc:${RAR[bc.t].c}"></div><div class="count"><span>${pull.length>6?`${pull.length/6} boosters ouverts`:'Ton booster'}</span></div>
  ${bc.t>=4&&pull.length>6?`<div class="mvp"><div class="mvpc">${cardHTML(bc,{live:1,cls:'g'+bc.t})}</div><div><span class="mute small">Meilleure carte</span><h2>${esc(bc.name)}</h2><span class="badge" style="--bc:${RAR[bc.t].c}">${gemHTML(bc.t,'s')}${RAR[bc.t].k}</span></div></div>`:''}
  <div class="grid6${list.length>6?' many':''}">${list.map(({c,isNew},k)=>`<div class="pop" style="animation-delay:${k*70}ms">${cardHTML(c,{cls:'g'+(c.t>=3?c.t:0)})}${isNew?'<div style="text-align:center;margin-top:4px"><span class="new">NOUVEAU</span></div>':''}</div>`).join('')}</div>
  ${list.length<pull.length?`<p class="mute small">Meilleures cartes affichées · ${pull.length} cartes au total · ${[8,7,6,5,4,3].map(t=>{const k=pull.filter(p=>p.c.t===t).length;return k?`${k} ${RAR[t].k}`:''}).filter(Boolean).join(' · ')}</p>`:''}
  <div class="rmeta"><span><span class="ess"></span> +<b class="countup" data-to="${tot}">0</b> Essence bleue</span><span class="new">${news} nouvelle${news>1?'s':''}</span></div>
  <div class="row" style="justify-content:center"><button class="gold" id="rDone">Terminer</button>${energy()?`<button class="gold big" id="rAgain">Rouvrir · ${energy()} ⚡</button>`:''}</div>`;
  if(pull.length>6||REV.i===0)sfx(rs(bc.t));
  if(pull.length>6&&bc.t>=5){confetti(RAR[bc.t].c,90);shake(2);haptic([60,40,120])}
  const cu=$('reveal').querySelector('.countup');if(cu){const to=+cu.dataset.to,t0=performance.now();const f=now=>{const k=Math.min(1,(now-t0)/900);cu.textContent=fmt(to*k*(2-k));if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
  $('reveal').querySelectorAll('.card').forEach(tilt);
  $('reveal').querySelector('.grid6').onclick=e=>{const el=e.target.closest('.card[data-id]');if(el){const c=BYID[+el.dataset.id];loadDesc().then(()=>{openModal(`<div class="detail"><div>${cardHTML(c,{eager:1,live:1})}</div><div>${ficheHTML(c)}</div></div>`,1);tilt($('mbox').querySelector('.card'))})}};
  $('rDone').onclick=endReveal;if($('rAgain'))$('rAgain').onclick=()=>{endReveal();setTimeout(()=>openPacks(1),50)};
}
function endReveal(){$('reveal').classList.remove('on','tension');$('reveal').innerHTML='';document.body.style.overflow='';checkUnlocks();rerender();setTimeout(flushUnlocks,300)}

/* ================= COLLECTION ================= */
/* ---- paliers de collection ---- */
const MS=[{p:25,t:'300 Essence · +3 énergie',f:()=>{st.ess+=300;st.bonus+=3}},{p:50,t:'800 Essence · Booster Mythique garanti',f:()=>{st.ess+=800;st.forceMyth=1;st.bonus+=1}},{p:75,t:'2 000 Essence · +10 énergie',f:()=>{st.ess+=2000;st.bonus+=10}},{p:100,t:'5 000 Essence · +15 énergie · Couronne de maître',f:()=>{st.ess+=5000;st.bonus+=15}}];
const msState=(ri,k)=>{st.ms=st.ms||{};const L=BYREG[ri],h=L.filter(owned).length;return st.ms[`r${ri}-${MS[k].p}`]?'done':h/L.length*100>=MS[k].p?'ready':'lock'};
const master=ri=>!!(st.ms&&st.ms[`r${ri}-100`]);
const msReady=()=>REG.some((_,ri)=>MS.some((m,k)=>msState(ri,k)==='ready'));
function msHTML(ri){return `<div class="chests">${MS.map((m,k)=>{const s=msState(ri,k);return `<button class="chest ${s}" data-ms="${ri}-${k}" ${s!=='ready'?'disabled':''} title="${m.t}"><i></i><b>${m.p} %</b><small>${s==='done'?'Récupéré':s==='ready'?'Ouvrir !':m.t}</small></button>`}).join('')}</div>`}
function claimMs(ri,k,btn){
  if(msState(ri,k)!=='ready')return;st.ms[`r${ri}-${MS[k].p}`]=1;MS[k].f();save();
  sfx(k>=2?'r4':'r3');haptic([40,30,80]);const b=btn.getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/2,'#f0e6d2',50,180);if(k>=1)confetti('#c8aa6e',60);
  toast(`${REG[ri]} ${MS[k].p} % : ${MS[k].t} !`);rerender();
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-ms]');if(b){const [ri,k]=b.dataset.ms.split('-').map(Number);claimMs(ri,k,b)}});

let CV={mode:'reg',sel:null,rar:'all',own:'all',q:'',lim:120};
const sic=r=>`<span class="sic" style="background:linear-gradient(135deg,${ART.colors(r).bg[0]},${ART.colors(r).bg[1]})">${ART.crest(r)}</span>`;
VIEWS.collection=()=>{
  const tot=cntTotal();
  if(CV.sel===null){
    const lines=Object.keys(BYLINE).filter(k=>BYLINE[k].length>=4).sort((a,b)=>BYLINE[b].length-BYLINE[a].length);
    const items=CV.mode==='reg'?REG.map((r,i)=>({k:'r'+i,n:r,ic:sic(r),list:BYREG[i]})):lines.map(k=>({k:'l'+k,n:LINES[k],ic:`<img src="${img(BYLINE[k][0])}" alt="" loading="lazy">`,list:BYLINE[k]}));
    $('app').innerHTML=`<div class="view-head"><div><h1>Ta <em>collection</em></h1><p>${fmt(tot)} / ${fmt(CARDS.length)} cartes différentes · ${(Math.round(tot/CARDS.length*1000)/10).toLocaleString('fr-FR')} % du jeu</p></div>
    <div class="ctabs"><button class="ghost" aria-pressed="${CV.mode==='reg'}" data-m="reg">Extensions</button><button class="ghost" aria-pressed="${CV.mode==='line'}" data-m="line">Lignes de skins</button></div></div>
    <div class="vitrine panel"><div><span class="fstage">Ta vitrine</span><h3>Tes 3 cartes préférées</h3><p class="small mute">Elles s'affichent à côté de ton pseudo dans le classement. Ouvre une carte et clique sur « Mettre en vitrine ».</p></div><div class="vslots">${[0,1,2].map(i=>{const id=(st.vitrine||[])[i],c=id&&BYID[id];return c&&owned(c)?cardHTML(c,{live:1}):'<div class="vempty">☆</div>'}).join('')}</div></div>
    <div class="rarbar">${RAR.map((R,t)=>{const all=CARDS.filter(c=>c.t===t).length,h=CARDS.filter(c=>c.t===t&&owned(c)).length;return `<div><span class="badge" style="--bc:${R.c}">${gemHTML(t,'s')}${R.k}</span><b>${h}</b><span class="mute small">/ ${all}</span></div>`}).join('')}</div>
    <div class="setlist">${items.map(it=>{const h=it.list.filter(owned).length,rdy=it.k[0]==='r'&&MS.some((m,k)=>msState(+it.k.slice(1),k)==='ready');return `<button data-k="${it.k}" class="${rdy?'rdy':''}">${it.ic}<div><b>${esc(it.n)}${it.k[0]==='r'&&master(+it.k.slice(1))?' <i class="crown" title="Maître de région">♛</i>':''}${rdy?' <span class="new">COFFRE</span>':''}</b><div class="small mute">${h} / ${it.list.length}${h===it.list.length?' · ✔ Complet':''}</div><div class="bar"><i style="width:${h/it.list.length*100}%"></i></div></div></button>`}).join('')}</div>`;
    $('app').querySelector('.ctabs').onclick=e=>{const b=e.target.closest('[data-m]');if(b){CV.mode=b.dataset.m;rerender()}};
    $('app').querySelector('.setlist').onclick=e=>{const b=e.target.closest('[data-k]');if(b){CV.sel=b.dataset.k;CV.lim=120;rerender();window.scrollTo(0,0)}};
    return;
  }
  const isReg=CV.sel[0]==='r',key=CV.sel.slice(1);
  const base=isReg?BYREG[+key]:BYLINE[key],name=isReg?REG[+key]:LINES[key];
  const q=CV.q.trim().toLowerCase();
  const list=base.filter(c=>(CV.rar==='all'||c.t==+CV.rar)&&(CV.own==='all'||(CV.own==='yes'?owned(c):!owned(c)))&&(!q||c.name.toLowerCase().includes(q)||champ(c).name.toLowerCase().includes(q)));
  const h=base.filter(owned).length;
  $('app').innerHTML=`<div class="view-head"><div><button class="ghost" id="back" style="min-height:36px;margin-bottom:12px">← Toutes les ${isReg?'extensions':'lignes'}</button><div class="row" style="gap:14px">${isReg?sic(name).replace('class="sic"','class="sic big"'):''}<h1>${esc(name)}</h1></div><p>${h} / ${base.length} cartes</p></div><div style="width:min(320px,100%)"><div class="bar"><i style="width:${h/base.length*100}%"></i></div></div></div>
  ${isReg?msHTML(+key):''}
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
function synergies(cards,team){
  const out=[];cards=cards.filter(Boolean);
  const rc={};cards.forEach(c=>rc[region(c)]=(rc[region(c)]||0)+1);
  const [br,bn]=Object.entries(rc).sort((a,b)=>b[1]-a[1])[0]||['',0];
  out.push({on:bn>=3,t:bn>=5?`5 × ${br} +12 %`:bn>=3?`3 × ${br} +6 %`:'3 même région +6 %',v:bn>=5?.12:bn>=3?.06:0});
  const lc={};cards.forEach(c=>c.lines.forEach(l=>lc[l]=(lc[l]||0)+1));
  const [bl,ln]=Object.entries(lc).sort((a,b)=>b[1]-a[1])[0]||['',0];
  out.push({on:ln>=2,t:ln>=2?`${ln} × ${LINES[bl]} +${Math.min(ln*3,15)} %`:'2 même ligne de skins +6 %',v:ln>=2?Math.min(ln*.03,.15):0});
  const main=cards.filter(c=>{const tl=TAGL[cls(c)];return tl&&tl.includes(team.indexOf(c.id))}).length;
  out.push({on:main>=3,t:`${main}/5 au poste principal +${main*2} %`,v:main*.02});
  const g=bonusOf('givre');if(g)out.push({on:true,t:`${ART.SP.givre.name} +${g} %`,v:g*.01});
  return out;
}
const teamCards=()=>st.team.map(id=>id&&BYID[id]&&owned(BYID[id])?BYID[id]:null);
function autoTeam(){
  const used=new Set(),team=[0,0,0,0,0];
  const mine=CARDS.filter(owned).sort((a,b)=>power(b)-power(a));
  for(const l of [3,4,2,1,0]){const c=mine.find(c=>!used.has(c.ch)&&lanesOf(c).includes(l));if(c){team[l]=c.id;used.add(c.ch)}}
  st.team=team;save();
}
function foeCard(l,s,used,max){
  const want=40+s*1.85+rnd(-9,9);let t=0;for(let k=0;k<6;k++)if(RAR[k].p<=want-2)t=k;if(max!=null)t=Math.min(t,max);
  let pool=CARDS.filter(c=>c.t===t&&!used.has(c.ch)&&lanesOf(c).includes(l));
  if(!pool.length)pool=CARDS.filter(c=>!used.has(c.ch)&&lanesOf(c).includes(l));
  const c=pick(pool);used.add(c.ch);return c;
}
const foeTeam=s=>{const used=new Set();return [0,1,2,3,4].map(l=>foeCard(l,s,used))};

const TAC={
  gank:{n:'Gank',ic:'⚔',ph:[0,1],d:l=>`+35 % sur ${LANES[l]} cette phase. Ton jungler quitte sa voie (-20 %).`},
  drake:{n:'Dragon',ic:'🐉',ph:[0,1,2],d:()=>'Duel Jungle + Support. Gagné : +8 % à ton équipe jusqu\'à la fin.'},
  herald:{n:'Héraut',ic:'◈',ph:[0,1],d:()=>'Dégâts aux tours ×2 sur ta meilleure voie cette phase.'},
  ward:{n:'Contrôle de vision',ic:'◉',ph:[0,1,2,3,4],d:()=>"Annule la tactique adverse cette phase."},
  farm:{n:'Farm tranquille',ic:'✦',ph:[0,1],d:()=>"+1 200 or. Tu infliges et subis 30 % de dégâts en moins."},
  invade:{n:'Invade',ic:'➹',ph:[0],d:()=>"Duel de junglers. Gagné : +700 or et jungler adverse à -25 %."},
  split:{n:'Split push',ic:'⇢',ph:[1,2,3,4],d:()=>'Ta meilleure voie inflige +70 % aux tours, les autres -15 %.'},
  tf:{n:'Teamfight',ic:'✸',ph:[1,2,3,4],d:()=>"Combat à 5 (Tanks ×1,25). Le gagnant frappe le Nexus (-22)."},
  baron:{n:'Baron Nashor',ic:'♛',ph:[2,3,4],d:()=>"Duel d'équipe. Gagné : +25 % jusqu'à la fin. Perdu : l'adversaire +10 %."},
  def:{n:'Défendre la base',ic:'⛨',ph:[1,2,3,4],d:()=>"Dégâts subis divisés par deux cette phase."}
};
const hand=ph=>shuffle(Object.keys(TAC).filter(k=>TAC[k].ph.includes(ph))).slice(0,3).map(k=>({k,l:k==='gank'?pick([0,2,3]):null}));

let MATCH=null;
function newMatch(){MATCH={stage:'ban',s:st.rank.s,me:teamCards(),foe:foeTeam(st.rank.s),name:pick(FOES),ph:0,hp:[100,100],tw:[[100,100,100,100,100],[100,100,100,100,100]],gold:[0,0],perm:[0,0],ult:false,hand:hand(0),log:[],ban:null}}
const goldM=g=>1+g/20000;
function lanePow(side,i,ph){const M=MATCH,c=side?M.foe[i]:M.me[i];return power(c)*PHM[cls(c)][Math.min(ph,2)]*(1+(side?M.foeSyn:M.mySyn)+M.perm[side])*goldM(M.gold[side])}
VIEWS.arena=()=>{
  regen();
  if(MATCH)return renderMatch();
  if(!st.team.some(Boolean)&&CARDS.some(owned))autoTeam();
  const s=st.rank.s,ti=tierOf(s),need=needLP(s),tc=teamCards(),full=tc.every(Boolean);
  const syn=synergies(tc,st.team),bonus=syn.reduce((a,x)=>a+x.v,0),tp=tc.reduce((a,c)=>a+(c?power(c):0),0);
  const blocked=st.rank.lp>=need&&!tierDone(ti);
  $('app').innerHTML=`<div class="view-head"><div><h1>L'<em>Arène</em> classée</h1><p>Bannis un adversaire, choisis une tactique à chaque phase, déclenche ton Ultime et détruis le Nexus. Les Assassins dominent tôt, les Tireurs tard : compose en conséquence.</p></div></div>
  <section class="arena">
    <div class="panel rankcard">
      <div class="emb">${emblem(ti)}</div>
      <h2>${rankLabel(s)}</h2>
      ${need<Infinity?`<div class="bar" style="width:100%"><i style="width:${Math.min(100,st.rank.lp/need*100)}%"></i></div><p class="small"><b>${st.rank.lp}</b> / ${need} LP${st.rank.streak>1?` · 🔥 ${st.rank.streak} victoires d'affilée`:''}</p>`:`<p class="small"><b>${st.rank.lp}</b> LP</p>`}
      ${blocked?`<p class="pinned small">Promotion bloquée : termine les <a href="#missions" style="color:var(--gold2)">missions ${esc(TIERS[ti].n)}</a>.</p>`:''}
      <div class="ladder">${Array.from({length:31},(_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div>
      <p class="small mute">Meilleur rang : ${rankLabel(st.rank.peak)} · ${st.stats.wins} V / ${st.stats.games-st.stats.wins} D</p>
      <div class="row" style="justify-content:center"><span class="pill"><span class="ticket"></span>${st.tk}/${MAXT} tickets</span><span class="small mute" id="tkNext"></span></div>
      <details class="small" style="text-align:left;width:100%"><summary class="mute" style="cursor:pointer">Règles du match</summary><ul class="rules">
        <li>Chaque voie a une tour (100 PV). Les dégâts au-delà passent sur le Nexus (100 PV).</li>
        <li>5 phases au maximum. À chaque phase, tu choisis 1 tactique sur 3 et l'adversaire en joue une aussi.</li>
        <li>La force des classes change avec la phase : Assassin ↑ tôt, Mage ↑ au milieu, Tireur et Tank ↑ tard.</li>
        <li>Chaque voie gagnée rapporte 300 or, et l'or renforce toute l'équipe.</li>
        <li>Les Légendaires et mieux ont une Ultime (×1,8, ou ×2,2 pour une Mythique+), utilisable une fois.</li>
        <li>Si aucun Nexus ne tombe, le Nexus le plus en forme gagne après la mort subite.</li>
      </ul></details>
    </div>
    <div class="panel">
      <div class="row" style="justify-content:space-between"><h2>Ton équipe</h2><div class="row"><span class="pill">⚔ ${Math.round(tp*(1+bonus))}</span><button class="ghost" id="auto">Équipe auto</button></div></div>
      <div class="team nozoom" style="margin-top:14px">${LANES.map((L,i)=>`<div class="slot"><span class="lane">${L}</span>${tc[i]?`<div data-slot="${i}">${cardHTML(tc[i])}<div class="small mute">${TAGFR[cls(tc[i])]} ${PHM[cls(tc[i])].map(x=>x>1.04?'↑':x<.96?'↓':'·').join('')}</div></div>`:`<div class="empty" data-slot="${i}">+</div>`}</div>`).join('')}</div>
      <div class="syn">${syn.map(x=>`<span class="${x.on?'':'off'}">${esc(x.t)}</span>`).join('')}</div>
      <button class="gold big" id="play" style="width:100%" ${!full||st.tk<1?'disabled':''}>${!full?'Complète ton équipe':st.tk<1?'Plus de tickets':'Trouver une partie classée'}</button>
    </div>
  </section>
  ${SB?`<section class="panel" style="margin-top:24px" id="board"><div class="row" style="justify-content:space-between"><h2>Classement</h2><div class="tabs2" id="btabs"><button aria-pressed="${BT==='rang'}" data-bt="rang">Arène</button><button aria-pressed="${BT==='cartes'}" data-bt="cartes">Collection</button></div></div><p class="small mute" style="margin:4px 0 10px">Clique sur un joueur pour voir sa vitrine et défier son équipe en duel amical.</p><div id="blist" class="blist"><p class="mute small">Chargement…</p></div>${USER?'':`<p class="small mute" style="margin-top:10px">Crée un compte pour apparaître dans le classement.</p>`}</section>`:''}`;
  if(SB)board();
  $('auto').onclick=()=>{autoTeam();sfx('click');rerender()};
  $('app').querySelector('.team').onclick=e=>{const sl=e.target.closest('[data-slot]');if(sl)pickFor(+sl.dataset.slot)};
  $('play').onclick=()=>{regen();if(st.tk<1)return;if(st.tk>=MAXT)st.tkT=Date.now();st.tk--;save();newMatch();sfx('r2');rerender();window.scrollTo(0,0)};
  tickTk();
};
let BT='rang',BOARD=null;
async function board(force){
  if(!BOARD||force){const {data,error}=await SB.rpc('classement');if(error){const l=$('blist');if(l)l.innerHTML='<p class="mute small">Classement indisponible.</p>';return}BOARD=data||[];setTimeout(()=>BOARD=null,60000)}
  const l=$('blist');if(!l)return;
  const rows=[...BOARD].sort((a,b)=>BT==='rang'?(b.rang-a.rang||b.lp-a.lp):(b.cartes-a.cartes)).slice(0,50);
  const me=USER&&pseudoOf(USER);
  l.innerHTML=rows.length?rows.map((r,i)=>`<div class="brow ${r.pseudo===me?'me':''}" data-pl="${esc(r.pseudo)}" tabindex="0" role="button"><span class="bpos ${i<3?'top'+i:''}">${i+1}</span><span class="bemb">${emblem(tierOf(r.rang))}</span><b>${esc(r.pseudo)}</b><span class="bvit">${(r.vitrine||[]).slice(0,3).map(id=>BYID[id]?`<img src="${img(BYID[id])}" alt="" class="t${BYID[id].t}">`:'').join('')}</span><span class="mute small">${rankLabel(r.rang)} · ${r.lp} LP</span><span class="bval">${BT==='rang'?r.victoires+' V':fmt(r.cartes)+' cartes'}</span></div>`).join(''):'<p class="mute small">Personne encore… sois le premier !</p>';
  l.onclick=e=>{const b=e.target.closest('[data-pl]');if(b)profile(BOARD.find(r=>r.pseudo===b.dataset.pl))};
  const t=$('btabs');if(t)t.onclick=e=>{const b=e.target.closest('[data-bt]');if(b){BT=b.dataset.bt;t.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));board()}};
}
function profile(r){
  if(!r)return;const ti=tierOf(r.rang),v=(r.vitrine||[]).map(id=>BYID[id]).filter(Boolean);
  openModal(`<div class="prof"><div class="pemb">${emblem(ti)}</div><div><span class="fstage">Invocateur</span><h2>${esc(r.pseudo)}</h2><p>${rankLabel(r.rang)} · ${r.lp} LP</p>
  <div class="pstats"><div><b>${fmt(r.cartes)}</b><small>cartes</small></div><div><b>${(Math.round(r.cartes/CARDS.length*1000)/10).toLocaleString('fr-FR')} %</b><small>du jeu</small></div><div><b>${r.victoires}</b><small>victoires</small></div></div></div></div>
  ${duelHTML(r)}${r.succes!=null?`<p class="small mute" style="margin-top:10px">🏅 ${r.succes} succès débloqués sur ${ACH.length}</p>`:''}
  <h3 style="margin:18px 0 10px">Vitrine</h3><div class="vslots big nozoom">${v.length?v.map(c=>cardHTML(c,{live:1,eager:1})).join(''):`<p class="mute small">${r.vitrine?'Aucune carte en vitrine pour l\'instant.':'Les vitrines des joueurs arrivent très bientôt.'}</p>`}</div>`,1);
  $('mbox').querySelectorAll('.card').forEach(tilt);
  if($('duelGo'))$('duelGo').onclick=()=>startDuel(r);
}
const DUELMAX=3;
const duelTeam=r=>Array.isArray(r.equipe)&&r.equipe.length===5&&r.equipe.every(id=>BYID[id])?r.equipe.map(id=>BYID[id]):null;
function duelHTML(r){
  const me=USER&&pseudoOf(USER);if(r.pseudo===me)return '';
  if(r.equipe===undefined)return `<p class="small mute" style="margin-top:12px">⚔ Les duels contre les équipes des joueurs arrivent très bientôt.</p>`;
  const T=duelTeam(r);if(!T)return `<p class="small mute" style="margin-top:12px">⚔ Ce joueur n'a pas encore d'équipe complète.</p>`;
  const d=today(),left=DUELMAX-(st.duelD&&st.duelD.day===d?st.duelD.n:0);
  return `<div class="duelbox"><div class="dteam">${T.map(c=>`<img src="${img(c)}" alt="${esc(c.name)}" title="${esc(c.name)}" class="t${c.t}">`).join('')}</div><button class="gold" id="duelGo">⚔ Défier son équipe</button><small class="mute">Duel amical : pas de LP en jeu. ${left>0?`+150 Essence par victoire (encore ${left} aujourd'hui)`:"Récompenses du jour déjà gagnées, mais tu peux rejouer pour l'honneur"}.</small></div>`;
}
function startDuel(r){
  const T=duelTeam(r);if(!T)return;
  if(MATCH){toast('Termine ton match en cours d\'abord.');return}
  if(!teamCards().every(Boolean)){closeModal();toast('Complète ton équipe de 5 pour défier quelqu\'un.');go('arena');return}
  newMatch();Object.assign(MATCH,{foe:T.slice(),name:r.pseudo,duel:r.pseudo,s:Math.max(r.rang||0,8)});
  closeModal();sfx('r2');go('arena');window.scrollTo(0,0);
}
function tickTk(){const t=$('tkNext');if(t)t.textContent=st.tk<MAXT?`+1 dans ${mmss(tReg()-(Date.now()-st.tkT))}`:''}
function pickFor(l){
  const cur=st.team[l],usedCh=new Set(st.team.filter((id,i)=>id&&i!==l).map(id=>BYID[id]&&BYID[id].ch));
  const opts=CARDS.filter(c=>owned(c)&&lanesOf(c).includes(l)&&!usedCh.has(c.ch)).sort((a,b)=>power(b)-power(a));
  openModal(`<h2>Choisis ton ${LANES[l]}</h2><p class="mute small" style="margin-top:6px">${opts.length} cartes éligibles · un champion par équipe · ↑↓ = force tôt / milieu / tard</p>
  <input id="pq" type="search" placeholder="Filtrer…" style="width:100%;margin-top:12px">
  <div class="picker nozoom" id="pick">${opts.slice(0,200).map(c=>`<div data-p="${c.id}" class="${c.id===cur?'sel':''}">${cardHTML(c)}<div class="small mute" style="text-align:center">${TAGFR[cls(c)]} ${PHM[cls(c)].map(x=>x>1.04?'↑':x<.96?'↓':'·').join('')}</div></div>`).join('')||'<p class="mute">Aucune carte possédée pour ce poste. Ouvre des boosters !</p>'}</div>`,1);
  $('pick').onclick=e=>{const p=e.target.closest('[data-p]');if(p){st.team[l]=+p.dataset.p;save();closeModal();rerender()}};
  $('pq').oninput=e=>{const q=e.target.value.toLowerCase();$('pick').querySelectorAll('[data-p]').forEach(d=>{const c=BYID[+d.dataset.p];d.style.display=(c.name+' '+champ(c).name).toLowerCase().includes(q)?'':'none'})};
}
const mini=(c,foe)=>`<div class="mini ${foe?'foe':''} t${c.t}"><img src="${img(c)}" alt=""><div><b>${esc(champ(c).name)}</b><span>${gemHTML(c.t,'xs')}${esc(c.name)}</span></div></div>`;
function renderMatch(){
  const M=MATCH;
  if(M.stage==='ban'){
    $('app').innerHTML=`<div class="matchwrap"><div class="vsbar"><div><b>Toi</b><span class="mute small">${rankLabel(M.s)}</span></div><div class="vs"><span class="phase">Draft</span></div><div style="text-align:right"><b>${esc(M.name)}</b><span class="mute small">${rankLabel(M.s)}</span></div></div>
    <h2 style="text-align:center;margin:18px 0 6px">Phase de ban</h2><p class="mute" style="text-align:center">Clique sur un champion adverse pour le bannir : il sera remplacé par une carte plus faible.</p>
    <div class="banrow nozoom">${M.foe.map((c,i)=>`<div class="banc" data-b="${i}"><span class="lane">${LANES[i]}</span>${cardHTML(c)}<span class="small mute">${TAGFR[cls(c)]} ${PHM[cls(c)].map(x=>x>1.04?'↑':x<.96?'↓':'·').join('')}</span></div>`).join('')}</div>
    <div class="row" style="justify-content:center;margin-top:16px"><button class="ghost" id="noban">Ne rien bannir</button></div></div>`;
    $('app').querySelector('.banrow').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;const i=+b.dataset.b,used=new Set(M.foe.map(c=>c.ch));const old=M.foe[i];M.foe[i]=foeCard(i,Math.max(0,M.s-10),used,Math.max(0,old.t-1));M.ban=old;sfx('hit');startGame()};
    $('noban').onclick=startGame;return;
  }
  const ph=Math.min(M.ph,4),p=Math.min(ph,2);
  const u=ultOf(M);
  const arrow=m=>m>1.02?'<span class="up">▲</span>':m<.98?'<span class="dn">▼</span>':'<span class="mute">•</span>';
  $('app').innerHTML=`<div class="matchwrap">
   <div class="vsbar"><div><b>Toi</b><div class="nex"><i style="width:${Math.max(0,M.hp[0])}%"></i></div><span class="small">Nexus <b>${Math.max(0,Math.round(M.hp[0]))}</b> · <span class="goldtxt">${fmt(M.gold[0])} or</span>${M.perm[0]?` · <span class="up">+${Math.round(M.perm[0]*100)} %</span>`:''}</span></div>
   <div class="vs"><span class="phase">${PHN[ph]}</span><span class="clock">${PHT[ph]}</span><span class="dots">${[0,1,2,3,4].map(i=>`<i class="${i<ph?'on':i===ph?'cur':''}"></i>`).join('')}</span></div>
   <div style="text-align:right"><b>${esc(M.name)}</b><div class="nex foe"><i style="width:${Math.max(0,M.hp[1])}%"></i></div><span class="small">${M.perm[1]?`<span class="up">+${Math.round(M.perm[1]*100)} %</span> · `:''}<span class="goldtxt">${fmt(M.gold[1])} or</span> · Nexus <b>${Math.max(0,Math.round(M.hp[1]))}</b></span></div></div>
   <div class="lanes">${LANES.map((L,i)=>{const a=M.me[i],b=M.foe[i];return `<div class="lane-r" id="ln${i}">
     ${mini(a,0)}<div class="lp"><b>${Math.round(lanePow(0,i,ph))}</b>${arrow(PHM[cls(a)][p])}</div>
     <div class="tw"><div class="twb"><i style="width:${M.tw[0][i]}%"></i></div><span>${L}</span><div class="twb foe"><i style="width:${M.tw[1][i]}%"></i></div></div>
     <div class="lp r">${arrow(PHM[cls(b)][p])}<b>${Math.round(lanePow(1,i,ph))}</b></div>${mini(b,1)}</div>`}).join('')}</div>
   ${M.stage==='pick'?`<h3 class="tach">Ta tactique pour la ${PHN[ph].toLowerCase()}</h3>
   <div class="tactics">${M.hand.map((h,k)=>`<button class="tac" data-t="${k}"><i>${TAC[h.k].ic}</i><b>${TAC[h.k].n}${h.l!=null?' '+LANES[h.l]:''}</b><span>${TAC[h.k].d(h.l)}</span></button>`).join('')}</div>
   ${u?`<label class="ultbtn ${M.ult?'used':''}"><input type="checkbox" id="ultc" ${M.ult?'disabled':''}><span><b>Ultime · ${esc(champ(u.c).name)}</b> ${M.ult?'(déjà utilisée)':`×${u.c.t>=5?'2,2':'1,8'} sur ${LANES[u.i]} pendant cette phase`}</span></label>`:'<p class="small mute" style="text-align:center">Aucune Légendaire dans ton équipe : pas d\'Ultime.</p>'}`:''}
   ${M.stage==='resolving'?`<h3 class="tach pulse">Combat en cours…</h3>`:''}
   ${M.stage==='end'?endHTML():''}
   <div class="log" id="log">${M.log.slice(-8).map(l=>`<div>${l}</div>`).join('')}</div></div>`;
  if(M.stage==='pick')$('app').querySelector('.tactics').onclick=e=>{const b=e.target.closest('[data-t]');if(b){M.ultNow=!!($('ultc')&&$('ultc').checked);sfx('click');resolvePhase(M.hand[+b.dataset.t])}};
  if(M.stage==='end')$('again').onclick=()=>{MATCH=null;rerender()};
}
const ultOf=M=>M.me.map((c,i)=>({c,i})).filter(x=>x.c.t>=4).sort((a,b)=>b.c.t-a.c.t)[0];
function startGame(){const M=MATCH;M.mySyn=synergies(M.me,st.team).reduce((a,x)=>a+x.v,0);M.foeSyn=M.duel?synergies(M.foe,M.foe.map(c=>c.id)).reduce((a,x)=>a+x.v,0):rnd(0,.1)+Math.min(.12,M.s*.004);M.stage='pick';M.log.push(M.ban?`Tu bannis <b>${esc(champ(M.ban).name)}</b>.`:'Aucun ban.');M.log.push('Bienvenue dans la Faille !');rerender()}
const contest=(a,b)=>a*rnd(.85,1.15)>=b*rnd(.85,1.15);
function resolvePhase(myT){
  const M=MATCH,ph=Math.min(M.ph,4);
  const fpool=Object.keys(TAC).filter(k=>TAC[k].ph.includes(ph));let fk=pick(fpool);
  if(M.s>=8&&Math.random()<Math.min(.7,M.s*.025)){ // IA plus maligne en haut de l'échelle
    if(M.hp[1]<M.hp[0]-15&&fpool.includes('def'))fk='def';
    else if(ph>=2&&fpool.includes('baron')&&!M.perm[1])fk='baron';
    else if(myT.k==='gank'||myT.k==='baron'||myT.k==='drake')fk='ward';
  }
  const foeT={k:fk,l:pick([0,2,3])};
  M.stage='resolving';
  const T=[myT,foeT],mods=[0,1].map(()=>({lane:[1,1,1,1,1],tower:[1,1,1,1,1],taken:1,out:1})),L=[];
  const nm=t=>`<b>${TAC[t.k].n}${t.k==='gank'?' '+LANES[t.l]:''}</b>`;
  L.push(`<span class="ph">${PHN[ph]}</span> Tu joues ${nm(myT)} · l'adversaire joue ${nm(foeT)}.`);
  const P=(side,i)=>lanePow(side,i,ph);
  const best=s=>{let bi=0;for(let i=1;i<5;i++)if(P(s,i)>P(s,bi))bi=i;return bi};
  for(const s of [0,1]){
    const t=T[s],o=1-s,me=s?M.foe:M.me,them=s?M.me:M.foe,who=s?"l'adversaire":'toi';
    if(T[o].k==='ward'&&t.k!=='ward'){L.push(`La vision ${s?'de ton équipe':'adverse'} contre ${nm(t)} !`);continue}
    switch(t.k){
      case 'gank':mods[s].lane[t.l]*=1.35;mods[s].lane[1]*=.8;break;
      case 'drake':{const w=contest(P(s,1)+P(s,4),P(o,1)+P(o,4)),ws=w?s:o;M.perm[ws]+=.08;if(ws===0){bump('drake');st.stats.drake++}L.push(`Dragon : ${ws===0?'<b class="g">ton équipe le sécurise</b>':'<b class="r">l\'adversaire le vole</b>'} (+8 %).`);break}
      case 'herald':{const bi=best(s);mods[s].tower[bi]*=2;L.push(`Le Héraut charge sur ${LANES[bi]} pour ${who}.`);break}
      case 'farm':M.gold[s]+=1200;mods[s].out*=.7;mods[s].taken*=.7;break;
      case 'invade':{const w=contest(P(s,1),P(o,1));if(w){M.gold[s]+=700;mods[o].lane[1]*=.75}L.push(`Invade ${w?'<b class="'+(s?'r':'g')+'">réussie</b>':'ratée'} pour ${who}.`);break}
      case 'split':{const bi=best(s);for(let i=0;i<5;i++)mods[s].tower[i]*=i===bi?1.7:.85;L.push(`${s?"L'adversaire":'Tu'} split push sur ${LANES[bi]}.`);break}
      case 'tf':{let a=0,b=0;for(let i=0;i<5;i++){a+=P(s,i)*(cls(me[i])==='Tank'?1.25:1);b+=P(o,i)*(cls(them[i])==='Tank'?1.25:1)}const w=contest(a,b),ws=w?s:o,lo=1-ws,dmg=22*mods[lo].taken;M.hp[lo]-=dmg;L.push(`Teamfight : <b class="${ws===0?'g':'r'}">${ws===0?'ACE pour ton équipe':"l'adversaire gagne le fight"}</b> · Nexus -${Math.round(dmg)}.`);break}
      case 'baron':{let a=0,b=0;for(let i=0;i<5;i++){a+=P(s,i);b+=P(o,i)}const w=contest(a,b),ws=w?s:o;M.perm[ws]+=w?.25:.1;L.push(`Baron Nashor : ${ws===0?'<b class="g">ton équipe l\'obtient</b>':'<b class="r">l\'adversaire l\'obtient</b>'} !`);break}
      case 'def':mods[s].taken*=.5;break;
    }
  }
  let ultLane=-1;
  if(M.ultNow&&!M.ult){const u=ultOf(M);if(u){M.ult=true;ultLane=u.i;mods[0].lane[u.i]*=u.c.t>=5?2.2:1.8;L.push(`<b class="gold-t">ULTIME</b> de ${esc(champ(u.c).name)} sur ${LANES[u.i]} !`);bump('ult');st.stats.ult++;sfx('ult')}}
  if(ph>=1&&!M.foeUlt&&Math.random()<.35+ph*.15){const u=M.foe.map((c,i)=>({c,i})).filter(x=>x.c.t>=4)[0];if(u){M.foeUlt=true;mods[1].lane[u.i]*=1.8;L.push(`<b class="r">ULTIME adverse</b> de ${esc(champ(u.c).name)} sur ${LANES[u.i]} !`)}}
  M.log.push(...L);M.ultNow=false;
  rerender();
  const fast=reduced(),step=fast?0:560;
  [0,1,2,3,4].forEach(i=>setTimeout(()=>{
    if(M.hp[0]<=0||M.hp[1]<=0)return;
    const a=P(0,i)*mods[0].lane[i]*rnd(.85,1.15),b=P(1,i)*mods[1].lane[i]*rnd(.85,1.15);
    const da=Math.max(3,10+(a-b)*.75)*mods[0].out*mods[0].tower[i]*mods[1].taken,db=Math.max(3,10+(b-a)*.75)*mods[1].out*mods[1].tower[i]*mods[0].taken;
    const hit=(side,d)=>{const tw=M.tw[side],over=Math.max(0,d-tw[i]);tw[i]=Math.max(0,tw[i]-d);if(over)M.hp[side]-=over*.8};
    hit(1,da);hit(0,db);
    const w=a>=b?0:1;M.gold[w]+=300;
    const row=$('ln'+i);
    if(row){row.classList.add(w?'lost':'won','fight');const bars=row.querySelectorAll('.twb i');bars[0].style.width=M.tw[0][i]+'%';bars[1].style.width=M.tw[1][i]+'%';
      floatTxt(row.querySelector('.twb.foe'),'-'+Math.round(da),'#ffb3b3');floatTxt(row.querySelector('.twb'),'-'+Math.round(db),'#ffb3b3');
      if(i===ultLane){const r=row.getBoundingClientRect();burst(r.left+90,r.top+r.height/2,'#ffd35e',36,150)}
      if(M.tw[1][i]===0&&!row.dataset.fell){row.dataset.fell=1;const r=row.querySelector('.twb.foe').getBoundingClientRect();burst(r.left+r.width/2,r.top,'#2bd47d',20,90)}}
    sfx('hit');
    const nex=$('app').querySelectorAll('.nex i');if(nex[0]){nex[0].style.width=Math.max(0,M.hp[0])+'%';nex[1].style.width=Math.max(0,M.hp[1])+'%'}
  },step*(i+1)));
  setTimeout(()=>{
    M.log.push(`Score des Nexus : <b>${Math.max(0,Math.round(M.hp[0]))}</b> – <b>${Math.max(0,Math.round(M.hp[1]))}</b>`);
    if(M.hp[0]<=0||M.hp[1]<=0||M.ph>=4)finishMatch(M.hp[1]<=0||(M.hp[0]>0&&M.hp[0]>=M.hp[1]));
    else{M.ph++;M.hand=hand(M.ph);M.stage='pick';rerender()}
  },step*6+(fast?0:250));
}
function finishMatch(win){
  const M=MATCH,s0=st.rank.s,ti0=tierOf(s0);
  if(M.duel){const d=today();if(!st.duelD||st.duelD.day!==d)st.duelD={day:d,n:0};st.stats.duels++;let gain=0;
    if(win){st.stats.duelw++;if(st.duelD.n<DUELMAX){st.duelD.n++;gain=150;st.ess+=gain;addXP(15)}}
    save();Object.assign(M,{stage:'end',win,lp:0,gain,msg:'',up:false});sfx(win?'win':'lose');rerender();
    if(win&&!reduced()){const r=$('app').querySelector('.result').getBoundingClientRect();burst(r.left+r.width/2,r.top+30,'#2bd47d',44,280)}
    setTimeout(flushUnlocks,1200);return}
  st.stats.games++;bump('play');
  let lp,msg='',up=false;
  if(win){st.stats.wins++;bump('win');st.rank.streak++;lp=18+Math.floor(rnd(0,9))+(st.rank.streak>=3?4:0);st.rank.lp+=lp;st.ess+=20+ti0*10;addXP(20);
    while(st.rank.lp>=needLP(st.rank.s)){const s=st.rank.s,leaving=s>=28||s%4===3;
      if(leaving&&!tierDone(tierOf(s))){st.rank.lp=needLP(s);msg=`Promotion bloquée : termine les missions ${TIERS[tierOf(s)].n} !`;break}
      st.rank.lp-=needLP(s);st.rank.s++;up=true}
  }else{st.rank.streak=0;lp=-(13+Math.floor(rnd(0,7)));st.rank.lp=Math.max(0,st.rank.lp+lp);addXP(8)}
  if(st.rank.s>st.rank.peak){for(let s=st.rank.peak+1;s<=st.rank.s;s++){const ti=tierOf(s),nt=tierOf(s-1)!==ti;st.ess+=nt?400*(ti+1):100*(ti+1);if(nt)st.bonus+=5}st.rank.peak=st.rank.s}
  save();
  Object.assign(M,{stage:'end',win,lp,msg,up});
  sfx(win?'win':'lose');rerender();
  if(win&&!reduced()){const r=$('app').querySelector('.result').getBoundingClientRect();burst(r.left+r.width/2,r.top+30,'#2bd47d',44,280)}
  checkUnlocks();if(up)setTimeout(celebrate,1000);else setTimeout(flushUnlocks,1200);
}
function endHTML(){const M=MATCH;if(M.duel)return `<div class="result ${M.win?'win':'lose'}">${M.win?'VICTOIRE':'DÉFAITE'}<div class="small" style="font-family:Inter">Duel amical contre ${esc(M.duel)} · ${M.gain?`+${M.gain} Essence`:M.win?'récompenses de duel du jour déjà gagnées':'pas de LP en jeu'}</div></div><div class="row" style="justify-content:center;margin-top:12px"><button class="gold big" id="again">Retour à l'Arène</button></div>`;return `<div class="result ${M.win?'win':'lose'}">${M.win?'VICTOIRE':'DÉFAITE'}<div class="small" style="font-family:Inter">${M.lp>0?'+':''}${M.lp} LP${M.win?` · +${20+tierOf(M.s)*10} Essence`:''} · ${rankLabel(st.rank.s)} · ${st.rank.lp} LP</div></div>${M.msg?`<p class="pinned small" style="margin-top:10px">${esc(M.msg)}</p>`:''}<div class="row" style="justify-content:center;margin-top:12px"><button class="gold big" id="again">Retour à l'Arène</button></div>`}
function celebrate(){
  const s=st.rank.s,ti=tierOf(s);sfx('r4');
  openModal(`<div style="text-align:center;display:grid;gap:12px;justify-items:center;padding:10px"><div style="width:200px" class="emb glowup">${emblem(ti)}</div><p class="mute">Promotion !</p><h1>${rankLabel(s)}</h1><p>${tierOf(s-1)!==ti?`Nouveau palier : <b>+${fmt(400*(ti+1))} Essence</b> et <b>+5 énergie bonus</b>. De nouvelles missions de rang sont disponibles.`:`+${fmt(100*(ti+1))} Essence bleue`}</p><button class="gold" id="cOk">Continuer</button></div>`);
  $('cOk').onclick=()=>{closeModal();setTimeout(flushUnlocks,300)};
}

/* ================= PARTENAIRE ================= */
function partnerUnlocked(k){
  sfx('r4');
  openModal(`<div style="text-align:center;display:grid;gap:12px;justify-items:center;padding:10px"><div style="width:220px" class="hatch">${ART.partner(k,0,{cls:'bob'})}</div><p class="mute">Nouveau partenaire !</p><h1>${ART.SP[k].name}</h1><p><b>${PART[k].bonus}</b> · ${PART[k].desc(1)}. Il gagne de l'XP quand tu joues, débloque des quêtes et des skins en montant de niveau.</p><button class="gold big" id="pOk">Voir mon partenaire</button></div>`);
  $('pOk').onclick=()=>{closeModal();go('partenaire')};
}
VIEWS.partenaire=()=>{
  const a=act();
  $('app').innerHTML=`<div class="view-head"><div><h1>Tes <em>partenaires</em></h1><p>Ton partenaire actif gagne de l'XP à chaque booster, match et quête, et son bonus grandit avec son niveau. Tous les 5 niveaux, tu gagnes +1 énergie max. Chaque partenaire a ses quêtes, qui se débloquent au fil des niveaux.</p></div></div>
  <div class="plist">${Object.keys(PART).map(k=>{const un=st.partner.un[k],L=plevel(st.partner.xp[k]||0),sk=st.partner.skin[k]||0,c=pqCur(k);return `<section class="panel pcard ${k===a?'active':''} ${un?'':'locked'}">
    <div class="pstage">${un?ART.partner(k,sk,{cls:'bob'}):`<div class="egg"></div>`}</div>
    <div class="pinfo"><div class="row" style="justify-content:space-between"><h2>${un?ART.SP[k].name:'Œuf mystérieux'}</h2>${un?`<span class="pill">Niv. ${L.l}</span>`:''}</div>
    ${un?`<div class="bar" style="margin:10px 0 4px"><i style="width:${L.need?L.xp/L.need*100:100}%;background:linear-gradient(90deg,var(--hex),#9ffff6)"></i></div><p class="small mute">${L.need?`${L.xp} / ${L.need} XP`:'Niveau max'}</p>
      <p style="margin:12px 0"><b>${PART[k].bonus}</b> · ${PART[k].desc(L.l)}</p>
      <div class="pq">${c&&c.done?'<b>✔ Toutes les quêtes sont terminées !</b>':c?`<div class="row" style="justify-content:space-between"><span class="small mute">Quête ${c.i+1}/${PQ[k].length}</span>${c.locked?`<span class="small mute">🔒 Niveau ${c.q.lv}</span>`:''}</div><b>${esc(c.q.txt)}</b><div class="row" style="justify-content:space-between;margin-top:6px"><div class="bar" style="flex:1"><i style="width:${c.p/c.q.n*100}%;background:linear-gradient(90deg,#f0d58c,#c89b3c)"></i></div><span class="small">${c.p}/${c.q.n}</span>${c.ok?`<button class="gold claim" data-pq="${k}">Réclamer</button>`:''}</div><span class="small mute">Récompense : 100 XP · 150 Essence · 1 énergie</span>`:''}</div>
      <div class="skins">${ART.SKINS.map((s,i)=>`<button class="skin ${i===sk?'sel':''}" data-sk="${k}:${i}" ${L.l<s.lv?'disabled':''} title="${s.n}">${ART.partner(k,i)}<span>${L.l<s.lv?`🔒 Niv. ${s.lv}`:esc(s.n)}</span></button>`).join('')}</div>
      <div class="row" style="margin-top:14px">${k===a?'<span class="pill" style="color:var(--hex)">✔ Partenaire actif</span>':`<button class="gold" data-act="${k}">Choisir comme partenaire</button>`}</div>`
    :`<p class="mute" style="margin-top:10px">🔒 ${PART[k].unlock}</p><p class="small mute" style="margin-top:6px">Bonus : ${PART[k].bonus}</p>`}
    </div></section>`}).join('')}</div>`;
  $('app').querySelector('.plist').onclick=e=>{
    const s=e.target.closest('[data-sk]');if(s&&!s.disabled){const [k,i]=s.dataset.sk.split(':');st.partner.skin[k]=+i;save();sfx('click');rerender()}
    const b=e.target.closest('[data-act]');if(b){st.partner.active=b.dataset.act;save();sfx('level');rerender()}
    const q=e.target.closest('[data-pq]');if(q){pqClaim(q.dataset.pq);sfx('r3');const r=q.getBoundingClientRect();burst(r.left+r.width/2,r.top,'#f0d58c',24,110);toast('Quête terminée : +100 XP · +150 Essence · +1 énergie');rerender()}
  };
};

/* ================= MISSIONS ================= */

/* ================= SUCCÈS ================= */
const ownT=t=>{let n=0;for(const c of CARDS)if(c.t===t&&owned(c))n++;return n};
const linesDone=()=>Object.keys(BYLINE).filter(k=>BYLINE[k].length>=3&&BYLINE[k].every(owned)).length;
const regAt=p=>BYREG.filter(L=>L.length&&L.filter(owned).length/L.length*100>=p).length;
const maxLv=()=>Math.max(0,...Object.keys(st.partner.un||{}).map(lvOf));
const A=(id,cat,ic,n,d,g,r)=>({id,cat,ic,n,d,g,r});
const ACH=[
  A('b1','Boosters','✦','Premier déchirage','Ouvre ton premier booster',()=>[st.stats.open,1],100),
  A('b10','Boosters','✦','Ça devient sérieux','Ouvre 10 boosters',()=>[st.stats.open,10],200),
  A('b50','Boosters','✦','Accro au papier alu','Ouvre 50 boosters',()=>[st.stats.open,50],400),
  A('b100','Boosters','✦','Centurion','Ouvre 100 boosters',()=>[st.stats.open,100],800),
  A('b250','Boosters','✦','Machine à boosters','Ouvre 250 boosters',()=>[st.stats.open,250],1500),
  A('b500','Boosters','✦','Mains d\'or','Ouvre 500 boosters',()=>[st.stats.open,500],2500),
  A('b1000','Boosters','✦','Légende du déchirage','Ouvre 1 000 boosters',()=>[st.stats.open,1000],5000),
  A('c50','Collection','❖','Petite collection','Possède 50 cartes différentes',()=>[cntTotal(),50],200),
  A('c100','Collection','❖','Classeur bien rempli','Possède 100 cartes différentes',()=>[cntTotal(),100],400),
  A('c250','Collection','❖','Archiviste','Possède 250 cartes différentes',()=>[cntTotal(),250],800),
  A('c500','Collection','❖','Conservateur','Possède 500 cartes différentes',()=>[cntTotal(),500],1500),
  A('c1000','Collection','❖','Musée de Runeterra','Possède 1 000 cartes différentes',()=>[cntTotal(),1000],3000),
  A('call','Collection','❖','Collectionneur absolu','Possède les 2 144 cartes',()=>[cntTotal(),CARDS.length],20000),
  A('r4','Raretés','◆','Légendaire !','Possède une carte Légendaire',()=>[cntTier(4),1],200),
  A('r5','Raretés','◆','Mythe vivant','Possède une carte Mythique ou mieux',()=>[cntTier(5),1],400),
  A('r6','Raretés','◆','Ultime','Possède une carte Ultime ou mieux',()=>[cntTier(6),1],1000),
  A('r7','Raretés','◆','Exaltation','Possède une carte Exaltée ou mieux',()=>[cntTier(7),1],2000),
  A('r8','Raretés','◆','Transcendance','Possède une carte Transcendante',()=>[cntTier(8),1],4000),
  A('ru','Raretés','◆','Les sept Ultimes','Possède toutes les cartes Ultimes',()=>[ownT(6),CARDS.filter(c=>c.t===6).length],5000),
  A('l1','Lignes','✧','Thème complet','Complète une ligne de skins',()=>[linesDone(),1],500),
  A('l5','Lignes','✧','Styliste','Complète 5 lignes de skins',()=>[linesDone(),5],1500),
  A('l15','Lignes','✧','Défilé de Runeterra','Complète 15 lignes de skins',()=>[linesDone(),15],4000),
  A('g1','Régions','⬢','Premier coffre','Ouvre un coffre de collection',()=>[Object.keys(st.ms||{}).length,1],150),
  A('g50','Régions','⬢','Explorateur','Collectionne 50 % d\'une région',()=>[regAt(50),1],600),
  A('gm','Régions','⬢','Maître de région','Collectionne 100 % d\'une région',()=>[regAt(100),1],2000),
  A('gall','Régions','⬢','Tour de Runeterra','Collectionne 50 % des 13 régions',()=>[regAt(50),REG.length],6000),
  A('a1','Arène','⚔','Bienvenue dans la Faille','Joue un match classé',()=>[st.stats.games,1],100),
  A('w1','Arène','⚔','Première victoire','Gagne un match',()=>[st.stats.wins,1],150),
  A('w10','Arène','⚔','En forme','Gagne 10 matchs',()=>[st.stats.wins,10],400),
  A('w50','Arène','⚔','Carry','Gagne 50 matchs',()=>[st.stats.wins,50],1200),
  A('w100','Arène','⚔','Smurf','Gagne 100 matchs',()=>[st.stats.wins,100],2500),
  A('pB','Arène','⚔','Sorti du Fer','Atteins Bronze IV',()=>[st.rank.peak,4],300),
  A('pO','Arène','⚔','L\'or des braves','Atteins Or IV',()=>[st.rank.peak,12],800),
  A('pD','Arène','⚔','Diamant brut','Atteins Diamant IV',()=>[st.rank.peak,24],2000),
  A('pM','Arène','⚔','Maître de la Faille','Atteins Maître',()=>[st.rank.peak,28],3000),
  A('pC','Arène','⚔','Challenger','Atteins Challenger',()=>[st.rank.peak,30],6000),
  A('dr','Arène','⚔','Chasseur de dragons','Remporte 10 dragons',()=>[st.stats.drake,10],300),
  A('d1','Duels','⚑','Défi relevé','Gagne un duel contre un autre joueur',()=>[st.stats.duelw,1],300),
  A('d10','Duels','⚑','Terreur du classement','Gagne 10 duels',()=>[st.stats.duelw,10],1000),
  A('p3','Partenaires','♥','Toute la bande','Débloque les 3 partenaires',()=>[Object.keys(st.partner.un||{}).length,3],500),
  A('pl10','Partenaires','♥','Meilleurs amis','Monte un partenaire au niveau 10',()=>[maxLv(),10],600),
  A('pl20','Partenaires','♥','Âme sœur','Monte un partenaire au niveau 20',()=>[maxLv(),20],2000),
  A('k1','Divers','✚','Artisan','Fabrique une carte',()=>[st.stats.craft,1],100),
  A('k10','Divers','✚','Forgeron','Fabrique 10 cartes',()=>[st.stats.craft,10],400),
  A('q10','Divers','✚','Œil de lynx','Devine 10 champions',()=>[st.stats.guess,10],200),
  A('q50','Divers','✚','Encyclopédie vivante','Devine 50 champions',()=>[st.stats.guess,50],600),
  A('s7','Divers','✚','Fidèle','Atteins le jour 7 de la série de connexion',()=>[st.streak||0,7],700),
  A('v3','Divers','✚','Vitrine complète','Mets 3 cartes en vitrine',()=>[(st.vitrine||[]).length,3],150),
  A('e1','Divers','✚','Fan d\'événement','Réussis un défi d\'événement',()=>[st.stats.evc,1],300)
];
let ACHT=null;
function schedAch(){if(ACHT||!CARDS.length)return;ACHT=setTimeout(()=>{ACHT=null;checkAch()},600)}
function checkAch(){
  const rv=$('reveal');if(REV.opening||(rv&&rv.classList.contains('on'))||document.body.classList.contains('gated')){schedAch();return}
  st.ach=st.ach||{};const got=[];
  for(const a of ACH){if(st.ach[a.id])continue;const [c,g]=a.g();if(c>=g){st.ach[a.id]=Date.now();st.ess+=a.r;got.push(a)}}
  if(!got.length)return;
  save();hud();
  if(got.length>3){sfx('r4');achPop({ic:'🏅',n:`${got.length} succès débloqués d'un coup !`,r:got.reduce((x,a)=>x+a.r,0)})}else got.forEach((a,i)=>setTimeout(()=>{sfx('level');achPop(a)},i*1400));
  if(view==='missions')rerender();
}
function achPop(a){
  let el=$('achpop');if(!el){el=document.createElement('div');el.id='achpop';el.className='achpop';el.setAttribute('role','status');document.body.appendChild(el)}
  el.innerHTML=`<span class="aic">${a.ic}</span><div><small>Succès débloqué</small><b>${esc(a.n)}</b><span>+${fmt(a.r)} Essence</span></div>`;
  el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(el._t);el._t=setTimeout(()=>el.classList.remove('on'),3400);
}
function achHTML(){
  st.ach=st.ach||{};const n=ACH.filter(a=>st.ach[a.id]).length,cats=[...new Set(ACH.map(a=>a.cat))];
  return `<h2 style="margin:32px 0 6px" id="succes">Succès <span class="mute small">${n} / ${ACH.length}</span></h2><div class="bar" style="max-width:360px;margin-bottom:16px"><i style="width:${n/ACH.length*100}%"></i></div>
  ${cats.map(cat=>`<h3 class="achcat">${cat}</h3><div class="achgrid">${ACH.filter(a=>a.cat===cat).map(a=>{const ok=!!st.ach[a.id],[c,g]=ok?[1,1]:a.g();return `<div class="ach ${ok?'ok':''}"><span class="aic">${a.ic}</span><div><b>${esc(a.n)}</b><small>${esc(a.d)}</small>${ok?`<small class="gold-t">Débloqué · +${fmt(a.r)} Essence</small>`:`<div class="bar"><i style="width:${Math.min(100,c/g*100)}%"></i></div><small class="mute">${fmt(Math.min(c,g))} / ${fmt(g)} · +${fmt(a.r)} Essence</small>`}</div></div>`}).join('')}</div>`).join('')}`;
}
VIEWS.missions=()=>{
  const ti=tierOf(st.rank.s),d=dailyState();
  $('app').innerHTML=`<div class="view-head"><div><h1>Missions</h1><p>Les missions de rang débloquent ta promotion vers le palier suivant de l'Arène. Les quêtes du jour se renouvellent à minuit.</p></div><a class="ghost achlink" href="#missions" onclick="document.getElementById('succes').scrollIntoView({behavior:'smooth'});return false">🏅 Succès ${ACH.filter(a=>(st.ach||{})[a.id]).length}/${ACH.length}</a></div>
  <h2 style="margin-bottom:12px">Quêtes du jour</h2>
  <div class="daily">${d.ids.map(id=>{const q=DAILY.find(x=>x.id===id),p=Math.min(d.prog[q.k]||0,q.n),ok=p>=q.n,cl=d.claimed[id];return `<div class="mis ${cl?'done':''}"><span class="ck">${cl?'✓':''}</span><div><b>${esc(q.txt)}</b><div class="small mute">+120 Essence · +1 énergie · +30 XP partenaire</div></div>${ok&&!cl?`<button class="gold claim" data-d="${id}">Réclamer</button>`:`<span class="pr">${p}/${q.n}</span>`}<div class="bar mbar"><i style="width:${p/q.n*100}%"></i></div></div>`}).join('')}</div>
  <h2 style="margin:32px 0 12px">Missions de rang</h2>
  <div class="tiers">${TIERS.map((T,t)=>{const lock=t>ti;return `<div class="panel tier ${lock?'locked':''}"><div class="emb">${emblem(t)}</div><div><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="font-size:20px">${T.n}</h3><span class="small mute">${lock?'🔒 Atteins ce palier pour débloquer':tierDone(t)?'✔ Promotion débloquée':`${MIS[t].filter(misDone).length}/3 · requis pour la promotion`}</span></div>
    <div class="mlist">${MIS[t].map((m,i)=>{const [a,b]=misProg(m),ok=a>=b,cl=st.claimed[t+'-'+i];return `<div class="mis ${ok?'done':''}"><span class="ck">${ok?'✓':''}</span><div>${lock&&m.t==='card'?'Trouve une carte secrète…':misText(m)}<div class="small mute">+${misReward(t)} Essence</div></div>${!lock&&ok&&!cl?`<button class="gold claim" data-m="${t}-${i}">Réclamer</button>`:`<span class="pr">${cl?'Réclamée':`${fmt(Math.min(a,b))}/${fmt(b)}`}</span>`}${!ok?`<div class="bar mbar"><i style="width:${Math.min(100,a/b*100)}%"></i></div>`:''}</div>`}).join('')}</div></div></div>`}).join('')}</div>${achHTML()}`;
  $('app').onclick=e=>{
    if(view!=='missions')return;
    const b=e.target.closest('[data-m]');if(b){st.claimed[b.dataset.m]=1;st.ess+=misReward(+b.dataset.m.split('-')[0]);save();sfx('level');const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top,'#f0d58c',18,90);toast('Récompense récupérée !');rerender()}
    const q=e.target.closest('[data-d]');if(q){const d=dailyState();d.claimed[q.dataset.d]=1;st.ess+=120;st.bonus+=1;addXP(30);save();sfx('level');toast('+120 Essence · +1 énergie');rerender()}
  };
};


/* ================= APPLI INSTALLABLE ================= */
let DEFER=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();DEFER=e;if(view==='jeux')rerender()});
addEventListener('appinstalled',()=>{DEFER=null;toast('HexPocket est installé sur ton appareil !')});
const standalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function installHTML(){
  if(standalone())return `<h2 style="margin-top:8px">Appli</h2><p class="small mute">✔ Tu joues depuis l'appli HexPocket installée.</p>`;
  return `<h2 style="margin-top:8px">Installer l'appli</h2><div class="instbox"><img src="icons/icon-192.png" alt="" width="56" height="56"><div><p class="small">Ajoute HexPocket à ton écran d'accueil : il s'ouvre en plein écran, comme une vraie appli.</p>${DEFER?'<button class="gold" id="inst">📲 Installer HexPocket</button>':isIOS()?'<p class="small mute">Sur iPhone : touche <b>Partager</b> <span aria-hidden="true">⎙</span> dans Safari, puis <b>Sur l\'écran d\'accueil</b>.</p>':'<p class="small mute">Dans le menu de ton navigateur (⋮), choisis <b>Installer l\'application</b> ou <b>Ajouter à l\'écran d\'accueil</b>.</p>'}</div></div>`;
}
async function doInstall(){if(!DEFER)return;DEFER.prompt();try{await DEFER.userChoice}catch(e){}DEFER=null;rerender()}
if('serviceWorker' in navigator&&location.protocol==='https:')addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* ================= JEUX ================= */
let G=null;const GMAX=5;
function newRound(){
  const c=pick(CARDS.filter(c=>!c.fb)),ch=champ(c);
  const others=shuffle([...new Set(CH.filter((x,i)=>i!==c.ch&&x.tags[0]===ch.tags[0]).map(x=>x.name))]).slice(0,3);
  G={c,opts:shuffle([ch.name,...others]),z:0,x:rnd(20,80),y:rnd(15,55),done:false};
}
VIEWS.jeux=()=>{
  const day=today();if(st.guess.day!==day)st.guess={day,n:0};
  if(!G)newRound();
  const left=GMAX-st.guess.n,Z=[700,380,200],rew=[60,35,15],z=G.done?100:Z[G.z];
  $('app').innerHTML=`<div class="view-head"><div><h1>Mini-<em>jeux</em></h1><p>Devine le champion à partir d'un zoom sur son splash art. Moins tu dézoomes, plus tu gagnes.</p></div></div>
  <section class="games">
    <div class="panel">
      <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2>Devine le champion</h2><span class="pill">${left}/${GMAX} aujourd'hui</span></div>
      <div class="zoomimg" style="background-image:url('${splash(G.c)}');background-size:${z}%;background-position:${G.done?'center':G.x+'% '+G.y+'%'}"></div>
      ${left<=0&&!G.done?`<p class="pinned" style="margin-top:12px">Reviens demain pour 5 nouvelles manches !</p>`:`
      <div class="choices">${G.opts.map(o=>`<button class="ghost ${G.done?(o===champ(G.c).name?'ok':o===G.pickd?'ko':''):''}" data-g="${esc(o)}" ${G.done?'disabled':''}>${esc(o)}</button>`).join('')}</div>
      <div class="row" style="margin-top:12px;justify-content:space-between">${G.done?`<p>${G.pickd===champ(G.c).name?`✔ Bravo ! C'était <b>${esc(G.c.name)}</b> · +${rew[G.z]} Essence`:`✘ C'était <b>${esc(G.c.name)}</b>`}</p><button class="gold" id="gNext" ${left<=0?'disabled':''}>${left<=0?"Terminé pour aujourd'hui":'Manche suivante'}</button>`:`<span class="small mute">Gain actuel : <span class="ess"></span> ${rew[G.z]}</span><button class="ghost" id="gZoom" ${G.z>=2?'disabled':''}>Dézoomer</button>`}</div>`}
    </div>
    <div class="panel" style="display:grid;gap:14px">
      <h2>Sauvegarde</h2>
      <p class="small mute">${USER?'Ta partie est sauvegardée en ligne sur ton compte. Ce code sert de copie de secours.':'Ta partie est stockée dans ce navigateur. Copie ce code pour la garder, ou crée un compte pour la retrouver partout.'}</p>
      <textarea id="sv" readonly></textarea>
      <div class="row"><button class="ghost" id="cp">Copier le code</button></div>
      <textarea id="imp" placeholder="Colle un code de sauvegarde ici…"></textarea>
      <div class="row"><button class="ghost" id="ld">Importer</button><button class="ghost" id="rs" style="color:var(--red)">Réinitialiser</button></div>
      ${installHTML()}
      <h2 style="margin-top:8px">Statistiques</h2>
      <p class="small">${st.stats.open} boosters ouverts · ${fmt(cntTotal())} cartes différentes · ${st.stats.leg} Légendaires+ tirées · ${st.stats.wins} victoires · ${st.stats.guess} champions devinés · ${st.stats.craft} cartes fabriquées</p>
    </div>
  </section>`;
  $('sv').value=btoa(unescape(encodeURIComponent(JSON.stringify(st))));
  if($('inst'))$('inst').onclick=doInstall;
  $('cp').onclick=()=>{navigator.clipboard.writeText($('sv').value).then(()=>toast('Code copié !'),()=>{$('sv').select();toast('Sélectionne et copie le texte')})};
  $('ld').onclick=()=>{try{const x=JSON.parse(decodeURIComponent(escape(atob($('imp').value.trim()))));if(!x.own)throw 0;st=load(x);save();toast('Sauvegarde importée !');rerender()}catch(e){toast('Code invalide')}};
  $('rs').onclick=()=>{if($('rs').dataset.ok){localStorage.removeItem(KEY);st=fresh();save();MATCH=null;toast('Partie réinitialisée');rerender()}else{$('rs').dataset.ok=1;$('rs').textContent='Sûr ? Re-clique pour tout effacer'}};
  const ch=$('app').querySelector('.choices');
  if(ch)ch.onclick=e=>{const b=e.target.closest('[data-g]');if(!b||G.done)return;G.done=true;G.pickd=b.dataset.g;st.guess.n++;if(G.pickd===champ(G.c).name){st.ess+=rew[G.z];st.stats.guess++;bump('guess');addXP(6);sfx('r2')}else sfx('lose');save();rerender()};
  if($('gZoom'))$('gZoom').onclick=()=>{G.z++;rerender()};
  if($('gNext'))$('gNext').onclick=()=>{newRound();rerender()};
};

/* ================= COMPTES (Supabase) ================= */
const CFG=window.HEX_CFG||{};
let SB=null,USER=null,SYNC='off',pushT=null;
try{if(CFG.supabaseUrl&&CFG.supabaseKey&&window.supabase)SB=window.supabase.createClient(CFG.supabaseUrl,CFG.supabaseKey,{auth:{persistSession:true,autoRefreshToken:true}})}catch(e){console.error(e)}
const emailOf=p=>`${p.toLowerCase()}@joueurs.hexpocket.app`;
const pseudoOf=u=>{if(!u)return '';const m=u.user_metadata||{};return st.pseudo&&st.owner===u.id?st.pseudo:(m.pseudo||(m.custom_claims&&m.custom_claims.global_name)||m.full_name||m.name||(u.email||'joueur').split('@')[0]).replace(/[^A-Za-z0-9_]/g,'').slice(0,16)||'joueur'};
function setSync(v){SYNC=v;acctHud()}
function acctHud(){const b=$('hAcct');if(!b)return;b.innerHTML=USER?`<span class="sync ${SYNC==='ok'?'ok':SYNC==='busy'?'busy':SYNC==='err'?'err':''}"></span>${esc(pseudoOf(USER))}`:'Connexion'}
function schedulePush(){if(!USER||!SB)return;setSync('busy');clearTimeout(pushT);pushT=setTimeout(pushCloud,2000)}
async function pushCloud(){
  if(!USER||!SB)return;clearTimeout(pushT);
  let ps=pseudoOf(USER);
  let {error}=await SB.from('saves').upsert({user_id:USER.id,pseudo:ps,data:st,updated_at:new Date().toISOString()});
  if(error&&error.code==='23505'){ps=ps.slice(0,12)+Math.floor(1000+Math.random()*9000);st.pseudo=ps;st.owner=USER.id;try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}({error}=await SB.from('saves').upsert({user_id:USER.id,pseudo:ps,data:st,updated_at:new Date().toISOString()}));if(!error)toast(`Ton pseudo est ${ps}`)}
  setSync(error?'err':'ok');if(error)console.error(error);
}
let PULL=null;
async function pullCloud(){
  setSync('busy');
  const {data,error}=await SB.from('saves').select('data').eq('user_id',USER.id).maybeSingle();
  if(error){setSync('err');console.error(error);return}
  if(!data){st.owner=USER.id;save();await pushCloud();toast(`Compte créé : ta progression est sauvegardée en ligne.`);return}
  const cloud=data.data||{},lo=st.stats.open||0,co=(cloud.stats||{}).open||0;
  const useCloud=()=>{st=load(cloud);st.owner=USER.id;MATCH=null;save();rerender();setSync('ok');toast(`Bon retour ${pseudoOf(USER)} !`)};
  if(st.owner===USER.id){if((st.ts||0)>(cloud.ts||0)+1000){setSync('busy');await pushCloud();return}useCloud();return}
  if(lo===0||co>=lo||st.owner&&st.owner!==USER.id){useCloud();return}
  return new Promise(res=>{
  openModal(`<div class="acct"><h2>Quelle progression garder ?</h2><p>Ton compte a déjà une partie, et ce navigateur aussi.</p>
  <div class="row"><button class="gold" id="kc">Le compte · ${co} boosters</button><button class="ghost" id="kl">Cet appareil · ${lo} boosters</button></div><p class="small mute">L'autre progression sera remplacée.</p></div>`);
  $('kc').onclick=()=>{closeModal();useCloud();res()};
  $('kl').onclick=()=>{closeModal();st.owner=USER.id;save();pushCloud();toast('Progression de cet appareil envoyée sur ton compte.');res()};
  $('mclose').onclick=()=>{closeModal();useCloud();res()};
  });
}
function account(){
  if(!SB){openModal(`<div class="acct"><h2>Comptes joueurs</h2><p>Les comptes arrivent très bientôt. En attendant, ta progression est sauvegardée dans ce navigateur : utilise l'export (onglet Jeux) pour la garder.</p></div>`);return}
  if(USER){
    const ids=(USER.identities||[]).map(i=>i.provider),hasD=ids.includes('discord'),hasE=ids.includes('email');
    const dname=hasD&&((USER.identities.find(i=>i.provider==='discord').identity_data||{}).full_name||(USER.identities.find(i=>i.provider==='discord').identity_data||{}).name);
    openModal(`<div class="acct"><h2>${esc(pseudoOf(USER))}</h2><p>Ta progression est sauvegardée en ligne automatiquement, sur tous tes appareils.</p>
    <p class="small mute">Statut : <span class="sync ${SYNC==='ok'?'ok':SYNC==='busy'?'busy':'err'}"></span> ${SYNC==='ok'?'synchronisé':SYNC==='busy'?'synchronisation…':'erreur de synchronisation'}</p>
    <div class="links"><span class="fstage">Moyens de connexion</span>
      <div class="lrow"><span>✉ E-mail</span><b>${hasE?esc(USER.email||''):'—'}</b></div>
      <div class="lrow"><span class="dlogo">Discord</span>${hasD?`<b>✔ Lié${dname?' · '+esc(dname):''}</b>`:CFG.discord?`<button class="discord small" id="lnk">Lier mon compte Discord</button>`:'<b>—</b>'}</div>
      ${!hasD&&CFG.discord?'<p class="small mute">Une fois lié, tu pourras te connecter en un clic avec Discord, sur ce même compte.</p>':''}
    </div><div class="err" id="le"></div>
    <div class="row"><button class="ghost" id="sNow">Synchroniser maintenant</button><button class="ghost" id="sOut">Se déconnecter</button></div></div>`);
    $('sNow').onclick=async()=>{await pushCloud();toast('Sauvegardé !')};
    if($('lnk'))$('lnk').onclick=async()=>{await pushCloud();const {error}=await SB.auth.linkIdentity({provider:'discord',options:{redirectTo:location.origin+location.pathname}});if(error)$('le').textContent=/already|linked/i.test(error.message)?"Ce compte Discord est déjà rattaché à un autre compte HexPocket.":'Erreur : '+error.message};
    $('sOut').onclick=async()=>{await pushCloud();await SB.auth.signOut();closeModal();const m=st.mute;st=fresh();st.seen=true;st.mute=m;try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}MATCH=null;G=null;STARTED=false;view='boosters';rerender();showGate()};return}
  renderAuth(null);
}
function renderAuth(root,mode='up'){
  const draw=()=>{const html=`<div class="acct"><h2>${mode==='up'?'Crée ton compte':mode==='in'?'Connexion':'Mot de passe oublié'}</h2>
    ${CFG.discord&&mode!=='reset'?`<button class="discord" id="dsc" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.3 4.4A19.8 19.8 0 0 0 15.4 3l-.6 1.3a18.3 18.3 0 0 0-5.6 0L8.6 3a19.7 19.7 0 0 0-4.9 1.4C.6 9 0 13.5.3 18a19.9 19.9 0 0 0 6 3l1.3-2a12.9 12.9 0 0 1-2-1l.5-.4a14.2 14.2 0 0 0 12.2 0l.5.4-2 1 1.3 2a19.8 19.8 0 0 0 6-3c.4-5.2-.7-9.7-3.8-13.6ZM8.5 15.3c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Zm7 0c-1.2 0-2.2-1.1-2.2-2.4s1-2.4 2.2-2.4 2.2 1.1 2.2 2.4-1 2.4-2.2 2.4Z"/></svg>Continuer avec Discord</button><div class="or"><span>ou</span></div>`:''}
    <div class="tabs2"><button aria-pressed="${mode==='up'}" data-mode="up">Créer un compte</button><button aria-pressed="${mode!=='up'}" data-mode="in">J'ai un compte</button></div>
    <p class="small mute">${mode==='up'?'Ta progression actuelle sera rattachée à ton compte et retrouvable sur tous tes appareils.':mode==='in'?'Retrouve ta progression sur cet appareil.':'Entre ton e-mail : tu recevras un lien pour choisir un nouveau mot de passe.'}</p>
    <form id="af" class="acct">
    ${mode==='up'?`<label>Pseudo (affiché dans le jeu)<input id="ap" autocomplete="nickname" maxlength="16" required placeholder="3 à 16 lettres, chiffres ou _"></label>`:''}
    <label>E-mail<input id="am" type="email" autocomplete="email" required placeholder="toi@exemple.fr"></label>
    ${mode!=='reset'?`<label>Mot de passe<input id="aw" type="password" autocomplete="${mode==='up'?'new-password':'current-password'}" minlength="6" required placeholder="6 caractères minimum"></label>`:''}
    <div class="err" id="ae"></div><button class="gold big" type="submit">${mode==='up'?'Créer mon compte':mode==='in'?'Se connecter':'Envoyer le lien'}</button>
    ${mode==='in'?'<button type="button" class="ghost" id="fg">Mot de passe oublié ?</button>':''}</form></div>`;
    if(root)root.innerHTML=html;else openModal(html);const R=root||$('mbox');
    R.querySelector('.tabs2').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){mode=b.dataset.mode;draw()}};
    if($('fg'))$('fg').onclick=()=>{mode='reset';draw()};
    if($('dsc'))$('dsc').onclick=async()=>{const {error}=await SB.auth.signInWithOAuth({provider:'discord',options:{redirectTo:location.origin+location.pathname}});if(error)$('ae').textContent='Erreur Discord : '+error.message};
    $('af').onsubmit=async e=>{e.preventDefault();const E=$('ae'),mail=$('am').value.trim().toLowerCase();E.textContent='…';
      if(mode==='reset'){const {error}=await SB.auth.resetPasswordForEmail(mail,{redirectTo:location.origin+location.pathname});E.textContent=error?(/rate|limit/i.test(error.message)?'Trop de demandes, réessaie dans une heure.':'Erreur : '+error.message):'Si un compte existe, un e-mail vient de partir. Pense à regarder tes spams.';return}
      const w=$('aw').value;
      if(mode==='up'){
        const p=$('ap').value.trim();
        if(!/^[A-Za-z0-9_]{3,16}$/.test(p)){E.textContent='Pseudo : 3 à 16 lettres, chiffres ou _.';return}
        const ok=await SB.rpc('pseudo_dispo',{p});if(ok.error){E.textContent='Erreur : '+ok.error.message;return}
        if(ok.data===false){E.textContent='Ce pseudo est déjà pris.';return}
        const r=await SB.auth.signUp({email:mail,password:w,options:{data:{pseudo:p}}});
        if(r.error){const m=r.error.message||'';E.textContent=/registered|exists/i.test(m)?'Un compte existe déjà avec cet e-mail : connecte-toi.':/Password/i.test(m)?'Mot de passe trop court (6 caractères minimum).':/invalid/i.test(m)?'Adresse e-mail invalide.':'Erreur : '+m;return}
        if(!r.data.session){E.textContent='Compte créé ! Valide le lien reçu par e-mail puis connecte-toi.';return}
      }else{
        const r=await SB.auth.signInWithPassword({email:mail.includes('@')?mail:emailOf(mail),password:w});
        if(r.error){E.textContent=/Invalid login/i.test(r.error.message)?'E-mail ou mot de passe incorrect.':'Erreur : '+r.error.message;return}
      }
      if(!root)closeModal();sfx('level')};
  };draw();
}
function newPassword(){
  openModal(`<div class="acct"><h2>Nouveau mot de passe</h2><form id="np" class="acct"><label>Nouveau mot de passe<input id="nw" type="password" autocomplete="new-password" minlength="6" required></label><div class="err" id="ne"></div><button class="gold big" type="submit">Enregistrer</button></form></div>`);
  $('np').onsubmit=async e=>{e.preventDefault();const {error}=await SB.auth.updateUser({password:$('nw').value});if(error){$('ne').textContent='Erreur : '+error.message;return}closeModal();toast('Mot de passe changé !')};
}
if(SB){SB.auth.onAuthStateChange((ev,session)=>{AUTH_READY=true;if(session&&session.user&&$('gate')&&!$('gate').hidden)setTimeout(hideGate,50);if(ev==='PASSWORD_RECOVERY')setTimeout(newPassword,600);const u=session&&session.user||null;const was=USER&&USER.id;USER=u;acctHud();if(u&&was!==u.id)PULL=new Promise(r=>setTimeout(()=>pullCloud().catch(console.error).finally(r),0));if(!u)setSync('off')})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&USER&&SYNC==='busy')pushCloud()});
{const q=new URLSearchParams(location.hash.slice(1)+'&'+location.search.slice(1)),ed=q.get('error_description');if(ed){const m=decodeURIComponent(ed.replace(/\+/g,' '));setTimeout(()=>toast(/already|linked|exists/i.test(m)?"Ce compte Discord est déjà rattaché à un autre compte HexPocket.":'Connexion : '+m),1200);history.replaceState(null,'',location.pathname+'#boosters')}}
if(SB)SB.auth.onAuthStateChange(ev=>{if(ev==='USER_UPDATED'&&USER)toast('Compte mis à jour !')});
$('hAcct').onclick=account;


/* ================= PAGE D'ACCUEIL / CONNEXION ================= */
let AUTH_READY=!SB;
function showGate(){
  const g=$('gate');document.body.classList.add('gated');g.hidden=false;
  const pool=shuffle(CARDS.filter(c=>c.t>=5&&!c.fb)).slice(0,7);
  const show=shuffle(CARDS.filter(c=>c.t>=6&&!c.fb)).slice(0,3);
  const total=fmt(CARDS.length);
  g.innerHTML=`<div class="gslides">${pool.map((c,i)=>`<div class="gs ${i===0?'on':''}" style="background-image:url('${splash(c)}')" data-n="${esc(c.name)}"></div>`).join('')}</div>
  <div class="gveil"></div>
  <div class="gwrap">
    <section class="ghero">
      <div class="glogo">Hex<b>Pocket</b></div>
      <h1>Collectionne <em>tout</em> Runeterra.</h1>
      <p class="glead">Ouvre des boosters, révèle les skins les plus rares de League of Legends et grimpe de Fer à Challenger dans l'Arène.</p>
      <div class="gfan nozoom">${show.map((c,i)=>`<div class="gf gf${i}">${cardHTML(c,{eager:1,live:1})}</div>`).join('')}</div>
      <ul class="gfeat">
        <li><b>${total}</b><span>cartes à collectionner</span></li>
        <li><b>13</b><span>régions de Runeterra</span></li>
        <li><b>9</b><span>raretés, de Classique à Transcendant</span></li>
        <li><b>31</b><span>rangs dans l'Arène</span></li>
      </ul>
    </section>
    <section class="gpanel"><div class="gpin">
      <span class="fstage">Saison 1 · Accès anticipé</span>
      <h2>Rejoins la Faille</h2>
      <p class="small mute">Ton compte garde ta collection, ton rang et tes partenaires sur tous tes appareils.</p>
      <div id="gauth"></div>
      <button class="glink" id="gguest">Essayer sans compte <span>(progression sur cet appareil uniquement)</span></button>
    </div></section>
  </div>
  <p class="gcap" id="gcap"></p>
  <p class="glegal">Projet de fan gratuit, non affilié à Riot Games. Créé selon la politique « Legal Jibber Jabber » de Riot Games.</p>`;
  renderAuth($('gauth'),st.seen?'in':'up');
  let k=0;const sl=[...g.querySelectorAll('.gs')];const cap=()=>{const el=$('gcap');if(el&&sl[k])el.textContent=sl[k].dataset.n};cap();
  clearInterval(showGate.t);showGate.t=setInterval(()=>{if(g.hidden){clearInterval(showGate.t);return}sl[k].classList.remove('on');k=(k+1)%sl.length;sl[k].classList.add('on');cap()},5000);
  g.querySelectorAll('.gf .card').forEach(tilt);
  $('gguest').onclick=()=>{st.guest=1;save();hideGate()};
}
function hideGate(quiet){
  const g=$('gate');if(g.hidden)return;g.classList.add('out');if(!quiet)sfx('r3');
  setTimeout(()=>{g.hidden=true;g.classList.remove('out');g.innerHTML='';document.body.classList.remove('gated');clearInterval(showGate.t);afterGate()},700);
}
let STARTED=false;
function afterGate(){if(STARTED)return;STARTED=true;Promise.resolve(USER&&PULL).then(()=>{rerender();checkUnlocks();if(!st.seen)welcome();else if(!dailyGift())setTimeout(flushUnlocks,500)})}
function startApp(){
  let tries=0;const go2=()=>{if(SB&&!AUTH_READY&&tries++<30){setTimeout(go2,100);return}
    if(SB&&!USER&&!st.guest)showGate();else hideGate(true)};go2();
}

/* ================= AVIS ================= */
function feedback(){
  const sum=`HexPocket · ${rankLabel(st.rank.s)} · ${st.stats.open} boosters · ${cntTotal()} cartes · ${st.stats.wins}V/${st.stats.games-st.stats.wins}D · ${innerWidth<700?'mobile':'ordi'}`;
  openModal(`<div style="display:grid;gap:14px;padding:6px"><h2>Ton avis compte !</h2>
  <p>HexPocket est en test. Dis ce que t'as aimé, ce qui t'a saoulé, les bugs croisés et tes idées : tout aide à améliorer le jeu.</p>
  ${FEEDBACK_URL?`<a class="gold btnlink big" style="justify-content:center;color:#1a1306" href="${FEEDBACK_URL}" target="_blank" rel="noopener">Ouvrir le formulaire (1 min)</a>`:`<p class="pinned">Envoie ton avis directement à la personne qui t'a partagé le jeu.</p>`}
  ${CFG.discordInvite?`<a class="discord btnlink" style="justify-content:center;color:#fff" href="${esc(CFG.discordInvite)}" target="_blank" rel="noopener">Rejoindre le Discord HexPocket</a>`:''}
  <p class="small mute">Ton profil, à coller dans ton message si tu veux :</p><textarea readonly id="fbs" style="min-height:56px">${esc(sum)}</textarea>
  <div class="row"><button class="ghost" id="fbc">Copier mon profil</button></div></div>`);
  $('fbc').onclick=()=>{navigator.clipboard.writeText(sum).then(()=>toast('Profil copié !'),()=>{$('fbs').select();toast('Sélectionne et copie le texte')})};
}
$('fb').onclick=feedback;

/* ================= CLAVIER & TIMERS ================= */
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeModal();
  if(e.key!==' '||e.target.closest('input,textarea,select,button')||document.body.classList.contains('gated'))return;
  const r=$('reveal');
  if(r&&r.classList.contains('on')){e.preventDefault();if(!REV.multi)tap();else if($('rDone'))$('rDone').click();return}
  if(view==='boosters'&&!$('modal').classList.contains('on')){e.preventDefault();openPacks(1)}
});
setInterval(()=>{const e0=st.en,t0=st.tk;regen();if(st.en!==e0||st.tk!==t0){save();if(view==='boosters'&&!($('reveal')&&$('reveal').classList.contains('on')))rerender();else if(view==='arena'&&!MATCH)rerender()}hud();tickEn();tickTk()},1000);

/* ================= DÉMARRAGE ================= */
function welcome(){
  openModal(`<div style="display:grid;gap:14px;padding:6px"><h1>Bienvenue sur <em>HexPocket</em></h1>
  <p>Collectionne les <b>${fmt(CARDS.length)} cartes</b> : chaque skin de chaque champion de League of Legends, rangé par région de Runeterra.</p>
  <ul style="margin:0;padding-left:20px;display:grid;gap:6px"><li><b>Boosters</b> : 6 cartes, et une Légendaire garantie au moins tous les 10 boosters. La rareté suit le vrai tier du skin dans LoL, de Classique à Transcendant.</li><li><b>Arène</b> : bannis, choisis tes tactiques, déclenche tes Ultimes et grimpe de Fer IV à Challenger.</li><li><b>Partenaires</b> : ouvre 3 boosters pour faire éclore ton premier compagnon.</li><li><b>Missions</b> : chaque palier a les siennes, à terminer pour être promu.</li></ul>
  <p class="mute small">Cadeau de bienvenue : 300 Essence et 3 énergies bonus. Le son se coupe avec 🔊 en haut.</p><div class="row"><button class="gold big" id="wOk" style="flex:1">C'est parti</button>${SB&&!USER?'<button class="ghost" id="wAcc">Créer un compte</button>':''}</div></div>`);
  $('wOk').onclick=()=>{st.seen=true;st.gift=today();save();closeModal();setTimeout(flushUnlocks,300)};
  if($('wAcc'))$('wAcc').onclick=()=>{st.seen=true;st.gift=today();save();closeModal();account()};
}
const STREAK=[{t:'+3 énergie',f:()=>st.bonus+=3},{t:'+250 Essence',f:()=>st.ess+=250},{t:'+5 énergie',f:()=>st.bonus+=5},{t:'+500 Essence',f:()=>st.ess+=500},{t:'+8 énergie',f:()=>st.bonus+=8},{t:'+1 000 Essence',f:()=>st.ess+=1000},{t:'Booster Mythique garanti',f:()=>{st.forceMyth=1;st.bonus+=1},big:1}];
function dailyGift(){
  const d=today();if(!st.seen||st.gift===d)return false;
  const y=new Date();y.setDate(y.getDate()-1);const yd=`${y.getFullYear()}-${String(y.getMonth()+1).padStart(2,'0')}-${String(y.getDate()).padStart(2,'0')}`;
  st.streak=st.gift===yd?((st.streak||0)%7)+1:1;st.gift=d;const k=st.streak-1;STREAK[k].f();save();
  setTimeout(()=>{if($('modal').classList.contains('on')){toast(`Connexion jour ${st.streak} : ${STREAK[k].t}`);return}sfx(k===6?'r4':'level');
    openModal(`<div style="display:grid;gap:14px;text-align:center;justify-items:center"><span class="fstage">Connexion quotidienne</span><h2>Jour ${st.streak} / 7</h2>
    <div class="streak">${STREAK.map((r,i)=>`<div class="sday ${i<k?'done':i===k?'now':''} ${r.big?'big':''}"><small>J${i+1}</small><b>${r.t}</b></div>`).join('')}</div>
    <p>Aujourd'hui : <b>${STREAK[k].t}</b>. ${k<6?'Reviens demain pour la suite, la série repart à zéro si tu rates un jour.':'Ton prochain booster contient une Mythique ou mieux !'}</p><button class="gold big" id="sOk">Récupérer</button></div>`);
    $('sOk').onclick=()=>{closeModal();const b=$('hEss').getBoundingClientRect();burst(b.left,b.top+10,'#3fd0e8',24,80);hud();rerender();setTimeout(flushUnlocks,400)}},900);return true;
}
document.documentElement.style.setProperty('--hexbg',ART.BACK);document.documentElement.style.setProperty('--cardback',ART.CARDBACK);
fetch('data.json?v='+VER,{cache:'no-cache'}).then(r=>r.json()).then(d=>{
  V=d.v;REG=d.regions;LINES=d.lines;
  CH=d.champs.map(c=>({dd:c[0],name:c[1],title:c[2],tags:c[3],r:c[4],passive:c[5],spells:c[6],blurb:c[7]}));
  CARDS=d.cards.map(x=>({id:x[0],ch:x[1],num:x[2],name:x[3],t:x[4],lines:x[5],fb:x[6]||0}));
  CARDS.sort((a,b)=>CH[a.ch].name.localeCompare(CH[b.ch].name,'fr')||a.num-b.num);
  CARDS.forEach(c=>BYID[c.id]=c);
  BYREG=REG.map((_,i)=>CARDS.filter(c=>CH[c.ch].r===i));
  CARDS.forEach(c=>c.lines.forEach(l=>(BYLINE[l]=BYLINE[l]||[]).push(c)));
  for(const k in st.partner.un)pqInit(k);
  dailyState();
  go(location.hash.slice(1)||'boosters');
  startApp();
}).catch(err=>{const g=$('gate');g.hidden=false;g.innerHTML='<div class="gload"><div class="glogo">Hex<b>Pocket</b></div><span>Impossible de charger le jeu. Vérifie ta connexion puis recharge la page.</span></div>';console.error(err)});
}
