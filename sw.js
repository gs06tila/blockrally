// Gör att spelet startar utan internet. Sidan (js/offline.js) laddar ner filerna, och härifrån delas de ut.
const C='blockrally',BASE=new URL('./',self.location).href,ACT=BASE+'__aktiv';let act=null;
const active=async()=>act||(act=await(await(await caches.open(C)).match(ACT))?.json()||null);
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data=='ny')act=null});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),b=new URL(BASE);if(q.method!='GET'||u.origin!=b.origin||!u.pathname.startsWith(b.pathname))return;
 const p=decodeURIComponent(u.pathname.slice(b.pathname.length))||'index.html';if(p=='filer.json'||u.searchParams.has('h'))return;
 e.respondWith((async()=>{const a=await active(),h=a&&a.f[p];if(h){const r=await(await caches.open(C)).match(BASE+p+'?h='+h[0]);if(r)return r}return fetch(q)})())});
