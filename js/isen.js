// Isen man glider på och backen man åker släde i. Var de ligger står i RESA.vinter (is, sjo, slade, hoppen).
// Allt här räknas på den egna skärmen. Den andra paddan får bara veta att någon åker, se snap() i aventyr.js.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {R,cl,ang,rgb,tint,V3,TAU} from './gele.js';
import {sfx,say} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {LYST} from './lyktor.js';
import {tex} from './resa.js';
import {Lyktor as Form,SORT} from './vinter.js';
const LY=8.3,VAK=2.8;/* så många sekunder kan man stå still innan isen brister */
const mjuk=x=>{x=cl(x,0,1);return x*x*(3-2*x)},mot=(dt,k)=>1-Math.exp(-dt*k);
export class Isen{
 constructor(w){this.w=w;[this.x,this.z,this.r]=w.led.d.sjo}
 // hur mycket marken sänks under isen, så att stranden får en mjuk kant. null: långt ute på sjön, där den inte ritas alls
 under(x,z,n){const d=Math.hypot(x-this.x,z-this.z);if(d>this.r+1)return 0;const ut=mjuk((this.r+1-d)/2),t=(n.sd<2?n.y:n.mark)-LY;if(d<this.r-3&&(t<-1.2||n.sd<1.6&&this.w.led.paIs(n)&&this.runtOm(x,z)))return null;return .5*ut*(1-mjuk((t-.02)/.7))}
 // är det is åt alla håll?
 runtOm(x,z){for(let i=0;i<6;i++){const a=i*TAU/6,n=this.w.led.near(x+Math.sin(a)*2.2,z+Math.cos(a)*2.2);if(!(n.y<LY+.02))return false}return true}
 bygg(){const w=this.w,{tx,root,led}=w,m=new THREE.MeshPhysicalMaterial({color:0x5d8fc4,roughness:.30,metalness:.1,specularIntensity:.4,clearcoat:.3,clearcoatRoughness:.5,envMapIntensity:1.5});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nz:{value:tx.forest}},w.lyktor.u);s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz-vec3('+[w.C.x,w.C.y,w.C.z].map(v=>v.toFixed(1)).join()+');');
   s.fragmentShader='uniform sampler2D nz;varying vec3 vP;\n'+LYST+s.fragmentShader.replace('#include <map_fragment>','float a=texture2D(nz,vP.xz/23.).g,b=texture2D(nz,vP.zx/7.).g,k=smoothstep(.03,.0,abs(a-.30))*.8+smoothstep(.02,.0,abs(b-.26))*.35;diffuseColor.rgb=mix(diffuseColor.rgb*(.6+a),vec3(.85,.93,1.),clamp(k*.5+smoothstep(.36,.6,a)*.8,0.,1.));').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.2,.62,.2)*lyst(vP.xz).r*.45;')};m.customProgramCacheKey=()=>'sjois';
  const o=new THREE.Mesh(new THREE.CircleGeometry(this.r,60).rotateX(-Math.PI/2),m);o.position.set(this.x,LY-.02,this.z);o.receiveShadow=true;root.add(o);
  // en vall av snö runt sjön, och utanför den ett fruset vattenfall ner i dalen. Där stigen går in och ut sänks vallen
  const n=84,V=[],C=[],I=[],PR=[[-2.4,-.25,[.80,.87,1]],[-1.3,.75,[.92,.95,1]],[0,1.15,[.95,.97,1]],[1.1,.6,[.80,.88,1]],[1.5,-1.2,[.45,.68,.95]],[1.9,-8,[.30,.52,.85]],[.6,-19,[.10,.20,.42]]];
  for(let i=0;i<=n;i++){const a=i/n*TAU,g=1+.35*Math.sin(a*11)+.2*Math.sin(a*23+1),x0=this.x+Math.sin(a)*this.r,z0=this.z+Math.cos(a)*this.r,ner=mjuk((3.5-led.near(x0,z0).sd)/2)*2.2,is=.75+.25*Math.sin(i*2.4)*Math.sin(i*.9);for(const[d,h,c]of PR){const r=this.r+d+(h<-1?.6*Math.sin(i*1.9):0);V.push(this.x+Math.sin(a)*r,LY+(h>0?h*g:h)-ner,this.z+Math.cos(a)*r);const k=h<-1?is:1;C.push(c[0]*k,c[1]*k,c[2]*k)}}
  const p=PR.length;for(let i=0;i<n;i++)for(let j=0;j<p-1;j++){const a=i*p+j,b=a+p;I.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);g.computeVertexNormals();
  const v=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,side:THREE.DoubleSide}));v.receiveShadow=true;root.add(v);
  // sprickorna under den som står still. En per spelare vid den här skärmen
  const k=tex('isspricka',256,256,g=>{let s=5;const r=()=>(s=(s*16807)%2147483647)/2147483647;g.strokeStyle='#fff';g.lineCap='round';for(let i=0;i<11;i++){let a=i/11*TAU+r()*.4,x=128,y=128;g.lineWidth=7;g.beginPath();g.moveTo(x,y);for(let j=0;j<6;j++){a+=(r()-.5)*.9;x+=Math.cos(a)*20;y+=Math.sin(a)*20;g.lineTo(x,y);if(r()<.5){const b=a+(r()<.5?-.8:.8);g.moveTo(x,y);g.lineTo(x+Math.cos(b)*17,y+Math.sin(b)*17);g.moveTo(x,y)}}g.stroke()}});
  this.spr=w.o.sp.map(()=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(2,2).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:k,color:0xdff2ff,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));o.visible=false;root.add(o);return{o,t:0,k:0}})}
 // är figuren ute på isen? y: hur högt fötterna är
 pa(p){const n=this.w.led.near(p.x,p.z);return this.w.led.paIs(n)&&n.y<LY+.22}
 // varje steg för den som går: sprickor under den som står still, och till sist brister det och man far upp i en fontän. Det gör inte ont
 steg(p,dt,run){const w=this.w,q=this.spr[p.i];if(!q)return;p.is=this.pa(p);const still=p.is&&run&&!p.luft&&!w.blickar&&p.v<.8&&!p.lyft;if(still&&w.t-p.akt>.8||still&&q.t>.7)q.t+=dt;else if(q.t<9)q.t=Math.max(0,q.t-dt*2.5);
  if(q.t>9){q.t+=dt;if(q.t>11.5)q.t=0}else if(q.t>.7){if(!(q.o.visible)){q.o.position.set(p.x,LY+.04,p.z);q.o.rotation.y=R()*6;q.n=0}const n=Math.floor((q.t-.7)/.7)+1;if(n>q.n){q.n=n;LJUD.ljud('isknak',{g:.35+.2*n,r:1.25-.12*n});p.vplatt+=1}
   if(q.t>VAK){q.t=9.01;const m=w.nastaMal(p)||w.led.at(p.s+8),a=Math.atan2(m.x-p.x,m.z-p.z);p.vy=Math.sqrt(2*w.G*4.2);p.y+=.05;p.luft=true;p.mk=0;p.vx=Math.sin(a)*6;p.vz=Math.cos(a)*6;p.inv=Math.max(p.inv,1.4);p.vplatt-=6;p.akt=w.t;sfx.boing();LJUD.ljud('isknak',{g:1});say(p.char,'aj');w.ui.skak(p.i,.6);w.bst(p.x,LY+.3,p.z,60,11,[[.6,.85,1.3],[.9,1,1.2],[.4,.7,1.2]],.42,0,16)}}
  const v=q.t>.7;q.o.visible=v;if(v){const k=q.t>9?1.25:.35+.75*mjuk((q.t-.7)/(VAK-.7));q.o.scale.setScalar(k*1.6);q.o.material.opacity=q.t>9?cl(11.5-q.t,0,1):.9}
  // snörök efter skridskofötterna
  if(p.is&&!p.luft&&p.v>4&&R()<dt*22)w.P.add(w.C.x+p.x+(R()-.5)*.5,w.C.y+p.y+.08,w.C.z+p.z+(R()-.5)*.5,p.vx*.2+R()-.5,.9,p.vz*.2+R()-.5,.5,.22,.85,.94,1.1,.7,0,2)}}
/* Släden. Var och en har sin egen, och kungen åker före på en stor. Man åker av sig själv: spaken åt sidan svänger, och man kan skjuta och hoppa.
   Ingen kan köra av eller missa släden. Den som går förbi den sätter sig ändå, och den som är ensam kvar däruppe åker efter
   p.sl är spelarens släde (lage 0 väntar, 1 åker, 2 framme) och p.slade finns bara medan man åker */
const S=1.32,KS=2.8,FART=13.5,E=new THREE.Euler(0,0,0,'YXZ'),Q=new THREE.Quaternion(),P=new THREE.Vector3();
export class Slador{
 constructor(w){this.w=w;const L=w.led,[a,b]=L.d.slade;this.s0=L.seg[a].s+4;this.s1=L.seg[b].s;const n=w.o.sp.length;
  const l=[];for(let i=0;i<n;i++){const q=this.plats(this.s0,n>1?(i?-2.4:2.4):0);l.push({x:q.x,y:q.y,z:q.z,r:q.h,s:S})}{const q=this.plats(this.s0+15,0);l.push({x:q.x,y:q.y,z:q.z,r:q.h,s:KS})}
  this.F=new Form(w.root,l,'slade');this.k={i:n,s:this.s0+15,e:0,v:0,kt:2,hits:0,x:l[n].x,y:l[n].y,z:l[n].z,h:l[n].r};this.p=[];for(let i=0;i<n;i++)this.p.push({i,lage:0,...l[i],h:l[i].r});this.start_=0;this.sits=.55*KS;
  /* sidan som är tom nere i dalen: där stannar kungens släde */{const c=L.d.bur[1],n=L.near(c[0],c[1]),h=this.riktning(n.s),e=(c[0]-n.px)*Math.cos(h)-(c[1]-n.pz)*Math.sin(h);this.kant=(e>0?-1:1)*(L.at(this.s1+6).w+1)}
  // guppen: en kil av packad snö med pilar i polkagrisfärg. Alla i en enda form
  this.hopp=L.d.hoppen.map(([s,e])=>{const q=this.plats(this.s0+s,e);return{...q,s:this.s0+s,e}});
  const kil=q=>{const g=new THREE.BoxGeometry(4.6,1,4.2,1,1,1),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0)p.setY(i,p.getZ(i)>0?.62:-.42);const d=[tint(g,'#eaf2ff')];for(let j=0;j<2;j++)for(const e of[-1,1]){const b=new THREE.BoxGeometry(1.5,.07,.42);b.rotateY(e*.6);b.translate(e*.58,0,0);b.rotateX(-.243);b.translate(0,.16+j*.32,-.55+j*1.3);d.push(tint(b,j?'#ffc21a':'#ff3f6e'))}const m=mergeGeometries(d);m.rotateX(this.lut(q.s));m.rotateY(q.h);m.translate(q.x,q.y+.32,q.z);return m};
  const o=new THREE.Mesh(mergeGeometries(this.hopp.map(kil)),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}));o.castShadow=o.receiveShadow=true;w.root.add(o)}
 riktning(s){const a=this.w.led.at(s-2.5),b=this.w.led.at(s+2.5);return Math.atan2(b.x-a.x,b.z-a.z)}
 lut(s){const L=this.w.led,a=L.at(s-1.5),b=L.at(s+1.5);return Math.atan2(a.y-b.y,3)}
 // en plats i backen: s längs vägen och e meter åt vänster
 plats(s,e){const a=this.w.led.at(s),h=this.riktning(s),x=a.x+Math.cos(h)*e,z=a.z-Math.sin(h)*e;return{x,z,y:this.w.led.H(x,z),h,w:a.w}}
 get igang(){return this.start_>0&&!this.k.klar}
 // den som är borta från sin släde men på väg mot den ser pilen peka dit
 mal(p){const q=this.p[p.i];return q&&!q.lage?q:null}
 borja(p,s){const q=this.p[p.i],w=this.w;if(!q||q.lage)return;q.lage=1;const n=w.led.near(p.x,p.z),h=this.riktning(n.s),e=(p.x-n.px)*Math.cos(h)-(p.z-n.pz)*Math.sin(h);p.slade={s:s??Math.max(p.s,this.s0),e:cl(s!=null?q.i?-2:2:e,-4,4),ve:0,v:5,y:p.y,vy:0,lt:0,bost:0,vingel:0};p.luft=false;p.jatte=0;p.vilse=0;sfx.hop();say(p.char,'glad');this.F.satt(q.i,1);if(!this.start_)this.kor()}
 kor(){this.start_=this.w.t||.01;LJUD.stick('modig');const k=this.w.kung;if(!this.w.kung.max){k.pts=[];k.stanna=false;if(k.lage!='skratt')k.byt('skratt')}}
 // efter en bubbelfärd till någon som åker
 efterLyft(p,q){if(this.p[p.i]?.lage==0&&(q.slade||q.fs||q.tillSlade))this.borja(p,q.tillSlade?null:Math.max(this.s0,q.s-5))}
 // en träff av kungens snöbollar: släden vinglar och saktar ner
 stot(p){const q=p.slade;q.v*=.45;q.vingel=1;q.ve+=(R()<.5?-1:1)*5}
 // ---- den egna släden ----
 aka(p,dt,run){const w=this.w,q=p.slade,i=p.in,L=w.led,u=run?1:0;q.lt+=dt;q.bost=Math.max(0,q.bost-dt*2.2);q.vingel*=Math.exp(-dt*1.8);p.akt=w.t;
  const kvar=this.s1-q.s,andra=w.sp.find(o=>o!==p&&(o.slade||o.fs)),efter=andra?cl((andra.s-p.s-1)*.4,0,3.5)/* de åker helst i bredd, så att ingen skymmer den andra */:0;let mal=(FART+q.bost+efter+cl(i.y,-1,1)*2)*u;if(kvar<20)mal=Math.min(mal,3+kvar*.5)*u;q.v+=(mal-q.v)*mot(dt,kvar<20?3:1.3);
  q.ve+=(-cl(i.x,-1,1)*9*u-q.ve)*mot(dt,q.luft?1.5:5);q.s+=q.v*dt;q.e+=q.ve*dt;const w0=L.at(q.s).w-1.2;if(Math.abs(q.e)>w0){/* snövallen */if(Math.abs(q.ve)>3){sfx.land({g:.4});const a=this.plats(q.s,q.e);w.bst(a.x,a.y+.4,a.z,12,5,[[.95,.98,1.1]],.32,0,8)}q.e=Math.sign(q.e)*w0;q.ve*=-.35}
  const a=this.plats(q.s,q.e),g=a.y;
  // två slädar som möts knuffar isär varandra
  if(andra&&Math.abs(andra.s-p.s)<3.2){const de=(p.x-andra.x)*Math.cos(a.h)-(p.z-andra.z)*Math.sin(a.h);if(Math.abs(de)<2.2)q.ve+=(Math.sign(de)||(p.i?-1:1))*dt*34}
  // guppen, och ett eget hopp
  if(!q.luft){let up=0;for(const h of this.hopp){const d=q.s-h.s;if(d>-2.1&&d<2.1&&Math.abs(q.e-h.e)<2.6){up=Math.max(up,(d+2.1)/4.2*1.05);q.ramp=h}}if(q.ramp&&!up){q.ramp=null;q.luft=true;q.vy=8.4;q.bost=4;sfx.boing({g:.6});LJUD.ljud('vind',{g:.4});say(p.char,'glad');for(let k=0;k<4;k++)w.stjarna(a.x+Math.sin(a.h)*(5+k*2),g+3,a.z+Math.cos(a.h)*(5+k*2),false,1)}else q.y=g+up;if(i.hopp&&run&&!q.luft){q.luft=true;q.vy=7.4;sfx.hop()}}i.hopp=false;
  if(q.luft){q.vy-=w.G*.72*dt;q.y+=q.vy*dt;if(q.y<=g){q.y=g;q.luft=false;p.vplatt+=2.4;sfx.land({g:.6});w.ui.skak(p.i,.25);w.bst(a.x,g+.2,a.z,20,6,[[.95,.98,1.1]],.36,0,8)}}
  // en lyktstolpe knuffar en åt sidan i stället för att stoppa
  for(const l of w.lyktor.l)if(l.g=='backe'&&(l.x-a.x)**2+(l.z-a.z)**2<1.3)q.ve+=((a.x-l.x)*Math.cos(a.h)-(a.z-l.z)*Math.sin(a.h)>0?1:-1)*dt*40;
  // fart av varje lykta man tänder
  const n=w.lyktor.n;if(q.n0!=null&&n>q.n0)q.bost=Math.min(6,q.bost+3.5);q.n0=n;
  const x0=p.x,z0=p.z;p.x=a.x;p.z=a.z;p.y=q.y;p.vx=(p.x-x0)/Math.max(dt,.001);p.vz=(p.z-z0)/Math.max(dt,.001);p.s=q.s;p.smax=Math.max(p.smax,p.s);p.v=0;p.vy=0;p.luft=false;p.ror=true;p.h=p.h0=a.h-q.ve*-.045;p.ry=p.yaw;p.vilse=0;q.rol=cl(q.ve*.03,-.3,.3)+q.vingel*.25*Math.sin(w.t*17);q.pit=(q.luft?cl(-q.vy*.05,-.4,.35):this.lut(q.s))-(q.ramp?.3:0);
  // snön yr om medarna
  if(!q.luft&&q.v>5)for(const e of[-1,1])if(R()<dt*26)w.P.add(w.C.x+p.x+Math.cos(a.h)*e*.6-Math.sin(a.h)*1.2,w.C.y+g+.12,w.C.z+p.z-Math.sin(a.h)*e*.6-Math.cos(a.h)*1.2,Math.cos(a.h)*(e*1.4+q.ve*.3),1.2+R()*1.6,-Math.sin(a.h)*(e*1.4+q.ve*.3),.6,.24,.88,.95,1.1,.7,0,4);
  if(run&&i.skjut&&p.cd<=0&&!w.blickar)w.eld(p);
  p.f.lut=cl(i.x,-1,1);{const van=w.van[0]?.slade===this.p[p.i];/* vännen sitter fram, så att man ser sin egen figur */p.f.akt=(q.luft||q.bost>3?'akajubel':'aka')+(van?'2':'')}this.satt(p,p.x,q.y,p.z,a.h,q.pit,q.rol);
  {const m=this.riktning(Math.min(q.s+6,this.s1));p.yaw+=ang(m-p.yaw)*mot(dt,3.6);p.yv=0;p.sid=p.mot=0}w.pil(p,false);w.ritaSp(p,dt,false);this.sitt(p.f,this.p[p.i],w.van[0]?.slade===this.p[p.i]?1:0);
  if(kvar<.6||q.v<3.4&&kvar<2)this.av(p)}
 av(p){const w=this.w,q=this.p[p.i];q.lage=2;p.slade=null;p.f.akt=null;p.f.lut=0;p.f.g.rotation.set(0,p.h,0);p.y+=.4;p.vy=6.5;p.luft=true;p.vx=Math.sin(p.h)*4;p.vz=Math.cos(p.h)*4;p.inv=Math.max(p.inv,1);say(p.char,'vinst');sfx.cheer({g:.5});for(let i=0;i<5;i++)w.stjarna(p.x,p.y+1.5,p.z,false,5)}
 satt(p,x,y,z,h,pit=0,rol=0){const q=this.p[p.i]??p;q.x=x;q.y=y;q.z=z;q.h=h;(q.q||(q.q=new THREE.Quaternion())).setFromEuler(E.set(pit,h,rol));this.F.l[q.i].q=q.q;this.F.flytta(q.i,x,y+.02,z,h)}
 // sätter figuren på dynan: plats 0 är fram, 1 är bakom
 sitt(f,q,bak,tva=this.w.van.length>0&&this.w.van[0].slade===q){const[a,b,c]=(tva?SORT.slade.tva[bak]:SORT.slade.en[0]);P.set(a,b,c).multiplyScalar(S);if(q.q)P.applyQuaternion(q.q);f.g.position.set(q.x+P.x,q.y+P.y,q.z+P.z);if(q.q){f.g.rotation.setFromQuaternion(q.q,'XYZ')}}
 // vännen sitter framför den första spelaren vid den här skärmen. Svarar true medan vännen åker
 van(v,dt){const w=this.w,p=w.egna[0],q=this.p[p.i];if(v!==w.van[0])return false;if(!p.slade){if(v.slade){v.slade=null;v.f.akt=null;v.f.lut=0;v.x=p.x+Math.cos(p.h)*1.8;v.z=p.z-Math.sin(p.h)*1.8;v.y=p.y+.3;v.vy=6;v.h=p.h;v.f.g.rotation.set(0,v.h,0)}return false}
  v.slade=q;v.x=p.x;v.z=p.z;v.y=p.y;v.h=p.h;v.v=0;v.vy=0;v.f.lut=p.f.lut;v.f.akt=p.slade.luft||p.slade.bost>3?'akajubel':'aka';v.f.gun.visible=false;v.f.quality?.(9);v.f.update(dt,0,false,false,0);v.f.gun.visible=false;this.sitt(v.f,q,0);return true}
 // figuren på den andra paddan
 fjarr(p,dt){const q=this.p[p.i];if(!q)return;if(p.fs){if(!q.lage){q.lage=1;this.F.satt(q.i,1);if(!this.start_)this.kor()}q.vs=(q.vs||0)+dt;p.f.akt='aka';this.satt(p,p.x,p.y,p.z,p.h,this.lut(p.s),0);p.f.g.rotation.set(0,p.h,0);this.sitt(p.f,q,0,false)}else if(q.lage==1){q.lage=2;p.f.akt=null;p.f.g.rotation.set(0,p.h,0)}}
 // ---- kungen åker före och kastar bakåt ----
 kungen(dt,run){const w=this.w,k=w.kung,q=this.k;if(k.max||!this.start_||!run)return;if(q.klar){/* den tomma släden glider ut i snökanten */if(q.klar<2){q.klar+=dt;q.s+=(this.s1+7-q.s)*mot(dt,2);q.e+=(this.kant-q.e)*mot(dt,2.5);const a=this.plats(q.s,q.e);this.satt(q,a.x,a.y,a.z,a.h+.5*Math.min(1,q.klar-1)*Math.sign(this.kant),this.lut(q.s))}return}const L=w.sp.filter(p=>p.slade||p.fs);if(L.length)q.led=Math.max(...L.map(p=>p.s));const t=w.t-this.start_,mal=Math.min((q.led??this.s0)+18.5+2.5*Math.sin(t*.8),this.s1+7);q.s+=(mal-q.s)*mot(dt,2.2);q.e+=((q.s>this.s1-14?this.kant:4*Math.sin(t*.95))-q.e)*mot(dt,2);
  const a=this.plats(q.s,q.e);k.x=a.x;k.y=a.y+this.sits;k.z=a.z;if(k.lage!='skratt'&&k.lage!='borta'){k.lage='skratt'}q.vx=(a.x-q.x)/Math.max(dt,.001);q.vz=(a.z-q.z)/Math.max(dt,.001);this.satt(q,a.x,a.y,a.z,a.h,this.lut(q.s),.10*Math.sin(t*2.1));if(R()<dt*30)w.P.add(w.C.x+a.x+R()*2-1,w.C.y+a.y+.2,w.C.z+a.z+R()*2-1,0,1.5,0,.6,.3,.9,.96,1.1,.7,0,4);
  if(w.vard&&L.length&&(q.kt-=dt)<0&&q.s<this.s1-22){const p=L[R()*L.length|0],hn=p.hn||0;q.kt=1.5+R()*.8+hn*1.6;k.vq=6;const T=1.15,fart=p.slade?.v??FART,m=this.plats(Math.min(p.s+fart*T+1,this.s1),cl((p.slade?.e??0)+(R()-.5)*(3+hn*6),-5,5)),y=k.y+3;w.klet([k.x,y,k.z,(m.x-k.x)/T,(m.y+.3-y)/T+w.G*T/2,(m.z-k.z)/T],true)}
  // han går att träffa: då tappar han stjärnor
  for(const s of w.skott)if(s.l>0&&(s.x-k.x)**2+(s.z-k.z)**2<7&&s.y<k.y+5&&s.y>k.y-2){s.l=0;w.bst(s.x,s.y,s.z,16,6,[[1,1.05,1.2],rgb(w.kf,1.2)],.3,0,8);k.vq-=2.5;k.fl=1;sfx.hit({g:.6});if(s.p.egen){s.p.vilse=0;w.kombo(s.p,.5);if(++q.hits%2==0){LJUD.ljud('k_aj',{g:.8});for(let i=0;i<3;i++)w.stjarna(k.x,k.y+2.5,k.z,false,5)}}}
  if(!L.length&&t>1.5||(q.led??0)>this.s1-9){q.klar=1;w.visaBubbla(k,['utrop'],.8);k.ivag([])}}
 // kungen som ett mål för den som sikar från släden
 sikte(){const k=this.w.kung;return this.igang&&!k.max?[{x:k.x,y:k.y,z:k.z,s:2,r:2.4,lage:'ga'}]:[]}
 steg(dt,run){const w=this.w;if(run&&w.lage=='kor'){for(const p of w.egna){const q=this.p[p.i];if(!q||q.lage||p.lyft||p.slade)continue;
    if(p.s>this.s0-8&&Math.hypot(p.x-q.x,p.z-q.z)<3&&p.y<q.y+2||p.s>this.s0+2&&p.s<this.s1-20)this.borja(p);
    // kompisen har redan åkt: då flyger man till sin egen släde
    else if(w.sp.some(o=>o!==p&&(o.slade?.lt>1.3||o.fs&&this.p[o.i].vs>1.3))&&Math.abs(p.s-this.s0)<50){p.lyft={t:.6,x:p.x,y:p.y,z:p.z,q:{x:q.x,y:q.y,z:q.z,s:this.s0,yaw:q.h,tillSlade:1}};sfx.bubble();say(p.char,'glad')}}}
  this.kungen(dt,run);for(const q of[...this.p.filter(q=>!q.lage),...(this.start_?[]:[this.k])])if(!q.q)this.satt(q,q.x,q.y,q.z,q.h,this.lut(q===this.k?this.k.s:this.s0),0);this.F.steg(dt)}
 slapp(){this.F.slapp()}}
