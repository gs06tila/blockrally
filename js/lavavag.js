// Reglerna för lavan på Vulkanön: snöbollen gör sten av den, den som ramlar i flyger upp igen med rök i baken, och vännerna hoppar över.
// Lava är allt som ligger lägre än lavans yta. Därför gäller samma regler i strömmarna och där lavan har stigit upp över stigen.
import * as THREE from 'three';
import {sfx,say} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {R,cl,ang,TAU} from './gele.js';
const BRED=1.8/* stenens radie */,RACK=9/* så långt fram når siktet */,TOPP=.31/* halva stenens tjocklek */,LIV=6/* så länge orkar en sten som sjunker, från att någon har klivit på den */;
const mj=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
export class Lavavag{
 constructor(w){this.w=w;this.L=w.lava;this.n=0;this.pus=0;this.bas=w.lava.niva.value;
  // ringen visar var nästa sten hamnar
  this.ringG=new THREE.RingGeometry(.80,1,40).rotateX(-Math.PI/2);this.ringar=w.egna.map(()=>{const o=new THREE.Mesh(this.ringG,new THREE.MeshBasicMaterial({color:new THREE.Color('#bfefff').multiplyScalar(1.5),transparent:true,depthWrite:false}));o.renderOrder=3;o.visible=false;w.root.add(o);return o})}
 get y(){return this.L.niva.value}
 // marken där man går. I en lavaström stupar den ner under lavan
 grund(x,z){const l=this.w.led;return l.H(x,z)-l.ravin(x,z)}
 // lavans yta här: den stora sjön, eller det som rinner i fåran nerför berget
 yta(x,z){const l=this.w.led;return l.d.pust&&l.ranna(x,z)>.6?Math.max(this.y,l.H(x,z)-.55):this.y}
 ar(x,z){return this.grund(x,z)<this.yta(x,z)+.02}
 sten(x,z){let b=null;for(const s of this.L.l)if(!s.vantar&&s.t>.1&&(s.x-x)**2+(s.z-z)**2<(s.r*.98)**2&&(!b||s.y>b.y))b=s;return b}
 // det man står på: marken, en sten eller ingenting
 golv(x,z){const g=this.grund(x,z),s=this.sten(x,z),y=this.yta(x,z);return s?Math.max(g,s.y+TOPP):g>=y+.02?g:y-.5}
 /* Var nästa sten ska ligga för den som skjuter åt hållet h: vid den första luckan framför fötterna, och hellre längs stigen än åt sidan.
    Därför hamnar den alltid där man når den */
 nasta(p,h){const l=this.w.led,n=l.near(p.x,p.z),f=Math.atan2(n.g.dx,n.g.dz),fram=Math.abs(ang(h-f))<Math.PI/2?f:f+Math.PI,a=ang(h-fram);if(Math.abs(a)>1.25)return null;h=fram+a*.45;const s=Math.sin(h),c=Math.cos(h);
  for(let d=.3;d<RACK;d+=.35){const x=p.x+s*d,z=p.z+c*d;if(!this.ar(x,z)||this.L.l.some(q=>(q.x-x)**2+(q.z-z)**2<(q.r*.80)**2))continue;if(l.d.pust&&l.ranna(x,z)>.2)return null;const o={x:p.x+s*(d+BRED*.72),z:p.z+c*(d+BRED*.72),y:0};this.w.fri(o,1.2);return{x:o.x,z:o.z,r:BRED,d}}return null}
 // ett skott är på väg: platsen är upptagen, men stenen finns inte förrän det landar
 sikta(q,vap){const s=this.L.sten(q.x,q.z,q.r*(vap=='pie'?1.35:1));s.vantar=1;s.sjunker=!!this.w.led.d.sjunker?.includes(this.w.led.near(q.x,q.z).g.i);return s}
 stelna(s,skicka=true){if(!s.vantar)return;s.vantar=0;s.t=0;this.n++;const w=this.w,y=this.y;this.anga(s.x,s.z,9,s.r);w.bst(s.x,y+.2,s.z,14,6,[[2.6,1.1,.2],[2.2,.5,.05]],.22,0,12);LJUD.ljud('slocknar',{g:.8,r:.8});sfx.thud({g:.5,r:1.3});for(const p of w.egna)p.vilse=0;w.krater?.landat(s);if(skicka&&w.N)w.N.send({t:'g',e:'sten',q:[s.x,s.z,s.r].map(v=>Math.round(v*100)/100)})}
 fjarrSten([x,z,r]){if(this.L.l.some(q=>Math.hypot(q.x-x,q.z-z)<.3))return;const s=this.sikta({x,z,r});this.stelna(s,false)}
 anga(x,z,n,r){const w=this.w;for(let i=0;i<n;i++){const a=R()*TAU,d=r*(.75+R()*.35)/* längs kanten, så att stenen syns */,g=.75+R()*.25;w.P.add(w.C.x+x+Math.sin(a)*d,w.C.y+this.y+.3,w.C.z+z+Math.cos(a)*d,Math.sin(a)*1.6,1.2+R()*1.4,Math.cos(a)*1.6,.4+R()*.4,.28+R()*.22,g,g,g*1.02,.4,0,-1.2)}}
 // lavan stiger eller sjunker till höjden y på T sekunder
 till(y,T){this.L.till=y;this.L.fart=Math.max(.02,Math.abs(y-this.y)/T)}
 // ---------- spelaren ----------
 // svarar true medan spelaren far genom luften
 flyger(p,dt){const b=p.brand,w=this.w;if(!b)return false;b.t+=dt;const k=cl(b.t/b.T,0,1),y0=p.y;p.x=b.x0+(b.x1-b.x0)*k;p.z=b.z0+(b.z1-b.z0)*k;const m=this.golv(b.x1,b.z1);p.y=b.y0+(m-b.y0)*k+Math.sin(k*Math.PI)*b.h;p.vy=(p.y-y0)/Math.max(dt,.001);p.vx=p.vz=0;p.v=0;p.luft=true;p.ror=false;p.h+=ang(b.a-p.h)*(1-Math.exp(-dt*12));p.h0=p.h;p.s=w.led.near(p.x,p.z).s;b.pust?w.pustar.svans(p,dt):this.rok(p,dt,40);
  if(k>=1){p.brand=null;p.y=m;p.vy=0;p.luft=false;p.rok=b.pust?0:1.5;p.inv=Math.max(p.inv,b.pust?.6:1);p.vilse=0;p.vplatt+=5;p.f.akt=null;sfx.land({g:.6});w.bst(p.x,p.y+.1,p.z,12,4,[[.9,.85,.8]],.4,0,0)}
  w.kameraVrid(p,dt);w.ritaSp(p,dt,false);return true}
 // rök och gnistor från baken, bakom ryggen så att de aldrig går genom figuren
 rok(p,dt,n){const w=this.w,s=Math.sin(p.h),c=Math.cos(p.h),x=w.C.x+p.x-s*.62*p.big,y=w.C.y+p.y+.55*p.big,z=w.C.z+p.z-c*.62*p.big;for(let i=R()+dt*n;i>=1;i--){const g=.16+R()*.2;w.P.add(x,y,z,-s*1.6+R()-.5,1.2+R(),-c*1.6+R()-.5,.7+R()*.4,.30+R()*.2,g,g*.95,g*.95,.6,0,-1.5);if(R()<.4)w.P.add(x,y,z,-s*2+R()*2-1,1.5+R()*2,-c*2+R()*2-1,.4,.14,2.6,1.1,.2,1,1,6)}}
 /* Den som går mot kanten utan en sten framför sig stannar där, vinglar och fäktar med armarna. Först efter en stund tippar man i.
    Den som bara håller spaken framåt och skjuter kommer därför över. Man glider längs kanten, så att det aldrig känns som en vägg */
 kant(p,x0,z0,dt,run){const ut=(x,z)=>this.ar(x,z)&&!this.sten(x,z);let pa=0;if(run&&!p.luft&&!p.brand&&!p.slade&&ut(p.x,p.z)&&!ut(x0,z0)){const dx=p.x-x0,dz=p.z-z0;let fri=0;for(const a of[.5,-.5,1,-1,1.4,-1.4]){const c=Math.cos(a),s=Math.sin(a),x=x0+(dx*c+dz*s)*c,z=z0+(dz*c-dx*s)*c;if(!ut(x,z)){p.x=x;p.z=z;fri=c;break}}if(!fri){p.x=x0;p.z=z0}pa=fri<.8;
   if(pa&&(p.kantT=(p.kantT||0)+dt)>1.4+Math.min(1.4,(p.badat||0)*.35)){/* tippar i med ett litet skutt */const l=Math.hypot(dx,dz)||1;p.kantT=0;p.vx=dx/l*4.5;p.vz=dz/l*4.5;p.vy=4;p.luft=true;p.mk=0;p.y+=.03;p.x=x0+dx;p.z=z0+dz;pa=0;p.kantK=0}else{const k=Math.exp(-dt*9);p.vx=p.vx*k+(p.x-x0)/Math.max(dt,.001)*(1-k);p.vz=p.vz*k+(p.z-z0)/Math.max(dt,.001)*(1-k)}}
  if(pa)p.kantK=.22;else{p.kantK=(p.kantK||0)-dt;if(p.kantK<0)p.kantT=Math.max(0,(p.kantT||0)-dt*2)}const v=p.kantK>0&&p.kantT>.3;if(v&&p.f.akt!='balans'){p.f.akt='balans';sfx.boing({g:.25,r:1.7})}else if(!v&&p.f.akt=='balans')p.f.akt=null}
 // efter varje steg: minns fast mark, och märker när någon trampar i lavan
 efter(p,dt,run){const w=this.w,g=this.grund(p.x,p.z),Y=this.yta(p.x,p.z);if(p.rok>0){p.rok-=dt;this.rok(p,dt,26*cl(p.rok,0,1))}if(!p.luft&&g>Y+.7)p.sak={x:p.x,z:p.z};if(!run||p.brand||p.lyft||p.y>Y+.16||g>=Y+.02||this.sten(p.x,p.z))return;this.brinn(p)}
 brinn(p){const w=this.w,q=this.trygg(p);p.kantT=p.kantK=0;p.brand={t:0,T:1.0,x0:p.x,z0:p.z,y0:Math.max(p.y,this.yta(p.x,p.z)),x1:q.x,z1:q.z,h:3.6,a:Math.atan2(q.x-p.x,q.z-p.z)};p.f.akt='sprattla';p.jatte=0;p.kombo=0;p.kT=0;p.platt=-.2;w.ui.kombo(p.i,0);p.hj=Math.min(1,p.hj+.05);sfx.splat({g:.5});LJUD.ljud('slocknar',{g:.9,r:1.25});sfx.boing({g:.7,r:1.2});say(p.char,'aj');w.ui.skak(p.i,.5);w.bst(p.x,this.yta(p.x,p.z)+.2,p.z,34,9,[[2.8,1.2,.2],[2.4,.6,.06],[1.6,.2,.03]],.34,0,14);
  // den som inte har kommit på hur man gör får se det
  p.badat=(p.badat||0)+1;if(!this.n||p.badat%3==0)w.senare(1.1,()=>this.tips(p))}
 tips(p){if(this.w.lage=='kor'&&!this.w.film&&!p.lyft)this.w.visaBubbla(p,['snoboll','pil','sten'],3.2)}
 // närmaste fasta mark: där man senast stod, en bit in från kanten. Har lavan stigit dit letar vi framåt längs stigen
 trygg(p){const w=this.w;if(w.krater.upp){const s=w.krater.narmast(p);if(s){const n=w.sp.some(o=>o!==p&&!o.borta&&Math.hypot(o.x-s.x,o.z-s.z)<s.r)?.9:0;return{x:s.x+n,z:s.z}}}const l=w.led,q=p.sak||p,s0=l.near(q.x,q.z).s,fram=l.near(p.x,p.z).s>=s0?-1:1,torr=(x,z)=>this.grund(x,z)>this.yta(x,z)+.45;for(const d of[2.4,1.4,0]){const a=l.at(s0+fram*d),n=l.at(s0),e=(q.x-n.x)*Math.cos(n.h)-(q.z-n.z)*Math.sin(n.h),o={x:a.x+Math.cos(a.h)*e*.7,z:a.z-Math.sin(a.h)*e*.7,y:l.H(a.x,a.z)};w.knuff(o,.6);if(torr(o.x,o.z))return o}for(let s=s0;s<l.L;s+=1){const a=l.at(s);if(torr(a.x,a.z))return l.at(Math.min(l.L,s+1.5))}return q}
 // ---------- vännerna ----------
 /* En vän går aldrig ut i lavan: den väntar på kanten, och när spelaren står på fast mark på andra sidan tar den ett stort skutt */
 van(v,p,dt,ox,oz){const w=this.w,f=v.skutt;if(this.ar(v.x,v.z)&&!this.ar(ox,oz)){v.x=ox;v.z=oz;v.v=0}
  if(p.luft||p.brand||p.lyft||w.film||this.grund(p.x,p.z)<this.yta(p.x,p.z)+.55)return;let l=this.ar(v.x,v.z);for(let i=1;i<10&&!l;i++)l=this.ar(v.x+(p.x-v.x)*i/10,v.z+(p.z-v.z)*i/10);v.vant=l?(v.vant||0)+dt:0;if(v.vant<.35)return;v.vant=0;
  let o=null;for(const[a,b]of[[2.4,.4],[-2.4,.4],[0,1.8],[0,-2]]){const s=Math.sin(p.yaw),c=Math.cos(p.yaw),q={x:p.x-c*a+s*b,z:p.z+s*a+c*b,y:p.y};w.knuff(q,.6);if(this.grund(q.x,q.z)>this.yta(q.x,q.z)+.4&&Math.hypot(q.x-p.x,q.z-p.z)>1.2){o=q;break}}if(!o)return;const d=Math.hypot(o.x-v.x,o.z-v.z);v.skutt={t:-.28,T:.55+d*.035,x0:v.x,y0:v.y,z0:v.z,x1:o.x,z1:o.z,h:2+d*.16,a:Math.atan2(o.x-v.x,o.z-v.z)}}
 vanFlyger(v,dt){const b=v.skutt,w=this.w;if(!b)return false;const t0=b.t;b.t+=dt;v.h+=ang(b.a-v.h)*(1-Math.exp(-dt*14));v.vx=v.vz=0;if(b.t<0){/* tar sats */v.v=0;v.y=b.y0;v.f.g.scale.set(1.12*(1+.10*mj(1+b.t/.28)),1.12*(1-.20*mj(1+b.t/.28)),1.12*(1+.10*mj(1+b.t/.28)));w.ritaVan(v,dt,false,false);return true}if(t0<0){sfx.hop();say(v.char,'glad',{g:.6})}
  const k=cl(b.t/b.T,0,1),y0=v.y;v.x=b.x0+(b.x1-b.x0)*k;v.z=b.z0+(b.z1-b.z0)*k;v.y=b.y0+(this.golv(b.x1,b.z1)-b.y0)*k+Math.sin(k*Math.PI)*b.h;v.vy=(v.y-y0)/Math.max(dt,.001);const u=mj(k*5);v.f.g.scale.set(1.12*(1.1-.1*u),1.12*(.8+.2*u),1.12*(1.1-.1*u));if(v.f.fig?.blad)v.f.fig.blad.rotation.y+=dt*34;w.ritaVan(v,dt,false,true);if(k>=1){v.skutt=null;v.vy=0;if(b.pust)v.f.akt=null;v.f.g.scale.setScalar(1.12);sfx.land({g:.35});w.bst(v.x,v.y+.1,v.z,8,4,[[.9,.85,.8]],.32,0,0)}return true}
 // ---------- monstren vänder vid kanten, och den som blir kvar när lavan stiger spricker ----------
 monster(m,x0,z0){if(m.lage=='gomd'||!this.ar(m.x,m.z))return;if(!this.ar(x0,z0)){m.x=x0;m.z=z0;m.hx*=-.4;m.hz*=-.4;m.kx=m.kz=0;return}if(this.w.vard){this.anga(m.x,m.z,14,1);this.w.dor(m,null)}}
 // ---------- varje steg ----------
 steg(dt,run){const w=this.w;for(const s of this.L.l){if(s.vantar)continue;let pa=0;for(const p of w.sp)if(!p.borta&&!p.luft&&!p.lyft&&!p.brand&&this.sten(p.x,p.z)===s)pa=1;s.pa=pa;if(pa&&s.sjunker&&s.kvar==null)s.kvar=LIV;if(s.kvar!=null){const k0=s.kvar;s.kvar-=dt;if(k0>1.8&&s.kvar<=1.8)LJUD.ljud('isknak',{g:.5,r:.6});if(s.kvar<=.0&&!s.borta){s.borta=1;this.anga(s.x,s.z,10,s.r)}}}this.L.l=this.L.l.filter(s=>!(s.djup>1));
  // det bubblar och stänker runt den som är nära
  if((this.pus-=dt)<0){this.pus=.10+R()*.22;const p=w.egna[R()*w.egna.length|0],a=R()*TAU,d=3+R()*17,x=p.x+Math.sin(a)*d,z=p.z+Math.cos(a)*d;if(w.led.mark(x,z).mark<this.y-.2&&!this.sten(x,z)){const n=4+R()*5|0;for(let i=0;i<n;i++)w.P.add(w.C.x+x+R()*.6-.3,w.C.y+this.y+.1,w.C.z+z+R()*.6-.3,R()*2-1,2.4+R()*3,R()*2-1,.7+R()*.3,.16+R()*.18,2.6,.9+R()*.5,.12,1,0,11);if(d<9&&R()<.25)sfx.plop({g:.12,r:.55})}}
  w.egna.forEach((p,i)=>{const o=this.ringar[i],q=run&&w.lage=='kor'&&!p.luft&&!p.brand&&!p.lyft?this.nasta(p,p.h):null;o.visible=!!q&&q.d<5;if(o.visible){const k=1+.07*Math.sin(w.t*6);o.position.set(q.x,this.y+.12,q.z);o.scale.setScalar(q.r*k);o.material.opacity=.55+.3*Math.sin(w.t*6);
    // står man där utan att skjuta visas knepet igen
    if(!this.n)p.undrar=(p.undrar||0)+dt;if(p.undrar>7){p.undrar=0;this.tips(p)}}})}
}
