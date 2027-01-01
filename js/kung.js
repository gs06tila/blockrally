// Kung Gelé: sitter på slottet, dyker upp längs vägen och möter spelarna på slottsgården.
import * as THREE from 'three';
import {sfx,say,song} from './audio.js';
import {trophy} from './present.js';
import {R,cl,ang,rgb,TAU,kung} from './gele.js';
import {yrStjarnor,graddeMesh} from './monster.js';
import * as LJUD from './aventyrsljud.js';
import {Isrustning} from './vinter.js';
// Lägen. Rörelserna med samma namn finns i rorelser.js. tron (sitter), vila (laddar om) och borta finns bara här.
const SLAPP=.5/* så långt in i kastet släpper handen */;
export const KLAGE=['tron','skratt','arg','fly','hopp','vila','yr','radd','traff','dod','borta'];
/* Den stora kungen är något han blåser upp sig till. Den lilla är den han är: samma färg, samma bryn, samma sneda tand och samma krona, som blir för stor.
   LITEN är hans riktiga storlek. liten 0-1 säger hur mycket av den lilla som syns, och sval() fyller på eller tömmer honom i ett svep utan klipp */
export const LITEN=.80;/* sekunder efter att han har spruckit */const PLOCK={ledsen:3,stor:7.2};const mj=x=>{x=cl(x,0,1);return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k;
const KHP=120,KANJ=1.5/* på Röda kanjonen */;
export class Kung{
 constructor(w){this.w=w;const o=this.o=kung(w.M,w.kf);this.u=o.userData;this.u.yr=yrStjarnor();this.u.yr.position.y=3.3;this.u.yr.scale.setScalar(1.3);o.add(this.u.yr);w.root.add(o);const p=this.pok=trophy();p.scale.setScalar(1.25);p.position.y=2.35;this.u.topp.add(p);
  Object.assign(this,{kung:1,r:2.3,s:2.2,q:0,vq:0,lut:0,vlut:0,lutH:0,vy:0,fl:0,hp:0,max:0,h:Math.PI,n:0,steg_:0,vila:0,pts:[]});this.liten=0;this.trog=this.lurT=0;this.is=0;this.tillTronen()}
 // han suger i sig gelé i tre klunkar och växer. T: hur lång tid det tar
 sval(till,T=2.2){this.vx={t:0,T,a:this.s,b:till,i:-1};this.u.fig.spela('svaller',{om:1})}
 svalSteg(dt){const v=this.vx,w=this.w;if(!v)return;v.t+=dt;const n=cl(v.t/v.T,0,1)*3,i=Math.min(2,Math.floor(n)),k=(i+mj((n-i-.35)/.5))/3;this.s=lp(v.a,v.b,k);this.liten=1-k;this.u.m.userData.elak.value=k;
  // geléen rinner in mot honom längs marken
  if(n-i<.5)for(let j=0;j<3;j++){const a=R()*TAU,d=this.s*1.1+2.6;w.P.add(w.C.x+this.x+Math.sin(a)*d,w.C.y+this.y+.25,w.C.z+this.z+Math.cos(a)*d,-Math.sin(a)*d*2.1,.5,-Math.cos(a)*d*2.1,.42,.42+.12*i,...rgb(w.kf,1.2),1,0,0)}
  if(n-i>.35&&v.i<i){v.i=i;this.vq=4.5;sfx.squash({g:.45+.15*i,r:1.3-.25*i});sfx.boing({g:.4,r:.9-.2*i})}if(v.t>=v.T){this.s=v.b;this.liten=0;this.vx=null}}
 // kronan: storlek, höjd och lutning. Den är för stor för den lilla kungen och åker ner i pannan
 kronan(s,y,rx=0,rz=.07){const c=this.u.crown;c.scale.setScalar(s);c.position.set(0,y,cl((1.7-y)*.3,0,.16));c.rotation.set(rx,0,rz);c.userData.sammet.visible=y>1.75}
 tillTronen(){const t=this.w.tron;this.x=t.x;this.y=t.y;this.z=t.z;this.h=Math.PI;this.byt('tron')}
 byt(l){this.lage=l;this.lt=0;this.u.fig.min=null;if(!this.liten)this.u.m.userData.elak.value=l=='borta'?0:1;this.u.fig.spela(l,{om:1});this.u.yr.visible=l=='yr';if(l!='yr')this.gradd=0}
 get med(){return this.max>0&&!['tron','dod','borta'].includes(this.lage)}
 // ---- längs vägen: kungen står på stigen, hoppar iväg punkt för punkt och till sist hem till tronen ----
 stall(x,z){this.x=x;this.z=z;this.y=this.w.led.H(x,z);const p=this.w.sp[0];this.h=Math.atan2(p.x-x,p.z-z);this.byt('skratt');this.w.bst(x,this.y+1,z,30,8,[rgb(this.w.kf,1.3)],.4,0,8)}
 ivag(pts){this.pts=pts.concat([null]);this.nasta()}
 nasta(){if(this.stanna){/* han stannar där han landade */this.stanna=false;this.pts=[];this.byt('skratt');return}const p=this.pts.shift(),t=this.w.tron;if(p===undefined){this.tillTronen();return}this.byt('fly');this.fx=this.x;this.fy=this.y;this.fz=this.z;this.hal=p?.[2];if(p){this.tx=p[0];this.tz=p[1];this.ty=this.w.led.H(p[0],p[1]);this.tt=this.hal?1.5:.62;this.hh=this.hal?.12:3}else{this.tx=t.x;this.ty=t.y;this.tz=t.z;const d=Math.hypot(t.x-this.x,t.z-this.z);this.tt=cl(d/75,1.1,2.6);this.hh=10+d*.12}this.vq=7;sfx.boing({g:.6,r:.8})}
 // ---- striden ----
 borja(){const n=this.w.sp.filter(p=>!p.borta).length;/* fler vänner bredvid sig gör kungen tuffare, och den som har haft det svårt möter en lite mindre seg kung */const L=this.w.sp.filter(p=>!p.borta),hn=L.reduce((a,p)=>a+p.hn,0)/L.length;this.hp=this.max=Math.round((KHP+this.w.niva_*12+this.w.van.length*8)*(1-.45*hn)*(n>1?1.7:1)*(this.w.lyktor?.54:this.w.krater?.86:this.w.rep?.pa?KANJ:1)/* på vinterön ska isen bort också */);if(this.w.lyktor){for(const l of this.w.lyktor.l)if(l.gard&&l.tand)this.w.lyktor.slack(l);this.frys()}this.n=0;this.arga=0;this.pts=[];this.flytt=0;if(this.w.rep?.pa){/* han sitter kvar på sin gelé tills klippet låter honom dricka upp den */this.byt('skratt');return}const g=this.w.gard;if(this.w.vard)this.sikta(g.x,g.z+4,1.5);else this.byt('hopp')}
 sikta(x,z,tt){const o={x,z,y:0};if(this.w.krater?.fas=='dans')this.w.krater.bredvid(o,this.x,this.z);this.w.fri(o,2.6);this.fx=this.x;this.fy=this.y;this.fz=this.z;this.tx=o.x;this.tz=o.z;this.ty=this.w.led.H(o.x,o.z);this.tt=tt;this.stor=tt>1.1;this.hh=this.stor?9:2.4;this.vq=6;this.byt('hopp')}
 /* Ett riktigt kast, var han än är: i bilen, på stigen eller i striden. Han tar sats och svingar, och f körs när handen släpper.
    o är något som växer i handen under satsen, så att man hinner se vad som kommer. hand() är var handen är just då */
 kasta(f,o){const fig=this.u.fig,n=fig.regi.namn;this.kastT=0;this.kastF=f;this.kastO=o||null;if(o){o.visible=true;o.scale.setScalar(.01)}fig.spela('kast',{om:1,sen:n&&n!='kast'?n:'vila'});this.garvT=0;sfx.toss?.({g:.3,r:.6})}
 hand(){const u=cl((this.kastT||0)/SLAPP,0,1.2),s=this.s,c=Math.cos(this.h),si=Math.sin(this.h),sid=-.62*s,fr=(-.55+1.25*u*u)*s;return{x:this.x+c*sid+si*fr,y:this.y+(1.55+.75*u-(u>1?(u-1)*2:0))*s,z:this.z-si*sid+c*fr}}
 // skrattar till åt en träff, och fortsätter sedan med det han höll på med
 garva(){const fig=this.u.fig;if(this.kastF||this.garvT>0||['dod','borta','yr','radd'].includes(this.lage))return;this.garvB=fig.regi.namn;this.garvT=1.5;fig.spela('skratt',{om:1,mjuk:.08});sfx.mega({r:.75,g:.35})}
 steg(dt){const w=this.w;this.lt+=dt;
  if(this.kastF){this.kastT+=dt;const o=this.kastO;if(o){const h=this.hand(),u=cl(this.kastT/SLAPP,0,1);o.position.set(h.x,h.y,h.z);o.scale.setScalar((.12+.48*u*u*(3-2*u))*(1+.06*Math.sin(w.t*30)));o.rotation.y+=dt*5}if(this.kastT>=SLAPP){const f=this.kastF;this.kastF=null;if(o)o.visible=false;this.vq=7;f(this.hand())}}
  if(this.garvT>0&&(this.garvT-=dt)<=0&&this.u.fig.regi.namn=='skratt'&&this.garvB&&this.lage!='skratt')this.u.fig.spela(this.garvB,{om:1});this.fl*=1-Math.min(1,dt*7);this.vq+=(-this.q*95-this.vq*5)*dt;this.q=cl(this.q+this.vq*dt,-.45,.5);this.vlut+=(-this.lut*90-this.vlut*7)*dt;this.lut=cl(this.lut+this.vlut*dt,-.4,.4);w.ma.value.w*=this.lage=='hopp'&&(this.stor||this.mosa)?1:1-Math.min(1,dt*9);
  this.svalSteg(dt);if(this.lage=='borta')return;let[p]=w.narmast(this);this.trog-=dt;if((this.lurT-=dt)>0)p=this.lur;
  if(this.lage=='tron')this.h=this.tronH??Math.PI+Math.sin(w.t*.8)*.4;/* tronH: han sitter i något som självt vänder sig, som bilen i kanjonen */
  else if(this.lage=='skratt'&&!this.max){this.h+=ang(Math.atan2(p.x-this.x,p.z-this.z)-this.h)*Math.min(1,dt*5)}
  else if(this.lage=='fly'){const n=cl(this.lt/this.tt,0,1),y0=this.y;this.x=this.fx+(this.tx-this.fx)*n;this.z=this.fz+(this.tz-this.fz)*n;this.y=this.fy+(this.ty-this.fy)*n+Math.sin(n*Math.PI)*this.hh;this.vy=(this.y-y0)/Math.max(dt,.001);if(this.hal)/* halt! */this.h+=dt*11;else this.h+=ang(Math.atan2(this.tx-this.x,this.tz-this.z)-this.h)*Math.min(1,dt*8);if(this.tt>1&&R()<.7)w.P.add(w.C.x+this.x+R()*2-1,w.C.y+this.y,w.C.z+this.z+R()*2-1,0,-2,0,.8,.45,...rgb(w.kf,1.4),1,0,3);if(n>=1){this.vq=-6;if(this.tt<1&&!this.latt/* kikar bara fram, utan plask */){sfx.squash({g:.6});w.kladd(this.x,this.z,2.2,w.kf);w.bst(this.x,this.y+.3,this.z,18,7,[rgb(w.kf,1.3)],.4,0,8)}this.nasta()}}
  else if(this.max&&w.vard){if(!w.krater?.kung(this,dt,p)&&!w.rep?.kung(this,dt,p))this.strid(dt,p)}else if(this.max)this.folj(dt);
  this.rita(dt)}
 /* Isrustningen på vinterön: is går från 1 (hel) till 0 (borta). Så länge den sitter kvar tål han allt. Den smälter i lyktornas sken och spricker av glödande snöbollar.
    Han blåser ut gårdens lyktor och fryser till igen när två tredjedelar och en tredjedel av kraften är kvar */
 // görs medan ön laddar, så att inget hackar till när striden börjar
 isKlar(){if(this.is_)return;this.is=0;this.brist=1;this.is_=new Isrustning(this.u.fig);this.is_.spracka(1)}
 frys(){this.is=1;this.brist=1;this.is_??=new Isrustning(this.u.fig);LJUD.ljud('fryser',{g:.9});this.w.bst(this.x,this.y+2,this.z,40,9,[[.7,.95,1.4],[1,1.05,1.3]],.4,1,6)}
 isSteg(dt){const r=this.is_,w=this.w;if(!r)return;const m=this.is>0?(1-this.is)*.27:1;this.brist+=cl(m-this.brist,-dt*1.6,dt*(m==1?1.1:1.5));r.spracka(this.brist);
  if(this.is>0&&!w.film&&this.max&&this.lage!='hopp'&&w.lyktor.vid(this.x,this.z)>.35){if(R()<dt*26)w.P.add(w.C.x+this.x+(R()-.5)*3,w.C.y+this.y+1+R()*3,w.C.z+this.z+(R()-.5)*3,0,1.6,0,.8,.4,.8,.92,1.1,.5,1,-1);if(w.vard){this.is-=dt/3.4;if(this.is<=0)this.isBrast()}}}
 // svarar true när isen tog emot träffen
 isTraff(dx,dz,p,hopp,vap){if(!(this.is>0))return false;const w=this.w,g=w.glod||vap,x=this.x-dx*this.r,z=this.z-dz*this.r;this.vq-=1.4;if(g||hopp){if(p){p.vilse=0;w.kombo(p,.34)}this.fl=.5;w.bst(x,this.y+2.4,z,18,8,[[.75,.95,1.35],[1,1.05,1.3],[2.2,1.4,.5]],.34,1,10);LJUD.ljud('isknak',{g:.6,r:1.1+.3*this.is});if(w.vard){this.is-=hopp&&!g?.10:vap?.3:.15;if(this.is<=0)this.isBrast()}return true}
  w.bst(x,this.y+2.4,z,9,6,[[.8,.95,1.2],[1,1,1]],.22,0,7);LJUD.ljud('isping',{g:.7});if(p&&p.egen&&!p.van&&!w.fjT){p.kalla=(p.kalla||0)+1;if(!(this.tips>w.t)&&p.kalla%3==2){this.tips=w.t+4;w.visaBubbla(p,['gnista','pil','lykta'],2.8)}}return true}
 isBrast(){const w=this.w;this.is=0;for(const p of w.egna)p.kalla=0;w.bst(this.x,this.y+2.4,this.z,90,13,[[.75,.95,1.35],[1,1.05,1.3],[.5,.8,1.2]],.5,1,12);w.ring(this.x,this.z,'#aee4ff',12,20);sfx.bang({g:.6});LJUD.ljud('smalter',{g:.9});LJUD.stick('modig');w.skaka(.8);this.vq=-5;if(w.vard){for(let i=0;i<4;i++)w.stjarna(this.x,this.y+3,this.z,false,7);if(this.lage!='hopp')this.byt('yr')}}
 // han drar in luft och blåser ut lyktorna, en i taget
 blasUt(){const w=this.w;LJUD.ljud('pust');this.vq=6;w.lyktor.l.filter(l=>l.gard).forEach((l,i)=>w.senare(.25+i*.18,()=>w.lage=='boss'&&w.lyktor.slack(l)));this.frys()}
 strid(dt,p){const w=this.w,l=this.lage;
  if(l=='hopp'){const n=cl(this.lt/this.tt,0,1),y0=this.y;this.x=this.fx+(this.tx-this.fx)*n;this.z=this.fz+(this.tz-this.fz)*n;this.y=this.fy+(this.ty-this.fy)*n+Math.sin(n*Math.PI)*this.hh;this.vy=(this.y-y0)/Math.max(dt,.001);if(this.stor)w.ma.value.set(this.tx,this.tz,3.8,.35+.65*n);if(n>=1){this.y=this.ty;this.n++;this.land();if(this.stor&&w.film)this.byt('skratt');else if(this.stor){this.trick();this.byt('yr')}else{this.vila=this.hp<this.max*.18?.2:.5;this.byt(this.hp<this.max*.18?'radd':'vila')}}}
  else if(l=='skratt'){this.vand(p,dt);if(!w.film){this.vila=.5;this.byt('vila')}}
  else if(l=='yr'){if(this.lt>2.2){this.vila=.6;this.byt('vila')}}
  else if(l=='arg'){this.vand(p,dt);if(this.lt>1.2){w.kalla(this);this.vila=.4;this.byt('vila')}}
  else if(l=='vila'||l=='radd'){this.vand(p,dt);this.vila-=dt*(1.1-.4*(p.hn||0))*(this.trog>0?.4:1);if(this.vila<0){const k=this.hp/this.max;
    // han blir arg när två tredjedelar och när en tredjedel är kvar, och rädd på slutet
    if(this.arga<(k<.34?2:k<.67?1:0)){this.arga++;this.byt('arg');if(w.lyktor)this.blasUt();sfx.mega({r:.6,g:.6});return}
    const a=Math.atan2(p.x-this.x,p.z-this.z);if(k<.18){const b=a+Math.PI+(R()-.5)*1.6,g=w.gard,d=Math.hypot(this.x-g.x,this.z-g.z),c=d>13?Math.atan2(g.x-this.x,g.z-this.z)+(R()-.5):b;this.sikta(this.x+Math.sin(c)*6.5,this.z+Math.cos(c)*6.5,.62)}
    else if(this.n%4==3)this.sikta(p.x+p.vx*.35,p.z+p.vz*.35,1.45);else{const b=a+(R()-.5)*.9;this.sikta(this.x+Math.sin(b)*4.6,this.z+Math.cos(b)*4.6,.72)}}}
  else if(l=='dod'&&this.lt>.85)this.small()}
 vand(p,dt){this.h+=ang(Math.atan2(p.x-this.x,p.z-this.z)-this.h)*Math.min(1,dt*4)}
 // gästens skärm följer värdens kung
 folj(dt){const t=this.til;if(this.lage=='dod'){if(this.lt>.85)this.small();return}if(!t)return;const a=Math.min(1,dt*15),y0=this.y;this.x+=(t.x-this.x)*a;this.y+=(t.y-this.y)*Math.min(1,dt*20);this.z+=(t.z-this.z)*a;this.h+=ang(t.h-this.h)*a;this.vy=(this.y-y0)/Math.max(dt,.001);this.vila=.5}
 land(){const w=this.w;this.vq=-6.5;w.bst(this.x,this.y+.3,this.z,30,11,[rgb(w.kf,1.2),[.9,.9,.8]],.5,0,9);w.kladd(this.x,this.z,this.stor||this.mosa?4.6:3,w.kf);sfx.squash();sfx.thud(1);w.skaka(this.stor?1:.45);if(w.rep?.pa)w.rep.landat(this.stor,this.mosa);else if(this.stor){w.ring(this.x,this.z,w.kl2,9.5,17,true);if(w.kt==3||w.kt==4&&(this.n>>2)%3==2)w.senare(.75,()=>{w.ring(this.x,this.z,w.kf,9.5,17,true);sfx.squash()})}}
 // varje kung har ett eget trick efter det stora hoppet: 1 solfjäder av klet, 2 regn av klet, 3 dubbla ringar (i land), 4 allt i tur och ordning
 trick(){const w=this.w,t=w.kt==4?1+(this.n>>2)%3:w.kt,ut=q=>w.klet(q,true);if(t==1){const[p]=w.narmast(this),h=Math.atan2(p.x-this.x,p.z-this.z);for(let i=-2;i<3;i++)ut([this.x,this.y+3.4,this.z,Math.sin(h+i*.42)*10,w.G*.42,Math.cos(h+i*.42)*10])}
  if(t==2)for(let i=0;i<9;i++){const p=w.sp[i%w.sp.length],q=p.borta?w.sp[0]:p;ut([q.x+(R()-.5)*(i<2?3:15),q.y+15+i*2.4,q.z+(R()-.5)*(i<2?3:15),0,0,0])}}
 // n skada från riktningen (dx,dz). Han tål hälften så mycket när han är yr
 traffa(n,dx,dz,p,vap){const w=this.w;/* tårta i ansiktet: kungen ser ingenting och blir yr en stund */if(vap=='pie'&&w.vard&&(this.lage=='vila'||this.lage=='radd')&&!(this.krT>w.t)){this.krT=w.t+9;this.byt('yr');this.gradd=1}if(this.lage=='yr')n*=w.krater?.fas=='fast'?2.4+3*(p?.hn||0):2;if(w.vard)this.hp-=n*(1+Math.max(0,(p?.hn||0)-.5))/* den som har det svårt orkar igenom utan supervapen */;this.fl=1;this.vq-=2.2;if(dx||dz){this.lutH=Math.atan2(dx,dz);this.vlut+=1.6}w.ui.kung(Math.max(0,this.hp/this.max));w.bst(this.x,this.y+3,this.z,this.lage=='yr'?16:8,8,[rgb(w.kf,1.2),rgb(w.kl2)],.34,0,12);if(R()<.35)w.stjarna(this.x,this.y+3.5,this.z,false,8);sfx.hit({g:.6,r:this.lage=='yr'?1.05:.75});if(p)w.kombo(p,.34);if(w.vard&&this.hp<=0)w.kungDor()}
 dor(){this.is=0;this.byt('dod');this.w.ma.value.w=0}
 small(){const w=this.w,{x,y,z}=this;sfx.bang();sfx.splat();const c=[rgb(w.kf,1.4),rgb(w.kf),rgb(w.kl2),[1,1,1]];
  // geléen far ut åt sidorna, så att man hela tiden ser honom krympa i mitten
  for(let i=0;i<70;i++){const a=R()*TAU,v=9+R()*9,k=c[i%3];w.P.add(w.C.x+x+Math.sin(a)*2.2,w.C.y+y+.4+R()*1.6,w.C.z+z+Math.cos(a)*2.2,Math.sin(a)*v,2+R()*5,Math.cos(a)*v,.7+R()*.4,.5+R()*.35,...k,1,0,14)}
  w.bst(x,y+6,z,70,15,[[1,.2,.15],[1,.75,.1],[.2,.5,1],[.75,.3,.95],[1,1,1]],.34,1,5);w.ring(x,z,'#ffd23a',20,26);w.ring(x,z,w.kl2,13,26);w.kladd(x,z,6.5,w.kf);
  this.S0=this.s*1.15;this.byt('borta');this.max=0;this.flyr={u:0,x,y,z};this.h=Math.atan2(w.narmast(this)[0].x-x,w.narmast(this)[0].z-z);this.u.fig.spela('pyser',{om:1,mjuk:.06})}
 // klippet är slut eller överhoppat: då behöver ingen vänta på honom
 snabba(){const q=this.flyr;if(q&&q.u<PLOCK.stor)q.u=PLOCK.stor-.001}
 rita(dt){this.isSteg(dt);const o=this.o,u=this.u,w=this.w;if(w.kt==4){u.m.color.setHSL((w.t*.12)%1,.95,.55);u.m.emissive.copy(u.m.color)}const fig=u.fig,P=fig.plus,fl=this.lage=='fly'||this.lage=='hopp';/* i luften släpar armarna efter: upp när han faller, ner när han far uppåt */P.q=fl?cl(this.vy*.012,-.1,.22):0;P.VU=P.HU=fl?cl(-this.vy*.06,-.5,.95):0;P.nick=fl?cl(-this.vy*.015,-.2,.2):0;fig.steg(dt);u.m.emissiveIntensity=.08+this.fl*.8+(this.lage=='dod'?.05+this.lt*.45:0)+(this.lage=='arg'?.16+.12*Math.sin(this.lt*30):0);/* han krymper i sex steg, med en skvätt gelé varje gång, så att man ser att träffarna tar */const st=this.max?Math.ceil(cl(this.hp/this.max,0,1)*6):6;if(this.st>st&&st&&this.max){this.vq-=5;sfx.squash({g:.5,r:1.2});w.bst(this.x,this.y+2,this.z,26,9,[rgb(w.kf,1.3),rgb(w.kl2)],.5,0,12);w.kladd(this.x+R()*4-2,this.z+R()*4-2,1.6+R(),w.kf)}this.st=st;this.hk=this.max?(this.hk??1)+(st/6-(this.hk??1))*Math.min(1,dt*9):1;const hk=this.hk,s=this.s*(this.rs||1)*(this.lage=='dod'?lp(.50,1.15,Math.pow(cl(this.lt/.85,0,1),.7)):.50+.50*hk)/* han tappar gelé för varje träff */,li=Math.max(this.liten,this.lage=='dod'?0:(1-hk)*.6),q=cl(this.q,-.5,.55);
  this.r=this.max?1.3+1*hk:2.3;this.kronan(lp(1.12,1.34,li),lp(2.10,2.07,li),lp(0,-.10,li));o.position.set(this.x,this.y-.05*s,this.z);o.rotation.set(this.lut*Math.cos(this.lutH-this.h),this.h,-this.lut*Math.sin(this.lutH-this.h),'YXZ');this.iLoop?.(o)/* uppochner i biljaktens loop */;o.scale.set(s*(1-q*.55),s*(1+q),s*(1-q*.55));if(u.yr.visible)u.yr.rotation.y=this.lt*4;if(this.gradd&&!u.gr)fig.fast('mitt',u.gr=graddeMesh());if(u.gr)u.gr.visible=!!this.gradd}
 /* Efter segern, i ett enda svep: luften går ur honom, kronan faller ner över ögonen, han skjuter upp den och ser på dem som vann.
    Sedan kramar han pokalen, suger i sig gelé så att han blir stor igen, och hoppar hem mot nästa ö. På den sista ön (w.sista) stannar han liten */
 // lyktan i handen, pokalen på huvudet och iväg. Resten sköter Tillmig
 ivagMed(){const q=this.flyr,pk=this.pok;if(!q)return;q.med=1;this.u.topp.add(pk);pk.scale.setScalar(1.25);pk.position.set(0,2.35,0);pk.rotation.set(0,0,0);this.u.fig.spela('haller',{om:1,mjuk:.15})}
 efter(dt){const w=this.w,o=this.o,q=this.flyr,u_=this.u,fig=u_.fig;if(!q)return;const f=q.u,u=q.u+=dt,vid=t=>f<t&&u>=t,pk=this.pok,lykt=!!w.lyktor||!!w.krater;
  if(q.med){o.position.set(q.x,q.y-.05*LITEN,q.z);o.rotation.set(0,this.h,0,'YXZ');this.kronan(1.34,2.07,-.1,.1)}else if(u<PLOCK.stor||lykt/* på vinterön är han liten tills han får sin lykta */||w.rep/* i kanjonen blir han inte stor igen: han åker till månen som den han är */){const n=mj(u/.95),s=lp(this.S0,LITEN,n)*(1+(u<1.1?.05*Math.sin(u*60)*(1-u/1.1):0)),el=u_.m.userData.elak;this.s=LITEN;el.value=1-n;u_.m.emissiveIntensity=.08+.3*(1-n);
   o.position.set(q.x+(u<.95?Math.sin(u*47)*.16*(1-n):0),q.y-.05*s,q.z);o.rotation.set(0,this.h,u<.95?Math.sin(u*31)*.10*(1-n):0,'YXZ');o.scale.setScalar(s);
   // kronan hänger kvar i luften ett ögonblick, faller och landar på nästippen
   const y0=2.10*this.S0,yM=1.20*LITEN,F=Math.max(0,u-.55),yv=Math.max(yM,y0-11*F*F),ne=yv<=yM;if(ne&&!q.ner){q.ner=u;sfx.thud(.5);fig.spela('kronan',{om:1,mjuk:.05})}const st=q.ner?u-q.ner:0,up=mj((st-1.0)/.35),nk=mj(u/.9);
   this.kronan(lp(1.12*this.S0,lp(2.10,1.34,up)*LITEN,nk)/s,ne?lp(1.20+.12*Math.max(0,Math.sin(st*16))*Math.exp(-st*6),2.07,up):yv/s,lp(.10,-.10,up),lp(.02,.1,up));
   // pokalen dimper ner bredvid honom, och han lägger armen om den
   if(vid(.12)||!q.pk){q.pk=1;o.add(pk)}const pn=mj((u-.2)/.5);if(!w.rep?.pk&&!w.rep?.kvar)pk.position.set(lp(0,w.krater?-2.15:-1.32,pn),lp(2.3,.05,pn*pn)+(pn<1?Math.sin(pn*Math.PI)*.4:0),lp(0,.42,pn));if(!w.rep?.pk&&!w.rep?.kvar){pk.rotation.set(0,lp(0,1.35,pn),lp(0,.10,mj((u-3)/.6)));pk.scale.setScalar(lp(1.25,1.55,pn))}
   if(vid(PLOCK.ledsen))fig.spela('ledsen',{mjuk:.35})}
  else if(u<PLOCK.stor+(w.sista?.01:2.2)){if(vid(PLOCK.stor)&&!w.sista){this.x=q.x;this.y=q.y;this.z=q.z;this.sval(1.7,2.1);u_.topp.add(pk);pk.scale.setScalar(1.25);pk.position.set(0,2.35,0);pk.rotation.set(0,0,0)}const s=this.s,k=Math.max(0,this.liten);this.kronan(lp(1.12,1.34,k),lp(2.10,2.07,k),lp(0,-.10,k));o.scale.set(s*(1-this.q*.55),s*(1+this.q),s*(1-this.q*.55));o.position.y=q.y-.05*s}
  else{const t=u-PLOCK.stor-(w.sista?0:2.2);if(!q.iv){q.iv=1;/* först nu jublar alla. Medan han är ledsen är det tyst */w.segern();fig.spela(w.sista?'langta':'fly')}if(t<4&&!w.sista){const h=(t*1.15)%1,n=Math.min(1,t/3.2),tr=w.tron;o.position.set(q.x+(tr.x-q.x)*n,q.y+Math.sin(h*Math.PI)*2.2+n*n*n*34,q.z+(tr.z+14-q.z)*n);o.rotation.set(0,Math.sin(t*9)*.5+(t<.9?Math.PI:0),0);if(R()<.6)w.P.add(w.C.x+o.position.x,w.C.y+o.position.y+.5,w.C.z+o.position.z,R()-.5,R(),R()-.5,.6,.3,...rgb(w.kf,1.4),1,0,3);if(h<.12&&t>.2&&!(this.flT>w.t)){this.flT=w.t+.4;sfx.boing({g:.6})}}else if(!w.sista){o.visible=false;this.flyr=null}}
  if(this.flyr)fig.steg(dt)}
 // ---- till den andra paddan ----
 snap(r){return[KLAGE.indexOf(this.lage),r(this.x),r(this.y),r(this.z),r(this.h),r(this.hp),r(this.max),this.n|0,(this.stor?1:0)|(this.gradd?2:0)|(this.mosa?4:0),r(this.tx||0),r(this.tz||0),r(this.w.ma.value.w),r(this.is)]}
 ta(b){if(!this.max||['dod','borta'].includes(this.lage))return;if(b.length>12&&this.w.lyktor&&b[12]!==this.is){if(b[12]<=0)this.isBrast();else if(b[12]>this.is+.3)this.frys();this.is=b[12]}const l=KLAGE[b[0]];this.til={x:b[1],y:b[2],z:b[3],h:b[4]};if(b[5]<this.hp)this.fl=Math.max(this.fl,.7);if(b[5]!==this.hp){this.hp=b[5];this.max=b[6]||1;this.w.ui.kung(Math.max(0,this.hp/this.max))}this.stor=!!(b[8]&1);this.mosa=!!(b[8]&4);const gr=b[8]&2?1:0;if(l=='hopp'&&(this.stor||this.mosa))this.w.ma.value.set(b[9],b[10],3.8,b[11]);if(b[7]>this.n){this.n=b[7];this.x=b[1];this.z=b[3];this.y=this.w.led.H(this.x,this.z);this.land()}if(l&&l!=this.lage&&!['dod','borta','tron','fly'].includes(l)){this.byt(l);if(l=='arg')sfx.mega({r:.6,g:.6})}this.gradd=gr}
}
