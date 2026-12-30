// Loggan på laddsidan, startskärmen och i menyn: bokstäver av gelé, guldpokalen och Kung Gelé som försöker sno den.
// Bilderna ligger färdigritade i assets/logga.webp, här finns bara rörelsen. Allt mäts i textstorlekar (1 = en rad text), y=0 är bokstävernas fot.
import {sfx} from './audio.js';
const B={kung3:[0,0,241,317,48,38],kung11:[245,0,241,317,48,38],kung8:[490,0,241,317,48,38],pokal:[735,0,174,173,81,179],f0:[913,0,133,172,49,75],b0:[1050,0,155,205,38,64],f1:[1209,0,109,126,48,121],b1:[0,321,130,159,38,110],f2:[134,321,49,169,53,76],b2:[187,321,71,201,42,65],f3:[262,321,109,170,48,77],b3:[375,321,130,203,38,66],f4:[509,321,114,172,53,75],b4:[627,321,135,204,42,64],f5:[766,321,120,125,51,122],b5:[890,321,141,158,41,111],f6:[1035,321,124,168,47,121],b6:[1163,321,146,200,36,110],f7:[0,529,124,168,47,121],b7:[128,529,146,200,36,110],f8:[278,529,109,126,48,121],b8:[391,529,130,159,38,110],f9:[525,529,120,125,47,121],b9:[649,529,141,157,37,110],den:[794,529,525,123,18,30]}; // namn:[x,y,bredd,höjd,vänster,topp] i bilden. f=bokstav, b=den mörka kanten bakom
const ADV=[0.621,0.486,0.272,0.486,0.531,0.544,0.555,0.555,0.486,0.551],FARG=['#ff3d92','#ffb300','#3fd420','#12a8ff','#ff6a10','#a24dff','#ff3a55','#ffb300','#12cfa8','#ff3d92'];
const E=230,TAU=Math.PI*2,R=Math.random,cl=(v,a,b)=>Math.min(b,Math.max(a,v));
const VX=-.354,VY=-2.14,VB=6.2,VH=2.6; // rutan som ritas
const LUGN=matchMedia('(prefers-reduced-motion:reduce)').matches;
const bild=new Image();
let X=0;const L=ADV.map((w,i)=>{const b=B['b'+i],hojd=(1.05*E-b[5])/E,l={i,x:X+w/2,x0:X,w,hojd,rot:[-.05,.03,-.02,.04,-.03,.04,-.03,.03,-.04,.05][i],y:0,vy:0,q:0,vq:0,lu:0,vl:0,s:1,dy:[0,.03,-.01,.02,-.02,.03,0,.03,0,.02][i],vant:-1};X+=w+.045;return l});
const HEM={x:4.77,y:-.56},SK=.64,SP=.78;                    // pokalens plats ovanpå bokstäverna, storlek på kung och pokal
const kung={x:2.6,top:.2,mal:.2,v:0,q:0,vq:0,min:3,l:'gomd',t:2.6,trott:0,har:false};
const pok={x:HEM.x,y:HEM.y,vx:0,vy:0,rot:0,vr:0,q:0,vq:0,fri:false};
const den={s:1,v:0};let P=[],D=null,tid=0,nastaD=2,nastaV=1.5;
const taket=x=>{let t=-.5;for(const l of L)if(x>l.x0-.03&&x<l.x0+l.w+.03)t=Math.min(t,-l.hojd+l.y);return t}; // överkanten vid x
const narm=x=>L.reduce((a,b)=>Math.abs(b.x-x)<Math.abs(a.x-x)?b:a);
const knuff=(l,q,lu=0,vy=0)=>{l.vq+=q;l.vl+=lu;if(vy&&l.y>-.02)l.vy=-vy};
const stank=(x,y,c,n,k=1)=>{for(let i=0;i<n;i++){const a=-Math.PI*(.12+.76*R()),v=(1.1+R()*1.7)*k;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:.028+R()*.04,c,t:0})}};
const stjarnor=(x,y,n)=>{for(let i=0;i<n;i++){const a=-Math.PI*(.1+.8*R()),v=1.5+R()*1.5;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:.07+R()*.04,c:'#ffd23a',t:0,s:1,h:R()*6})}};
// ---- entrén: bokstäverna poppar upp och ramlar ner en och en, sedan texten och pokalen ----
export function entre(){if(LUGN)return;for(const l of L){l.vant=.10+l.i*.075;l.y=-.92;l.vy=-1.6;l.s=0;l.q=.25;l.vq=0;l.lu=l.vl=0}den.s=0;den.v=0;den.vant=1.0;Object.assign(pok,{x:HEM.x,y:-3,vx:0,vy:0,rot:-.5,vr:.7,fri:true,vant:1.25});Object.assign(kung,{l:'gomd',t:2.7,top:.2,mal:.2,har:false,trott:0,forst:true});P=[];D=null}
function slapp(vx){if(!kung.har)return;kung.har=false;pok.fri=true;pok.vy=-2.7;const T=(2.7+Math.sqrt(7.29+13.6*Math.max(0,HEM.y-pok.y)))/6.8;pok.vx=(HEM.x-pok.x)/T;pok.vr=TAU/T;pok.rot=0}
// ---- kungen: tittar fram, dyker, kommer upp under pokalen, smyger iväg med den och blir skjutsad av en bokstav ----
function till(l,t){kung.l=l;kung.t=t}
function kungSteg(dt){const k=kung;k.t-=dt;const l=k.l;
 if(l=='gomd'){k.mal=.2;if(k.t<0&&!pok.fri){if(k.forst||k.trott<=0&&R()<.72){k.forst=false;k.x=HEM.x;k.min=11;k.har=true;k.mal=-1.24;k.vq+=5;till('tar',1.5);sfx.plop({g:.35});knuff(L[8],-3,1);knuff(L[7],-3,-1)}else{k.trott--;k.x=1.95+R()*2.2;k.min=3;k.mal=-1.44;k.vq+=5;knuff(narm(k.x),-2.6);till('titta',1.7+R()*.8)}}}
 else if(l=='titta'){if(k.t<.7)k.min=11;if(k.t<0)till('gomd',1.3+R()*2)}
 else if(l=='tar'){if(k.t<0){k.min=3;till('smyg',9)}}
 else if(l=='smyg'){k.mal=-.60+.05*Math.sin(tid*13);const f=narm(k.x);k.x-=dt*.95;const n=narm(k.x);if(n!=f)knuff(n,-2.4,-1.6);if(k.x<2.35){k.min=11;k.mal=-1.24;k.vq+=5;till('jubel',1.5)}}
 else if(l=='jubel'){if(k.t<0){k.min=8;const n=narm(k.x);knuff(n,5,0,2.6);knuff(L[n.i-1],-2,-2);knuff(L[n.i+1],-2,2);k.v=-3.2;k.vq+=6;slapp();sfx.boing({g:.3});till('oj',.75)}}
 else if(l=='oj'){k.mal=-1.4;if(k.t<0)till('gomd',5+R()*4)}
 else if(l=='traff'){if(k.t<0)till('gomd',.7+R()*1.1)}
 const mj=l=='gomd'||l=='smyg'?90:150;k.v+=((k.mal-k.top)*mj-k.v*(l=='gomd'?17:12))*dt;k.top+=k.v*dt;k.vq+=(-k.q*150-k.vq*7)*dt;k.q=cl(k.q+k.vq*dt,-.35,.35);
 if(k.har){pok.x=k.x;pok.y=Math.min(HEM.y,k.top+.13);pok.rot=.07*Math.sin(tid*7)}}
function steg(dt){tid+=dt;
 for(const l of L){if(l.vant>0){l.vant-=dt;continue}
  l.s=Math.min(1,l.s+dt*6);
  if(l.y<0||l.vy<0){l.vy+=15*dt;l.y+=l.vy*dt;l.q+=(cl(Math.abs(l.vy)*.05,0,.22)-l.q)*Math.min(1,dt*12);if(l.y>=0&&l.vy>0){const v=l.vy;l.y=0;l.vy=0;l.vq=-v*1.5;l.q=0;if(v>4){stank(l.x,-.02,FARG[l.i],2,.7);for(const n of[L[l.i-1],L[l.i+1]])if(n&&n.y==0)knuff(n,-1.6,n.i<l.i?-1.5:1.5)}}}
  l.vq+=(-l.q*170-l.vq*6.5)*dt;l.q=cl(l.q+l.vq*dt,-.42,.42);l.vl+=(-l.lu*120-l.vl*4.5)*dt;l.lu=cl(l.lu+l.vl*dt,-.4,.4)}
 if(!(den.vant>0)){den.v+=((1-den.s)*210-den.v*11)*dt;den.s+=den.v*dt}else den.vant-=dt;
 // en våg genom ordet då och då, som när man petar på ett gelébord
 if((nastaV-=dt)<0){nastaV=4.2+R()*2;for(const l of L)if(!(l.vant>0))l.vag=.06*l.i+.01}
 for(const l of L)if(l.vag>0&&(l.vag-=dt)<=0)knuff(l,-3.1,1.5);
 if(pok.vant>0)pok.vant-=dt;else if(pok.fri){pok.vy+=6.8*dt;pok.x+=pok.vx*dt;pok.y+=pok.vy*dt;pok.rot+=pok.vr*dt;if(pok.vy>0&&pok.y>=HEM.y){const v=pok.vy;pok.fri=false;pok.x=HEM.x;pok.y=HEM.y;pok.rot=0;pok.vq=-v*1.1;knuff(L[8],-v*1.1,-1);knuff(L[9],-v*.8,1.4);stjarnor(HEM.x,HEM.y-.25,7)}}
 pok.vq+=(-pok.q*200-pok.vq*8)*dt;pok.q=cl(pok.q+pok.vq*dt,-.3,.3);
 kungSteg(dt);
 // droppar som växer under en bokstav, släpper och faller
 if(!D&&(nastaD-=dt)<0){const i=[0,2,3,4,6,7,9][R()*7|0];if(L[i].y==0&&!(L[i].vant>0))D={i,t:0,x:L[i].x0+L[i].w*[.5,0,.5,.5,.5,.22,.24,.24,0,.26][i],y0:i==6||i==7?.17:.0}}
 if(D&&(D.t+=dt)>1.25){P.push({x:D.x,y:D.y0+.10,vx:0,vy:.15,r:.052,c:FARG[D.i],t:0});knuff(L[D.i],1.6);D=null;nastaD=1.6+R()*2.4}
 for(const p of P){p.t+=dt;p.vy+=6*dt;p.x+=p.vx*dt;p.y+=p.vy*dt}P=P.filter(p=>p.t<1.5&&p.y<VY+VH+.1)}
// ---- ritning ----
let c=null;
function rakt(n,x,y,s=1,k=E){const b=B[n];c.drawImage(bild,b[0],b[1],b[2],b[3],x,y,b[2]/k*s,b[3]/k*s)}
// en bokstav ritas i skivor, så att den kan bukta och vaja som gelé i stället för att bara dras ut
function mjuk(n,l,px){const b=B[n],N=Math.max(6,Math.round(b[3]/11)),h=b[3]/N,H=(1.05*E-b[5])/E,x0=(b[4]-.2*E)/E-l.w/2,qy=1+l.q,v=l.lu,g=.012*Math.sin(tid*2.1+l.i*.9);
 for(let j=0;j<N;j++){const y=-H+j*h/E,u=cl(-y/.75,-.4,1.1),bx=1-l.q*(.95-.55*u),dx=(v*.55+g)*u*Math.abs(u)+.05*v*Math.sin(u*5),sh=Math.min(h+1.2,b[3]-j*h);c.drawImage(bild,b[0],b[1]+j*h,b[2],sh,x0*bx+dx,y*qy,b[2]/E*bx,sh/E*qy+.4/px)}}
function kula(x,y,r,f,s=1){c.fillStyle='#2a1466';c.beginPath();c.ellipse(x,y,r/s+.016,r*s+.016,0,0,TAU);c.fill();c.fillStyle=f;c.beginPath();c.ellipse(x,y,r/s,r*s,0,0,TAU);c.fill();c.fillStyle='#fffc';c.beginPath();c.ellipse(x-r*.32,y-r*.38*s,r*.26,r*.3,0,0,TAU);c.fill()}
function rita(cv){const w=cv.width,px=w/VB;c=cv.getContext('2d');c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,cv.height);c.setTransform(px,0,0,px,-VX*px,-VY*px);
 const pokal=()=>{const b=B.pokal,s=SP;c.save();c.translate(pok.x,pok.y);if(pok.fri){c.translate(0,-.3);c.rotate(pok.rot);c.translate(0,.3)}else c.rotate(pok.rot);c.scale(1-pok.q*.6,1+pok.q);rakt('pokal',-b[2]/E*s/2,-b[3]/E*s,s);c.restore()};
 // kungen står bakom bokstäverna: under deras mitt syns han inte
 const k=kung;if(k.top<-.42){c.save();c.beginPath();c.rect(VX,VY,VB,-VY-.2);c.clip();const b=B['kung'+k.min],s=SK,h=b[3]/E*s;c.translate(k.x,k.top+h);c.rotate(.05*Math.sin(tid*(k.min==11?15:3)));c.scale(1-k.q*.6,1+k.q);rakt('kung'+k.min,-b[2]/E*s/2,-h,s);c.restore()}
 if(k.har)pokal();
 {const b=B.den,K=300,wi=b[2]/K,s=Math.max(0,den.s);c.save();c.translate(.98,-.93);c.rotate(-.05+.018*Math.sin(tid*1.7));c.scale(s,s);rakt('den',-wi/2,-b[3]/K/2,1,K);c.restore()}
 if(D){const t=D.t/1.25;kula(D.x,D.y0+.01+.09*t*t,.03+.026*t,FARG[D.i],1+.5*t*t)}
 for(const lag of'bf')for(const l of L){if(l.vant>0)continue;c.save();c.translate(l.x,l.y+l.dy);c.rotate(l.rot);if(l.s<1){c.translate(0,-.35);c.scale(l.s,l.s);c.translate(0,.35)}mjuk(lag+l.i,l,px);c.restore()}
 if(!k.har&&!(pok.vant>0))pokal();
 for(const p of P){c.globalAlpha=cl((1.5-p.t)*3,0,1);if(p.s){c.save();c.translate(p.x,p.y);c.rotate(p.h+p.t*5);c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=p.r*(i%2?.48:1);c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}c.closePath();c.lineJoin='round';c.lineWidth=.05;c.strokeStyle='#2a1466';c.stroke();c.fillStyle=p.c;c.fill();c.restore()}else kula(p.x,p.y,p.r,p.c,cl(1+Math.abs(p.vy)*.12,1,1.4))}c.globalAlpha=1}
// ---- tryck: bokstäverna plattas till och stänker, kungen blir rädd och tappar pokalen ----
export function peta(x,y){const k=kung;
 if(k.l!='traff'&&(k.har&&Math.abs(x-pok.x)<.34&&y<pok.y+.05&&y>pok.y-.7||k.top<-.75&&Math.abs(x-k.x)<.42&&y>k.top-.1&&y<Math.max(-.5,taket(x)+.05))){k.min=8;k.vq-=7;k.v=.5;k.trott=3;slapp();stjarnor(k.x,k.top+.35,6);stank(k.x,k.top+.5,'#3fd420',6);till('traff',.5);sfx.hit({g:.6});sfx.boing({g:.5,r:1.25});return'kung'}
 if(!k.har&&!pok.fri&&Math.abs(x-pok.x)<.34&&y<pok.y+.02&&y>pok.y-.68){pok.fri=true;pok.vx=0;pok.vy=-2.7;pok.vr=TAU/.794;stjarnor(pok.x,pok.y-.3,8);sfx.spark(1);return'pokal'}
 const l=narm(x);if(Math.abs(x-l.x)<l.w/2+.12&&y>-1&&y<.4){const s=cl((x-l.x)/l.w*2,-1,1);l.vq=-7.5;l.vl-=s*4;for(const d of[-1,1]){const n=L[l.i+d];if(n)n.vag=.05,n.vl+=d*2.2;const m=L[l.i+2*d];if(m)m.vag=.12}stank(x,cl(y,-.5,-.1),FARG[l.i],8);sfx.plop({g:.8,r:.8+l.i*.07});return l.i}return null}
// ---- igång: bara den logga som syns ritas, och bara medan den syns ----
const dukar=[];let last=0,igang=0,senast=-1e9;
const syns=q=>q.ser&&!(q.hem&&document.querySelector('#tap.on'));
function matt(q){const r=Math.min(Math.min(devicePixelRatio||1,3)*q.cv.offsetWidth,VB*270)|0;if(r&&Math.abs(q.cv.width-r)>1){q.cv.width=r;q.cv.height=Math.round(r*VH/VB)}return r}
export const prov={steg,rita,dukar,kung,pok,L,stopp:false};
function varv(t){igang=requestAnimationFrame(varv);if(prov.stopp)return;const q=dukar.find(syns);if(!q){if(!dukar.some(q=>q.ser)){cancelAnimationFrame(igang);igang=0}last=0;return}
 if(!last&&t-senast>4000)entre();prov.nu=q;const dt=last?Math.min((t-last)/1000,.05):.016;last=senast=t;if(!matt(q))return;if(!LUGN)for(let i=0;i<3;i++)steg(dt/3);rita(q.cv)}
// Medan spelet laddar står loggan som färdiga bilder som studsar med CSS. Den rörelsen sköter skärmen själv, så den hackar inte hur mycket som än laddas.
const em=v=>v.toFixed(4)+'em';
function stilla(e){const W=bild.naturalWidth,Hh=bild.naturalHeight,u=(n,k,s=1)=>{const b=B[n],f=s/k;return`width:${em(b[2]*f)};height:${em(b[3]*f)};background-size:${em(W*f)} ${em(Hh*f)};background-position:${em(-b[0]*f)} ${em(-b[1]*f)}`},
  p=(x,y,r,i,in_)=>`<u style="left:${em(x-VX)};top:${em(y-VY)};transform:rotate(${r}rad)"><b class="${in_[0]=='-'?'med':''}" style="--i:${i};${in_}"></b></u>`;
 let h='';
 for(const lag of'bf')for(const l of L){const b=B[lag+l.i];h+=p(l.x,l.y+l.dy,l.rot,l.i,`left:${em((b[4]-.2*E)/E-l.w/2)};top:${em(-(1.05*E-b[5])/E)};${u(lag+l.i,E)}`)}
 {const b=B.pokal;h+=p(HEM.x,HEM.y,0,8,`--h:.27;left:${em(-b[2]/E*SP/2)};top:${em(-b[3]/E*SP)};${u('pokal',E,SP)}`)}
 // "Den stora" ligger överst och skuttar till när G:et hoppar, så att den alltid går att läsa. Pokalen följer med sitt e på samma sätt (--h = hur högt)
 h+=p(.98,-.93,-.05,0,`--h:.1;left:${em(-B.den[2]/600)};top:${em(-B.den[3]/600)};${u('den',300)}`);
 const d=document.createElement('div');d.className='still';d.setAttribute('aria-hidden','true');d.innerHTML=h;e.append(d);e.classList.add('lev')}
// när spelet är klart tar den levande loggan över i menyn
let laddad,klar=new Promise(r=>laddad=r);
export async function vakna(){await klar;const io=new IntersectionObserver(es=>{for(const e of es){const q=dukar.find(q=>q.cv==e.target);q.ser=e.isIntersecting}if(!igang)igang=requestAnimationFrame(varv)});
 if(!document.querySelector('#tap.on'))senast=performance.now()+1e4;
 for(const e of document.querySelectorAll('#s-home .logo')){e.querySelector('.still')?.remove();const cv=document.createElement('canvas');cv.width=2;cv.height=2;cv.setAttribute('aria-hidden','true');e.append(cv);e.classList.add('lev');const q={cv,ser:false,hem:true};dukar.push(q);
  // offsetX räknas i dukens egna mått, även när spelet är vridet
  cv.addEventListener('pointerdown',v=>{if(!LUGN)peta(VX+v.offsetX/cv.offsetWidth*VB,VY+v.offsetY/cv.offsetHeight*VH)});io.observe(cv)}};
bild.onload=()=>{document.querySelectorAll('.logo').forEach(stilla);laddad()};
bild.src='assets/logga.webp';
