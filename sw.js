const C="mandir-v2";
const SHELL=["./","./index.html","./config.js","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET")return;
  if(u.hostname==="cdn.jsdelivr.net"){ // Supabase-এর কোড একবার নামলে অফলাইনেও চলবে
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(x=>{const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));return x})));return}
  if(u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(x=>{const cp=x.clone();caches.open(C).then(c=>c.put(r,cp));return x})
    .catch(()=>caches.match(r).then(m=>m||caches.match("./index.html"))));
});

// ---- নোটিফিকেশন (Web Push)
self.addEventListener("push",e=>{let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():""}}
  e.waitUntil(self.registration.showNotification(d.title||"সিদ্ধেশ্বরী কালী মন্দির",{body:d.body||"",icon:"icon-192.png",badge:"icon-192.png",data:{url:d.url||"./#notice"}}))});
self.addEventListener("notificationclick",e=>{e.notification.close();
  const u=new URL((e.notification.data&&e.notification.data.url)||"./#notice",self.registration.scope).href;
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cl=>{for(const c of cl){if("focus" in c){if(c.navigate)c.navigate(u);return c.focus()}}return clients.openWindow(u)}))});
