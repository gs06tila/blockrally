// Datorns förare i rallyt: hur bra de är, vilket spår de väljer, när de driftar och när de använder sina prylar.
// Nivån (g.lvl) rör sig sakta under loppet efter hur det går för den bästa spelaren, och sparas till nästa lopp (learn i main.js)
import * as T from './track.js';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),R=Math.random;
// lägsta, första och högsta nivån. Lätt går långt ner, så att den minsta hänger med
export const SPANN={latt:[.72,.92,1.3],svar:[.78,.93,1.2]};
export const okNiva=(v,latt)=>{const[a,b,c]=SPANN[latt?'latt':'svar'];return v>=a&&v<=c?v:b};
// 0 = snäll, 1 = så vass som datorn blir
export const vass=g=>g.easy?cl((g.lvl-.94)/.2,0,1):cl(.55+(g.lvl-.93)/.3,.2,1);
// förarnas inbördes ordning är densamma genom hela cupen, så att man får en rival
const FART=[1.005,.985,.968,.95];
export function rang(g){let n=0;for(const k of g.karts)if(k.ai){k.rang=n%4;n++}}
export const fart=(g,k)=>g.easy?k.skill:FART[k.rang??1];
// gummibandet: gap är hur många meter roboten ligger före den bästa spelaren
export const band=(g,gap)=>g.easy?(gap>60?.80:gap>22?.92:gap<-70?1.12:gap<-25?1.05:1):gap>140?.84:gap>60?.91:gap>25?.965:gap<-90?1.07:gap<-30?1.03:1;
// nivån under loppet. Den bästa roboten ska ligga strax bakom på Lätt, närmare ju bättre man kör, och jämsides på Svår
export function nivaSteg(g,dt){if(g.state!='race'||g.raceT<6)return;let h=-1e9,b=-1e9;for(const k of g.karts){if(k.ai)b=Math.max(b,k.prog);else if(k.done)return;else h=Math.max(h,k.prog)}if(h<-1e8||b<-1e8)return;
 const[a,,c]=SPANN[g.easy?'latt':'svar'],mal=g.easy?38-34*cl((g.lvl-.92)/.25,0,1):0,fel=(h-b)*T.DS-mal;
 // uppåt går det lugnt, neråt dubbelt så fort
 g.lvl=cl(g.lvl+cl(fel/70,-1,1)*(fel>0?.0036:.0044)*dt,a,c)}
// kurvan mellan a och b meter fram. Plus är höger
const kurva=(i,a,b)=>{let s=0,n=0;for(let q=a;q<b;q+=3){s+=T.CV[T.wrap(i+q)];n++}return s/n};
const kvar=(i,d)=>{let q=3;while(q<90&&T.CV[T.wrap(i+q)]*d>.007)q+=3;return q};
// spår: innerkurva, fartpilar och paket. Kallas när föraren väljer om
export function spar(g,k){const w=vass(g);if(w<=0||R()>w)return false;let mal=null;const eg=(k.i%4-1.5)*.7;
 for(const s of T.PADS){const d=T.wrap(s-k.idx);if(d>8&&d<55){mal=(s%2?2.6:-2.6)+eg*.5;break}}
 if(mal==null&&!k.item)for(const s of T.ROWS){const d=T.wrap(s-k.idx);if(d>6&&d<48){mal=-4.8+3.2*cl(Math.round((k.lat+4.8)/3.2)+(k.i%2),0,3);break}}
 if(mal==null){const c=kurva(k.idx,6,40);if(Math.abs(c)<.008)return false;mal=Math.sign(c)*Math.min(3.4,Math.abs(c)*170)+eg}
 k.lane=cl(mal,-4.6,4.6);k.laneT=.5+R()*.5;return true}
// drift på Svår: samma knappar och samma boost som för en människa. Ger spaken, -1 till 1, och sätter k.in.h
export function drifta(g,k,dt){k.in.h=0;if(g.easy||k.spin>0||k.flat>0||k.fly>0||k.bub>0){k.dp=null;return 0}const w=vass(g);let p=k.dp;
 if(!p){if(k.air||k.v<17||k.rec>0||(k.dpT=(k.dpT||0)-dt)>0)return 0;const c=kurva(k.idx,5,20);if(Math.abs(c)<.014)return 0;const d=Math.sign(c),l=kvar(k.idx,d);if(l<20)return 0;
  // de sämre förarna missar en del kurvor och nöjer sig oftare med blå eller orange boost
  const skicklig=w-.13*(k.rang||0);if(R()>.45+.6*skicklig){k.dpT=2.2;return 0}p=k.dp={d,t:0,max:R()<skicklig-.25?3:R()<.45+skicklig*.4?2:1}}
 p.t+=dt;const slut=kvar(k.idx,p.d)<9||k.lat*-p.d>6.3||k.dl>=p.max&&kvar(k.idx,p.d)<30||p.t>.9&&!k.drift;
 if(slut){k.dp=null;k.dpT=.5;return 0}k.in.h=1;if(!k.drift)return p.d;return p.d*cl((2.6-k.lat*p.d)*.4,-.9,.9)}
// ---------- prylar ----------
// en spelare som nyss blivit träffad lämnas i fred en stund, så att det aldrig regnar prylar över samma bil
const VILA=6,ifred=(g,o)=>!o.ai&&g.time-(o.traff??-99)<VILA;
// undefined = vänta, annars 0 framåt och 1 bakåt
export function pryl(g,k,dt){const w=vass(g);k.pt=(k.pt||0)+dt;if(k.pt<1.1-.5*w)return;let fram=null,bak=null,df=95,db=40,nara=false;
 for(const o of g.karts){if(o===k||o.done)continue;const d=(o.prog-k.prog)*T.DS;if(d>0&&d<df){df=d;fram=o}if(d<=0&&-d<db){db=-d;bak=o}if(Math.hypot(o.x-k.x,o.z-k.z)<14&&!ifred(g,o))nara=true}
 const F=fram&&!ifred(g,fram),B=bak&&!ifred(g,bak),rak=Math.abs(kurva(k.idx,4,36))<.011,lange=k.pt>11;let r;
 switch(k.item){
  case'snowball':case'pie':case'fireworks':if(F&&df<65)r=0;else if(B&&db<28&&!fram)r=1;break;
  case'bubbles':case'tornado':if(F&&df<45)r=0;else if(B&&db<20&&!fram)r=1;break;
  case'jelly':case'chicken':if(B&&db<24&&db>4)r=0;break;
  case'shield':if(g.shots.some(s=>s.tg===k.i&&Math.hypot(s.x-k.x,s.z-k.z)<30)||bak&&bak.item&&db<22||k.pt>6)r=0;break;
  case'rocket':if(rak&&!k.drift&&k.boost<=0)r=0;break;
  case'horn':if(nara)r=0;break;
  case'giant':if(fram&&df<30||k.pt>5)r=0;break;
  default:if(k.pt>1.5)r=0}
 // hellre fel än aldrig, men inte på någon som just fått en
 if(r===undefined&&lange&&!(fram&&ifred(g,fram))){r=0}if(r!==undefined)k.pt=0;return r}
