const CACHE='shaghaf-v8';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon.svg',
  'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2',
  'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Tajawal:wght@300;400;500;700;800&display=swap'];
self.addEventListener('install',e=>{
  self.skipWaiting();
  e.waitUntil((async()=>{
    const c=await caches.open(CACHE);
    try{await c.addAll(['./','./index.html','./manifest.webmanifest','./icon.svg']);}catch(_){}
    await Promise.allSettled(SHELL.slice(4).map(u=>c.add(u)));
  })());
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k.startsWith('shaghaf-')).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET')return;
  if(u.hostname==='cxlfxpchepjihpwvpnfp.supabase.co'&&u.pathname.startsWith('/rest/')){
    e.respondWith(fetch(e.request).catch(()=>caches.match(e.request)));
    return;
  }
  if(e.request.mode==='navigate'||e.request.destination==='document'){
    e.respondWith(fetch(e.request).then(r=>{
      const cl=r.clone();caches.open(CACHE).then(c=>c.put('./index.html',cl));return r;
    }).catch(()=>caches.match('./index.html')));
    return;
  }
  if(u.hostname.endsWith('gstatic.com')||u.hostname==='images.unsplash.com'||u.pathname.startsWith('/storage/')){
    e.respondWith(caches.open(CACHE).then(async c=>{
      const hit=await c.match(e.request);
      const net=fetch(e.request).then(r=>{if(r.ok)c.put(e.request,r.clone());return r;}).catch(()=>hit);
      return hit||net;
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
    if(r.ok&&u.origin===location.origin){const cl=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cl));}
    return r;
  }).catch(()=>caches.match('./index.html'))));
});
