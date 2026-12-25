const CACHE='cinco-v4';
const BASE=new URL('./',self.location).pathname; // works at / and at /repo-name/
const CORE=['./','./words.js','./phrases.js','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
function clean(r){ if(!r||!r.redirected) return Promise.resolve(r); return r.blob().then(b=>new Response(b,{status:r.status,statusText:r.statusText,headers:r.headers})); }
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>fetch(u,{cache:'reload'}).then(clean).then(r=>r&&r.ok?c.put(new URL(u,self.location).pathname,r):null).catch(()=>null)))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('cinco-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const req=e.request; if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==location.origin){
    e.respondWith(caches.match(req).then(m=>m||fetch(req).then(r=>{const c=r.clone(); caches.open(CACHE).then(x=>x.put(req,c)); return r;}).catch(()=>new Response('',{status:504}))));
    return;
  }
  const key=req.mode==='navigate'?BASE:url.pathname;
  e.respondWith(fetch(req).then(clean).then(r=>{ if(r.ok){const c=r.clone(); caches.open(CACHE).then(x=>x.put(key,c));} return r; })
    .catch(()=>caches.match(key).then(m=>m||caches.match(BASE)).then(m=>m||new Response('Offline and not cached yet. Open once with internet.',{status:503,headers:{'Content-Type':'text/plain'}}))));
});
