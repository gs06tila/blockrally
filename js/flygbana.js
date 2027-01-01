// Flygturen till månen: sträckan, stenarna, asteroiden med tunneln och landningsplatsen.
// Allt under flygturen räknas längs banan: s är meter framåt, x meter åt höger på skärmen och y meter uppåt. ram(s) gör om det till världen.
// Då kan tunneln svänga hur den vill utan att styrning, skott och krockar behöver veta om det.
import * as THREE from 'three';
import * as RY from './rymden.js';
export const mj=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},fro=s=>()=>(s=s*16807%2147483647)/2147483647;
/* var de fyra delarna börjar. Farten stiger hela vägen */
export const DEL={falt:0,kung:1010,hal:2090,ut:2990,mark:3540},FART=s=>30+9*mj(250,1000,s)+3*mj(DEL.hal-100,DEL.hal+150,s);
const S0=-160,DS=2,SLUT=DEL.mark+260,HALR=17,YK=.9/* tunneln är lite lägre än den är bred */;
/* här är tunneln trång: så långt från mitten når skeppets mitt */
export const TRANG=10.4;
export const iHal=s=>s>DEL.hal+6&&s<DEL.ut-4;
/* så långt åt sidan och uppåt kan man flyga */
export const gransX=s=>18-7.6*mj(DEL.hal-130,DEL.hal-10,s)+4*mj(DEL.ut,DEL.ut+80,s),gransY=s=>10.5-2*mj(DEL.hal-130,DEL.hal-10,s);
/* kungens spår genom stenarna: den vägen är alltid fri */
/* små mjuka svängar först, större längre fram. Mest i sidled: höjden sköter skeppet nästan själv */
const AMP=s=>(3*mj(40,200,s)+3*mj(250,650,s)+3*mj(650,1000,s))*(1-.5*mj(DEL.hal-160,DEL.hal-20,s))*(1-mj(DEL.ut+20,DEL.ut+190,s));
/* fil: med två spelare har var och en sitt eget spår, på var sin sida (-1 och 1). I tunneln går de ihop till ett */
export const FIL=8.5,filX=(s,f)=>f*FIL*(mj(-40,40,s)*(1-mj(DEL.hal-230,DEL.hal-90,s))+mj(DEL.ut+15,DEL.ut+120,s));
export const spar=(s,f=0)=>{const a=AMP(s)*(f&&!(s>DEL.hal-120)?.62:1);return[a*Math.sin(s*.026+.6+(f>0?.9:0))+(f?filX(s,f):0),a*.26*Math.sin(s*.019+2+(f>0?1.4:0))*(f?1.25:1)]};
const svang=s=>{const u=s-DEL.hal,e=mj(50,170,u)*(1-mj(DEL.ut-230,DEL.ut-60,s));return .06*Math.sin(s*.011)*mj(150,400,s)*(1-mj(DEL.hal-300,DEL.hal-60,s))+e*.50*Math.sin(u/330*6.283)},
 lutar=s=>{const u=s-DEL.hal,e=mj(50,170,u)*(1-mj(DEL.ut-260,DEL.ut-110,s));return .05*Math.sin(s*.008)*mj(200,500,s)*(1-mj(DEL.hal-300,DEL.hal-60,s))+e*.28*Math.sin(u/250*6.283+.8)-.43*mj(DEL.ut-200,DEL.ut-30,s)*(1-mj(DEL.mark-170,DEL.mark-6,s))};
const LX=72,LZ=-75;
export class Bana{
 constructor(R){this.R=R;const n=this.n=Math.ceil((SLUT-S0)/DS),P=this.P=new Float32Array((n+1)*3),Q=this.Q=new Float32Array((n+1)*2);let x=0,y=0,z=S0;for(let i=0;i<=n;i++){const s=S0+i*DS,a=svang(s),b=lutar(s);P.set([x,y,z],i*3);Q.set([a,b],i*2);const c=Math.cos(b);x-=Math.sin(a)*c*DS;y+=Math.sin(b)*DS;z+=Math.cos(a)*c*DS}
  /* månens yta läggs så att banan når marken vid landningsplatsen. Just här är det jämnt på båda sidor, så att vingarna går fria */const m=this.ram(DEL.mark);this.mx=m.p.x-LX;this.mz=m.p.z-LZ;this.my=m.p.y-RY.hojd(R,LX,LZ)-1.1}
 /* p: platsen, h: höger på skärmen, u: uppåt, f: framåt, q: vridningen */
 ram(s,o=this.r_||(this.r_=this.nyRam())){const t=Math.min(this.n-1.001,Math.max(0,(s-S0)/DS)),i=t|0,k=t-i,P=this.P,Q=this.Q,j=i*3;o.p.set(P[j]+(P[j+3]-P[j])*k,P[j+1]+(P[j+4]-P[j+1])*k,P[j+2]+(P[j+5]-P[j+2])*k);const a=Q[i*2]+(Q[i*2+2]-Q[i*2])*k,b=Q[i*2+1]+(Q[i*2+3]-Q[i*2+1])*k;o.e.set(-b,-a,0);o.q.setFromEuler(o.e);o.h.set(-1,0,0).applyQuaternion(o.q);o.u.set(0,1,0).applyQuaternion(o.q);o.f.set(0,0,1).applyQuaternion(o.q);return o}
 nyRam(){const V=()=>new THREE.Vector3();return{p:V(),h:V(),u:V(),f:V(),e:new THREE.Euler(0,0,0,'YXZ'),q:new THREE.Quaternion()}}
 till(s,x,y,o){const r=this.ram(s);return o.copy(r.p).addScaledVector(r.h,x).addScaledVector(r.u,y)}
 mark(x,z){return this.my+RY.hojd(this.R,x-this.mx,z-this.mz)}}
// ---------- var allting är ----------
/* sort: 0 stor sten, 1 liten sten som går att skjuta sönder, 2 jättesten som kungen gömmer sig bakom. dx, dy: så långt bort den är när man är 100 meter ifrån, den kommer inflygande */
export function utlagg(tva){const F=tva?[-1,1]:[0],rn=fro(77),L=[],ny=(sort,s,x,y,r,o={})=>{const q={i:L.length,sort,s,x,y,r,f:rn()*3|0,ax:rn()*6,ay:rn()*6,va:(rn()-.5)*(sort==1?2.4:.5),vb:(rn()-.5)*(sort==1?2:.35),dx:0,dy:0,borta:false,...o};L.push(q);return q},fri=(s,x,y,r,m)=>{for(const f of F)for(let d=-r-9;d<=r+9;d+=3){const[a,b]=spar(s+d,f);if(Math.hypot(x-a,(y-b)*1.25)<r+m)return false}return true},luft=(s,x,y,r)=>L.every(q=>Math.hypot(q.s-s,q.x-x,q.y-y)>q.r+r+1.5);
 // stenfältet: glest först, tätare och tätare
 for(let s=150,n=0;s<DEL.hal-110;n++){const k=s<DEL.kung?mj(150,900,s):.35;s+=(34-19*k)*(.7+.6*rn());if(s>DEL.hal-110)break;for(let f=0;f<14;f++){const r=2.6+rn()**1.7*(4.2+2.5*k),x=(rn()*2-1)*(tva?30:25),y=(rn()*2-1)*13;if(!fri(s,x,y,r,8.6)||!luft(s,x,y,r))continue;const v=s>420&&rn()<.3;ny(0,s,x,y,r,v?{dx:(x>0?1:-1)*(12+rn()*22),dy:(rn()-.5)*22}:{});break}}
 // utanför det man når: de susar förbi och gör det vilt, utan att vara i vägen
 for(let s=90;s<DEL.hal-120;s+=13*(.7+.6*rn())){const e=rn()<.5?-1:1,r=3+rn()**1.5*6,x=e*(33+r+rn()*20),y=(rn()*2-1)*22;if(luft(s,x,y,r))ny(0,s,x,y,r,{bort:1})}
 // små stenar nära spåret
 for(let s=110;s<DEL.hal-90;s+=(s<DEL.kung?30:44)*(.7+.6*rn())){const[a,b]=spar(s,F[L.length%F.length]);for(let f=0;f<9;f++){const x=a+(rn()*2-1)*6,y=b+(rn()*2-1)*4,r=1.15+rn()*.9;if(!luft(s,x,y,r))continue;ny(1,s,x,y,r);break}}
 // kungens gömställen
 const G=[[1365,1,19],[1665,-1,18],[1925,1,17]].map(([s,e,r])=>{for(const q of L)if(Math.hypot(q.s-s,q.x-e*(r+12),q.y)<r+q.r+3)q.borta=true;return ny(2,s,e*(r+10.5),0,r,{va:.05,vb:.04})});
 // i tunneln: klippblock som sticker in från väggen, och små stenar som lossnar från taket
 for(let s=DEL.hal+95,n=0;s<DEL.ut-75;s+=34+rn()*16,n++){for(let f=0;f<20;f++){const a=rn()*6.283,r=3.6+rn()*3.2,d=HALR-r*.35,x=Math.cos(a)*d,y=Math.sin(a)*d*YK;if(!fri(s,x,y,r,8))continue;ny(0,s,x,y,r,{va:0,vb:0,fast:1});break}if(n%2){const[a,b]=spar(s+16);ny(1,s+16,a+(rn()-.5)*7,b+(rn()-.5)*3,1+rn()*.6,{dy:26+rn()*14})}}
 return{L,G}}
/* kungens spår: en rad med geléklumpar i regnbågens färger, och stjärnor mellan dem */
export function utspar(tva){const L=[];for(const fil of tva?[-1,1]:[0]){let n=0;for(let s=70;s<DEL.ut+150;s+=5.2,n++){const[x,y]=spar(s,fil),g=n%13;if(g==12)continue;const st=g>=5&&g<=8;L.push({s,x,y:y-.2,st,c:(n/3|0)%5,r:.55+.22*Math.abs(Math.sin(n*7.3)),fil,tagen:false,p:0})}}return L}
/* geléringar att flyga igenom: stora och lätta att sikta på, mitt i spåret. Där ser man långt i förväg vart man ska */
export function utringar(tva){const L=[];for(const fil of tva?[-1,1]:[0])[130,235,340,450,560,670,780,890,985,1250,1540,1800,2010,2215,2345,2475,2605,2735,2860,3090].forEach((s,i)=>{/* två spelare: blå ringar till det blå skeppet och gula till det röda, och i tunneln efter varandra */if(fil>0&&iHal(s))s+=62;if(s>2950&&s<3030)return;const[x,y]=spar(s,fil);L.push({s,x,y,fil,c:fil?(fil>0?1:3):i%5,r:iHal(s)?7.2:tva?7.6:9,klar:0})});return L}
// ---------- asteroiden ----------
/* första och sista hörnet i varje varv är samma punkt: samma ljus, så att skarven inte syns */
const som=(g,W)=>{const n=g.attributes.normal,a=new THREE.Vector3(),b=new THREE.Vector3();for(let i=0;i<n.count;i+=W){a.fromBufferAttribute(n,i).add(b.fromBufferAttribute(n,i+W-1)).normalize();n.setXYZ(i,a.x,a.y,a.z);n.setXYZ(i+W-1,a.x,a.y,a.z)}};
/* den stora asteroiden med ett hål rakt igenom. Bara framsidan och insidan finns, för ingen ser den någon annanstans ifrån. klumpar: geléet som lyser på väggarna */
export function asteroid(B,R,farger){const rn=fro(41),N=72,L=DEL.ut-DEL.hal,Q=Math.round(L/2.6),V=new THREE.Vector3(),K=[],C=farger.map(c=>new THREE.Color(c)),inne=(a,z)=>HALR+1.7*Math.sin(a*3+z*.11)+1.1*Math.sin(a*5-z*.23)+.9*Math.sin(z*.37+a*2)+.6*Math.sin(a*11+z*.6)*Math.sin(z*.8)+1.8*Math.max(0,Math.sin(a*7+z*.09)*Math.sin(z*.17+a))**2;
 for(let z=14,i=0;z<L-20;z+=15.5,i++){const a=i*2.4+rn()*.5,c=(i*2)%5;K.push({s:DEL.hal+z,a,c,d:[0,1,2,3].map(()=>{const b=a+(rn()-.5)*.26,e=z+(rn()-.5)*5,r=inne(b,e)-.2;return{s:DEL.hal+e,x:Math.cos(b)*r,y:Math.sin(b)*r*YK,r:.75+rn()*1.15}})})}
 const bit=(i0,i1,f)=>{const P=[],G=[],I=[];for(let i=i0;i<=i1;i++)for(let j=0;j<=N;j++){const a=j/N*6.28318;f(i,a,P,G)}const W=N+1;for(let i=0;i<i1-i0;i++)for(let j=0;j<N;j++){const a=i*W+j,b=a+W;I.push(a,a+1,b,b,a+1,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('glo',new THREE.Float32BufferAttribute(G,3));g.setIndex(I);g.computeVertexNormals();som(g,N+1);return g};
 /* väggen lyser av geléet: räknat en gång, per hörn, så att inga lampor behövs */
 const vagg=(i,a,P,G)=>{const z=i/Q*L,s=DEL.hal+z,flik=6*mj(16,0,z)+9*mj(L-24,L,z),r=inne(a,z)+flik,x=Math.cos(a)*r,y=Math.sin(a)*r*YK;B.till(s,x,y,V);P.push(V.x,V.y,V.z);let e=[.020,.030,.060];const d=mj(L-150,L,z)*.55+mj(70,0,z)*.10;e[0]+=d*.9;e[1]+=d;e[2]+=d*1.15;for(const k of K){if(Math.abs(k.s-s)>26)continue;const w=Math.hypot(k.s-s,Math.cos(k.a)*HALR-x,Math.sin(k.a)*HALR*YK-y),l=2.6*Math.exp(-w*w/46)+.42*Math.exp(-w/9),c=C[k.c];e[0]+=c.r*l;e[1]+=c.g*l;e[2]+=c.b*l}G.push(...e)};
 const mat=(sol,key)=>{const m=RY.stenMat({...R,sn:R.dn},.11,0x857b85,sol),o=m.onBeforeCompile;m.side=THREE.DoubleSide;m.onBeforeCompile=s=>{o.call(m,s);s.vertexShader='attribute vec3 glo;varying vec3 vGlo;\n'+s.vertexShader.replace('vO=position;','vO=position;vGlo=glo;');s.fragmentShader='varying vec3 vGlo;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vGlo*(diffuseColor.rgb*2.2+.05)*(.35+.65*abs(dot(normal,normalize(vViewPosition))));')};m.customProgramCacheKey=()=>'asteroid'+key;return m};
 const g=new THREE.Group(),inM=mat('0.','in'),lagg=(q,m,s0,s1)=>{const o=new THREE.Mesh(q,m);o.userData={s0,s1,ejMark:1};g.add(o);return o},D=6;for(let d=0;d<D;d++){const a=Math.round(Q*d/D),b=Math.round(Q*(d+1)/D);lagg(bit(a,b,vagg),inM,DEL.hal+a/Q*L,DEL.hal+b/Q*L)}
 // framsidan: från öppningen och ut till kanten, som viker sig bakåt
 const h3=(x,y,z)=>{const s=Math.sin(x*12.9+y*78.2+z*37.7)*43758.5;return s-Math.floor(s)},br=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),m=v=>v*v*(3-2*v),u=m(x-i),v=m(y-j),w=m(z-k),l=(a,b,t)=>a+(b-a)*t;return l(l(l(h3(i,j,k),h3(i+1,j,k),u),l(h3(i,j+1,k),h3(i+1,j+1,k),u),v),l(l(h3(i,j,k+1),h3(i+1,j,k+1),u),l(h3(i,j+1,k+1),h3(i+1,j+1,k+1),u),v),w)*2-1},
  KR=Array.from({length:30},(_,i)=>{const a=rn()*6.283,d=46+rn()*150;return[Math.cos(a)*d,Math.sin(a)*d,i<5?30+rn()*16:7+rn()**2*18]}),NR=68,NA=164,P=[],G=[],I=[],q=B.ram(DEL.hal,B.nyRam());
 for(let i=0;i<=NR;i++)for(let j=0;j<=NA;j++){const a=j%NA/NA*6.28318,u=i/NR,w=u**1.5,r=(inne(a,0)+6)*(1-w)+w*(212+30*Math.sin(a*2+1)+16*Math.sin(a*3)),x=Math.cos(a)*r,y=Math.sin(a)*r*YK,e=Math.min(1,u*5);let z=-10*Math.sin(Math.min(1,u*4)*Math.PI)*(1-u)+200*w**2.8+e*(26*br(x*.017,y*.017,3)+13*br(x*.041,y*.041,7)+6*Math.abs(br(x*.09,y*.09,1))+2.6*br(x*.21,y*.21,5));
  for(const[kx,ky,kr]of KR){const d=Math.hypot(x-kx,y-ky)/kr;if(d<1)z+=e*kr*.34*(1-d*d);else if(d<1.35)z-=e*kr*.10*(1-(d-1)/.35)}V.copy(q.p).addScaledVector(q.h,x).addScaledVector(q.u,y).addScaledVector(q.f,z);P.push(V.x,V.y,V.z);G.push(.004,.006,.012);if(i<NR&&j<NA){const o=i*(NA+1)+j,b=o+NA+1;I.push(o,o+1,b,b,o+1,b+1)}}
 {const g0=new THREE.BufferGeometry();g0.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g0.setAttribute('glo',new THREE.Float32BufferAttribute(G,3));g0.setIndex(I);g0.computeVertexNormals();som(g0,NA+1);const m=mat(null,'ut');lagg(g0,m,DEL.hal-900,DEL.hal+30)}
 return{g,K}}
/* avlägsna stenar runt om, som ger djup åt fältet */
export function avlagsna(R){const rn=fro(9),g=new THREE.Group(),q=new THREE.Object3D();for(let f=0;f<2;f++){const N=130,o=new THREE.InstancedMesh(RY.stenform(1,fro(200+f),3),RY.stenMat(R,.5),N);for(let i=0;i<N;i++){const a=rn()*6.283,d=46+rn()**1.4*230,z=-60+rn()*(DEL.hal-40);q.position.set(Math.cos(a)*d,Math.sin(a)*d*.8,z);const k=1.2+rn()**2*(3+d*.055);q.scale.set(k,k*(.7+.3*rn()),k);q.rotation.set(rn()*6,rn()*6,rn()*6);q.updateMatrix();o.setMatrixAt(i,q.matrix)}o.frustumCulled=false;o.userData.ejMark=1;g.add(o)}return g}
/* landningsplatsen: månens yta med bergen */
export function landplats(B,R){const g=RY.manyta(R,fro(5),(x,z)=>Math.abs(x-LX)<24&&z>LZ-25&&z<LZ+185,3);g.position.set(B.mx,B.my,B.mz);g.traverse(o=>{o.userData.ejMark=1});return g}
