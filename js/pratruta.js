// Håller pratbubblorna hela i bild. Precis innan en bubbla ritas räknas det ut var den hamnar på skärmen, och då flyttas den in
// innanför filmens svarta ränder, urtaget och kanterna. Får den inte plats ovanför huvudet ställer den sig bredvid, så att ansiktet alltid syns.
// Allt räknas i halva skärmhöjder: y går från -1 till 1 och x från -bredd/höjd till bredd/höjd.
import * as THREE from 'three';
import {bubbla} from './resa.js';
const V=new THREE.Vector3(),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),LUFT=7/* bildpunkter mellan bubblan och kanten */;
let ram=null;addEventListener('resize',()=>ram=null);
// så mycket av skärmen som är täckt under en film, i bildpunkter
const matt=()=>{if(ram)return ram;const f=document.querySelector('#film');if(!f)return{h:400,t:0,b:0,l:0,r:0};const s=getComputedStyle(f),n=x=>parseFloat(x)||0;return ram={h:f.clientHeight||innerHeight,t:n(getComputedStyle(f,'::before').height),b:n(getComputedStyle(f,'::after').height),l:n(s.paddingLeft),r:n(s.paddingRight)}};
export function ruta(film,aspect){const m=matt(),u=2/m.h,q=film?m:{...m,t:0,b:0};return{v:-aspect+(q.l+LUFT)*u,h:aspect-(q.r+LUFT)*u,o:1-(q.t+LUFT)*u,n:-1+(q.b+LUFT)*u}}
const skarm=(w,cam,x,y,z)=>{V.set(x+w.C.x,y+w.C.y,z+w.C.z).applyMatrix4(cam.matrixWorldInverse);const f=1/Math.tan(cam.fov*Math.PI/360),d=-V.z;return[V.x*f/d,V.y*f/d,d,f]};
// ansiktet på den som står på o: en ruta på skärmen. h är hur hög figuren är
function ansikte(w,cam,o,h){const k=o.kung||o===w.kung?.flyr,a=skarm(w,cam,o.x,o.y+h*.88,o.z),b=skarm(w,cam,o.x,o.y+h*(k?.22:.42),o.z);if(a[2]<.6)return null;const r=(k?.36*h:.5*(o.big||1))*a[3]/a[2];return{v:a[0]-r,h:a[0]+r,o:a[1],n:b[1]}}
const over=(a,b)=>Math.max(0,Math.min(a.h,b.h)-Math.max(a.v,b.v))*Math.max(0,Math.min(a.o,b.o)-Math.max(a.n,b.n)),yta=a=>(a.h-a.v)*(a.o-a.n)+1e-6;
const SPETS=.2/* pilens del av bubblans höjd */;
/* var bubblan ska vara. b.lage: 0 ovanför, 1 till höger och -1 till vänster om den som pratar. Svarar med mitt, halv storlek och skala */
export function plats(w,b,cam,film){const o=b.o,h=b.hojd(o),R=ruta(film,cam.aspect),y1=o.y+h+(film&&!o.kung?.75:0),A=skarm(w,cam,o.x,y1,o.z);if(!(A[2]>=.6))return null;const F=ansikte(w,cam,o,h);if(!film&&(!F||F.h<-cam.aspect||F.v>cam.aspect||F.o<-1||F.n>1))return null;
 const im=b.s.material.map.image,H0=b.h*A[3]/A[2],B0=H0*im.width/im.height,k0=Math.min(1,(film?.46:.8)*(R.o-R.n)/H0,.62*(R.h-R.v)/B0);
 const stall=(l,k)=>{const H=H0*k0*k/2,B=B0*k0*k/2,x=l?l>0?F.h+B+.02:F.v-B-.02:A[0],y=l?F.o-H*.35:A[1]+H;return{x:cl(x,R.v+B,Math.max(R.v+B,R.h-B)),y:cl(y,Math.min(R.n+H,R.o-H),R.o-H),B,H,k:k0*k,l,x0:x,y0:y}};
 const nyckel=film?film.namn+film.n:'spel',t=w.t;
 if(b.nyckel!==nyckel||t-b.valT>.3){/* andra ansikten i bild ska också synas */const nu=b.nyckel===nyckel?b.val:null,andra=[...w.sp,...w.van,...(w.gaster||[]),w.kung?.flyr].filter(q=>q&&q!==o&&!q.borta&&q.f?.g.visible!==false&&Math.hypot(q.x-o.x,q.z-o.z)>.3).map(q=>ansikte(w,cam,q,2.5)).filter(Boolean);let m=1e9,val=null;
  for(const l of F?[0,1,-1]:[0])for(const k of[1,.82,.66]){const p=stall(l,k),r={v:p.x-p.B,h:p.x+p.B,o:p.y+p.H,n:p.y-p.H*(1-2*SPETS)};let c=(1-k)*1.3+(l?.35:0)+Math.hypot(p.x-p.x0,p.y-p.y0)*.5;if(F)c+=5*over(r,F)/yta(F);for(const q of andra)c+=1.6*over(r,q)/yta(q);if(nu&&nu[0]===l&&nu[1]===k)c-=1/* byter inte plats i onödan */;if(c<m){m=c;val=[l,k]}}
  if(b.nyckel!==nyckel)b.fran=null;else if(val[0]!==nu[0]||val[1]!==nu[1])b.fran={...stall(...nu),t};b.nyckel=nyckel;b.val=val;b.valT=t}
 const p=stall(...b.val);if(b.fran){const u=cl((t-b.fran.t)/.22,0,1),e=1-u*u*(3-2*u);if(u>=1)b.fran=null;else for(const n of['x','y','B','H','k'])p[n]+=(b.fran?.[n]-p[n])*e}p.d=A[2];p.f=A[3];p.ram=R;p.ansikte=F;return p}
// kopplas på bubblans skylt när den skapas
export function hallKvar(w,b){const s=b.s;s.frustumCulled=false;s.onBeforeRender=(_,__,cam)=>{const p=plats(w,b,cam,w.film);b.p=p;const e=s.matrixWorld.elements;if(!p){if(w.film||w.blickar/* kameran far förbi bubblan på väg tillbaka */)e[0]=e[5]=0;return}
  if((b.sida||0)!==p.l){b.sida=p.l;s.material.map=bubbla(b.bilder,w.bild,b.kf,p.l)}
  const z=s.scale.y/b.h/* hur långt den har poppat upp. När den studsar till ska den också rymmas */,q=p.d/p.f,m=cam.matrixWorld.elements,R=p.ram,Hz=p.H*z,Bz=p.B*z,inom=(a,l,h)=>l<h?cl(a,l,h):(l+h)/2,x=inom(p.x,R.v+Bz,R.h-Bz)*q,y=inom(p.y-(1-Math.min(1,z))*p.H,R.n+Hz,R.o-Hz)*q,H=2*Hz*q,B=2*Bz*q;e.fill(0);e[0]=B;e[5]=H;e[10]=e[15]=1;for(let i=0;i<3;i++)e[12+i]=m[12+i]+m[i]*x+m[4+i]*y-m[8+i]*p.d}}
