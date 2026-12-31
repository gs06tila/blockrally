// Filmkameran: korta klipp som spelas upp i själva spelet, med klippningar, närbilder, ljus och ljud.
// Klippen är bara data och finns i klipp.js. Samma klipp fungerar med dagens figurer och med Blenderfigurerna.
import * as THREE from 'three';
import {sfx,say} from './audio.js';
import * as L from './aventyrsljud.js';
import {KLIPP} from './klipp.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),mjuk=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k;
// det ett klipp kan be om. Ett äventyr kan ha egna i w.verb, och de går före
const VERB={
 bubbla:(f,r,l,t=1.5,h=1.5)=>f.w.visaBubbla(f.roll(r),l,t,h),
 text:(f,t)=>{f.w.ui.filmtext(t);f.hoppad||L.berattar(t)},
 ljud:(f,n,o)=>sfx[n]?.(o),jubla:f=>{for(const p of f.w.egna)if(!p.luft){p.vy=8;p.y+=.03;p.luft=true}},prata:(f,r,s,o)=>{const q=f.roll(r);q&&q.char!=null&&say(q.char,s,o)},/* den som hoppar över klippet slipper höra allt på en gång */musik:(f,n,o)=>L.musik(n,o),stick:(f,n,o)=>f.hoppad||L.stick(n,o),av:(f,n,o)=>f.hoppad||L.ljud(n,o),dov:(f,k)=>L.dov(k),miljo:(f,m)=>L.miljo(m),
 // några av vännerna låter till, inte alla på en gång
 svar:(f,s,n=2,g=.4)=>{if(f.hoppad)return;const l=(f.w.gaster||f.w.van).filter(q=>q.f?.g.visible!==false).sort(()=>Math.random()-.5).slice(0,n);l.forEach((q,i)=>say(q.char,s,{g,d:i*.17+Math.random()*.12}))},
 skaka:(f,a)=>{f.sk=Math.max(f.sk,a)},
 ljus:(f,m,t=1)=>{f.w.ljusM=m;f.w.ljusT=t},
 plums:(f,r,a=5)=>{const q=f.roll(r);if(q)q.vq=a},
 // spela en rörelse ur rorelser.js. Den som inte får någon ny fortsätter tills klippet är slut
 spela:(f,r,n,o)=>{for(const q of r=='alla'?f.w.gaster||f.w.van:[f.roll(r)])if(q){const g=q.u?.fig;if(g)g.spela(n,{om:1,...o});else if(q.f){q.f.akt=n;q.re=n}}},
 stall:(f,r,l)=>{const q=f.roll(r);q&&q.byt&&q.byt(l)}};
export class Film{
 // roller: vilka klippet handlar om, {namn: ett ting med x, y, z och h}
 constructor(w,namn,roller={}){const k=KLIPP[namn];Object.assign(this,{w,namn,roller,k,n:-1,sk:0,tot:0,bilder:typeof k.bilder=='function'?k.bilder(w,roller):k.bilder});this.nasta()}
 roll(n){return this.roller[n]||(n=='jag'?this.w.egna[0]:n=='kung'?this.w.kung:null)}
 gor([,v,...a]){(this.w.verb?.[v]||VERB[v])(this,...a)}
 nasta(){if(this.b)for(;this.i<this.g.length;this.i++)this.gor(this.g[this.i]);const b=this.b=this.bilder[++this.n];if(!b){this.slut=true;return}this.t=0;this.i=0;this.g=(b.gor||[]).slice().sort((p,q)=>p[0]-q[0]);this.bas(b)}
 // platsen som kamerans mått räknas från: [åt sidan, uppåt, framför ansiktet]
 bas(b){const o=this.roll(b.vid)||{x:0,y:0,z:0,h:0},m=b.mot&&this.roll(b.mot);this.o={x:o.x,y:o.y,z:o.z,h:m?Math.atan2(m.x-o.x,m.z-o.z):b.h??o.h??0};this.ro=o}
 punkt(p,o=this.o){const s=Math.sin(o.h),c=Math.cos(o.h);return V(o.x+c*p[0]+s*p[2],o.y+p[1],o.z-s*p[0]+c*p[2])}
 steg(dt){if(this.slut)return;this.tot+=dt;this.t+=dt;this.sk*=1-Math.min(1,dt*3.2);while(this.i<this.g.length&&this.g[this.i][0]<=this.t)this.gor(this.g[this.i++]);if(this.t>=this.b.T)this.nasta()}
 // hoppa över: allt som skulle ha hänt händer, men utan att man ser det
 hoppa(){this.hoppad=true;for(let i=0;i<99&&!this.slut;i++)this.nasta()}
 // den som står i vägen för kameran syns inte i den bilden
 rensa(p,s){this.visa();const dx=s.x-p.x,dy=s.y-p.y,dz=s.z-p.z,l=Math.hypot(dx,dy,dz)||1,ro=this.ro,w=this.w,prova=(q,o,h,r)=>{if(!o||!o.visible||q===ro||q===this.roll(this.b.behall)||Math.hypot(q.x-ro.x,q.z-ro.z)<.6)return;const ax=q.x-p.x,ay=q.y+h-p.y,az=q.z-p.z,t=Math.min(l*.8,Math.max(0,(ax*dx+ay*dy+az*dz)/l)),d=Math.hypot(ax-dx/l*t,(ay-dy/l*t)*.6,az-dz/l*t);if(d<r+.25+(t<2.5?.5:0)){o.visible=false;this.dolda.push(o)}};for(const q of[...w.sp,...w.van,...(w.gaster||[])])if(q.lage!='sug')prova(q,q.f.g,1.1,.75);for(const q of w.mon)prova(q,q.o,q.s,q.s);if(!this.roller.smit)prova(w.kung,w.kung.o,2.2,2)}
 visa(){for(const o of this.dolda||[])o.visible=true;this.dolda=[]}
 kamera(v){const b=this.b;if(!b)return;const w=this.w,c=v.cam,k=(b.rak?x=>x:mjuk)(Math.min(1,this.t/b.T)),r=this.ro;if(b.folj){const f=b.folj===true?1:b.folj;this.o.x+=(r.x-this.o.x)*f;this.o.y+=(r.y-this.o.y)*f;this.o.z+=(r.z-this.o.z)*f}
  const a=this.punkt(b.fran),e=this.punkt(b.till||b.fran),p=a.lerp(e,k),s0=b.se||[0,1.4,0],ro=b.blick?{...r,h:this.o.h}:this.o,s=this.punkt(s0,ro).lerp(this.punkt(b.se2||s0,ro),k);if(b.sikta){const q=b.sikta(w,k);s.set(q[0],q[1],q[2])}
  p.y=Math.max(p.y,w.led.mark(p.x,p.z).mark+.45);const t=this.tot,q=this.sk*this.sk*.3+(b.hand||0)*.02;p.x+=Math.sin(t*(q>.05?61:1.7))*q;p.y+=Math.sin(t*(q>.05?47:2.3)+1)*q;
  this.p=p.clone();this.rensa(p,s);
  // på en smal skärm behövs en vidare bild för att samma sak ska rymmas
  const asp=c.aspect,fov=mix(b.fov||42,b.fov2||b.fov||42,k)*(asp<1.35?Math.min(1.7,1+(1.35-asp)*.9):1);if(Math.abs(c.fov-fov)>.01){c.fov=fov;c.updateProjectionMatrix()}
  c.position.copy(p).add(w.C);c.up.set(Math.sin((b.lut||0)*.0174),Math.cos((b.lut||0)*.0174),0);c.lookAt(s.x+w.C.x,s.y+w.C.y,s.z+w.C.z);c.up.set(0,1,0);v.focus.set(s.x+w.C.x,s.y+w.C.y,s.z+w.C.z)}}
