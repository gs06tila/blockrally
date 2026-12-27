// Spelar äventyrets musik. Noterna i noter.js spelas av instrumenten i band.mp3 medan spelet pågår, så att musiken kan följa
// det som händer: byta låt på nästa takt, lägga till faran direkt och låta varje vän ha sitt eget instrument.
import {LATAR,STICK,STAMMOR,TRUMMOR} from './noter.js';
const FRAM=.42;/* så långt i förväg läggs tonerna ut. Då hörs det inte om en bild tar lång tid */
export class Band{
 // C: ljudmotorn, ut: dit musiken går, bank: band.mp3 uppackad, I: band.json
 constructor(C,ut,bank,I){this.C=C;this.ut=ut;this.b=bank;this.I=I;this.lage={van:[]};this.nu=null;this.nasta=null;this.fram=0;this.antal=0;this.tyst=0;
  // filen börjar med ett knäpp, för olika spelare lägger till olika mycket tystnad först i en mp3
  const d=bank.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.35)i++;this.o=i<d.length*.02?i/bank.sampleRate:.06}
 // gör något vid en tid i ljudets klocka, som står still när spelet är pausat
 sen(t,f){setTimeout(()=>this.C.currentTime<t-.05?this.sen(t,f):f(),Math.max(250,(t-this.C.currentTime)*1000))}
 // ---- en ton ----
 kalla(o,len,t,ut,g,r=1){const C=this.C,s=C.createBufferSource(),a=C.createGain();s.buffer=this.b;s.playbackRate.value=r;s.connect(a);a.connect(ut);a.gain.value=g;this.antal++;s.onended=()=>{this.antal--;a.disconnect()};return[s,a]}
 ton(i,m,t,l,g,ut){const S=this.I.i[i];if(!S||g<.01||this.antal>110)return;let q=S[0];for(const s of S)if(Math.abs(s[0]-m)<Math.abs(q[0]-m))q=s;const r=2**((m-q[0])/12),o=this.o+q[1];if(q[3]!=null){const[s,a]=this.kalla(o,0,t,ut,g,r),slut=t+Math.max(.06,l);s.loop=true;s.loopStart=o+q[3];s.loopEnd=o+q[4];a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g,t+.012);a.gain.setValueAtTime(g,slut);a.gain.setTargetAtTime(0,slut,.055);s.start(t,o);s.stop(slut+.4)}
  else{const[s,a]=this.kalla(o,0,t,ut,g,r),d=q[2]/r,e=Math.min(d,l+.35);if(e<d){a.gain.setValueAtTime(g,t+e-.12);a.gain.linearRampToValueAtTime(0,t+e)}s.start(t,o,q[2]);s.stop(t+e+.01)}}
 trum(n,t,g,ut){const q=this.I.t[n];if(!q||g<.01)return;const[s]=this.kalla(0,0,t,ut,g,1+(Math.random()-.5)*.03);s.start(t,this.o+q[0],q[1])}
 // ---- ett spår: en låt eller ett stick, med en egen ratt för varje lager ----
 spar(L,namn){const C=this.C,g=C.createGain(),S={g,L,namn,n:0,t:0,bpm:110,ton:0,ko:[],lag:{},ut:{},v:{...L.lager}};g.connect(this.ut);return S}
 lager(S,l){if(S.lag[l])return S.lag[l];const g=this.C.createGain();g.gain.value=S.v[l]??1;g.connect(S.g);return S.lag[l]=g}
 ratt(S,k,g,p,l){if(S.ut[k])return S.ut[k];const C=this.C,a=C.createGain();a.gain.value=g*(S.L.styrka||1);let u=a;if(p&&C.createStereoPanner){u=C.createStereoPanner();u.pan.value=p;a.connect(u)}u.connect(this.lager(S,l));return S.ut[k]=a}
 skriv(S,ny){const T={lage:this.lage,bpm:S.bpm,ton:0,n:(k,s,m,l,v=1,i)=>{const q=STAMMOR[k];S.ko.push([s,k,m,l,v,i||q[0],q[3]])},t:(d,s,v=1,l='trum')=>S.ko.push([s,d,null,0,v,null,l])};ny(T);S.bpm=T.bpm;if(T.ton)for(const q of S.ko)if(q[2]!=null)q[2]+=T.ton;S.ko.sort((a,b)=>a[0]-b[0])}
 ut_(S,q,t){const[,k,m,l,v,i,la]=q;if((S.v[la]??1)<.02)return;const s=60/S.bpm,h=(Math.random()-.5)*.010,g=v*(.94+Math.random()*.12);t=Math.max(this.C.currentTime+.003,t+h);if(m==null)this.trum(k,t,g,this.ratt(S,'t'+k+la,TRUMMOR[k][0],TRUMMOR[k][1],la));else this.ton(i,m,t,l*s,g,this.ratt(S,k,STAMMOR[k][1],STAMMOR[k][2],la))}
 // ---- styrningen ----
 // byter låt på nästa takt, eller nästa slag (vid:'slag'), eller genast (vid:'nu')
 spela(namn,{vid='takt',lage,ton=.25}={}){if(lage)Object.assign(this.lage,lage);const N=this.C.currentTime;if((this.nasta?this.nasta.namn:this.nu?.namn)===namn)return;if(namn&&!LATAR[namn])return;
  const c=this.nu;let t=N+.04;if(c&&vid!='nu'){const b=60/c.bpm;if(vid=='slag'){t=c.t;while(t<N+.05)t+=b}else t=c.t+4*b;while(t<N+.05)t+=4*b}
  if(!namn){this.nasta=null;if(c)this.tona(c,vid=='nu'?N:t,ton);this.nu=null;return}
  this.nasta={namn,t,ton}}
 tona(S,t,l){S.slut=t;S.g.gain.cancelScheduledValues(t);S.g.gain.setTargetAtTime(0,Math.max(t,this.C.currentTime),l/3);this.sen(t+l*3+1,()=>S.g.disconnect())}
 // hur högt ett lager hörs: 0 till 1. Slår igenom direkt
 satt(l,v,tid=.35){const S=this.nu;if(!S||!(l in S.v)||Math.abs(S.v[l]-v)<.01)return;S.v[l]=v;const g=this.lager(S,l).gain;g.cancelScheduledValues(this.C.currentTime);g.setTargetAtTime(v,this.C.currentTime,tid)}
 stick(namn,o={}){const Q=STICK[namn];if(!Q)return 0;const C=this.C,N=C.currentTime,c=this.nu,S=this.spar({},namn);let t=N+.02;S.bpm=Q.bpm||c?.bpm||112;if(!Q.nu&&!o.nu&&c){const b=60/c.bpm;t=c.t;while(t<N+.04)t+=b}let l=0;this.skriv(S,T=>{T.bpm=S.bpm;l=Q.s(T,o)});const b=60/S.bpm;for(const q of S.ko)this.ut_(S,q,t+q[0]*b);const d=l*b;this.tyst=t+d*.85;
  // musiken går undan och kommer mjukt tillbaka
  if(c&&!c.slut){const g=c.g.gain;g.cancelScheduledValues(N);g.setTargetAtTime(o.under??Q.under??.28,Math.max(N,t-.03),.05);g.setTargetAtTime(1,t+d*.85,.35)}
  this.sen(t+d+4,()=>S.g.disconnect());return t-N+d}
 // lägger ut mer i förväg, inför något som kommer att ta tid, till exempel när en ö byggs
 forut(s){this.fram=s;this.tick()}
 tick(){const N=this.C.currentTime,h=N+Math.max(FRAM,this.fram);this.fram=0;
  for(let v=0;v<400;v++){const S=this.nu,X=this.nasta;
   if(X&&(!S||X.t<=N+FRAM)){if(S)this.tona(S,X.t,X.ton);const L=LATAR[X.namn];this.nu=this.spar(L,X.namn);this.nu.t=Math.max(X.t,N+.03);if(this.tyst>this.nu.t){const g=this.nu.g.gain;g.value=.28;g.setTargetAtTime(1,this.tyst,.35)}this.nasta=null;this.skriv(this.nu,T=>L.takt(0,T));continue}
   if(!S)return;const b=60/S.bpm;
   // efter ett långt uppehåll: börja om härifrån i stället för att spela ikapp
   if(S.t+4*b<N){S.t=N+.05;S.ko=S.ko.length?[]:S.ko}
   const q=S.ko[0];if(q&&q[0]<4){const t=S.t+q[0]*b;if(t>h||X&&t>=X.t-.01)return;S.ko.shift();if(t>N-.06)this.ut_(S,q,t);continue}
   if(S.t+4*b>h)return;S.t+=4*b;S.n++;S.ko=[];this.skriv(S,T=>S.L.takt(S.n,T))}}
}
