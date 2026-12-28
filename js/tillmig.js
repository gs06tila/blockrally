// Slutet på vinterön: lyktan som var hans. Vännen bär med sig den från sjön, och när kungen har krympt räcker barnet den till honom.
// Klippet heter tillmig och står i klipp.js. Här finns lyktan, var alla står och norrskenet.
import * as THREE from 'three';
import {cl,ang,rgb,R} from './gele.js';
import {sfx,say} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {norr} from './sky.js';
import {Lyktor as Form} from './vinter.js';
const mj=x=>{x=cl(x,0,1);return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k,LANGT=5.6,NARA=2.9,STORLEK=1.0,V=new THREE.Vector3(),HAND=new THREE.Vector3(1.64,.74,.40);
/* lage: null (hänger kvar vid sjön), van (vännen bär den), jag (barnet bär den), kung (hans egen) */
export class Tillmig{
 constructor(w){this.w=w;this.lage=null;this.F=new Form(w.root,[{x:0,y:-60,z:0,s:STORLEK}],'kungslykta');this.F.satt(0,1,true);this.sken=0;this.flyg=null;norr.value=0}
 // från och med nu är lyktan med på resan, och stolpen vid sjön står tom
 med(){const Y=this.w.lyktor;Y.K.tagen=true;Y.kungG.visible=Y.glas.visible=false;this.lage='van'}
 // kungens hand, där bygeln hänger. Rörelsen 'haller' lyfter armen åt sidan så att lyktan går fri från kroppen
 handen(k){if(!this.punkt){this.punkt=new THREE.Object3D();this.punkt.position.copy(HAND);k.u.fig.fast('hand_H',this.punkt)}this.punkt.updateWorldMatrix(true,false);const v=V.setFromMatrixPosition(this.punkt.matrixWorld);this.w.root.worldToLocal(v);return[v.x,v.y-.10,v.z]}
 // var lyktans bygel ska vara just nu
 plats(){const w=this.w,k=w.kung;if(this.lage=='kung')return[...this.handen(k),k.h]
  const p=this.lage=='jag'?w.egna[0]:w.van[0]||w.egna[0],g=p.f.g,h=p.slade?p.h:g.rotation.y,s=Math.sin(h),c=Math.cos(h),u=this.lage=='jag'?[.80,1.42,-.30]:[.72,1.36,-.34];return[g.position.x+s*u[0]+c*u[2],g.position.y+u[1],g.position.z+c*u[0]-s*u[2],h]}
 steg(dt){const w=this.w,k=w.kung;if(this.pa)this.scen(dt);norr.value+=(this.sken-norr.value)*(1-Math.exp(-dt*.9));
  if(!this.lage){return}const[x,y,z,h]=this.plats(),q=this.p||(this.p={x,y,z}),nu=w.t-(this.byttT??-9),e=this.byttT!=null&&nu<.7?mj(nu/.7):1;/* lyktan räcks över i en liten båge */
  if(e<1){q.x=lp(this.fran.x,x,e);q.y=lp(this.fran.y,y,e)+Math.sin(e*Math.PI)*.25;q.z=lp(this.fran.z,z,e);if(this.lage=='kung'){/* i en båge utanför hans kropp */const b=Math.sin(e*Math.PI)*.75;q.x+=(Math.cos(k.h)*.75+Math.sin(k.h)*.5)*b;q.z+=(Math.cos(k.h)*.5-Math.sin(k.h)*.75)*b}}else{q.x=x;q.y=y;q.z=z}
  this.F.flytta(0,q.x,q.y,q.z,h);this.F.steg(dt);if(R()<dt*5)w.P.add(w.C.x+q.x,w.C.y+q.y-.5,w.C.z+q.z,(R()-.5)*.5,.5,(R()-.5)*.5,.8,.09,2.4,1.5,.5,1,2,1)}
 till(l){this.fran={...(this.p||this.w.egna[0])};this.byttT=this.w.t;this.lage=l}
 // ---- slutet ----
 // alla ställer sig framför kungen: barnet i mitten, vännerna bredvid
 samlas(){const w=this.w,k=w.kung,q=k.flyr||k,g=w.gard,d=Math.hypot(g.x-k.x,g.z-k.z);if(!this.lage)this.med();this.pa=1;this.gang=0;
  // han står så att det finns plats framför honom
  this.k={x:k.x,z:k.z};this.h=k.h=d>5?Math.atan2(g.x-k.x,g.z-k.z):Math.PI;const s=Math.sin(this.h),c=Math.cos(this.h),st=(o,a,f)=>{o.x=k.x+c*a+s*f;o.z=k.z-s*a+c*f;o.y=w.led.H(o.x,o.z);o.vx=o.vz=o.vy=0;o.v=0;o.luft=false;o.h=Math.atan2(k.x-o.x,k.z-o.z);o.sprang=null;o.lurar=null};this.st=st;
  st(w.egna[0],0,LANGT);w.sp.forEach(p=>{if(p!==w.egna[0]&&!p.borta)st(p,-1.9,LANGT+.4)});w.van.forEach((v,i)=>st(v,[1.9,3.6,-3.6,5.2][i%4],LANGT+.5+i*.2))}
 // barnet går fram med lyktan
 scen(dt){const w=this.w,p=w.egna[0],k=w.kung;if(this.gang>0){this.gang+=dt;const u=cl((this.gang-.2)/2.6,0,1),f=lp(LANGT,NARA,mj(u)),x0=p.x,z0=p.z;this.st(p,0,f);p.v=Math.hypot(p.x-x0,p.z-z0)/Math.max(dt,.001)}
  if(this.flyg){const F=this.flyg,q=k.flyr;F.t+=dt;if(q){const u=F.t,n=mj(u/4.6);/* först ett par glada skutt, sedan rakt upp i norrskenet */q.x=F.x+15*n*n;q.z=F.z+9*n*n;q.y=F.y+Math.abs(Math.sin(u*3.6))*(u<1.7?.9:0)+Math.pow(Math.max(0,u-1.1),2)*2.0;k.h+=ang(Math.atan2(15,9)-k.h)*Math.min(1,dt*4);if(R()<.8)w.P.add(w.C.x+q.x,w.C.y+q.y+.6,w.C.z+q.z,R()-.5,-.5,R()-.5,1.1,.18,2.4,1.5,.5,1,2,1)}}}
 // figurerna medan scenen pågår: de står där de är ställda. Svarar true när den har tagit hand om figuren
 figur(p,dt){if(!this.pa)return false;const w=this.w;p.luft=p.y>w.led.H(p.x,p.z)+.05;if(p.van)w.ritaVan(p,dt,false,p.luft);else w.ritaSp(p,dt,false);p.f.gun.visible=false;return true}
 slut(){const w=this.w,k=w.kung;if(!this.pa)return;this.pa=0;this.flyg=null;this.lage=null;this.F.flytta(0,0,-60,0);this.sken=1.5;w.palats.satt(0,.85);k.flyr=null;k.o.visible=false;for(const l of w.lyktor.l)if(l.gard)w.lyktor.tand(l,null,false);w.segern()}
 slapp(){this.F.slapp();norr.value=0}}
export const SLUTVERB={
 taLykta(f){f.w.tillmig.med();const v=f.w.van[0];if(v&&!f.hoppad)say(v.char,'glad',{g:.7})},
 // kattlyktan blir fri: den andra vännen springer fram och de ser på varandra
 motas(f){const w=f.w,a=f.roll('van'),b=f.roll('kompis');if(!b||b===a)return;const q=w.bur.find(q=>q.char===a.char)||a,n=w.led.near(q.x,q.z),l=Math.hypot(n.px-q.x,n.pz-q.z)||1,dx=(n.px-q.x)/l,dz=(n.pz-q.z)/l;/* framför lyktan, på stigens sida, så att kameran ser dem båda */a.x=q.x+dx*3.6-dz*.85;a.z=q.z+dz*3.6+dx*.85;b.x=a.x+dz*1.7;b.z=a.z-dx*1.7;for(const v of[a,b]){v.stilla=1;v.vy=0;v.y=w.led.H(v.x,v.z)}a.h=Math.atan2(b.x-a.x,b.z-a.z);b.h=a.h+Math.PI},
 // de tittar åt samma håll: mot palatset
 vand2(f){for(const n of['van','kompis']){const v=f.roll(n),t=f.w.tron;if(v)v.h=Math.atan2(t.x-v.x,t.z-v.z)}},
 hoppa2(f){for(const n of['van','kompis']){const v=f.roll(n);if(v&&v.stilla)v.vy=6}},
 varm(f){f.w.palats.satt(0,1)},
 morker(f){for(const l of f.w.lyktor.l)if(l.gard)f.w.lyktor.slack(l,.5)},
 ge(f){const T=f.w.tillmig;T.till('jag');T.gang=.001;LJUD.stick('modig')},
 far(f){const T=f.w.tillmig,k=f.w.kung;T.gang=9;T.till('kung');k.u.fig.spela('haller',{om:1,mjuk:.35});sfx.star(6);LJUD.stick('lykta',{n:6})},
 norrsken(f,v){f.w.tillmig.sken=v},
 // någon såg att han blev glad. Då får han bråttom
 flyg(f){const T=f.w.tillmig,q=f.w.kung.flyr;f.w.kung.ivagMed();if(q)T.flyg={t:0,x:q.x,y:q.y,z:q.z};sfx.boing({g:.6,r:1.3})}};
