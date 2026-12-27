// Berättelsen medan man spelar. Varje ö har en lista, RESA.hander, med när något händer och vad.
// Allt berättas med figurerna, ljud och bilder i pratbubblor, så att den som inte kan läsa förstår.
import {sfx,say} from './audio.js';
import {bubbla,skylt} from './resa.js';
import {cl} from './gele.js';
// när: borjan, s15 (någon har kommit 15 meter), dog0 (monster 0 är borta), bur1 (bur 1 är öppnad), klot (nära klotbacken), slott (inne på gården)
export function dags(w,n){if(n=='borjan')return true;const s=Math.max(...w.sp.filter(p=>!p.borta).map(p=>p.s||0)),k=+n.replace(/\D/g,'');if(n=='klot')return s>w.led.d.klot[0]-6;if(n=='slott')return s>w.led.gardS+9;if(n[0]=='s')return s>k;if(n.startsWith('dog'))return w.doda.has(k+1);if(n.startsWith('bur'))return !!w.bur[k]?.dod;return false}
const punkt=(w,s)=>{const p=w.led.at(s);return[p.x,p.z]};
export const HANDER={
 valkommen(w){w.ui.alla('RÄDDA VÄNNERNA!','cup');const b=w.bur[0];if(b)w.visaBubbla(w.sp[0],[b.char,'bur'],3)},
 // kungen står längre fram på stigen med pokalen, skrattar, blir förvånad och hoppar iväg
 'kungen flyr'(w,s){const k=w.kung;k.stall(...punkt(w,s));w.visaBubbla(k,['haha'],1.3);sfx.mega({r:.7,g:.5});w.senare(1.7,()=>{if(w.lage!='kor'||k.lage!='skratt')return;w.visaBubbla(k,['utrop'],.8);k.ivag([punkt(w,s+9),punkt(w,s+17)])})},
 ropet(w){const b=w.bur[0];if(!b||b.dod)return;w.senare(.7,()=>{if(b.dod)return;say(b.char,'hej');w.visaBubbla(b,[b.char,'bur','utrop'],3.4);w.blick(b,1.7)})},
 tack(w,i){const b=w.bur[i],v=()=>w.van.find(q=>q.char===b.char);w.senare(.5,()=>v()&&w.visaBubbla(v(),['hjarta'],1.8));const m=w.murar.find(q=>q.v===i);if(m)w.senare(1.5,()=>w.blick(m,1.5));w.senare(4,()=>v()&&w.visaBubbla(v(),i==w.bur.length-1?['pokal','utrop']:[w.bur[i+1].char,'bur'],2.6))},
 proppen(w){const m=w.mon.find(q=>q.T.propp);if(m)w.visaBubbla(m,['haha'],2)},
 'fri bro'(w){sfx.win();const v=w.van[0];if(v)w.visaBubbla(v,['stjarna'],1.6)},
 // kungen står överst i backen och rullar klot tills man är uppe
 kloten(w){const k=w.kung;k.stall(...punkt(w,w.led.d.klot[1]));w.visaBubbla(k,['haha'],1.5);sfx.mega({r:.7,g:.5});w.klotT=.9;w.klotar=true},
 'kungen kommer'(w){w.boss()}};

// ---------- pratbubblor: följer den som pratar (ett ting med x, y, z) ----------
const hojd=o=>o.kung?5.4:o.bur?4.9:o.T?o.T.s*2+(o.u.hatt||o.u.mossa?1.0:.25)+(o.lage=='sov'?0:.85):o.van?2.5:2.6*(o.big||1);
export function visaBubbla(w,o,l,t=2,h=1.35,liten){for(const b of w.bubblor)if(b.o===o&&!!b.liten===!!liten)b.t=Math.min(b.t,.12);const s=skylt(bubbla(l,w.bild),h);w.root.add(s);w.bubblor.push({o,s,t,t0:t,h,liten})}
export function bubblor(w,dt){w.bubblor=w.bubblor.filter(b=>{b.t-=dt;if(b.t<=0||b.o.dod&&!b.o.bur&&b.o.T){w.root.remove(b.s);b.s.material.dispose();return false}const a=b.t0-b.t,k=cl(a/.16,0,1)*cl(b.t/.14,0,1),z=k*(1+.18*Math.sin(cl(a/.4,0,1)*Math.PI)),im=b.s.material.map.image;const H=b.h*z;b.s.scale.set(H*im.width/im.height,H,1);b.s.position.set(b.o.x+(b.liten?.7+a*.25:0),b.o.y+hojd(b.o)+H*.5+(b.liten?a*.5:Math.sin(a*3)*.06),b.o.z);return true})}
