// Webbversionen: sparar hela spelet på iPaden eller mobilen så att det går att spela utan internet, till exempel på flyget
export const WEB=!!document.querySelector('meta[name=blockrally-webb]');
export const STANDALONE=navigator.standalone===true||matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches;
const C='blockrally',BASE=new URL('./',location.href.split(/[?#]/)[0]).href,ACT=BASE+'__aktiv',NY=BASE+'__ny',key=(p,h)=>BASE+p+'?h='+h;
export const VERSION=document.querySelector('meta[name=blockrally-version]')?.content||'';
export const state={s:'kollar',k:0};let on=()=>{},calm=()=>true,busy=false,timer=0,koll=0;
const set=(s,k=0)=>{state.s=s;state.k=k;on(state)};
const hex=async b=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16).padStart(2,'0')).join('').slice(0,16);
// en fil sparas bara om innehållet stämmer med listan, så att en avbruten nedladdning aldrig räknas som klar
async function one(c,p,[h],forst){for(let n=0;n<3;n++){/* första gången har spelet nyss hämtat filen: ta den ur webbläsarens förråd i stället för att ladda ner den igen */const r=await fetch(forst&&!n?BASE+p:n?BASE+p+'?h='+h+'&n='+n:BASE+p+'?h='+h,{cache:forst&&!n?'force-cache':n?'reload':'default'});if(!r.ok)throw Error(p+' '+r.status);const b=await r.arrayBuffer();if(await hex(b)===h){await c.put(key(p,h),new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream','content-length':String(b.byteLength)}}));return b.byteLength}}throw Error('fel innehåll '+p)}
const missing=async(c,m)=>{const have=new Set((await c.keys()).map(r=>r.url));return Object.entries(m.f).filter(([p,h])=>!have.has(new URL(key(p,h[0])).href))};
const las=async(c,u)=>(await c.match(u))?.json(),skriv=(c,u,m)=>c.put(u,new Response(JSON.stringify(m),{headers:{'content-type':'application/json'}}));
// Den gamla versionen går att spela hela tiden. En ny laddas ner bredvid och ligger sedan i vänteläge (NY).
// Den tas i bruk med knappen Uppdatera, eller av sw.js nästa gång spelet startas.
async function save(){if(busy)return;busy=true;clearTimeout(timer);koll=Date.now();let ok=false,vantar=false;const klart=()=>set(vantar?'ny':'klart');try{
  const c=await caches.open(C),old=await las(c,ACT),ny=await las(c,NY);ok=!!old&&!(await missing(c,old)).length&&!!(await navigator.serviceWorker.getRegistration());vantar=ok&&!!ny&&ny.v!==old.v&&!(await missing(c,ny)).length;if(ok)klart();
  let m;try{const r=await fetch(BASE+'filer.json',{cache:'no-store'});if(!r.ok)throw 0;m=await r.json()}catch{if(!ok){set('natlos');timer=setTimeout(save,8000)}return}
  if(ok&&old.v===m.v){if(ny){await c.delete(NY);vantar=false;klart()}return}
  if(vantar&&ny.v===m.v)return;
  const list=await missing(c,m),tot=ok?Math.max(1,list.reduce((a,[,h])=>a+h[1],0)):Object.values(m.f).reduce((a,h)=>a+h[1],0),visa=()=>set(ok?'hamtar':'sparar',done/tot);let done=ok?0:tot-list.reduce((a,[,h])=>a+h[1],0);visa();
  const q=list.sort((a,b)=>a[1][1]-b[1][1]);await Promise.all([0,1,2].map(async()=>{for(let f;f=q.shift();){while(ok&&!calm())await new Promise(r=>setTimeout(r,1000));done+=await one(c,...f,!ok);visa()}}));
  if((await missing(c,m)).length)throw Error('ofullständig');
  await navigator.serviceWorker.ready;const behall=[ACT,m];if(ok){await skriv(c,NY,m);behall.push(NY,old);vantar=true}else{await skriv(c,ACT,m);await c.delete(NY)}
  await stada(c,behall);await sag();klart()
 }catch(e){console.warn('offline',e);if(!ok)set(e&&e.name=='QuotaExceededError'?'fullt':'natlos');else klart();timer=setTimeout(save,ok?60000:8000)}finally{busy=false}}
const stada=async(c,behall)=>{const keep=new Set(behall.flatMap(m=>typeof m=='string'?[m]:Object.entries(m.f).map(([p,h])=>new URL(key(p,h[0])).href)));for(const r of await c.keys())if(!keep.has(r.url))await c.delete(r)};
const sag=async()=>{navigator.serviceWorker.controller?.postMessage('ny');(await navigator.serviceWorker.ready).active?.postMessage('ny')};
// Stjärnor, presenter och cup ligger i localStorage och rörs inte av en uppdatering.
export async function uppdatera(){try{sessionStorage['blockrally.uppfran']=VERSION}catch{}const byt=(async()=>{const c=await caches.open(C),ny=await las(c,NY);if(ny&&!(await missing(c,ny)).length){await skriv(c,ACT,ny);await c.delete(NY);await sag();try{sessionStorage['blockrally.uppdaterad']='1'}catch{}}})().catch(e=>console.warn('offline',e));/* spelet ska starta om även om minnet inte svarar */await Promise.race([byt,new Promise(r=>setTimeout(r,6000))]);location.reload()}
// gick det inte att byta version nyss? Då ska det gå att spela ändå
export const missade=()=>{try{return sessionStorage['blockrally.uppfran']===VERSION}catch{return false}};
const ios=/iPad|iPhone/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);
/* Vid starten, medan spelet laddar: finns det en ny version? Då hämtas den på en gång, så att ingen hinner in i den gamla. Svarar true när den nya är redo att tas i bruk.
   Utan nät svarar den direkt, och med dåligt nät ger den upp efter en stund. Då startar spelet som vanligt och resten hämtas i bakgrunden */
export async function tidig(visa,svar=3000,hamta=15000){try{if(!WEB||ios&&!STANDALONE||navigator.onLine===false||!('serviceWorker'in navigator)||!self.caches||!crypto.subtle||missade()||sessionStorage['blockrally.uppdaterad'])return false;
  const c=await caches.open(C),old=await las(c,ACT);if(!old||(await missing(c,old)).length||!navigator.serviceWorker.controller)return false;
  const stopp=new AbortController(),t=setTimeout(()=>stopp.abort(),svar);let m;try{const r=await fetch(BASE+'filer.json',{cache:'no-store',signal:stopp.signal});if(!r.ok)return false;m=await r.json()}finally{clearTimeout(t)}
  if(!m?.v||m.v===old.v)return false;visa();
  return await new Promise(klar=>{const slut=setTimeout(()=>{on=()=>{};klar(false)},hamta);on=q=>{if(q.s=='hamtar')visa(q.k)};save().then(()=>{clearTimeout(slut);klar(state.s=='ny')})})
 }catch(e){return false}}
export function start(cb,lugnt){if(!WEB)return;on=cb;calm=lugnt||calm;
 // i Safari visas bara hur man lägger spelet på hemskärmen. Nedladdningen görs i appen, som kan ha ett eget minne
 if(ios&&!STANDALONE){set('safari');return}
 if(!('serviceWorker'in navigator)||!self.caches||!crypto.subtle){set('gar-inte');return}
 on(state);navigator.storage?.persist?.().catch(()=>{});navigator.serviceWorker.register('sw.js').then(save,e=>{console.warn('offline',e);save()});
 // leta efter en ny version när nätet kommer tillbaka, när spelet öppnas igen och då och då medan det är öppet
 const igen=(ms=20000)=>{if(!document.hidden&&(state.s=='natlos'||Date.now()-koll>ms)){navigator.serviceWorker.getRegistration().then(r=>r?.update()).catch(()=>{});save()}};
 addEventListener('online',()=>igen(0));document.addEventListener('visibilitychange',()=>igen());addEventListener('pageshow',e=>{if(e.persisted)igen()});setInterval(()=>calm()&&igen(600000),60000)}
