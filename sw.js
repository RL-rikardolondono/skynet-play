const C='skynetplay-v78',D='sp-descargas';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','./extras.js','./icon-192.png','./icon-512.png','./manifest.json'])));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!==D).map(x=>caches.delete(x)))));self.clients.claim();});
async function descarga(req){
 const c=await caches.open(D);const r=await c.match(req.url.split('?')[0]);
 if(!r)return new Response('No descargada',{status:404});
 if(r.type==='opaque')return r;
 const blob=await r.blob();const tam=blob.size;const rg=req.headers.get('range');
 if(!rg)return new Response(blob,{status:200,headers:{'Content-Type':'video/mp4','Content-Length':String(tam),'Accept-Ranges':'bytes'}});
 const m=/bytes=(\d*)-(\d*)/.exec(rg);let a=m&&m[1]?+m[1]:0,b=m&&m[2]?+m[2]:tam-1;if(b>=tam)b=tam-1;
 if(a>=tam)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+tam}});
 return new Response(blob.slice(a,b+1),{status:206,headers:{'Content-Type':'video/mp4','Content-Length':String(b-a+1),'Content-Range':`bytes ${a}-${b}/${tam}`,'Accept-Ranges':'bytes'}});}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 if(u.pathname.includes('/descarga/')){e.respondWith(descarga(e.request));return;}
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(u.pathname,cp));}return r;}).catch(async()=>(await caches.match(u.pathname))||(e.request.mode==='navigate'?await caches.match('./'):null)||Response.error()));});
