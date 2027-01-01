// De gömda guldkronorna. Varje ö har fem, och de är gömda på olika sätt: något man skjuter sönder, en krona som springer sin väg, en skata som har stulit den.
// En är lätt, tre är kluriga och den sista är riktigt svår. De är bara på den egna skärmen, så på två paddor letar var och en efter sina.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {crown,tint,blob,R,cl,ang,TAU,rgb} from './gele.js';
import {kanjonForm,musMat} from './kanjonform.js';
import {sfx,say} from './audio.js';
/* Platserna: [x, z, höjd över marken, hur den är gömd]. Utan det fjärde hänger den där fritt.
   gom    ligger i något: buske, sno, is (bara en glödande snöboll tinar den), kokos eller kruka
   spring kronan har ben, och hoppar vidare mellan platserna när man kommer nära
   glid   kronan glider undan på isen
   skata  en skata har den på huvudet och flyger mellan stubbarna. Tre träffar
   gunga  hänger i ballonger som seglar fram och tillbaka mellan två punkter
   mus    en mus har den på huvudet och tittar upp ur hålen
   backe  mitt i luften över slädbacken: [hur långt in, åt sidan] */
const NYA={
 skog:{guld:[[5.5,34,.5,{gom:'buske'}],[-22.2,69.5,7.7],[-10,70,.5,{spring:[[-4,82],[-13,90],[-20,75],[-9,77]]}],[41.8,160.5,.5],[-9,221,.5,{skata:[[-9,221],[-27,226],[-9,241],[-26.5,244]]}]]},
 vinter:{guld:[[-8,19,.5,{gom:'sno'}],[-9,121.5,.5,{gom:'is'}],[22.2,198.6,7.7],[-14,300,.5,{glid:13}],[0,0,5,{backe:[54,1.4]}]]},
 vulkan:{guld:[[-4.5,25,.5,{gom:'kokos'}],[-1,81,5.1,{gunga:[8,82.5]}],[51.4,203.6,7.3]/* mitt i flykten över den andra strömmen */,[-33.9,243.7,.5],[20.3,139.2,5]/* över strömmen där stenarna sjunker */]},
 oken:{guld:[[6,34,.5,{gom:'kruka'}],[20.5,113,7.2],[109.5,146,9.6],[28,161,.5,{mus:[[20,163.5],[21,156.5],[28.5,164],[34.5,157.5]]}],[-1,255.45,7.3]/* ute över gelén, mellan pelarna */],ballong:[[-1.88,252.2,7.2]]}};
export const medNya=(id,D)=>{const n=NYA[id];return n?{...D,guld:n.guld,ballong:D.ballong&&[...D.ballong,...(n.ballong||[])]}:D};
const mj=x=>{x=cl(x,0,1);return x*x*(3-2*x)},S=(r,sx,sy,sz,x,y,z,c,n=14)=>tint(new THREE.SphereGeometry(r,n,Math.max(6,n-4)).scale(sx,sy,sz).translate(x,y,z),c),ihop=L=>mergeGeometries(L.map(g=>g.index?g.toNonIndexed():g)),KR=.85/* kronans vanliga storlek */;
// ögon och fötter på en krona som lever
const ogon=()=>{const L=[];for(const e of[-1,1])L.push(S(.20,1,1.15,.6,e*.24,.02,.60,'#ffffff'),S(.10,1,1.2,.6,e*.22,.0,.72,'#14202a'),S(.035,1,1,1,e*.22+.04,.06,.78,'#ffffff',8));return ihop(L)};
const fot=()=>ihop([S(.15,1,.62,1.5,0,0,.07,'#ff3f6e'),tint(new THREE.CylinderGeometry(.045,.045,.28,8).translate(0,.16,0),'#ffb21e')]);
// skatan: svart och vit med blågrön stjärt. Den tittar åt +z
const fagel=()=>ihop([S(.42,.86,.88,1.25,0,.62,0,'#1b2230',18),S(.34,.9,.9,1.05,0,.50,.10,'#ffffff',16),S(.27,1,1,1,0,1.06,.34,'#1b2230',16),tint(new THREE.ConeGeometry(.085,.34,10).rotateX(Math.PI/2).translate(0,1.03,.72),'#3a3f4a'),...[-1,1].flatMap(e=>[S(.072,.7,1,1,e*.17,1.12,.50,'#ffffff',10),S(.04,.7,1,1,e*.20,1.12,.545,'#10131c',8),S(.16,.5,.7,1.2,e*.33,.78,.12,'#ffffff',10),tint(new THREE.CylinderGeometry(.028,.028,.34,6).translate(e*.14,.15,.02),'#565b66'),S(.075,1,.4,1.7,e*.14,.02,.08,'#565b66',8)])]);
const stjart=()=>ihop([tint(new THREE.BoxGeometry(.24,.05,1.0).translate(0,0,-.5),'#12657a'),tint(new THREE.BoxGeometry(.14,.06,1.25).translate(0,.02,-.62),'#1d3a8a')]);
const vinge=e=>ihop([S(.36,1.25,.13,.72,e*.42,0,-.02,'#1b2230',12),S(.24,1.3,.12,.62,e*.80,0,-.10,'#ffffff',12),S(.16,1.5,.14,.9,e*1.02,0,-.20,'#12657a',10)]);
// kokosnöten, i två halvor, och krukan
const kokos=e=>{const L=[tint(new THREE.SphereGeometry(.95,26,12,0,TAU,0,Math.PI/2),'#7a4a26'),tint(new THREE.CircleGeometry(.92,26).rotateX(Math.PI/2),'#fff8ec'),tint(new THREE.SphereGeometry(.68,20,10,0,TAU,0,Math.PI/2).scale(1,.9,1).translate(0,-.012,0),'#f4ead8')];/* fibrerna ligger längs skalet */for(let i=0;i<70;i++){const a=i*2.4,u=.12+.86*Math.sqrt((i+.5)/70);L.push(tint(new THREE.SphereGeometry(.1,5,4).scale(.16,.16,1.5+(i%3)*.5).translate(0,.945,0).rotateX(u*1.5).rotateY(a),['#9a6536','#5e371b','#85542c'][i%3]))}if(e>0)for(const[a,b]of[[.35,.22],[-.35,.22],[0,-.32]])L.push(S(.12,1,.5,1,a*.75,.93,b*.75,'#2e1a0c',10));const g=ihop(L);return e>0?g:g.rotateX(Math.PI)};
const kruka=()=>{const P=[[.0,0],[.42,0],[.52,.10],[.78,.48],[.785,.49],[.825,.60],[.83,.61],[.89,.86],[.892,.87],[.90,1.02],[.90,1.03],[.78,1.32],[.50,1.55],[.46,1.68],[.60,1.82],[.56,1.88],[.44,1.80],[.40,1.60]].map(q=>new THREE.Vector2(...q)),g=new THREE.LatheGeometry(P,30),c=tint(g,'#c8623a').attributes.color,p=g.attributes.position,a=rgb('#fff1dc'),b=rgb('#2f8fa8');for(let i=0;i<p.count;i++){const y=p.getY(i),v=Math.atan2(p.getX(i),p.getZ(i));if(y>.865&&y<1.025)c.setXYZ(i,...a);else if(y>.485&&y<.605)c.setXYZ(i,...b)}
 const L=[g];for(let i=0;i<9;i++){const v=i/9*TAU;L.push(S(.085,1,1.1,.5,Math.sin(v)*.86,.735,Math.cos(v)*.86,i%2?'#ffc21a':'#fff1dc',8))}return ihop(L)};
const snohog=()=>{const L=[S(1,1.25,.72,1.15,0,.12,0,'#f4f8ff',22)];for(const[x,y,z,r]of[[.75,.1,.5,.55],[-.8,.08,.35,.5],[.2,.05,-.9,.55],[-.45,.1,-.65,.5],[.1,.12,.95,.42]])L.push(S(r,1,.8,1,x,y,z,'#e9f1ff',14));return ihop(L)};
const hal=()=>ihop([tint(new THREE.CircleGeometry(.72,26).rotateX(-Math.PI/2).translate(0,.06,0),'#2a1408'),...Array.from({length:13},(_,i)=>{const a=i/13*TAU;return S(.24+.05*Math.sin(i*2.3),1,.62,1,Math.sin(a)*.86,.04,Math.cos(a)*.86,i%2?'#d99a5c':'#c98648',9)})]);

export class Kronor{
 constructor(w){this.w=w;this.G=[];this.Mt=[];this.M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7});this.Mb=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.25,clearcoat:.6});this.Mt.push(this.M,this.Mb);this.l=[];
  w.led.d.guld.forEach((d,i)=>{const s=d[3],q=w.guldet[i];if(!s)return;const k={q,s,t:R()*3,x0:q.x,z0:q.z};for(const n of['gom','spring','glid','skata','gunga','mus','backe'])if(s[n]!=null){k.n=n;this['ny_'+n](k,q,s[n]);this.l.push(k)}})}
 mesh(g,m=this.M,far=this.w.root){const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;far.add(o);return o}
 glitter(x,y,z,r=1){const w=this.w;w.P.add(w.C.x+x+(R()*2-1)*r,w.C.y+y+R()*r,w.C.z+z+(R()*2-1)*r,0,.7,0,.8,.24,2.6,1.9,.5,1,2,0)}
 nara(x,z){return this.w.narmast({x,z},this.w.egna)}
 // de egna spelarnas skott som är vid en punkt. Skottet tar slut där
 traff(x,y,z,r,h=1.6){for(const s of this.w.skott)if(s.l>0&&s.p.egen&&!s.p.van&&(s.x-x)**2+(s.z-z)**2<r*r&&Math.abs(s.y-y)<h){s.l=-1;return s}return null}
 // det som är lätt att träffa: bara gömmorna, och bara när man är nära. Skatan och musen får man sikta på själv
 sikte(p){const w=this.w;return this.l.filter(k=>k.n=='gom'&&!k.oppen&&k.mal&&Math.hypot(k.x0-p.x,k.z0-p.z)<12).map(k=>k.mal)}
 // kronan far upp i en båge och landar där man kan ta den
 ut(q,x,y,z,x1,z1,h=2.6,T=.8){q.dold=false;q.skygg=true;q.kast={t:0,T,x,y,z,x1,z1,y1:this.mark(x1,z1)+.5,h}}
 mark(x,z){const w=this.w;return w.vag?Math.max(w.vag.golv(x,z),w.led.H(x,z)-1):w.led.H(x,z)}
 kast(q,dt){const b=q.kast;if(!b)return false;b.t+=dt;const k=Math.min(1,b.t/b.T);q.x=b.x+(b.x1-b.x)*k;q.z=b.z+(b.z1-b.z)*k;q.y=b.y+(b.y1-b.y)*k+Math.sin(k*Math.PI)*b.h;if(k>.55)q.skygg=false;if(k>=1){q.y=b.y1;if(!b.st){/* studsar en gång till */b.st=1;b.t=0;b.T=.42;b.h=.9;b.x=q.x;b.z=q.z;b.y=q.y;sfx.land({g:.35,r:1.5});return true}q.kast=null}return true}
 // en krona med ögon och ben
 levande(k,ben){const o=k.q.o;k.og=this.mesh(ogon(),this.Mb,o);k.og.castShadow=false;if(ben)k.fot=[-1,1].map(e=>{const f=this.mesh(k.fg||(k.fg=fot()),this.Mb,o);f.position.set(e*.27,-.55,.05);return f})}
 // ställer kronan: y är marken, h vart den tittar, u ihoptryckt
 stall(k,y,h,u=0,rx=0,rz=0){const q=k.q,o=q.o;o.position.set(q.x,y,q.z);o.rotation.set(rx,h,rz,'YXZ');o.scale.set(KR*(1-u*.5),KR*(1+u),KR*(1-u*.5))}
 // ---------- gömmor ----------
 ny_gom(k,q,sort){const w=this.w,y=w.led.H(q.x,q.z);k.sort=sort;q.dold=sort!='sno'&&sort!='is';q.skygg=true;const g=k.o=new THREE.Group();g.position.set(q.x,y,q.z);w.root.add(g);k.y=y;k.sk=0;k.fas=1+R()*2;
  if(sort=='buske'){/* samma buske som monstren gömmer sig i */const o=w.M.make('bush1');o.scale.set(1.3,1.0,1.3);o.position.y=-.1;g.add(o)}
  else if(sort=='sno'){this.mesh(snohog(),this.M,g);q.y=y+1.05}
  else if(sort=='is'){const m=new THREE.MeshPhysicalMaterial({color:0xbfe6ff,roughness:.08,clearcoat:1,transparent:true,opacity:.2,depthWrite:false,emissive:0x5fb4ff,emissiveIntensity:.18});this.Mt.push(m);const o=new THREE.Mesh(blob(12),m);o.scale.set(1.05,1.0,1.05);o.position.y=-.03;o.renderOrder=3;g.add(o);q.y=y+.95;k.is=o}
  else if(sort=='kokos'){k.halv=[1,-1].map(e=>{const o=this.mesh(kokos(e),this.M,g);o.position.y=.8;return o});g.rotation.set(.35,.6,.25)}
  else this.mesh(kruka(),this.M,g);
  if(sort!='buske'&&sort!='sno'){k.hin={x:q.x,z:q.z,y,r:sort=='is'?1.15:.95,h:1.75};w.hinder.push(k.hin)}
  k.mal={x:q.x,y:y-.1,z:q.z,s:1,r:1.1,kl:1}}
 gom(k,dt,run){const w=this.w,q=k.q;if(k.oppen){if(k.halv&&k.ot<4){k.ot+=dt;const u=mj(k.ot/.5);k.halv.forEach((o,i)=>{const e=i?-1:1;o.position.set(e*1.15*u,.8-.05*u+Math.sin(u*Math.PI)*(i?.2:1.1),0);o.rotation.z=u*(i?.3:-2.75)})}return}
  const x=k.x0,z=k.z0,[p,d]=this.nara(x,z),t=w.t;k.fas-=dt;if(k.fas<0){k.fas=2+R()*1.6;if(d<26&&run){k.sk=1;if(d<14&&k.sort=='buske')sfx.toss({g:.12,r:.7})}}k.sk*=1-Math.min(1,dt*2.6);const s=k.sk*.11;if(k.sort!='is'&&k.sort!='kokos')k.o.rotation.set(Math.cos(t*29)*s*.7,0,Math.sin(t*34)*s);else if(k.sort=='kokos')k.o.rotation.set(.35+Math.cos(t*21)*s,.6,.25+Math.sin(t*25)*s*1.4);
  if(d<32&&R()<dt*(d<14?9:5))this.glitter(x,k.y+.9,z,1.1);
  if(k.sort=='sno')this.stall(k,k.y+.98+.03*Math.sin(t*3),.5,0,.3,.28+s),q.o.visible=!w.film;else if(k.sort=='is'){this.stall(k,k.y+.95,t*.5);q.o.visible=!w.film}
  if(!run)return;const skott=this.traff(x,k.y+1,z,1.45,1.7);
  if(k.sort=='is'&&skott&&!skott.glod){k.sk=1;sfx.wood({g:.4,r:2.1});w.bst(skott.x,skott.y,skott.z,10,6,[[.8,.95,1.25],[1,1,1]],.22,0,7);if(!(k.tips>t)){k.tips=t+5;w.visaBubbla(p,['lykta','pil','snoboll'],3)}return}
  const hopp=d<1.5&&p.y>k.y+1.5&&!p.luft,gar=(k.sort=='buske'||k.sort=='sno')&&d<1.55&&p.y<k.y+1.2;if(skott||gar||hopp&&k.sort!='is')this.oppna(k,p)}
 oppna(k,p){const w=this.w,q=k.q,x=k.x0,z=k.z0,y=k.y;k.oppen=1;k.ot=0;q.skygg=true;if(k.hin)w.hinder=w.hinder.filter(h=>h!==k.hin);const n=w.led.near(x,z),a=Math.atan2(n.px-x,n.pz-z)||0,D=2.6;
  const F={buske:['#3f9a34','#6cc24a'],sno:['#ffffff','#dfeaff'],is:['#bfe6ff','#ffffff'],kokos:['#7a4a26','#fff8ec'],kruka:['#c8623a','#fff1dc']}[k.sort].map(c=>rgb(c,1.2));
  w.bst(x,y+.9,z,46,8,F,.34,0,11);w.bst(x,y+1,z,16,6,[[2.6,1.8,.4]],.3,1,4);if(k.sort=='is')sfx.pop();else if(k.sort=='kruka'||k.sort=='kokos'){sfx.wood({g:.9,r:k.sort=='kruka'?1.5:.8});sfx.pop({g:.5})}else sfx.splat({g:.5});
  if(k.sort=='kruka'){const g=this.skarv||(this.skarv=tint(new THREE.SphereGeometry(.9,5,3,0,.75,1.1,.7).translate(-.3,0,-.75),'#c8623a'));this.skM||(this.skM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8,side:THREE.DoubleSide}),this.Mt.push(this.skM));for(let i=0;i<9;i++){const o=this.mesh(g,this.skM),v=i/9*TAU;o.rotation.set(R()*6,R()*6,0);w.skrap.push({o,x:x+Math.sin(v)*.6,y:y+.4+R(),z:z+Math.cos(v)*.6,vx:Math.sin(v)*(2+R()*3),vz:Math.cos(v)*(2+R()*3),vy:4+R()*4,t:1.8+R()})}}
  if(!k.halv)w.root.remove(k.o);else{k.o.rotation.set(0,a,0);w.senare(4,()=>w.root.remove(k.o))}
  this.ut(q,x,k.sort=='sno'||k.sort=='is'?q.y:y+.8,z,x+Math.sin(a)*D,z+Math.cos(a)*D,3)}
 // ---------- kronan som springer ----------
 ny_spring(k,q,L){this.levande(k,true);k.pl=[[q.x,q.z],...L];k.i=0;k.h=0;q.skygg=true;k.trott=0;k.pa=this.mark(q.x,q.z)}
 spring(k,dt,run){const q=k.q,w=this.w,t=w.t;k.t+=dt;let y=this.mark(q.x,q.z),u=0,rx=0;const[p,d]=this.nara(q.x,q.z),mot=Math.atan2(p.x-q.x,p.z-q.z);
  if(k.sp){const b=k.sp;b.t+=dt;const T=.72,n=2;/* två skutt mellan platserna */if(b.t<.22){u=-.34*Math.sin(b.t/.22*Math.PI/2);k.h+=ang(b.a-k.h)*Math.min(1,dt*20)}else{const v=Math.min(1,(b.t-.22)/(T*n)),m=(v*n)%1;q.x=b.x+(b.x1-b.x)*v;q.z=b.z+(b.z1-b.z)*v;y=this.mark(q.x,q.z)+(v<1?Math.sin(m*Math.PI)*2.5:0);u=v<1?.22*Math.cos(m*TAU)*.8:0;rx=(.5-m)*-.5;k.h+=ang(b.a-k.h)*Math.min(1,dt*20);if(Math.floor(v*n)!=b.m){b.m=Math.floor(v*n);if(v<1){sfx.hop({g:.5,r:1.5+.15*k.i});w.bst(q.x,y+.1,q.z,7,3,[[.95,.95,.9]],.26,0,0)}}if(v>=1){k.sp=null;k.land=0;sfx.land({g:.35,r:1.5});if(k.i==k.pl.length-1){k.trott=1;q.skygg=false}}}}
  else{k.land=(k.land??1)+dt;u=-.3*Math.exp(-k.land*8)*Math.cos(k.land*22);if(k.trott){/* helt slut: flämtar och vinglar */u+=.09*Math.sin(t*9);rx=.12}else{u+=.05*Math.sin(t*5);if(d<14&&Math.sin(t*3.1)>.6)y+=Math.abs(Math.sin(t*10))*.22;/* retas */}k.h+=ang((d<16?mot:t*.6)-k.h)*Math.min(1,dt*7);
   if(run&&!k.trott&&d<4.6&&k.land>.35){const[x1,z1]=k.pl[++k.i];k.sp={t:0,m:-1,x:q.x,z:q.z,x1,z1,a:Math.atan2(x1-q.x,z1-q.z)};sfx.boing({g:.5,r:1.7})}}
  q.y=y+.55;this.stall(k,y+.54*(1+u),k.h,u,rx,k.trott?.12*Math.sin(t*4):0);const ga=k.sp&&k.sp.t>.22;k.fot.forEach((f,i)=>{const e=i?1:-1;f.rotation.x=ga?Math.sin(t*26+(i?Math.PI:0))*.9:0;f.position.y=-.55+(ga?0:Math.max(0,Math.sin(t*5+(i?Math.PI:0)))*.03)});if(R()<dt*3&&d<40)this.glitter(q.x,y+.8,q.z,.8)}
 // ---------- kronan som glider på isen ----------
 ny_glid(k,q,r){this.levande(k,false);k.vx=k.vz=0;k.h=0;k.ork=1;k.r=r;k.sn=0}
 glid(k,dt,run){const q=k.q,w=this.w,t=w.t,y=w.led.H(q.x,q.z),[p,d]=this.nara(q.x,q.z);q.skygg=false;
  if(run){const s=this.traff(q.x,y+.7,q.z,1.1,1.5);if(s){const l=Math.hypot(s.vx,s.vz)||1;k.vx+=s.vx/l*7;k.vz+=s.vz/l*7;k.sn=1;k.ork=Math.max(0,k.ork-.12);sfx.boing({g:.5,r:1.6});w.bst(s.x,s.y,s.z,10,5,[[.95,.98,1.1]],.26,0,6)}
   if(d<8.5&&p.y<y+2){/* glider undan, men orkar mindre och mindre */const a=(p.v>1?64:26)*(.12+.88*k.ork)*(1-d/8.5)+2*k.ork;k.vx+=(q.x-p.x)/(d||1)*a*dt;k.vz+=(q.z-p.z)/(d||1)*a*dt;if(!k.radd&&k.ork>.3){k.radd=1;sfx.hop({g:.4,r:1.8})}k.ork=Math.max(0,k.ork-dt*.075)}else if(d>10){k.radd=0;k.ork=Math.min(1,k.ork+dt*.02)}}
  const f=Math.exp(-dt*.9),v0=Math.hypot(k.vx,k.vz),mx=6+3.2*k.ork;k.vx*=f;k.vz*=f;if(v0>mx){k.vx*=mx/v0;k.vz*=mx/v0}q.x+=k.vx*dt;q.z+=k.vz*dt;const x=q.x,z=q.z,e=Math.hypot(q.x-k.x0,q.z-k.z0);if(e>k.r){q.x=k.x0+(q.x-k.x0)/e*k.r;q.z=k.z0+(q.z-k.z0)/e*k.r}w.knuff({get x(){return q.x},set x(v){q.x=v},get z(){return q.z},set z(v){q.z=v},y},.8);
  {/* studsar mot kanten */const nx=q.x-x,nz=q.z-z,l=Math.hypot(nx,nz);if(l>.005){const ux=nx/l,uz=nz/l,a=k.vx*ux+k.vz*uz;if(a<0){k.vx-=1.7*a*ux;k.vz-=1.7*a*uz;if(a<-2)sfx.wood({g:.3,r:2}),k.sn=.6}}}
  const v=Math.hypot(k.vx,k.vz);k.h+=ang((v>1.5?Math.atan2(k.vx,k.vz):Math.atan2(p.x-q.x,p.z-q.z))-k.h)*Math.min(1,dt*6);k.sn*=Math.exp(-dt*3);q.y=y+.5;this.stall(k,y+.22+.02*Math.sin(t*4),k.h,-.05*Math.min(1,v/5)+.05*Math.sin(t*6)*(1-k.ork),-.16*Math.min(1,v/6),k.sn*.35*Math.sin(t*22));
  if(v>2&&R()<dt*30)w.P.add(w.C.x+q.x,w.C.y+y+.1,w.C.z+q.z,R()*2-1,1.2,R()*2-1,.4,.22,.9,.97,1.15,.5,0,5);if(R()<dt*3&&d<40)this.glitter(q.x,y+.7,q.z,.8)}
 // ---------- skatan ----------
 ny_skata(k,q,L){const w=this.w;q.dold=true;k.pl=L.map(([x,z])=>{const y=w.led.H(x,z),o=w.M.make('stump');const B=new THREE.Box3().setFromObject(o),h=B.max.y-B.min.y;o.scale.multiplyScalar(1.0/h);o.position.set(x,y-.12,z);w.root.add(o);w.hinder.push({x,z,y,r:.7,h:1});return{x,z,y:y+.86}});k.i=0;k.hp=3;const g=k.o=new THREE.Group();w.root.add(g);g.scale.setScalar(1.25);k.kr=new THREE.Group();g.add(k.kr);this.mesh(fagel(),this.Mb,g);k.st=this.mesh(stjart(),this.Mb,g);k.st.position.set(0,.66,-.42);k.vi=[-1,1].map(e=>{const o=this.mesh(vinge(e),this.Mb,g);o.position.set(e*.24,.80,.04);return o});
  k.mk=crown(w.M);k.mk.scale.setScalar(.42);k.kr.add(k.mk);k.mk.position.y=.10;k.kr.position.set(0,1.24,.30);k.x=k.pl[0].x;k.z=k.pl[0].z;k.y=k.pl[0].y;k.h=Math.PI;k.lut=0;k.vid=0}
 skata(k,dt,run){if(k.borta)return;const w=this.w,t=w.t,q=k.q,g=k.o;g.visible=!w.film;k.fl=Math.max(0,(k.fl||0)-dt);let vin=0,rx=0,y=k.y,st=-.12+.1*Math.max(0,Math.sin(t*2.7))**6*4;const[p,d]=this.nara(k.x,k.z);
  if(k.bort){/* utan krona: bort över träden */k.bort+=dt;k.x+=Math.sin(k.h)*dt*9;k.z+=Math.cos(k.h)*dt*9;k.y+=dt*5.5;y=k.y;vin=1;rx=-.35;if(k.bort>4){k.borta=1;w.root.remove(g);return}}
  else if(k.re){const b=k.re;b.t+=dt;const u=cl(b.t/b.T,0,1),m=mj(u),A=b.a;k.x=A.x+(b.b.x-A.x)*m;k.z=A.z+(b.b.z-A.z)*m;y=k.y=A.y+(b.b.y-A.y)*m+Math.sin(u*Math.PI)*b.h;vin=1;rx=.25*Math.cos(u*Math.PI)*-1;k.h+=ang(Math.atan2(b.b.x-A.x,b.b.z-A.z)-k.h)*Math.min(1,dt*9);if(u>=1){k.re=null;k.y=b.b.y;k.vid=0;sfx.land({g:.2,r:1.8})}}
  else{k.vid+=dt;/* sitter och spanar: huvudet och kroppen rycker åt sidorna, som fåglar gör */const r=Math.floor(t*1.3+k.i);const vill=d<20?Math.atan2(p.x-k.x,p.z-k.z)+(r%3-1)*.35:r*1.9;k.h+=ang(vill-k.h)*Math.min(1,dt*13);rx=.10*Math.max(0,Math.sin(t*3.4));
   if(run){const s=this.traff(k.x,k.y+.8,k.z,1.25,1.5);if(s)this.slagen(k,s,p);else if(d<8.5&&k.vid>.6||k.hp<3&&d<30&&k.vid>(k.hp==2?5.5:3.6)){this.flyg(k)}else if(d<22&&(k.skri=(k.skri??1)-dt)<0){k.skri=3+R()*3;sfx.cluck({g:.35,r:1.6})}}}
  g.position.set(k.x,y,k.z);const sk=k.fl>0?Math.sin(t*60)*.16*k.fl:0;g.rotation.set(rx,k.h,sk,'YXZ');const f=vin?Math.sin(t*26)*.95:0;k.vi.forEach((o,i)=>{const e=i?1:-1;if(vin){o.rotation.set(0,0,e*f);o.scale.setScalar(1)}else{/* hopfällda längs sidorna */o.rotation.set(0,e*1.25,-e*.35);o.scale.set(.72,1,.8)}});k.st.rotation.x=vin?.1:st*2.2+.25;
  /* kronan hänger på sned, mer för varje träff */k.lut+=(([1.05,.62,.30,.10][k.hp]??.1)-k.lut)*Math.min(1,dt*8);k.kr.rotation.set(.05,0,k.lut*(1+.12*Math.sin(t*6)));if(!k.bort&&R()<dt*6&&d<45)this.glitter(k.x,y+1.5,k.z,.7)}
 flyg(k){const L=k.pl,[p]=this.nara(k.x,k.z);/* helst till en stubbe som ingen står vid */let b=(k.i+1)%L.length;for(let n=0;n<L.length;n++){const j=(k.i+1+n)%L.length;if(j!=k.i&&Math.hypot(L[j].x-p.x,L[j].z-p.z)>10){b=j;break}}const a={x:k.x,y:k.y,z:k.z},B=L[b],D=Math.hypot(B.x-a.x,B.z-a.z);k.i=b;k.re={t:0,T:.5+D*.075,a,b:B,h:2.6+D*.10};sfx.toss({g:.35,r:.8});sfx.cluck({g:.35,r:1.9})}
 slagen(k,s,p){const w=this.w;k.hp--;k.fl=1;const v=[[.1,.12,.17],[1,1,1],[.07,.4,.48]];w.bst(k.x,k.y+.9,k.z,22,6,v,.26,0,5);w.bst(k.x,k.y+1.5,k.z,8,5,[[2.6,1.8,.4]],.26,1,4);sfx.hit({g:.9,r:1.2});sfx.cluck({g:.7,r:1.4});w.ui.skak(p.i,.2);if(k.hp>0){this.flyg(k);return}
  say(p.char,'glad');k.mk.visible=false;k.bort=.01;k.h=Math.atan2(k.x-p.x,k.z-p.z);const n=w.led.near(k.x,k.z),a=Math.atan2(n.px-k.x,n.pz-k.z);this.ut(k.q,k.x,k.y+1.5,k.z,k.x+Math.sin(a)*3,k.z+Math.cos(a)*3,2.2,.9)}
 // ---------- kronan som seglar i ballonger ----------
 ny_gunga(k,q,[x1,z1]){const w=this.w,F=['#ff3f9e','#ffc21a','#22a7ff'],L=[],g=k.o=new THREE.Group();[[0,2.5,0],[-.62,2.05,.15],[.62,2.1,-.1]].forEach(([x,y,z],i)=>{L.push(tint(new THREE.SphereGeometry(.55,20,14).scale(1,1.16,1).translate(x,y,z),F[i]),tint(new THREE.ConeGeometry(.09,.12,8).translate(x,y-.68,z),F[i]));const a=new THREE.Vector3(x,y-.7,z),b=new THREE.Vector3(0,.1,0),d=b.clone().sub(a),l=d.length(),c=new THREE.CylinderGeometry(.014,.014,l,5).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize())).translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);L.push(tint(c,'#fff4dd'))});this.mesh(ihop(L),this.Mb,g);w.root.add(g);k.x1=x1;k.z1=z1;k.yy=q.y}
 gunga(k,dt){const w=this.w,q=k.q,u=.5-.5*Math.cos(w.t*.75+k.t),v=Math.sin(w.t*.75+k.t);q.x=k.x0+(k.x1-k.x0)*u;q.z=k.z0+(k.z1-k.z0)*u;k.o.visible=!w.film;k.o.position.set(q.x,q.o.position.y,q.z);k.o.rotation.set(0,.3*Math.sin(w.t*.5),-.16*v*Math.sign(k.x1-k.x0))}
 // ---------- musen med kronan ----------
 ny_mus(k,q,L){const w=this.w;q.dold=true;k.pl=L.map(([x,z])=>{const y=w.led.H(x,z);const o=this.mesh(k.hg||(k.hg=hal()));o.castShadow=false;o.position.set(x,y,z);return{x,z,y}});k.i=0;k.st=0;k.miss=0;k.lt=0;const g=k.o=new THREE.Group();w.root.add(g);g.scale.setScalar(1.75);k.fig=this.mesh(kanjonForm('mus'),this.Mm||(this.Mm=musMat()),g);const c=k.mk=crown(w.M);c.scale.setScalar(.36);c.position.set(0,1.16,.06);c.rotation.z=.12;g.add(c);g.visible=false}
 mus(k,dt,run){const w=this.w,q=k.q,g=k.o;if(k.borta)return;k.lt+=dt;const P=k.pl[k.i],[p,d]=this.nara(P.x,P.z),UPP=.24,STA=1.05+Math.min(1.1,k.miss*.09);let u=0;
  if(k.slut){/* utan krona dyker den ner för gott */u=1-mj((k.lt-.5)/.3);if(k.lt>.8){k.borta=1;w.root.remove(g);return}}
  else if(k.st==0){/* under marken: jorden rör sig vid nästa hål strax innan */if(k.lt>.9&&R()<dt*16&&d<30)w.P.add(w.C.x+P.x+R()-.5,w.C.y+P.y+.2,w.C.z+P.z+R()-.5,R()*2-1,2.5,R()*2-1,.4,.16,.8,.55,.3,.8,0,9);if(k.lt>1.35&&run){k.st=1;k.lt=0;sfx.plop({g:d<26?.5:0,r:1.5})}}
  else{u=mj(k.lt/UPP)*(1-mj((k.lt-UPP-STA)/UPP));if(run&&u>.55){const s=this.traff(P.x,P.y+.9,P.z,1.15,1.5),tog=d<1.35&&p.y<P.y+2.2;if(s||tog){this.musTraff(k,p);return}}
   if(k.lt>UPP*2+STA){k.st=0;k.lt=0;if(d<22)k.miss++;/* nästa hål: inte samma, och inte där någon står */const L=k.pl.map((o,i)=>i).filter(i=>i!=k.i&&this.nara(k.pl[i].x,k.pl[i].z)[1]>2.6);k.i=L.length?L[R()*L.length|0]:(k.i+1)%k.pl.length}}
  const N=k.pl[k.i];g.visible=!w.film&&u>.02;g.position.set(N.x,N.y-2.3*(1-u),N.z);const[e]=this.nara(N.x,N.z);g.rotation.set(0,Math.atan2(e.x-N.x,e.z-N.z)+.35*Math.sin(w.t*7),.08*Math.sin(w.t*13));{/* vinkar och retas, och sträcker ut sig på väg upp och ner */const I=k.fig.morphTargetInfluences;I[1]=.8*Math.sin(Math.PI*cl(u,0,1));I[3]=u>.9?.7+.3*Math.sin(w.t*16):0}if(u>.6&&R()<dt*9)this.glitter(N.x,N.y+2.1,N.z,.6)}
 musTraff(k,p){const w=this.w,P=k.pl[k.i];k.slut=1;k.lt=0;k.mk.visible=false;sfx.hit({g:.9,r:1.5});sfx.hop({g:.5,r:2.1});say(p.char,'glad');w.bst(P.x,P.y+1.4,P.z,18,6,[[2.6,1.8,.4],[.85,.62,.36]],.28,0,8);const n=w.led.near(P.x,P.z),a=Math.atan2(n.px-P.x,n.pz-P.z);this.ut(k.q,P.x,P.y+2,P.z,P.x+Math.sin(a)*3,P.z+Math.cos(a)*3,2.4,.85)}
 // ---------- över slädbacken ----------
 ny_backe(k,q,[s,e]){const S=this.w.slador,a=S.plats(S.s0+s,e);q.x=a.x;q.z=a.z;q.y=a.y+this.w.led.d.guld[q.i][2]}
 backe(){}
 steg(dt,run){const w=this.w;for(const k of this.l){const q=k.q;if(q.tagen){if(k.n=='gunga'&&!k.borta){/* ballongerna far till väders */k.upp=(k.upp||0)+dt;k.o.position.y+=dt*(2+k.upp*3);k.o.visible=!w.film;if(k.upp>5){k.borta=1;w.root.remove(k.o)}}else if(k.n=='skata'&&k.bort||k.n=='mus'&&k.slut||k.n=='gom'&&k.halv)this[k.n](k,dt,run);continue}
   if(this.kast(q,dt)){if(k.n=='gom'||k.n=='skata'||k.n=='mus')this[k.n](k,dt,run);if(!w.film){q.o.visible=true;q.o.position.set(q.x,q.y,q.z);q.o.rotation.set(w.t*5,w.t*3,0);q.o.scale.setScalar(KR)}continue}
   if(k.oppen||k.bort||k.slut)q.o.rotation.x=0;if(w.film&&(k.n=='spring'||k.n=='glid'))continue;this[k.n](k,dt,run)}}
 slapp(){for(const m of this.Mt)m.dispose()}}
