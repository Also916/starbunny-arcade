const prefix='starbunny-'+self.registration.scope+'-'
const version=prefix+'c3fcd3da5165aa40'
const home=self.registration.scope
const resources=['manifest.webmanifest','star-192.png','star-512.png'].map(file=>new URL(file,home).href)
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(version)
  await cache.addAll([home,...resources].map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  const req=event.request
  if(req.method!=='GET')return
  const url=new URL(req.url)
  url.search=''
  // Only the game shell and install assets. Never cache room or signalling traffic.
  if(req.mode==='navigate'&&(url.href===home||url.href===home+'index.html')){
    event.respondWith((async()=>{
      const cache=await caches.open(version)
      try{
        const response=await fetch(req)
        if(response.ok)return response
        return await cache.match(home)||response
      }catch{return await cache.match(home)||Response.error()}
    })())
  }else if(resources.includes(url.href)){
    event.respondWith(caches.open(version).then(async cache=>await cache.match(url.href)||fetch(req)))
  }
})
