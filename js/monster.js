// Monstren på öarna: sorterna, vad de gör och hur de rör sig.
import * as THREE from 'three';
import {sfx} from './audio.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {R,cl,ang,rgb,TAU,tint,FM,gelemonster} from './gele.js';
import {hjartan,skylt} from './resa.js';
import {GRADDE} from './gradde.js';
/* hp: hjärtan. s: storlek. gel: färg ur öns tre (-1 = guld). min: ansikte när det är lugnt. stj: stjärnor man får.
   fart, hopp: hur det skuttar. nara: så nära måste det vara för att ta sats. ryck: farten i anfallet */
export const TYPER=[
 {namn:'vanlig',hp:3,s:.85,gel:0,min:0,stj:3,fart:4.2,hopp:1.0,nara:5,ryck:7.2},
 {namn:'stor',hp:6,s:1.4,gel:1,min:0,stj:5,fart:3.4,hopp:1.3,nara:6,ryck:7,delar:3},
 {namn:'kastare',hp:3,s:.98,gel:2,min:0,stj:4,fart:3.2,hopp:.8,nara:19,kastar:1},
 {namn:'guld',hp:3,s:.68,gel:-1,min:2,stj:12,fart:6.2,hopp:1.0,nara:0,feg:1},
 {namn:'liten',hp:1,s:.54,gel:1,min:0,stj:1,fart:5.6,hopp:.8,nara:3.4,ryck:7},
 {namn:'sköld',hp:4,s:1.08,gel:2,min:1,stj:5,fart:3.0,hopp:.35,nara:9,ryck:9.4,skold:1},
 {namn:'propp',hp:3,s:1.35,bred:1.7,gel:1,min:0,stj:7,fart:0,hopp:0,nara:0,propp:1}];
/* Lägen. Namnen är desamma som klippen från Blender ska ha: sov, vakna, ga, hopp, traff, radd, attack, dod.
   vackt (träffad i sömnen: far upp och blir arg), vila (står och tittar), yr (snurrig), gomd (i busken), bubbla (i en såpbubbla) och kladd (tårta i ansiktet, ser ingenting) finns bara här. */
export const LAGE=['sov','vakna','ga','hopp','traff','radd','attack','dod','vila','yr','gomd','bubbla','kladd','vackt'];
// vilket klipp i rorelser.js som hör till läget
const klippFor=m=>{const l=m.lage,T=m.T,svag=m.hp<=1&&m.max>2;if(l=='vila')return svag?'galedsen':T.min==1||m.bet=='vakt'?'vakt':'vila';if(l=='ga')return T.feg?'gafeg':svag?'galedsen':'ga';if(l=='attack')return m.sats?'sats':'attack';return l=='hopp'?'ga':l};
/* Så ser varje läge ut tills de riktiga klippen finns. m.lt är tiden i läget.
   Svaret är tillägg ovanpå fjädringen: q = ihoptryckt (minus) eller utdragen (plus), y = lyft, rx = framåt, rz = åt sidan, sx = darr i sidled.
   När Blender-klippen kommer byts raden för läget mot klippet med samma namn (träffens riktning finns i m.lutH). */
const RORELSE={
 sov:m=>({q:-.16+.07*Math.sin(m.lt*2.1+m.ph),rx:.10,rz:.07*Math.sin(m.lt*1.05+m.ph)}),
 gomd:m=>({q:-.2}),
 vakna:m=>{const k=cl((m.lt-.16)/.5,0,1);return{q:.34*Math.sin(k*Math.PI)-.1*Math.sin(k*TAU),y:Math.sin(k*Math.PI)*.75,rx:-.22*Math.sin(k*Math.PI)}},
 vackt:m=>{const t=m.lt,k=cl((t-.10)/.46,0,1),n=cl((t-.56)/.5,0,1);return{q:t<.10?-.34*t/.10:k<1?.30*Math.sin(k*Math.PI)-.34*(1-k)**4:-.26*Math.exp(-n*7)*Math.cos(n*16),y:4*k*(1-k)*1.25,rx:-.26*Math.sin(k*Math.PI)+.14*Math.sin(Math.min(1,n*1.6)*Math.PI),sx:n>0?.05*Math.sin(t*64)*(1-n):0}},
 vila:m=>({q:.045*Math.sin(m.lt*3+m.ph),rz:.05*Math.sin(m.lt*1.4+m.ph)}),
 ga:m=>({q:m.luft?cl(m.vy*.03,-.14,.2):m.hop<.2?-.22*(1-m.hop/.2):0,rx:m.luft?cl(-m.vy*.03,-.2,.2):0}),
 hopp:m=>({q:cl(m.vy*.03,-.14,.24),rx:cl(-m.vy*.035,-.25,.3)}),
 traff:m=>({q:0,sx:.05*Math.sin(m.lt*70)*(1-m.lt/.3)}),
 radd:m=>({q:-.08+(m.luft?.12:0),sx:.045*Math.sin(m.lt*52),rx:-.12}),
 attack:m=>m.sats?{q:-.34*cl(m.lt/.35,0,1),rx:-.30*cl(m.lt/.35,0,1),sx:m.lt>.3?.035*Math.sin(m.lt*60):0}:{q:.16,rx:.34},
 yr:m=>({q:-.08+.05*Math.sin(m.lt*6),rz:.24*Math.sin(m.lt*5),rx:.14*Math.cos(m.lt*5)}),
 bubbla:m=>({q:.03*Math.sin(m.lt*8),rx:Math.sin(m.lt*3)*.5,rz:Math.cos(m.lt*2.4)*.35}),
 kladd:m=>({q:m.luft?.1:-.05+.05*Math.sin(m.lt*11),rz:.20*Math.sin(m.lt*7),rx:-.10+.08*Math.sin(m.lt*13)}),
 dod:()=>({q:0})};
// ---------- sakerna de har på sig ----------
let G={};const phy=o=>new THREE.MeshPhysicalMaterial(o);
const sak=(k,f)=>G[k]||(G[k]=f());
export const delatMonster=g=>Object.values(G).includes(g);
const mossa=()=>sak('mossa',()=>{const L=[],n=7;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,r=.62*(1-a)+.05,q=.62*(1-b)+.05;L.push(tint(new THREE.CylinderGeometry(q,r,.20,18,1,true).rotateZ(-a*.9).translate(a*a*.62,.12+i*.165-a*a*.25,0),i%2?'#ffffff':'#3f7fe8'))}L.push(tint(new THREE.TorusGeometry(.62,.13,10,26).rotateX(Math.PI/2),'#ffffff'),tint(new THREE.SphereGeometry(.17,14,10).translate(.72,.98,0),'#ffc21a'));return mergeGeometries(L)});
const gryta=()=>sak('gryta',()=>mergeGeometries([tint(new THREE.SphereGeometry(.80,24,12,0,TAU,0,Math.PI/2).scale(1,.82,1),'#8fa3b5'),tint(new THREE.TorusGeometry(.80,.075,10,30).rotateX(Math.PI/2),'#dfe8f0'),tint(new THREE.CylinderGeometry(.055,.055,.5,8).translate(0,.85,0),'#dfe8f0'),tint(new THREE.SphereGeometry(.15,12,10).translate(0,1.12,0),'#ff2f55')]));
const strut=()=>sak('strut',()=>mergeGeometries([tint(new THREE.ConeGeometry(.52,1.0,20).translate(0,.5,0),'#e0a050'),tint(new THREE.TorusGeometry(.50,.10,10,26).rotateX(Math.PI/2),'#fff4dd'),...[.25,.5].map(y=>tint(new THREE.TorusGeometry(.52*(1-y)+.01,.025,6,22).rotateX(Math.PI/2).translate(0,y,0),'#a8682c'))]));
const kaka=()=>sak('kaka',()=>{const L=[tint(new THREE.CylinderGeometry(1.0,1.0,.22,32).rotateX(Math.PI/2),'#d9954e'),tint(new THREE.TorusGeometry(1.0,.13,10,36),'#b8712f')];[[.0,.05],[.45,.35],[-.5,.4],[-.35,-.45],[.5,-.35],[.05,.68],[.02,-.72],[-.72,-.05],[.74,.02]].forEach(([x,y],i)=>L.push(tint(new THREE.SphereGeometry(.13,10,8).scale(1,1,.6).translate(x,y,.13),i%3?'#4a230f':'#ff4f9a')));return mergeGeometries(L)});
// grädden som hamnar i ansiktet, med ett körsbär
// Den är formad efter ansiktet och ligger utsmetad i virvlar som rinner. torkad: samma grädde när ögonen har torkats fram
let graddM=null;const GM=()=>graddM||(graddM=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.58,clearcoat:.22,clearcoatRoughness:.5,emissive:0xffe6c4,emissiveIntensity:.05}));
const jordgubbe=(x,y,z,s,rz)=>{const L=[],b=new THREE.SphereGeometry(.13,14,12),p=b.attributes.position;for(let i=0;i<p.count;i++){const q=p.getY(i)/.13,k=q<0?1+.42*q:1-.12*q;p.setXYZ(i,p.getX(i)*k,p.getY(i)*1.25,p.getZ(i)*k)}b.computeVertexNormals();L.push(tint(b,'#e01226'));
 for(let i=0;i<10;i++){const a=i*2.4,h=.09-.022*i,r=.128*(h<0?1+.42*h/.13*.8:1);L.push(tint(new THREE.SphereGeometry(.012,5,4).scale(1,1.5,1).translate(Math.cos(a)*r,h,Math.sin(a)*r),'#ffd98a'))}
 for(let i=0;i<5;i++)L.push(tint(new THREE.ConeGeometry(.035,.13,5).scale(1,1,.4).rotateX(1.25).translate(0,.165,.055).rotateY(i*TAU/5),'#3f9c33'));return L.map(g=>g.rotateX(.55).rotateZ(rz).scale(s,s,s).translate(x,y,z))};
const botten=(a0,a1)=>{const L=[tint(new THREE.LatheGeometry([[.40,-.05],[.52,-.04],[.62,.06],[.68,.16],[.62,.20],[.55,.14],[.42,.03],[.40,-.05]].map(q=>new THREE.Vector2(...q)),Math.ceil((a1-a0)*7),a0,a1-a0),'#cf8f48')],n=Math.round((a1-a0)*3.4);for(let i=0;i<=n;i++){const a=a0+(a1-a0)*i/n;L.push(tint(new THREE.SphereGeometry(.085,9,7).translate(Math.sin(a)*.65,.18,Math.cos(a)*.65),'#dba05a'))}return L};
const gradde=(sort,torkad)=>sak('gradde'+sort+(torkad?1:0),()=>{const D=GRADDE[sort],z=torkad&&D.o||D.z,g=new THREE.BufferGeometry(),P=new Float32Array(z.length*3);z.forEach((q,i)=>P.set([D.xy[i*2]/1e3,D.xy[i*2+1]/1e3,q/1e3],i*3));g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(GRADDE.f);g.computeVertexNormals();
 tint(g,'#fff3dc');{const c=g.attributes.color.array;for(let i=0;i<c.length;i++)c[i]*=1.22}const L=[g],F=n=>D.n[n].map(q=>q/1e3);const J=(n,s,r)=>{const[x,y,q]=F(n);L.push(...jordgubbe(x,y,q+.07,s,r))},B=(n,a,b,r)=>{const[x,y,q]=F(n);for(const h of botten(a,b))L.push(h.translate(0,0,-.60).rotateX(1.15).rotateZ(r).translate(x,y,q+.03))};if(!torkad)J(0,1.25,.3);J(1,1.05,.9);J(2,.95,-.5);B(3,-.55,.55,-.7);B(4,-.35,.4,.8);return mergeGeometries(L.map(q=>{q.deleteAttribute('uv');return q}))});
// hela tårtan, sedd underifrån: den sitter kvar i ansiktet en stund innan den glider av
const formen=()=>sak('formen',()=>mergeGeometries([...botten(0,TAU),tint(new THREE.CylinderGeometry(.53,.44,.07,30).translate(0,-.03,0),'#c98a45'),tint(new THREE.TorusGeometry(.30,.022,6,26).rotateX(Math.PI/2).translate(0,-.068,0),'#a96c30')].map(g=>(g=g.index?g:g,g.deleteAttribute('uv'),g))).rotateX(-Math.PI/2).scale(1.12,1.12,1.12));
export const graddeMesh=(sort='kung')=>{const q=new THREE.Mesh(gradde(sort),GM());q.castShadow=true;return q};
/* tårtans gång: 0-0,45 sitter hela tårtan kvar, sedan glider den av. Vid 1,95 är ögonen framtorkade, vid 3,6 är det mesta borta */
const TORKAD=1.95;function tartan(w,m){const u=m.u,t=m.lt,g=u.gr,f=u.form,n=t<TORKAD?0:1;if(u.grn!==n){if(n&&u.grn===0){w.bst(m.x+Math.sin(m.h)*m.s,m.y+m.s*1.2,m.z+Math.cos(m.h)*m.s,16,5,[[1,.96,.88],[1,.9,.78]],.24,0,10);sfx.plop?.({g:.35})}u.grn=n;g.geometry=gradde('monster',n)}
 // grädden landar med en smäll, och sjunker lite när den rinner
 const s=t<.16?.72+.40*Math.sin(t/.16*1.9):1.0+.10*Math.exp(-(t-.16)*7)*Math.cos((t-.16)*30);g.scale.set(s,s,1);g.position.set(0,1.1*(1-s)-.05*Math.min(1,t/3),0);
 const k=Math.max(0,t-.45);f.visible=k<.75;if(f.visible){f.position.set(.03*Math.sin(t*50)*Math.max(0,1-t*4),1.10-.35*k-3.6*k*k,1.42+.30*k+.35*k*k);f.rotation.set(-.05+1.9*k*k*1.6,0,.12+.5*k)}}
const yrG=()=>sak('yr',()=>mergeGeometries([0,1,2,3].map(i=>{const a=i*TAU/4,s=new THREE.Shape();for(let k=0;k<10;k++){const b=k*Math.PI/5+Math.PI/2,q=k%2?.10:.20;k?s.lineTo(Math.cos(b)*q,Math.sin(b)*q):s.moveTo(Math.cos(b)*q,Math.sin(b)*q)}return tint(new THREE.ExtrudeGeometry(s,{depth:.06,bevelEnabled:false}).rotateY(a).translate(Math.sin(a)*.95,0,Math.cos(a)*.95),i%2?'#ffffff':'#ffd23a')})));
let yrM=null;export function yrStjarnor(){const o=new THREE.Mesh(yrG(),yrM||(yrM=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide,color:0xdddddd})));o.visible=false;return o}

// ---------- skapa ----------
export function nytt(w,{id,ty,x,z,bet,y}){gradde('monster');gradde('monster',1);formen();/* görs en gång, så att första tårtan inte hackar */const T=TYPER[ty],c=T.gel<0?'#ffc21a':w.O.gel[T.gel],o=gelemonster(w.M,c),u=o.userData;if(T.gel<0)u.m.metalness=.5
 const satt=(g,px,py,s=1)=>{const q=new THREE.Mesh(g,FM());q.position.set(px,py,0);q.scale.setScalar(s);q.castShadow=true;u.fig.fast('topp',q);return q};
 if(bet=='sov')u.mossa=satt(mossa(),0,1.93,1);else if(T.kastar)u.hatt=satt(strut(),0,1.93,1);else if(bet=='vakt'&&!T.skold)u.hatt=satt(gryta(),0,1.72,1.02);
 if(T.skold){const g=u.skold=new THREE.Group(),k=new THREE.Mesh(kaka(),new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.5,clearcoat:.4}));k.castShadow=true;g.add(k);g.scale.setScalar(1.12);o.add(g)}
 u.yr=yrStjarnor();u.yr.position.y=2.5;o.add(u.yr);
 const hj=u.hj=skylt(hjartan(T.hp,T.hp),.62);hj.visible=false;w.root.add(hj);
 const m={id,ty,T,o,u,c,bet,s:T.s,r:T.s*1.05,hp:T.hp,max:T.hp,x,z,y:y??w.led.H(x,z),x0:x,z0:z,h:0,lage:'',lt:0,q:0,vq:0,lut:0,vlut:0,lutH:0,fl:0,kx:0,kz:0,vy:0,hx:0,hz:0,hop:.3,luft:false,cd:1,ph:R()*6,storlek:1,vis:0,puls:0,sb:0,trog:0,lurT:0,frost:0,hp0:T.hp};
 const g=w.led.at(w.led.near(x,z).s-5);m.h=Math.atan2(g.x-x,g.z-z);o.position.set(x,m.y,z);w.root.add(o);byt(w,m,bet=='sov'?'sov':bet=='gomd'?'gomd':'vila',true);if(bet=='gomd')o.visible=false;return m}
export function bort(w,m){w.root.remove(m.o,m.u.hj);m.u.m.dispose();m.u.fig.slapp();m.u.hj.material.dispose()}

// ---------- byta läge. Körs på båda paddorna, så allt som syns och hörs när läget byts hör hemma här ----------
export function byt(w,m,l,tyst){const f=m.lage;if(f===l&&l!='traff'&&l!='attack')return;m.lage=l;m.lt=0;m.sats=l=='attack';const T=m.T;m.u.fig.spela(klippFor(m),{om:l=='traff',mjuk:tyst?.001:undefined});m.u.yr.visible=l=='yr';if(l=='kladd'&&!m.u.gr){m.u.fig.fast('mitt',m.u.gr=graddeMesh('monster'),m.u.form=new THREE.Mesh(formen(),GM()));m.u.form.castShadow=true};if(m.u.gr){m.u.gr.visible=m.u.form.visible=l=='kladd';m.u.grn=-1;if(l=='kladd')tartan(w,m)}
 if(tyst)return;
 if(f=='gomd'){m.o.visible=true;sfx.plop();w.bst(m.x,m.y+1,m.z,26,6,[[.25,.55,.15],[.4,.75,.2],rgb(m.c,1.2)],.3,1,7);const b=w.buskar.find(q=>q.i===m.id-1);if(b)b.sk=1.2}
 if(m.u.mossa&&l!='sov'&&l!='bubbla'){w.slang(m.u.mossa,m,l=='vackt'?m.lutH:m.h+Math.PI);m.u.mossa=null}
 if(l=='vakna'||l=='vackt'){m.vis=4;if(l=='vakna')m.vq=6;m.skrek=0;w.visaBubbla(m,['utrop'],l=='vackt'?1.1:.8,l=='vackt'?1.05:.8);sfx.boing({g:.45,r:l=='vackt'?1.55:1.3})}
 if(l=='attack'&&!T.kastar)sfx.whiz({g:.25,r:.6});if(l=='yr'){sfx.boing({g:.5,r:.6})}
 if(l=='radd'){sfx.boing({g:.3,r:1.7})}}

// ---------- tänka (bara värden) ----------
const mot=(m,x,z)=>Math.atan2(x-m.x,z-m.z);
const vand=(m,h,dt,k=7)=>{m.h+=ang(h-m.h)*Math.min(1,dt*k)};
// ett skutt i riktning a. Hoppet sköts sedan av fysiken i steg()
function skutt(w,m,a,fart,hojd){m.luft=true;m.vy=Math.sqrt(2*w.G*hojd);m.hx=Math.sin(a)*fart;m.hz=Math.cos(a)*fart;m.vq=4}
/* Hur många som får jaga samma spelare innan de som sover ligger kvar. Den som har det svårt möter en i taget, och är man två orkar man en till */
export const JAGAR=['ga','attack','traff','vakna','vackt','yr','radd','kladd'];
const jagar=(w,p,m)=>w.mon.filter(o=>o!==m&&!o.dod&&!o.T.feg&&!o.T.propp&&JAGAR.includes(o.lage)&&Math.hypot(o.x-p.x,o.z-p.z)<13).length;
const plats=(w,p,m)=>jagar(w,p,m)<((p.hn||0)>.4?1:2)+(w.sp.filter(q=>!q.borta&&Math.hypot(q.x-p.x,q.z-p.z)<14).length>1?1:0);
// den som vaknar ropar på dem som sover bredvid. De vaknar en i taget, och de ropar inte vidare
function ropa(w,m,n){const l=w.mon.filter(o=>o!==m&&!o.dod&&o.lage=='sov'&&!o.T.feg&&o.vT==null&&Math.hypot(o.x-m.x,o.z-m.z)<9.5).sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z));l.slice(0,n).forEach((o,i)=>{o.vT=.5+i*1.3;o.ropad=1})}
const TANK={
 // vaknar när någon kommer nära, eller när en kompis ropar. Är det redan flera som jagar ligger den kvar tills det är dess tur
 sov(w,m,dt,p,d){if(Math.abs(p.y-m.y)>=4)return;if(m.vT!=null&&(m.vT-=dt)<0){if(d>20)m.vT=null;else if(plats(w,p,m)){byt(w,m,'vakna');return}}
  if(d<4.5||!m.T.feg&&d<9.5&&w.t>(w.vakT||0)&&plats(w,p,m)){w.vakT=w.t+1.2;byt(w,m,'vakna')}},
 // skjuten i sömnen: far rakt upp, vänder sig i luften mot den som sköt, landar och morrar. Först sedan går den att skada
 vackt(w,m,dt,p){if(m.lt>.12)vand(m,mot(m,p.x,p.z),dt,11);if(m.lt>1.12){const n=jagar(w,p,m);m.cd=.7+.8*n;byt(w,m,plats(w,p,m)?'ga':'yr')}},
 gomd(w,m,dt,p,d){const b=w.buskar.find(q=>q.i===m.id-1);if(d<12&&b&&(m.sb-=dt)<0){m.sb=.7+R()*.8;b.sk=.5}if(d<6.2)byt(w,m,'vakna')},
 vakna(w,m,dt,p){vand(m,mot(m,p.x,p.z),dt,9);if(m.lt>.85)byt(w,m,'ga')},
 vila(w,m,dt,p,d){if(m.T.propp){vand(m,mot(m,p.x,p.z),dt,3);if(d>12)m.nara=0;else m.nara=(m.nara||0)+dt;return}
  if(d<(m.T.kastar?17:12)&&Math.abs(p.y-m.y)<5){byt(w,m,'vakna');return}
  // går vakt i en liten ring runt sin plats
  m.hop-=dt;if(!m.luft){const g=m.x0+Math.sin(m.ph)*2.2,k=m.z0+Math.cos(m.ph)*2.2;vand(m,mot(m,g,k),dt,3);if(m.hop<0){m.hop=1.1+R();if(Math.hypot(g-m.x,k-m.z)<1.2)m.ph+=2.2;else skutt(w,m,mot(m,g,k),2.2,.35)}}},
 ga(w,m,dt,p,d){m.cd-=dt*(1.15-.6*(p.hn||0))/* den som har det svårt får lite mer tid på sig */;const T=m.T,a=mot(m,p.x,p.z);if(d>30&&!T.feg){m.hp=Math.max(m.hp,1);byt(w,m,'vila');return}
  if(m.luft){vand(m,T.feg?Math.atan2(m.hx,m.hz):a,dt,T.skold?1.5:7);return}m.hop-=dt;
  if(T.feg){if(m.hop<0){m.hop=.1+R()*.15;let b=a+Math.PI+Math.sin(m.lt*2+m.ph)*.8;const n=w.led.near(m.x,m.z);if(n.sd>-2.5)b=mot(m,n.px,n.pz)+Math.sin(m.lt*3)*.9;if(d<16)skutt(w,m,b,T.fart,T.hopp);else m.hop=.5}return}
  vand(m,a,dt,T.skold?1.5:7);
  if(d<T.nara&&m.cd<0&&(!T.skold||Math.abs(ang(a-m.h))<.35)){byt(w,m,'attack');return}
  if(m.hop<0){m.hop=(T.kastar?.7:.34)+R()*.35;let b=a+Math.sin(m.lt*1.3+m.ph)*.4;if(T.kastar)b=d<8?a+Math.PI:d>14?a:a+1.5;skutt(w,m,T.skold?m.h:b,T.fart*(m.hp<=1&&m.max>2?.8:1),T.hopp)}},
 traff(w,m){if(m.lt>.3)byt(w,m,m.T.propp?'vila':m.hp<=1&&m.max>2&&!m.varRadd?(m.varRadd=1,'radd'):'ga')},
 // ett hjärta kvar: det flyr en stund innan det vågar igen
 radd(w,m,dt,p){const a=mot(m,p.x,p.z)+Math.PI;if(!m.luft){vand(m,a,dt,9);m.hop-=dt;if(m.hop<0){m.hop=.08;skutt(w,m,a+Math.sin(m.lt*4)*.5,m.T.fart*1.15,.5)}}if(m.lt>1.8){m.cd=1.2;byt(w,m,'ga')}},
 attack(w,m,dt,p,d){const T=m.T;if(m.sats){vand(m,mot(m,p.x,p.z),dt,T.skold?2:8);if(m.lt>(T.skold?.65:.55)){m.sats=false;m.lt=0;if(T.kastar){w.kasta(m,p);m.cd=2.4+R()*1.2;m.hop=.5;byt(w,m,'ga');u_kast(m);m.vq=6;return}if(T.skold){m.hx=Math.sin(m.h)*T.ryck;m.hz=Math.cos(m.h)*T.ryck}else{const v=Math.min(T.ryck,Math.max(3,d*1.5));skutt(w,m,mot(m,p.x,p.z),v,1.5)}}}
  else if(T.skold){m.x+=m.hx*dt;m.z+=m.hz*dt;if(m.lt>.95){m.cd=1.5;byt(w,m,'yr')}}
  else if(!m.luft){m.cd=1.5+R()*.8;m.hop=.75;byt(w,m,'ga');m.vq=-6}},
 yr(w,m){if(m.lt>2.3)byt(w,m,'ga')},
 // tårta i ansiktet: det ser ingenting och skuttar omkring på måfå
 kladd(w,m,dt){if(!m.luft){m.hop-=dt;if(m.hop<0){m.hop=.15+R()*.3;m.hx0=(m.hx0??m.h)+(R()-.5)*3.4;skutt(w,m,m.hx0,2.6,.4)}vand(m,m.hx0??m.h,dt,6)}if(m.lt>3.6){m.cd=1;byt(w,m,'ga')}},
 // bubblan svävar i hopphöjd: hoppa på den och man studsar högt, annars spricker den till slut
 bubbla(w,m,dt){m.y+=(w.led.H(m.x,m.z)+.55+Math.sin(m.lt*2.4)*.18-m.y)*Math.min(1,dt*2.2);if(m.lt>7){sfx.pop();w.dor(m,m.bp)}},
 dod(){}};
// de första ögonblicken efter att ha blivit väckt tål den allt, så att tre raketer på en gång inte tar den i sömnen.
// Detsamma gäller den som just håller på att vakna av sig själv när någon hoppar på den
export const nyvackt=m=>m.lt<.6&&(m.lage=='vackt'||m.lage=='vakna'&&m.bet=='sov');
const u_kast=m=>m.u.fig.spela('kast');
export function tank(w,m,dt){const x0=m.x,z0=m.z;let[p,d]=w.narmast(m);m.trog-=dt*2/* dt är halverad medan den är seg */;if((m.lurT-=dt)>0&&m.lage!='sov'){p=m.lur;d=Math.hypot(p.x-m.x,p.z-m.z)}m.lt+=dt;TANK[m.lage](w,m,dt,p,d);if(m.dod||m.lage=='bubbla')return;
 if((m.lage=='vackt'||m.lage=='vakna')&&!m.skrek&&m.lt>.62){m.skrek=1;if(!m.ropad)ropa(w,m,m.lage=='vackt'?2:1)}
 if(m.kx||m.kz){m.x+=m.kx*dt;m.z+=m.kz*dt;const f=1-Math.min(1,dt*7);m.kx*=f;m.kz*=f}
 const g=w.mark(m.x,m.z,m.y);if(m.luft){m.vy-=w.G*dt;m.y+=m.vy*dt;m.x+=m.hx*dt;m.z+=m.hz*dt;if(m.y<=g&&m.vy<=0){m.y=g;m.luft=false;m.vq=-5;if(m.s>1.2){w.bst(m.x,g+.1,m.z,8,4,[rgb(m.c,1.2)],.3,0,4);sfx.squash({g:.3})}}}else if(m.lage!='sov'||Math.abs(m.y-g)>.02)m.y+=(g-m.y)*Math.min(1,dt*18);
 if(m.T.propp)return;for(const o of w.mon)if(o!==m&&!o.dod&&o.lage!='gomd'&&m.lage!='gomd'){const dx=m.x-o.x,dz=m.z-o.z,q=Math.hypot(dx,dz)||.01,r=(m.r+o.r)*.95;if(q<r){m.x+=dx/q*(r-q)*.5;m.z+=dz/q*(r-q)*.5}}if(m.lage!='sov'&&m.lage!='gomd')w.knuff(m,m.r*.9);if(w.vag)w.vag.monster(m,x0,z0)}

// ---------- rita ----------
// landningen efter att ha blivit väckt: marken dammar och det ryker ur öronen
function arg(w,m,dt){const x=w.C.x+m.x,y=w.C.y+m.y,z=w.C.z+m.z,s=m.s;if(m.lt>.56&&!m.dunk){m.dunk=1;w.bst(m.x,m.y+.1,m.z,12,4,w.lyktor?[[.9,.96,1.1]]:[[.92,.88,.78],rgb(m.c,1.2)],.32,0,4);sfx.squash({g:.35})}else if(m.lt<.56)m.dunk=0;
 if(m.lt>.62&&m.lt<1.05&&(m.rok=(m.rok||0)-dt)<0){m.rok=.045;const c=Math.cos(m.h),i=Math.sin(m.h);for(const e of[-1,1])w.P.add(x+c*e*s*.95,y+s*1.75,z-i*e*s*.95,c*e*2.6,1.5,-i*e*2.6,.5,.26*s+.08,1.05,1.05,1.1,.75,-1,0)}}
const FROST=new THREE.Color('#cfeeff'),up=new THREE.Vector3(0,1,0),qA=new THREE.Quaternion(),qB=new THREE.Quaternion(),ax=new THREE.Vector3(),eu=new THREE.Euler();
export function rita(w,m,dt,nara){const u=m.u,o=m.o;m.fl*=1-Math.min(1,dt*8);m.vis-=dt;/* seg av en väns snöboll: frostig och blek */if(m.trog>0||m.frost>.01){if(!w.vard)m.trog-=dt;m.frost+=((m.trog>0?1:0)-m.frost)*Math.min(1,dt*6);u.m.color.set(m.c).lerp(FROST,.6*m.frost);if(m.trog>0&&R()<dt*14)w.P.add(w.C.x+m.x+(R()-.5)*m.s*2,w.C.y+m.y+m.s*(1+R()),w.C.z+m.z+(R()-.5)*m.s*2,0,-.4,0,.8,.22,.95,1,1.15,.8,0,0)}m.puls*=1-Math.min(1,dt*7);if(m.lage=='gomd'){u.hj.visible=false;return}
 o.visible=nara<95;m.vq+=(-m.q*170-m.vq*9)*dt;m.q=cl(m.q+m.vq*dt,-.5,.55);m.vlut+=(-m.lut*130-m.vlut*9)*dt;m.lut=cl(m.lut+m.vlut*dt,-.7,.7);
 u.m.emissiveIntensity=.08+m.fl*2.4+(m.T.gel<0?.25+.15*Math.sin(w.t*8):0)+(m.lage=='attack'&&m.sats?.35+.35*Math.sin(m.lt*26):0);
 // det krymper lite för varje hjärta det tappar
 m.storlek+=((.78+.22*m.hp/m.max)-m.storlek)*Math.min(1,dt*7);const k=RORELSE[m.lage](m),s=m.s*m.storlek,q=cl(m.q+(k.q||0),-.55,.6);
 const sx=(k.sx||0)*m.s,ch=Math.cos(m.h),sh=Math.sin(m.h);o.position.set(m.x+ch*sx,m.y+(k.y||0),m.z-sh*sx);qA.setFromEuler(eu.set(k.rx||0,m.h,k.rz||0,'YXZ'));ax.set(Math.cos(m.lutH),0,-Math.sin(m.lutH));o.quaternion.copy(qB.setFromAxisAngle(ax,m.lut)).multiply(qA);o.scale.set(s*(1-q*.55)*(m.T.bred||1),s*(1+q),s*(1-q*.55));
 if(o.visible){/* ser på den närmaste, och rör sig glesare långt bort */const f=u.fig,kn=klippFor(m);if(f.regi.namn!=kn&&f.regi.namn!='kast'&&!(f.regi.namn=='vakna'||f.regi.namn=='traff'))f.spela(kn);m.ack=(m.ack||0)+dt;const L=m.lage;if(L=='sov'||L=='yr'||L=='kladd'||L=='vackt'&&m.lt<.3||L=='gomd'||nara>18)f.mot(0,0);else{const p=w.narmast(m)[0],v=ang(mot(m,p.x,p.z)-m.h-(L=='radd'&&m.lt<.5?Math.PI:0));f.mot(Math.abs(v)<1.6?v:0,Math.atan2(p.y+1-m.y-m.s,Math.max(1,nara)))}if(nara<13||m.ack>(nara<30?.030:.066)){f.steg(m.ack);m.ack=0}if(L=='kladd'&&u.gr)tartan(w,m)}
 if(u.yr.visible)u.yr.rotation.y=m.lt*4;
 if(u.skold&&m.utan){w.slang(u.skold,m);u.skold=null;w.bst(m.x,m.y+m.s,m.z,30,9,[[.75,.45,.2],[.95,.65,.35],[.3,.14,.06]],.32,0,9);sfx.wood({g:.8});sfx.bang({g:.3})}
 if(u.skold){const ner=m.lage=='yr'||m.lage=='sov'?1:m.lage=='attack'&&m.sats?-.35:0;m.sk=(m.sk||0)+(ner-(m.sk||0))*Math.min(1,dt*9);u.skold.position.set((m.sk>0?m.sk*1.2:0),.95-Math.max(0,m.sk)*.72,1.35+m.sk*.1-(m.stot=(m.stot||0)*(1-Math.min(1,dt*10)))*.4);u.skold.rotation.set(-Math.max(0,m.sk)*1.35+Math.sin(w.t*40)*m.stot*.25,0,0)}
 if(m.lage=='bubbla'){if(!u.bo){u.bo=w.M.make('bubble');u.bo.scale.setScalar(1.75);u.bo.position.y=1;o.add(u.bo)}}else if(u.bo){o.remove(u.bo);u.bo=null}
 if(m.lage=='vackt')arg(w,m,dt);
 // den som sover märker att någon är på väg: rycker till lite då och då
 if(m.lage=='sov'&&nara<14&&(m.ryT=(m.ryT??R())-dt)<0){m.ryT=1.1+R()*1.2;m.vq+=2.6;m.vlut+=R()<.5?1.6:-1.6}
 if(m.lage=='sov'&&nara<32&&(m.zz=(m.zz||0)-dt)<0){m.zz=1.7;w.visaBubbla(m,['zzz'],1.5,.62,true)}
 if(m.T.gel<0&&R()<dt*20)w.P.add(w.C.x+m.x+R()-.5,w.C.y+m.y+R(),w.C.z+m.z+R()-.5,0,1.2,0,.6,.16,2.4,1.7,.4,1,2,0);
 // hjärtana syns när monstret är vaket och nära, och hoppar till vid träff
 const h=u.hj,syns=!m.dod&&m.lage!='sov'&&m.lage!='bubbla'&&(m.vis>0||nara<15);h.visible=syns;if(syns){if(m.hp0!==m.hp){m.hp0=m.hp;const t=hjartan(Math.max(0,Math.ceil(m.hp)),m.max);h.material.map=t;m.puls=1}const b=.62*(1+m.puls*.55);h.scale.set(b*m.max,b,1);h.position.set(m.x,m.y+(k.y||0)+s*2*(1+q)+(u.hatt?.95*s:.0)+.62,m.z)}}
