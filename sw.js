const C='muscu-v2';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Réseau d'abord avec délai court (3 s), puis cache : mises à jour visibles, fonctionne hors ligne à la salle
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(new Promise(resolve=>{
    let done=false;
    const fromCache=()=>caches.match(e.request).then(r=>r||caches.match('./index.html'));
    const t=setTimeout(()=>{fromCache().then(r=>{if(r&&!done){done=true;resolve(r);}});},3000);
    fetch(e.request).then(r=>{clearTimeout(t);if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));}if(!done){done=true;resolve(r);}})
      .catch(()=>{clearTimeout(t);fromCache().then(r=>{if(!done){done=true;resolve(r||Response.error());}});});
  }));
});
