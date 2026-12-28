// Lyktorna på vinterön. Man går fram med gnistan och lyktan tänds. Då smälter snön runt den och färgerna kommer tillbaka.
// Den som står i ljuset kastar glödande snöbollar: de tänder lyktor långt bort, tar hål på is och biter på monstren.
// Skenet målas på marken med en liten ljuskarta och är inga riktiga lampor. Därför kostar tjugo lyktor lika lite som en.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sfx} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {R,cl,TAU,tint,blob,crown,V3} from './gele.js';
import {inst} from './resa.js';import {byt} from './monster.js';
import {Lyktor as Form,SORT} from './vinter.js';
const mj=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},DO=new THREE.Object3D(),FK=new THREE.Color();
const VARM=[2.5,1.55,.5],KALL=[.10,.16,.30];
const SKOTT=5;
/* Sprickorna i isen, som tunna band utanpå skalet. Steg 1 till 4 har samma början och växer runt om. Formen görs en gång och delas av alla */
const SPR=[],yta=(a,h)=>{const c=Math.cos(h),x=Math.sin(a)*c,y=Math.sin(h),z=Math.cos(a)*c,l=(Math.abs(x)**4.2+Math.abs(y)**4.2+Math.abs(z)**4.2)**(1/4.2),b=1.08-.16*y/l;return V3(x/l*b,y/l+1,z/l*b)};
function sprickor(n){if(SPR[n])return SPR[n];let f=11;const r=()=>(f=(f*16807)%2147483647)/2147483647,V=[],C=[],I=[];
 const band=(P,b,c,ut)=>{const o=V.length/3;P.forEach((p,i)=>{const q=P[Math.min(P.length-1,i+1)].clone().sub(P[Math.max(0,i-1)]),nn=p.clone().sub(V3(0,1,0)).normalize(),s=q.cross(nn).normalize().multiplyScalar(b*(1-.85*i/(P.length-1))),u=nn.multiplyScalar(ut);for(const e of[-1,1]){V.push(p.x+s.x*e+u.x,p.y+s.y*e+u.y,p.z+s.z*e+u.z);C.push(...c)}if(i<P.length-1){const k=o+i*2;I.push(k,k+1,k+2,k+2,k+1,k+3)}})};
 const gren=(a,h,v,steg,b,dj)=>{const P=[yta(a,h)];for(let i=0;i<steg;i++){v+=(r()-.5)*1.1;a+=Math.cos(v)*.15/Math.max(.35,Math.cos(h));h=cl(h+Math.sin(v)*.15,-1.0,1.35);P.push(yta(a,h));const u=r();if(dj&&i%2==1)gren(a,h,v+(u<.5?-.9:.9),Math.ceil(steg*.45),b*.65,dj-1)}band(P,b,[1.15,1.35,1.6],.004);band(P,b*.36,[.10,.30,.58],.012)};
 // [vinkel, höjd, antal grenar, steg, bredd] för varje nytt skott. Ansiktet ska synas, så det börjar i pannan
 [[.12,.62,5,3,.040],[-.55,.15,5,5,.046],[.75,-.10,6,6,.052],[2.7,.45,7,8,.058]].slice(0,n).forEach(([a,h,m,st,b],i)=>{const v0=r()*6;for(let k=0;k<m;k++)gren(a,h,v0+k/m*TAU+(r()-.5)*.4,st+(n-1-i),b*(1+.12*(n-1-i)),i?1:n>1?1:0)});
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setIndex(I);return SPR[n]=g}
/* Lägen: 0 släckt, 1 lyser från början, 2 tänd av någon som spelar. Bara 2 skickas till den andra paddan, så det kungen blåser ut kommer inte tillbaka av sig självt.
   l i RESA: [x, z, grupp, {h stolpens höjd, r hur långt skenet når, tand: lyser från början, hog: högt upp, så gnistan klättrar en stund innan den tänds, kung: hans egen}] */
export class Lyktor{
 constructor(w){this.w=w;const D=w.led.d,P=D.led;this.l=D.lyktor.map(([x,z,g,o={}],i)=>{const st=o.hog?2.1:1.15,h=o.kung?o.h:2*st+.1,y=w.led.mark(x,z).mark-.05,n=w.led.near(x,z);return{lykta:1,i,x,z,g,h,st,/* kroken pekar in mot stigen */r:Math.atan2(z-n.pz,n.px-x),y0:y,/* sikte: y är foten och s halva höjden, som på ett monster */y:y+h-.75,s:.75,r0:o.r||(o.hog?7:8.5),hog:!!o.hog,kung:!!o.kung,gard:!!o.gard,tand:o.tand?1:0,k:o.tand?1:0,m:o.tand?1:0,fl:0,start:!!o.tand,get dod(){return this.tand>0}}});
  // hus som vaknar lyser också på snön
  this.pol=[];
  const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]);this.x0=Math.min(...xs)-44;this.z0=Math.min(...zs)-24;const b=Math.max(...xs)+44-this.x0,d=Math.max(...zs)+34-this.z0;this.q=.8;this.W=Math.ceil(b/this.q/4)*4;this.H=Math.ceil(d/this.q);this.data=new Uint8Array(this.W*this.H*2);const t=this.karta=new THREE.DataTexture(this.data,this.W,this.H,THREE.RGFormat,THREE.UnsignedByteType);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
  this.u={lk:{value:t},lm:{value:new THREE.Vector4(this.x0,this.z0,1/(this.W*this.q),1/(this.H*this.q))},gn:{value:[0,1,2,3].map(()=>new THREE.Vector4(0,0,1,0))}};this.n=0;this.tonT=0}
 // stolparna och lyktorna är Blenderformerna i vinter.js. Kungens egen är den enda som är hemmagjord
 bygg(){const w=this.w,b=(x,y,z,X,Y,Z,c,rz=0)=>tint(new THREE.BoxGeometry(x,y,z).rotateZ(rz).translate(X,Y,Z),c),tra='#6b4a33',sno='#eef4ff',L=this.l,V=this.vanl=L.filter(l=>!l.kung);
  const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7}),hus=mergeGeometries([...[-1,1].flatMap(a=>[-1,1].map(c=>b(.09,.74,.09,a*.27,.40,c*.27,tra))),b(.74,.09,.70,0,.0,0,tra),b(.80,.08,.60,0,.80,0,'#7d583c',.10),b(.36,.05,.05,.02,.36,.30,'#8a6446',.5)]);
  const[kx,ky]=SORT.lyktstolpe.krok;this.stolpar=new Form(w.root,V.map(l=>({x:l.x,y:l.y0,z:l.z,r:l.r,s:l.st})),'lyktstolpe');this.form=new Form(w.root,V.map(l=>({x:l.x+Math.cos(l.r)*kx*l.st,y:l.y0+ky*l.st,z:l.z-Math.sin(l.r)*kx*l.st,r:l.r+.3,s:l.st})),'lykta');V.forEach((l,i)=>this.form.satt(i,l.k,true));
  inst(w,[{geometry:tint(new THREE.SphereGeometry(.62,14,7,0,TAU,0,Math.PI/2).scale(1,.42,1).translate(0,.02,0),sno),material:m}],L.map(l=>({x:l.x,y:l.y0,z:l.z,s:l.hog?1.7:1,r:0})));
  // kungens egen lykta är liten, sned och hopsnickrad, med en krona av papper
  const K=this.K=L.find(l=>l.kung);if(K){const g=this.kungG=new THREE.Group(),h=new THREE.Mesh(hus,m),c=crown(w.M);h.scale.setScalar(.95);h.rotation.z=.10;c.scale.setScalar(.40);c.position.set(-.10,1.12,0);c.rotation.z=.2;g.add(h,c);g.position.set(K.x-.18,K.y0+K.h-.75,K.z);const p=new THREE.Mesh(tint(new THREE.CylinderGeometry(.08,.11,K.h-.7,6).translate(0,(K.h-.7)/2,0),tra),m);p.position.set(K.x,K.y0,K.z);p.rotation.z=.12;p.castShadow=h.castShadow=true;w.root.add(g,p);this.glas=new THREE.Mesh(blob(6,5),new THREE.MeshBasicMaterial());this.glas.scale.set(.25,.34,.25);this.glas.position.set(K.x-.18,K.y0+K.h-.38,K.z);w.root.add(this.glas)}
  // skenet: en mjuk rund fläck som alltid vänder sig mot kameran. Syns långt ifrån
  const sk=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:'varying vec2 u;varying vec3 c;void main(){u=uv*2.-1.;vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);c=instanceColor*mix(.18,1.,smoothstep(3.,16.,-p.z));/* nära kameran bländar det annars */float s=length(instanceMatrix[0].xyz);p.xy+=position.xy*s;p.z+=.4;gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec2 u;varying vec3 c;void main(){float d=length(u),a=max(0.,1.-d);gl_FragColor=vec4(c*(a*a*.55+pow(a,6.)*1.1),1.);}'});
  const skM=sk();this.sken=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),skM,9);this.sken.frustumCulled=false;this.sken.renderOrder=8;for(let i=0;i<9;i++)this.sken.setColorAt(i,FK.setRGB(0,0,0));w.root.add(this.sken);
  this.gM=new THREE.InstancedMesh(new THREE.SphereGeometry(1,12,8),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.1,.8)}),8);this.gM.frustumCulled=false;w.root.add(this.gM);this.gnistor=[];this.rita(true)}
 // hur mycket ljus det är på en plats, 0 till 1
 vid(x,z){let k=0;for(const l of this.l)if(l.k>.05)k=Math.max(k,l.k*mj(l.r0,l.r0*.55,Math.hypot(l.x-x,l.z-z)));return k}
 ljus(o){return this.vid(o.x,o.z)>.25}
 klar(g){return this.l.every(l=>l.g!=g||l.tand==2)}
 // hur många av byns lyktor som lyser: musiken lägger till ett instrument för varje
 andel(){const l=this.l.filter(l=>!l.kung);return l.filter(q=>q.tand).length/l.length}
 // släckta lyktor som går att sikta på när man står i ljuset. De höga går alltid att sikta på, så att ingen lykta kan stänga vägen
 mal(p){const i=p.slade||this.ljus(p);return this.l.filter(l=>!l.tand&&!l.kung&&(i||l.hog&&Math.hypot(l.x-p.x,l.z-p.z)<16))}
 tand(l,p,skicka=true){if(l.tand||l.tagen)return;const w=this.w;l.tand=2;if(p)l.egT=w.t;l.fl=1;this.n++;if(p){p.vilse=0;if(p.hj)p.hj=Math.max(0,p.hj-.03);if(!l.hog)p.gnT=.35}
  const y=l.y+.7;w.bst(l.x,y,l.z,34,7,[[2.6,1.7,.5],[2.2,1.1,.3],[1.4,1.3,1.1]],.30,2,3);w.ring(l.x,l.z,'#ffb347',9,l.r0);sfx.star(Math.min(12,2+this.n));LJUD.stick('lykta',{n:this.n});LJUD.ljud('laga',{g:.8});for(let i=0;i<3;i++)w.stjarna(l.x,y,l.z,false,4);if(skicka&&w.N)w.N.send({t:'g',e:'ly',i:l.i})}
 // kungen blåser ut en lykta
 slack(l,g=1){if(!l.tand)return;l.tand=0;l.fl=0;const w=this.w,y=l.y+.7;for(let i=0;i<14;i++)w.P.add(w.C.x+l.x+R()*.5-.25,w.C.y+y,w.C.z+l.z+R()*.5-.25,(R()-.5)*3,1+R()*2,(R()-.5)*3,1.1+R()*.6,.4+R()*.3,.5,.56,.68,.5,1,-1);w.bst(l.x,y,l.z,16,8,[[.9,.95,1.1]],.3,0,2);LJUD.ljud('slocknar',{g:.6*g})}
 // en skottsteg: snöbollen tar eld när den flyger genom ljuset, och tänder den lykta den träffar. Svarar true när skottet är slut
 skott(s){if(!s.glod){for(const l of this.l)if(l.k>.5&&Math.hypot(l.x-s.x,l.z-s.z)<2.4){this.glod(s);break}if(!s.glod)return false}
  const w=this.w;if(R()<.8)w.P.add(w.C.x+s.x,w.C.y+s.y,w.C.z+s.z,R()-.5,.6,R()-.5,.5,.26,2.4,1.4,.4,1,2,0);
  for(const l of this.l)if(!l.tand&&!l.kung&&(l.x-s.x)**2+(l.z-s.z)**2<1.7&&Math.abs(l.y+.7-s.y)<1.6){if(s.p.egen||s.p.van)this.tand(l,s.p.egen?s.p:null);return true}return false}
 glod(s){s.glod=1;const m=this.glM||(this.glM=new THREE.MeshBasicMaterial({color:new THREE.Color(2.6,1.55,.45)}));s.o.traverse(o=>{if(o.isMesh)o.material=m});sfx.star(3)}
 // ---------- is runt monstren ----------
 /* Skalet är tjockt i mörkret och smälter i ljuset. Ett hopp på huvudet spräcker det också. Den som inte har kommit på det kan skjuta sönder isen med fem snöbollar:
    m.spr är hur många som har träffat, och sprickorna växer från pannan, för den vänder sig alltid mot den som skjuter */
 skal(m){const o=m.skal=new THREE.Mesh(blob(5,4.2),this.isM||(this.isM=isMat({sp:.05})));o.scale.set(1.24,1.22,1.24);o.position.y=-.16;o.renderOrder=4;m.o.add(o);m.is=1;m.u.fig.inne=true}
 sprack(m){if(!m.is)return;m.is=0;m.spr=0;if(m.lage=='sov')m.tinad=1;m.o.remove(m.skal);m.skal=null;m.u.fig.inne=false;const w=this.w;if(m.sprO){m.o.remove(m.sprO);m.sprO=null}this.bitar(m,8);w.bst(m.x,m.y+m.s,m.z,34,9,[[.75,.95,1.3],[.95,1.05,1.3],[.5,.8,1.2]],.32,1,11);if(!w.film)/* i öppningen pratar berättaren */LJUD.ljud('isknak',{g:.9});m.vq+=4;m.vis=4}
 isSteg(m,dt){if(!m.is||m.dod||this.w.film||this.w.lage=='intro')return;/* i öppningen lyser alla lyktor, men isen ska sitta kvar tills man själv tänder */const v=this.w.vard;if(this.vid(m.x,m.z)>.35){m.tina=(m.tina||0)+dt;if(R()<dt*20){const w=this.w;w.P.add(w.C.x+m.x+(R()-.5)*m.s*2,w.C.y+m.y+m.s*(.5+R()),w.C.z+m.z+(R()-.5)*m.s*2,0,-1.5,0,.6,.14,.7,.9,1.3,.9,0,6)}if(v&&m.tina>.9)this.sprack(m)}else m.tina=Math.max(0,(m.tina||0)-dt);if(m.skal){const k=1-.16*Math.min(1,(m.tina||0)/.9);m.skak=(m.skak||0)*(1-Math.min(1,dt*9));const q=m.skak,v2=q*.05*Math.sin(this.w.t*70);m.skal.scale.set(1.24*k*(1+q*.05),1.22*k,1.24*k*(1+q*.05));m.skal.rotation.z=v2;if(m.sprO){m.sprO.scale.copy(m.skal.scale).multiplyScalar(1.012);m.sprO.rotation.z=v2}}}
 // en vanlig snöboll: isen spricker lite mer för varje, och den femte krossar den
 studs(m,dx,dz,p){const w=this.w;m.vq-=1.6;m.vis=3;m.skak=1;if(dx||dz){m.lutH=Math.atan2(dx,dz);m.vlut+=2.5}w.bst(m.x-dx*m.s,m.y+m.s,m.z-dz*m.s,9,6,[[.8,.95,1.2],[1,1,1]],.2,0,7);LJUD.ljud('isping',{g:.6,r:1+.07*(m.spr||0)});
  // lyktan går fortare, och det får man veta en gång i taget
  m.blockT=(m.blockT||0)+1;if(p?.egen&&m.blockT==2&&!(this.tipsT>w.t)){this.tipsT=w.t+40;w.visaBubbla(p,['gnista','pil','lykta'],1.8)}
  if(!w.vard)return;const n=(m.spr||0)+1;
  if(n>=SKOTT){this.sprack(m);m.kx=dx*4;m.kz=dz*4;if(m.lage!='sov'&&!m.T.propp)byt(w,m,'yr');else if(m.lage=='sov')byt(w,m,'vackt');return}
  this.spricka(m,n);if(m.lage=='sov'){m.kx=dx*2;m.kz=dz*2;byt(w,m,'vackt')}else if(m.lage=='vila')byt(w,m,'vakna')}
 sprMat(){return this.spM||(this.spM=new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,side:THREE.DoubleSide,depthWrite:false}))}
 // en isbit och en spricka som ritas en gång under laddningen, så att första träffen inte hackar till
 prov(){const[g,m]=this.bitForm(),b=new THREE.Mesh(g[0],m),G=new THREE.Group();b.castShadow=true;G.add(b,new THREE.Mesh(sprickor(1),this.sprMat()));G.visible=false;return G}
 // körs på båda paddorna: sprickorna växer till steg n och ett par isbitar lossnar
 spricka(m,n){if(!m.skal)return;const w=this.w;m.spr=n;m.skak=1.4;m.vis=4;m.fl=Math.max(m.fl,.35);const M=this.sprM||(this.sprM=[1,2,3,4].map(i=>isMat({sp:.05,opacity:.42+.055*i,emissiveIntensity:.25+.05*i})));m.skal.material=M[n-1];if(!m.sprO){m.sprO=new THREE.Mesh(sprickor(n),this.sprMat());m.sprO.position.copy(m.skal.position);m.sprO.scale.copy(m.skal.scale).multiplyScalar(1.012);m.sprO.renderOrder=5;m.o.add(m.sprO)}else m.sprO.geometry=sprickor(n);
  LJUD.ljud('isknak',{g:.35+.12*n,r:1.35-.09*n});w.bst(m.x,m.y+m.s*1.2,m.z,6+3*n,6,[[.75,.95,1.3],[1,1.05,1.3]],.24,0,10);if(n>1)this.bitar(m,n-1)}
 // isbitar som flyger av, studsar och smälter bort
 bitForm(){const g=this.biG||(this.biG=[0,1,2].map(i=>{const q=new THREE.IcosahedronGeometry(1,0),p=q.attributes.position;for(let j=0;j<p.count;j++){const x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=1+.28*Math.sin(x*7+i*2)*Math.cos(z*5+y*3+i);p.setXYZ(j,x*k,y*k*(.55+.15*i),z*k*.42)}q.computeVertexNormals();return q})),mat=this.biM||(this.biM=new THREE.MeshPhysicalMaterial({color:0xbfe6ff,roughness:.12,clearcoat:1,emissive:0x3f8fd8,emissiveIntensity:.35,flatShading:true}));return[g,mat]}
 bitar(m,n){const w=this.w,s=m.s*m.storlek;if(w.film||w.lage=='intro')return;const[g,mat]=this.bitForm();
  for(let i=0;i<n;i++){const a=i/n*TAU+R(),o=new THREE.Mesh(g[i%3],mat);o.scale.setScalar(s*(.20+R()*.16));o.rotation.set(R()*6,R()*6,R()*6);o.castShadow=true;w.root.add(o);w.skrap.push({o,x:m.x+Math.sin(a)*s*1.2,y:m.y+s*(.5+R()*1.3),z:m.z+Math.cos(a)*s*1.2,vx:Math.sin(a)*(2.5+R()*2.5),vz:Math.cos(a)*(2.5+R()*2.5),vy:4+R()*4,t:1.3+R()*.7})}}
 // ---------- ett steg ----------
 steg(dt,run){const w=this.w;let nytt=false;this.vanl.forEach((l,i)=>this.form.satt(i,l.tand?1:0));this.form.steg(dt,w.t,w.kam);this.stolpar.steg(dt,w.t,w.kam);
  if(run)for(const p of w.egna)if(!p.lyft&&!p.borta)for(const l of this.l)if(!l.tand&&!l.hog&&!l.tagen&&(l.x-p.x)**2+(l.z-p.z)**2<9.6)this.tand(l,p);
  // en hög lykta: gnistan klättrar upp för stolpen så länge någon står vid den
  for(const l of this.vanl)if(l.hog){const p=run&&!l.tand?w.egna.find(p=>!p.lyft&&!p.borta&&(l.x-p.x)**2+(l.z-p.z)**2<14):null,a=l.upp||0;l.upp=p?a+dt/1.5:Math.max(0,a-dt*2);l.av=p;if(p){p.vilse=0;if(Math.floor(l.upp*4)>Math.floor(a*4))sfx.star(1+Math.floor(l.upp*4),{g:.5});if(l.upp>=1){l.upp=0;l.av=null;this.tand(l,p)}}}
  for(const l of[...this.l,...this.pol]){const a=l.k,b=l.m;const on=l.tand&&!l.tagen;l.k+=(on?1:-1)*dt/(on?.9:.35);l.k=cl(l.k,0,1);l.m=cl(l.m+(on?dt/2.6:-dt/1.2),0,1);if(a!==l.k||b!==l.m)nytt=true;l.fl*=1-Math.min(1,dt*2.5)}
  if(nytt)this.mala();this.gnistSteg(dt);this.rita()}
 mala(){const{W,H,q,x0,z0,data}=this;data.fill(0);for(const l of[...this.l,...this.pol]){if(l.k<=0&&l.m<=0)continue;const r=l.r0*(.35+.65*mj(0,1,l.k)),rm=l.r0*.86*mj(0,1,l.m),i0=Math.max(0,Math.floor((l.x-r-x0)/q)),i1=Math.min(W-1,Math.ceil((l.x+r-x0)/q)),j0=Math.max(0,Math.floor((l.z-r-z0)/q)),j1=Math.min(H-1,Math.ceil((l.z+r-z0)/q));
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot((i+.5)*q+x0-l.x,(j+.5)*q+z0-l.z),o=(j*W+i)*2,a=l.k*mj(r,r*.12,d)*255,b=l.utan?0:mj(rm,rm*.45,d)*255;if(a>data[o])data[o]=a;if(rm>0&&b>data[o+1])data[o+1]=b}}this.karta.needsUpdate=true}
 // gnistan flyger runt den som bär den och slår ner i lyktan när den tänds
 gnistSteg(dt){const w=this.w,G=this.gnistor;w.sp.forEach((p,i)=>{const g=G[i]||(G[i]={x:p.x,y:p.y+2,z:p.z,a:i*3,s:0});g.a+=dt*(2.6+(p.ljus?3.5:0));p.ljus=!p.borta&&this.ljus(p);const syns=!p.borta&&p.f.g.visible&&w.lage!='intro';g.s+=((syns?1:0)-g.s)*Math.min(1,dt*4);if(p.gnT>0)p.gnT-=dt;const upp=this.vanl.find(l=>l.av===p),tx=upp?upp.x+Math.cos(g.a*3)*.5:p.x+Math.cos(g.a)*.95*p.big,ty=upp?upp.y0+1+(upp.h-.4)*upp.upp:p.y+(1.75+.35*Math.sin(g.a*1.7))*p.big,tz=upp?upp.z+Math.sin(g.a*3)*.5:p.z+Math.sin(g.a)*.95*p.big,k=Math.min(1,dt*11);if(Math.hypot(tx-g.x,tz-g.z)>9){g.x=tx;g.y=ty;g.z=tz}g.x+=(tx-g.x)*k;g.y+=(ty-g.y)*k;g.z+=(tz-g.z)*k;if(syns&&R()<dt*16)w.P.add(w.C.x+g.x,w.C.y+g.y,w.C.z+g.z,(R()-.5)*.6,.3,(R()-.5)*.6,.6,.12,2.4,1.5,.5,1,2,1)});if(this.los){const g=G[2]||(G[2]={});Object.assign(g,this.los)}else if(G[2])G[2].s=0}
 rita(){const T=this.w.t,l=this.K;if(l){const f=l.k*(1+.10*Math.sin(T*9)*Math.sin(T*5.3)+l.fl*.8);this.glas.material.color.setRGB(...VARM.map((v,j)=>KALL[j]+(v*.7-KALL[j])*f));DO.position.set(l.x-.18,l.y0+l.h-.38,l.z);DO.scale.setScalar(.01+3.4*(.4+.6*l.k)*(1+l.fl*.6));DO.updateMatrix();this.sken.setMatrixAt(8,DO.matrix);this.sken.setColorAt(8,FK.setRGB(1.0*f,.58*f,.18*f))}
  const gn=this.u.gn.value;let k=0;for(let i=0;i<8;i++){let x=0,y=-99,z=0,s=0,q=0;if(i<3){const g=this.gnistor[i];if(g){x=g.x;y=g.y;z=g.z;s=g.s||0}q=.75}else{const o=this.w.skott.filter(s=>s.glod)[i-3];if(o){x=o.x;y=o.y;z=o.z;s=1}q=1.1}const f=s*(1+.15*Math.sin(T*13+i));DO.position.set(x,y,z);DO.scale.setScalar(.001+(i<3?.10:.02)*f);DO.updateMatrix();this.gM.setMatrixAt(i,DO.matrix);DO.scale.setScalar(.001+q*f*1.5);DO.updateMatrix();this.sken.setMatrixAt(i,DO.matrix);this.sken.setColorAt(i,FK.setRGB(1.1*f,.66*f,.22*f));if(s>.01&&k<4)gn[k++].set(x,z,i<3?4.2:5,.62*f)}for(;k<4;k++)gn[k].w=0;
  this.sken.instanceColor.needsUpdate=this.sken.instanceMatrix.needsUpdate=this.gM.instanceMatrix.needsUpdate=true}
 // ---------- två paddor ----------
 snap(){let a=0;for(const l of this.l)if(l.tand==2&&!l.gard)a|=1<<l.i;return a}
 gardSnap(){return this.l.filter(l=>l.gard).reduce((a,l,i)=>a|(l.tand?1<<i:0),0)}
 // den andra paddan rättar sig efter värden, men inte medan det som man själv nyss tände är på väg dit
 gardTa(a){this.l.filter(l=>l.gard).forEach((l,i)=>{const v=a>>i&1;if(v&&!l.tand)this.tand(l,null,false);else if(!v&&l.tand&&this.w.t-(l.egT||-9)>1)this.slack(l)})}
 ta(a){if(Number.isInteger(a))for(const l of this.l)if(!l.gard&&a>>l.i&1&&l.tand!=2){l.tand=0;this.tand(l,null,false)}}
 slapp(){this.karta.dispose();this.form.slapp();this.stolpar.slapp()}}
// ljuset i en skuggare: k.r är sken och k.g är smält snö
export const LYST='uniform sampler2D lk;uniform vec4 lm,gn[4];vec2 lyst(vec2 p){vec2 k=texture2D(lk,(p-lm.xy)*lm.zw).rg;for(int i=0;i<4;i++)k.r=max(k.r,gn[i].w*smoothstep(gn[i].z,0.,length(p-gn[i].xy)));return k;}\n';
export const isMat=(o={})=>{const{sp:_,...p}=o,m=new THREE.MeshPhysicalMaterial({color:0xa9dcff,roughness:.08,clearcoat:1,transparent:true,opacity:.42,depthWrite:false,emissive:0x3f8fd8,emissiveIntensity:.25,envMapIntensity:1.6,...p});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vI;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvI=position;');s.fragmentShader='varying vec3 vI;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat fr=1.-abs(dot(normalize(normal),normalize(vViewPosition)));float sp=smoothstep(.93,1.,abs(sin(vI.x*3.1+vI.y*2.3+sin(vI.z*2.7)*1.2)))+smoothstep(.95,1.,abs(sin(vI.z*2.9-vI.y*3.3+vI.x)));totalEmissiveRadiance+=vec3(.55,.85,1.2)*(pow(fr,2.)*.8+sp*'+(o.sp??.28)+');diffuseColor.a=min(1.,diffuseColor.a+pow(fr,1.6)*.5+sp*'+(o.sp??.2)+');')};m.customProgramCacheKey=()=>'is'+(o.sp??'');return m};
/* En vän i en islykta. Den hänger i en stor polkagriskrok, och varje glödande träff gör att den tinar och sänks en bit. Samma delar som bur() i gele.js svarar med */
export function isbur(w,x,y,z){const g=new THREE.Group(),is=new Form(g,[{x:0,y:0,z:0}],'islykta'),p=new THREE.Mesh(new THREE.ConeGeometry(.55,1.0,4).rotateX(Math.PI),new THREE.MeshBasicMaterial({color:new THREE.Color('#ffc21a').multiplyScalar(1.25)}));g.add(p);return{g,is,p}}
export const ISH=[0,1.5,3.0,4.5,6.0];
export const krok=(w,x,y,z,sida=1)=>{const H=ISH[4]+7.2,r=2.6,c=new THREE.CatmullRomCurve3([V3(0,-1,0),V3(0,3,0),V3(0,H-r,0),V3(-.35*r,H-.3*r,0),V3(-r,H,0),V3(-1.7*r,H-.35*r,0),V3(-2*r,H-r,0)]),g=new THREE.TubeGeometry(c,60,.42,12),t=w.krokT||(w.krokT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle='#d8142f';for(const x of[-64,0,64]){g.beginPath();g.moveTo(x,0);g.lineTo(x+30,0);g.lineTo(x+94,64);g.lineTo(x+64,64);g.fill()}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(14,1);return t})()),o=new THREE.Mesh(g,new THREE.MeshPhysicalMaterial({map:t,roughness:.25,clearcoat:1}));o.castShadow=true;/* spetsen hänger rakt över lyktan */o.position.set(x+2*r*sida,y,z);if(sida<0)o.rotation.y=Math.PI;w.root.add(o);w.hinder.push({x:o.position.x,y,z,r:.8,h:H});return{x,y:y+H-r,z}};
// varje steg: kedjan sänks en bit för varje glödande träff, och den sista gången slår lyktan i marken
export function isburSteg(w,b,dt){const n=Math.max(0,Math.ceil(b.hp-.001));if(b.kvar_==null)b.kvar_=n;while(b.kvar_>n){b.kvar_--;b.vq-=4;b.fl=1;w.bst(b.x,b.y+2,b.z,44,10,[[.75,.95,1.35],[1,1.05,1.3],[2.2,1.4,.5]],.42,1,11);sfx.wood({g:.6,r:1.7});sfx.squash({g:.4})}
 const mal=b.y0+ISH[n];b.vy+=((mal-b.y)*30-b.vy*4.2)*dt;b.y+=b.vy*dt;b.s=1.7;const g=b.o.g,t=w.t;g.position.y=b.y;g.rotation.z=.05*Math.sin(t*1.1)+b.q*.35;g.rotation.x=.04*Math.sin(t*.8+1);b.hin.y=b.y0;b.hin.h=b.y-b.y0<1.6?4:.01;b.o.p.position.y=5.6+Math.abs(Math.sin(t*4))*.8;b.o.p.rotation.y=t*2.5;b.o.p.visible=!w.bubblor.some(q=>q.o===b)&&!w.film;/* för varje träff glöder sprickorna mer och lågan i taket tar sig */const sk=.2*(1-b.hp/b.max)*1.05;b.spr=(b.spr||0)+(sk-(b.spr||0))*Math.min(1,dt*4);b.o.is.spracka(0,b.spr);b.o.is.satt(0,.12+.88*(1-b.hp/b.max));b.o.is.steg(dt,t);
 if(!b.ked){b.ked=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,1,6).translate(0,.5,0),new THREE.MeshStandardMaterial({color:0xffc24a,metalness:.6,roughness:.3}));w.root.add(b.ked)}const y1=b.y+4.45;b.ked.position.set(b.x,y1,b.z);b.ked.scale.y=Math.max(.01,w.krokar[b.nr].y-y1);b.ked.visible=g.visible}
// isen spricker och rutorna faller ut. Svarar true när allt är borta
export function isburSprick(b,dt){b.bt=(b.bt||0)+dt;b.o.is.spracka(0,.2+.8*Math.min(1,b.bt/1.7));b.o.is.satt(0,1);b.o.is.steg(dt,0);b.o.p.visible=false;return b.bt>2.6}
