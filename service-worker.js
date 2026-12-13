const CACHE_NAME = "media-player-pro-v3-1";
const APP_SHELL = ["./index.html", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-512-maskable.png"];
self.addEventListener("install", event => { event.waitUntil((async()=>{ const c=await caches.open(CACHE_NAME); await c.addAll(APP_SHELL); await self.skipWaiting(); })()); });
self.addEventListener("activate", event => { event.waitUntil((async()=>{ const keys=await caches.keys(); await Promise.all(keys.filter(k=>k.startsWith("media-player-pro-") && k!==CACHE_NAME).map(k=>caches.delete(k))); await self.clients.claim(); })()); });
self.addEventListener("fetch", event => {
  const req=event.request; if(req.method!=="GET") return;
  const url=new URL(req.url); if(url.origin!==self.location.origin) return;
  if(req.mode==="navigate" || url.pathname.endsWith("index.html") || url.pathname.endsWith("manifest.webmanifest")) {
    event.respondWith((async()=>{ try { const fresh=await fetch(req); if(fresh.ok){const c=await caches.open(CACHE_NAME); c.put(req,fresh.clone());} return fresh; } catch { return (await caches.match(req)) || (await caches.match("./index.html")); } })());
  }
});
