// Vilken grafiknivå orkar skärmen? 0 är finast. Nivån sänks direkt om det går trögt, men höjs bara mellan loppen, ett steg i taget.
// Klarar den inte ett högre steg dröjer det längre innan steget provas igen, så att den varken fastnar eller vippar fram och tillbaka.
// Höj KOST när spelet har blivit tydligt lättare eller tyngre att rita: då glöms det gamla och nivån hittas på nytt.
const KOST=2,VIKT=[1,.97,.92,.84,.75,.70,.65,.62];
const LUGN=13.5;/* ms: ritas en stillbild långsammare än så räcker marginalen inte till 60 */
const TOM={w:0,sum:0,k:0,jamna:0,kort:0};
export class Niva{
 constructor(las,spara,forsta,max=7,nu=()=>Date.now()){const s=las();Object.assign(this,{spara,max,nu,tak:16.7,las:false,jamn:false,lopp:null});
  this.s=s&&s.k===KOST?s:{k:KOST,q:forsta,basta:null,miss:{},vanta:{},hist:[],sen:0};this.q=this.s.q;
  // efter en paus är mobilen sval igen: börja på den bästa nivå som har hållit, även om den sänktes sist
  if(this.s.basta!=null&&this.s.basta<this.q&&nu()-this.s.sen>12e5)this.till(this.s.basta,'utvilad');else this.logg('start '+this.q)}
 logg(t){const h=this.s.hist;h.push(new Date(this.nu()).toTimeString().slice(0,5)+' '+t);while(h.length>14)h.shift();this.spara(this.s)}
 till(q,varfor){const f=this.q;this.q=q=Math.max(0,Math.min(this.max,q));if(q!==f)this.logg(`${f}→${q} ${varfor}`);return q}
 // lågeffektläget ger 30 bilder i sekunden. Det som händer då säger inget om vad mobilen orkar annars
 get sparlage(){return this.tak>25||this.las}
 miss(q){if(this.sparlage)return;const s=this.s;s.miss[q]=(s.miss[q]||0)+1;s.vanta[q]=Math.min(12,2**s.miss[q])}
 // före ett lopp. tak: tiden mellan bilderna när inget ritas. ms: tiden att rita en bild på nuvarande nivå. forsok: 0 första gången
 // lugn: får gå i jämna 30 bilder i sekunden. Det är lugnare för ögat än en bild som hoppar mellan 60 och 30, och mobilen blir inte varm. En sval mobil som orkar får 60 igen i nästa omgång
 fore(tak,ms,forsok,lugn){if(!forsok){this.tak=tak;this.las=false}const B=this.tak>25?42:26,u=this.q-1;if(lugn&&ms>LUGN&&!this.las){this.las=true;this.logg(`jämna 30, ${ms|0} ms`)}
  if(ms>B){if(forsok&&ms>this.fm*.96){this.lopp=null;return this.till(this.fq,'enklare hjälpte inte')}if(forsok>1||this.q>=this.max)return this.q;if(!forsok)this.fq=this.q;this.fm=ms;this.jamn=false;this.miss(this.q);return this.till(this.q+(ms>B*2?2:1),`före start ${ms|0} ms`)}
  if(!forsok&&this.jamn&&!this.las&&u>=0&&!(this.s.vanta[u]>0)&&ms*VIKT[u]/VIKT[this.q]<B*.9){this.jamn=false;return this.till(u,'gick jämnt')}return this.q}
 // under loppet, varje bild. Svarar med ny nivå, -1 för ingen ändring eller -2 för att hoppa över att rita just nu
 bild(ms,namn,lugn){if(ms>400)return-1;const L=this.lopp||(this.lopp={t:0,sen:0,n:0,ner:0,q0:this.q,prov:0,p:[],nasta:0,spar:[],last:this.s.las?.[1]>0&&this.q<=this.s.las[0]+1,...TOM});L.t+=ms;
  // skärmen provas i fem bilder utan att något ritas: är det ändå 30 är det lågeffektläge eller värme, och då hjälper det inte att rita enklare
  if(L.prov>0){L.p.push(ms);if(--L.prov)return-2;const m=Math.min(...L.p.slice(2));if(m>25){this.tak=33.3;this.logg('skärmen ger bara 30')}Object.assign(L,TOM);return-1}
  L.n++;if(ms>Math.max(25,this.tak*1.45))L.sen++;
  // en och en halv sekund i taget. Det första efter ett byte räknas inte
  if((L.w+=ms)<350)return-1;L.sum+=ms;L.k++;if(ms>30&&ms<37)L.jamna++;if(ms<22)L.kort=(L.kort||0)+1;if(L.sum<1500)return-1;
  /* två stunder i rad som inte håller 60: först jämna 30, och bara om inte det räcker enklare bild */if(lugn&&!this.sparlage){L.hopp=L.sum/L.k>20?(L.hopp||0)+1:0;if(L.hopp>1){this.las=true;this.logg(`jämna 30, ${namn} ${L.sum/L.k|0} ms`);L.hopp=0;L.spar=[];Object.assign(L,TOM);return-1}if(L.hopp){Object.assign(L,TOM,{w:350});return-1}}
  /* kommer många bilder tätare än 30 i sekunden finns inget tak */if(this.tak>25&&L.kort>L.k*.2){this.tak=16.7;this.logg('inget tak')}const m=L.sum/L.k,j30=L.jamna>L.k*.9;Object.assign(L,TOM,{w:350});if(L.last)return-1;
  if(j30&&!this.sparlage&&L.t>L.nasta){L.nasta=L.t+6e4;L.prov=5;L.p=[];return-2}
  const trog=this.sparlage?m>38:m>23&&!(j30&&this.q>=5&&!L.spar.length);
  if(!trog){if(L.spar.length&&L.ner)L.spar=[];return-1}
  // blev det bättre av de förra stegen? Annars är det något annat än grafiken som tar tid, och då ska den inte offras
  const S=L.spar,hjalpte=!S.length||m<S[0][1]*.92;S.push([this.q,m]);
  if(!hjalpte&&S.length>2){if(this.q<this.max)return this.byt(L,this.max,`${namn} ${m|0} ms, provar enklast`);/* den finaste av de nivåer som gick ungefär lika bra som den bästa */const b=Math.min(...S.map(x=>x[1])),q=S.find(x=>x[1]<=b*1.08)[0];for(const[k]of S){delete this.s.vanta[k];this.s.miss[k]=Math.max(0,(this.s.miss[k]||1)-1)}L.last=true;L.ner=0;this.s.las=[q,6];return q===this.q?-1:this.byt(L,q,'enklare hjälpte inte',1)}
  if(this.q>=this.max)return-1;return this.byt(L,this.q+(m>60?2:1),`${namn} ${m|0} ms`)}
 byt(L,q,t,upp){if(!upp){this.miss(this.q);L.ner++}Object.assign(L,TOM);return this.till(q,t)}
 efter(){const L=this.lopp,s=this.s;this.lopp=null;if(!L||L.t<2e4&&!L.ner)return;const jamn=this.jamn=!L.ner&&L.sen/L.n<.05;s.sen=this.nu();if(s.las?.[1]>0)s.las[1]--;if(this.sparlage){this.spara(s);return}
  if(jamn){for(const k in s.vanta)if(s.vanta[k]>0)s.vanta[k]--;if(s.basta==null||this.q<=s.basta){s.basta=this.q;s.fel=0}}
  // den bästa nivån gäller tills den har misslyckats två lopp i rad
  else if(L.ner&&s.basta!=null&&L.q0<=s.basta&&(s.fel=(s.fel||0)+1)>1){s.basta=this.q;s.fel=0}
  s.q=this.q;this.spara(s)}
 text(){return`Nivå ${this.q} av 0 till ${this.max}, 0 är finast. ${this.s.hist.slice(-8).join(', ')}`}}
