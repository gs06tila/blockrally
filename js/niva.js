// Vilken grafiknivå orkar skärmen? 0 är finast. Nivån sänks direkt om det går trögt, men höjs bara mellan loppen, ett steg i taget.
// Klarar den inte ett högre steg dröjer det längre innan steget provas igen, så att den varken fastnar eller vippar fram och tillbaka.
// Höj KOST när spelet har blivit tydligt lättare eller tyngre att rita: då glöms det gamla och nivån hittas på nytt.
const KOST=2,VIKT=[1,.97,.92,.84,.75,.70,.65,.62];
// Ingen egen spärr på 30 bilder i sekunden: en mobil som får vila mellan bilderna sänker sin egen kraft efter en halv minut, och då blir allt långsammare (mätt på iPhone 15 Pro, 28 dec).
// Öarna sänker mildare än rallyt: bara skärpan (se setQ), ett steg i taget, först när det har gått trögt i ungefär fem sekunder, och aldrig under golvet.
// En mobil som har fått vila så här länge är sval igen och börjar om på nivån den hade innan den blev varm
const TROGT=3,VILA=18e4;
// Nivå 3 och finare har ljussken och tyngre bild. En bana eller ö som inte klarade det börjar på 4 nästa gång, även om en lättare plats klarade 3. Annars laggar början varje gång, tills nivån har hunnit sänkas (s.ort)
const GRUND=4;
// Nödutgång för en äldre padda: går det under 30 bilder i sekunden så här länge på golvet får den sänka vidare ändå. Suddigare text är bättre än lagg. Det minns den till nästa ö (s.nod)
const NOD=15e3,NODMS=33.5;
const TOM={w:0,sum:0,k:0,jamna:0,kort:0};
export class Niva{
 constructor(las,spara,forsta,max=7,nu=()=>Date.now()){const s=las();Object.assign(this,{spara,max,nu,tak:16.7,jamn:false,lopp:null,golv:max});
  this.s=s&&s.k===KOST?s:{k:KOST,q:forsta,basta:null,miss:{},vanta:{},hist:[],sen:0};this.q=this.s.q;
  // sänkt av de äldre reglerna, som inte mindes varifrån
  if(this.s.fran===undefined)this.s.fran=this.q>4?Math.min(this.s.basta??4,4):null;
  // sänkningar som hände innan platserna mindes sina nivåer står i raderna
  if(!this.s.ort){this.s.ort={};for(const h of this.s.hist){const x=/ (\d)→(\d) (Startön|Ö \d+|Bana \d+) \d+ ms/.exec(h);if(x&&+x[1]<GRUND&&+x[2]>=GRUND)this.s.ort[x[3]]=[GRUND,3,3]}}
  // efter en paus är mobilen sval igen: börja på den bästa nivå som har hållit, även om den sänktes sist
  if(this.s.basta!=null&&this.s.basta<this.q&&nu()-this.s.sen>12e5)this.till(this.s.basta,'utvilad');else this.logg('start '+this.q)}
 logg(t){const h=this.s.hist;h.push(new Date(this.nu()).toTimeString().slice(0,5)+' '+t);while(h.length>14)h.shift();this.spara(this.s)}
 till(q,varfor){const f=this.q;this.q=q=Math.max(0,Math.min(this.max,q));if(this.s.fran!=null&&q<=this.s.fran)this.s.fran=null;if(q!==f)this.logg(`${f}→${q} ${varfor}`);return q}
 // lågeffektläget ger 30 bilder i sekunden. Det som händer då säger inget om vad mobilen orkar annars
 get sparlage(){return this.tak>25}
 // så långt ner får en ö gå
 get botten(){return Math.min(this.max,Math.max(this.golv,this.s.nod||0))}
 miss(q){if(this.sparlage)return;const s=this.s;s.miss[q]=(s.miss[q]||0)+1;s.vanta[q]=Math.min(12,2**s.miss[q])}
 // före ett lopp. tak: tiden mellan bilderna när inget ritas. ms: tiden att rita en bild på nuvarande nivå. forsok: 0 första gången
 fore(tak,ms,forsok,o,ort){const max=o?this.botten:this.max;if(!forsok){this.tak=tak;/* en ny ö börjar där de andra öarna har hamnat, inte på den finaste nivån: annars blir mobilen varm av just den ön tills nivån har hunnit sänkas */if(o&&/^Ö [4-9]/.test(ort||'')&&this.s.ort&&!this.s.ort[ort]&&!(this.s.sedd||(this.s.sedd={}))[ort]){this.s.sedd[ort]=1;if(Object.entries(this.s.ort).some(([k,t])=>k.startsWith('Ö ')&&t[1]>0))this.s.ort[ort]=[GRUND,3,3]}if(o){const f=this.s.fran;if(f!=null&&this.nu()-(this.s.slut||0)>VILA){if(f<this.q){this.s.vanta={};const t=this.s.ort?.[ort];return this.till(t&&t[1]>0?Math.min(this.q,Math.max(f,t[0])):f,'har vilat')}}if(this.q>max)return this.till(max,'ö')}
   const t=this.s.ort?.[ort];if(t&&t[1]>0&&this.q<t[0]){this.jamn=false;return this.till(t[0],`${ort} är tyngre`)}}const B=this.tak>25?42:26,u=this.q-1;
  if(ms>B){if(forsok&&ms>this.fm*.96){this.lopp=null;return this.till(this.fq,'enklare hjälpte inte')}if(forsok>1||this.q>=max)return this.q;if(!forsok)this.fq=this.q;this.fm=ms;this.jamn=false;this.miss(this.q);if(o)this.minns();return this.till(this.q+(ms>B*2&&!o?2:1),`före start ${ms|0} ms`)}
  if(!forsok&&this.jamn&&u>=0&&!(this.s.ort?.[ort]?.[1]>0&&u<this.s.ort[ort][0])&&!(this.s.vanta[u]>0)&&ms*VIKT[u]/VIKT[this.q]<B*.9){this.jamn=false;return this.till(u,'gick jämnt')}return this.q}
 // under loppet, varje bild. Svarar med ny nivå, -1 för ingen ändring eller -2 för att hoppa över att rita just nu
 bild(ms,namn,o){const max=o?this.botten:this.max;if(ms>400)return-1;const L=this.lopp||(this.lopp={t:0,sen:0,n:0,ner:0,q0:this.q,prov:0,p:[],nasta:0,spar:[],namn,o,last:this.s.las?.[1]>0&&!!this.s.las[2]===!!o/* det som hände på en ö säger inget om rallyt, och tvärtom */&&this.q<=this.s.las[0]+1&&this.q>=this.s.las[0]/* finare än så är inte provat, och då får den sänka därifrån */,...TOM});L.t+=ms;
  // skärmen provas i fem bilder utan att något ritas: är det ändå 30 är det lågeffektläge eller värme, och då hjälper det inte att rita enklare
  if(L.prov>0){L.p.push(ms);if(--L.prov)return-2;const m=Math.min(...L.p.slice(2));if(m>25){this.tak=33.3;this.logg('skärmen ger bara 30')}Object.assign(L,TOM);return-1}
  L.n++;if(ms>Math.max(25,this.tak*1.45))L.sen++;
  // en och en halv sekund i taget. Det första efter ett byte räknas inte
  if((L.w+=ms)<350)return-1;L.sum+=ms;L.k++;if(ms>30&&ms<37)L.jamna++;if(ms<22)L.kort=(L.kort||0)+1;if(L.sum<1500)return-1;
  /* kommer många bilder tätare än 30 i sekunden finns inget tak */if(this.tak>25&&L.kort>L.k*.2){this.tak=16.7;this.logg('inget tak')}let m=L.sum/L.k;const tid=L.sum,j30=L.jamna>L.k*.9;Object.assign(L,TOM,{w:350});
  if(o&&!L.last&&this.q>=max&&this.q<this.max){L.nod=m>(this.sparlage?38:NODMS)?(L.nod||0)+tid:0;if(L.nod<NOD)return-1;/* hjälper det inte går den tillbaka, se nedan */L.nod=0;L.trogt=[];L.spar.push([this.q,m]);const s=this.s;s.nod=this.q+1;s.fran=Math.max(s.fran??0,this.golv);s.slut=this.nu();return this.byt(L,this.q+1,`${namn} ${m|0} ms, nödutgång`)}
  if(L.last)return-1;
  if(j30&&!this.sparlage&&L.t>L.nasta){L.nasta=L.t+6e4;L.prov=5;L.p=[];return-2}
  const trog=this.sparlage?m>38:m>23&&!(j30&&this.q>=5&&!L.spar.length);
  if(o){const T=L.trogt||(L.trogt=[]);if(!trog)T.length=0;else{if(T.push(m)<(this.q<GRUND?2:TROGT))return-1;m=T.reduce((a,b)=>a+b)/T.length;T.length=0}}
  if(!trog){if(L.spar.length&&L.ner)L.spar=[];return-1}
  // blev det bättre av de förra stegen? Annars är det något annat än grafiken som tar tid, och då ska den inte offras
  const S=L.spar,hjalpte=!S.length||m<S[0][1]*.92;S.push([this.q,m]);
  if(!hjalpte&&S.length>2){if(this.q<this.max&&!o)return this.byt(L,this.max,`${namn} ${m|0} ms, provar enklast`);/* den finaste av de nivåer som gick ungefär lika bra som den bästa */const b=Math.min(...S.map(x=>x[1])),q=S.find(x=>x[1]<=b*1.08)[0];for(const[k]of S){delete this.s.vanta[k];this.s.miss[k]=Math.max(0,(this.s.miss[k]||1)-1)}L.last=true;L.ner=0;if(q<GRUND&&this.s.ort)delete this.s.ort[namn];this.s.las=[q,6,o?1:0];if(o&&q<this.s.nod)this.s.nod=0;return q===this.q?-1:this.byt(L,q,'enklare hjälpte inte',1)}
  if(this.q>=max)return-1;this.tung(namn);if(o)this.minns();return this.byt(L,this.q+(m>60&&!o?2:1),`${namn} ${m|0} ms`)}
 // nivån att gå tillbaka till efter vila
 // platsen klarar inte finare än så här just nu
 tung(ort){const s=this.s;if(this.sparlage||!ort||this.q>=GRUND)return;const o=s.ort||(s.ort={});o[ort]=[GRUND,o[ort]?Math.min(12,o[ort][2]*2):3,o[ort]?Math.min(12,o[ort][2]*2):3]}
 minns(){const s=this.s;s.slut=this.nu();if(s.fran==null||this.q<s.fran)s.fran=this.q}
 byt(L,q,t,upp){if(!upp){this.miss(this.q);L.ner++}Object.assign(L,TOM);return this.till(q,t)}
 efter(){const L=this.lopp,s=this.s;this.lopp=null;if(L){s.slut=this.nu();this.spara(s)}if(!L||L.t<2e4&&!L.ner)return;const jamn=this.jamn=!L.ner&&L.sen/L.n<.05;s.sen=this.nu();if(s.las?.[1]>0&&!!s.las[2]===!!L.o)s.las[1]--;{const t=s.ort?.[L.namn];if(t&&jamn){if(this.q<t[0])delete s.ort[L.namn];else if(t[1]>0)t[1]--}}if(this.sparlage){this.spara(s);return}
  if(jamn){for(const k in s.vanta)if(s.vanta[k]>0)s.vanta[k]--;if(s.basta==null||this.q<=s.basta){s.basta=this.q;s.fel=0}}
  // den bästa nivån gäller tills den har misslyckats två lopp i rad
  else if(L.ner&&s.basta!=null&&L.q0<=s.basta&&(s.fel=(s.fel||0)+1)>1){s.basta=this.q;s.fel=0}
  s.q=this.q;this.spara(s)}
 text(){return`Nivå ${this.q} av 0 till ${this.max}, 0 är finast. ${this.s.hist.slice(-8).join(', ')}`}}
