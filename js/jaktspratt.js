// Två påhitt i biljaktens mitt och slut. Kungen är desperat och hittar på vad som helst för att bli av med er:
// Loopen: han sprutar ut en bana av gelé, rakt upp i luften och runt, och kör den själv först. Alla som kommer efter åker med.
// Jojon: uppför berget släpar han en klump gelé i ett snöre. Den rullar upp kaktusar, stenar och paket och blir större och större,
// och han kastar den bakåt mot bilarna som en jojo. Den som prickar den tillräckligt många gånger får snöret att smälla tillbaka, rakt på kungen.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sfx,say} from './audio.js';
import {R,cl,TAU,tint,rgb} from './gele.js';
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k,mot=(dt,k)=>1-Math.exp(-dt*k),LILA='#b03cff';
export const LOOP=772/* här är vägen rak, och klipporna har tagit slut */,LR=8.6/* radien */,LV=25/* farten runt */,LVARV=TAU*LR,LS=3.1/* in till vänster och ut till höger */;
const HB=3.3/* halva banans bredd */;
export class Loop{
 constructor(w,vag,M){this.w=w;this.vag=vag;const c=this.c=vag.at(LOOP);this.fx=Math.sin(c.h);this.fz=Math.cos(c.h);this.lagd=0;this.q=0;this.vq=0;this.P=new THREE.Vector3();this.m4=new THREE.Matrix4();
  // banan: ett tjockt band med runda kanter, i 72 bitar som kommer fram en efter en där kungen kör
  const N=this.N=72,T=[[-HB,.10],[-HB+.35,.24],[-HB+.75,.02],[-1.1,0],[1.1,0],[HB-.75,.02],[HB-.35,.24],[HB,.10],[HB-.1,-.3],[HB-.9,-.55],[-HB+.9,-.55],[-HB+.1,-.3]],n=T.length,pos=[],col=[],I=[],ljus=rgb('#e9b8ff'),mitt=rgb('#a53cf2'),mork=rgb('#8a22dd'),vit=rgb('#fff0ff');
  for(let i=0;i<=N;i++)for(let j=0;j<=n;j++){const[e,y]=T[j%n],p=this.punkt(i/N*TAU,e,y-.05);pos.push(p.x-c.x,p.y-c.y,p.z-c.z);const k=j%n,f=k==1||k==6||k==0||k==7?vit:k>7?mork:(i>>1)%3==0?ljus:mitt;col.push(...f)}
  for(let i=0;i<N;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;I.push(a,b,a+1,b,b+1,a+1)}this.per=n*6;
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.08,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.3,emissive:LILA,emissiveIntensity:.22,transparent:true,opacity:.90,side:THREE.DoubleSide});
  const o=this.o=new THREE.Mesh(g,m);o.position.set(c.x,c.y,c.z);o.castShadow=true;o.visible=false;o.frustumCulled=false;w.root.add(o)}
 // en plats på banan: vinkeln a (0 är nere, pi är högst upp), e meter åt vänster och y meter in mot mitten. Före 0 och efter ett varv är det den vanliga vägen
 punkt(a,e=0,y=0,ut=this.P){const c=this.c,u=lp(LS,-LS,sm(.25,TAU-.25,a)),b=cl(a,0,TAU),f=(a-b)*LR+(LR-y)*Math.sin(b),h=LR-(LR-y)*Math.cos(b),k=1+(this.q||0)*.5*(1-Math.cos(b)),s=u+e;return ut.set(c.x+this.fx*f+this.fz*s,c.y+h*k,c.z+this.fz*f-this.fx*s)}
 upp(a,ut){const b=cl(a,0,TAU);return ut.set(-this.fx*Math.sin(b),Math.cos(b),-this.fz*Math.sin(b))}
 // läget åt sidan i förhållande till banans mitt när man kör in, och vägens läge när man kör ut
 in(e){return cl(e-LS,-1.4,1.4)}ut(e){return e-LS}
 // vinkeln för en bil som den andra paddan skickar platsen för. null om den inte är på banan
 vinkel(x,y,z){const c=this.c,f=(x-c.x)*this.fx+(z-c.z)*this.fz,h=y-c.y;if(Math.abs(f)>LR+2||h<.9)return null;const a=Math.atan2(f,LR-h);return a<0?a+TAU:a}
 // kungen har kört hit: så långt finns banan
 lagg(a){if(a<=this.lagd)return;const w=this.w;/* stjärnorna kommer fram där banan är lagd */for(let i=1;i<14;i++){const v=i/14*TAU;if(v>this.lagd&&v<=a){const p=this.punkt(v,0,1.0);w.biljakt.stjarna(p.x,p.y,p.z)}}this.lagd=a;this.o.visible=true;this.o.geometry.setDrawRange(0,Math.min(this.N,Math.ceil(a/TAU*this.N))*this.per);if(a>=TAU&&!this.hel){this.hel=1;this.vq=.9}
  const p=this.punkt(Math.min(a,TAU),0,.3);for(let i=0;i<3;i++)w.P.add(w.C.x+p.x+(R()-.5)*5,w.C.y+p.y,w.C.z+p.z+(R()-.5)*5,(R()-.5)*5,R()*3,(R()-.5)*5,.6,.3+R()*.3,...rgb(R()<.3?'#ffffff':LILA,1.4),.9,0,8)}
 // den som kommer efter kompisen får också stjärnor: de som är tagna kommer tillbaka
 fyll(){const J=this.w.biljakt;for(let i=2;i<14;i++){const p=this.punkt(i/14*TAU,0,1.0);if(!J.sak.some(o=>!o.tagen&&(o.x-p.x)**2+(o.y-p.y)**2+(o.z-p.z)**2<4))J.stjarna(p.x,p.y,p.z)}}
 steg(dt){this.vq+=(-this.q*70-this.vq*2.6)*dt;this.q+=this.vq*dt;this.o.scale.y=1+this.q*.5}
 // ställer en bil (eller vad som helst) på banan, vänd rätt
 stall(o,a,e,y,x=0){const p=this.punkt(a+x/LR,e,y);o.position.copy(p);o.rotation.set(-cl(a,0,TAU),this.c.h,0,'YXZ')}
 // kameran åker med runt, bakom bilen
 kamera(a,e,D,H,cp,ct,cu){const i=a>=0&&a<=TAU?sm(0,.5,a)*sm(TAU,TAU-.5,a):0/* inne i varvet ligger bilen annars för långt ner i bilden */,u=b=>lp(LS,-LS,sm(.25,TAU-.25,b)),b=a-(D+1.2*i)/LR*.92,c=a+lp(5,2.4,i)/LR;this.punkt(b,u(a)-u(b)+e*.8,H-.3*i,cp);this.punkt(c,u(a)-u(c)+e*.8-.25*i,lp(1.25,.5,i),ct);this.upp(a-.18,cu)}}

/* ---------- jojon ---------- */
const ROND=[{s0:975,s1:1128,r0:1.25,r1:2.3,n:6},{s0:1192,s1:1352,r0:1.7,r1:3.1,n:9}],HEM=10.5/* meter bakom kungens bil */;
export class Jojo{
 constructor(w,J){this.w=w;this.J=J;this.rond=0;this.lage='';this.t=0;const V=J.V;
  this.M=new THREE.MeshPhysicalMaterial({color:LILA,roughness:.06,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.5,emissive:LILA,emissiveIntensity:.34,transparent:true,opacity:.84});
  const g=this.g=new THREE.Group(),s=this.snurr=new THREE.Group();g.add(s);{const G=new THREE.SphereGeometry(1,30,20),p=G.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),d=1+.035*Math.sin(x*4+y*3)+.03*Math.sin(z*5-y*2.5);p.setXYZ(i,x*d,y*d,z*d)}G.computeVertexNormals();const o=this.boll=new THREE.Mesh(G,this.M);o.castShadow=true;s.add(o)}
  // det som fastnar: kaktusar, stenar och paket, utspridda jämnt runt om
  const del=(r,h,x,y,z,rz=0)=>mergeGeometries([new THREE.CylinderGeometry(r,r,h,8).translate(0,h/2,0),new THREE.SphereGeometry(r,8,6).translate(0,h,0)]).rotateZ(rz).translate(x,y,z),kakt=tint(mergeGeometries([del(.30,1.5,0,0,0),del(.17,.5,-.75,.8,0),del(.17,.45,-.28,.7,0,Math.PI/2),del(.17,.6,.72,1.0,0),del(.17,.4,.72,.9,0,Math.PI/2)]),'#3f9a4a'),sten=tint(new THREE.DodecahedronGeometry(.62,1).scale(1,.8,1.1),'#d07a4a'),m=this.sakM=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7});
  this.sak=[];for(let i=0;i<14;i++){const y=1-(i+.5)/7%2,a=i*2.4,r=Math.sqrt(Math.max(0,1-y*y)),n=new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r),o=i%3==2?w.M.make('parcel'):new THREE.Mesh(i%3?sten:kakt,m);if(i%3==2)o.scale.setScalar(.5);o.userData.s0=o.scale.x;o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),n);o.visible=false;s.add(o);this.sak.push({o,n,k:0,pa:0})}
  g.visible=false;w.root.add(g);this.snore=new THREE.Mesh(new THREE.CylinderGeometry(1,1,1,10,8,true).translate(0,.5,0),V.klumpM);{const p=this.snore.geometry.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i),k=.55+.45*(2*y-1)**2;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}this.snore.geometry.computeVertexNormals()}this.snore.visible=false;this.snore.frustumCulled=false;w.root.add(this.snore);
  // ringen på vägen visar var klumpen slår ner
  this.ring=new THREE.Mesh(new THREE.RingGeometry(.62,1,32).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff3b2a,transparent:true,opacity:.9,depthWrite:false}));this.ring.visible=false;this.ring.renderOrder=2;w.root.add(this.ring);
  this.a=new THREE.Vector3();this.b=new THREE.Vector3();this.upp=new THREE.Vector3(0,1,0);this.ax=new THREE.Vector3();this.mal={s:1,r:2,lage:'ga'};this.hq=0;this.hv=0}
 get igang(){return!!this.lage&&this.lage!='hem'&&this.lage!='faller'}
 byt(l){this.lage=l;this.t=0}
 // de som kör vid den här skärmen: jojon siktar på dem man själv ser
 folk(){return this.w.egna.filter(p=>p.bil&&!p.borta)}
 steg(dt,run){const w=this.w,J=this.J,K=J.k,vag=J.vag,C=w.C,Q=ROND[this.rond];if(!this.lage){if(!Q||!run||K.s<Q.s0||K.fast)return;
   /* han välter ut den ur bilen */this.byt('ut');this.r=Q.r0;this.D=2;this.e=K.e;this.y=2;this.vy=5;this.tr=0;this.ph=0;this.nar=1.6;this.antal=0;this.ny=0;this.Q=Q;for(const q of this.sak){q.pa=q.k=0;q.o.visible=false}this.g.visible=this.snore.visible=true;K.ser=1.6;K.skak=.7;sfx.toss?.({g:.7,r:.6});sfx.plop({g:.8,r:.5});w.visaBubbla(w.kung,['haha'],1.3)}
  this.t+=dt;const s0=this.s??K.s,L=this.folk(),hn=Math.max(0,...L.map(p=>p.hn||0)),antal=Math.max(3,Math.round((this.Q.n+(w.sp.filter(p=>!p.borta).length-1)*3)*(1-.45*hn))),q=this.Q,vax=cl((K.s-q.s0)/(q.s1-q.s0),0,1);
  if(this.lage!='hem'&&this.lage!='faller'){this.r+=(lp(q.r0,q.r1,vax)-this.r)*mot(dt,3);
   // den rullar upp nya saker hela vägen
   if(vax*11>this.ny){this.ny++;const u=this.sak.filter(o=>!o.pa)[0];if(u){u.pa=1;u.k=0;this.hv+=3;sfx.pop({g:.3,r:.7})}}}
  const W=vag.at(K.s-this.D).w,kant=W-this.r*.55;
  if(this.lage=='ut'){this.D=lp(2,HEM,sm(0,.8,this.t));if(this.t>.8)this.byt('svaj')}
  else if(this.lage=='svaj'){this.ph+=dt*2.1;this.D+=(HEM+1.4*Math.sin(this.ph*1.7)-this.D)*mot(dt,4);this.e+=(kant*.85*Math.sin(this.ph)-this.e)*mot(dt,5);
   if((this.nar-=dt)<0&&L.length&&K.s<q.s1-12){/* han siktar på en i taget */this.m=L[(this.tur=(this.tur||0)+1)%L.length];this.byt('sikta');K.ser=1.4;this.sid=(R()<.5?-1:1)*3.2*(this.m.hn||0)}}
  else if(this.lage=='sikta'){/* drar in den, och ringen visar vart den ska */const p=this.m,T=.72+.45*(p.hn||0);if(!p.bil)this.byt('svaj');else{if(this.t<T*.72)this.me=cl(p.bil.e+p.bil.ve*.25+this.sid,-kant,kant);this.D+=(6.5-this.D)*mot(dt,7);this.e+=(this.me-this.e)*mot(dt,8);this.hv-=dt*16;const a=vag.plats(Math.min(vag.L,p.bil.s+p.bil.v*(.32+Math.max(0,T-this.t))*.25+3),this.me),k=sm(0,.2,this.t);this.ring.visible=true;this.ring.position.set(a.x,a.y+.16,a.z);this.ring.rotation.set(0,a.h,0);this.ring.scale.setScalar((this.r+.5)*(1.5-.5*k)*(1+.06*Math.sin(w.t*24)));if(this.t>T){this.byt('slag');this.traff=new Set();this.hv+=7;sfx.toss?.({g:.8,r:.6});sfx.whiz?.({g:.5,r:.7})}}}
  else if(this.lage=='slag'){const T=1.0,k=cl(this.t/T,0,1),p=this.m,gap=p.bil?K.s-p.bil.s:20;this.D=lp(6.5,Math.max(HEM,gap+3.5),Math.sin(Math.PI*Math.pow(k,.85)));this.e+=(this.me-this.e)*mot(dt,10);this.ring.visible=false;
   for(const p of L){const b=p.bil,ds=Math.abs(K.s-this.D-b.s),de=Math.abs(this.e-b.e);if(this.traff.has(p)||b.loop!=null||ds>this.r+1.1)continue;if(de<this.r*.72+.85&&b.y<this.gy+this.r*1.6){this.traff.add(p);this.knuff(p)}else if(de<this.r+3&&k>.3){/* precis bredvid: modigt */this.traff.add(p);sfx.whiz?.({g:.6});say(p.char,'glad');const m=vag.plats(b.s+9,b.e);J.stjarna(m.x,m.y+1,m.z)}}
   if(k>=1){this.byt('svaj');this.nar=lp(1.5,2.3,hn);this.ph=Math.asin(cl(this.e/(kant*.85),-1,1))}}
  else if(this.lage=='hem'){this.hemat(dt);if(!this.lage)return}
  if(this.lage=='faller'){/* snöret brast: den rullar ut över kanten och ner för berget */this.ve+=dt*9;this.e+=this.ve*dt;this.fs_=Math.max(0,this.fs_-dt*7);this.s+=this.fs_*dt}
  else this.s=K.s-this.D;
  if(this.lage!='hem'){const a=vag.plats(Math.max(0,this.s),this.e),ute=this.lage=='faller'&&this.e>W+1;this.gy=a.y;this.vy-=26*dt;this.y+=this.vy*dt;if(!ute&&this.y<0){if(this.vy<-4){this.hv-=4;sfx.boing({g:.3,r:.6})}this.y=0;this.vy=this.vy<-4?-this.vy*.4:0}this.g.position.set(a.x,a.y+this.y+this.r*(1+this.hq*.5),a.z);if(ute&&this.y<-40){this.slut();return}
   // rullar: kring vägens tvärled, lika fort som den flyttar sig
   const ds=this.s-s0,de=this.e-(this.e0??this.e);this.e0=this.e;this.ax.set(Math.cos(a.h),0,-Math.sin(a.h));this.snurr.rotateOnWorldAxis(this.ax,ds/this.r);this.ax.set(Math.sin(a.h),0,Math.cos(a.h));this.snurr.rotateOnWorldAxis(this.ax,-de/this.r);
   if(this.y<.3&&R()<dt*26)w.P.add(C.x+a.x+(R()-.5)*this.r,C.y+a.y+.2,C.z+a.z+(R()-.5)*this.r,R()-.5,1,R()-.5,.7,.5+R()*.5,.9,.68,.48,.5,0,-.4)}
  // dallret och sakerna
  this.hv+=(-this.hq*150-this.hv*7)*dt;this.hq+=this.hv*dt;const h=cl(this.hq,-.34,.32),r=this.r;this.g.scale.set(1-h*.5,1+h,1-h*.5);this.boll.scale.setScalar(r);for(const u of this.sak){u.k=cl(u.k+(u.pa?dt*4:-dt*9),0,1);u.o.visible=u.k>.01;if(u.o.visible){const z=u.k<1&&u.pa?u.k*(1+.5*Math.sin(u.k*Math.PI)):u.k;u.o.scale.setScalar(u.o.userData.s0*z*(.75+.18*r));u.o.position.copy(u.n).multiplyScalar(r*.93)}}
  // skotten: varje träff skakar loss något, och snöret spänns
  if(this.igang)for(const s of w.skott)if(s.l>0&&(s.x-this.g.position.x)**2+(s.y-this.g.position.y)**2+(s.z-this.g.position.z)**2<(r+1.1)**2){s.l=0;this.prick(s,antal)}
  if(this.igang&&K.s>q.s1){/* för tung: snöret brister */this.byt('faller');this.ve=2;this.fs_=K.v*.8;this.ring.visible=false;this.snore.visible=false;sfx.boing({g:.7,r:.5});w.visaBubbla(w.kung,['utrop'],1.1);const p=this.g.position;w.bst(p.x,p.y,p.z,20,7,[rgb(LILA,1.5),[1,1,1]],.3,0,9)}
  this.snoret()}
 // snöret mellan kungens bil och klumpen
 snoret(){if(!this.snore.visible)return;const K=this.J.k,s=Math.sin(K.h),c=Math.cos(K.h);this.a.set(K.x-s*2.6,K.y+1.5,K.z-c*2.6);this.b.copy(this.g.position).sub(this.a);const l=Math.max(.2,this.b.length()-this.r*.6),d=cl(.34-.008*l,.12,.3);this.snore.position.copy(this.a);this.snore.quaternion.setFromUnitVectors(this.upp,this.b.normalize());this.snore.scale.set(d,l,d)}
 // mitt på bilen: man studsar upp i luften och snurrar ett varv. Man tappar lite fart men aldrig vägen
 knuff(p){const w=this.w,q=p.bil;if(p.skold>0){p.skold=0;sfx.shield();return}if(q.sladd)this.J.slapp(p,false);q.luft=true;q.y+=.1;q.vy=9.5;q.snurr=1;q.sdir=this.e>q.e?1:-1;q.kn+=(q.e<this.e?-1:1)*4;q.v*=.72;q.boost=0;this.hv-=9;p.hj=Math.min(1,p.hj+.08);p.kombo=0;p.kT=0;w.kung?.garva();sfx.boing({g:1,r:.8});sfx.splat({g:.5});say(p.char,'aj');w.ui.aj(p.i);w.ui.skak(p.i,.5);w.bst(p.x,p.y+1,p.z,26,8,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.34,0,10)}
 prick(s,antal){const w=this.w,J=this.J,p=s.p;this.antal++;this.hv+=7;this.y+=.05;this.vy=Math.max(this.vy,3.2);w.bst(s.x,s.y,s.z,14,6,[rgb(LILA,1.6),[1,1,1]],.3,0,8);sfx.hit({g:.6});sfx.boing({g:.35,r:1.1+this.antal*.07});
  const u=this.sak.filter(u=>u.pa).pop();if(u){u.pa=0;sfx.pop()}if(p?.egen){p.vilse=0;w.kombo?.(p,.5);if(p.hj)p.hj=Math.max(0,p.hj-.01)}
  if(u||this.antal%2){const a=J.vag.plats(Math.min(J.vag.L-20,this.s+4+R()*4),this.e*.5+(R()-.5)*3),g=this.g.position;J.stjarna(g.x,g.y+this.r,g.z,(a.x-g.x)/.8,8,(a.z-g.z)/.8)}
  if(this.antal>=antal){this.byt('hem');this.ring.visible=false;this.h0=this.D;J.k.ser=0;sfx.whiz?.({g:.8,r:.5});w.visaBubbla(w.kung,['utrop'],1)}}
 // snöret smäller tillbaka: klumpen dras ut en sista gång och flyger sedan i en båge rakt ner på kungen
 hemat(dt){const w=this.w,J=this.J,K=J.k,t=this.t,g=this.g.position,vag=J.vag;if(t<.32){this.D=this.h0+4*sm(0,.3,t);const a=vag.plats(K.s-this.D,this.e);g.set(a.x,a.y+this.r,a.z);this.hq=.3*sm(0,.3,t);this.hv=0}
  else if(t<.95){const k=(t-.32)/.63,a=vag.plats(K.s-this.D*(1-k),lp(this.e,K.e,k));g.set(a.x,lp(a.y+this.r,K.y+2.2,k)+Math.sin(k*Math.PI)*5.5,a.z);this.ax.set(Math.cos(a.h),0,-Math.sin(a.h));this.snurr.rotateOnWorldAxis(this.ax,dt*9)}
  else{if(!this.smack){this.smack=1;this.snore.visible=false;for(const u of this.sak)u.pa=0;this.hv=-9;K.v*=.5;K.skak=2.2;K.ruv=4;K.dm=16;K.rus=0;sfx.splat({g:1});sfx.boing({g:1,r:.6});sfx.mega({r:1.2,g:.6});sfx.cheer?.({g:.35});w.skaka(.6);w.bst(K.x,K.y+2.5,K.z,80,12,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.5,0,12);w.bst(K.x,K.y+2.5,K.z,24,9,[[.9,.1,.15],[1,.8,.2],[.3,.7,.35]],.36,1,9);
     /* och allt som satt i den blir stjärnor på vägen */for(let i=0;i<10;i++){const a=vag.plats(Math.max(0,K.s-3-i*1.6),(i%2?1:-1)*(.6+R()*2.2));J.stjarna(K.x,K.y+3,K.z,(a.x-K.x)/1.0,10,(a.z-K.z)/1.0)}for(const p of this.folk())say(p.char,'vinst',{d:.15})}
   // han sitter med gelé på huvudet en stund, och den rinner av
   const u=t-.95,k=sm(.9,1.7,u),s=Math.sin(K.h),c=Math.cos(K.h);if(this.r>.05)this.r+=(1.45*(1-k)-this.r)*mot(dt,14);g.set(K.x-s*.5,K.y+3.1-1.2*k,K.z-c*.5);this.hq=-.28;if(R()<dt*30)w.P.add(w.C.x+g.x+R()-.5,w.C.y+g.y-.4,w.C.z+g.z+R()-.5,(R()-.5)*3,1,(R()-.5)*3,.5,.24,...rgb(LILA,1.4),.9,0,12);if(u>1.8)this.slut()}}
 slut(){this.lage='';this.rond++;this.smack=0;this.g.visible=this.snore.visible=this.ring.visible=false;this.s=undefined;this.e0=undefined;this.hq=this.hv=0}
 sikte(){if(!this.igang||this.t<.3&&this.lage=='ut')return null;const g=this.g.position,m=this.mal;m.x=g.x;m.y=g.y-1;m.z=g.z;m.s=1;m.r=this.r;return m}
 slapp(){this.M.dispose();this.sakM.dispose()}}
