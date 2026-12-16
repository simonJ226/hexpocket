/* HexPocket : service worker. Réseau d'abord (toujours la dernière version), cache en secours hors ligne. */
const C='hexpocket-shell';
const SHELL=['./','./index.html','./style.css','./app.js','./art.js','./config.js','./data.json','./manifest.webmanifest','./icons/icon-192.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  const key=u.origin+u.pathname;
  e.respondWith(fetch(r).then(res=>{if(res.ok&&res.type==='basic'){const cp=res.clone();caches.open(C).then(c=>c.put(key,cp))}return res})
    .catch(()=>caches.match(key).then(m=>m||(r.mode==='navigate'?caches.match(u.origin+u.pathname.replace(/[^/]*$/,'')):undefined)).then(m=>m||Response.error())));
});
