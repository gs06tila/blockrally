// Ljudet i äventyret. folj() tittar på vad som händer i spelet en gång per steg och gör ljud av det: steg, monster, kungen, burar och musik.
// Därför hörs allt på båda paddorna, och äventyret behöver inte själv be om de vanliga ljuden.
/* Det som måste ropas på, till exempel från ett filmklipp:
   musik(namn)      byter låt: fest, hem, skog, skugga, kupp, boss, seger eller null (tyst). Namnen står i LATAR i noter.js
   stick(namn, {char})  ett kort stycke ovanpå: fri, hemma, landar, tittut, flyr, faller, port, last, krona, nyckel, titel
   ljud(namn, {g, p, r, d})  en effekt ur aventyr.mp3: styrka, sida, tonläge, fördröjning
   replik(namn, figur)   en inspelad replik, när sådana finns (REPLIKER). Annars figurens vanliga läte */
import {vol,motor,get,say,song,paLat,kungrost,egna,lugn} from './audio.js';
import {Band} from './musik.js';
import {CAST} from './models.js';
const R=Math.random,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2;
let band=null,bank=null,idx=null,nolla=0,laddar=null,igen=0,w=null,vill=null,S=null,hall=null,mun=null,badd=null,dovt=null,sorlt=null,glugg=null,undan=null,botten=null,prat=null,klocka=0,ledig=0;const fil={};const sist={},sling={};
// ---------- ladda ----------
const packa=async(M,n)=>[await M.C.decodeAudioData(await get(n+'.mp3')),await get(n+'.json',1)];
export function ladda(){const M=motor();if(!M)return Promise.resolve();ledig=0;return laddar||(laddar=(async()=>{const[[b,I],[e,J]]=await Promise.all([packa(M,'band'),packa(M,'aventyr')]);bank=e;idx=J;const d=e.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.35)i++;nolla=i<d.length*.02?i/e.sampleRate:.06;hall||(hall=M.C.createGain(),hall.gain.value=0,M.mus.connect(hall),hall.connect(M.rev));rita(M);botten=M.C.createBiquadFilter();botten.type='highpass';botten.frequency.value=140;botten.Q.value=.7;botten.connect(glugg);band=new Band(M.C,botten,b,I);if(vill&&w){const v=vill;vill=null;musik(v)}})().catch(e=>{console.warn('ljud',e);laddar=null;igen=Date.now()+20000}))}
// vägen genom ljudet: bandet → glugg (gör plats för orden) → undan (lite lägre när någon pratar) → dovt (hörs som genom en vägg) → musiken.
// Rösterna går genom mun, med lite av platsens rum. Vatten, vind och sorl går genom badd, som aldrig sänks, så att världen alltid finns där
function rita(M){if(mun)return;const C=M.C,G=()=>C.createGain(),lp=()=>{const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=18000;f.Q.value=.5;return f};
 mun=G();const kl=C.createBiquadFilter();kl.type='peaking';kl.frequency.value=2600;kl.Q.value=.7;kl.gain.value=4;/* tydligare konsonanter, utan att rösten blir starkare */mun.connect(kl);kl.connect(M.ut);const r=G();r.gain.value=.14;mun.connect(r);r.connect(M.rev);badd=G();badd.connect(M.ut);sorlt=lp();sorlt.connect(badd);
 glugg=C.createBiquadFilter();glugg.type='peaking';glugg.frequency.value=1700;glugg.Q.value=.55;glugg.gain.value=0;undan=G();undan.gain.value=BAND;dovt=lp();glugg.connect(undan);undan.connect(dovt);dovt.connect(M.mus)}
// festen hörd utifrån: 1 = strax bredvid, 2 = långt borta, 0 = mitt i den
export function dov(k){if(!dovt)return;const t=motor().C.currentTime;for(const f of[dovt,sorlt])f.frequency.setTargetAtTime([18000,750,420][k],t,.18)}
// på paddor med ont om minne släpps instrumenten när man har lämnat äventyret
function slapp(){tysta();band=bank=idx=laddar=null}
// ---------- musik ----------
export function musik(namn,o={}){if(!band){vill=namn;return}if(S)S.lat=namn;if(namn){song(null,true);hall.gain.setTargetAtTime(.16,motor().C.currentTime,.1)}band.spela(namn,o);puls()}
export function stick(namn,o){if(!band||tyst())return 0;return band.stick(namn,o)}
// i äventyret händer mycket på en gång, så effekterna sänks lite för att musiken ska höras
const effekter=k=>motor().fx.gain.setTargetAtTime(vol.fx*k,motor().C.currentTime,.1);
const tyst=()=>{const M=motor();return!M||M.C.state!='running'};
function puls(){if(klocka)return;klocka=setInterval(()=>{if(!band)return;if(!w&&(ledig+=.1)>9)tysta();if(!tyst())band.tick();if(!band.nu&&!band.nasta&&!w){clearInterval(klocka);klocka=0}},100)}
function tysta(){if(band)band.spela(null,{vid:'nu',ton:.3});if(hall)hall.gain.setTargetAtTime(0,motor().C.currentTime,.4);vill=null;for(const k in sling)sling[k].g.gain.value=0}
// spelets vanliga låtar: utanför äventyret tystnar bandet, och inne i äventyret väljer folj() musiken i stället
paLat((m,minne)=>{if(!w){if(band){if(minne)slapp();else tysta()}return false}return!!band});
// ---------- effekter ----------
export function ljud(n,{g=1,p=0,r=1,d=0}={}){const M=motor();if(!bank||tyst()||g<.02)return;let q=idx[n];if(!q){let k=0;while(idx[n+k])k++;if(!k)return;let i=R()*k|0;if(k>1&&i===sist[n])i=(i+1)%k;sist[n]=i;q=idx[n+i]}const C=M.C,s=C.createBufferSource(),a=C.createGain(),t=C.currentTime+d;s.buffer=bank;s.playbackRate.value=PRAT.test(n)?r:r*(1+(R()-.5)*.07);a.gain.value=g;s.connect(a);if(PRAT.test(n)){a.gain.value=g*1.3;pratar(n,a,t,q[1]/r)}const tal=PRAT.test(n);let e=a;if(p&&C.createStereoPanner){e=C.createStereoPanner();e.pan.value=cl(p,-.8,.8);a.connect(e)}e.connect(tal?mun:M.fx);s.start(t,nolla+q[0],q[1]);s.onended=()=>e.disconnect();return s}
// en pratar i taget, och musiken går undan så att orden hörs. Kungens ord får avbryta, men inte hans läten (LATE), och han avbryter inte sig själv i onödan. De andra väntar på sin tur (saga)
// balansen: rösterna ska sitta i ljudet, inte ovanpå. I striden smäller det mer, så där är de lite starkare
const BAND=1.25,FX=.52,ROSTNIVA={film:.62,strid:.82};
const PRAT=/^[kbp]_/,LATE=/^k_(aj|mm|skratt|fniss|suck)/;
function pratar(n,a,t,l){const C=motor().C;if(prat&&prat.slut>t){if(LATE.test(n)||/^k_(arg|va|yr|radd)/.test(n)&&/^k_|^b_(upp|fast)$/.test(prat.n)&&!LATE.test(prat.n)){a.gain.value=0;return}prat.a.gain.setTargetAtTime(0,t,.02)}prat={a,n,slut:t+l};mun.gain.value=vol.fx*(w?.film||w?.hem?ROSTNIVA.film:ROSTNIVA.strid);if(LATE.test(n))return;/* musiken spelar vidare under rösten: bara det i den som krockar med orden sänks mycket. I striden smäller det mer, så där går allt undan mer */const film=!!w?.film||!!w?.hem,f=motor().fx.gain,fr=Math.max(C.currentTime,t-.12),till=(p,ner,upp)=>{p.cancelScheduledValues(fr);/* den som väntar på sin tur rör inte det som gäller nu */p.setTargetAtTime(ner,fr,.06);p.setTargetAtTime(upp,t+l-.1,.22)};till(glugg.gain,-12,0);till(motor().fxq.gain,film?-10:-13,0);till(undan.gain,BAND*(film?w?.varld==1?.42/* vinterns musik ligger tätare kring orden */:.62:w?.krater?.fas=='dans'?.7/* där betyder tystnad att lavan kommer */:.2),BAND);till(f,vol.fx*FX*(film?.62:.3),vol.fx*(w?FX:1))}
// en slinga som hörs olika starkt beroende på var man är
function slinga(n,g){if(!bank)return;const M=motor(),C=M.C;let q=sling[n];if(!q||q.bank!==bank){if(g<.01)return;const s=C.createBufferSource(),a=C.createGain(),[o,l]=idx[n];s.buffer=bank;s.loop=true;s.loopStart=nolla+o;s.loopEnd=nolla+o+l;a.gain.value=0;s.connect(a);badd.gain.value=vol.fx*FX*1.25;a.connect(n=='~sorl'?sorlt:badd);s.start(0,nolla+o+R()*l*.9);q=sling[n]={g:a,s,bank,v:0}}if(Math.abs(q.v-g)>.004||!g&&q.v){q.v=g;q.g.gain.setTargetAtTime(g,C.currentTime,.25)}}
// ---------- röster ----------
/* Inspelade repliker läggs i assets/ljud/roster/ och skrivs in här: namn: 'fil.mp3'. Musiken går undan medan någon pratar */
export const REPLIKER={};
export async function replik(namn,char,annars='hej'){const M=motor(),f=REPLIKER[namn];if(!f||!M){if(char!=null)say(char,annars);return}try{const b=await(fil[f]||(fil[f]=get('roster/'+f).then(b=>M.C.decodeAudioData(b)))),s=M.C.createBufferSource(),t=M.C.currentTime;s.buffer=b;s.connect(M.fx);s.start();lugn(b.duration)}catch(e){console.warn('replik',e);if(char!=null)say(char,annars)}}
/* Det som bilderna i pratbubblorna och texterna på skärmen betyder, för den som inte kan läsa. Rösterna är inspelade av en person och gjorda till figurer.
   De heter p_a_hjalp (vännerna), b_radda (berättaren) och k_hej (kungen) i aventyr.json. REPLIKER['hjalp2'] går före, om Räven (figur 2) ska få en egen */
// vännerna har fyra röster: a stor, b mellan, c ljus och d minst, och hur fort den spelas
const ROST=[['b',1],['d',1],['c',1],['a',1.03],['a',.96],['c',1.05],['b',.96],['b',1.05],['c',.95]];
const BUBBLA=[[/^\d+,paket,utrop$/,'paket'],[/^\d+,bur,utrop$/,'hjalp'],[/^\d+,(bur|paket)$/,'fler'],[/^nyckel,pil/,'nyckel'],[/^\d+,oppen,pil,mur$/,'b_buren'],[/^\d+,pokal,utrop$/,'hjalpa'],[/^pokal,utrop$/,'kungen'],[/^kung,pokal$/,'pokal'],[/^las$/,'last'],[/^hopp$/,'b_hoppa'],
 // vinterön
 [/^gnista,pil,lykta$/,'gnista'],[/^lykta,lykta,pil,mur$/,'tand'],[/^lykta,pil,snoboll$|^lykta,snoboll,pil,\d+$/,'kasta'],[/^kung,lykta,utrop$/,'blaser'],[/^\d+,is,utrop$/,'frusen'],[/^lykta,kung$/,'vems'],[/^lykta,pil,kung$/,'lamna'],
 // vulkanön
 [/^snoboll,pil,sten$/,'lava'],[/^pust,pil|^pil,pust,hopp$/,'vinden'],[/^utrop,pil,pust$/,'spring'],[/^kung,ledsen$/,'stackars'],
 // röda kanjonen
 [/^hopp2$/,'b_hopp2']];
// det som sägs tills repliken är inspelad
const ANNARS={paket:'hjalp'};
const TEXT={'i morgon är det final':'b_final','men någon står utanför':'b_nagon','kung gelé':'b_kung','han tar guldpokalen':'b_tar','och alla vännerna':'b_alla2','rädda vännerna':'b_radda','välkomna hem':'b_valkomna','alla är hemma eller saknas det någon':'b_saknas','jag blev aldrig bjuden på festen':'b_bjuden','ni bjöd mig aldrig på festen':'b_bjuden','jag ville ju bara vara med':'b_med','alla är på festen':'b_utanfor','inget brev till mig':'b_brev','min dröm':'b_drom','du vann':'b_duvann','ni vann':'b_nivann','vännerna är fria':'b_alla','tårtor':'b_v_pie','bubblor':'b_v_bubbles','raketer':'b_v_fireworks','jättestor':'b_v_giant','sköld':'b_v_shield','hönsattack':'b_v_chicken','megatuta':'b_v_horn',
 // vinterön
 'i byn lyser det i alla fönster':'b_byn','men ingen har tänt för honom':'b_ingen','en liten gnista finns kvar':'b_gnista','tänd lyktorna':'b_tand','vems lykta är det här':'b_vems','hör du någon jamar där borta':'b_jamar','alla har ljus utom jag':'b_ljus','min födelsedag':'b_fodelse','ingen kom':'b_kom',
 'får inte jag vara med':'b_vara','ska ingen ha ljus':'b_slackt','jag behöver inget ljus':'b_behover','den där är den till mig':'b_tillmig','fortsättning följer':'b_foljer',
 // vulkanön
 'min stora fest':'b_fest','jag vågar inte':'b_vagar','var är alla':'b_var','upp på en sten':'b_upp','han sitter fast':'b_fast','han kör mot röda kanjonen':'b_kanjon',
 'nu leker vi hela havet stormar':'b_stormar','ingen kom till min fest':'b_ingenfest','ni ni kom':'b_nikom','vill ni ha tårta':'b_tarta','jaha ni kom bara för pokalen':'b_jaha','då får ni ingen fest':'b_dafar',
 // röda kanjonen. medoss och viefter säger Pirat-L
 'den är min':'b_minpokal','hoppa över ringarna':'b_ringar','han åker till månen':'b_manen','pokalen är hemma':'b_pokhem','men en plats är tom':'b_tomplats',
 'pokalen är min ni får den aldrig':'b_aldrig','ta den då det var ju den ni ville ha':'b_taden','det säger ni bara':'b_sagerni','vi vill inte ha pokalen vi vill ha med dig':'medoss','då åker vi efter och den här gången bjuder vi honom på riktigt':'viefter'};
const senast={};
function saga(n,char,g=1,d=0){const M=motor();if(!bank||tyst())return;const t=M.C.currentTime,k=n+(char??'');if(senast[n]>t)return;if((n=='b_upp'||n=='b_fast')&&prat){/* bråttom: den som pratar får sluta */prat.a.gain.setTargetAtTime(0,t,.03);prat=null}const vanta=prat&&!/^k_/.test(n)&&!LATE.test(prat.n)?prat.slut-t:0;if(vanta>(n[2]=='v'&&n[3]=='_'?.1:1.6))return;/* vapnens namn är minst viktiga */d=Math.max(d,vanta+.12);senast[n]=t+(/^b_/.test(n)?6:14);
 if(REPLIKER[k])return setTimeout(()=>replik(k),d*1000);if(!/^[bk]_/.test(n)){const[s,r]=ROST[char]||ROST[0];return ljud('p_'+s+'_'+n,{g:.95*g,r,d})}ljud(n,{g:.95*g,d})}
// en pratbubbla visas: o är den som pratar och l är bilderna
export function tala(o,l){if(!w)return;/* ensam bakom porten på festen: bara en suck */if(l[0]=='ledsen'){if(o.kung&&w.hem&&!(senast.suck>motor()?.C.currentTime)){senast.suck=motor()?.C.currentTime+12;ljud('k_suck',{g:.5*rum(o.x,o.z,14).g})}return}const s=l.join(),q=BUBBLA.find(q=>q[0].test(s));if(s=='hjarta'&&w.film?.namn=='nikom')return;/* kungens hjärta, och han har just sagt sitt */if(s=='hjarta'&&o.van&&!(o.tackat>w.t)){o.tackat=1e9;return saga('tack',o.char,1,.1)}let v=q?.[1];if(v=='gnista'){if(S?.gnista)v='kasta';else if(S)S.gnista=1}/* första gången är det en upptäckt, sedan ett tips */if(v=='lamna'){const f=w.film?.namn;if(f=='aterse')v='gar';else if(f!='inteden')return}/* samma bilder i tre klipp, men de säger olika */if(w.film?.namn=='nikom'&&v=='kungen')v='guld';if(w.film?.namn=='hopparep'&&v=='kungen')return;/* det är kungen själv som visar pokalen */if(v=='stackars'&&w.film?.namn!='nikom')return;if(ANNARS[v]&&!idx?.['p_b_'+v])v=ANNARS[v];if(v=='vems'&&prat?.n=='b_vems')return;/* en av dem räcker */if(v)saga(v,o.char??l[0],o.x==null||w.film?1:cl(rum(o.x,o.z,22).g,.35,1),.35)}
export function berattar(t){const n=TEXT[t.toLowerCase().replace(/[!.?…,]/g,'').replace(/ +/g,' ').trim()];/* har kungen en egen röst säger han det själv */if((n=='b_kung'||n=='b_tar')&&w?.film&&idx?.k_hej)return;if(n=='b_vems'&&idx?.p_b_vems&&R()<.5)return;/* ibland frågar figuren i stället, se tala() */if(n)saga(/^b_(bjuden|med|vara|slackt|behover|tillmig|stormar|ingenfest|nikom|tarta|jaha|dafar|aldrig|taden|sagerni)$/.test(n)&&idx?.['k'+n.slice(1)]?'k'+n.slice(1):n,/^[bk]_/.test(n)?null:6,1,/vann$/.test(n)?.9:n=='b_upp'?.55:.15/* jublet först, och smällen när musiken stannar */)}
// kungen skrattar med sin egen röst i stället för tutan
const skratta=g=>{if(!(S.kR>w.t)&&!['dod','arg','yr'].includes(w.kung.lage)){S.kR=w.t+1.6;ljud('k_skratt',{g:cl(g*1.5,.6,1)})}};
kungrost(({g=.6})=>{if(!bank||!w||!S)return false;if((!w.hem||w.fas!='fest')&&!(w.lage=='intro'&&w.t<1))/* på festen vet ingen att han kommer */skratta(g);return true});

// kast och träffar i fyra varianter var, så att det inte är samma ljud om och om igen
const EGNA={kast:'v_kast',snosmack:'v_traff'};egna((n,o)=>{if(!w||!bank)return false;
 /* i kanjonen är allt som studsar av gelé, och kungens bil har ett eget horn (fyra toner i följd i audio.js) */if(w.kanjon){if(n=='fjader'&&idx.studs0){ljud('studs',{...o,g:o.g*1.15,r:cl(o.r,.7,1.5)});return true}if(n=='lilltuta'&&w.biljakt?.lage&&(o.r===1&&!o.d||o.d)){if(!o.d&&glesa('horn',11))ljud('kungstuta',{g:o.g*1.6});return true}}
 if(!EGNA[n])return false;ljud(EGNA[n],o);return true});

// ---------- följa spelet ----------
const nytt=()=>({fot:new Map(),mon:new Map(),lat:undefined,far:0,rorT:0,kung:'',bur:[],mur:[],guld:[],klot:0,gast:new Map()});
// hur starkt och från vilket håll något hörs för den närmaste spelaren vid den här skärmen
function rum(x,z,v=9){let b=null,d=1e9;for(const p of w.egna){const q=Math.hypot(p.x-x,p.z-z);if(q<d){d=q;b=p}}if(!b)return{g:0,p:0,d};const s=Math.sin(b.yaw||0),c=Math.cos(b.yaw||0),dx=x-b.x,dz=z-b.z;return{g:cl(1.12/(1+(d/v)**2)-.08,0,1),p:w.film?0:cl((-dx*c+dz*s)/(d+4),-.7,.7)*(w.egna.length>1?.5:1),d}}
const vid=(n,x,z,g=1,r=1,v)=>{const q=rum(x,z,v);if(q.g*g>.02)ljud(n,{g:q.g*g,p:q.p,r})};
const glesa=(k,s)=>{if(S[k]>w.t)return false;S[k]=w.t+s;return true};
// vad man går på
const YTA=[null,'sno','sten','sand','sten'];/* per värld. Skogen har sand på stranden och sedan gräs */
function yta(p){for(const k of w.kl)if(k.t>1&&(k.x-p.x)**2+(k.z-p.z)**2<k.s*k.s*.7)return'kladd';const D=w.led.d;if(w.hem){if(p.z<D.sand)return'sand';return Math.hypot(p.x,p.z-18)<8.3||Math.abs(p.x)<1.4?'sten':'gras'}const n=w.led.near(p.x,p.z);if(n.g.strom)return'sten';if(n.g.bro||p.y>n.y+.5)return'tra';return YTA[w.varld]||(n.s<D.sand?'sand':'gras')}
function fot(o,g,dt,luft){let q=S.fot.get(o);if(!q)S.fot.set(o,q={ph:0,n:0,luft:false});const L=CAST[o.char]?.id=='L',v=o.v||0;if(luft){q.luft=true;return}if(q.luft){q.luft=false;ljud('steg_'+yta(o),{g:g*1.5,r:.88})}if(v>.3)q.ph+=dt*(L?3.2+v*1.2:3.4+v*1.35);const n=Math.floor(q.ph/Math.PI+(L?0:.5));if(n!==q.n){q.n=n;if(v>.5){const r=o.i!=null&&!o.van?{g:o.egen?1:rum(o.x,o.z).g,p:0}:rum(o.x,o.z),y=yta(o);ljud('steg_'+y,{g:g*r.g*cl(.45+v*.075,.4,1),p:r.p,r:o.big>1.5?.62:1});if(y=='tra'&&glesa('pl',.9+R()))ljud('plank',{g:.5*g,p:r.p})}}}
function monster(m){let q=S.mon.get(m.id);const l=m.lage,tl=cl((.95/m.s)**.5,.72,1.4);if(!q){S.mon.set(m.id,q={l,luft:m.luft,sn:R()*2,i:0});return}q.m=m;
 if(l!==q.l){q.l=l;q.sats=false;const n={vakna:'m_vakna',vackt:'m_vakna',traff:'m_aj',radd:'m_radd',yr:'m_yr',kladd:'m_kladd'}[l];if(n)vid(n,m.x,m.z,.85,tl)}
 if(l=='attack'&&m.sats&&!q.sats){q.sats=true;vid('m_arg',m.x,m.z,.75,tl)}
 if(l=='vackt'&&m.lt>.58&&!q.sats){q.sats=true;vid('m_arg',m.x,m.z,.9,tl)}
 if(m.fl>.75&&!q.fl){q.fl=1;m.s>1.2?vid('tungsmack',m.x,m.z,.6,1.1,16):vid('smack',m.x,m.z,.65,tl,16)}else if(m.fl<.4)q.fl=0;
 if(l=='sov'&&(q.sn-=S.dt)<0){q.sn=1.35;const r=rum(m.x,m.z,5);if(r.d<15)ljud('m_sov'+(q.i++&1),{g:.9*r.g,p:r.p,r:tl*.9})}
 if((m.stot||0)>.7&&!q.st){q.st=1;vid('skoldstot',m.x,m.z,.7)}else if((m.stot||0)<.3)q.st=0;
 if(m.luft&&!q.luft&&l=='ga'&&glesa('sk',.16))vid('m_skutt',m.x,m.z,.7,tl,6);q.luft=m.luft}
function kungen(k){const l=k.lage;if(l!==S.kung){const f=S.kung;S.kung=l;
  if(l=='skratt'&&!k.max&&!w.film?.k?.alltid){skratta(.65);if(w.lage=='kor'&&glesa('tit',20))stick('tittut')}
  if(l=='fly'&&f=='skratt'&&w.lage=='kor'&&!w.hem){if(glesa('kva',5))ljud('k_va',{g:.8});if(glesa('flyr',9))stick('flyr')}
  if(l=='arg'&&!w.film&&w.krater?.fas!='stopp'/* berättaren säger vad man ska göra */)ljud('k_arg',{g:.95});if(l=='yr')glesa('yr',18)?ljud('k_yr',{g:.8}):ljud('k_aj',{g:.6});/* samma ord hela tiden tröttar */if(l=='radd'&&glesa('kr',9))ljud('k_radd',{g:.8});if(l=='dod')ljud('k_nej',{g:1,d:.4});
  if(l=='borta'&&f=='dod'){ljud('kladdvagg',{g:.8});ljud('k_pys',{g:.8,d:.08})}}
 // han suger i sig gelé och blir stor, en klunk i taget (sval i kung.js)
 if(k.vx){const i=Math.min(2,Math.floor(k.vx.t/k.vx.T*3));if(i!==S.klunk){S.klunk=i;ljud('klunk'+i,{g:prat?.slut>motor().C.currentTime?.14/* han pratar samtidigt */:.95})}}else S.klunk=null;
 if(k.flyr?.ner&&!S.kron){S.kron=1;ljud('kronfall',{g:1.2})}
 if(k.max&&k.fl>.8&&!S.kfl){S.kfl=1;ljud('smack',{g:.55,r:.82});if(glesa('ka',1.7))ljud('k_aj',{g:.7})}else if(k.fl<.5)S.kfl=0;
 if(k.max&&k.n!==S.kn){if(S.kn!=null&&k.n>S.kn){ljud(k.stor?'landning':'kladdvagg',{g:k.stor?.8:.7});if(k.stor&&R()<.5)ljud('k_mm',{g:.6,d:.3})}S.kn=k.n}}
// ---------- vilken musik det ska vara ----------
function valj(run,dt){const L=band.lage,k=w.kung;
 if(w.oppn||['inteden','tillmig','nikom','tadenda'].includes(w.film?.namn))return;/* de filmerna sköter musiken själva */if(w.hem){if(w.film&&w.fas=='kupp')return;/* kuppen sköter klippet själv */L.van=w.fas=='fest'?w.gaster.map(g=>g.char).concat(w.sp.map(p=>p.char)):w.gaster.filter(g=>g.lage=='hemma').map(g=>g.char);L.fest=false;const n=w.fas=='fest'?'fest':'hem';if(S.lat!==n)musik(n);return}
 L.van=w.van.map(v=>v.char);
 if(w.lage=='vinst'&&(!w.led.d.del||w.rep?.pa)){if(w.vT>=0/* fanfaren väntar tills kungen har sagt det han ville säga, se segern() */){if(S.lat!='seger'){musik('seger',{vid:'nu'})}}else if(S.lat)musik(null,{vid:'nu',ton:.5});return}
 if(w.lage=='boss'){const K=w.krater;if(K&&!w.film&&K.fas!='vila'){/* musiken är leken: den spelar bara när man ska springa */const n={dans:'stormar',fast:'heja'}[K.fas];L.runda=K.runda;if(n?S.lat!=n:S.lat)musik(n||null,{vid:'nu',ton:.1});return}const h=k.max?k.hp/k.max:1;L.fas=h<.34?2:h<.67?1:0;L.radd=h<.18?1:0;if(S.lat!='boss'&&S.lat!='hopprep'){if(!(k.n>0)){if(S.lat!='skugga')musik('skugga',{vid:'nu'})}else if(!K){stick('landar');musik(w.rep?.pa?'hopprep':'boss',{vid:'slag'})}}
  /* hoppa rep: repet tystnar när den höga ringen kommer, och när han sitter yr är det fritt fram */if(w.rep?.pa){const hog=!w.film&&(k.lage=='arg'||k.lage=='hopp'&&k.stor||w.rep.ringar.some(q=>q.stor)),yr=k.lage=='yr'&&!hog;for(const[l,v,t]of[['fara',hog?1:0,hog?.08:.25],['trum',hog?.3:1,.1],['mel',hog?.25:1,.15],['kung',hog?.5:yr?.2:1,.2],['glad',yr?1:0,yr?.06:.3]])band.satt(l,v,t)}return}
 /* biljakten: laddar medan bilarna väntar, och tar fart när man kör. Den tittar på kungens bil, aldrig på vägen */const J=w.biljakt;if(J&&(J.lage==1||J.lage==2||w.film?.namn=='bilarna')){const q=J.k,bil=w.egna.filter(p=>p.bil),kor=J.lage==2&&bil.length>0&&!q.fast,lucka=kor?q.s-Math.max(...bil.map(p=>p.bil.s)):99;L.start=!kor;L.akt=q.s/J.vag.L>.68?2:q.s/J.vag.L>.34?1:0;if(S.lat!='biljakt')musik('biljakt');const ga=kor&&(q.rus>0||lucka<22&&!J.jojo?.igang||['sikta','slag'].includes(J.jojo?.lage))?1:0;band.satt('jakt',ga,ga?.12:.6);return}
 const lat=w.led.d.lat||'skog';if(w.lyktor)L.ljus=w.lyktor.andel();if(S.lat!=lat)musik(lat);
 // faran: något är vaket i närheten. Den dröjer kvar en stund, så att musiken inte fladdrar
 let far=w.klotar?1:0;if(run)for(const m of w.mon)if(!far&&!m.dod&&!m.T.feg&&!m.T.propp&&['ga','attack','vakna','vackt','traff'].includes(m.lage)&&rum(m.x,m.z).d<17)far=1;S.far=far?2.2:S.far-dt;L.fara=S.far>0?1:0;
 const s=Math.max(...w.sp.filter(p=>!p.borta).map(p=>p.s||0)),nara=cl((s-(w.led.gardS-48))/36,0,1);L.kung=k.lage=='skratt'?1:nara;S.ror=w.egna.some(p=>p.v>1.6)?1.4:(S.ror||0)-dt;
 band.satt('fara',L.fara*.95,L.fara?.18:.7);band.satt('kung',L.kung>.5?.9:L.kung,.6);band.satt('ror',run&&S.ror>0?1:.12,.5);const j=w.jakt?.pa?1:0;L.jakt=j;band.satt('jakt',j,j?.25:.8)}
// platsens eget ljud medan ett klipp går: {sorl, vind, syrsor}, 0 till 1. null = som vanligt
const SORL=.8;export function miljo(m){if(S)S.mil=m}
// ---------- en gång per steg ----------
export function folj(W,dt){if(!bank||!band){w=W;if(!laddar&&Date.now()>igen)ladda();return}if(w!==W||!S){w=W;S=nytt();effekter(FX);dov(0)}if(S.mil&&!w.film){S.mil=null;dov(0)}ledig=0;if(tyst())return;S.dt=dt;const film=!!w.film,run=(w.lage=='kor'||w.lage=='boss')&&!film;
 valj(run,dt);
 if(!film&&w.lage!='intro'){for(const p of w.sp)if(!p.borta&&!p.lyft)fot(p,.62,dt,p.luft);if(w.van.length)for(const v of w.van)fot(v,.22,dt,v.y>w.led.H(v.x,v.z)+.25);if(w.gaster)for(const g of w.gaster)if(g.lage=='hemma')fot(g,.30,dt,g.vy>0||g.y>w.led.H(g.x,g.z)+.2)}
 if(!film||w.film.namn!='kuppen')for(const m of w.mon)monster(m);for(const[i,q]of S.mon)if(q.m&&(q.m.dod||!w.mon.includes(q.m))){S.mon.delete(i);if(q.m.dod)vid('m_dor',q.m.x,q.m.z,.9,cl((.95/q.m.s)**.5,.7,1.4),16)}
 kungen(w.kung);
 w.bur.forEach((b,i)=>{const q=S.bur[i]||(S.bur[i]={hp:b.hp,dod:b.dod,kv:b.kvar});if(b.hp<q.hp-.01&&!b.dod&&glesa('bs',.12))vid(b.sort=='paket'?'paketskak':'burskak',b.x,b.z,.8,1.05-.2*b.hp/b.max,18);q.hp=b.hp;if(b.kvar!=null&&b.kvar<(q.kv??3))vid('ballong',b.x,b.z,1,1,18);q.kv=b.kvar;if(b.nT!=null&&!q.nT){q.nT=1;ljud('nyckel',{g:.9});stick('nyckel')}if(b.dod&&!q.dod){q.dod=1;if(b.sort=='nyckel')ljud('las',{g:.8});ljud(b.sort=='paket'?'paketupp':'buropen',{g:.75});stick('fri',{char:b.char})}});
 w.murar.forEach((m,i)=>{if(m.smalt&&!S.mur[i]){S.mur[i]=1;vid('smalter',m.x,m.z,1,1,18)}});
 (w.guldet||[]).forEach((g,i)=>{if(S.guld[i]===false&&g.tagen)stick('krona');S.guld[i]=!!g.tagen});
 if(w.klot.length>S.klot)vid('k_mm',w.kung.x,w.kung.z,.9,1,20);S.klot=w.klot.length;
 if(w.hem)hemma();if(w.kanjon)kanjonen(w.kung);
 // snögubben på torget: vaknar och vrider på huvudet
 const G=w.gubbe;if(G){const l=G.f.lage,f=S.gubbe;if(l!==f){S.gubbe=l;if(f&&l=='vakna')vid('gubbvak',G.x,G.z,.9,1,16)}if(l=='vila'){const r=rum(G.x,G.z);if(r.d<15&&!S.gnara&&glesa('gv',8))vid('gubbvrid',G.x,G.z,.8);S.gnara=r.d<18}}
 // platserna: vågor vid stranden, geléfallet i skogen och portarna på startön
 const p=w.egna[0],t=w.t;if(p&&!(S.pT>t)){S.pT=t+.12;const z=w.lage=='intro'?0:w.hem?p.z:p.s;slinga('~vatten',(w.hem?cl(1-(z+4)/20,.10,.5):cl(.5-z/70,0,.5))*.8);{const q=w.egna.find(p=>p.slade)?.slade;/* medarna mot snön, starkare i svängen och tyst i luften */slinga('~slade',q&&!q.luft&&!w.film?cl((q.v-2)/9,0,1)*(.34+.22*Math.abs(q.l||0)):0)}if(w.lava){/* hur mycket lava det är runt fötterna, och hur nära den som jagar har kommit */let n=0;for(let i=0;i<8;i++){const a=i*TAU/8;for(const d of[5,11])if(w.vag.ar(p.x+Math.sin(a)*d,p.z+Math.cos(a)*d))n+=d<9?2:1}const J=w.jakt,P=w.pustar.l.length?Math.max(...w.pustar.l.map(q=>rum(q.x,q.z,5).g)):0,upp=w.krater?.upp;slinga('~lava',w.film&&w.film.namn!='stormar'?.12:upp?.75:cl(n/24,0,1)*.6);slinga('~jakt',J.pa&&!w.film?cl(1.15-(p.s-J.s)/26,.15,1)*.8:0);slinga('~pust',w.film?0:P*.5)}if(w.kanjon){/* studsgelén puttrar nere i springorna */let g=0;for(const K of w.kanjon.klyftor||[])if(!p.bil&&K.g)g=Math.max(g,cl(1-Math.max(K.g.s-p.s,p.s-K.g.s-K.g.l,0)/14,0,1));slinga('~lava',w.film?0:g*.28);const O=w.biljakt?.jojo;slinga('~rull',p.bil&&O&&['svaj','sikta','slag'].includes(O.lage)&&!w.film?.2+.09*O.r:0)}slinga('~fors',w.fall?rum(w.fall.x,w.fall.z,11).g*.30:0);{const m=S.mil||(!w.hem?/* det blåser på vinterön, och mindre ju fler lyktor som lyser */{vind:w.lyktor?.34-.18*w.lyktor.andel():w.kanjon?(p.bil&&!w.film?.34:.2):0}:w.fas=='fest'?{sorl:cl(1-Math.hypot(p.x,p.z-18)/34,.12,.9),vind:.16,syrsor:.3}:{sorl:0,vind:.3,syrsor:.35});slinga('~sorl',(m.sorl||0)*SORL);slinga('~vind',m.vind||0);slinga('~syrsor',(m.syrsor||0)*.4)}const o=w.portar&&w.fas=='efter'?w.portar[w.hem.nu]:null;slinga('~porthum',o&&o.tand?rum(o.x,o.z,5).g*.35:0)}}
// röda kanjonen: det som rasar, ringarna, raketen och pokalen. Allt läses av från läget, så det hörs på båda skärmarna och följer med om något flyttas
const en=(k,v,f)=>{if(v&&!S[k])f();S[k]=!!v};
function kanjonen(k){const V=w.kanjon,J=w.biljakt,Rp=w.rep,q=J?.k;
 en('ramp',V.bil?.ras,()=>ljud('plankras',{g:.9}));en('bro',V.svampar?.rasar,()=>ljud('plankras',{g:.9,r:.92}));
 en('torn',J?.tv?.t>=0,()=>ljud('tornras',{g:1}));en('rus',J?.lage==2&&q.rus>0,()=>ljud('kungturbo',{g:.8}));
 en('krasch',q?.fast,()=>{ljud('geleflopp',{g:1});stick('faller')});
 // loopen och jojon, se jaktspratt.js. Loopen hörs en gång när han lägger den och en gång för var och en som åker
 const O=J?.jojo,p=w.egna.find(p=>p.bil);if(J?.loop){en('loopk',q.loop!=null&&J.loop.lagd<6.28,()=>ljud('loopbana',{g:cl(1.3-(q.s-(p?.bil.s??q.s))/70,.45,.9)}));w.egna.forEach((e,i)=>en('loop'+i,e.bil?.loop!=null,()=>{ljud('loopsus',{g:.8});if(glesa('loopm',2.5))stick('loop',{ton:[0,2,4][band.lage.akt||0]})}))}
 if(O){if(O.lage!==S.jojo){S.jojo=O.lage;const n={ut:'jojout',sikta:'jojospann',slag:'jojoslag',hem:'jojohem',faller:'jojofaller'}[O.lage];if(n)ljud(n,{g:O.lage=='sikta'?.75:.9})}en('smack',O.smack,()=>{ljud('geleflopp',{g:.9});stick('fulltraff',{ton:[0,2,4][band.lage.akt||0]})})}
 if(!Rp?.pa)return;for(const r of Rp.ringar)if(!r.ljud){r.ljud=1;ljud(r.stor?'ringhog':'ringlag',{g:r.stor?.95:.6})}
 en('repyr',k.lage=='yr'&&!w.film&&k.stor/* efter den höga ringen */,()=>ljud('stjarnyr',{g:.7,d:.25}));en('raket',Rp.rk?.t>=0,()=>ljud('raketstart',{g:.95}));if(S.raket)S.uppe=1;else if(S.uppe==1){S.uppe=2;if(w.film)ljud('manblink',{g:.8})}
 en('pokal',w.film&&Rp.pk?.b[0]>3,()=>ljud('pokalsand',{g:.9}))}
function hemma(){for(const g of w.gaster){const f=S.gast.get(g);if(f!==g.lage){if(f&&g.lage=='hemma'&&w.fas=='efter'){ljud('farg',{g:.8});stick('hemma',{char:g.char})}S.gast.set(g,g.lage)}}
 for(const p of w.portar){const q=S['port'+p.i]||(S['port'+p.i]={tand:p.tand,nej:p.nej});if(p.nej!==q.nej){q.nej=p.nej;ljud('matta',{g:.8});stick('last')}if(p.in>0&&!q.in){q.in=1;ljud('port',{g:1})}}}
// äventyret tar slut. Musiken får spela vidare medan nästa ö görs i ordning, och tystnar om det blir meny i stället
export function slut(W){if(w!==W)return;w=null;S=null;ledig=0;effekter(1);for(const k in sling){const q=sling[k];q.g.gain.setTargetAtTime(0,motor().C.currentTime,.1);q.s.stop(motor().C.currentTime+1);delete sling[k]}if(band)band.forut(5)}
export const _prov=()=>({band,S,w});
