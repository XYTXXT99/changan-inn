'use strict';
const prefix='changan-inn-app-';
const version=prefix+'v2.1.0';
const assets=['./','almanac.js','calendar.js','threads.js','visits.js','scrolls.js','scrolls.css','lantern.css','index.html','style.css','silk.css','interiors.css','paint.js','spring.webp','brocade.webp','ladies.webp','gents.webp','jade.webp','lotus.webp','ages.webp','rooms.webp','books.webp','news.webp','game.js','ui.js','portrait.js','life.js','story.js','inn.webp','icon.svg','touch.png','site.webmanifest'];
const allowed=new Set(assets.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==version).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 url.search='';url.hash='';
 if(!allowed.has(url.href))return;
 event.respondWith((async()=>{
  const cache=await caches.open(version);
  try{
   const res=await fetch(event.request,{cache:'no-cache'});
   if(res.ok){try{await cache.put(url.href,res.clone())}catch{}return res}
   return await cache.match(url.href)||res;
  }catch{
   return await cache.match(url.href)||new Response('网络暂不可用，请联网后重新进店。',{status:503});
  }
 })());
});
