const version='mc-base-v1',imgs='mc-slides-v1'
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version)
 await c.addAll(['./','./index.html','./style.css','./app.js','./data.js','./mark.svg','./app.webmanifest'])
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url)
 if(u.origin!==self.location.origin||e.request.method!=='GET')return
 e.respondWith((async()=>{
 const img=u.pathname.endsWith('.webp'),c=await caches.open(img?imgs:version)
 const hit=await c.match(e.request,{ignoreSearch:true})
 if(hit&&img)return hit
 try{
  const res=await fetch(e.request)
  if(res.ok&&(img||hit))await c.put(e.request,res.clone()).catch(()=>{})
  if(!res.ok&&hit)return hit
  return res
 }catch{return hit||Response.error()}
 })())
})
