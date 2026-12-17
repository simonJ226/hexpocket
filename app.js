{
'use strict';
/* ================= CONSTANTES ================= */
const VER=((document.currentScript&&document.currentScript.src.match(/v=(\d+)/))||[])[1]||String(Date.now());
const DD='https://ddragon.leagueoflegends.com/cdn/';
const CD='https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/';
const RAR=[
  {k:'Classique',c:'#a9b4c4',ess:5,craft:40,forge:400,p:40},
  {k:'Standard',c:'#c79a62',ess:8,craft:80,forge:900,p:48},
  {k:'Rare',c:'#4f86ff',ess:15,craft:150,forge:2000,p:56},
  {k:'Épique',c:'#3fd0e8',ess:25,craft:250,forge:4500,p:64,gem:'epic'},
  {k:'Légendaire',c:'#ff4a4a',ess:80,craft:800,forge:15000,p:74,gem:'legendary'},
  {k:'Mythique',c:'#d04bff',ess:200,craft:2000,forge:40000,p:84,gem:'mythic'},
  {k:'Ultime',c:'#ff9a2a',ess:500,craft:5000,forge:100000,p:92,gem:'ultimate'},
  {k:'Exalté',c:'#f5e27a',ess:800,craft:8000,forge:180000,p:96,gem:'exalted'},
  {k:'Transcendant',c:'#f2dcff',ess:1200,craft:12000,forge:300000,p:99,gem:'transcendent'}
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

/* ================= COMPAGNONS : chibis de TFT ================= */
const CHB=window.CHIBI||[],CHK={};CHB.forEach(c=>CHK[c.k]=c);
const CDN='https://raw.communitydragon.org/latest/plugins/rcp-be-lol-game-data/global/default/assets/loadouts/companions/tooltip_chibi';
const chImg=(k,s=0)=>{const c=CHK[k];return c?`${CDN}${(c.s[s]||c.s[0])[1]}.png`:''};
const CRAR=[{k:'Rare',c:'#4f86ff'},{k:'Épique',c:'#c86bff'},{k:'Légendaire',c:'#ff9a2a'}];
const CBT={
 ess:{n:'Essence',ic:'💎',base:3,d:v=>`+${v} % d'Essence bleue sur chaque carte`,t:['Les doublons rapportent +50 % d\'Essence','+10 % d\'Essence supplémentaires sur tout']},
 luck:{n:'Chance',ic:'🍀',base:.5,d:v=>`${v} % de chance d'améliorer la rareté de la 6ᵉ carte`,t:['Légendaire garantie tous les 9 boosters (au lieu de 10)','La chance s\'applique aussi à la 5ᵉ carte']},
 arena:{n:'Arène',ic:'⚔',base:2,d:v=>`+${v} % de puissance d'équipe en Arène`,t:['+1 ticket d\'Arène maximum','Tes Ultimes frappent 30 % plus fort']},
 en:{n:'Énergie',ic:'⚡',base:3,d:v=>`Énergie rechargée ${v} % plus vite`,t:['+2 énergie maximum','+3 énergie maximum (en plus)']},
 xp:{n:'Sagesse',ic:'📜',base:5,d:v=>`+${v} % d'XP pour tes compagnons`,t:['Friandises 25 % moins chères','Fabrication à l\'Atelier 15 % moins chère']}
};
const STARC=[0,3,9],STARE=[0,2000,8000],CAP=[10,20,30];
const EGG={r:{n:'Œuf de Runeterra',cost:1200,w:[60,30,10],c:'#5fd0ff'},g:{n:'Œuf doré',cost:4000,w:[0,65,35],c:'#f0d58c'}};
const STARTERS=['Teemo','Tristana','Malphite'];
const chNeed=l=>60+3*l*l;
const chState=()=>{st.ch=st.ch||{own:{},act:null,eggs:0,egp:0,tr:{d:'',n:0},q:{i:0,base:0}};if(!st.ch.migrated&&st.partner&&st.partner.un&&Object.keys(st.partner.un).length)chMigrate(st.ch);return st.ch};
const chOwn=k=>chState().own[k];
const starOf=k=>(chOwn(k)||{}).st||1;
function chLevel(k){const o=chOwn(k);if(!o)return {l:0,xp:0,need:0,cap:0};let xp=o.xp,l=1;const cap=CAP[starOf(k)-1];while(l<cap&&xp>=chNeed(l)){xp-=chNeed(l);l++}return {l,xp,need:l<cap?chNeed(l):0,cap}}
const skinOk=(k,i)=>{if(!i)return true;const s=starOf(k),l=chLevel(k).l;return i===1?s>=2:i===2?l>=15:i===3?s>=3:l>=25};
const skinReq=i=>i===1?'★2':i===2?'Niv. 15':i===3?'★3':'Niv. 25';
const skinsOk=k=>CHK[k].s.filter((_,i)=>skinOk(k,i)).length;
function bval(k){const c=CHK[k],b=CBT[c.b],L=chLevel(k).l,v=b.base*(1+(L-1)*.06)*[1,1.5,2.2][starOf(k)-1]*(1+.03*(skinsOk(k)-1));return Math.round(v*10)/10}
const chA=()=>{const s=chState();return s.act&&s.own[s.act]?s.act:null};
const chB=t=>{const k=chA();return k&&CHK[k].b===t?bval(k):0};
const perk=(t,s)=>{const k=chA();return !!k&&CHK[k].b===t&&starOf(k)>=s+1};
const totStars=()=>Object.values(chState().own).reduce((a,o)=>a+(o.st||1),0);
const maxE=()=>10+Math.floor(totStars()/3)+(perk('en',1)?2:0)+(perk('en',2)?3:0);
const eReg=()=>EREG*(1-Math.min(.35,chB('en')/100));
const tReg=()=>TREG;
const maxT=()=>MAXT+(perk('arena',1)?1:0);
const pityN=()=>perk('luck',1)?9:PITY;
const essFor=(c,isNew)=>Math.round(RAR[c.t].ess*(1+chB('ess')/100+(perk('ess',2)?.1:0))*(!isNew&&perk('ess',1)?1.5:1));
const craftCost=c=>Math.round(RAR[c.t].forge*(perk('xp',2)?.85:1)/10)*10;
const treatCost=()=>{const s=chState(),d=today();const n=s.tr.d===d?s.tr.n:0;return Math.round((300+n*150)*(perk('xp',1)?.75:1))};
function addXP(n,k){k=k||chA();if(!k)return;const o=chOwn(k);if(!o)return;const before=chLevel(k).l,sb=CHK[k].s.map((_,i)=>skinOk(k,i));o.xp+=Math.round(n*(1+(k===chA()?chB('xp'):0)/100));const after=chLevel(k).l;
  if(after>before){const ni=CHK[k].s.findIndex((_,i)=>!sb[i]&&skinOk(k,i));toast(`${CHK[k].n} passe niveau ${after} !${ni>0?` Skin « ${CHK[k].s[ni][0]} » débloqué.`:''}`);sfx('level')}}
function chGive(k){const s=chState();let o=s.own[k],isNew=!o;if(!o)o=s.own[k]={n:0,xp:0,st:1,sk:0};o.n++;if(!s.act)s.act=k;return {k,isNew,n:o.n}}
function chMigrate(s){
  const map={hexi:'Teemo',braise:'Tristana',givre:'Ekko'},give=k=>{if(!s.own[k])s.own[k]={n:0,xp:0,st:1,sk:0};s.own[k].n++};
  for(const old in st.partner.un){const k=map[old];if(!k)continue;give(k);s.own[k].xp=Math.max(s.own[k].xp,Math.round((st.partner.xp[old]||0)*.6))}
  s.act=s.act&&s.own[s.act]?s.act:(map[st.partner.active]||Object.keys(s.own)[0]||null);s.eggs=(s.eggs||0)+1;s.migrated=1;st.partner.un={};
  const i=PEND.indexOf('starter');if(i>=0)PEND.splice(i,1);
  setTimeout(()=>{toast('Tes partenaires sont devenus des chibis ! Un œuf gratuit t\'attend dans l\'onglet Partenaire.');if(typeof rerender==='function')rerender()},2500);
}
function chInit(){const s=chState();if(!s.q)s.q={i:0,base:st.stats[CQ[0].k]||0}}
function checkUnlocks(){const s=chState();if(PEND.includes('starter')&&Object.keys(s.own).length)PEND.splice(PEND.indexOf('starter'),1);if(!s.act&&!Object.keys(s.own).length&&st.stats.open>=3&&!PEND.includes('starter'))PEND.push('starter')}
const PEND=[];
function flushUnlocks(){if(!PEND.length||REV.opening||$('modal').classList.contains('on')||($('reveal')&&$('reveal').classList.contains('on'))||(MATCH&&MATCH.stage!=='end'))return;const p=PEND.shift();if(p==='starter'&&!Object.keys(chState().own).length)starterPick()}
// quêtes de compagnon : une chaîne, débloquée par le niveau du compagnon actif
const CQ=[{lv:1,txt:'Ouvre 5 boosters',k:'open',n:5},{lv:2,txt:'Obtiens 15 nouvelles cartes',k:'news',n:15},{lv:3,txt:'Gagne 3 matchs classés',k:'wins',n:3,egg:1},{lv:4,txt:"Fabrique 1 carte à l'Atelier",k:'craft',n:1},{lv:5,txt:'Obtiens 2 cartes Légendaires ou mieux',k:'leg',n:2},{lv:6,txt:'Devine 5 champions',k:'guess',n:5,egg:1},{lv:8,txt:'Ouvre 40 boosters',k:'open',n:40},{lv:9,txt:'Remporte 5 Dragons',k:'drake',n:5},{lv:10,txt:'Obtiens une carte Mythique ou mieux',k:'myth',n:1,egg:1},{lv:12,txt:'Obtiens 100 nouvelles cartes',k:'news',n:100},{lv:14,txt:'Gagne 25 matchs classés',k:'wins',n:25},{lv:16,txt:'Utilise 10 Ultimes en Arène',k:'ult',n:10,egg:1},{lv:18,txt:'Ouvre 200 boosters',k:'open',n:200},{lv:20,txt:'Obtiens 4 cartes Mythiques ou mieux',k:'myth',n:4,egg:1},{lv:24,txt:'Gagne 80 matchs classés',k:'wins',n:80},{lv:28,txt:'Obtiens 300 nouvelles cartes',k:'news',n:300,egg:1}];
function cqCur(){const s=chState(),q=CQ[s.q.i];if(!q)return {done:true};const k=chA(),locked=!k||chLevel(k).l<q.lv,p=Math.max(0,(st.stats[q.k]||0)-s.q.base);return {q,locked,p:Math.min(p,q.n),ok:!locked&&p>=q.n,i:s.q.i}}
function cqClaim(){const c=cqCur();if(!c||!c.ok)return;const s=chState();s.q.i++;const nq=CQ[s.q.i];s.q.base=nq?(st.stats[nq.k]||0):0;st.ess+=200;if(c.q.egg)s.eggs++;addXP(150);save()}
const canStar=k=>{const o=chOwn(k),s=starOf(k);return !!o&&s<3&&o.n>=STARC[s]&&st.ess>=STARE[s]};
const pqReady=()=>{const c=cqCur();return !!(c&&c.ok)||chState().eggs>0||Object.keys(chState().own).some(canStar)};
function hatch(kind,free){
  const s=chState(),E=EGG[kind];
  if(free){if(s.eggs<1)return;s.eggs--}else{if(st.ess<E.cost){toast("Pas assez d'Essence bleue.");return}st.ess-=E.cost}
  let w=E.w.slice();if(kind==='r'){s.egp=(s.egp||0)+1;if(s.egp>=10)w=[0,0,1]}
  let x=Math.random()*w.reduce((a,b)=>a+b,0),r=0;for(;r<3;r++){if(x<w[r])break;x-=w[r]}r=Math.min(r,2);if(r===2)s.egp=0;
  const pool=CHB.filter(c=>c.r===r),k=pick(pool).k,res=chGive(k);st.stats.eggs=(st.stats.eggs||0)+1;save();hatchShow(res,E);
}
function hatchShow(res,E){
  const c=CHK[res.k],R=CRAR[c.r],o=chOwn(res.k),s=starOf(res.k);
  openModal(`<div class="hatchbox" style="--hc:${R.c};--ec:${E.c}"><div class="hstage" id="hst"><div class="hegg"><i></i><i></i></div><img class="hart" src="${chImg(res.k)}" alt=""></div>
   <div class="hinfo" id="hinf"><span class="hrar">${R.k}</span><h1>${esc(c.n)}</h1><p>${res.isNew?'<b class="new">NOUVEAU COMPAGNON</b>':`Exemplaire n° ${res.n} · ${s<3?`${Math.min(o.n,STARC[s])}/${STARC[s]} pour ★${s+1}`:'déjà ★3'}`}</p><p class="small mute">${CBT[c.b].ic} ${CBT[c.b].n} · ${CBT[c.b].d(CBT[c.b].base)}</p>
   <div class="row" style="justify-content:center"><button class="gold" id="hOk">Super !</button>${res.isNew?`<button class="ghost" id="hAct">Choisir comme compagnon</button>`:''}</div></div></div>`);
  sfx('charge');haptic([20,40,20,40,40]);
  setTimeout(()=>{const h=$('hst');if(!h)return;h.classList.add('crack');sfx('tear')},900);
  setTimeout(()=>{const h=$('hst');if(!h)return;h.classList.add('open');sfx(c.r===2?'r5':c.r===1?'r4':'r3');haptic(c.r===2?[60,40,140]:[40,30,60]);const b=h.getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/2,R.c,c.r*30+40,c.r*60+160);if(c.r===2)confetti(R.c,80);$('hinf').classList.add('on')},1500);
  $('hOk').onclick=()=>{closeModal();rerender()};if($('hAct'))$('hAct').onclick=()=>{chState().act=res.k;save();closeModal();rerender()};
}
function starterPick(){
  sfx('r4');
  openModal(`<div class="starter"><p class="mute">Ton premier compagnon</p><h1>Choisis ton chibi</h1><p>Il t'accompagne partout, gagne de l'XP et te donne un bonus. Tu en trouveras des dizaines d'autres dans les œufs.</p>
  <div class="stgrid">${STARTERS.map(k=>{const c=CHK[k],b=CBT[c.b];return `<button class="stpick" data-k="${k}"><img src="${chImg(k)}" alt=""><b>${esc(c.n)}</b><small>${b.ic} ${b.n} · ${b.d(b.base)}</small></button>`}).join('')}</div></div>`);
  $('mbox').querySelector('.stgrid').onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;chGive(b.dataset.k);chState().act=b.dataset.k;save();closeModal();sfx('level');toast(`${CHK[b.dataset.k].n} te rejoint !`);go('partenaire')};
}
const buddyHTML=k=>`<div class="chbuddy bob" style="--hc:${CRAR[CHK[k].r].c}"><img src="${chImg(k,chOwn(k).sk||0)}" alt="${esc(CHK[k].n)}"><span class="chst">${'★'.repeat(starOf(k))}</span></div>`;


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
let CARDS=[],BYID={},CH=[],REG=[],LINES={},BYREG=[],BYLINE={},BYCH={},V='';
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
/* maîtrise de champion : niveaux 1 à 7 selon le nombre de skins différents possédés */
const MAST=[1,2,3,5,7,10];
function mastery(ch){const L=BYCH[ch]||[],n=L.filter(owned).length,tot=L.length;if(!n)return {l:0,n,tot,next:1};if(n>=tot&&tot>=2)return {l:7,n,tot,next:null};let l=0;MAST.forEach((m,i)=>{if(n>=m)l=i+1});l=Math.min(l,6);return {l,n,tot,next:Math.min(l<6?MAST[l]:tot,tot)}}
const mastM=c=>1+.03*Math.max(0,mastery(c.ch).l-1);
const mastHTML=l=>`<span class="mast m${l}" title="Maîtrise ${l}">${l||'–'}</span>`;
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
const fxLayer=()=>{let l=$('fxl');if(!l){l=document.createElement('div');l.id='fxl';l.className='fxl';document.body.appendChild(l)}return l};
function burst(x,y,color,n=24,spread=160){
  if(reduced())return;
  const box=document.createElement('div');box.className='fx';box.style.left=x+'px';box.style.top=y+'px';
  for(let i=0;i<n;i++){const s=document.createElement('i');const a=Math.random()*Math.PI*2,d=spread*(.4+Math.random()*.8);s.style.setProperty('--dx',Math.cos(a)*d+'px');s.style.setProperty('--dy',Math.sin(a)*d+'px');s.style.background=Math.random()<.3?'#fff':color;s.style.animationDelay=Math.random()*.1+'s';const z=3+Math.random()*6;s.style.width=s.style.height=z+'px';box.appendChild(s)}
  fxLayer().appendChild(box);setTimeout(()=>box.remove(),1300);
}
function floatTxt(el,txt,color){
  if(!el)return;const b=el.getBoundingClientRect(),s=document.createElement('div');s.className='ftxt';s.textContent=txt;s.style.color=color;s.style.left=(b.left+b.width/2)+'px';s.style.top=b.top+'px';document.body.appendChild(s);setTimeout(()=>s.remove(),1100);
}

/* ================= ÉNERGIE ================= */
function regen(){
  const now=Date.now(),M=maxE();
  if(st.en>=M)st.enT=now;else{const g=Math.floor((now-st.enT)/eReg());if(g>0){st.en=Math.min(M,st.en+g);st.enT+=g*eReg();if(st.en>=M)st.enT=now}}
  const TR=tReg();
  if(st.tk>=maxT())st.tkT=now;else{const g=Math.floor((now-st.tkT)/TR);if(g>0){st.tk=Math.min(maxT(),st.tk+g);st.tkT+=g*TR;if(st.tk>=maxT())st.tkT=now}}
}
const energy=()=>st.en+st.bonus;
function useEnergy(){if(st.bonus>0)st.bonus--;else{if(st.en>=maxE())st.enT=Date.now();st.en--}}

/* ================= RANG ================= */
const tierOf=s=>s<28?Math.floor(s/4):s-21;
const rankLabel=s=>s<28?`${TIERS[tierOf(s)].n} ${DIV[s%4]}`:TIERS[tierOf(s)].n;
const needLP=s=>s<28?100:s===28?200:s===29?500:Infinity;
const APX=[0,200,500];
let eid=0;
const RKK=['iron','bronze','silver','gold','platinum','emerald','diamond','master','grandmaster','challenger'];
const RKB='https://raw.communitydragon.org/latest/plugins/rcp-fe-lol-static-assets/global/default/images/';
function emblem(ti,big){const k=RKK[ti],src=big?`${RKB}ranked-emblem/emblem-${k}.png`:`${RKB}ranked-mini-crests/${k}.svg`;
  return `<span class="${big?'rkb':'rkm'} rk-${k}"><img src="${src}" alt="${TIERS[ti].n}" loading="lazy" onerror="this.nextElementSibling.hidden=false;this.remove()"><span class="rkf" hidden>${emblemSvg(ti)}</span></span>`}
function emblemSvg(ti){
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
  const n=owned(c),ghost=o.ghost&&!n,ch=champ(c),r=region(c),bd=n&&!o.nobd?bdOf(c.id):-1;
  return `<div class="card t${c.t}${ghost?' ghost':''}${bd>=0?' bd bd'+bd:''}${o.live?' live':''}${o.cls?' '+o.cls:''}" data-id="${c.id}" tabindex="0" role="button" aria-label="${esc(c.name)}, ${RAR[c.t].k}">
  <div class="in"><img class="art" src="${img(c)}" alt="" loading="${o.eager?'eager':'lazy'}" decoding="async" onerror="this.style.opacity=0">
  <div class="foil"></div><div class="glare"></div>
  <span class="pw" data-p="${power(c)}"></span><span class="rc">${ART.crest(r)}</span>
  ${o.qty&&n>1?`<span class="qty">×${n}</span>`:''}
  <div class="plate"><img src="${square(ch.dd)}" alt="" loading="lazy"><div><b>${esc(c.name)}</b><span>${esc(ch.name)} · ${TAGFR[ch.tags[0]]||''}</span></div></div></div>
  ${gemHTML(c.t,'cg')}${bd>=0?`<i class="bdr"></i><span class="bdc" title="Contour ${TIERS[bd].n} · ${mxOf(c.id)} exemplaires obtenus">${emblem(bd)}</span>`:''}</div>`;
}
function tilt(el){
  if(!el)return;
  el.addEventListener('pointermove',e=>{const b=el.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;el.style.setProperty('--mx',x*100+'%');el.style.setProperty('--my',y*100+'%');el.style.setProperty('--ry',(x-.5)*24+'deg');el.style.setProperty('--rx',(.5-y)*24+'deg');el.classList.add('hov')});
  el.addEventListener('pointerleave',()=>{el.style.setProperty('--rx','0deg');el.style.setProperty('--ry','0deg');el.classList.remove('hov')});
}
function openModal(html,wide){$('mbox').className='mbox'+(wide?' wide':'');$('mbox').innerHTML=`<button class="mclose ghost" id="mclose" aria-label="Fermer">✕</button>`+html;$('modal').classList.add('on');$('mclose').onclick=closeModal}
function closeModal(){$('modal').classList.remove('on');$('mbox').innerHTML=''}
$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeModal()});

function showCard(id){if(st.tut&&owned(BYID[id]))st.tut.seen=1;
  const c=BYID[id],n=owned(c),R=RAR[c.t];
  if(!DESC){loadDesc().then(()=>{if(!$('modal').classList.contains('on'))return;showCard(id)})}
  openModal(`<div class="detail"><div>${cardHTML(c,{eager:1,live:1,ghost:1})}<a class="btnlink ghost" style="margin-top:12px;justify-content:center" href="${splash(c)}" target="_blank" rel="noopener">Voir le splash art ↗</a></div><div>
    ${n?ficheHTML(c):`<div class="fiche locked" style="--fc:${R.c}"><span class="fstage">${gemHTML(c.t,'xs')}${R.k}</span><h2>Carte non découverte</h2><p class="mute">${esc(champ(c).name)} · ${esc(region(c))}. Ouvre des boosters ${esc(region(c))} ou fabrique-la à l'Atelier.</p></div>`}
    <div class="row" style="margin-top:14px">${n?`<span class="pill">×${n} possédée${n>1?'s':''}</span><button class="ghost" id="vit">${(st.vitrine||[]).includes(c.id)?'★ Retirer de la vitrine':'☆ Mettre en vitrine'}</button><button class="ghost" id="dis" ${n<2?'disabled':''}>Désenchanter un doublon (+${R.ess*2})</button>${SB?`<button class="ghost" id="sell">🏷 Vendre au marché</button><button class="ghost" id="trade">⇄ Proposer un échange</button>`:''}`:`<button class="gold big" id="craft" ${st.ess<craftCost(c)?'disabled':''}>Fabriquer · <span class="ess"></span> ${fmt(craftCost(c))}</button><span class="small mute">Tu as ${fmt(st.ess)}</span>`}</div>
  </div></div>`,1);
  tilt($('mbox').querySelector('.card'));
  if($('craft'))$('craft').onclick=e=>{const cc=craftCost(c);if(st.ess<cc)return;const bt=e.currentTarget;if(cc>=4500&&!bt.dataset.ok){bt.dataset.ok=1;bt.classList.add('arm');bt.innerHTML=`Confirmer · −${fmt(cc)} Essence ?`;setTimeout(()=>{if(bt.isConnected){delete bt.dataset.ok;bt.classList.remove('arm');bt.innerHTML=`Fabriquer · <span class="ess"></span> ${fmt(cc)}`}},4000);return}st.ess-=cc;st.own[c.id]=1;markGot(c.id);st.stats.craft++;bump('craft');if(c.t>=4)st.stats.leg++;if(c.t>=5)st.stats.myth++;save();sfx(rs(c.t));const b=$('mbox').querySelector('.card').getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/2,R.c,50,200);if(c.t>=5)confetti(R.c,60);toast(`${c.name} fabriquée !`);showCard(id);rerender()};
  if($('sell'))$('sell').onclick=()=>sellDialog(c);if($('trade'))$('trade').onclick=()=>{if(!BOARD&&SB)SB.rpc('classement').then(r=>{BOARD=r.data||[]}).finally(()=>tradeDialog(c));else tradeDialog(c)};
  if($('dis'))$('dis').onclick=()=>{if(owned(c)<2)return;st.own[c.id]--;st.ess+=R.ess*2;save();showCard(id);rerender()};
  if($('vit'))$('vit').onclick=()=>{st.vitrine=st.vitrine||[];const i=st.vitrine.indexOf(c.id);if(i>=0)st.vitrine.splice(i,1);else{st.vitrine.unshift(c.id);st.vitrine=st.vitrine.slice(0,3)}save();sfx('click');toast(i>=0?'Retirée de ta vitrine':'Ajoutée à ta vitrine (visible dans le classement)');showCard(id);rerender()};
}
document.addEventListener('click',e=>{const el=e.target.closest('.card[data-id]');if(el&&!el.closest('.reveal,.nozoom,#mbox'))showCard(+el.dataset.id)});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest){const el=e.target.closest('.card[data-id]');if(el&&!el.closest('.reveal,.nozoom,#mbox'))showCard(+el.dataset.id)}});

/* ================= HUD & ROUTER ================= */
function hud(){
  regen();
  $('hEn').innerHTML=`${st.en}<small>/${maxE()}</small>${st.bonus?`<em>+${st.bonus}</em>`:''}`;
  guideTick();
  $('hEss').textContent=fmt(st.ess);
  $('hRank').innerHTML=emblem(tierOf(st.rank.s))+`<span>${rankLabel(st.rank.s)}</span>`;
  $('mDot').classList.toggle('on',unclaimed()>0||objReady());
  $('pDot').classList.toggle('on',pqReady());
  if($('cDot'))$('cDot').classList.toggle('on',msReady()||objReady());
  $('hMute').textContent=st.mute?'🔇':'🔊';
  bellDot();
  $('hMute').setAttribute('aria-label',st.mute?'Activer le son':'Couper le son');
}
let view='boosters';const VIEWS={};
function go(v){if(MATCH&&MATCH.stage!=='end'&&v!=='arena'&&view==='arena'){toast('Match en cours ! Termine-le d\'abord.');history.replaceState(null,'','#arena');return}view=VIEWS[v]?v:'boosters';if(location.hash.slice(1)!==view)history.replaceState(null,'','#'+view);document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',b.dataset.v===view));{const cur=document.querySelector('#nav [aria-current=true]'),nv=$('nav');if(cur&&nv&&nv.scrollWidth>nv.clientWidth)nv.scrollTo({left:cur.offsetLeft-nv.clientWidth/2+cur.offsetWidth/2,behavior:'smooth'})}rerender();window.scrollTo(0,0);const ap=$('app');ap.classList.remove('vin');void ap.offsetWidth;ap.classList.add('vin');annBar()}
function rerender(){VIEWS[view]();hud()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b){sfx('click');go(b.dataset.v)}});
addEventListener('hashchange',()=>go(location.hash.slice(1)));
$('hMute').onclick=()=>{st.mute=!st.mute;save();hud();sfx('click')};
$('hBell').onclick=()=>{sfx('click');bellOpen()};
$('hEn').parentNode.onclick=()=>{sfx('click');energyModal()};$('hEn').parentNode.title='Énergie : 1 booster = 1 énergie. Clique pour les détails.';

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
  const ti=tierOf(st.rank.s),pin=MIS[ti].find(m=>!misDone(m)),a=chA();
  const bc=evOn?E.cards[0]:BYREG[ri].find(c=>c.t===0);if(bc)$('bgart').style.backgroundImage=`url(${splash(bc)})`;
  $('app').innerHTML=`<section class="bwrap">
  <div>
    <h1>Ouvre un <em>booster</em>.</h1>
    ${E?evBtn(E,evOn):''}<div class="setgrid" id="sets">${REG.map((x,i)=>{const h=BYREG[i].filter(owned).length,C=ART.colors(x);return `<button class="setbtn" aria-pressed="${!evOn&&i===ri}" data-s="${i}"><span class="sic" style="background:linear-gradient(135deg,${C.bg[0]},${C.bg[1]})">${ART.crest(x)}</span><div><span>${esc(x)}${master(i)?' <i class="crown" title="Maître de région">♛</i>':''}</span><small>${h}/${BYREG[i].length}</small></div></button>`}).join('')}</div>
    <div class="panel" style="display:grid;gap:14px">
      <div class="row" style="justify-content:space-between"><div><h2>${esc(r)}</h2><p class="mute small">${evOn?`Événement · ${have}/${cards.length} cartes de la ligne · 2 cartes de la ligne par booster · <span id="evT">${evLeft(E)}</span>`:`${have}/${cards.length} cartes · 6 cartes · 1 Épique ou mieux garantie`}</p></div><div class="bar" style="width:140px"><i style="width:${have/cards.length*100}%"></i></div></div>
      <div><div class="row small" style="justify-content:space-between"><b>⚡ Énergie ${st.en}/${maxE()}${st.bonus?` <span class="enb">+${st.bonus} bonus</span>`:''}</b><span class="mute" id="enNext"></span></div>
      <div class="energy">${Array.from({length:maxE()},(_,i)=>`<i class="${i<st.en?'on':''}"></i>`).join('')}${Array.from({length:Math.min(st.bonus,20)},()=>'<i class="bon"></i>').join('')}</div>
      <p class="small mute enhelp">1 booster = 1 énergie · +1 toutes les ${Math.round(eReg()/6e4)} min, même jeu fermé · <button class="lnk small" id="enInfo">Comment ça marche ?</button></p></div>
      <div class="pity"><span>Légendaire ou mieux garantie dans <b>${pityN()-st.pity}</b> booster${pityN()-st.pity>1?'s':''}</span><div class="bar"><i style="width:${st.pity/pityN()*100}%;background:linear-gradient(90deg,#9b5cff,#d79bff)"></i></div></div>
      <div class="row"><button class="gold big${e<1?' empty':''}" id="open1" style="flex:1">${e<1?`Recharge en cours… <small id="o1t"></small>`:'Ouvrir <small>(Espace)</small>'}</button><button class="ghost" id="openAll" ${e<2?'disabled':''}>Tout ouvrir (${e})</button></div>
      ${pin?`<div class="pinned">📌 <b>Mission ${esc(TIERS[ti].n)}</b> · ${misText(pin)} <span class="mute">(${misProg(pin).join('/')})</span></div>`:''}
      ${evOn?evQuests(E):''}
      <details><summary class="small mute" style="cursor:pointer">Contenu et taux de ce booster</summary><div class="rates" style="margin-top:10px">${[[0,'≈ 20 %',20],[1,'≈ 55 %',55],[2,'≈ 3 %',4],[3,'1 garantie',100],[4,'≈ 1 sur 5',20],[5,'≈ 1 sur 15',7],[6,'≈ 1 sur 65',2],[7,'≈ 1 sur 170',1],[8,'≈ 1 sur 330',1]].map(([t,l,w])=>`<div><span style="width:120px" class="row" >${gemHTML(t,'xs')}${RAR[t].k}</span><b><i style="width:${w}%;background:${RAR[t].c}"></i></b><span class="mute" style="width:80px;text-align:right">${l}</span></div>`).join('')}
      <p class="mute small" style="margin-top:6px">${RAR.map((R,t)=>`${R.k} : ${cards.filter(c=>c.t===t).length}`).join(' · ')}</p></div></details>
    </div>
  </div>
  <div class="packzone">${a?`<div class="buddy" data-v="partenaire" title="Voir mon compagnon">${buddyHTML(a)}<div class="bubble" id="bubble"></div></div>`:`<div class="buddy"><div class="egg small"></div><div class="bubble">${st.stats.open>=3?'Ton premier compagnon t\'attend !':`Ouvre ${3-st.stats.open} booster${3-st.stats.open>1?'s':''} pour choisir ton premier compagnon…`}</div></div>`}${evOn?evPackHTML(E):packHTML(ri,'pack')}<p class="mute small">Clique sur le booster pour le déchirer</p></div>
  </section>`;
  $('sets').onclick=ev=>{const b=ev.target.closest('[data-s]');if(b){st.set=+b.dataset.s;st.evOn=0;save();sfx('click');rerender()}};
  if($('evb'))$('evb').onclick=()=>{st.evOn=st.evOn?0:1;save();sfx('click');rerender()};
  if($('evq'))$('evq').onclick=ev=>{const b=ev.target.closest('[data-eq]');if(b)evClaim(E,+b.dataset.eq,b)};
  $('open1').onclick=()=>openPacks(1);$('enInfo').onclick=energyModal;$('openAll').onclick=()=>openPacks(energy());
  $('pack').onclick=()=>openPacks(1);$('pack').onkeydown=ev=>{if(ev.key==='Enter')openPacks(1)};
  tilt($('pack'));
  if(a){const c=cqCur(),tips=[`Je sens quelque chose de rare dans ${r}…`,`Encore un ? Allez !`,`Plus que ${pityN()-st.pity} avant la Légendaire assurée.`,`Mon bonus : ${CBT[CHK[a].b].d(bval(a))}.`,...(chState().eggs?['Un œuf t\'attend dans l\'onglet Partenaire !']:[])];if(c&&c.q&&!c.locked)tips.push(`Ma quête : ${c.q.txt} (${c.p}/${c.q.n})`);if(c&&c.ok)tips.push('Ma quête est terminée, viens réclamer !');$('bubble').textContent=pick(tips)}
  tickEn();
};
function tickEn(){const ev=$('evT'),E0=ev&&curEvent();if(E0)ev.textContent=evLeft(E0);const el=$('enNext');if(!el)return;el.textContent=st.en<maxE()?`+1 dans ${mmss(eReg()-(Date.now()-st.enT))} · pleine dans ${dur(fullIn())}`:'Réserve pleine : ouvre des boosters !';const o=$('o1t');if(o)o.textContent=`+1 dans ${mmss(eReg()-(Date.now()-st.enT))}`}

function rollTier(slot,force){
  const x=Math.random();let t;
  if(slot<3)t=x<.03?2:x<.38?0:1;
  else if(slot<5)t=x<.03?4:x<.40?3:x<.46?2:1;
  else t=x<.003?8:x<.009?7:x<.024?6:x<.09?5:x<.25?4:3;
  if((slot===5||(slot===4&&perk('luck',2)))&&t<8&&Math.random()<chB('luck')/100)t++;
  if(force&&t<4)t=4;
  if(slot===5&&st.forceMyth&&t<5){t=5;st.forceMyth=0}
  return t;
}
const nearT=(pool,t)=>{for(let d=0;d<9;d++)for(const x of d?[t-d,t+d]:[t]){if(x<0||x>8)continue;const p=pool.filter(c=>c.t===x);if(p.length)return pick(p)}return pick(pool)};
function drawPack(ri){
  const E=ri==='ev'&&curEvent(),force=st.pity>=pityN()-1,out=[],used=new Set();
  for(let s=0;s<6;s++){const t=rollTier(s,s===5&&force),pool=E?(s>=4?E.cards:CARDS):BYREG[ri],free=pool.filter(c=>!used.has(c.id)),c=nearT(free.length?free:pool,t);used.add(c.id);out.push(c)}
  const best=Math.max(...out.map(c=>c.t));st.pity=best>=4?0:st.pity+1;
  return out.sort((a,b)=>a.t-b.t);
}
let REV={pull:[],i:0,multi:false,state:'up'};
let HAPT=0;const haptic=p=>{try{if(st.novib||!navigator.vibrate)return;const now=Date.now();if(now-HAPT<120)return;HAPT=now;navigator.vibrate(p)}catch(e){}};
function shake(k=1){if(reduced())return;const r=$('reveal'),el=(r&&r.classList.contains('on')&&($('stage')||r.querySelector('.mvp')||r.querySelector('.grid6')))||document.querySelector('.packzone')||$('app');if(!el)return;el.classList.remove('shk1','shk2','shk3');void el.offsetWidth;el.classList.add('shk'+k);setTimeout(()=>el.classList.remove('shk'+k),700)}
function openPacks(n){
  regen();n=Math.min(n,energy());if(n<1){energyModal();return}
  if(REV.opening)return;REV.opening=true;
  const pk=$('pack'),pull=[];
  const evp=st.evOn&&curEvent()?'ev':st.set;for(let k=0;k<n;k++){useEnergy();if(evp!=='ev'){st.stats.reg=st.stats.reg||{};st.stats.reg[evp]=(st.stats.reg[evp]||0)+1}for(const c of drawPack(evp)){const isNew=!owned(c);st.own[c.id]=(st.own[c.id]||0)+1;markGot(c.id);const bu=mxUp(c.id);st.ess+=essFor(c,isNew);if(isNew){bump('new');st.stats.news++}if(c.t>=3)bump('epic');if(c.t>=4)st.stats.leg++;if(c.t>=5)st.stats.myth++;pull.push({c,isNew,n:st.own[c.id],bu})}}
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
  $('reveal').innerHTML=`<div class="rclip"><div class="rbgsplash" id="rbs"></div><div class="rays" id="rays" style="--rc:${R.c}"></div></div>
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
  if(REV.charging)return;REV.charging=true;REV.auto=false;REV.hq=0;const {c}=REV.pull[REV.i];const t0=performance.now(),D=c.t>=6?1400:c.t>=5?1100:850;
  const ring=$('ringc'),f=$('flipper');f.classList.add('charging');
  let osc=null,g=null;try{if(!st.mute){AC=AC||new (window.AudioContext||window.webkitAudioContext)();osc=AC.createOscillator();g=AC.createGain();osc.type='sawtooth';osc.frequency.value=120;g.gain.value=.04;osc.connect(g).connect(AC.destination);osc.start()}}catch(e){}
  REV.stopOsc=()=>{try{osc&&osc.stop()}catch(e){}osc=null};
  const step=now=>{if(!REV.charging)return;const k=Math.min(1,(now-t0)/D);REV.charge=k;if(ring)ring.style.strokeDashoffset=100-k*100;f.style.setProperty('--ck',k);if(osc)osc.frequency.value=120+k*700;const q=Math.floor(k*4);if(q>(REV.hq||0)&&q<4){REV.hq=q;haptic(12+q*8)}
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
function meta(){const {c,isNew,n,bu}=REV.pull[REV.i],R=RAR[c.t];if(bu>=0&&!REV.pull[REV.i].bs){REV.pull[REV.i].bs=1;sfx('level');haptic([20,30,40]);toast(`Contour ${TIERS[bu].n} débloqué sur ${c.name} !`)}$('rmeta').innerHTML=`<span class="badge" style="--bc:${R.c}">${gemHTML(c.t,'s')}${R.k}</span><span>${esc(c.name)}</span>${isNew?'<span class="new stamp">NOUVEAU</span>':`<span class="mute small">doublon ×${n}</span>`}${bu>=0?`<span class="bdup bd${bu}">${emblem(bu)} Contour ${TIERS[bu].n} !</span>`:''}<span class="mute"><span class="ess"></span> +${essFor(c,isNew)}</span>`}
function climax(c){
  const R=RAR[c.t],f=$('flipper');if(!f)return;sfx(rs(c.t));
  if(c.t<3)return;
  const b=f.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2;
  setTimeout(()=>burst(cx,cy,R.c,Math.min(120,c.t*14),c.t*55+60),180);
  if(c.t<4)return;
  haptic(c.t>=6?[80,40,80,40,200]:c.t>=5?[60,40,120]:[60,30,60]);
  shake(c.t>=6?3:c.t>=5?2:1);
  const fl=document.createElement('div');fl.className='flash';fl.style.background=`radial-gradient(circle,#fff,${R.c} 30%,transparent 75%)`;fxLayer().appendChild(fl);setTimeout(()=>fl.remove(),1000);
  for(let k=0;k<(c.t>=6?3:c.t>=5?2:1);k++){const w=document.createElement('div');w.className='wave';w.style.setProperty('--wc',R.c);w.style.left=cx+'px';w.style.top=cy+'px';w.style.animationDelay=k*.18+'s';fxLayer().appendChild(w);setTimeout(()=>w.remove(),1600)}
  $('rays').classList.add('on');
  $('banner').innerHTML=`<div class="bn" style="--bc:${R.c}">${gemHTML(c.t,'b')}<b>${R.k.toUpperCase()}</b>${c.t>=6?'<small>Une des cartes les plus rares du jeu</small>':''}</div>`;
  if(c.t>=5){confetti(R.c,c.t>=6?140:70);setTimeout(()=>burst(cx,cy,'#ffffff',40,260),500)}
  if(c.t>=6){const s=$('rbs');s.style.backgroundImage=`url(${splash(c)})`;s.classList.add('on')}
}
function confetti(col,n){
  if(reduced())return;const box=document.createElement('div');box.className='confetti';
  for(let i=0;i<n;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'vw';p.style.background=Math.random()<.4?col:pick(['#f0e6d2','#c8aa6e','#fff',col]);p.style.animationDuration=1.6+Math.random()*1.6+'s';p.style.animationDelay=Math.random()*.5+'s';p.style.setProperty('--r',(Math.random()*720-360)+'deg');p.style.setProperty('--x',(Math.random()*120-60)+'px');box.appendChild(p)}
  fxLayer().appendChild(box);setTimeout(()=>box.remove(),4000);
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
   ${(()=>{const M=mastery(c.ch);return `<div class="fmast">${mastHTML(M.l)}<span><b>Maîtrise ${M.l}/7</b> · ${M.n}/${M.tot} skins de ${esc(ch.name)}${M.next?` · prochain niveau à ${M.next}`:' · maîtrise complète !'}${M.l>1?` · <span class="gold-t">+${(M.l-1)*3} % en Arène</span>`:''}</span></div>`})()}
   ${(()=>{const n=mxOf(c.id),b=bdOf(c.id),nx=BDN[b+1];return `<div class="fbd ${b>=0?'bd'+b:''}">${b>=0?emblem(b):'<span class="rkm none">—</span>'}<span><b>Contour ${b>=0?TIERS[b].n:'aucun'}</b> · ${n} exemplaire${n>1?'s':''} obtenu${n>1?'s':''} au total${nx?` · ${TIERS[b+1].n} à ${nx}`:' · contour maximal !'}</span></div>`})()}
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
  const tot=pull.reduce((a,{c,isNew})=>a+essFor(c,isNew),0),news=pull.filter(p=>p.isNew).length;
  const sorted=[...pull].sort((a,b)=>b.c.t-a.c.t||b.isNew-a.isNew);
  let list=pull.length>18?sorted.slice(0,18):pull;
  const best=sorted[0],bc=best.c;
  $('reveal').innerHTML=`<div class="rclip"><div class="rays ${bc.t>=4?'on':''}" style="--rc:${RAR[bc.t].c}"></div></div><div class="count"><span>${pull.length>6?`${pull.length/6} boosters ouverts`:'Ton booster'}</span></div>
  ${bc.t>=4&&pull.length>6?`<div class="mvp"><div class="mvpc">${cardHTML(bc,{live:1,cls:'g'+bc.t})}</div><div><span class="mute small">Meilleure carte</span><h2>${esc(bc.name)}</h2><span class="badge" style="--bc:${RAR[bc.t].c}">${gemHTML(bc.t,'s')}${RAR[bc.t].k}</span></div></div>`:''}
  <div class="grid6${list.length>6?' many':''}">${list.map(({c,isNew,bu},k)=>`<div class="pop" style="animation-delay:${k*70}ms">${cardHTML(c,{cls:'g'+(c.t>=3?c.t:0)})}${isNew?'<div style="text-align:center;margin-top:4px"><span class="new">NOUVEAU</span></div>':bu>=0?`<div style="text-align:center;margin-top:4px"><span class="bdup bd${bu}">${emblem(bu)} ${TIERS[bu].n}</span></div>`:''}</div>`).join('')}</div>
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
const MS=[{p:25,t:'300 Essence · +3 énergie',f:()=>{st.ess+=300;st.bonus+=3}},{p:50,t:'800 Essence · Booster Mythique garanti',f:()=>{st.ess+=800;st.forceMyth=1;st.bonus+=1}},{p:75,t:'2 000 Essence · +10 énergie · 1 œuf',f:()=>{st.ess+=2000;st.bonus+=10;chState().eggs++}},{p:100,t:'5 000 Essence · +15 énergie · Couronne de maître',f:()=>{st.ess+=5000;st.bonus+=15}}];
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

let CV={tab:'bind',bkind:'reg',bsort:'def',bq:'',sel:null,own:'all',rars:[],q:'',sort:'rar',dir:-1,flags:{},lim:60,cq:'',csort:'prog',creg:'all'};
const sic=r=>`<span class="sic" style="background:linear-gradient(135deg,${ART.colors(r).bg[0]},${ART.colors(r).bg[1]})">${ART.crest(r)}</span>`;
const r10=x=>Math.max(10,Math.round(x/10)*10);
const BDN=[2,3,4,5,6,8,10,13,16,20];
const nbd=k=>CARDS.reduce((a,c)=>a+(bdOf(c.id)>=k?1:0),0);
const mxOf=id=>Math.max((st.mx||{})[id]||0,st.own[id]||0);
const bdOf=id=>{const n=mxOf(id);let k=-1;for(let i=0;i<BDN.length;i++)if(n>=BDN[i])k=i;return k};
const mxUp=id=>{st.mx=st.mx||{};const n=st.own[id]||0;if(n>(st.mx[id]||0)){const b0=bdOf(id);st.mx[id]=n;const b1=bdOf(id);if(b1>b0&&b1>=0)return b1}return -1};
const markGot=id=>{st.got=st.got||{};if(!st.got[id])st.got[id]=Date.now();if(st.wish&&st.wish.includes(id))st.wish=st.wish.filter(x=>x!==id)};
const isWish=id=>(st.wish||[]).includes(id);
function toggleWish(id){st.wish=st.wish||[];const i=st.wish.indexOf(id);if(i>=0)st.wish.splice(i,1);else st.wish.push(id);save();sfx('click')}
/* classeurs : régions + lignes de skins (4 cartes ou plus) */
const binderList=()=>[...REG.map((r,i)=>({k:'r'+i,kind:'reg',n:r,list:BYREG[i]})),...Object.keys(BYLINE).filter(k=>BYLINE[k].length>=4).map(k=>({k:'l'+k,kind:'line',n:LINES[k],list:BYLINE[k]}))];
function binderOf(k){
  if(k[0]==='r'){const i=+k.slice(1);return {k,kind:'reg',ri:i,n:REG[i],list:BYREG[i]}}
  if(k[0]==='l'){const id=k.slice(1);return {k,kind:'line',id,n:LINES[id],list:BYLINE[id]||[]}}
  const ch=+k.slice(1);return {k,kind:'champ',ch,n:CH[ch].name,list:BYCH[ch]||[]};
}
const sortedList=b=>b.list.slice().sort((a,c)=>b.kind==='champ'?(a.num-c.num):(champ(a).name.localeCompare(champ(c).name,'fr')||a.num-c.num));
/* objectifs de collection : chaque rareté d'un classeur, puis le classeur complet */
function objsOf(b){
  if(b.kind==='champ')return [];
  const out=[],tiers=[...new Set(b.list.map(c=>c.t))].sort((a,c)=>a-c),reg=b.kind==='reg';
  for(const t of tiers){const L=b.list.filter(c=>c.t===t);if(L.length<2&&!reg)continue;const h=L.filter(owned).length;
    out.push({id:`${b.k}:t${t}`,t,label:RAR[t].k,have:h,need:L.length,ess:r10(L.length*RAR[t].craft*(reg?.06:.05)),en:t>=4?Math.min(8,t-2):L.length>=25?1:0})}
  const h=b.list.filter(owned).length;
  out.push({id:`${b.k}:all`,t:-1,label:'Classeur complet',have:h,need:b.list.length,ess:r10(b.list.length*(reg?40:25)),en:reg?12:4,egg:reg?1:0});
  return out;
}
const objState=o=>{st.cobj=st.cobj||{};return st.cobj[o.id]?'done':o.have>=o.need?'ready':'lock'};
const objRew=o=>`<span class="ess"></span> ${fmt(o.ess)}${o.en?` <span class="en">+${o.en} ⚡</span>`:''}${o.egg?' <span class="en">+1 œuf</span>':''}`;
function claimObj(o,btn){
  if(objState(o)!=='ready')return;st.cobj[o.id]=Date.now();st.ess+=o.ess;st.bonus+=o.en||0;if(o.egg)chState().eggs++;st.stats.cobj=(st.stats.cobj||0)+1;save();hud();
  sfx(o.t<0?'r5':o.t>=4?'r4':'r3');haptic(o.t<0?[60,40,140]:[30,30,60]);if(btn){const r=btn.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,o.t<0?'#f0d58c':RAR[o.t].c,o.t<0?90:40,o.t<0?260:160)}
  if(o.t<0||o.t>=4)confetti(o.t<0?'#f0d58c':RAR[o.t].c,o.t<0?100:50);
  toast(`Objectif atteint : ${o.label} · +${fmt(o.ess)} Essence${o.en?` · +${o.en} énergie`:''}${o.egg?' · 1 œuf':''}`);rerender();
}
const allObjs=()=>binderList().flatMap(b=>objsOf(b).map(o=>({...o,b})));
let OBJC={ts:-1,v:false};const objReady=()=>{if(OBJC.ts===st.ts)return OBJC.v;OBJC={ts:st.ts,v:allObjs().some(o=>objState(o)==='ready')};return OBJC.v};
/* médailles : bronze 25 %, argent 50 %, or 75 %, arc-en-ciel 100 % */
const MED=[{p:25,k:'Bronze',c:'#c07a4a'},{p:50,k:'Argent',c:'#cfd6e2'},{p:75,k:'Or',c:'#f0d58c'},{p:100,k:'Arc-en-ciel',c:'rainbow'}];
const MEDC=[50,75,90,100];
const medalOf=(L,isCh)=>{const have=L.filter(owned).length,p=L.length?have/L.length*100:0;let m=-1;(isCh?MEDC:MED.map(x=>x.p)).forEach((t,i)=>{if(p>=t)m=i});return {m,have,tot:L.length,p}};
function medalsAll(){
  const out=[];
  CH.forEach((h,i)=>{const L=BYCH[i]||[];if(L.length<2)return;out.push({kind:'Champion',n:h.name,img:square(h.dd),k:'c'+i,...medalOf(L,1)})});
  REG.forEach((r,i)=>out.push({kind:'Région',n:r,crest:r,k:'r'+i,...medalOf(BYREG[i])}));
  Object.keys(BYLINE).filter(k=>BYLINE[k].length>=4).forEach(k=>out.push({kind:'Ligne',n:LINES[k],img:img(BYLINE[k][0]),k:'l'+k,...medalOf(BYLINE[k])}));
  return out;
}
const medalHTML=x=>`<button class="medal m${x.m}" data-bk="${x.k}" title="${esc(x.n)} · ${x.m>=0?MED[x.m].k:'—'} (${x.have}/${x.tot})"><span class="mring">${x.crest?`<span class="mcrest">${ART.crest(x.crest)}</span>`:`<img src="${x.img}" alt="" loading="lazy">`}</span><b>${esc(x.n)}</b><small>${x.kind} · ${x.m>=0?MED[x.m].k:'—'} · ${x.have}/${x.tot}</small></button>`;
const dupCount=L=>L.reduce((a,c)=>a+Math.max(0,owned(c)-1),0);
const cardNo=(c,i)=>`<div class="cno"><span>${String(i+1).padStart(3,'0')}</span> · ${esc(c.name)}</div>`;
function cardCell(c,i,o={}){
  const n=owned(c);
  return `<div class="ccell ${n?'':'miss'}">${cardHTML(c,{ghost:1,qty:1})}${n?'':`<button class="wish ${isWish(c.id)?'on':''}" data-wish="${c.id}" aria-label="Ajouter aux recherchées">${isWish(c.id)?'♥':'♡'}</button>`}${o.noNum?`<div class="cno">${esc(c.name)}</div>`:cardNo(c,i)}</div>`;
}
function chipsHTML(L){
  const tiers=[...new Set(L.map(c=>c.t))].sort((a,b)=>a-b);
  return `<div class="chips" id="cchips"><button class="chip ${!CV.rars.length?'on':''}" data-rar="all">Toutes</button>${tiers.map(t=>`<button class="chip ${CV.rars.includes(t)?'on':''}" data-rar="${t}" style="--cc:${RAR[t].c}">${gemHTML(t,'xs')}${RAR[t].k}<i>${L.filter(c=>c.t===t&&owned(c)).length}/${L.filter(c=>c.t===t).length}</i></button>`).join('')}</div>`;
}
const passRar=c=>!CV.rars.length||CV.rars.includes(c.t);
const passQ=(c,q)=>!q||c.name.toLowerCase().includes(q)||champ(c).name.toLowerCase().includes(q)||c.lines.some(l=>(LINES[l]||'').toLowerCase().includes(q));
function bindChips(){const el=$('cchips');if(el)el.onclick=e=>{const b=e.target.closest('[data-rar]');if(!b)return;const v=b.dataset.rar;if(v==='all')CV.rars=[];else{const t=+v,i=CV.rars.indexOf(t);if(i>=0)CV.rars.splice(i,1);else CV.rars.push(t)}CV.lim=60;rerender()}}
function searchBind(id,key){const f=$(id);if(!f)return;f.oninput=e=>{CV[key]=e.target.value;clearTimeout(CV.t);CV.t=setTimeout(()=>{CV.lim=60;rerender();const g=$(id);g.focus();g.setSelectionRange(g.value.length,g.value.length)},250)}}
function moreBind(){if($('more'))$('more').onclick=()=>{CV.lim+=60;rerender()}}
const collHead=()=>{
  const tot=cntTotal(),meds=medalsAll().filter(x=>x.m>=0).length,val=CARDS.reduce((a,c)=>a+(owned(c)?RAR[c.t].craft:0),0),rdy=allObjs().filter(o=>objState(o)==='ready').length;
  return `<div class="view-head chead"><div><h1>Ta <em>collection</em></h1><p>${fmt(tot)} / ${fmt(CARDS.length)} cartes différentes · ${(Math.round(tot/CARDS.length*1000)/10).toLocaleString('fr-FR')} % du jeu · valeur <span class="ess"></span> <b>${fmt(val)}</b> · 🏅 ${meds} médailles${rdy?` · <b class="gold-t">${rdy} objectif${rdy>1?'s':''} à réclamer</b>`:''}</p></div></div>
  <div class="rarpills">${RAR.map((R,t)=>{const all=CARDS.filter(c=>c.t===t).length,h=CARDS.filter(c=>c.t===t&&owned(c)).length;return `<span class="rpill" style="--cc:${R.c}">${gemHTML(t,'xs')}${R.k}<b>${h}</b><i>/${all}</i></span>`}).join('')}</div>
  <div class="ctabs2" id="ctabs">${[['bind','Classeurs'],['cards',`Mes cartes <i>${fmt(tot)}</i>`],['champ','Champions'],['medals',`Médailles <i>${meds}</i>`],['wish',`Recherchées <i>${(st.wish||[]).length}</i>`]].map(([k,n])=>`<button class="${CV.tab===k?'on':''}" data-tab="${k}">${n}</button>`).join('')}</div>`;
};
VIEWS.collection=()=>{
  if(CV.sel)return binderView(binderOf(CV.sel));
  const q=CV.q.trim().toLowerCase();let body='';
  if(CV.tab==='bind'){
    const bq=CV.bq.trim().toLowerCase(),fav=st.fav||[];
    let L=binderList().filter(b=>b.kind===CV.bkind&&(!bq||b.n.toLowerCase().includes(bq)));
    const pr=b=>b.list.filter(owned).length/b.list.length;
    if(CV.bsort==='prog')L.sort((a,b)=>pr(b)-pr(a));else if(CV.bsort==='alpha')L.sort((a,b)=>a.n.localeCompare(b.n,'fr'));else if(CV.bkind==='line')L.sort((a,b)=>b.list.length-a.list.length);
    L.sort((a,b)=>fav.includes(b.k)-fav.includes(a.k));
    body=`<div class="vitrine panel"><div><span class="fstage">Ta vitrine</span><h3>Tes 3 cartes préférées</h3><p class="small mute">Elles s'affichent à côté de ton pseudo dans le classement. Ouvre une carte et clique sur « Mettre en vitrine ».</p></div><div class="vslots">${[0,1,2].map(i=>{const id=(st.vitrine||[])[i],c=id&&BYID[id];return c&&owned(c)?cardHTML(c,{live:1}):'<div class="vempty">☆</div>'}).join('')}</div></div>
    <div class="ctools"><div class="seg" id="bkind"><button class="${CV.bkind==='reg'?'on':''}" data-bk2="reg">Régions <i>${REG.length}</i></button><button class="${CV.bkind==='line'?'on':''}" data-bk2="line">Lignes de skins <i>${L.length&&CV.bkind==='line'?L.length:Object.keys(BYLINE).filter(k=>BYLINE[k].length>=4).length}</i></button></div>
      <input id="bq" type="search" placeholder="Chercher un classeur…" value="${esc(CV.bq)}"><select id="bsort"><option value="def">Ordre par défaut</option><option value="prog" ${CV.bsort==='prog'?'selected':''}>Les plus avancés</option><option value="alpha" ${CV.bsort==='alpha'?'selected':''}>A → Z</option></select></div>
    <div class="binders">${L.map(b=>{const h=b.list.filter(owned).length,os=objsOf(b),rd=os.filter(o=>objState(o)==='ready').length+(b.kind==='reg'?MS.filter((m,k)=>msState(b.ri??+b.k.slice(1),k)==='ready').length:0),done=os.filter(o=>objState(o)==='done').length,md=medalOf(b.list),isF=fav.includes(b.k),cover=b.kind==='reg'?b.list.filter(owned).sort((a,c)=>c.t-a.t)[0]||b.list.find(c=>c.t>=5)||b.list[0]:b.list.slice().sort((a,c)=>c.t-a.t)[0];
      return `<button class="binder ${h===b.list.length?'full':''} m${md.m}" data-bk="${b.k}"><span class="bcov"><img src="${img(cover)}" alt="" loading="lazy"></span>${b.kind==='reg'?`<span class="bcrest">${ART.crest(b.n)}</span>`:''}<span class="bfav ${isF?'on':''}" data-fav="${b.k}" title="Favori">${isF?'★':'☆'}</span>
        <span class="bbody"><b>${esc(b.n)}${b.kind==='reg'&&master(+b.k.slice(1))?' <i class="crown">♛</i>':''}</b><span class="bnum">${h}/${b.list.length}</span><span class="pbar"><i style="width:${h/b.list.length*100}%"></i></span>
        <small>${done}/${os.length} objectifs${md.m>=0?` · 🏅 ${MED[md.m].k}`:''}</small>${rd?`<span class="brdy">${rd} à réclamer</span>`:''}</span></button>`}).join('')}</div>`;
  }else if(CV.tab==='cards'){
    let L=CARDS.filter(c=>owned(c)&&passRar(c)&&passQ(c,q)&&(CV.creg==="all"||champ(c).r==+CV.creg));
    const F=CV.flags;
    if(F.dup)L=L.filter(c=>owned(c)>1);if(F.vit)L=L.filter(c=>(st.vitrine||[]).includes(c.id));if(F.team)L=L.filter(c=>st.team.includes(c.id));if(F.recent){const lim=Date.now()-3*864e5;L=L.filter(c=>(st.got||{})[c.id]>lim)}
    const S={rar:(a,b)=>a.t-b.t||champ(b).name.localeCompare(champ(a).name,'fr'),name:(a,b)=>b.name.localeCompare(a.name,'fr'),champ:(a,b)=>champ(b).name.localeCompare(champ(a).name,'fr')||b.num-a.num,recent:(a,b)=>((st.got||{})[a.id]||0)-((st.got||{})[b.id]||0),dup:(a,b)=>owned(a)-owned(b),bd:(a,b)=>mxOf(a.id)-mxOf(b.id),pow:(a,b)=>power(a)-power(b)}[CV.sort]||((a,b)=>a.t-b.t);
    L.sort((a,b)=>S(a,b)*CV.dir*-1);
    const own=CARDS.filter(owned),dups=dupCount(own);
    body=`<div class="ctools"><input id="cq" type="search" placeholder="Champion, skin ou ligne…" value="${esc(CV.q)}"><select id="csort"><option value="rar">Rareté</option><option value="recent" ${CV.sort==='recent'?'selected':''}>Obtenues récemment</option><option value="champ" ${CV.sort==='champ'?'selected':''}>Champion</option><option value="name" ${CV.sort==='name'?'selected':''}>Nom du skin</option><option value="dup" ${CV.sort==='dup'?'selected':''}>Nombre d'exemplaires</option><option value="bd" ${CV.sort==='bd'?'selected':''}>Contour</option><option value="pow" ${CV.sort==='pow'?'selected':''}>Puissance</option></select><button class="ghost sq" id="cdir" title="Inverser l'ordre">${CV.dir<0?'↓':'↑'}</button>
      <select id="creg"><option value="all">Toutes les régions</option>${REG.map((r,i)=>`<option value="${i}" ${CV.creg==i?'selected':''}>${esc(r)}</option>`).join('')}</select><button class="ghost" id="recy" ${dups?'':'disabled'}>♻ Doublons (${fmt(dups)})</button></div>
    ${chipsHTML(own)}
    <div class="chips" id="cflags">${[['dup','Doublons'],['recent','Nouvelles (3 jours)'],['vit','Vitrine'],['team','Équipe d\'Arène']].map(([k,n])=>`<button class="chip ${F[k]?'on':''}" data-flag="${k}">${n}</button>`).join('')}<span class="small mute" style="margin-left:auto">${fmt(L.length)} carte${L.length>1?'s':''}</span></div>
    <div class="cgrid2">${L.slice(0,CV.lim).map((c,i)=>cardCell(c,i,{noNum:1})).join('')||'<p class="mute">Aucune carte ne correspond.</p>'}</div>${L.length>CV.lim?`<div class="more"><button class="ghost" id="more">Afficher plus (${fmt(L.length-CV.lim)})</button></div>`:''}`;
  }else if(CV.tab==='champ'){
    const cq=CV.cq.trim().toLowerCase();
    let L=CH.map((h,i)=>({h,i,L:BYCH[i]||[]})).filter(x=>x.L.length&&(!cq||x.h.name.toLowerCase().includes(cq))&&(CV.creg==='all'||x.h.r==+CV.creg));
    L.forEach(x=>{x.n=x.L.filter(owned).length;x.m=mastery(x.i)});
    if(CV.csort==='prog')L.sort((a,b)=>b.n/b.L.length-a.n/a.L.length||b.n-a.n);else if(CV.csort==='skins')L.sort((a,b)=>b.L.length-a.L.length);else if(CV.csort==='mast')L.sort((a,b)=>b.m.l-a.m.l||b.n-a.n);else L.sort((a,b)=>a.h.name.localeCompare(b.h.name,'fr'));
    body=`<div class="ctools"><input id="chq" type="search" placeholder="Chercher un champion…" value="${esc(CV.cq)}"><select id="chsort"><option value="prog">Les plus avancés</option><option value="mast" ${CV.csort==='mast'?'selected':''}>Maîtrise</option><option value="skins" ${CV.csort==='skins'?'selected':''}>Nombre de skins</option><option value="alpha" ${CV.csort==='alpha'?'selected':''}>A → Z</option></select><select id="creg"><option value="all">Toutes les régions</option>${REG.map((r,i)=>`<option value="${i}" ${CV.creg==i?'selected':''}>${esc(r)}</option>`).join('')}</select></div>
    <div class="champs">${L.map(x=>{const md=medalOf(x.L,1);return `<button class="chtl m${md.m}" data-bk="c${x.i}"><span class="chav"><img src="${square(x.h.dd)}" alt="" loading="lazy"></span><span class="chb"><b>${esc(x.h.name)}</b><span class="pbar"><i style="width:${x.n/x.L.length*100}%"></i></span><small>${x.n}/${x.L.length} skins</small></span>${mastHTML(x.m.l)}</button>`}).join('')}</div>`;
  }else if(CV.tab==='medals'){
    const M=medalsAll(),got=M.filter(x=>x.m>=0).sort((a,b)=>b.m-a.m||b.p-a.p),near=M.filter(x=>x.m<3&&x.have>0).sort((a,b)=>b.p-a.p).slice(0,12);
    body=`<p class="mute" style="max-width:760px">Une médaille pour chaque champion, région et ligne de skins : <b style="color:#c07a4a">bronze</b> à 25 %, <b style="color:#cfd6e2">argent</b> à 50 %, <b style="color:#f0d58c">or</b> à 75 %, <b class="rainbow-t">arc-en-ciel</b> quand tu as tout (pour un champion : 50, 75, 90 puis 100 % de ses skins). Elles vont avec ta collection : une carte vendue ou échangée peut te faire redescendre.</p>
    <div class="medcount">${MED.map((m,i)=>`<span class="mc m${i}"><i></i>${m.k} <b>${M.filter(x=>x.m===i).length}</b></span>`).join('')}</div>
    <h3>Presque la médaille suivante</h3><div class="medals">${near.map(medalHTML).join('')}</div>
    <h3 style="margin-top:22px">Mes médailles (${got.length})</h3><div class="medals">${got.map(medalHTML).join('')||'<p class="mute">Pas encore de médaille : complète 25 % d\'un champion pour la première !</p>'}</div>`;
  }else{
    const L=(st.wish||[]).map(id=>BYID[id]).filter(Boolean);
    body=`<p class="mute">Tes cartes recherchées. Clique sur ♡ sur une carte manquante pour l'ajouter ici. Quand tu l'obtiens, elle quitte la liste.</p>
    <div class="cgrid2">${L.map((c,i)=>`<div class="ccell ${owned(c)?'':'miss'}">${cardHTML(c,{ghost:1,qty:1})}<button class="wish on" data-wish="${c.id}" aria-label="Retirer">♥</button><div class="cno">${esc(c.name)}</div>${SB?`<button class="ghost mini" data-mkt="${esc(c.name)}">Chercher au marché</button>`:''}</div>`).join('')||'<p class="mute">Aucune carte recherchée pour le moment.</p>'}</div>`;
  }
  $('app').innerHTML=collHead()+body;
  const ap=$('app');
  $('ctabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){CV.tab=b.dataset.tab;CV.lim=60;CV.rars=[];rerender()}};
  if($('bkind'))$('bkind').onclick=e=>{const b=e.target.closest('[data-bk2]');if(b){CV.bkind=b.dataset.bk2;rerender()}};
  if($('bsort'))$('bsort').onchange=e=>{CV.bsort=e.target.value;rerender()};
  searchBind('bq','bq');searchBind('cq','q');searchBind('chq','cq');
  if($('csort'))$('csort').onchange=e=>{CV.sort=e.target.value;rerender()};
  if($('chsort'))$('chsort').onchange=e=>{CV.csort=e.target.value;rerender()};
  if($('creg'))$('creg').onchange=e=>{CV.creg=e.target.value;rerender()};
  if($('cdir'))$('cdir').onclick=()=>{CV.dir*=-1;rerender()};
  if($('cflags'))$('cflags').onclick=e=>{const b=e.target.closest('[data-flag]');if(b){CV.flags[b.dataset.flag]=!CV.flags[b.dataset.flag];CV.lim=60;rerender()}};
  if($('recy'))$('recy').onclick=()=>recycleDialog(CARDS,'toute ta collection');
  bindChips();moreBind();
  ap.onclick=e=>{
    if(view!=='collection')return;
    const fv=e.target.closest('[data-fav]');if(fv){e.stopPropagation();st.fav=st.fav||[];const k=fv.dataset.fav,i=st.fav.indexOf(k);if(i>=0)st.fav.splice(i,1);else st.fav.push(k);save();sfx('click');rerender();return}
    const w=e.target.closest('[data-wish]');if(w){e.stopPropagation();toggleWish(+w.dataset.wish);rerender();return}
    const mk=e.target.closest('[data-mkt]');if(mk){MK.q=mk.dataset.mkt;MK.tab='buy';go('marche');return}
    const b=e.target.closest('[data-bk]');if(b){CV.sel=b.dataset.bk;CV.own='all';CV.rars=[];CV.q='';CV.lim=60;rerender();window.scrollTo(0,0)}
  };
};
function binderView(b){
  const S=sortedList(b),h=S.filter(owned).length,q=CV.q.trim().toLowerCase(),os=objsOf(b),dups=dupCount(S),rare=S.filter(c=>c.t>=4),rh=rare.filter(owned).length,md=medalOf(S,b.kind==='champ'),val=S.reduce((a,c)=>a+(owned(c)?RAR[c.t].craft:0),0);
  const idx=new Map(S.map((c,i)=>[c.id,i]));
  const L=S.filter(c=>passRar(c)&&passQ(c,q)&&(CV.own==='all'||(CV.own==='yes'?owned(c):!owned(c))));
  const cnt=k=>S.filter(c=>passRar(c)&&(k==='all'||(k==='yes'?owned(c):!owned(c)))).length;
  const ri=b.kind==='reg'?b.ri:null,M=b.kind==='champ'?mastery(b.ch):null,cover=S.slice().sort((a,c)=>(owned(c)?1:0)-(owned(a)?1:0)||c.t-a.t)[0];
  const nav=(()=>{if(b.kind==='champ')return '';const all=binderList().filter(x=>x.kind===b.kind),i=all.findIndex(x=>x.k===b.k),nx=all[(i+1)%all.length];return `<button class="ghost lnk" data-bk="${nx.k}">${esc(nx.n)} →</button>`})();
  $('app').innerHTML=`<div class="bnav"><button class="ghost lnk" id="back">← ${b.kind==='champ'?'Tous les champions':'Tous les classeurs'}</button>${nav}</div>
  <section class="bhead panel" style="--bimg:url('${splash(cover)}')">
    <div class="bhimg">${b.kind==='reg'?`<span class="bhcrest">${ART.crest(b.n)}</span>`:b.kind==='champ'?`<img class="bhsq" src="${square(CH[b.ch].dd)}" alt="">`:`<img class="bhart" src="${img(cover)}" alt="">`}</div>
    <div class="bhinfo"><div class="row" style="gap:10px;align-items:center"><h1>${esc(b.n)}</h1>${b.kind!=='champ'?`<button class="bfav big ${(st.fav||[]).includes(b.k)?'on':''}" data-fav="${b.k}" title="Favori">${(st.fav||[]).includes(b.k)?'★':'☆'}</button>`:''}${md.m>=0?`<span class="mbadge m${md.m}">🏅 ${MED[md.m].k}</span>`:''}</div>
      <p class="mute small">${b.kind==='reg'?'Extension':b.kind==='line'?'Ligne de skins':`Champion · ${esc(region(S[0]))}`} · ${S.length} cartes</p>
      <div class="bbar"><span>CLASSEUR</span><span class="pbar"><i style="width:${h/S.length*100}%"></i></span><b>${h}/${S.length}</b></div>
      ${rare.length?`<div class="bbar"><span>LÉGENDAIRES+</span><span class="pbar rb"><i style="width:${rh/rare.length*100}%"></i></span><b>${rh}/${rare.length}</b></div>`:''}
      ${M?`<div class="bbar"><span>MAÎTRISE</span><span class="pbar"><i style="width:${M.l/7*100}%"></i></span><b>${mastHTML(M.l)}</b></div>`:''}
      <p class="small mute">Valeur : <span class="ess"></span> ${fmt(val)} · Doublons : ${fmt(dups)}${ri!=null?` · Boosters ouverts : ${fmt(((st.stats.reg||{})[ri])||0)}`:''}</p>
      <div class="row" style="gap:10px;flex-wrap:wrap">${ri!=null?`<button class="gold" id="bopen">⚡ Ouvrir un booster ${esc(b.n)}</button>`:''}<button class="ghost" id="brecy" ${dups?'':'disabled'}>♻ Doublons (${fmt(dups)})</button></div></div>
  </section>
  ${os.length?`<h3 class="osec">Objectifs <span class="mute small">${os.filter(o=>objState(o)==='done').length}/${os.length} · ${fmt(os.reduce((a,o)=>a+(objState(o)!=='done'?o.ess:0),0))} Essence à gagner</span></h3>
  <div class="objs" id="objs">${os.map(o=>{const s=objState(o);return `<div class="obj ${s} ${o.t<0?'big':''}" style="--cc:${o.t<0?'#f0d58c':RAR[o.t].c}"><div class="row" style="justify-content:space-between;gap:8px"><span class="otag">${o.t<0?'🏆':gemHTML(o.t,'xs')}${esc(o.label)}</span><span class="orew">${objRew(o)}</span></div><div class="row" style="gap:10px;align-items:center"><span class="pbar"><i style="width:${o.have/o.need*100}%"></i></span><b class="small">${o.have}/${o.need}</b></div>${s==='done'?'<span class="small ok">✔ Récupéré</span>':s==='ready'?`<button class="gold claim" data-obj="${o.id}">Réclamer</button>`:`<button class="lnk small" data-miss="${o.t}">Voir ${o.need-o.have>1?`les ${o.need-o.have} manquantes`:'la manquante'} →</button>`}</div>`}).join('')}</div>`:''}
  ${ri!=null?`<h3 class="osec">Coffres de progression</h3>${msHTML(ri)}`:''}
  <div class="ctools" id="cgrid0" style="margin-top:22px"><input id="cq" type="search" placeholder="Chercher une carte…" value="${esc(CV.q)}"><div class="seg" id="cown">${[['all','Toutes'],['yes','Possédées'],['no','Manquantes']].map(([k,n])=>`<button class="${CV.own===k?'on':''}" data-own="${k}">${n} <i>${cnt(k)}</i></button>`).join('')}</div></div>
  ${chipsHTML(S)}
  <div class="cgrid2">${L.slice(0,CV.lim).map(c=>cardCell(c,idx.get(c.id))).join('')||'<p class="mute">Aucune carte ne correspond.</p>'}</div>${L.length>CV.lim?`<div class="more"><button class="ghost" id="more">Afficher plus (${fmt(L.length-CV.lim)})</button></div>`:''}`;
  const ap=$('app');
  $('back').onclick=()=>{CV.sel=null;CV.q='';CV.rars=[];rerender()};
  if($('bopen'))$('bopen').onclick=()=>{st.set=ri;st.evOn=0;save();CV.sel=null;go('boosters')};
  $('brecy').onclick=()=>recycleDialog(S,b.n);
  $('cown').onclick=e=>{const x=e.target.closest('[data-own]');if(x){CV.own=x.dataset.own;CV.lim=60;rerender()}};
  searchBind('cq','q');bindChips();moreBind();
  ap.onclick=e=>{
    if(view!=='collection')return;
    const ob=e.target.closest('[data-obj]');if(ob){const o=os.find(x=>x.id===ob.dataset.obj);if(o)claimObj(o,ob);return}
    const ms=e.target.closest('[data-miss]');if(ms){CV.own='no';const t=+ms.dataset.miss;CV.rars=t>=0?[t]:[];CV.q='';rerender();setTimeout(()=>{const g=$('cgrid0');if(g)g.scrollIntoView({behavior:'smooth'})},50);return}
    const fv=e.target.closest('[data-fav]');if(fv){st.fav=st.fav||[];const k=fv.dataset.fav,i=st.fav.indexOf(k);if(i>=0)st.fav.splice(i,1);else st.fav.push(k);save();rerender();return}
    const w=e.target.closest('[data-wish]');if(w){e.stopPropagation();toggleWish(+w.dataset.wish);rerender();return}
    const nb=e.target.closest('[data-bk]');if(nb){CV.sel=nb.dataset.bk;CV.own='all';CV.rars=[];CV.q='';rerender();window.scrollTo(0,0)}
  };
}
function recycleDialog(scope,label){
  let keep=1,maxT=3;
  const calc=()=>{let n=0,e=0;for(const c of scope){const x=owned(c)-keep;if(x>0&&c.t<=maxT&&!(st.vitrine||[]).includes(c.id)){n+=x;e+=x*RAR[c.t].ess*2}}return {n,e}};
  const draw=()=>{const r=calc();$('rcy').innerHTML=`<h2>Recycler les doublons</h2><p class="mute small">${esc(label)} : tu gardes ${keep} exemplaire${keep>1?'s':''} de chaque carte, tout ce qui dépasse est transformé en Essence bleue. Les cartes de ta vitrine ne sont jamais recyclées.</p>
    <div class="rrow"><span>Exemplaires à garder</span><button class="ghost sq" data-k="-1">−</button><b>${keep}</b><button class="ghost sq" data-k="1">+</button></div>
    <div class="rrow"><span>Rareté maximum recyclée</span><select id="rmax">${RAR.map((R,t)=>`<option value="${t}" ${t===maxT?'selected':''}>${R.k}</option>`).join('')}</select></div>
    <p class="rsum">${r.n?`<b>${fmt(r.n)}</b> carte${r.n>1?'s':''} → <span class="ess"></span> <b>${fmt(r.e)}</b> Essence`:'Rien à recycler avec ces réglages.'}</p>
    <div class="row"><button class="gold" id="rgo" ${r.n?'':'disabled'}>Recycler</button><button class="ghost" id="rno">Annuler</button></div>`;
    $('rcy').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{keep=Math.max(1,Math.min(5,keep+(+b.dataset.k)));draw()});
    $('rmax').onchange=e=>{maxT=+e.target.value;draw()};$('rno').onclick=closeModal;
    $('rgo').onclick=()=>{const r=calc();if(!r.n)return;for(const c of scope){const x=owned(c)-keep;if(x>0&&c.t<=maxT&&!(st.vitrine||[]).includes(c.id))st.own[c.id]=keep}st.ess+=r.e;st.stats.recy=(st.stats.recy||0)+r.n;save();hud();closeModal();sfx('r3');const h=$('hEss').getBoundingClientRect();burst(h.left,h.top+10,'#3fd0e8',40,120);toast(`${fmt(r.n)} doublons recyclés : +${fmt(r.e)} Essence bleue`);rerender()};
  };
  openModal('<div class="rcy" id="rcy"></div>');draw();
}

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
  const g=chB('arena');if(g)out.push({on:true,t:`${CHK[chA()].n} +${g} %`,v:g*.01});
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
function lanePow(side,i,ph){const M=MATCH,c=side?M.foe[i]:M.me[i];return power(c)*(side?1:mastM(c))*PHM[cls(c)][Math.min(ph,2)]*(1+(side?M.foeSyn:M.mySyn)+M.perm[side])*goldM(M.gold[side])}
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
      <div class="emb">${emblem(ti,1)}</div>
      <h2>${rankLabel(s)}</h2>
      ${need<Infinity?`<div class="bar" style="width:100%"><i style="width:${Math.min(100,st.rank.lp/need*100)}%"></i></div><p class="small"><b>${st.rank.lp}</b> / ${need} LP${st.rank.streak>1?` · 🔥 ${st.rank.streak} victoires d'affilée`:''}</p>`:`<p class="small"><b>${st.rank.lp}</b> LP</p>`}
      ${blocked?`<p class="pinned small">Promotion bloquée : termine les <a href="#missions" style="color:var(--gold2)">missions ${esc(TIERS[ti].n)}</a>.</p>`:''}
      <div class="ladder">${Array.from({length:31},(_,i)=>`<i class="${i<=s?'on':''}"></i>`).join('')}</div>
      <p class="small mute">Meilleur rang (à vie) : ${rankLabel(st.rank.peak)} · ${st.stats.wins} V / ${st.stats.games-st.stats.wins} D</p>
      <div class="row" style="justify-content:center"><span class="pill"><span class="ticket"></span>${st.tk}/${maxT()} tickets</span><span class="small mute" id="tkNext"></span></div>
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
  ${seasonHTML()}
  ${SB?`<section class="panel" style="margin-top:24px" id="board"><div class="row" style="justify-content:space-between"><h2>Classement</h2><div class="tabs2" id="btabs"><button aria-pressed="${BT==='rang'}" data-bt="rang">Arène</button><button aria-pressed="${BT==='cartes'}" data-bt="cartes">Collection</button></div></div><p class="small mute" style="margin:4px 0 10px">Clique sur un joueur pour voir sa vitrine et défier son équipe en duel amical.</p><div id="blist" class="blist"><p class="mute small">Chargement…</p></div>${USER?'':`<p class="small mute" style="margin-top:10px">Crée un compte pour apparaître dans le classement.</p>`}</section>`:''}`;
  if(SB)board();
  $('auto').onclick=()=>{autoTeam();sfx('click');rerender()};
  $('app').querySelector('.team').onclick=e=>{const sl=e.target.closest('[data-slot]');if(sl)pickFor(+sl.dataset.slot)};
  $('play').onclick=()=>{regen();if(st.tk<1)return;if(st.tk>=maxT())st.tkT=Date.now();st.tk--;save();newMatch();sfx('r2');rerender();window.scrollTo(0,0)};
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
  openModal(`<div class="prof"><div class="pemb">${emblem(ti,1)}</div><div><span class="fstage">Invocateur</span><h2>${esc(r.pseudo)}</h2><p>${rankLabel(r.rang)} · ${r.lp} LP</p>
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
function tickTk(){const t=$('tkNext');if(t)t.textContent=st.tk<maxT()?`+1 dans ${mmss(tReg()-(Date.now()-st.tkT))}`:''}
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
  if(M.ultNow&&!M.ult){const u=ultOf(M);if(u){M.ult=true;ultLane=u.i;mods[0].lane[u.i]*=(u.c.t>=5?2.2:1.8)+(perk('arena',2)?.3:0);L.push(`<b class="gold-t">ULTIME</b> de ${esc(champ(u.c).name)} sur ${LANES[u.i]} !`);bump('ult');st.stats.ult++;sfx('ult')}}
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
      if(s<28)st.rank.lp-=needLP(s);st.rank.s++;up=true;if(tierOf(st.rank.s)!==tierOf(s))st.rank.sh=3}
    seasonTrack();if(st.season)st.season.w=(st.season.w||0)+1;
  }else{st.rank.streak=0;lp=-(14+Math.floor(rnd(0,8)));st.rank.lp+=lp;addXP(8);
    const s=st.rank.s;
    if(s>=29&&st.rank.lp<APX[s-28]){st.rank.s--;msg=`Rétrogradé en ${rankLabel(st.rank.s)}.`}
    else if(st.rank.lp<0){
      if(s===0)st.rank.lp=0;
      else if((s%4===0||s===28)&&(st.rank.sh||0)>0){st.rank.lp=0;st.rank.sh--;msg=st.rank.sh?`Protection de rétrogradation : encore ${st.rank.sh} défaite${st.rank.sh>1?'s':''} à 0 LP avant de redescendre.`:'Protection de rétrogradation : dernière chance, la prochaine défaite à 0 LP te fait redescendre.'}
      else{st.rank.s=s===28?27:s-1;st.rank.lp=75;msg=`Rétrogradé en ${rankLabel(st.rank.s)}.`}}
    if(st.rank.s<28&&st.rank.lp<0)st.rank.lp=0}
  if(st.rank.s>st.rank.peak){for(let s=st.rank.peak+1;s<=st.rank.s;s++){const ti=tierOf(s),nt=tierOf(s-1)!==ti;st.ess+=nt?400*(ti+1):100*(ti+1);if(nt){st.bonus+=5;chState().eggs++}}st.rank.peak=st.rank.s}
  save();
  Object.assign(M,{stage:'end',win,lp,msg,up});
  sfx(win?'win':'lose');rerender();
  if(win&&!reduced()){const r=$('app').querySelector('.result').getBoundingClientRect();burst(r.left+r.width/2,r.top+30,'#2bd47d',44,280)}
  checkUnlocks();if(up)setTimeout(celebrate,1000);else setTimeout(flushUnlocks,1200);
}
function endHTML(){const M=MATCH;if(M.duel)return `<div class="result ${M.win?'win':'lose'}">${M.win?'VICTOIRE':'DÉFAITE'}<div class="small" style="font-family:Inter">Duel amical contre ${esc(M.duel)} · ${M.gain?`+${M.gain} Essence`:M.win?'récompenses de duel du jour déjà gagnées':'pas de LP en jeu'}</div></div><div class="row" style="justify-content:center;margin-top:12px"><button class="gold big" id="again">Retour à l'Arène</button></div>`;return `<div class="result ${M.win?'win':'lose'}">${M.win?'VICTOIRE':'DÉFAITE'}<div class="small" style="font-family:Inter">${M.lp>0?'+':''}${M.lp} LP${M.win?` · +${20+tierOf(M.s)*10} Essence`:''} · ${rankLabel(st.rank.s)} · ${st.rank.lp} LP</div></div>${M.msg?`<p class="pinned small" style="margin-top:10px">${esc(M.msg)}</p>`:''}<div class="row" style="justify-content:center;margin-top:12px"><button class="gold big" id="again">Retour à l'Arène</button></div>`}
function celebrate(){
  const s=st.rank.s,ti=tierOf(s);sfx('r4');
  openModal(`<div style="text-align:center;display:grid;gap:12px;justify-items:center;padding:10px"><div style="width:200px" class="emb glowup">${emblem(ti,1)}</div><p class="mute">Promotion !</p><h1>${rankLabel(s)}</h1><p>${tierOf(s-1)!==ti?`Nouveau palier : <b>+${fmt(400*(ti+1))} Essence</b> et <b>+5 énergie bonus</b> et <b>1 œuf de compagnon</b>. De nouvelles missions de rang sont disponibles.`:`+${fmt(100*(ti+1))} Essence bleue`}</p><button class="gold" id="cOk">Continuer</button></div>`);
  $('cOk').onclick=()=>{closeModal();setTimeout(flushUnlocks,300)};
}

/* ================= PARTENAIRE ================= */
VIEWS.partenaire=()=>{
  const S=chState(),a=chA(),flt=S.flt||'all';
  if(!a&&!Object.keys(S.own).length){
    $('app').innerHTML=`<div class="view-head"><div><h1>Tes <em>compagnons</em></h1><p>Ouvre ${Math.max(0,3-st.stats.open)||''} ${st.stats.open<3?`booster${3-st.stats.open>1?'s':''} pour choisir ton premier chibi.`:'Ton premier chibi t\'attend !'}</p></div></div>${st.stats.open>=3?'<button class="gold big" id="stp">Choisir mon premier compagnon</button>':''}`;
    if($('stp'))$('stp').onclick=starterPick;return;
  }
  const c=CHK[a],o=chOwn(a),L=chLevel(a),s=starOf(a),b=CBT[c.b],R=CRAR[c.r],cq=cqCur(),tc=treatCost();
  const owned=CHB.filter(x=>chOwn(x.k)).length;
  $('app').innerHTML=`<div class="view-head"><div><h1>Tes <em>compagnons</em></h1><p>Ton compagnon actif gagne de l'XP à chaque booster, match et quête, et t'offre son bonus. Réunis des exemplaires dans les œufs pour le faire évoluer ★2 puis ★3 : ça relève son niveau maximum et débloque ses talents et ses skins. Chaque tranche de 3 étoiles dans ta collection donne +1 énergie max.</p></div><span class="pill">${owned}/${CHB.length} chibis · ${totStars()} ★</span></div>
  <section class="chhero panel" style="--hc:${R.c}">
    <div class="chart"><img src="${chImg(a,o.sk||0)}" alt="${esc(c.n)}"><span class="chrar">${R.k}</span><span class="chstars">${[1,2,3].map(i=>`<i class="${i<=s?'on':''}">★</i>`).join('')}</span></div>
    <div class="chinfo">
      <div class="row" style="justify-content:space-between;align-items:flex-end"><div><span class="mute small">${b.ic} Compagnon ${b.n}</span><h2>${esc(c.s[o.sk||0][0])}</h2></div><span class="lvl">Niv. <b>${L.l}</b><small>/${L.cap}</small></span></div>
      <div class="bar xpbar"><i style="width:${L.need?L.xp/L.need*100:100}%"></i></div><p class="small mute">${L.need?`${fmt(L.xp)} / ${fmt(L.need)} XP`:s<3?`Niveau max pour ★${s}. Fais-le évoluer pour continuer.`:'Niveau maximum atteint !'}</p>
      <p class="chbonus"><b>${b.d(bval(a))}</b></p>
      <div class="talents">${b.t.map((t,i)=>`<div class="tal ${s>=i+2?'on':''}"><span>★${i+2}</span>${esc(t)}</div>`).join('')}</div>
      <div class="row chact">
        <button class="ghost" id="treat" ${!L.need||st.ess<tc?'disabled':''}>🍬 Friandise +150 XP · <span class="ess"></span> ${fmt(tc)}</button>
        ${s<3?`<button class="${canStar(a)?'gold':'ghost'}" id="starup" ${canStar(a)?'':'disabled'}>Évoluer ★${s+1} · ${Math.min(o.n,STARC[s])}/${STARC[s]} exemplaires · <span class="ess"></span> ${fmt(STARE[s])}</button>`:'<span class="pill" style="color:var(--gold2)">★★★ Évolution maximale</span>'}
      </div>
      <div class="skins chskins">${c.s.map((x,i)=>{const ok=skinOk(a,i);return `<button class="chskin ${i===(o.sk||0)?'sel':''}" data-sk="${i}" ${ok?'':'disabled'} title="${esc(x[0])}"><img src="${chImg(a,i)}" alt="" loading="lazy"><span>${ok?esc(x[0].replace(c.n,'').trim()||'Classique'):'🔒 '+skinReq(i)}</span></button>`}).join('')}</div>
    </div>
  </section>
  <div class="chgrid2">
    <section class="panel"><h3>Œufs</h3><p class="small mute">Chaque œuf contient un chibi au hasard. Un doublon compte comme exemplaire pour l'évolution. Légendaire garantie au plus tard au 10ᵉ Œuf de Runeterra (${10-(S.egp||0)} restants).</p>
      <div class="eggs">
        ${S.eggs?`<button class="eggbtn free" data-egg="r" data-free="1"><span class="egg3d" style="--ec:${EGG.r.c}"></span><b>Œuf gratuit ×${S.eggs}</b><small>Œuf de Runeterra</small></button>`:''}
        ${Object.entries(EGG).map(([k,E])=>`<button class="eggbtn" data-egg="${k}" ${st.ess<E.cost?'disabled':''}><span class="egg3d" style="--ec:${E.c}"></span><b>${E.n}</b><small><span class="ess"></span> ${fmt(E.cost)}</small><small class="mute">${E.w.map((w,i)=>w?`${CRAR[i].k} ${w} %`:'').filter(Boolean).join(' · ')}</small></button>`).join('')}
      </div></section>
    <section class="panel"><h3>Quête de compagnon</h3>${cq.done?'<p><b>✔ Toutes les quêtes sont terminées !</b></p>':`<p class="small mute">Quête ${cq.i+1}/${CQ.length}${cq.locked?` · 🔒 compagnon actif niveau ${cq.q.lv}`:''}</p><b>${esc(cq.q.txt)}</b><div class="row" style="margin-top:8px"><div class="bar" style="flex:1"><i style="width:${cq.p/cq.q.n*100}%;background:linear-gradient(90deg,#f0d58c,#c89b3c)"></i></div><span class="small">${cq.p}/${cq.q.n}</span>${cq.ok?'<button class="gold claim" id="cqc">Réclamer</button>':''}</div><p class="small mute" style="margin-top:6px">Récompense : 150 XP · 200 Essence${cq.q.egg?' · <b>1 œuf</b>':''}</p>`}</section>
  </div>
  <div class="row" style="justify-content:space-between;margin:26px 0 10px"><h2 style="margin:0">Collection de chibis</h2><div class="tabs" id="chf">${[['all','Tous'],...Object.entries(CBT).map(([k,v])=>[k,v.ic+' '+v.n])].map(([k,n])=>`<button class="ghost ${flt===k?'on':''}" data-f="${k}">${n}</button>`).join('')}</div></div>
  <div class="chcoll">${CHB.filter(x=>flt==='all'||x.b===flt).sort((x,y)=>(!!chOwn(y.k))-(!!chOwn(x.k))||y.r-x.r||x.n.localeCompare(y.n,'fr')).map(x=>{const ow=chOwn(x.k);return `<button class="chtile ${ow?'':'no'} ${x.k===a?'act':''}" data-ch="${x.k}" style="--hc:${CRAR[x.r].c}"><img src="${chImg(x.k,ow?ow.sk||0:0)}" alt="" loading="lazy"><span class="cht"><b>${ow?esc(x.n):'???'}</b><small>${ow?`${'★'.repeat(starOf(x.k))} · Niv. ${chLevel(x.k).l}`:CRAR[x.r].k} · ${CBT[x.b].ic}</small></span>${ow&&canStar(x.k)?'<i class="newdot"></i>':''}</button>`}).join('')}</div>`;
  const ap=$('app');
  ap.querySelector('.chskins').onclick=e=>{const t=e.target.closest('[data-sk]');if(t&&!t.disabled){o.sk=+t.dataset.sk;save();sfx('click');rerender()}};
  $('treat').onclick=()=>{const k=treatCost();if(st.ess<k||!chLevel(a).need)return;st.ess-=k;const d=today();if(S.tr.d!==d)S.tr={d,n:0};S.tr.n++;addXP(150,a);save();sfx('r2');const r=$('treat').getBoundingClientRect();burst(r.left+r.width/2,r.top,'#ff9ee8',20,90);rerender()};
  if($('starup'))$('starup').onclick=()=>{if(!canStar(a))return;const s0=starOf(a);st.ess-=STARE[s0];o.st=s0+1;save();sfx('r5');haptic([40,40,120]);const r=ap.querySelector('.chart').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2,'#f0d58c',80,240);confetti('#f0d58c',70);toast(`${c.n} évolue ★${s0+1} ! Niveau max ${CAP[s0]} · nouveau talent.`);rerender()};
  ap.querySelector('.eggs').onclick=e=>{const t=e.target.closest('[data-egg]');if(t&&!t.disabled)hatch(t.dataset.egg,!!t.dataset.free)};
  if($('cqc'))$('cqc').onclick=()=>{cqClaim();sfx('r3');toast('Quête terminée !');rerender()};
  $('chf').onclick=e=>{const t=e.target.closest('[data-f]');if(t){S.flt=t.dataset.f;rerender()}};
  ap.querySelector('.chcoll').onclick=e=>{const t=e.target.closest('[data-ch]');if(!t)return;const k=t.dataset.ch;if(chOwn(k)){S.act=k;save();sfx('level');rerender();window.scrollTo({top:0,behavior:'smooth'})}else toast(`${CHK[k].n} : à trouver dans les œufs (${CRAR[CHK[k].r].k}).`)};
};

/* ================= MISSIONS ================= */

/* ================= SUCCÈS ================= */
const ownT=t=>{let n=0;for(const c of CARDS)if(c.t===t&&owned(c))n++;return n};
const linesDone=()=>Object.keys(BYLINE).filter(k=>BYLINE[k].length>=3&&BYLINE[k].every(owned)).length;
const regAt=p=>BYREG.filter(L=>L.length&&L.filter(owned).length/L.length*100>=p).length;
const maxLv=()=>Math.max(0,...Object.keys(chState().own).map(k=>chLevel(k).l));const maxSt=()=>Math.max(0,...Object.keys(chState().own).map(starOf));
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
  A('m5','Collection','❖','Spécialiste','Atteins la maîtrise 5 sur un champion',()=>[Math.max(0,...CH.map((_,i)=>mastery(i).l)),5],500),
  A('m7','Collection','❖','Maître absolu','Atteins la maîtrise 7 (tous ses skins) sur un champion',()=>[CH.filter((_,i)=>mastery(i).l>=7).length,1],1500),
  A('m7x10','Collection','❖','Panthéon','Maîtrise 7 sur 10 champions',()=>[CH.filter((_,i)=>mastery(i).l>=7).length,10],6000),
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
  A('p3','Compagnons','♥','Petite bande','Réunis 5 chibis différents',()=>[Object.keys(chState().own).length,5],500),
  A('p15','Compagnons','♥','Ménagerie','Réunis 15 chibis différents',()=>[Object.keys(chState().own).length,15],1500),
  A('pall','Compagnons','♥','Tous les chibis !','Réunis les 47 chibis',()=>[Object.keys(chState().own).length,CHB.length],10000),
  A('ps2','Compagnons','♥','Évolution','Fais évoluer un chibi ★2',()=>[maxSt(),2],600),
  A('ps3','Compagnons','♥','Forme ultime','Fais évoluer un chibi ★3',()=>[maxSt(),3],3000),
  A('pl10','Compagnons','♥','Meilleurs amis','Monte un chibi au niveau 10',()=>[maxLv(),10],600),
  A('pl20','Compagnons','♥','Âme sœur','Monte un chibi au niveau 20',()=>[maxLv(),20],2000),
  A('k1','Divers','✚','Artisan','Fabrique une carte',()=>[st.stats.craft,1],100),
  A('k10','Divers','✚','Forgeron','Fabrique 10 cartes',()=>[st.stats.craft,10],400),
  A('bd0','Collection','◈','Premier contour','Obtiens 2 exemplaires d\'un même skin (contour Fer)',()=>[nbd(0),1],150),
  A('bd3','Collection','◈','Cadre doré','Obtiens un contour Or (5 exemplaires)',()=>[nbd(3),1],600),
  A('bd6','Collection','◈','Éclat de diamant','Obtiens un contour Diamant (10 exemplaires)',()=>[nbd(6),1],2000),
  A('bd9','Collection','◈','Challenger du classeur','Obtiens un contour Challenger (20 exemplaires)',()=>[nbd(9),1],6000),
  A('bd25','Collection','◈','Galerie encadrée','Obtiens 25 skins avec un contour Or ou mieux',()=>[nbd(3),25],3000),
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

function cobjHTML(){
  const all=allObjs(),rdy=all.filter(o=>objState(o)==='ready'),near=all.filter(o=>objState(o)==='lock'&&o.have>0).sort((a,b)=>(a.need-a.have)-(b.need-b.have)||b.have/b.need-a.have/a.need).slice(0,8),last=all.filter(o=>objState(o)==='done').sort((a,b)=>st.cobj[b.id]-st.cobj[a.id]).slice(0,6),done=all.length-all.filter(o=>objState(o)!=='done').length;
  const row=(o,s)=>`<div class="obj ${s} ${o.t<0?'big':''}" style="--cc:${o.t<0?'#f0d58c':RAR[o.t].c}"><div class="row" style="justify-content:space-between;gap:8px"><span class="otag">${o.t<0?'🏆':gemHTML(o.t,'xs')}${esc(o.label)}</span><span class="orew">${objRew(o)}</span></div><button class="lnk" data-cbk="${o.b.k}" style="justify-self:start;font-size:14px!important;color:var(--ink)!important">${esc(o.b.n)} →</button><div class="row" style="gap:10px;align-items:center"><span class="pbar"><i style="width:${o.have/o.need*100}%"></i></span><b class="small">${o.have}/${o.need}</b></div>${s==='ready'?`<button class="gold claim" data-cobj="${o.id}">Réclamer</button>`:s==='done'?'<span class="small ok">✔ Récupéré</span>':`<span class="small mute">Il en manque ${o.need-o.have}</span>`}</div>`;
  return `<h2 style="margin:32px 0 6px">Objectifs de collection <span class="mute small">${done} / ${all.length}</span></h2><p class="mute small" style="max-width:760px">Réunis toutes les cartes d'une rareté dans une région ou une ligne de skins, puis le classeur complet : chaque objectif rapporte de l'Essence, et les plus durs de l'énergie ou un œuf.</p>
  ${rdy.length?`<h3 class="osec">À réclamer (${rdy.length})</h3><div class="objs">${rdy.slice(0,12).map(o=>row(o,'ready')).join('')}</div>`:''}
  <h3 class="osec">Presque complets</h3><div class="objs">${near.map(o=>row(o,'lock')).join('')||'<p class="mute">Ouvre des boosters pour commencer.</p>'}</div>
  ${last.length?`<h3 class="osec">Derniers objectifs atteints</h3><div class="objs">${last.map(o=>row(o,'done')).join('')}</div>`:''}`;
}
VIEWS.missions=()=>{
  const ti=tierOf(st.rank.s),d=dailyState();
  $('app').innerHTML=`<div class="view-head"><div><h1>Missions</h1><p>Les missions de rang débloquent ta promotion vers le palier suivant de l'Arène. Les quêtes du jour se renouvellent à minuit.</p></div><a class="ghost achlink" href="#missions" onclick="document.getElementById('succes').scrollIntoView({behavior:'smooth'});return false">🏅 Succès ${ACH.filter(a=>(st.ach||{})[a.id]).length}/${ACH.length}</a></div>
  <h2 style="margin-bottom:12px">Quêtes du jour</h2>
  <div class="daily">${d.ids.map(id=>{const q=DAILY.find(x=>x.id===id),p=Math.min(d.prog[q.k]||0,q.n),ok=p>=q.n,cl=d.claimed[id];return `<div class="mis ${cl?'done':''}"><span class="ck">${cl?'✓':''}</span><div><b>${esc(q.txt)}</b><div class="small mute">+120 Essence · +1 énergie · +30 XP compagnon</div>${!d.rr&&!cl&&!ok?`<button class="lnk small rr" data-rr="${id}">↻ Changer cette quête</button>`:''}</div>${ok&&!cl?`<button class="gold claim" data-d="${id}">Réclamer</button>`:`<span class="pr">${p}/${q.n}</span>`}<div class="bar mbar"><i style="width:${p/q.n*100}%"></i></div></div>`}).join('')}</div>
  ${(()=>{const all=d.ids.every(id=>d.claimed[id]);return `<div class="dchest ${d.chest?'done':all?'ready':''}"><span class="dci">🎁</span><div><b>Coffre du jour</b><div class="small mute">${d.chest?'Ouvert ! Reviens demain pour trois nouvelles quêtes.':all?'Tes trois quêtes sont terminées : ouvre-le !':`Termine les trois quêtes pour l'ouvrir (${d.ids.filter(id=>d.claimed[id]).length}/3).`} · +2 énergie · +200 Essence</div></div>${all&&!d.chest?'<button class="gold claim" id="dchest">Ouvrir</button>':''}</div>`})()}
  <h2 style="margin:32px 0 12px">Missions de rang</h2>
  <div class="tiers">${TIERS.map((T,t)=>{const lock=t>ti;return `<div class="panel tier ${lock?'locked':''}"><div class="emb">${emblem(t)}</div><div><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="font-size:20px">${T.n}</h3><span class="small mute">${lock?'🔒 Atteins ce palier pour débloquer':tierDone(t)?'✔ Promotion débloquée':`${MIS[t].filter(misDone).length}/3 · requis pour la promotion`}</span></div>
    <div class="mlist">${MIS[t].map((m,i)=>{const [a,b]=misProg(m),ok=a>=b,cl=st.claimed[t+'-'+i];return `<div class="mis ${ok?'done':''}"><span class="ck">${ok?'✓':''}</span><div>${lock&&m.t==='card'?'Trouve une carte secrète…':misText(m)}<div class="small mute">+${misReward(t)} Essence</div></div>${!lock&&ok&&!cl?`<button class="gold claim" data-m="${t}-${i}">Réclamer</button>`:`<span class="pr">${cl?'Réclamée':`${fmt(Math.min(a,b))}/${fmt(b)}`}</span>`}${!ok?`<div class="bar mbar"><i style="width:${Math.min(100,a/b*100)}%"></i></div>`:''}</div>`}).join('')}</div></div></div>`}).join('')}</div>${cobjHTML()}${achHTML()}`;
  $('app').onclick=e=>{
    if(view!=='missions')return;
    const co=e.target.closest('[data-cobj]');if(co){const o=allObjs().find(x=>x.id===co.dataset.cobj);if(o)claimObj(o,co);return}
    const cb=e.target.closest('[data-cbk]');if(cb){CV.sel=cb.dataset.cbk;CV.own='all';CV.rars=[];CV.q='';go('collection');window.scrollTo(0,0);return}
    const b=e.target.closest('[data-m]');if(b){st.claimed[b.dataset.m]=1;st.ess+=misReward(+b.dataset.m.split('-')[0]);save();sfx('level');const r=b.getBoundingClientRect();burst(r.left+r.width/2,r.top,'#f0d58c',18,90);toast('Récompense récupérée !');rerender()}
    const rr=e.target.closest('[data-rr]');if(rr){const d=dailyState();if(d.rr)return;const used=d.ids.map(i=>DAILY.find(x=>x.id===i).k),alt=DAILY.filter(x=>!used.includes(x.k));if(!alt.length)return;const nq=pick(alt);d.ids=d.ids.map(i=>i===rr.dataset.rr?nq.id:i);d.rr=1;save();sfx('click');toast(`Nouvelle quête : ${nq.txt}`);rerender();return}
    if(e.target.closest('#dchest')){const d=dailyState();if(d.chest||!d.ids.every(id=>d.claimed[id]))return;d.chest=1;st.bonus+=2;st.ess+=200;save();hud();sfx('r4');haptic([30,40,80]);const r=$('dchest').getBoundingClientRect();burst(r.left+r.width/2,r.top,'#f0d58c',50,180);confetti('#f0d58c',40);toast('Coffre du jour : +2 énergie · +200 Essence');rerender();return}
    const q=e.target.closest('[data-d]');if(q){const d=dailyState();d.claimed[q.dataset.d]=1;st.ess+=120;st.bonus+=1;addXP(30);save();sfx('level');toast('+120 Essence · +1 énergie');rerender()}
  };
};



/* ================= SAISONS CLASSÉES ================= */
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const seasonKey=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');
const seasonName=k=>{const [y,m]=k.split('-');return `Saison ${MOIS[+m-1]} ${y}`};
const seasonEnd=()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth()+1,1)};
function seasonLeft(){const ms=seasonEnd()-Date.now(),d=Math.floor(ms/864e5),h=Math.floor(ms%864e5/36e5);return d?`${d} j ${h} h`:`${h} h ${Math.floor(ms%36e5/6e4)} min`}
const SREW=ti=>({ess:[300,600,1000,1600,2500,3800,5500,8000,11000,15000][ti],en:Math.min(10,2+ti),egg:ti>=3?(ti>=6?2:1):0});
function seasonTrack(){if(!st.season)st.season={k:seasonKey(),best:st.rank.s};if(st.rank.s>st.season.best)st.season.best=st.rank.s}
function seasonCheck(){
  const k=seasonKey();
  if(st.rank.s>=29&&st.rank.lp<APX[st.rank.s-28])st.rank.lp+=APX[st.rank.s-28];
  if(!st.season){st.season={k,best:st.rank.s};save();return false}
  if(st.season.k===k)return false;
  const old=st.season,ti=tierOf(old.best),r=SREW(ti);
  st.seasons=(st.seasons||[]).concat([{k:old.k,best:old.best,wins:old.w||0}]).slice(-24);
  st.ess+=r.ess;st.bonus+=r.en;if(r.egg){const c=chState();c.eggs=(c.eggs||0)+r.egg}
  const from=st.rank.s;st.rank.s=Math.max(0,st.rank.s-6);st.rank.lp=0;st.rank.streak=0;
  st.season={k,best:st.rank.s,w:0};notify(`${seasonName(old.k)} terminée : ${rankLabel(old.best)}, +${fmt(r.ess)} Essence.`,'🏆','arena');save();hud();
  openModal(`<div class="seasonend"><div class="small mute" style="letter-spacing:.2em;text-transform:uppercase">Fin de saison</div><h2>${esc(seasonName(old.k))}</h2>
   <div class="emb big">${emblem(ti,1)}</div><p>Meilleur rang atteint : <b>${rankLabel(old.best)}</b></p>
   <div class="srew"><span>💎 +${fmt(r.ess)} Essence</span><span>⚡ +${r.en} énergie</span>${r.egg?`<span>🥚 +${r.egg} œuf${r.egg>1?'s':''}</span>`:''}</div>
   <p class="small mute">Nouvelle saison : ${esc(seasonName(k))}. Ton rang redescend d'un palier et demi (${rankLabel(from)} → ${rankLabel(st.rank.s)}), mais tes missions déjà faites restent acquises. Fais mieux ce mois-ci !</p>
   <button class="gold" id="seasOk">C'est parti</button></div>`);
  $('seasOk').onclick=()=>{closeModal();setTimeout(()=>{if(!dailyGift())flushUnlocks()},300)};sfx('r4');confetti(TIERS[ti].b,60);return true
}
function seasonHTML(){const S=st.season||{k:seasonKey(),best:st.rank.s},ti=tierOf(S.best),r=SREW(ti),H=(st.seasons||[]).slice(-6).reverse();
  return `<div class="panel season"><div class="row" style="justify-content:space-between"><div><div class="small mute" style="letter-spacing:.15em;text-transform:uppercase">Classé</div><h3>${esc(seasonName(S.k))}</h3></div><span class="pill">⏳ ${seasonLeft()}</span></div>
   <p class="small">Meilleur rang cette saison : <b>${rankLabel(S.best)}</b>. Récompense de fin de saison actuelle : <b>${fmt(r.ess)}</b> Essence · ${r.en} énergie${r.egg?` · ${r.egg} œuf${r.egg>1?'s':''}`:''}.</p>
   <div class="stiers">${TIERS.map((T,t)=>`<span class="${t<=ti?'on':''}" title="${T.n} : ${fmt(SREW(t).ess)} Essence">${emblem(t)}</span>`).join('')}</div>
   ${H.length?`<div class="small mute" style="margin-top:8px">Saisons passées : ${H.map(h=>`${esc(seasonName(h.k).replace('Saison ',''))} · <b>${rankLabel(h.best)}</b>`).join(' — ')}</div>`:''}
   <p class="small mute">Le 1er du mois, ton rang redescend d'un palier et demi et tu touches la récompense de ton meilleur rang.</p></div>`}


/* ================= NOTIFICATIONS ================= */
function notify(txt,ic='🔔',v=''){st.notif=(st.notif||[]).concat([{ts:Date.now(),txt,ic,v}]).slice(-20);save();bellDot()}
function liveNotifs(){const L=[];
  if(st.en>=maxE())L.push({ic:'⚡',txt:'Ton énergie est pleine : ouvre des boosters pour ne rien perdre.',v:'boosters'});
  const u=unclaimed();if(u)L.push({ic:'📜',txt:`${u} mission${u>1?'s':''} de rang à réclamer.`,v:'missions'});
  const d=dailyState(),dq=d.ids.filter(id=>{const q=DAILY.find(x=>x.id===id);return (d.prog[q.k]||0)>=q.n&&!d.claimed[id]}).length;if(dq)L.push({ic:'☀',txt:`${dq} quête${dq>1?'s':''} du jour à réclamer.`,v:'missions'});
  if(d.ids.every(id=>d.claimed[id])&&!d.chest)L.push({ic:'🎁',txt:'Ton coffre du jour est prêt.',v:'missions'});
  const o=allObjs().filter(x=>objState(x)==='ready').length;if(o)L.push({ic:'🏅',txt:`${o} objectif${o>1?'s':''} de collection à réclamer.`,v:'collection'});
  const c=chState();if(c.eggs>0)L.push({ic:'🥚',txt:`${c.eggs} œuf${c.eggs>1?'s':''} à faire éclore.`,v:'partenaire'});
  const q=cqCur();if(q&&q.ok)L.push({ic:'⭐',txt:'Quête de compagnon terminée.',v:'partenaire'});
  if(Object.keys(c.own).some(canStar))L.push({ic:'✨',txt:'Un compagnon peut évoluer.',v:'partenaire'});
  return L}
function bellDot(){const b=$('bDot');if(!b)return;const n=liveNotifs().length+(st.notif||[]).filter(x=>x.ts>(st.notifSeen||0)).length;b.textContent=n>9?'9+':n||'';b.classList.toggle('on',n>0)}
function ago(ts){const m=Math.round((Date.now()-ts)/6e4);return m<1?"à l'instant":m<60?`il y a ${m} min`:m<1440?`il y a ${Math.round(m/60)} h`:`il y a ${Math.round(m/1440)} j`}
function bellOpen(){let el=$('bellp');if(el){el.remove();return}
  const L=liveNotifs(),H=(st.notif||[]).slice().reverse(),seen=st.notifSeen||0;
  el=document.createElement('div');el.id='bellp';el.className='bellp';
  el.innerHTML=`<div class="bph"><b>Notifications</b>${H.length?'<button class="lnk small" id="bClr">Tout effacer</button>':''}</div>
   ${L.length?`<div class="bps">À faire</div>${L.map(x=>`<button class="bpi" data-v="${x.v}"><span>${x.ic}</span><div>${esc(x.txt)}</div></button>`).join('')}`:''}
   ${H.length?`<div class="bps">Récemment</div>${H.map(x=>`<button class="bpi ${x.ts>seen?'new':''}" data-v="${x.v||''}"><span>${x.ic}</span><div>${esc(x.txt)}<small>${ago(x.ts)}</small></div></button>`).join('')}`:''}
   ${!L.length&&!H.length?'<p class="small mute" style="padding:14px">Rien de neuf. Tout est à jour !</p>':''}`;
  document.body.appendChild(el);st.notifSeen=Date.now();save();bellDot();
  el.onclick=e=>{if(e.target.id==='bClr'){st.notif=[];save();el.remove();bellOpen();return}const b=e.target.closest('.bpi');if(b){el.remove();if(b.dataset.v)go(b.dataset.v)}};
  setTimeout(()=>document.addEventListener('pointerdown',function f(e){if(!el.contains(e.target)&&e.target.closest('#hBell')==null){el.remove();document.removeEventListener('pointerdown',f)}}),0)}


/* ================= ÉNERGIE EXPLIQUÉE ================= */
const fullIn=()=>{regen();const M=maxE();if(st.en>=M)return 0;return (M-st.en-1)*eReg()+(eReg()-(Date.now()-st.enT))};
const dur=ms=>{const m=Math.ceil(ms/6e4);return m<60?`${m} min`:`${Math.floor(m/60)} h${m%60?' '+String(m%60).padStart(2,'0'):''}`};
function energyModal(){regen();const M=maxE(),d=dailyState(),dq=d.ids.filter(id=>d.claimed[id]).length,o=allObjs().filter(x=>objState(x)==='ready').length;
  const way=(ic,t,st_,v)=>`<button class="eway" ${v?`data-ev="${v}"`:''}><span>${ic}</span><div><b>${t}</b><small>${st_}</small></div>${v?'<i>→</i>':''}</button>`;
  openModal(`<div class="enm"><div class="enh"><span class="bolt big"></span><div><div class="small mute" style="letter-spacing:.15em;text-transform:uppercase">Ton énergie</div><h2>${st.en} / ${M}${st.bonus?` <span class="enb">+${st.bonus} bonus</span>`:''}</h2></div></div>
   <div class="energy">${Array.from({length:M},(_,i)=>`<i class="${i<st.en?'on':''}"></i>`).join('')}${Array.from({length:Math.min(st.bonus,20)},()=>'<i class="bon"></i>').join('')}</div>
   <p class="enr">${st.en>=M?'<b>Réserve pleine.</b> Ouvre des boosters, sinon la recharge est perdue !':`Prochaine énergie dans <b id="emNext">${mmss(eReg()-(Date.now()-st.enT))}</b> · réserve pleine dans <b>${dur(fullIn())}</b>`}</p>
   <div class="enrules">
    <div><span>📦</span><p><b>1 booster = 1 énergie.</b> C'est la seule limite d'ouverture.</p></div>
    <div><span>⏱</span><p><b>+1 énergie toutes les ${Math.round(eReg()/6e4)} minutes</b>, même quand le jeu est fermé, jusqu'à ${M}. Soit environ ${Math.round(60/(eReg()/6e4))} boosters par heure.</p></div>
    <div><span>⚠</span><p><b>Au maximum, la recharge s'arrête.</b> Reviens au moins toutes les ${dur(M*eReg())} pour ne rien gaspiller.</p></div>
    <div><span class="bolt bonus"></span><p><b>L'énergie bonus</b> (violette) dépasse le maximum et ne disparaît jamais. Elle est utilisée en premier.</p></div>
   </div>
   <h3 style="margin:6px 0 2px">Gagner plus d'énergie</h3>
   <div class="eways">
    ${way('☀','Quêtes du jour',`${dq}/3 réclamées · +1 énergie chacune`,'missions')}
    ${way('🎁','Coffre du jour',d.chest?'Déjà ouvert aujourd\'hui':'Les 3 quêtes terminées · +2 énergie','missions')}
    ${way('📅','Connexion quotidienne',`Jour ${st.streak||1}/7 · jusqu'à +8 énergie`,'')}
    ${way('🏅','Objectifs de collection',o?`${o} à réclamer maintenant !`:'Énergie sur les objectifs Légendaire et plus','collection')}
    ${way('⭐','Évolue tes compagnons','Toutes les 3 étoiles : +1 énergie max','partenaire')}
    ${way('✨','Cadeaux surprises','Un 🎁 apparaît parfois à l\'écran : attrape-le !','')}
   </div>
   <button class="gold" id="emOk" style="width:100%">Compris</button></div>`);
  $('emOk').onclick=closeModal;$('mbox').querySelector('.eways').onclick=e=>{const b=e.target.closest('[data-ev]');if(b){closeModal();go(b.dataset.ev)}};
  const t=setInterval(()=>{const x=$('emNext');if(!x){clearInterval(t);return}regen();x.textContent=mmss(eReg()-(Date.now()-st.enT))},1000)}

/* ================= TUTORIEL & GUIDE DU DÉBUTANT ================= */
const TUTS=()=>[
 {ic:'🃏',h:'Collectionne tous les skins',p:`Chaque booster contient <b>6 cartes</b> : des skins de League of Legends rangés par région. Le but : remplir tes <b>classeurs</b> (${fmt(CARDS.length)} cartes à trouver) et décrocher médailles et récompenses.`},
 {ic:'⚡',h:'L\'énergie, ta limite d\'ouverture',p:`Un booster coûte <b>1 énergie</b>. Elle se recharge toute seule : <b>+1 toutes les 6 minutes</b>, même jeu fermé, jusqu'à 10. Les quêtes, coffres et cadeaux donnent de l'<b>énergie bonus</b> en plus.`},
 {ic:'⚔',h:'Tes cartes se battent',p:`Dans l'<b>Arène</b>, compose une équipe de 5 cartes (une par poste) et affronte des adversaires pour grimper de <b>Fer à Challenger</b>. Plus tes cartes sont rares, plus elles frappent fort.`},
 {ic:'💎',h:'Rien ne se perd',p:`Les doublons rapportent de l'<b>Essence bleue</b> et font monter le <b>contour</b> du skin. L'Essence sert à fabriquer les cartes qui te manquent, à acheter au <b>Marché</b> et à nourrir ton <b>compagnon</b>.`}];
function tutorial(first){let i=0;const TT=TUTS();
  const draw=()=>{const T=TT[i];openModal(`<div class="tuto"><div class="tdots">${TT.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><div class="tic">${T.ic}</div><h2>${T.h}</h2><p>${T.p}</p>
    ${i===TT.length-1&&first?'<p class="small mute">Cadeau de bienvenue : 300 Essence et 3 énergies bonus. Le Guide du débutant (en bas à gauche) t\'accompagne pas à pas.</p>':''}
    <div class="row" style="justify-content:space-between;width:100%">${i?'<button class="ghost" id="tPrev">←</button>':'<span></span>'}<button class="gold big" id="tNext">${i<TT.length-1?'Suivant':first?'Ouvrir mon premier booster':'Compris'}</button></div>
    ${first&&SB&&!USER&&i===TT.length-1?'<button class="lnk small" id="tAcc">Créer un compte pour sauvegarder ma progression</button>':''}</div>`);
    if($('tPrev'))$('tPrev').onclick=()=>{i--;draw()};
    $('tNext').onclick=()=>{if(i<TT.length-1){i++;sfx('click');draw();return}fin()};
    if($('tAcc'))$('tAcc').onclick=()=>{fin(1)}};
  const fin=acc=>{if(first){st.seen=true;st.gift=today();save()}closeModal();if(acc)account();else{if(first)go('boosters');setTimeout(flushUnlocks,300)}guideDraw()};
  draw()}
const GSTEPS=[
 {k:'open',t:'Ouvre ton premier booster',d:'Touche le booster sur la page Boosters. Ça coûte 1 énergie ⚡.',v:'boosters',sel:'#pack',r:{en:1},ok:()=>st.stats.open>=1},
 {k:'see',t:'Inspecte une carte',d:'Dans ta Collection, touche une carte pour voir sa fiche, son contour et sa puissance.',v:'collection',sel:'.card:not(.ghost)',r:{ess:100},ok:()=>!!(st.tut&&st.tut.seen)},
 {k:'buddy',t:'Choisis ton compagnon',d:'Ouvre 3 boosters, puis va dans Partenaire : il te donne un bonus permanent.',v:'partenaire',sel:'.chibi,.egg,[data-starter]',r:{ess:150},ok:()=>!!chA()},
 {k:'team',t:'Compose ton équipe',d:'Dans l\'Arène, clique sur « Équipe auto » pour placer tes 5 meilleures cartes.',v:'arena',sel:'#auto',r:{ess:100},ok:()=>st.team.every(Boolean)},
 {k:'match',t:'Joue ton premier match classé',d:'Lance une partie, choisis tes tactiques et détruis le Nexus adverse.',v:'arena',sel:'#play',r:{en:2},ok:()=>st.stats.games>=1},
 {k:'daily',t:'Réclame une quête du jour',d:'Trois quêtes chaque jour, chacune donne de l\'énergie. Les trois = un coffre.',v:'missions',sel:'.daily .claim,.daily',r:{ess:150},ok:()=>Object.keys(dailyState().claimed).length>0||!!(st.tut&&st.tut.dq)},
 {k:'wish',t:'Repère une carte qui te manque',d:'Dans un classeur, les cartes manquantes sont en fantôme. Touche le ♡ pour l\'ajouter à tes recherches.',v:'collection',sel:'.wish,[data-bk]',r:{ess:150},ok:()=>(st.wish||[]).length>0||Object.keys(st.cobj||{}).length>0},
 {k:'market',t:'Fais un tour au Marché',d:'Achète les cartes qui te manquent aux autres joueurs, ou vends tes doublons.',v:'marche',sel:'',r:{ess:100},ok:()=>!!(st.tut&&st.tut.mk)}];
const GFIN={en:3,ess:500};
function guideState(){if(!st.tut){st.tut={done:{}};if(st.seen&&st.stats.open>40)st.tut.off=1}st.tut.done=st.tut.done||{};return st.tut}
const gCur=()=>{const g=guideState();return GSTEPS.find(x=>!g.done[x.k])};
const rewTxt=r=>[r.ess?`+${r.ess} Essence`:'',r.en?`+${r.en} énergie`:''].filter(Boolean).join(' · ');
let GREADY=false;
function guideTick(){if(!GREADY)return;const g=guideState();if(g.off||g.fin||!st.seen)return;let ch=false;
  for(const x of GSTEPS){if(g.done[x.k])continue;if(x.ok()){g.done[x.k]=Date.now();if(x.r.ess)st.ess+=x.r.ess;if(x.r.en)st.bonus+=x.r.en;ch=true;setTimeout(()=>{toast(`Guide ✔ ${x.t} : ${rewTxt(x.r)}`);sfx('level')},400)}}
  if(!gCur()&&!g.fin){g.fin=Date.now();st.ess+=GFIN.ess;st.bonus+=GFIN.en;ch=true;setTimeout(()=>{openModal(`<div class="tuto"><div class="tic">🎓</div><h2>Guide terminé !</h2><p>Tu connais maintenant tout HexPocket. Bonus de fin : <b>${rewTxt(GFIN)}</b>.</p><p class="small mute">Prochains objectifs : remplir tes classeurs, monter en rang chaque saison, et faire grimper les contours de tes skins préférés.</p><button class="gold big" onclick="closeModal()">Merci !</button></div>`);confetti('#c8aa6e',60);sfx('r4')},900)}
  if(ch){save();setTimeout(hud,0)}const sig=[view,Object.keys(g.done).length,g.min,g.off,g.fin,!!st.seen,document.body.classList.contains('gated')].join();if(sig!==GSIG||ch){GSIG=sig;guideDraw()}else guideCoach()}
let GSIG='';
function guideDraw(){if(!GREADY)return;let el=$('guide');const g=guideState(),x=gCur();
  document.querySelectorAll('.coachx').forEach(n=>n.classList.remove('coachx'));
  if(g.off||g.fin||!x||!st.seen||document.body.classList.contains('gated')){if(el)el.remove();return}
  if(!el){el=document.createElement('div');el.id='guide';el.className='guide';document.body.appendChild(el)}
  const n=Object.keys(g.done).length;el.classList.toggle('min',!!g.min);
  el.innerHTML=g.min?`<button class="gpill" id="gMax">🎓 Guide ${n}/${GSTEPS.length}</button>`:`<div class="gh"><b>🎓 Guide du débutant</b><span>${n}/${GSTEPS.length}</span><button class="gx" id="gMin" title="Réduire">–</button></div>
   <div class="gbar"><i style="width:${n/GSTEPS.length*100}%"></i></div>
   <div class="gstep"><b data-n="🎓 ${n+1}/${GSTEPS.length}">${x.t}</b><p>${x.d}</p><div class="row" style="justify-content:space-between"><span class="grew">🎁 ${rewTxt(x.r)}</span>${view!==x.v?`<button class="gold" id="gGo">Y aller →</button>`:'<span class="small mute">C\'est ici !</span>'}</div></div>
   <div class="gft"><button class="lnk small" id="gHelp">Revoir les règles</button><button class="lnk small" id="gOff">Masquer le guide</button></div>`;
  if($('gMax'))$('gMax').onclick=()=>{g.min=0;save();guideDraw()};
  if($('gMin'))$('gMin').onclick=()=>{g.min=1;save();guideDraw()};
  if($('gGo'))$('gGo').onclick=()=>go(x.v);
  if($('gHelp'))$('gHelp').onclick=()=>tutorial(0);
  if($('gOff'))$('gOff').onclick=()=>{g.off=1;save();guideDraw();toast('Guide masqué. Tu peux le relancer avec le bouton ? en bas de page.')};
  guideCoach()}
function guideCoach(){const g=guideState(),x=gCur();if(!x||g.off||g.fin||g.min||!st.seen)return;if(document.querySelector('.coachx'))return;
  {if(view===x.v&&x.sel){const t=document.querySelector('#app '+x.sel.split(',').join(',#app '));if(t)t.classList.add('coachx')}else if(view!==x.v){const nb=document.querySelector(`#nav [data-v=${x.v}]`);if(nb)nb.classList.add('coachx')}}}
function helpOpen(){const g=guideState();openModal(`<div class="tuto"><div class="tic">❔</div><h2>Comment jouer</h2>
  <div class="eways" style="width:100%">
   <button class="eway" id="hR"><span>📖</span><div><b>Les règles en 4 étapes</b><small>Collection, énergie, Arène, Essence</small></div><i>→</i></button>
   <button class="eway" id="hE"><span>⚡</span><div><b>L'énergie et la limite d'ouverture</b><small>Recharge, maximum, énergie bonus</small></div><i>→</i></button>
   <button class="eway" id="hG"><span>🎓</span><div><b>${g.fin?'Guide terminé':'Guide du débutant'}</b><small>${g.fin?'Bravo, tout est fait !':`${Object.keys(g.done).length}/${GSTEPS.length} étapes · ${g.off?'masqué : clique pour le réafficher':'affiché en bas à gauche'}`}</small></div>${g.fin?'':'<i>→</i>'}</button>
   <button class="eway" id="hS"><span>${st.mute?'🔇':'🔊'}</span><div><b>Son : ${st.mute?'coupé':'activé'}</b><small>Clique pour ${st.mute?'réactiver':'couper'} le son</small></div></button>
  </div><button class="ghost" onclick="closeModal()" style="width:100%">Fermer</button></div>`);
  $('hS').onclick=()=>{st.mute=!st.mute;save();hud();helpOpen()};
  $('hR').onclick=()=>tutorial(0);$('hE').onclick=energyModal;$('hG').onclick=()=>{if(g.fin)return;g.off=0;g.min=0;save();closeModal();guideDraw()}}

/* ================= MARCHÉ & ÉCHANGES ================= */
const MK={tab:'buy',q:'',r:-1,miss:0,list:null,mine:null,trades:null,busy:false};
const myPseudo=()=>st.pseudo||(USER&&pseudoOf(USER))||'Invocateur';
const priceHint=c=>Math.max(50,Math.round(RAR[c.t].forge*.3/50)*50);
const errMsg=e=>{const m=(e&&e.message)||String(e);return /indisponible|introuvable|limite|connexion|toi-même|possédée|synchronis/.test(m)?m.replace(/^.*?:\s*/,''):'Le serveur ne répond pas, réessaie.'};
function ownDec(id){st.own[id]=(st.own[id]||0)-1;if(st.own[id]<=0){delete st.own[id];st.team=st.team.map(x=>x===id?0:x);st.vitrine=(st.vitrine||[]).filter(x=>x!==id)}}
function ownInc(id){if(!BYID[id])return;const isNew=!owned(BYID[id]);st.own[id]=(st.own[id]||0)+1;markGot(id);mxUp(id);if(isNew){st.stats.news++;bump('new')}}
let MKT=null;
async function mkCollect(){
  if(!SB||!USER)return;
  try{
    const a=await SB.rpc('market_collect');if(!a.error)for(const r of a.data||[]){st.ess+=r.price;st.stats.sold=(st.stats.sold||0)+1;{const t=`${r.buyer_pseudo||'Un joueur'} a acheté ${BYID[r.card]?BYID[r.card].name:'ta carte'} : +${fmt(r.price)} Essence`;toast(t);notify(t,'🏷','marche')}}
    const b=await SB.rpc('trade_collect');if(!b.error)for(const r of b.data||[]){const g=BYID[r.give],w=BYID[r.want];if(r.status==='accepted'){ownInc(r.want);st.stats.trades=(st.stats.trades||0)+1;{const t=`Échange accepté par ${r.to_pseudo} : tu reçois ${w?w.name:'une carte'} !`;toast(t);notify(t,'⇄','collection')};sfx('r3')}else{ownInc(r.give);{const t=`${r.to_pseudo} a refusé ton échange : ${g?g.name:'ta carte'} te revient.`;toast(t);notify(t,'⇄','marche')}}}
    if((a.data||[]).length||(b.data||[]).length){save();hud();if(view==='marche')mkLoad(true)}
    const t=await SB.from('trades').select('id').eq('to_uid',USER.id).eq('status','pending');MK.inc=(t.data||[]).length;const d=$('kDot');if(d)d.classList.toggle('on',MK.inc>0);
  }catch(e){}
}
function mkStart(){clearInterval(MKT);if(SB&&USER){mkCollect();MKT=setInterval(mkCollect,60e3)}}
async function mkLoad(force){
  if(!SB||!USER)return;if(MK.busy&&!force)return;MK.busy=true;
  try{
    const [l,m,t]=await Promise.all([
      SB.from('market').select('id,seller,seller_pseudo,card,price,created_at').eq('status','open').order('created_at',{ascending:false}).limit(300),
      SB.from('market').select('id,card,price,status,buyer_pseudo,created_at,sold_at').eq('seller',USER.id).order('created_at',{ascending:false}).limit(40),
      SB.from('trades').select('*').or(`from_uid.eq.${USER.id},to_uid.eq.${USER.id}`).order('created_at',{ascending:false}).limit(60)]);
    MK.list=(l.data||[]).filter(x=>BYID[x.card]);MK.mine=(m.data||[]).filter(x=>BYID[x.card]);MK.trades=(t.data||[]).filter(x=>BYID[x.give]&&BYID[x.want]);MK.err=l.error||m.error||t.error;
  }catch(e){MK.err=e}
  MK.busy=false;if(view==='marche')mkRender();
}
const mkMini=(c,extra='')=>`<div class="mkcard" data-card="${c.id}">${cardHTML(c,{cls:'nozoom'})}${extra}</div>`;
VIEWS.marche=()=>{if(st.tut&&!st.tut.mk){st.tut.mk=1;save()}
  if(!SB){$('app').innerHTML='<div class="view-head"><div><h1>Le <em>marché</em></h1><p>Le marché n\'est pas disponible ici.</p></div></div>';return}
  if(!USER){$('app').innerHTML=`<div class="view-head"><div><h1>Le <em>marché</em></h1><p>Achète, vends et échange des cartes avec les autres invocateurs. Il faut un compte pour que les échanges soient sûrs et sauvegardés.</p></div></div><button class="gold big" id="mkLog">Se connecter / créer un compte</button>`;$('mkLog').onclick=()=>account();return}
  mkRender();if(!MK.list)mkLoad();
};
function mkRender(){
  const me=USER.id,ps=myPseudo(),inc=(MK.trades||[]).filter(t=>t.to_uid===me&&t.status==='pending'),sent=(MK.trades||[]).filter(t=>t.from_uid===me&&t.status==='pending'),hist=(MK.trades||[]).filter(t=>t.status!=='pending').slice(0,12);
  const q=MK.q.trim().toLowerCase();
  const list=(MK.list||[]).filter(x=>x.seller!==me).map(x=>({...x,c:BYID[x.card]})).filter(x=>(MK.r<0||x.c.t===MK.r)&&(!q||x.c.name.toLowerCase().includes(q)||champ(x.c).name.toLowerCase().includes(q))&&(!MK.miss||!owned(x.c)));
  const mine=(MK.mine||[]).filter(x=>x.status==='open'),sold=(MK.mine||[]).filter(x=>x.status==='sold').slice(0,10);
  $('app').innerHTML=`<div class="view-head"><div><h1>Le <em>marché</em></h1><p>Vends tes doublons, achète les cartes qui te manquent et propose des échanges à tes amis. Pour vendre ou échanger, ouvre une carte de ta collection.</p></div><button class="ghost" id="mkR">↻ Actualiser</button></div>
  <div class="tabs mktabs" id="mkt">${[['buy','Acheter'],['mine',`Mes ventes${mine.length?` (${mine.length})`:''}`],['tr',`Échanges${inc.length?` <i class="newdot"></i> ${inc.length}`:''}`]].map(([k,n])=>`<button class="ghost ${MK.tab===k?'on':''}" data-t="${k}">${n}</button>`).join('')}</div>
  ${MK.err?`<p class="small" style="color:var(--red)">Le marché n'a pas pu se charger. Réessaie dans un instant.</p>`:''}
  ${!MK.list?'<p class="mute">Chargement du marché…</p>':MK.tab==='buy'?`
   <div class="mkf"><input id="mkq" type="search" placeholder="Chercher un skin ou un champion…" value="${esc(MK.q)}"><select id="mkr"><option value="-1">Toutes raretés</option>${RAR.map((r,i)=>`<option value="${i}" ${MK.r===i?'selected':''}>${r.k}</option>`).join('')}</select><label class="small"><input type="checkbox" id="mkm" ${MK.miss?'checked':''}> Seulement celles qui me manquent</label></div>
   <div class="mkgrid">${list.length?list.map(x=>mkMini(x.c,`<div class="mkp"><span><span class="ess"></span> <b>${fmt(x.price)}</b></span><small>par ${esc(x.seller_pseudo)}</small>${owned(x.c)?'':'<span class="new">MANQUANTE</span>'}<button class="gold" data-buy="${x.id}" ${st.ess<x.price?'disabled':''}>Acheter</button></div>`)).join(''):'<p class="mute">Aucune annonce pour le moment. Sois le premier à vendre un doublon !</p>'}</div>`
  :MK.tab==='mine'?`
   <h3>En vente <span class="mute small">${mine.length}/8</span></h3><div class="mkgrid">${mine.length?mine.map(x=>mkMini(BYID[x.card],`<div class="mkp"><span><span class="ess"></span> <b>${fmt(x.price)}</b></span><button class="ghost" data-cancel="${x.id}">Retirer</button></div>`)).join(''):'<p class="mute">Rien en vente. Ouvre une carte de ta collection et clique sur « Vendre au marché ».</p>'}</div>
   ${sold.length?`<h3 style="margin-top:22px">Ventes récentes</h3><div class="mkhist">${sold.map(x=>`<div><b>${esc(BYID[x.card].name)}</b> vendue à ${esc(x.buyer_pseudo||'?')} · <span class="ess"></span> ${fmt(x.price)}</div>`).join('')}</div>`:''}`
  :`
   <h3>Propositions reçues</h3>${inc.length?`<div class="trlist">${inc.map(t=>trHTML(t,'in')).join('')}</div>`:'<p class="mute small">Aucune proposition reçue.</p>'}
   <h3 style="margin-top:22px">Mes propositions</h3>${sent.length?`<div class="trlist">${sent.map(t=>trHTML(t,'out')).join('')}</div>`:'<p class="mute small">Aucune proposition en cours. Ouvre une carte de ta collection et clique sur « Proposer un échange ».</p>'}
   ${hist.length?`<h3 style="margin-top:22px">Historique</h3><div class="mkhist">${hist.map(t=>`<div>${t.from_uid===me?`À ${esc(t.to_pseudo)}`:`De ${esc(t.from_pseudo)}`} : ${esc(BYID[t.give].name)} ⇄ ${esc(BYID[t.want].name)} · <b>${{accepted:'accepté',declined:'refusé',cancelled:'annulé'}[t.status]}</b></div>`).join('')}</div>`:''}`}`;
  const ap=$('app');
  $('mkR').onclick=()=>{MK.list=null;mkRender();mkCollect();mkLoad(true)};
  $('mkt').onclick=e=>{const b=e.target.closest('[data-t]');if(b){MK.tab=b.dataset.t;mkRender()}};
  if($('mkq')){$('mkq').oninput=e=>{MK.q=e.target.value;clearTimeout(MK.qt);MK.qt=setTimeout(()=>{mkRender();const i=$('mkq');i.focus();i.setSelectionRange(i.value.length,i.value.length)},250)};$('mkr').onchange=e=>{MK.r=+e.target.value;mkRender()};$('mkm').onchange=e=>{MK.miss=e.target.checked?1:0;mkRender()}}
  ap.onclick=async e=>{
    if(view!=='marche')return;
    const by=e.target.closest('[data-buy]'),ca=e.target.closest('[data-cancel]'),ac=e.target.closest('[data-acc]'),de=e.target.closest('[data-dec]'),tc=e.target.closest('[data-tcan]'),cd=e.target.closest('.mkcard[data-card]');
    if(by&&!by.disabled){const x=MK.list.find(l=>l.id==by.dataset.buy);if(!x||st.ess<x.price)return;by.disabled=true;const {data,error}=await SB.rpc('market_buy',{p_id:x.id,p_pseudo:myPseudo()});
      if(error||!data||!data.length){toast(errMsg(error||'indisponible'));MK.list=MK.list.filter(l=>l.id!==x.id);mkRender();return}
      st.ess-=x.price;ownInc(x.card);st.stats.bought=(st.stats.bought||0)+1;save();hud();sfx(rs(BYID[x.card].t));const r=by.getBoundingClientRect();burst(r.left+r.width/2,r.top,RAR[BYID[x.card].t].c,40,160);toast(`${BYID[x.card].name} achetée !`);MK.list=MK.list.filter(l=>l.id!==x.id);mkRender();return}
    if(ca){ca.disabled=true;const {data,error}=await SB.rpc('market_cancel',{p_id:+ca.dataset.cancel});if(error){toast(errMsg(error));mkLoad(true);return}ownInc(data);save();toast('Annonce retirée, la carte revient dans ta collection.');mkLoad(true);return}
    if(ac){const t=MK.trades.find(x=>x.id==ac.dataset.acc);if(!t)return;if(!owned(BYID[t.want])){toast(`Tu n'as plus ${BYID[t.want].name}.`);return}
      if(owned(BYID[t.want])===1&&!ac.dataset.sure){ac.dataset.sure=1;ac.textContent='Confirmer (dernier exemplaire)';return}
      ac.disabled=true;await pushCloud().catch(()=>{});const {error}=await SB.rpc('trade_answer',{p_id:t.id,p_ok:true});if(error){toast(errMsg(error));mkLoad(true);return}
      ownDec(t.want);ownInc(t.give);st.stats.trades=(st.stats.trades||0)+1;save();sfx(rs(BYID[t.give].t));confetti(RAR[BYID[t.give].t].c,50);toast(`Échange réussi : tu reçois ${BYID[t.give].name} !`);mkLoad(true);mkCollect();return}
    if(de){de.disabled=true;const {error}=await SB.rpc('trade_answer',{p_id:+de.dataset.dec,p_ok:false});if(error)toast(errMsg(error));else toast('Proposition refusée.');mkLoad(true);mkCollect();return}
    if(tc){tc.disabled=true;const {data,error}=await SB.rpc('trade_cancel',{p_id:+tc.dataset.tcan});if(error){toast(errMsg(error));mkLoad(true);return}ownInc(data);save();toast('Proposition annulée, ta carte te revient.');mkLoad(true);return}
    if(cd&&!e.target.closest('button'))showCard(+cd.dataset.card);
  };
}
function trHTML(t,dir){
  const g=BYID[t.give],w=BYID[t.want],ok=owned(w);
  return `<div class="tr"><div class="trside"><small>${dir==='in'?`${esc(t.from_pseudo)} te donne`:'Tu donnes'}</small>${mkMini(g)}</div><div class="trx">⇄</div><div class="trside"><small>${dir==='in'?'contre ta carte':`contre la carte de ${esc(t.to_pseudo)}`}</small>${mkMini(w)}</div>
  <div class="tract">${dir==='in'?`${ok?`<button class="gold" data-acc="${t.id}">Accepter</button>`:'<span class="small" style="color:var(--red)">Tu ne possèdes pas cette carte</span>'}<button class="ghost" data-dec="${t.id}">Refuser</button>`:`<span class="small mute">En attente…</span><button class="ghost" data-tcan="${t.id}">Annuler</button>`}</div></div>`;
}
function sellDialog(c){
  if(!SB||!USER){toast('Connecte-toi pour vendre au marché.');account();return}
  const n=owned(c),hint=priceHint(c);
  openModal(`<div class="mkdlg"><h2>Vendre au marché</h2><div class="mkdrow">${mkMini(c)}<div><p><b>${esc(c.name)}</b> · ${RAR[c.t].k}</p><p class="small mute">Tu en possèdes ${n}. ${n===1?'<b style="color:var(--red)">C\'est ton seul exemplaire</b> : il quittera ta collection.':'Un exemplaire sera mis en vente.'}</p>
   <label class="small">Prix en Essence bleue<input id="mkpr" type="number" min="10" max="1000000" step="10" value="${hint}"></label><p class="small mute">Prix conseillé : ${fmt(hint)} (fabrication : ${fmt(craftCost(c))}). Tu reçois l'Essence dès qu'un joueur achète, même si tu es hors ligne. Tu peux retirer l'annonce tant qu'elle n'est pas vendue.</p>
   <div class="row"><button class="gold" id="mkgo">Mettre en vente</button><button class="ghost" id="mkno">Annuler</button></div><p class="small" id="mkerr" style="color:var(--red)"></p></div></div></div>`);
  $('mkno').onclick=()=>showCard(c.id);
  $('mkgo').onclick=async()=>{const p=Math.round(+$('mkpr').value);if(!(p>=10&&p<=1e6)){$('mkerr').textContent='Prix entre 10 et 1 000 000.';return}if(!owned(c))return;$('mkgo').disabled=true;
    await pushCloud().catch(()=>{});const {error}=await SB.rpc('market_list',{p_card:c.id,p_price:p,p_pseudo:myPseudo()});if(error){$('mkerr').textContent=errMsg(error);$('mkgo').disabled=false;return}
    ownDec(c.id);save();closeModal();rerender();sfx('r2');toast(`${c.name} est en vente pour ${fmt(p)} Essence.`);MK.mine=null;mkLoad(true)};
}
function tradeDialog(c){
  if(!SB||!USER){toast('Connecte-toi pour échanger.');account();return}
  const players=(BOARD||[]).map(r=>r.pseudo).filter(p=>p&&p!==myPseudo());
  openModal(`<div class="mkdlg"><h2>Proposer un échange</h2><div class="mkdrow">${mkMini(c)}<div style="flex:1;min-width:0"><p>Tu proposes <b>${esc(c.name)}</b>${owned(c)===1?' <span class="small" style="color:var(--red)">(ton seul exemplaire)</span>':''}.</p>
   <label class="small">Avec quel joueur ?<input id="trto" list="trpl" placeholder="Pseudo exact" autocomplete="off"></label><datalist id="trpl">${players.map(p=>`<option value="${esc(p)}">`).join('')}</datalist>
   <label class="small">Quelle carte veux-tu en retour ?<input id="trq" type="search" placeholder="Nom du skin…" autocomplete="off"></label><div class="trres" id="trres"></div>
   <div id="trpick" class="small mute">Aucune carte choisie.</div>
   <div class="row"><button class="gold" id="trgo" disabled>Envoyer la proposition</button><button class="ghost" id="trno">Annuler</button></div><p class="small" id="trerr" style="color:var(--red)"></p></div></div></div>`);
  let want=null;
  $('trno').onclick=()=>showCard(c.id);
  $('trq').oninput=e=>{const q=e.target.value.trim().toLowerCase();const r=q.length<2?[]:CARDS.filter(x=>x.id!==c.id&&(x.name.toLowerCase().includes(q)||champ(x).name.toLowerCase().includes(q))).slice(0,8);$('trres').innerHTML=r.map(x=>`<button class="tropt" data-w="${x.id}"><img src="${square(champ(x).dd)}" alt="">${esc(x.name)} <small style="color:${RAR[x.t].c}">${RAR[x.t].k}</small></button>`).join('')};
  $('trres').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;want=BYID[+b.dataset.w];$('trpick').innerHTML=`En échange de : <b style="color:${RAR[want.t].c}">${esc(want.name)}</b> (${RAR[want.t].k})`;$('trres').innerHTML='';$('trgo').disabled=false};
  $('trgo').onclick=async()=>{const to=$('trto').value.trim();if(!to){$('trerr').textContent='Indique le pseudo du joueur.';return}if(!want||!owned(c))return;$('trgo').disabled=true;
    await pushCloud().catch(()=>{});const {error}=await SB.rpc('trade_propose',{p_to:to,p_give:c.id,p_want:want.id,p_pseudo:myPseudo()});if(error){$('trerr').textContent=errMsg(error);$('trgo').disabled=false;return}
    ownDec(c.id);save();closeModal();rerender();sfx('r2');toast(`Proposition envoyée à ${to}. Ta carte est réservée en attendant sa réponse.`);MK.trades=null;mkLoad(true)};
}


/* ================= BANNIÈRE D'ÉVÉNEMENT & CADEAUX ================= */
function annBar(){
  let el=$('ann');const E=typeof curEvent==='function'&&curEvent();
  document.body.classList.remove('hasann');
  if(!E||!CARDS.length||document.body.classList.contains('gated')||(st.annX===E.key)||view==='boosters'&&st.evOn){if(el)el.remove();return}
  document.body.classList.add('hasann');setTimeout(()=>{const e=$('ann');if(e)document.body.style.setProperty('--annb',Math.round(e.getBoundingClientRect().bottom)+'px')},60);
  if(!el){el=document.createElement('div');el.id='ann';el.className='ann';$('top').after(el)}
  el.classList.toggle('mini',innerWidth<760);
  el.innerHTML=`<span class="annt">${evLeft(E)}</span><span class="annm">★ <b><span class="annw">Événement </span>${esc(E.name)}</b><span class="annl"> : 2 cartes de la ligne dans chaque booster événement, et 3 défis à réussir.</span></span><button class="gold" id="annGo">Ouvrir<span class="annl"> des boosters</span> →</button><button class="annx" id="annX" aria-label="Masquer">✕</button>`;
  $('annGo').onclick=()=>{st.evOn=1;save();go('boosters')};$('annX').onclick=()=>{st.annX=E.key;save();el.remove();document.body.classList.remove('hasann')};
}
setInterval(()=>{const t=document.querySelector('#ann .annt'),E=typeof curEvent==='function'&&curEvent();if(t&&E)t.textContent=evLeft(E)},30e3);
/* cadeau surprise : apparaît de temps en temps, à attraper avant qu'il ne s'envole */
let GIFT=null;
function giftSpawn(){
  const d=today();st.gifts=st.gifts&&st.gifts.d===d?st.gifts:{d,n:0};
  if(st.gifts.n>=6||document.hidden||document.body.classList.contains('gated')||$('modal').classList.contains('on')||($('reveal')&&$('reveal').classList.contains('on'))||(MATCH&&MATCH.stage!=='end')){giftLater();return}
  const g=document.createElement('button');g.className='gift';g.setAttribute('aria-label','Un cadeau ! Attrape-le');g.innerHTML='<span>🎁</span>';
  g.style.left=(8+Math.random()*78)+'vw';g.style.top=(22+Math.random()*58)+'vh';document.body.appendChild(g);GIFT=g;sfx('click');
  g.onclick=()=>{const r=g.getBoundingClientRect(),x=Math.random();let txt;
    if(x<.2){st.bonus+=1;txt='+1 énergie'}else if(x<.28){chState().eggs++;txt='un œuf de compagnon !'}else{const e=[30,50,80,120,200][Math.floor(Math.random()*5)];st.ess+=e;txt=`+${e} Essence bleue`}
    st.gifts.n++;st.stats.gifts=(st.stats.gifts||0)+1;save();hud();sfx('r3');haptic([20,30,50]);burst(r.left+r.width/2,r.top+r.height/2,'#f0d58c',36,140);toast(`Cadeau attrapé : ${txt}`);g.remove();GIFT=null;giftLater()};
  setTimeout(()=>{if(GIFT===g){g.classList.add('bye');setTimeout(()=>g.remove(),600);GIFT=null;giftLater()}},22e3);
}
function giftLater(){setTimeout(giftSpawn,(5+Math.random()*7)*60e3)}
setTimeout(giftLater,2e3);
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
if(SB){SB.auth.onAuthStateChange((ev,session)=>{AUTH_READY=true;if(session&&session.user&&$('gate')&&!$('gate').hidden)setTimeout(hideGate,50);if(ev==='PASSWORD_RECOVERY')setTimeout(newPassword,600);const u=session&&session.user||null;const was=USER&&USER.id;USER=u;acctHud();if(u&&was!==u.id)PULL=new Promise(r=>setTimeout(()=>pullCloud().catch(console.error).finally(()=>{r();setTimeout(mkStart,1500)}),0));if(!u){setSync('off');clearInterval(MKT);MK.list=MK.mine=MK.trades=null}})}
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
      <p class="glead">Ouvre des boosters, révèle les skins les plus rares de League of Legends, échange avec tes amis au marché, élève tes chibis et grimpe de Fer à Challenger dans l'Arène.</p>
      <div class="gfan nozoom">${show.map((c,i)=>`<div class="gf gf${i}">${cardHTML(c,{eager:1,live:1})}</div>`).join('')}</div>
      <ul class="gfeat">
        <li><b>${total}</b><span>cartes à collectionner</span></li>
        <li><b>13</b><span>régions de Runeterra</span></li>
        <li><b>9</b><span>raretés, de Classique à Transcendant</span></li>
        <li><b>${CHB.length}</b><span>chibis à faire éclore et évoluer</span></li>
        <li><b>31</b><span>rangs dans l'Arène</span></li>
      </ul>
    </section>
    <section class="gpanel"><div class="gpin">
      <span class="fstage">Saison 1 · Accès anticipé</span>
      <h2>Rejoins la Faille</h2>
      <p class="small mute">Ton compte garde ta collection, ton rang et tes chibis sur tous tes appareils, et ouvre le marché et les échanges.</p>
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
function afterGate(){if(STARTED)return;STARTED=true;setTimeout(annBar,800);Promise.resolve(USER&&PULL).then(()=>{GREADY=true;rerender();checkUnlocks();if(seasonCheck())return;if(!st.seen)welcome();else if(!dailyGift())setTimeout(flushUnlocks,500)})}
if(location.hostname==='localhost')window.__hx={get st(){return st},get BYID(){return BYID},get CARDS(){return CARDS},get REV(){return REV},get MATCH(){return MATCH},get f(){return {maxE,essFor,pityN,maxT,eReg,chB,allObjs,objState,medalsAll,rankLabel,needLP,bdOf}},set MATCH(v){MATCH=v}};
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
{const h=document.createElement('button');h.id='helpb';h.className='helpb';h.setAttribute('aria-label','Comment jouer');h.title='Comment jouer';h.textContent='?';h.onclick=helpOpen;document.body.appendChild(h)}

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
function welcome(){tutorial(1)}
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
  CARDS.forEach(c=>(BYCH[c.ch]=BYCH[c.ch]||[]).push(c));
  chInit();
  dailyState();
  go(location.hash.slice(1)||'boosters');
  startApp();
}).catch(err=>{const g=$('gate');g.hidden=false;g.innerHTML='<div class="gload"><div class="glogo">Hex<b>Pocket</b></div><span>Impossible de charger le jeu. Vérifie ta connexion puis recharge la page.</span></div>';console.error(err)});
}
