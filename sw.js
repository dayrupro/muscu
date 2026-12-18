const C='muscu-v29';
const FILES=['./','./index.html','./manifest.webmanifest','./icon.svg','./apple-touch-icon.png','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(f=>fetch(f,{cache:'reload'}).then(r=>c.put(f,r)))))) ;self.skipWaiting();});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
// Réseau d'abord sans cache HTTP (délai 3 s), puis copie locale : mises à jour immédiates, et l'app marche hors ligne
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET'||new URL(req.url).origin!==location.origin)return;
  e.respondWith(new Promise(resolve=>{
    let done=false;const finish=r=>{if(!done&&r){done=true;resolve(r);}};
    const fromCache=()=>caches.match(req,{ignoreSearch:true}).then(r=>r||caches.match('./index.html'));
    const t=setTimeout(()=>fromCache().then(finish),3000);
    fetch(req.url,{cache:'no-cache'}).then(r=>{clearTimeout(t);if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp));}finish(r);})
      .catch(()=>{clearTimeout(t);fromCache().then(r=>finish(r||Response.error()));});
  }));
});
// Notifications de pesée
self.addEventListener('push',e=>{let d={};try{d=e.data.json();}catch(_){}
  e.waitUntil(self.registration.showNotification(d.title||'Pesée du matin',{body:d.body||'',icon:'icon-192.png',tag:'pesee'}));});
self.addEventListener('notificationclick',e=>{const m=e.notification.data&&e.notification.data.rest?'rest':'pesee';e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){c.postMessage(m);if('focus' in c)return c.focus();}return clients.openWindow('./');}));});
