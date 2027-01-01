// Berättelsen medan man spelar. Varje ö har en lista, RESA.hander, med när något händer och vad.
// Allt berättas med figurerna, ljud och bilder i pratbubblor, så att den som inte kan läsa förstår.
import {sfx,say} from './audio.js';
import * as LJUD from './aventyrsljud.js';const{tala,stick}=LJUD;
import {bubbla,skylt} from './resa.js';
import {hallKvar} from './pratruta.js';
import {cl} from './gele.js';
import {BERG} from './vulkan.js';
// när: borjan, s15 (någon har kommit 15 meter), dog0 (monster 0 är borta), bur1 (bur 1 är öppnad), klot (nära klotbacken), slott (inne på gården)
export function dags(w,n){if(n=='borjan')return true;if(n.startsWith('lyg:')){const g=n.slice(4);return isNaN(g)?w.lyktor.klar(g):w.lyktor.l[+g].tand==2}const s=Math.max(...w.sp.filter(p=>!p.borta).map(p=>p.s||0)),k=+n.replace(/\D/g,'');if(n=='klot')return s>w.led.d.klot[0]-6;if(n=='slott')return s>w.led.gardS+9;if(n[0]=='s')return s>k;/* alla91: alla har kommit 91 meter */if(n.startsWith('alla'))return Math.min(...w.sp.filter(p=>!p.borta).map(p=>p.lyft||p.brand?0:p.s||0))>k;if(n.startsWith('dog'))return w.doda.has(k+1);if(n.startsWith('bur'))return !!w.bur[k]?.dod;return false}
const punkt=(w,s)=>{const p=w.led.at(s);return[p.x,p.z]};
export const HANDER={
 valkommen(w){w.ui.alla('RÄDDA VÄNNERNA!','cup');const b=w.bur[0];if(b)w.visaBubbla(w.sp[0],[b.char,'bur'],3)},
 // kungen står längre fram på stigen med pokalen, skrattar, blir förvånad och hoppar iväg
 'kungen flyr'(w,s){const k=w.kung;k.stall(...punkt(w,s));w.klipp('flyr');w.visaBubbla(k,['haha'],1.3);sfx.mega({r:.7,g:.5});w.senare(1.7,()=>{if(k.lage!='skratt')return;w.visaBubbla(k,['utrop'],.8);k.u.fig.spela('upptackt')});w.senare(2.6,()=>k.lage=='skratt'&&k.u.fig.spela('sats'));w.senare(2.95,()=>{if(w.lage!='kor'||k.lage!='skratt')return;k.ivag([punkt(w,s+9),punkt(w,s+17)])})},
 ropet(w){const b=w.bur[0];if(!b||b.dod)return;w.senare(.7,()=>{if(b.dod)return;say(b.char,'hej');w.visaBubbla(b,[b.char,'bur','utrop'],3.4);w.blick(b,1.7)})},
 tack(w,i){const b=w.bur[i],v=()=>w.van.find(q=>q.char===b.char);w.senare(.5,()=>v()&&w.visaBubbla(v(),['hjarta'],1.8));const m=w.murar.find(q=>q.v===i);if(m)w.senare(1.5,()=>w.blick(m,1.5));w.senare(4,()=>v()&&w.visaBubbla(v(),i==w.bur.length-1?['pokal','utrop']:[w.bur[i+1].char,'bur'],2.6))},
 proppen(w){const m=w.mon.find(q=>q.T.propp);if(m)w.visaBubbla(m,['haha'],2)},
 // kungen står på andra sidan bron, kastar klet och smiter när han har kastat klart
 'kungen kastar'(w,s){const k=w.kung;w.senare(.6,()=>{if(w.lage!='kor')return;k.stall(...punkt(w,s));w.visaBubbla(k,['haha'],1.3);sfx.mega({r:.7,g:.5});const kvar=()=>w.lage=='kor'&&k.lage=='skratt'&&!w.klotar;for(let i=0;i<3;i++)w.senare(1.1+i*.95,()=>{if(!kvar())return;k.vq=7;if(w.vard)w.kasta(k,w.narmast(k)[0])});const ga=()=>{if(!kvar())return;w.visaBubbla(k,['utrop'],.8);k.ivag(w.vag?[]:[punkt(w,s+9)])};w.senare(4.4,ga);/* på det smala berget ger han sig av innan man är framme, så att han inte står mellan kameran och barnet */if(w.vag){const kolla=()=>{if(!kvar())return;if(w.sp.some(p=>!p.borta&&p.s>s-14))ga();else w.senare(.25,kolla)};w.senare(1.3,kolla)}})},
 // kungen ropar på den stora vakten som har nyckeln
 'kungen väcker'(w,i){const k=w.kung,m=w.mon.find(q=>q.id===i+1),b=w.bur.find(q=>q.vakt===i+1);w.klotar=false;if(!m||m.dod)return;k.pts=[];k.stall(...punkt(w,w.led.near(m.x,m.z).s+9));sfx.mega({r:.6,g:.6});w.blick(m,1.8);w.senare(.9,()=>{if(w.vard&&!m.dod&&m.lage=='sov')w.vack(m);});w.senare(2.3,()=>{if(b&&!b.dod)w.visaBubbla(w.egna[0],['nyckel','pil','oppen'],3.6)});w.senare(2.6,()=>{if(w.lage=='kor'&&k.lage=='skratt')k.ivag([])})},
 'fri bro'(w){sfx.win();const v=w.van[0];if(v){v.glad=1.2;say(v.char,'glad')}},
 // kungen står överst i backen och rullar klot tills man är uppe
 kloten(w){const k=w.kung;k.stall(...punkt(w,w.led.d.klot[1]));w.visaBubbla(k,['haha'],1.5);sfx.mega({r:.7,g:.5});w.klotT=.9;w.klotar=true},
 'kungen kommer'(w){w.boss()},
 // ---- vinterön ----
 gnistan(w){w.ui.alla('TÄND LYKTORNA!','cup');w.visaBubbla(w.sp[0],['gnista','pil','lykta'],3.6)},
 // första huset vaknar: då förstår man vad ljuset gör
 'huset vaknar'(w){w.senare(.55,()=>w.blick(w.husen[0],1.7))},
 granen(w){w.senare(.7,()=>{const g=w.gran;w.blick({x:g.x,y:g.y+2,z:g.z},2.4);w.senare(.5,()=>{g.on=1;g.pol.tand=1;stick('port');sfx.cheer({g:.6});w.bst(g.x,g.y+g.H,g.z,60,9,[[2.4,1.7,.4],[1.8,.5,1],[.4,1.4,2]],.32,1,4)})})},
 // kungen hoppar från lykta till lykta och blåser ut dem en i taget, precis framför näsan på en
 'kungen blåser'(w,L){const k=w.kung,l=L.map(i=>w.lyktor.l[i]),pt=q=>{const n=w.led.near(q.x,q.z),d=Math.hypot(n.px-q.x,n.pz-q.z)||1;return[q.x+(n.px-q.x)/d*2.6,q.z+(n.pz-q.z)/d*2.6]};k.stall(...pt(l[0]));w.blick(l[0],2.2);w.visaBubbla(k,['haha'],1.2);sfx.mega({r:.7,g:.5});l.forEach((q,i)=>{w.senare(1.1+i*1.15,()=>{if(w.lage!='kor'||w.film)return;k.vq=6;w.lyktor.slack(q)});w.senare(1.5+i*1.15,()=>{if(w.lage!='kor'||w.film)return;const n=l[i+1];k.ivag(n?[pt(n)]:[]);k.stanna=!!n})});w.senare(3.2,()=>w.visaBubbla(w.sp[0],['kung','lykta','utrop'],2.6))},
 'vännen ropar'(w){const b=w.bur[0];if(!b||b.dod)return;say(b.char,'hej');w.visaBubbla(b,[b.char,'is','utrop'],3);w.blick({x:b.x,y:b.y,z:b.z},2);w.senare(3.4,()=>!b.dod&&w.visaBubbla(w.sp[0],['lykta','snoboll','pil',b.char],3.6))},
 // den som blev fri hör att någon fattas
 'vännen fri'(w){const v=()=>w.van[0];w.senare(.5,()=>v()&&w.visaBubbla(v(),['hjarta'],1.6));const m=w.murar.find(q=>q.v===0);if(m)w.senare(1.5,()=>w.blick(m,1.5));if(w.annan!=null)w.senare(4,()=>{say(w.annan,'hej',{g:.22});v()&&w.visaBubbla(v(),[w.annan,'jam'],3)})},
 'inte den'(w){const l=w.lyktor.l.find(l=>l.kung);w.klipp('inteden',{lykta:{x:l.x,y:l.y0,z:l.z,h:Math.PI},sjo:{x:w.led.d.slott[0],y:l.y0,z:w.led.d.slott[1]-60,h:Math.PI},van:w.van[0]||w.sp[1]||w.sp[0],l},()=>{})},
 // ---- isen, backen och Missan ----
 'vid isen'(w){const l=w.lyktor.l.find(l=>l.kung);/* hans lykta tänds om någon sprang förbi den, så att alla får se vems den är */if(!l.tand)w.lyktor.tand(l,null,false);w.senare(.6,()=>w.lage=='kor'&&w.van[0]&&w.visaBubbla(w.van[0],['utrop','is'],1.8))},
 // han står mitt på isen och skrattar, tar sats och halkar
 'kungen halkar'(w){const k=w.kung;if(w.slador.start_)return;const a=punkt(w,302),b=punkt(w,316);k.pts=[];k.stall(...a);w.visaBubbla(k,['haha'],1.2);sfx.mega({r:.7,g:.5});const kvar=()=>w.lage=='kor'&&!w.slador.start_&&!w.film;w.senare(1.3,()=>{if(!kvar())return;k.stanna=false;k.pts=[[b[0],b[1],1]];k.nasta();k.stanna=true;LJUD.ljud('k_radd',{g:.9})});w.senare(2.85,()=>{if(!kvar())return;k.byt('yr');w.bst(k.x,k.y+.4,k.z,30,8,[[1,1.05,1.2],[.8,.9,1.1]],.4,0,8);sfx.thud(.8)});w.senare(4.9,()=>{if(!kvar()||k.lage!='yr')return;w.visaBubbla(k,['utrop'],.8);k.ivag([])})},
 // kungen sitter på sin stora släde. Bredvid står en till var och en
 'kungen har en släde'(w){const k=w.kung,q=w.slador.k;if(w.slador.start_)return;k.pts=[];k.stanna=false;k.stall(q.x,q.z);k.y=q.y+w.slador.sits;w.visaBubbla(k,['haha'],1.5);sfx.mega({r:.7,g:.5});const p=w.slador.p[w.egna[0].i];w.blick({x:p.x,y:p.y,z:p.z},1.9);w.senare(2.6,()=>!w.slador.start_&&w.visaBubbla(w.van[0]||w.sp[0],['pil','kung','utrop'],2.4))},
 // ---- vulkanön ----
 'till festen'(w){w.ui.alla('RÄDDA VÄNNERNA!','cup');const b=w.bur[0];if(b)w.visaBubbla(w.sp[0],[b.char,'paket'],3)},
 // han står bland vimplarna, får syn på er och brevet på marken, skrattar bort det och smiter
 'kungen bjuder'(w,s){const k=w.kung;k.stall(...punkt(w,s));w.klipp('flyr');w.visaBubbla(k,['kuvert','utrop'],1.2);k.u.fig.spela('upptackt');sfx.mega({r:.7,g:.5});w.senare(1.35,()=>k.lage=='skratt'&&(k.u.fig.spela('skratt'),w.visaBubbla(k,['haha'],1.2)));w.senare(2.7,()=>k.lage=='skratt'&&k.u.fig.spela('sats'));w.senare(3.05,()=>{if(w.lage!='kor'||k.lage!='skratt')return;k.ivag([punkt(w,s+11.5),punkt(w,s+21)])})},
 'vid lavan'(w){const a=w.led.at(66);w.blick({x:a.x,y:w.vag.y,z:a.z},1.7);w.senare(2.3,()=>w.vag.n||w.vag.tips(w.egna[0]))},
 // berget kokar över: kungen skrattar på toppen, lavan stiger mot gläntan, och vännen ropar från paketet. y: så långt under marken stannar lavan
 'lavan stiger'(w,y){const k=w.kung,b=w.bur[0],V=w.vag,topp=()=>{for(let i=0;i<3;i++)w.senare(i*.35,()=>w.bst(BERG.x,BERG.y1+3,BERG.z-BERG.r0+8,44,17,[[3,1.2,.2],[2.6,.5,.05],[1.6,.2,.02]],1.9,0,15))};if(!b||b.dod)return;k.pts=[];k.stanna=false;k.stall(BERG.x,BERG.z-BERG.r0+1);w.visaBubbla(k,['haha'],1.7);LJUD.ljud('utbrott',{g:.9});w.blick({x:k.x,y:k.y,z:k.z,e:21,u:4.4},2.5);topp();w.skaka(.8);sfx.thud(1);w.senare(.3,()=>{V.till(w.led.H(b.x,b.z)-y,b.dod?1:22);LJUD.ljud('lavastig',{g:.8})});
  w.senare(3.1,()=>{if(k.lage=='skratt')k.tillTronen();if(b.dod)return;w.skaka(.5);sfx.thud(.8);say(b.char,'hej');w.visaBubbla(b,[b.char,'paket','utrop'],2.6);w.blick(b,1.6)})},
 'paketet öppet'(w){HANDER.tack(w,0);w.senare(2.6,()=>{w.vag.till(w.vag.bas,5);LJUD.ljud('lavaner',{g:.8})})},
 // han häller i mer gelé uppe i kratern, för att det ska lysa ännu finare. Då kokar det över, och lavan kommer efter
 'kungen häller'(w){const k=w.kung;if(w.jakt.pa||w.jakt.klar)return;k.pts=[];k.stanna=false;k.stall(9,257);k.vq=6;w.visaBubbla(k,['haha'],1.7);LJUD.ljud('utbrott',{g:.9,d:.4});w.blick({x:k.x,y:k.y,z:k.z,e:20,u:3.4},2.2);for(let i=0;i<4;i++)w.senare(.5+i*.35,()=>w.bst(BERG.x+4,BERG.y1+3,BERG.z-10,44,17,[[3,1.2,.2],[2.6,.5,.05],[1.6,.2,.02]],1.9,0,15));w.senare(.4,()=>w.jakt.borja());
  w.senare(3.0,()=>{if(k.lage=='skratt')k.tillTronen();const p=w.egna[0],a=w.led.at(272);if(w.lage=='kor')w.blick({x:55,y:w.vag.y,z:200,kam:[52,w.led.H(a.x,a.z)+9,229]},1.2)});w.senare(5.2,()=>w.lage=='kor'&&w.visaBubbla(w.van[0]||w.egna[0],['utrop','pil','pust'],2))},
 'slut så länge'(w){w.delSlut()},
 // Röda kanjonen. Kungen sitter i sin bil med pokalen, och är säker på att det är den barnen är ute efter
 'efter kungen'(w){w.ui.alla('EFTER KUNGEN!','cup');const b=w.bur[0];if(b)w.senare(3.4,()=>w.visaBubbla(w.sp[0],[b.char,'bur'],3))},
 'kungen kör'(w){w.vag.bil.starta()},
 // han står vid klippans hörn och kastar studsbollar längs kanjonen. När barnen är nära kör han över bron, som rasar
 studsbollarna(w){w.vag.bil.kasta()},
 // Pirat-L är fri. Härifrån ser man långt, och där borta dammar det efter kungens bil. Sedan pekar han ut macken där nere, där de egna bilarna står
 'piraten fri'(w){const ga=()=>w.biljakt.oppna(),f=w.film;/* rakt in i nästa film: ingen ska behöva springa runt och vänta */if(f){const e=f.efter;f.efter=()=>{e&&e();ga()}}else ga()},
 // jakten är slut: kungen sitter yr på sin gelé under stenbågen. Alla kliver ur bilarna, och han dricker upp gelén och hoppar ner på planen
 'vid bågen'(w){w.senare(1.6,()=>{w.rep.borja();w.boss()})},
 'äntligen'(w){const v=w.van.find(q=>q.char===w.bur[1].char);w.senare(.5,()=>v&&w.visaBubbla(v,['hjarta'],1.6));const m=w.murar.find(q=>q.v===1);if(m)w.senare(1.4,()=>w.blick(m,1.5));w.senare(3.6,()=>v&&w.lage=='kor'&&w.visaBubbla(v,['kung','lykta','utrop'],2.8))}};

// ---------- pratbubblor: följer den som pratar (ett ting med x, y, z) ----------
const hojd=o=>o.kung?Math.max(2.2,o.s*2.45):o.smaltbar?3.4:o.bur?4.9:o.T?o.T.s*2+(o.u.hatt||o.u.mossa?1.0:.25)+(o.lage=='sov'?0:.85):o.van?2.5:2.6*(o.big||1);
export function visaBubbla(w,o,l,t=2,h=1.35,liten){if(!liten)tala(o,l);for(const b of w.bubblor)if(!!b.liten===!!liten&&(b.o===o||!liten&&!o.kung&&!b.o.kung/* en pratar i taget, så att bubblorna inte täcker varandra */))b.t=Math.min(b.t,.12);const s=skylt(bubbla(l,w.bild,w.kf),h);s.material.depthTest=!!liten/* det som någon säger får inte döljas av träd och väggar */;if(!liten)s.renderOrder=11;w.root.add(s);const b={o,s,t,t0:t,h,liten,hojd,bilder:l,kf:w.kf};w.bubblor.push(b);if(!liten)hallKvar(w,b)}
export function bubblor(w,dt){w.bubblor=w.bubblor.filter(b=>{if(w.blickar?.kam&&!b.liten){/* medan blicken är på en teckning väntar bubblan */b.s.visible=false;return true}b.t-=dt;if(b.t<=0||b.o.dod&&!b.o.bur&&b.o.T){w.root.remove(b.s);b.s.material.dispose();return false}const a=b.t0-b.t,k=cl(a/.16,0,1)*cl(b.t/.14,0,1),z=k*(1+.18*Math.sin(cl(a/.4,0,1)*Math.PI)),im=b.s.material.map.image;const H=b.h*z;b.s.scale.set(H*im.width/im.height,H,1);b.s.visible=!(b.liten&&w.film);b.s.position.set(b.o.x+(b.liten?.7+a*.25:0),b.o.y+hojd(b.o)+(w.film&&!b.o.kung?.75:0)/* i klippen får den inte täcka ansiktet */+H*.5+(b.liten?a*.5:Math.sin(a*3)*.06),b.o.z);return true})}
