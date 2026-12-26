// Webbversionen: sparar hela spelet på iPaden eller mobilen så att det går att spela utan internet, till exempel på flyget
export const WEB=!!document.querySelector('meta[name=blockrally-webb]');
export const STANDALONE=navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
const C='blockrally',BASE=new URL('./',location.href.split(/[?#]/)[0]).href,ACT=BASE+'__aktiv',key=(p,h)=>BASE+p+'?h='+h;
export const state={s:'kollar',k:0};let on=()=>{},busy=false,timer=0;
const set=(s,k=0)=>{state.s=s;state.k=k;on(state)};
const hex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
// en fil sparas bara om innehållet stämmer med listan, så att en avbruten nedladdning aldrig räknas som klar
async function one(c,p,[h]){for(let n=0;n<3;n++){const r=await fetch(n?BASE+p+'?h='+h+'&n='+n:BASE+p+'?h='+h,{cache:n?'reload':'default'});if(!r.ok)throw Error(p+' '+r.status);const b=await r.arrayBuffer();if(await hex(b)===h){await c.put(key(p,h),new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream','content-length':String(b.byteLength)}}));return b.byteLength}}throw Error('fel innehåll '+p)}
const missing=async(c,m)=>{const have=new Set((await c.keys()).map(r=>r.url));return Object.entries(m.f).filter(([p,h])=>!have.has(new URL(key(p,h[0])).href))};
async function save(){if(busy)return;busy=true;clearTimeout(timer);let ok=false;try{
  const c=await caches.open(C),old=await(await c.match(ACT))?.json();ok=!!old&&!(await missing(c,old)).length&&!!(await navigator.serviceWorker.getRegistration());if(ok)set('klart');
  let m;try{const r=await fetch(BASE+'filer.json',{cache:'no-store'});if(!r.ok)throw 0;m=await r.json()}catch{if(!ok){set('natlos');timer=setTimeout(save,8000)}return}
  const list=await missing(c,m);if(!list.length&&ok&&old.v===m.v)return;
  const tot=Object.values(m.f).reduce((a,h)=>a+h[1],0);let done=tot-list.reduce((a,[,h])=>a+h[1],0);if(!ok)set('sparar',done/tot);
  const q=list.sort((a,b)=>a[1][1]-b[1][1]);await Promise.all([0,1,2].map(async()=>{for(let f;f=q.shift();){done+=await one(c,...f);if(!ok)set('sparar',done/tot)}}));
  if((await missing(c,m)).length)throw Error('ofullständig');
  await navigator.serviceWorker.ready;await c.put(ACT,new Response(JSON.stringify(m),{headers:{'content-type':'application/json'}}));
  const keep=new Set([ACT,...Object.entries(m.f).map(([p,h])=>new URL(key(p,h[0])).href)]);for(const r of await c.keys())if(!keep.has(r.url))await c.delete(r);
  navigator.serviceWorker.controller?.postMessage('ny');(await navigator.serviceWorker.ready).active?.postMessage('ny');set('klart')
 }catch(e){console.warn('offline',e);if(!ok){set(e&&e.name=='QuotaExceededError'?'fullt':'natlos');timer=setTimeout(save,8000)}}finally{busy=false}}
export function start(cb){if(!WEB)return;on=cb;const ios=/iPad|iPhone/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);
 // i Safari visas bara hur man lägger spelet på hemskärmen. Nedladdningen görs i appen, som kan ha ett eget minne
 if(ios&&!STANDALONE){set('safari');return}
 if(!('serviceWorker'in navigator)||!self.caches||!crypto.subtle){set('gar-inte');return}
 navigator.storage?.persist?.().catch(()=>{});navigator.serviceWorker.register('sw.js').then(save,e=>{console.warn('offline',e);save()});addEventListener('online',save);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state.s!='klart')save()})}
