// Ljudmotorn: inspelad musik, effekter, röster, motorer och omgivning i lager.
// Musiken görs av ljud/musik.py och ljud/musik_ny.py, effekterna av ljud/effekter.py och packa_effekter.py.
export const vol={music:.55,fx:.85,all:.92};
const LEN={meny:71.1111,skog:76.8,vinter:67.6056,vulkan:78.9041,oken:60.95238,rymd:64,gele:58.18182},THEME=['skog','vinter','vulkan','oken','rymd','gele'],EXT={oken:'.m4a',rymd:'.m4a',gele:'.m4a'};
// omgivningsljud per bana: [slinga, styrka, tonläge]
const AMB=[['skog',1,1],['vinter',1,1],['vulkan',1,1],['vind',.55,.8],['vind',.35,.45],['skog',.5,1.2]];
let C,master,mus,duck,fx,fxq,rev,send,amb,idx=null,bank=null;const songs={},loops={};
// lite: paddor har ont om minne, så bara den låt som behövs hålls uppackad
let lite=false;export const setLite=()=>{lite=true};
const mk=(t,o={})=>{const n=C['create'+t]();for(const k in o)n[k]&&n[k].value!==undefined?n[k].value=o[k]:n[k]=o[k];return n};
export const get=(u,j)=>fetch('assets/ljud/'+u).then(r=>{if(!r.ok)throw Error(u);return j?r.json():r.arrayBuffer()});
function init(){if(C)return;const A=window.AudioContext||window.webkitAudioContext;if(!A)return;sess();C=new A({latencyHint:'interactive'});C.onstatechange=()=>{if(tystad&&C.state=='running')C.suspend()};
 const lim=mk('DynamicsCompressor',{threshold:-7,knee:4,ratio:14,attack:.002,release:.16});master=mk('Gain',{gain:vol.all});master.connect(lim);lim.connect(C.destination);
 duck=mk('Gain');duck.connect(master);mus=mk('Gain',{gain:vol.music});mus.connect(duck);fx=mk('Gain',{gain:vol.fx});fxq=mk('BiquadFilter',{type:'peaking',frequency:1700,Q:.55});fx.connect(fxq);fxq.connect(master);amb=mk('Gain',{gain:.0001});amb.connect(master);
 // rumsklang: svag utomhus, tydlig i tunnlar
 const n=C.sampleRate*1.9|0,ir=C.createBuffer(2,n,C.sampleRate);for(let c=0;c<2;c++){const q=ir.getChannelData(c);let l=0;for(let i=0;i<n;i++){const k=i/n;l+=((Math.random()*2-1)-l)*(.75-.6*k);q[i]=i<400?0:l*Math.pow(1-k,3.4)}}
 rev=mk('Convolver');rev.buffer=ir;send=mk('Gain',{gain:.05});send.connect(rev);rev.connect(master);fx.connect(send)}
const music=n=>songs[n]=songs[n]||get(n+(EXT[n]||'.mp3')).then(b=>C.decodeAudioData(b)).catch(e=>{console.warn('ljud',n,e);return null});
// laddar ljuden medan spelet laddar, så att de är klara direkt
export async function load(prog){init();if(!C)return;const q=[Promise.all([get('effekter.json',1),get('effekter.mp3').then(b=>C.decodeAudioData(b))]).then(([j,b])=>{/* ett klick 60 ms in visar var ljudet börjar: mp3 lägger till olika mycket tystnad i olika webbläsare */const d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.35)i++;const n=i/b.sampleRate+.06;for(const k in j)j[k][0]+=n;idx=j;bank=b}).catch(e=>console.warn('ljud',e)),music('meny')];q.forEach(p=>p.then(()=>prog&&prog()));await Promise.all(q);if(!lite)THEME.forEach(music);music('seger');start();await new Promise(r=>setTimeout(r,60))}
export const running=()=>!C||C.state=='running';
export function start(){init();if(C&&!tystad&&C.state!='running')C.resume().catch(()=>{})}
// när appen inte syns stannar ljudmotorns klocka. Då fortsätter musik, röster och effekter precis där de var. Huvudratten dras också ner, ifall telefonen håller motorn igång ändå
let tystad=false;export function pausa(av){if(av==tystad)return;tystad=av;if(!C)return;const g=master.gain,t=C.currentTime;g.cancelScheduledValues(t);if(av){g.setValueAtTime(0,t);C.suspend().catch(()=>{})}else{g.setValueAtTime(0,t);g.setTargetAtTime(vol.all,t,.04);start();/* iPhone säger ibland nej direkt när appen kommer fram */for(const ms of[300,1200])setTimeout(start,ms)}}
export const setAll=on=>{vol.all=on?.92:0;sess();if(C)master.gain.setTargetAtTime(vol.all,C.currentTime,.03)};
// utan 'playback' tystas spelet på iPhone när telefonen står på ljudlöst. Är ljudet avstängt får andra appar spela vidare.
function sess(){try{if(navigator.audioSession)navigator.audioSession.type=vol.all?'playback':'ambient'}catch{}}
export const setMusic=v=>{vol.music=v;if(C)mus.gain.setTargetAtTime(v,C.currentTime,.05)};
// ---- musik ----
let cur=null,want=null,th=0,tok=0;export const theme=(k,tyst)=>{th=k;ambience(k);if(tyst){if(lite)for(const n of THEME)if(!(cur&&cur.name==n))delete songs[n];return}if(lite&&C){for(const n of THEME)if(n!=THEME[k]&&!(cur&&cur.name==n))delete songs[n];music(THEME[k])}};
async function begin(name,rate,delay=0,once=false){const id=++tok;if(cur){const g=cur;cur=null;g.g.gain.setTargetAtTime(0,C.currentTime,once?.08:.22);g.s.stop(C.currentTime+1.6)}if(!name)return;const b=await music(name);if(id!=tok||!b)return;
 const s=mk('BufferSource'),g=mk('Gain',{gain:0}),t=C.currentTime+delay;s.buffer=b;s.playbackRate.value=rate;s.connect(g);g.connect(mus);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.03);if(once)s.start(t);else{s.loop=true;s.loopStart=.5;s.loopEnd=.5+LEN[name];s.start(t,.5)}cur={s,g,name}}
// äventyret har ett eget band (aventyrsljud.js) som får frågan först
let hor=()=>false;export const paLat=f=>{hor=f};
export function song(m,egen){if(!C||!egen&&hor(m,lite))return;if(want===m&&(cur||!m))return;want=m;if(!m)return begin(null);if(m=='menu')begin('meny',1,cur?.2:0);else if(m=='race')begin(THEME[th],1);else if(m=='last'){play('sista',{g:.9});begin(THEME[th],1.12,1.25)}else if(m=='win')begin('seger',1,0,true)}
// det bandet och äventyrets effekter behöver av ljudmotorn. lugn: musiken går undan så länge någon pratar
export const motor=()=>C&&{C,mus,fx,fxq,rev,ut:master};export const lugn=(s,ner=.45)=>{const t=C.currentTime;duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(ner,t,.05);duck.gain.setTargetAtTime(1,t+s,.25)};
// tutan i lågt tonläge är Kung Gelé. Har äventyret laddat hans röst används den
let kungR=()=>false;export const kungrost=f=>{kungR=f};
// äventyret har egna, varierade kast och träffar eftersom de hörs flera gånger i sekunden
let eget=()=>false;export const egna=f=>{eget=f};
// ---- effekter ----
const lastOf={},nyss={};
export function play(n,{g=1,p=0,r=1,d=0,out}={}){if(!bank||!C||C.state!='running'||!idx[n]||g<.015)return;const t=C.currentTime+d;/* samma ljud flera gånger i samma ögonblick blir bara för starkt */if(Math.abs(t-(nyss[n]??-9))<.03)return;nyss[n]=t;if(!out&&eget(n,{g,p,r,d}))return;const s=mk('BufferSource'),a=mk('Gain',{gain:g}),[o,l]=idx[n];s.buffer=bank;s.playbackRate.value=r;s.connect(a);let e=a;if(p&&C.createStereoPanner){const q=mk('StereoPanner',{pan:Math.max(-1,Math.min(1,p))});a.connect(q);e=q}e.connect(out||fx);s.start(t,o,l);return s}
const vary=(n,k)=>{let i=Math.random()*k|0;if(i===lastOf[n])i=(i+1)%k;lastOf[n]=i;return n+i},rr=(a=.05)=>1+(Math.random()*2-1)*a;
const at=q=>typeof q=='object'&&q?q:{g:q??1};
const E=(n,g=1,v=0,k=0)=>q=>{const o=at(q);play(k?vary(n,k):n,{...o,g:g*(o.g??1),r:(o.r||1)*rr(v)})};
export const sfx={
 beep:go=>play(go?'kor':'ned',{g:go?1:.9}),pick:E('rada',.75),boost:q=>{const o=at(q);play('turbo',{...o,g:.85*(o.g??1),r:rr(.05)});play('turbo2',{...o,g:.35*(o.g??1)})},
 /* boosten efter en drift: högre och ljusare för varje nivå */drift:(l,q={})=>{const g=q.g??1,p=q.p||0;play('turbo',{g:(.6+.12*l)*g,p,r:.82+.1*l});play('turbo2',{g:(.2+.12*l)*g,p,r:.9+.06*l});if(l>2){play('gnista2',{g:.5*g,p,r:1.25,d:.05});play('gnista2',{g:.4*g,p,r:1.6,d:.13})}},
 thud:E('duns',.9,.08,2),wood:E('trave',1,.07,3),hit:E('snosmack',1,.05),boing:E('fjader',.7,.05),shield:E('skold',.75),toss:E('kast',.8,.06),plop:E('plopp',.95,.08),land:E('landa',.75,.08),
 lap:E('varv',.7),win:()=>play('jubel',{g:.85}),hop:E('hopp',.55,.06),trick:E('trick',.7),spark:(l,q={})=>play('gnista'+(l-1),{g:.6*(q.g??1),p:q.p||0}),grow:E('vaxa',.9),balloon:E('ballong',.75),mega:q=>{const o=at(q);if(o.r<1&&kungR(o))return;play('tuta',{...o,r:(o.r||1)*rr(0)})},wind:E('tromb',.9),cluck:E('hona',.75,.08,3),squash:E('platt',.95),
 star:c=>play('gnista0',{g:.55,r:1+.075*(c||0)}),pop:q=>{const o=at(q);play('poff',{...o,g:.9*(o.g??1),r:1.25});play('gnista2',{...o,g:.6*(o.g??1),d:.07})},splat:q=>{const o=at(q);play('snosmack',{...o,g:.9,r:.72});play('plopp',{...o,g:.8,r:.7,d:.05})},bubble:q=>{const o=at(q);for(let i=0;i<4;i++)play('plopp',{...o,g:.5*(o.g??1),r:1.3+.25*i,d:i*.07})},whiz:E('kast',.8,.08),bang:q=>{const o=at(q);play('poff',{...o,g:1.1*(o.g??1),r:.6});play('gnista1',{...o,g:.7*(o.g??1),d:.05,r:1.4});play('gnista2',{...o,g:.5*(o.g??1),d:.18,r:1.7})},
 tuta:h=>{if(h==1)play(vary('hona',3),{g:1,r:rr(.06)});else if(h==2){play('tuta',{g:.6,r:.62});play('tuta',{g:.5,r:.62,d:.42})}else if(h==3)[1,1.26,1.5,2].forEach((r,i)=>play('lilltuta',{g:.55,r,d:[0,.13,.26,.42][i]}));else if(h==4){play('fjader',{g:.8,r:1.2});play('fjader',{g:.6,r:1.6,d:.18})}else sfx.horn()},
 click:E('klick',.7,.04),flip:E('bladdra',.7,.05),horn:E('lilltuta',.55,.04),poof:E('poff',.7,.08),cheer:E('jubel',.6)};
// ---- röster: varje figur har sin egen ----
const NV={kasta:3,glad:3,aj:2,hej:1,vinst:1},busy={};
export function say(c,kind,q={}){if(!C||!idx)return;const t=C.currentTime;if(t<(busy[c]||0)&&kind!='vinst'&&kind!='hej')return;let k=NV[kind];while(k>1&&!idx[`r${c}_${kind}${k-1}`])k--;const s=play(vary(`r${c}_${kind}`,k),{g:.95*(q.g??1),p:q.p||0,r:rr(.035),d:q.d||0});if(s){busy[c]=t+.7+(q.d||0);if((q.g??1)>.7){duck.gain.cancelScheduledValues(t);duck.gain.setTargetAtTime(.72,t,.03);duck.gain.setTargetAtTime(1,t+.45,.2)}}}
// ---- slingor ----
const loop=(n,out,g=0)=>{if(!bank)return null;const[o,l]=idx['~'+n],s=mk('BufferSource'),a=mk('Gain',{gain:g});s.buffer=bank;s.loop=true;s.loopStart=o;s.loopEnd=o+l;s.connect(a);a.connect(out);s.start(0,o+Math.random()*l*.9);return{s,g:a.gain,r:s.playbackRate}};
const set=(p,v,t=.06)=>Number.isFinite(v)&&p.setTargetAtTime(v,C.currentTime,t);
const BASE=[38,78,150];
function mkEngine(){const lp=mk('BiquadFilter',{type:'lowpass',frequency:900,Q:.7}),out=mk('Gain',{gain:0}),pan=mk(C.createStereoPanner?'StereoPanner':'Gain');lp.connect(out);out.connect(pan);pan.connect(fx);return{l:[0,1,2].map(i=>loop('motor'+i,lp)),lp,out,pan,rpm:.2,ge:0}}
// motorvarv: fyra växlar, varvet faller lite vid varje växling
function rev_(e,v,load,rate=1){const k=Math.min(1.4,Math.abs(v)/25),g=Math.min(3.999,k*3.4),gi=g|0,q=.30+(g-gi)*.55+gi*.10+(load>1?.18:0);e.rpm+=(q-e.rpm)*.16;const f=(34+150*e.rpm)*rate;const w=BASE.map(b=>Math.max(0,1-Math.abs(Math.log2(f/b))/1.05));const s=Math.hypot(...w)||1;e.l.forEach((L,i)=>{set(L.g,w[i]/s,.05);set(L.r,f/BASE[i],.04)});set(e.lp.frequency,500+2600*e.rpm*(load>0?1:.5)+(load>1?2500:0),.07)}
const eng=[];let extra=null;
export function engine(i,v,boost,air,slip=0,off=false,tun=0,klar=false){if(!C||!bank)return;let e=eng[i];if(!e){e=eng[i]=mkEngine();e.sk=loop('dack',fx);e.gr=loop('grus',fx);e.wi=loop('vind',fx)}if(v==null){set(e.out.gain,0,.1);set(e.sk.g,0);set(e.gr.g,0);set(e.wi.g,0);return}
 const k=Math.min(1.5,Math.abs(v)/25);rev_(e,air?v*1.25:v,boost?2:1);set(e.out.gain,(.20+.07*k)*(klar?.3:1)/* i mål rullar bilen bara, så att segern hörs */,klar?.4:.08);const s=air?0:Math.min(1,Math.max(0,slip-.16)*3.2)*Math.min(1,k*1.4);set(e.sk.g,s*.17,.05);set(e.sk.r,.86+.2*k+s*.08);set(e.gr.g,off&&!air?.30*Math.min(1,k*1.6):0,.05);set(e.gr.r,.7+.5*k);set(e.wi.g,.16*k*k+(boost?.16:0)+(air?.05:0),.12);set(e.wi.r,.8+.5*k);if(!i)set(send.gain,.05+.42*tun,.15)}
export const engineOff=()=>{eng.forEach((_,i)=>engine(i,null));others([]);if(C)set(send.gain,.05,.1)};
// de andra bilarna: hörs på håll, åt rätt sida och med tonfall när de susar förbi
const oth=[];export function others(L,klar){if(!C||!bank)return;for(let i=0;i<4;i++){const q=L[i];let e=oth[i];if(!q){if(e)set(e.out.gain,0,.1);continue}if(!e)e=oth[i]=mkEngine();rev_(e,q.v,1,q.r);set(e.out.gain,.24*q.g*(klar?.45:1),klar?.4:.07);if(e.pan.pan)set(e.pan.pan,q.p,.07)}}
// omgivning: fåglar, vinterblåst eller hav, och publiken nära läktaren
let am={},crowd=null,ath=0;function ambience(k){ath=k;if(!C||!bank)return;for(let i=0;i<AMB.length;i++){const[n,g,r]=AMB[i];if(i==k&&!am[i]){am[i]=loop(n,amb);am[i].r.value=r}if(am[i])set(am[i].g,i==k?g:0,.5)}}
export function scene(on,cheer=0){if(!C||!bank)return;if(!am[ath])ambience(ath);set(amb.gain,on?.20:.0001,.4);if(!crowd)crowd=loop('publik',fx);set(crowd.g,cheer*.34,.25)}
