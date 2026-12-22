const CACHE='mitsumete-v2';
const ASSETS=['./','./index.html','./manifest.webmanifest',
'https://cdn.jsdelivr.net/npm/@mediapipe/face_mesh/face_mesh.js',
'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js'];

self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting()));
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  // ページ本体は新しい版を優先し、オフライン時だけキャッシュを使う
  if(e.request.mode==='navigate' || e.request.url.endsWith('/index.html')){
    e.respondWith(
      fetch(e.request)
        .then(res=>{
          const copy=res.clone();
          caches.open(CACHE).then(c=>c.put(e.request,copy));
          return res;
        })
        .catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(r=>r||fetch(e.request).then(res=>{
      const copy=res.clone();
      caches.open(CACHE).then(c=>c.put(e.request,copy));
      return res;
    }))
  );
});
