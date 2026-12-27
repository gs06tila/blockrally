// Klockan i spelet: hur lång tid starten tar på just den här skärmen, och hur jämnt det går att köra.
// Siffrorna sparas bara här och syns när man trycker på versionsnumret i menyn.
const N='blockrally.tider',las=()=>{try{return JSON.parse(localStorage[N])||{}}catch{return{}}},spara=o=>{try{localStorage[N]=JSON.stringify(o)}catch{}};
const steg=[],stopp=[];let igang=true,sen=0;
export const steget=n=>steg.push([n,Math.round(performance.now())]);
// de längsta stunderna då sidan inte hann med
const varv=t=>{if(!igang)return;if(sen&&t-sen>50&&!document.hidden){stopp.push([Math.round(sen),Math.round(t-sen)]);stopp.sort((a,b)=>b[1]-a[1]);stopp.length=Math.min(stopp.length,5)}sen=t;requestAnimationFrame(varv)};requestAnimationFrame(varv);
export function startKlar(v){steget('klart');setTimeout(()=>{igang=false;const o=las();o.start=[{v,d:new Date().toTimeString().slice(0,5),steg,stopp},...(o.start||[])].slice(0,3);spara(o)},3000)}
// loppen: bildernas längd i fack om en millisekund
let fack=null,vad='',niva=[];
export function bild(ms,namn,q){if(!namn){if(fack)lopp();return}if(vad!=namn){if(fack)lopp();vad=namn;fack=new Uint32Array(201);niva=[q,q]}fack[Math.min(200,Math.round(ms))]++;niva[1]=q}
function lopp(){const f=fack,n=f.reduce((a,b)=>a+b,0);fack=null;const namn=vad;vad='';if(n<300)return;const del=k=>{let s=0;for(let i=0;i<201;i++)if((s+=f[i])>=n*k)return i;return 200};
 const o=las();o.lopp=[{d:new Date().toTimeString().slice(0,5),namn,n,m:del(.5),p:del(.95),q:del(.99),niva},...(o.lopp||[])].slice(0,4);spara(o)}
export function text(){if(fack)lopp();const o=las(),s=x=>(x/1000).toFixed(1).replace('.',',');
 return[...(o.start||[]).map(q=>`Start ${q.d}: ${q.steg.map(([n,t])=>n+' '+s(t)).join('  ')}\n  stopp ${q.stopp.map(([a,b])=>`${b} ms vid ${s(a)}`).join(', ')||'inga'}`),...(o.lopp||[]).map(q=>`${q.d} ${q.namn}: ${q.m} / ${q.p} / ${q.q} ms  nivå ${q.niva.join(' till ')}`)].join('\n')}
