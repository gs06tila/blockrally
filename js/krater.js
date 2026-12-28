// Striden på Vulkanön: kungen leker Hela havet stormar i kratern.
// Musiken spelar och alla springer runt på kratergolvet. När den tystnar stiger lavan, och då gäller det att stå på en sten. Kungen fuskar och tar den största.
// Skjuter man lavan runt honom till sten sitter han fast och blir yr, och då tar varje träff dubbelt. Sedan sjunker lavan, musiken börjar om och det finns färre stenar.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sfx,say} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {R,cl,ang,TAU,tint} from './gele.js';
import {LITEN} from './kung.js';
import {Lyktor as Form} from './vinter.js';
import {BERG,hojd} from './vulkan.js';
const mj=x=>{x=cl(x,0,1);return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k,V=new THREE.Vector3();
const K0={x:0,z:273.5,r:3.3}/* den största stenen */,PLATS=8/* så många stenar sitter han fast mellan */,STENAR=[[-8.6,266,2.3],[8.6,266,2.3],[-3.6,260.6,2.2],[4.4,260.2,2.2],[-12.6,273.5,2.2],[12.6,273.5,2.2],[0,265.2,2.1]];
// dans: musiken spelar, stopp: den tystnar, uppe: lavan står högt, fast: han sitter fast, ner: lavan sjunker
const FAS=['vila','dans','stopp','uppe','fast','ner'],TID={dans:11,stopp:3.6,uppe:15,fast:5.5,ner:1.7};
export class Krater{
 constructor(w){this.w=w;this.fas='vila';this.t=0;this.runda=0;this.F=w.led.H(K0.x,K0.z);this.slots=Array.from({length:PLATS},(_,i)=>{const a=Math.PI+i/PLATS*TAU;return{x:K0.x+Math.sin(a)*(K0.r+1.0),z:K0.z+Math.cos(a)*(K0.r+1.0),r:1.75,s:null}})}
 get upp(){return this.fas=='uppe'||this.fas=='fast'||this.fas=='stopp'&&this.t>2.3}
 // musiken är tyst från att den stannar tills lavan sjunker
 get tyst(){return this.fas=='stopp'||this.fas=='uppe'}
 borja(){const w=this.w,L=w.lava;w.jakt.pa=0;w.jakt.klar=1;w.vag.till(this.F-1.3,2);L.l=[];this.stor=this.ny(K0);this.l=STENAR.map(q=>this.ny({x:q[0],z:q[1],r:q[2]}));this.runda=0;this.byt('dans')}
 ny(q){const s=this.w.lava.sten(q.x,q.z,q.r,true);s.fast=1;s.golv=this.F+.02;return s}
 byt(f,fjarr){const w=this.w,V=w.vag;this.fas=f;this.t=0;if(f=='dans'){this.runda++;const n=Math.max(4,8-this.runda*1-(this.runda>1?1:0)),bort=this.l.splice(Math.max(n,w.sp.length+2));for(const s of bort)s.kvar=0;V.till(this.F-1.3,1)}
  if(f=='stopp'){sfx.beep?.(false);w.ui.alla('UPP PÅ EN STEN!','hit');for(const p of w.egna)w.visaBubbla(p,['pil','sten','utrop'],2.8);w.senare(2.1,()=>this.fas=='stopp'&&V.till(this.F+1.0,1.5));w.skaka(.5);sfx.thud(.8);this.ton=0;LJUD.ljud('tvarstopp',{g:1});w.senare(1.9,()=>this.fas=='stopp'&&LJUD.ljud('lavastig',{g:.9}))}
  if(f=='uppe'){for(const q of this.slots)q.s=null;this.kastT=2.6}
  if(f=='fast'){sfx.bang({g:.5});LJUD.stick('modig');w.skaka(.7);const k=w.kung;w.bst(k.x,k.y+1,k.z,40,9,[[.9,.9,.95],[2.2,1.4,.5]],.4,0,8);w.ui.alla('HAN SITTER FAST!','hit')}
  if(f=='ner'){V.till(this.F-1.3,1.5);for(const s of w.lava.l)if(!s.fast&&!s.vantar)s.kvar=Math.min(s.kvar??9,.6);LJUD.ljud('lavaner',{g:.8});LJUD.stick('taupp')}}
 // ---- varje steg ----
 steg(dt,run){const w=this.w;if(this.fas=='vila'||w.film&&!this.slut)return;this.t+=dt;if(this.slut)return this.efter(dt);
  if(w.lage!='boss')return;
  // stenarna gungar till när det är dags, och en ring visar var de är
  if(this.fas=='stopp'){this.r=(this.r||0)-dt;if(this.r<0){this.r=.45;LJUD.ljud('stenton',{g:.8,r:1+.09*(this.ton=(this.ton||0)+1)});for(const s of this.l)this.puls(s)}}
  if(!w.vard||!run)return;const f=this.fas,k=w.kung,hn=Math.max(...w.sp.map(p=>p.borta?0:p.hn));
  if(f=='dans'&&this.t>TID.dans&&k.lage!='hopp')this.byt('stopp');else if(f=='stopp'&&this.t>TID.stopp+.6*hn)this.byt('uppe');
  else if(f=='uppe'){if(this.slots.every(q=>q.s&&!q.s.vantar))this.fastna();else if(this.t>TID.uppe)this.byt('ner')}else if(f=='fast'&&this.t>TID.fast)this.byt('ner');else if(f=='ner'&&this.t>TID.ner)this.byt('dans')}
 puls(s){const w=this.w,o=new THREE.Mesh(w.vag.ringG,new THREE.MeshBasicMaterial({color:new THREE.Color('#ffe27a').multiplyScalar(1.6),transparent:true,depthWrite:false}));w.root.add(o);const r={o,x:s.x,z:s.z,r:s.r*.6,v:4.5,max:s.r*1.5,y:Math.max(this.F,w.vag.y)+.45};r.y-=.35;w.ringar.push(r)}
 fastna(){this.byt('fast');const k=this.w.kung;k.byt('yr');this.w.senare(.2,()=>k.vq-=3)}
 // ---- kungen. Svarar true när den här filen bestämmer vad han gör ----
 kung(k,dt,p){const w=this.w,f=this.fas;if(f=='dans'||f=='vila'||this.slut)return false;if(k.lage=='dod')return false;
  if(k.lage=='hopp'){if(this.hem&&k.lt/k.tt>=.999)this.hem=0;return false}
  const pa=Math.hypot(k.x-K0.x,k.z-K0.z)<.5;
  if(!pa&&f!='ner'){/* han knuffar sig fram till den största stenen */k.sikta(K0.x,K0.z,1.0);k.tx=K0.x;k.tz=K0.z;k.ty=w.vag.golv(K0.x,K0.z);return true}
  if(pa)k.y=w.vag.golv(K0.x,K0.z);
  if(f=='stopp'){if(k.lage!='arg'&&!this.armar){this.armar=1;k.byt('arg');sfx.mega({r:.6,g:.6})}k.vand(p,dt);if(k.lage=='arg'&&k.lt>1.1)k.byt('skratt');return true}this.armar=0;
  if(f=='uppe'){const n=this.slots.filter(q=>q.s&&!q.s.vantar).length;k.vand(p,dt);if(n>=5){if(k.lage!='radd')k.byt('radd')}else if(k.lage!='skratt')k.byt('skratt');
   if(n<5&&(this.kastT-=dt)<0){this.kastT=2.8+2*(p.hn||0);k.vq=5;w.kasta(k,p)}return true}
  if(f=='fast'){if(k.lage!='yr')k.byt('yr');k.lt=Math.min(k.lt,1.9);return true}
  if(f=='ner'){if(k.lage!='yr'&&k.lage!='vila')k.byt('vila');k.vila=.4;return true}return false}
 // ---- ingen får vara inne i kungen: han knuffar undan alla han kommer nära, och fort när han landar ----
 undan(dt){const w=this.w,k=w.kung;if(this.fas=='vila'||this.slut||w.film||w.lage!='boss'||['dod','borta','tron'].includes(k.lage))return;const hopp=k.lage=='hopp'||k.lage=='vila'&&k.lt<.25;
  const ut=(q,r)=>{const dx=q.x-k.x,dz=q.z-k.z,d=Math.hypot(dx,dz)||.01,m=k.r+r;if(d>=m||q.y>k.y+3.4||k.y>q.y+2.4)return;const e=Math.min(m-d,(hopp?30:11)*dt),a=d<.3?k.h+(q.nr||q.id||0):Math.atan2(dx,dz);q.x+=Math.sin(a)*e;q.z+=Math.cos(a)*e};
  for(const p of w.egna)if(hopp&&!p.brand&&!p.lyft&&!(p.jatte>0)&&!(p.vy<-1&&p.y>k.y+2))ut(p,.42);
  for(const v of w.van)if(!v.skutt&&!v.sprang)ut(v,.6);
  if(w.vard)for(const m of w.mon)if(!m.dod&&!m.bur&&m.lage!='gomd'&&m.lage!='bubbla')ut(m,m.r+.1)}
 // han siktar alltid en bit ifrån den han hoppar mot
 bredvid(o,x,z){const w=this.w;for(const p of [...w.sp,...w.van]){if(p.borta||p.lyft)continue;const dx=o.x-p.x,dz=o.z-p.z,d=Math.hypot(dx,dz),m=w.kung.r+.6;if(d<m){const a=d>.6?Math.atan2(dx,dz):Math.atan2(x-p.x,z-p.z);o.x=p.x+Math.sin(a)*m;o.z=p.z+Math.cos(a)*m}}}
 // ---- den som skjuter mot kungen på hans sten gör lavan bredvid honom till sten ----
 slot(p,b){if(this.fas!='uppe'||b!==this.w.kung)return null;let q=null,d=1e9;for(const s of this.slots)if(!s.s){const e=Math.hypot(s.x-p.x,s.z-p.z);if(e<d){d=e;q=s}}return q}
 reservera(q,s){q.s=s;s.krans=1}
 // en sten som kom från den andra paddan hör också till kransen
 landat(s){if(this.fas!='uppe')return;const q=this.slots.find(q=>!q.s&&Math.hypot(q.x-s.x,q.z-s.z)<.4);if(q)q.s=s;if(s.krans||q){s.krans=1;const n=this.slots.filter(q=>q.s&&!q.s.vantar).length;this.w.kung.vq-=2;sfx.star(Math.min(12,n+3))}}
 // närmaste sten att landa på när hela golvet är lava
 narmast(p,utom){let b=null,d=1e9;for(const s of this.l){const e=Math.hypot(s.x-p.x,s.z-p.z)+(this.w.sp.some(o=>o!==p&&!o.borta&&Math.hypot(o.x-s.x,o.z-s.z)<s.r)?5:0);if(e<d){d=e;b=s}}return b}
 // vännerna ställer sig på var sin sten i god tid
 van(v,dt){const w=this.w;if(this.slut||!['stopp','uppe','fast'].includes(this.fas)){v.sten=null;return false}if(v.skutt)return false;
  if(!v.sten){const L=this.l.filter(s=>!w.van.some(o=>o!==v&&o.sten===s)&&!w.sp.some(p=>!p.borta&&Math.hypot(p.x-s.x,p.z-s.z)<s.r+1)),s=(L.length?L:this.l).slice().sort((a,b)=>Math.hypot(a.x-v.x,a.z-v.z)-Math.hypot(b.x-v.x,b.z-v.z))[0];v.sten=s;const a=Math.atan2(s.x-K0.x,s.z-K0.z),x1=s.x+Math.sin(a)*s.r*.45,z1=s.z+Math.cos(a)*s.r*.45,d=Math.hypot(x1-v.x,z1-v.z);if(d>.6){v.skutt={t:-.28,T:.55+d*.035,x0:v.x,y0:v.y,z0:v.z,x1,z1,/* går vägen över kungen hoppar han högt över honom */h:(q=>{const k=w.kung,t=cl(((k.x-v.x)*(x1-v.x)+(k.z-v.z)*(z1-v.z))/(d*d),0,1);return Math.hypot(v.x+(x1-v.x)*t-k.x,v.z+(z1-v.z)*t-k.z)<k.r+.9?q+4.5:q})(2+d*.16),a:Math.atan2(x1-v.x,z1-v.z)};return false}}
  v.v=0;v.vy=0;v.y=w.vag.golv(v.x,v.z);v.h+=ang(Math.atan2(w.kung.x-v.x,w.kung.z-v.z)-v.h)*Math.min(1,dt*9);v.sikt-=dt;w.ritaVan(v,dt,false,false);return true}
 // ---- slut: lavan sjunker undan, och stenen bär ner honom ----
 vunnen(){this.slut=1;this.fas='ner';this.w.vag.till(this.F-1.3,2.2)}
 efter(dt){const w=this.w,q=w.kung.flyr;if(q&&!w.brevet.pa){const y=w.vag.golv(q.x,q.z);q.y+=(y-q.y)*Math.min(1,dt*12)}else if(w.kung.lage=='dod'){w.kung.y=w.vag.golv(w.kung.x,w.kung.z)}}
 snap(){return[FAS.indexOf(this.fas),this.runda]}
 ta(f,r){const n=FAS[f];if(!n||this.slut||n===this.fas&&r===this.runda||!this.l)return;if(n=='dans')this.runda=r-1;this.byt(n,true)}}

/* Slutet. Festen är slut och han är liten igen. Barnet ger honom hans egen inbjudan: någon kom ju. Han blir glad och bjuder på tårta.
   Då pekar vännen på guldpokalen, och han tror att det bara var den de ville ha. Han kör sin väg i en röd bil, med lyktan där bak och brevet på stolpen */
const LANGT=5.8,NARA=2.75;
export class Brevet{
 constructor(w){this.w=w;this.pa=0}
 // tårtan och lyktan görs medan ön laddar, så att inget hackar till i slutet
 forbered(){if(this.F)return;const w=this.w;
  const L=[],c=(r,h,y,f)=>L.push(tint(new THREE.CylinderGeometry(r,r,h,10,1,false,-.42,.84).translate(0,y,-r*.62),f));c(.62,.16,.12,'#fff1dc');c(.62,.10,.25,'#ff9ac2');c(.62,.16,.38,'#fff1dc');c(.63,.07,.49,'#ff6da0');L.push(tint(new THREE.SphereGeometry(.09,10,8).translate(0,.58,-.05),'#e8102e'),tint(new THREE.CylinderGeometry(.42,.34,.05,20).translate(0,.02,0),'#ffffff'));const t=this.tarta=new THREE.Mesh(mergeGeometries(L.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,side:THREE.DoubleSide}));t.castShadow=true;t.visible=false;t.scale.setScalar(.74);w.root.add(t);
  this.F=new Form(w.root,[{x:0,y:-60,z:0,s:1.15}],'kungslykta');this.F.glo.visible=false}
 samlas(){this.forbered();const w=this.w,q=w.kung.flyr,y=w.krater.F;this.pa=1;this.gang=0;for(const q of w.kl)q.t=0;w.lava.l=[];w.lava.satt(y-7);for(const b of w.paket)if(b.i<0)b.o.visible=false;
  const K=this.K={x:0,y:w.led.H(0,276.6),z:276.6};if(q){q.x=K.x;q.y=K.y;q.z=K.z}w.kung.h=Math.PI;w.kung.u.fig.spela('ledsen',{om:1});
  this.st=(o,x,z,h)=>{o.x=x;o.z=z;o.y=w.led.H(x,z);o.vx=o.vz=o.vy=0;o.v=0;o.luft=false;o.brand=null;o.skutt=null;o.fore=null;o.sten=null;o.sprang=null;o.lurar=null;o.h=h??Math.atan2(K.x-x,K.z-z);o.f.akt=null};
  this.st(w.egna[0],-.35,K.z-LANGT);w.sp.forEach(p=>{if(p!==w.egna[0]&&!p.borta)this.st(p,-2.3,K.z-LANGT-.3)});w.van.forEach((v,i)=>this.st(v,2.5+i*1.7,K.z-3.4-i*.8));
  // brevet, tårtbiten och bilen
  const b0=w.brev[0].o,G=new THREE.PlaneGeometry(1.5,1.03),b=this.brev=new THREE.Mesh(G,b0.material);b.scale.setScalar(.58);b.castShadow=true;w.root.add(b);
  const k=this.bilO=w.M.kart(0,0,true),g=this.bil=k.g;k.drv&&(k.drv.visible=false);g.scale.setScalar(2);w.root.add(g);this.B={x:-11,z:276,y:0,h:0,v:0,vy:0,t:-1};this.B.y=w.led.H(this.B.x,this.B.z);const st=this.stolpe=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,2.3,8),w.guld);st.castShadow=true;w.root.add(st);this.F.glo.visible=true;this.F.satt(0,1,true);this.lage='jag';this.bilSteg(0)}
 // mitt emellan kungens händer, framför magen
 hander(){const w=this.w,k=w.kung,f=k.u.fig;if(!this.pv){this.pv=[new THREE.Object3D(),new THREE.Object3D()];f.fast('hand_V',this.pv[0]);f.fast('hand_H',this.pv[1])}const q=k.flyr||this.K,a=[0,0,0];for(const o of this.pv){o.updateWorldMatrix(true,false);V.setFromMatrixPosition(o.matrixWorld);w.root.worldToLocal(V);a[0]+=V.x/2;a[1]+=V.y/2;a[2]+=V.z/2}const s=Math.sin(k.h),c=Math.cos(k.h);/* aldrig närmare än utanför magen */const fr=Math.max(1.42,(a[0]-q.x)*s+(a[2]-q.z)*c+.10);return[q.x+s*fr,cl(a[1],q.y+.20,q.y+.36),q.z+c*fr]}
 steg(dt){const w=this.w;if(!this.pa)return;const p=w.egna[0],k=w.kung,q=k.flyr,b=this.brev,K=this.K;
  if(this.gang>0&&this.gang<9){this.gang+=dt;const u=cl((this.gang-.2)/2.6,0,1),z=K.z-lp(LANGT,NARA,mj(u)),x=lp(-.35,0,mj(u)),z0=p.z;p.x=x;p.z=z;p.y=w.led.H(x,z);p.h=Math.atan2(K.x-x,K.z-z);p.v=Math.abs(z-z0)/Math.max(dt,.001)}else p.v=0;
  // brevet: framför barnet, i en båge över till kungen, och sedan ligger det på bordet tills han åker
  const s=Math.sin(p.h),c=Math.cos(p.h),jag=[p.x+s*.66,p.y+.86+.02*Math.sin(w.t*3),p.z+c*.66];let m=jag,ry=p.h+Math.PI,rx=-.25;if(this.lage!='jag'){this.bt+=dt;const u=mj(this.bt/.75),h=this.hander();m=[lp(jag[0],h[0],u),lp(jag[1],h[1]+.06,u)+Math.sin(u*Math.PI)*.35,lp(jag[2],h[2],u)];ry=lp(p.h+Math.PI,k.h+Math.PI,u)+(0);rx=lp(-.25,-.75,u)}
  if(this.lage=='bord'){m=[1.5,K.y+1.80,282.75];b.rotation.set(-1.45,Math.PI+.3,0,'YXZ')}else b.rotation.set(rx,ry,.05,'YXZ');if(this.lage!='bil')b.position.set(...m);
  if(this.tarta.visible){const T=this.tarta;if(this.tapp!=null){this.tapp+=dt;const g=this.tp?T.position.y:K.y+.03;this.tv-=(this.tp?0:11)*dt;if(this.tp)this.tv=0;T.position.y=Math.max(g,T.position.y+this.tv*dt);if(!this.tp&&q){/* den glider framåt ur händerna, inte ner genom magen */T.position.x+=(Math.sin(k.h)*.4+Math.cos(k.h)*1.7)*dt;T.position.z+=(Math.cos(k.h)*.4-Math.sin(k.h)*1.7)*dt}if(T.position.y>g){T.rotation.x+=dt*3.0;T.rotation.z+=dt*3.4}else if(!this.tp){/* den landar på sidan och mosas */this.tp=1;T.rotation.set(.12,k.h+Math.PI+.5,1.42,'YXZ');T.scale.set(.52,.80,.95);T.position.y+=.16;w.kladd(T.position.x,T.position.z,.75,'#ffb3d1');LJUD.ljud('tartplask',{g:1.2});w.bst(T.position.x,T.position.y+.1,T.position.z,14,4,[[1,.96,.88],[1,.6,.76]],.24,0,8)}}else{const h=this.hander();T.position.set(h[0],h[1]-.06,h[2]);T.rotation.set(0,k.h+Math.PI,0)}}
  this.bilSteg(dt);if(q&&this.B.t>=0){const B=this.B,S=Math.sin(B.h),C=Math.cos(B.h),L=this.lut||0;q.x=B.x-S*.55;q.z=B.z-C*.55;q.y=B.y+1.22;k.h=B.h}}
 bilSteg(dt){const w=this.w,B=this.B,g=this.bil;if(B.t>=0){B.t+=dt;B.v=Math.min(18,B.v+dt*(B.t<.25?0:15));const vx=B.v*dt;B.x+=Math.sin(B.h)*vx;B.z+=Math.cos(B.h)*vx;/* svänger ut mot kanten */B.h+=(cl(-.32*(B.t-.5),-.30,0)-B.h)*Math.min(1,dt*2);const m=(x,z)=>{const r=Math.hypot(x-BERG.x,z-BERG.z);return Math.max(r<24?w.led.mark(x,z).mark:-99,r>21?hojd(r)-2.2:-99)},y=Math.max(m(B.x,B.z),(m(B.x+Math.sin(B.h)*2.6,B.z+Math.cos(B.h)*2.6)+m(B.x-Math.sin(B.h)*2.2,B.z-Math.cos(B.h)*2.2))/2)+.06;B.vy-=34*dt;B.y+=B.vy*dt;if(B.y<=y){B.vy=Math.max(B.vy*-.25,dt?(y-(B.y0??y))/dt*.9:0);B.vy=cl(B.vy,-14,2.5);B.y=y}B.y0=y;const f=m(B.x+Math.sin(B.h)*2,B.z+Math.cos(B.h)*2),n=Math.atan2(y-f,2);B.nos=(B.nos||0)+((B.y>y+.3?cl(-B.vy*.04,-.3,.5):cl(n,-.5,.6))-(B.nos||0))*Math.min(1,dt*7);
   for(const e of[-1,1])if(R()<.8)w.P.add(w.C.x+B.x-Math.sin(B.h)*2.6+Math.cos(B.h)*e*1.5,w.C.y+B.y+.3,w.C.z+B.z-Math.cos(B.h)*2.6-Math.sin(B.h)*e*1.5,R()-.5,1+R(),-2,.8,.5+R()*.4,.72,.6,.55,.5,0,-.5)}
  g.position.set(B.x,B.y,B.z);g.rotation.set(B.nos||0,B.h,0,'YXZ');for(const h of this.bilO.wheels||[])h.rotation.x+=B.v*dt/.8;
  // stolpen med lyktan sitter där bak på höger sida, och brevet under den
  const n=B.nos||0,P=(r,u,b)=>{const y=u*Math.cos(n)-b*Math.sin(n)*-1*-1,z=b*Math.cos(n)+u*Math.sin(n);V.set(r,y,z).applyAxisAngle(new THREE.Vector3(0,1,0),B.h);return[B.x+V.x,B.y+V.y,B.z+V.z]},a=P(1.25,1.95,-2.75),l=P(1.25,3.05,-2.62);this.stolpe.position.set(...a);this.stolpe.rotation.set(n,B.h,0,'YXZ');this.F.flytta(0,l[0],l[1],l[2],B.h);this.F.steg(dt);if(this.lage=='bil'){const q=P(1.25,1.95,-2.84);this.brev.position.set(...q);this.brev.rotation.set(.1,B.h+Math.PI+.10*Math.sin(w.t*15),.05*Math.sin(w.t*19),'YXZ')}}
 figur(p,dt){if(!this.pa)return false;const w=this.w;if(p.vy||p.y>w.led.H(p.x,p.z)+.01){p.vy-=w.G*dt;p.y+=p.vy*dt;const g=w.led.H(p.x,p.z);if(p.y<=g){p.y=g;p.vy=0}}p.luft=p.y>w.led.H(p.x,p.z)+.05;if(p.van)w.ritaVan(p,dt,false,p.luft);else w.ritaSp(p,dt,false);p.f.gun.visible=false;return true}
 slut(){const w=this.w,k=w.kung;if(!this.pa)return;this.pa=0;w.root.remove(this.brev,this.tarta,this.bil,this.stolpe);this.F.slapp();this.F=null;k.flyr=null;k.o.visible=false;k.x=0;k.z=278;k.y=this.K.y;w.segern()}
 slapp(){this.F?.slapp();this.F=null}}
export const BREVVERB={
 stallfest(f){f.w.brevet.samlas()},
 gar(f){f.w.brevet.gang=.001;LJUD.stick('modig')},
 // händerna är framme innan brevet kommer
 racker(f){f.w.kung.u.fig.spela('laser',{om:1,mjuk:.35})},
 ge(f){const T=f.w.brevet;T.gang=9;T.lage='kung';T.bt=0;sfx.flip()},
 tarta(f){const T=f.w.brevet;T.lage='bord';T.tarta.visible=true;f.w.kung.u.fig.spela('bjuder',{om:1,mjuk:.2});sfx.pop()},
 ser(f){const v=f.roll('van');if(v&&v.van){v.h=Math.atan2(f.roller.pokal.x-v.x,f.roller.pokal.z-v.z);v.vy=6;v.y+=.02}},
 hoppa3(f){const v=f.roll('van');if(v&&v.van){v.vy=5.5;v.y+=.02}},
 // hans blick går från pokalen till dem, och tårtbiten glider ur händerna
 besviken(f){f.w.kung.u.fig.spela('besviken',{om:1,mjuk:.15})},
 tappa(f){const T=f.w.brevet;T.tapp=0;T.tv=1.0},
 // lavan ligger långt där nere när han kör utför berget
 dystra(f){const T=f.w.brevet;f.w.sp.forEach(p=>{if(p!==f.w.egna[0]&&!p.borta)T.st(p,-1.45,T.K.z-NARA-.35)});for(const q of[...f.w.sp,...f.w.van])if(q.f){q.f.akt='ledsen';q.re='ledsen'}},
 sjunker(f){f.w.lava.satt(f.w.led.d.lava);const T=f.w.brevet,B=T.B;while(Math.hypot(B.x-BERG.x,B.z-BERG.z)<37.5){B.x+=Math.sin(B.h)*.5;B.z+=Math.cos(B.h)*.5}/* klippet hoppar över kraterkanten */B.y=-99;B.y0=null;B.vy=0;T.steg(0);f.w.kung.efter(0)},
 blirarg(f){const k=f.w.kung;k.u.fig.spela('arg',{om:1});k.u.m.userData.elak.value=1},
 ibilen(f){const T=f.w.brevet,k=f.w.kung;k.ivagMed();k.u.fig.spela('korbil',{om:1,mjuk:.01});k.u.m.userData.elak.value=1;T.lage='bil';T.B.t=0;/* kungen sitter i bilen redan i klippets första bildruta */T.steg(0);k.efter(0);LJUD.ljud('bilstart',{g:.9})}};
