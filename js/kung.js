// Kung Gelé: sitter på slottet, dyker upp längs vägen och möter spelarna på slottsgården.
import * as THREE from 'three';
import {sfx,say,song} from './audio.js';
import {trophy} from './present.js';
import {R,cl,ang,rgb,TAU,face,kung,crown} from './gele.js';
import {yrStjarnor,graddeMesh} from './monster.js';
// Lägen, med samma namn som klippen från Blender. tron (sitter), vila (laddar om) och borta finns bara här.
export const KLAGE=['tron','skratt','arg','fly','hopp','vila','yr','radd','traff','dod','borta'];
const MIN={tron:3,skratt:11,arg:9,fly:3,hopp:9,vila:3,yr:10,radd:8,traff:8,dod:8,borta:8};
/* Så ser varje läge ut tills klippen finns, se RORELSE i monster.js */
const RORELSE={
 tron:k=>({q:.07*Math.sin(k.lt*5.2),y:Math.abs(Math.sin(k.lt*2.6))*.4}),
 skratt:k=>({q:.12*Math.sin(k.lt*19),rx:-.16+.05*Math.sin(k.lt*19),y:Math.abs(Math.sin(k.lt*9.5))*.25}),
 arg:k=>({q:.10*Math.sin(k.lt*34),sx:.07*Math.sin(k.lt*61),rx:.12}),
 fly:k=>({q:cl(k.vy*.02,-.12,.26)}),hopp:k=>({q:cl(k.vy*.012,-.1,.22)}),
 vila:k=>({q:k.vila<.42?-.28*(1-k.vila/.42):.04*Math.sin(k.lt*6)}),
 yr:k=>({q:-.10+.05*Math.sin(k.lt*6),rz:.17*Math.sin(k.lt*4),rx:.10*Math.cos(k.lt*4)}),
 radd:k=>({q:-.06,sx:.06*Math.sin(k.lt*54),rx:-.14}),traff:()=>({q:0}),
 dod:k=>({q:Math.sin(k.lt*30)*.12*(1+k.lt),sx:.12*Math.sin(k.lt*70)}),borta:()=>({q:0})};
export class Kung{
 constructor(w){this.w=w;const o=this.o=kung(w.M,w.kf);this.u=o.userData;this.u.yr=yrStjarnor();this.u.yr.position.y=3.3;this.u.yr.scale.setScalar(1.3);o.add(this.u.yr);w.root.add(o);const p=this.pok=trophy();p.scale.setScalar(1.25);p.position.y=2.35;o.add(p);
  Object.assign(this,{kung:1,r:2.3,s:2.2,q:0,vq:0,lut:0,vlut:0,lutH:0,vy:0,fl:0,hp:0,max:0,h:Math.PI,n:0,steg_:0,vila:0,pts:[]});this.tillTronen()}
 tillTronen(){const t=this.w.tron;this.x=t.x;this.y=t.y;this.z=t.z;this.h=Math.PI;this.byt('tron')}
 byt(l){this.lage=l;this.lt=0;this.u.f.geometry=face(MIN[l]);this.u.yr.visible=l=='yr';if(l!='yr')this.gradd=0}
 get med(){return this.max>0&&!['tron','dod','borta'].includes(this.lage)}
 // ---- längs vägen: kungen står på stigen, hoppar iväg punkt för punkt och till sist hem till tronen ----
 stall(x,z){this.x=x;this.z=z;this.y=this.w.led.H(x,z);const p=this.w.sp[0];this.h=Math.atan2(p.x-x,p.z-z);this.byt('skratt');this.w.bst(x,this.y+1,z,30,8,[rgb(this.w.kf,1.3)],.4,0,8)}
 ivag(pts){this.pts=pts.concat([null]);this.nasta()}
 nasta(){const p=this.pts.shift(),t=this.w.tron;if(p===undefined){this.tillTronen();return}this.byt('fly');this.fx=this.x;this.fy=this.y;this.fz=this.z;if(p){this.tx=p[0];this.tz=p[1];this.ty=this.w.led.H(...p);this.tt=.62;this.hh=3}else{this.tx=t.x;this.ty=t.y;this.tz=t.z;const d=Math.hypot(t.x-this.x,t.z-this.z);this.tt=cl(d/75,1.1,2.6);this.hh=10+d*.12}this.vq=7;sfx.boing({g:.6,r:.8})}
 // ---- striden ----
 borja(){const n=this.w.sp.filter(p=>!p.borta).length;this.hp=this.max=(80+this.w.niva_*10)*(n>1?1.7:1);this.n=0;this.arga=0;this.pts=[];this.flytt=0;const g=this.w.gard;if(this.w.vard)this.sikta(g.x,g.z+4,1.5);else this.byt('hopp')}
 sikta(x,z,tt){const o={x,z,y:0};this.w.fri(o,2.6);this.fx=this.x;this.fy=this.y;this.fz=this.z;this.tx=o.x;this.tz=o.z;this.ty=this.w.led.H(o.x,o.z);this.tt=tt;this.stor=tt>1.1;this.hh=this.stor?9:2.4;this.vq=6;this.byt('hopp')}
 steg(dt){const w=this.w;this.lt+=dt;this.fl*=1-Math.min(1,dt*7);this.vq+=(-this.q*95-this.vq*5)*dt;this.q=cl(this.q+this.vq*dt,-.45,.5);this.vlut+=(-this.lut*90-this.vlut*7)*dt;this.lut=cl(this.lut+this.vlut*dt,-.4,.4);w.ma.value.w*=this.lage=='hopp'&&this.stor?1:1-Math.min(1,dt*9);
  if(this.lage=='borta')return;const[p]=w.narmast(this);
  if(this.lage=='tron')this.h=Math.PI+Math.sin(w.t*.8)*.4;
  else if(this.lage=='skratt'&&!this.max){this.h+=ang(Math.atan2(p.x-this.x,p.z-this.z)-this.h)*Math.min(1,dt*5)}
  else if(this.lage=='fly'){const n=cl(this.lt/this.tt,0,1),y0=this.y;this.x=this.fx+(this.tx-this.fx)*n;this.z=this.fz+(this.tz-this.fz)*n;this.y=this.fy+(this.ty-this.fy)*n+Math.sin(n*Math.PI)*this.hh;this.vy=(this.y-y0)/Math.max(dt,.001);this.h+=ang(Math.atan2(this.tx-this.x,this.tz-this.z)-this.h)*Math.min(1,dt*8);if(this.tt>1&&R()<.7)w.P.add(w.C.x+this.x+R()*2-1,w.C.y+this.y,w.C.z+this.z+R()*2-1,0,-2,0,.8,.45,...rgb(w.kf,1.4),1,0,3);if(n>=1){this.vq=-6;if(this.tt<1){sfx.squash({g:.6});w.kladd(this.x,this.z,2.2,w.kf);w.bst(this.x,this.y+.3,this.z,18,7,[rgb(w.kf,1.3)],.4,0,8)}this.nasta()}}
  else if(this.max&&w.vard)this.strid(dt,p);else if(this.max)this.folj(dt);
  this.rita(dt)}
 strid(dt,p){const w=this.w,l=this.lage;
  if(l=='hopp'){const n=cl(this.lt/this.tt,0,1),y0=this.y;this.x=this.fx+(this.tx-this.fx)*n;this.z=this.fz+(this.tz-this.fz)*n;this.y=this.fy+(this.ty-this.fy)*n+Math.sin(n*Math.PI)*this.hh;this.vy=(this.y-y0)/Math.max(dt,.001);if(this.stor)w.ma.value.set(this.tx,this.tz,3.8,.35+.65*n);if(n>=1){this.y=this.ty;this.n++;this.land();if(this.stor&&w.film)this.byt('skratt');else if(this.stor){this.trick();this.byt('yr')}else{this.vila=this.hp<this.max*.18?.2:.5;this.byt(this.hp<this.max*.18?'radd':'vila')}}}
  else if(l=='skratt'){this.vand(p,dt);if(!w.film){this.vila=.5;this.byt('vila')}}
  else if(l=='yr'){if(this.lt>2.2){this.vila=.6;this.byt('vila')}}
  else if(l=='arg'){this.vand(p,dt);if(this.lt>1.2){w.kalla(this);this.vila=.4;this.byt('vila')}}
  else if(l=='vila'||l=='radd'){this.vand(p,dt);this.vila-=dt;if(this.vila<0){const k=this.hp/this.max;
    // han blir arg när två tredjedelar och när en tredjedel är kvar, och rädd på slutet
    if(this.arga<(k<.34?2:k<.67?1:0)){this.arga++;this.byt('arg');sfx.mega({r:.6,g:.6});return}
    const a=Math.atan2(p.x-this.x,p.z-this.z);if(k<.18){const b=a+Math.PI+(R()-.5)*1.6,g=w.gard,d=Math.hypot(this.x-g.x,this.z-g.z),c=d>13?Math.atan2(g.x-this.x,g.z-this.z)+(R()-.5):b;this.sikta(this.x+Math.sin(c)*6.5,this.z+Math.cos(c)*6.5,.62)}
    else if(this.n%4==3)this.sikta(p.x+p.vx*.35,p.z+p.vz*.35,1.45);else{const b=a+(R()-.5)*.9;this.sikta(this.x+Math.sin(b)*4.6,this.z+Math.cos(b)*4.6,.72)}}}
  else if(l=='dod'&&this.lt>.85)this.small()}
 vand(p,dt){this.h+=ang(Math.atan2(p.x-this.x,p.z-this.z)-this.h)*Math.min(1,dt*4)}
 // gästens skärm följer värdens kung
 folj(dt){const t=this.til;if(this.lage=='dod'){if(this.lt>.85)this.small();return}if(!t)return;const a=Math.min(1,dt*15),y0=this.y;this.x+=(t.x-this.x)*a;this.y+=(t.y-this.y)*Math.min(1,dt*20);this.z+=(t.z-this.z)*a;this.h+=ang(t.h-this.h)*a;this.vy=(this.y-y0)/Math.max(dt,.001);this.vila=.5}
 land(){const w=this.w;this.vq=-6.5;w.bst(this.x,this.y+.3,this.z,30,11,[rgb(w.kf,1.2),[.9,.9,.8]],.5,0,9);w.kladd(this.x,this.z,this.stor?4.6:3,w.kf);sfx.squash();sfx.thud(1);w.skaka(this.stor?1:.45);if(this.stor){w.ring(this.x,this.z,w.kl2,9.5,17,true);if(w.kt==3||w.kt==4&&(this.n>>2)%3==2)w.senare(.75,()=>{w.ring(this.x,this.z,w.kf,9.5,17,true);sfx.squash()})}}
 // varje kung har ett eget trick efter det stora hoppet: 1 solfjäder av klet, 2 regn av klet, 3 dubbla ringar (i land), 4 allt i tur och ordning
 trick(){const w=this.w,t=w.kt==4?1+(this.n>>2)%3:w.kt,ut=q=>w.klet(q,true);if(t==1){const[p]=w.narmast(this),h=Math.atan2(p.x-this.x,p.z-this.z);for(let i=-2;i<3;i++)ut([this.x,this.y+3.4,this.z,Math.sin(h+i*.42)*10,w.G*.42,Math.cos(h+i*.42)*10])}
  if(t==2)for(let i=0;i<9;i++){const p=w.sp[i%w.sp.length],q=p.borta?w.sp[0]:p;ut([q.x+(R()-.5)*(i<2?3:15),q.y+15+i*2.4,q.z+(R()-.5)*(i<2?3:15),0,0,0])}}
 // n skada från riktningen (dx,dz). Han tål hälften så mycket när han är yr
 traffa(n,dx,dz,p,vap){const w=this.w;/* tårta i ansiktet: kungen ser ingenting och blir yr en stund */if(vap=='pie'&&w.vard&&(this.lage=='vila'||this.lage=='radd')&&!(this.krT>w.t)){this.krT=w.t+9;this.byt('yr');this.gradd=1}if(this.lage=='yr')n*=2;if(w.vard)this.hp-=n;this.fl=1;this.vq-=2.2;if(dx||dz){this.lutH=Math.atan2(dx,dz);this.vlut+=1.6}w.ui.kung(Math.max(0,this.hp/this.max));w.bst(this.x,this.y+3,this.z,this.lage=='yr'?16:8,8,[rgb(w.kf,1.2),rgb(w.kl2)],.34,0,12);if(R()<.35)w.stjarna(this.x,this.y+3.5,this.z,false,8);sfx.hit({g:.6,r:this.lage=='yr'?1.05:.75});if(p)w.kombo(p,.34);if(w.vard&&this.hp<=0)w.kungDor()}
 dor(){this.byt('dod');this.w.ma.value.w=0}
 small(){const w=this.w,{x,y,z}=this;sfx.bang();sfx.splat();sfx.cheer();const c=[rgb(w.kf,1.4),rgb(w.kf),rgb(w.kl2),[1,1,1]];w.bst(x,y+2.5,z,170,17,c,.75,0,12);w.bst(x,y+2.5,z,120,15,[[1,.2,.15],[1,.75,.1],[.2,.5,1],[.75,.3,.95],[1,1,1]],.34,1,5);w.ring(x,z,'#ffd23a',20,26);w.ring(x,z,w.kl2,13,26);w.kladd(x,z,6.5,w.kf);
  // han krymper, tappar kronan och smiter med pokalen
  this.u.crown.visible=false;this.pok.position.y=2;this.pok.scale.setScalar(2);this.byt('borta');this.o.scale.setScalar(.72);this.flyr={t:-4.1,x,y,z};this.h=Math.atan2(w.narmast(this)[0].x-x,w.narmast(this)[0].z-z);const cr=crown(w.M);cr.scale.setScalar(2.2);w.root.add(cr);this.kr={o:cr,x,y:y+4,z,vy:11,vx:Math.cos(this.h)*2.6,vz:-Math.sin(this.h)*2.6};w.segern()}
 rita(dt){const o=this.o,u=this.u,w=this.w;if(w.kt==4){u.m.color.setHSL((w.t*.12)%1,.95,.55);u.m.emissive.copy(u.m.color)}const k=RORELSE[this.lage](this);u.m.emissiveIntensity=.20+this.fl*1.5+(this.lage=='dod'?.3+this.lt*2.4:0)+(this.lage=='arg'?.5+.4*Math.sin(this.lt*30):0);const s=this.s*(this.max?.76+.24*Math.max(0,this.hp/this.max):1)*(this.lage=='dod'?1+this.lt*.35:1),q=cl(this.q+(k.q||0),-.5,.55),sx=(k.sx||0)*this.s;
  o.position.set(this.x+Math.cos(this.h)*sx,this.y+(k.y||0),this.z-Math.sin(this.h)*sx);o.rotation.set((k.rx||0)+this.lut*Math.cos(this.lutH-this.h),this.h,(k.rz||0)-this.lut*Math.sin(this.lutH-this.h),'YXZ');o.scale.set(s*(1-q*.55),s*(1+q),s*(1-q*.55));if(u.yr.visible)u.yr.rotation.y=this.lt*4;if(this.gradd&&!u.gr)o.add(u.gr=graddeMesh());if(u.gr)u.gr.visible=!!this.gradd}
 // efter segern: kronan studsar kvar och han skuttar hem mot nästa ö
 efter(dt){const w=this.w,o=this.o;if(this.kr){const q=this.kr;q.vy-=16*dt;q.y+=q.vy*dt;const g=w.led.H(q.x,q.z)+.5;if(q.y<g){q.y=g;q.vy=Math.abs(q.vy)*.5;q.vx*=.55;q.vz*=.55}q.x+=q.vx*dt;q.z+=q.vz*dt;q.o.position.set(q.x,q.y+.2,q.z);q.o.rotation.y+=dt*3}
  const q=this.flyr;if(!q)return;q.t+=dt;const t=q.t;if(t<0){/* först hoppar han till, sedan sjunker han ihop och ser på dem som vann */const l=cl((t+3.3)/.8,0,1),a=Math.sin(t*3.2)*.03*l,k=.72;o.position.set(q.x,q.y+Math.abs(Math.sin(t*22))*.5*(1-l),q.z);o.rotation.set(.16*l,this.h,Math.sin(t*1.6)*.05*l,'YXZ');o.scale.set(k*(1+.07*l-a),k*(1-.13*l+a),k*(1+.07*l-a))}else if(t<4){const h=(t*1.15)%1,n=Math.min(1,t/3.2),tr=w.tron;o.position.set(q.x+(tr.x-q.x)*n,q.y+Math.sin(h*Math.PI)*2.2+n*n*n*34,q.z+(tr.z+14-q.z)*n);o.rotation.set(0,Math.sin(t*9)*.5+(t<.9?Math.PI:0),0);if(R()<.6)w.P.add(w.C.x+o.position.x,w.C.y+o.position.y+.5,w.C.z+o.position.z,R()-.5,R(),R()-.5,.6,.3,...rgb(w.kf,1.4),1,0,3);if(h<.12&&t>.2&&!(this.flT>w.t)){this.flT=w.t+.4;sfx.boing({g:.6})}}else{o.visible=false;this.flyr=null}}
 // ---- till den andra paddan ----
 snap(r){return[KLAGE.indexOf(this.lage),r(this.x),r(this.y),r(this.z),r(this.h),r(this.hp),r(this.max),this.n|0,(this.stor?1:0)|(this.gradd?2:0),r(this.tx||0),r(this.tz||0),r(this.w.ma.value.w)]}
 ta(b){if(!this.max||['dod','borta'].includes(this.lage))return;const l=KLAGE[b[0]];this.til={x:b[1],y:b[2],z:b[3],h:b[4]};if(b[5]<this.hp)this.fl=Math.max(this.fl,.7);if(b[5]!==this.hp){this.hp=b[5];this.max=b[6]||1;this.w.ui.kung(Math.max(0,this.hp/this.max))}this.stor=!!(b[8]&1);const gr=b[8]&2?1:0;if(l=='hopp'&&this.stor)this.w.ma.value.set(b[9],b[10],3.8,b[11]);if(b[7]>this.n){this.n=b[7];this.x=b[1];this.z=b[3];this.y=this.w.led.H(this.x,this.z);this.land()}if(l&&l!=this.lage&&!['dod','borta','tron','fly'].includes(l)){this.byt(l);if(l=='arg')sfx.mega({r:.6,g:.6})}this.gradd=gr}
}
