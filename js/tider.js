// Klockan i spelet: hur lång tid starten tar på just den här skärmen, och hur jämnt det går att köra.
// Siffrorna sparas bara här och syns när man trycker på versionsnumret i menyn.
const N='blockrally.tider',las=()=>{try{return JSON.parse(localStorage[N])||{}}catch{return{}}},spara=o=>{try{localStorage[N]=JSON.stringify(o)}catch{}};
const steg=[],stopp=[];let igang=true,sen=0,gor='';
// förra startens klockslag säger hur långt det är kvar den här gången
const V=document.querySelector('meta[name=blockrally-version]')?.content||'',minne=las(),sist=minne.start?.[0];
// första starten med en ny version tar längre tid, för då ska alla färger räknas ut på nytt. Den jämförs med förra gången det hände
const vanlig=minne.vanlig||[['meny',400],['bilder',1200],['figurer',1500],['bana',2600],['färger',4000],['ritat',4900],['klart',5500]],forra=sist?.v==V?vanlig:minne.kall||vanlig.map(([n,t],i)=>[n,i<4?t:t+3000]);
const lyss=[];export const nySteg=f=>lyss.push(f);
export const steget=n=>{const t=Math.round(performance.now());steg.push([n,t]);gor=n;lyss.forEach(f=>f())};
export const nu=n=>{gor=n};
// uppskattad tid kvar i ms. del: hur stor del av steget som pågår som är gjord, om det går att räkna
export function kvar(del=0){const t=performance.now(),i=steg.length-1,F=forra,slut=F.at(-1)[1];if(i<0)return slut;const a=F.findIndex(q=>q[0]==steg[i][0]);if(a<0||a+1>=F.length)return 300;const gick=t-steg[i][1],lang=F[a+1][1]-F[a][1],fart=a>1?Math.min(4,Math.max(.6,steg[i][1]/F[a][1])):1;
 const steget=del>.08?gick*(1-del)/del:Math.max(gick*.35,lang*fart-gick);return Math.max(300,steget+(slut-F[a+1][1])*fart)}
// de längsta stunderna då sidan inte hann med
const varv=t=>{if(!igang)return;if(sen&&t-sen>50&&!document.hidden){stopp.push([Math.round(sen),Math.round(t-sen),gor]);stopp.sort((a,b)=>b[1]-a[1]);stopp.length=Math.min(stopp.length,5)}sen=t;requestAnimationFrame(varv)};requestAnimationFrame(varv);
export function startKlar(v){steget('klart');setTimeout(()=>{igang=false;const o=las();o.start=[{v,d:new Date().toTimeString().slice(0,5),steg,stopp},...(o.start||[])].slice(0,3);o[sist?.v==v?'vanlig':'kall']=steg;spara(o)},4000)}
// loppen: bildernas längd i fack om en millisekund
// var: tiden per bit om tio meter, och de längsta stoppen, så att det syns var det är segt och var det hackar till
let bitar=new Map(),lagen={},hack=[],fore=null;const BIT=10;
let fack=null,vad='',niva=[],arb=[0,0,0,0,0],nr=0,sparat=0,gick=0;
// hur tiden delas: spelets regler, att ge ritorder, hur många ritningar och trianglar. Resten av bildens tid är grafikkortets
export const arbete=(spel,rita,n,tri)=>{if(fack){arb[0]++;arb[1]+=spel;arb[2]+=rita;arb[3]+=n;arb[4]+=tri}};
// m är hur långt man har kommit och lage vad som hände, till exempel film. Tiden hör till bilden före
export function bild(ms,namn,q,m=0,lage=''){if(!namn){if(fack)lopp(true);return}if(vad!=namn){if(fack)lopp(true);vad=namn;fack=new Uint32Array(201);niva=[q,q];arb=[0,0,0,0,0];nr=Date.now();gick=sparat=0;bitar=new Map();lagen={};hack=[];fore=null}{const f=fore||[m,lage,q],b=Math.max(0,Math.floor(f[0]/BIT)),e=bitar.get(b)||bitar.set(b,[0,0]).get(b);if(ms<400&&!/film|början|start/.test(f[1])){e[0]++;e[1]+=ms;if(f[1]){const l=lagen[f[1]]||(lagen[f[1]]=[0,0]);l[0]++;l[1]+=ms}}if(ms>55&&ms<3000&&fore){hack.push([Math.round(ms),Math.round(f[0]),f[1]||(f[2]!==q?'nivåbyte':'')]);hack.sort((a,b)=>b[0]-a[0]);hack.length=Math.min(hack.length,4)}fore=[m,lage,q]}fack[Math.min(200,Math.round(ms))]++;niva[1]=q;gick+=ms;if(gick-sparat>1e4)lopp()}
// omgången sparas var tionde sekund och när appen läggs undan. Förut sparades den bara på vägen till menyn, så den som stängde appen mitt i fick ingen rad
function lopp(slut){const f=fack,n=f.reduce((a,b)=>a+b,0);sparat=gick;if(slut)fack=null;const namn=vad;if(slut)vad='';if(gick<3000)return;const del=k=>{let s=0;for(let i=0;i<201;i++)if((s+=f[i])>=n*k)return i;return 200};
 const o=las(),L=(o.lopp||[]).filter(q=>q.nr!==nr);o.lopp=[{nr,d:new Date(nr).toTimeString().slice(0,5),namn,n,s:Math.round(gick/1000),f:del(.1),m:del(.5),p:del(.95),q:del(.99),niva,a:arb[0]?arb.slice(1).map(v=>v/arb[0]):null,seg:[...bitar].filter(([,e])=>e[0]>=20).map(([b,e])=>[b*BIT,Math.round(e[1]/e[0])]).sort((a,b)=>b[1]-a[1]).slice(0,4),hack:hack.slice(),lag:Object.entries(lagen).filter(([,e])=>e[0]>=20).map(([n,e])=>[n,Math.round(e[1]/e[0])])},...L].slice(0,6);spara(o)}
const undan=()=>{if(fack)lopp()};document.addEventListener('visibilitychange',()=>{if(document.hidden)undan();sen=0/* tiden då spelet inte syntes är inget stopp */});addEventListener('pagehide',undan);
// tiden mellan bilderna när inget ritas, mätt före varje omgång. Bara då säger den något om skärmen och inte om spelet
export const skarm=(ms,meny,q)=>{const o=las();if(meny)o.meny=[Math.round(meny),q];o.tak=ms>25?30:ms>12?60:120;o.takd=new Date().toTimeString().slice(0,5);spara(o)};
export function text(){if(fack)lopp();const o=las(),s=x=>(x/1000).toFixed(1).replace('.',','),k=x=>x.toFixed(1).replace('.',',');
 return[...(o.takd?[`Skärmen gav högst ${o.tak} bilder i sekunden ${o.takd}${o.meny?`, menyn tar ${o.meny[0]} ms på nivå ${o.meny[1]}`:''}`]:[]),...(o.start||[]).map(q=>`Start ${q.d}: ${q.steg.map(([n,t])=>n+' '+s(t)).join('  ')}\n  stopp ${q.stopp.map(([a,b,c])=>`${b} ms vid ${s(a)}${c?' '+c:''}`).join(', ')||'inga'}`),...(o.lopp||[]).map(q=>`${q.d} ${q.namn}: ${q.m} / ${q.p} / ${q.q} ms  nivå ${q.niva.join(' till ')}${q.s?`  ${q.s} s, snabbast ${q.f}`:''}${q.a?`\n  spel ${k(q.a[0])}, ritorder ${k(q.a[1])} ms, ${Math.round(q.a[2])} ritningar, ${k(q.a[3]/1e6)} milj`:''}${q.seg?.length?`\n  segast ${q.seg.map(([m,t])=>`${m} m: ${t} ms`).join(', ')}`:''}${q.lag?.length?`\n  ${q.lag.map(([n,t])=>`${n} ${t} ms`).join(', ')}`:''}${q.hack?.length?`\n  stopp ${q.hack.map(([t,m,l])=>`${t} ms vid ${m} m${l?' '+l:''}`).join(', ')}`:''}`)].join('\n')}
