// Röda kanjonen: kungen flyr i sin röda bil, och vägen upp går bara med dubbelhopp.
// Här finns marken, klipporna och allt som har med hoppen att göra: avsatser, klyftor med pelare, studsgelén som fångar den som ramlar,
// ökenmössen som visar hur man gör, ballongerna och kungens bil. Ön beskrivs i RESA.oken (resa.js).
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sfx,say} from './audio.js';
import {R,cl,ang,TAU,tint,rgb,gelMat,blob} from './gele.js';
import {inst,byggDelat} from './resa.js';
import {uni} from './world.js';
import {Biljakt,BILVERB} from './biljakt.js';
import {Hopprep,REPVERB} from './hopprep.js';
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},mj=x=>sm(0,1,x),lp=(a,b,k)=>a+(b-a)*k;
/* Måtten bakom hoppen. Ett hopp når 2,2 m upp och som längst 6,7 m bort (från yttersta kanten), två hopp 3,65 m upp och minst 7,5 m bort.
   Man kan inte springa ut över en kant (se kant), så ett hopp börjar alltid på fast mark och når då knappt 6 m.
   Avsatserna (3 m) och klyftorna (6,2 m) ligger mitt emellan: ett hopp räcker aldrig. Två räcker alltid, för den som hoppar för tidigt
   men ändå kommer mer än halvvägs får en knuff av gelén det sista stycket. */
export const KANT=.35/* så långt ut över klyftan sticker kanten */,STEG=.4/* så högt kliver man upp utan att hoppa */,MARG=.5/* så nära en vägg kommer man */,
 DJUP=4/* så långt under vägen ligger gelén */,MISSAR=3/* efter så många försök hjälper gelén till */,VANTA=12/* eller efter så många sekunder */;
const LILA='#b03cff',BALLONG=['#ff4f8f','#ffd21a','#35c8ff','#8dff5a','#ff8a2a'];
// sten med röda och ljusa lager, och sand på allt som är plant. Samma för marken, klipporna och bergen långt borta
export function berg(st,zon){const{tx}=st,m=new THREE.MeshStandardMaterial({roughness:.94,side:zon?THREE.DoubleSide:THREE.FrontSide,...(zon&&tx.sandN?{normalMap:tx.sandN,normalScale:new THREE.Vector2(.8,.8)}:{})});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nz:{value:tx.forest},sa:{value:tx.sand},cf:{value:tx.cliff}});
  s.vertexShader=(zon?'attribute vec2 zon;varying vec2 vZ;':'')+'varying vec3 vP,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNo=normal;\n#ifdef USE_INSTANCING\nvP=(instanceMatrix*vec4(position,1.)).xyz;vNo=mat3(instanceMatrix)*normal;\n#endif\n'+(zon?'vZ=zon;':''));
  s.fragmentShader='uniform sampler2D nz,sa,cf;varying vec3 vP,vNo;'+(zon?'varying vec2 vZ;':'')+'\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 q=vP.xz;vec3 nn=normalize(vNo);float n1=texture2D(nz,q/61.).g,n2=.3+.5*fract(n1*7.3),up=smoothstep(.56,.80,nn.y),wx=smoothstep(.35,.65,abs(nn.x)/(abs(nn.x)+abs(nn.z)+.001));
   float h=vP.y*.5+n1*2.4+sin(q.x*.05+q.y*.07)*.9,band=clamp(.5+.42*sin(h*2.1)+.22*sin(h*5.3+1.),0.,1.);
   vec3 kl=mix(texture2D(cf,vec2(q.x,vP.y*1.4)/6.).rgb,texture2D(cf,vec2(q.y,vP.y*1.4)/6.).rgb,wx)*mix(vec3(1.50,.56,.32),vec3(2.10,1.08,.60),band)*(.82+.4*n2);
   vec3 sn=texture2D(sa,q/4.).rgb*vec3(1.62,1.10,.72)*(.78+.5*n1);${zon?'sn=mix(sn,sn*vec3(1.16,1.12,1.06),vZ.x);':''}
   diffuseColor.rgb=mix(kl,sn,up);`)};m.customProgramCacheKey=()=>'kanjon'+(zon?1:0);return m}
function marken(st,M){const{root,led}=st,P=led.d.led,xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs)-40,x1=Math.max(...xs)+40,z0=Math.min(...zs)-24,z1=Math.max(...zs)+30,q=1.25,nx=Math.ceil((x1-x0)/q),nz=Math.ceil((z1-z0)/q),id=new Int32Array((nx+1)*(nz+1)).fill(-1),V=[],A=[],U=[],I=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*q,z=z0+j*q,n=led.mark(x,z);if(n.sd>n.kant+8.5)continue;id[j*(nx+1)+i]=V.length/3;V.push(x,n.mark,z);U.push(x/3.2,z/3.2);A.push(sm(2.6,1,n.d+.5*Math.sin(x*1.7)+.4*Math.sin(z*1.3))*(n.w>9.9&&n.d>4?.35:1),0)}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*(nx+1)+i],b=id[j*(nx+1)+i+1],c=id[(j+1)*(nx+1)+i],d=id[(j+1)*(nx+1)+i+1];if(a<0||b<0||c<0||d<0)continue;I.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('zon',new THREE.Float32BufferAttribute(A,2));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const me=new THREE.Mesh(g,M);me.receiveShadow=true;root.add(me)}
// en sten som inte är slät: sidorna buktar lite, toppen är plan. Samma punkt flyttas alltid lika, så att inga glipor uppstår
const skrovlig=(g,topp,k=.22)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(y>topp-.02)continue;const n=Math.sin(x*1.9+y*1.3)*Math.sin(z*1.7-y*.9)+.5*Math.sin(x*.7+z*.9+y*2.1),l=Math.hypot(x,z)||1;p.setX(i,x+x/l*n*k);p.setZ(i,z+z/l*n*k)}g.computeVertexNormals();g.deleteAttribute('uv');return g};

/* Vägen genom kanjonen. Aventyr frågar den var man står (golv), om man går in i en vägg eller ut över en kant (kant), och vad som händer efter varje steg (efter).
   Allt man kan stå på utom marken är en klippa: en låda (avsats eller kanten vid en klyfta) eller en pelare. */
export class Kanjonvag{
 constructor(w){this.w=w;w.vag=w.kanjon=this;const L=this.L=w.led,D=L.d;this.klippor=[];this.klyftor=[];this.avsatser=[];this.n=0;
  // avsatserna: väggen står en och en halv meter före backen i stigen, så att backen göms inne i klippan
  D.avsats.forEach((i,nr)=>{const g=L.seg[i],b={lada:1,x:g.x,z:g.z,dx:g.dx,dz:g.dz,a0:-1.5,a1:3.4,hw:g.w0+1.2,topp:g.y1+.05,fot:g.y0,avs:nr};this.klippor.push(b);this.avsatser.push({b,nr,s:g.s-1.5,x:g.x-g.dx*1.5,z:g.z-g.dz*1.5,h:Math.atan2(g.dx,g.dz),w:g.w0,klump:null,vant:[0,0]})});
  // klyftorna: en kant på var sida, och pelare emellan. Platserna är allt man kan stå på, i den ordning man kommer till dem
  for(const i of D.strom){const g=L.seg[i],jy=Math.min(g.y0,g.y1)-DJUP,a={lada:1,x:g.x,z:g.z,dx:g.dx,dz:g.dz,a0:-3,a1:KANT,hw:g.w0+1.2,topp:g.y0+.05,fot:jy-2},b={lada:1,x:g.x+g.dx*g.l,z:g.z+g.dz*g.l,dx:g.dx,dz:g.dz,a0:-KANT,a1:3,hw:g.w1+1.2,topp:g.y1+.05,fot:jy-2};let t=KANT;
   const pel=(D.pelare[i]||[]).map(([gap,r,dy,svamp])=>{t+=gap+r;const p={x:g.x+g.dx*t,z:g.z+g.dz*t,r,t,topp:g.y0+dy,fot:jy-2};if(svamp){/* en studssvamp finns först när den har växt upp */p.svamp=1;p.hojd=p.topp;p.topp=-99}t+=r;return p});this.klippor.push(a,...pel,b);
   this.klyftor.push({g,jy,i,sid:g.sid,svamp:pel.some(p=>p.svamp),nr:this.klyftor.length,platser:[{x:g.x-g.dx*1.3,z:g.z-g.dz*1.3,b:a,t0:-3,t1:KANT},...pel.map(p=>({x:p.x,z:p.z,b:p,t0:p.t-p.r,t1:p.t+p.r})),{x:b.x+g.dx*1.5,z:b.z+g.dz*1.5,b,t0:g.l-KANT,t1:g.l+3}],sista:g.l-KANT-t})}
  this.klumpG=blob(12);this.klumpM=gelMat(LILA,{opacity:.94,emissiveIntensity:.3});this.jakt=w.biljakt=new Biljakt(w,this);this.rep=w.rep=new Hopprep(w,this);w.verb={...REPVERB,...BILVERB}}
 // när marken finns: mössen, ballongerna och kungens bil
 befolka(){const w=this.w;this.svampar=new Svampar(w,this);this.moss=new Moss(w,this);this.ballonger=new Ballonger(w,this);this.bil=new Kungsbil(w,this)}
 yta(x,z){return this.topp(x,z)}
 get y(){return -99}
 // är punkten på klippan? m gör klippan så mycket större åt alla håll
 pa(b,x,z,m=0){if(b.lada){const t=(x-b.x)*b.dx+(z-b.z)*b.dz,l=(x-b.x)*b.dz-(z-b.z)*b.dx;return t>=b.a0-m&&t<=b.a1+m&&Math.abs(l)<=b.hw+m}return(x-b.x)**2+(z-b.z)**2<=(b.r+m)**2}
 // den högsta klippan här, eller -99
 topp(x,z,m=0){let y=-99;for(const b of this.klippor)if(b.topp>y&&this.pa(b,x,z,m))y=b.topp;return y}
 // klyftan man är över, om man är utanför dess kanter
 klyfta(x,z){for(const k of this.klyftor){const g=k.g,t=(x-g.x)*g.dx+(z-g.z)*g.dz;if(t>KANT&&t<g.l-KANT&&Math.abs((x-g.x)*g.dz-(z-g.z)*g.dx)<k.sid)return k}return null}
 // ute över gelén, utan något under fötterna
 ute(x,z){return !!this.klyfta(x,z)&&this.topp(x,z)<-90}
 ar(x,z){return this.ute(x,z)}
 golv(x,z){if(this.jakt.inom(x,z))return this.jakt.vag.H(x,z);const k=this.klyfta(x,z);return Math.max(k?k.jy-.5:this.L.H(x,z),this.topp(x,z))}
 nasta(){return null}
 // platsen man står på i en klyfta: kanten, en pelare eller andra sidan
 plats(x,z){for(const k of this.klyftor)for(let i=0;i<k.platser.length;i++)if(this.pa(k.platser[i].b,x,z,.1))return{k,i};return null}
 // en bit in från kanten på den platsen
 inat(k,i,x,z){const q=k.platser[i],b=q.b;if(!b.lada){const d=Math.hypot(x-b.x,z-b.z)||1,m=Math.min(1,(b.r-1.2)/d);return{x:b.x+(x-b.x)*m,z:b.z+(z-b.z)*m}}const t=(x-b.x)*b.dx+(z-b.z)*b.dz,l=cl((x-b.x)*b.dz-(z-b.z)*b.dx,-b.hw+2.4,b.hw-2.4),u=i?Math.max(t,-KANT+1.3):Math.min(t,KANT-1.3);return{x:b.x+b.dx*u+b.dz*l,z:b.z+b.dz*u-b.dx*l}}
 // ---------- spelaren ----------
 // en vägg är en klippa som är högre än man kan kliva. Från sidan kommer man aldrig in i den, bara ovanifrån
 vagg(p,x,z,x0,z0){const hog=(a,b,m)=>this.topp(a,b,m)>p.y+STEG;return hog(x,z,MARG)&&(!hog(x0,z0,MARG)||hog(x,z,0))}
 kant(p,x0,z0,dt,run){const w=this.w;
  if(this.vagg(p,p.x,p.z,x0,z0)){const dx=p.x-x0,dz=p.z-z0;let fri=0;for(const[a,b]of Math.abs(dx)>Math.abs(dz)?[[dx,0],[0,dz]]:[[0,dz],[dx,0]])if(!fri&&!this.vagg(p,x0+a,z0+b,x0,z0)){p.x=x0+a;p.z=z0+b;fri=1}if(!fri){p.x=x0;p.z=z0}const k=Math.exp(-dt*12);p.vx=p.vx*k+(p.x-x0)/Math.max(dt,.001)*(1-k);p.vz=p.vz*k+(p.z-z0)/Math.max(dt,.001)*(1-k);
   // ett hopp som tog i väggen på väg ner var ett försök som inte räckte
   if(run&&p.luft&&p.vy<-3&&!p.slog){p.slog=1;const a=this.avsatser.find(a=>this.pa(a.b,x0+dx,z0+dz,MARG+.3));if(a)this.miss(p,a)}}
  /* Den som går mot kanten stannar där och vinglar: man ramlar inte i av misstag. Den som hoppar kommer förstås ut.
     Efter en stund tippar man över, så att även den som bara håller spaken framåt får veta vad gelén gör */
  const ut=(x,z)=>this.ute(x,z);let pa=0;if(run&&!p.luft&&!p.brand&&ut(p.x,p.z)&&!ut(x0,z0)){const dx=p.x-x0,dz=p.z-z0;let fri=0;for(const a of[.5,-.5,1,-1,1.4,-1.4]){const c=Math.cos(a),s=Math.sin(a),x=x0+(dx*c+dz*s)*c,z=z0+(dz*c-dx*s)*c;if(!ut(x,z)&&!this.vagg(p,x,z,x0,z0)){p.x=x;p.z=z;fri=c;break}}if(!fri){p.x=x0;p.z=z0}pa=fri<.8;
   if(pa&&(p.kantT=(p.kantT||0)+dt)>1.4){const l=Math.hypot(dx,dz)||1;p.kantT=0;p.vx=dx/l*4.5;p.vz=dz/l*4.5;p.vy=4;p.luft=true;p.mk=0;p.y+=.03;p.x=x0+dx;p.z=z0+dz;pa=0;p.kantK=0}else{const k=Math.exp(-dt*9);p.vx=p.vx*k+(p.x-x0)/Math.max(dt,.001)*(1-k);p.vz=p.vz*k+(p.z-z0)/Math.max(dt,.001)*(1-k)}}
  if(pa)p.kantK=.22;else{p.kantK=(p.kantK||0)-dt;if(p.kantK<0)p.kantT=Math.max(0,(p.kantT||0)-dt*2)}const v=p.kantK>0&&p.kantT>.3;if(v&&p.f.akt!='balans'){p.f.akt='balans';sfx.boing({g:.25,r:1.7})}else if(!v&&p.f.akt=='balans')p.f.akt=null}
 // efter varje steg: minns var man stod säkert, och märker när någon har landat i gelén
 // är man där två hopp behövs: nedanför en avsats, eller vid en klyfta
 skola(p){for(const a of this.avsatser){const d=a.s-p.s;if(d>-.8&&d<5.5&&p.y<a.b.topp-.25)return a}return null}
 /* står framför ett hopp som kräver två: en avsats inom sju meter, eller sista metrarna före en kant mot gelén */
 infor(p){for(const a of this.avsatser){const d=a.s-p.s;if(d>-.8&&d<7&&p.y<a.b.topp-.25)return true}
  for(const k of this.klyftor){const g=k.g,t=(p.x-g.x)*g.dx+(p.z-g.z)*g.dz;if(k.svamp||Math.abs((p.x-g.x)*g.dz-(p.z-g.z)*g.dx)>k.sid)continue;for(let i=0;i<k.platser.length-1;i++){const q=k.platser[i];if(t>q.t1-4.5&&t<q.t1+.6)return true}}
  return false}
 efter(p,dt,run){const w=this.w;
  /* Hoppknappen visar vad som behövs. Står man framför en avsats eller en klyfta visar den tryck, tryck (tills man har klarat det tre gånger),
     och i luften lyser den så länge ett hopp till behövs. Själva hoppet är alltid vanlig fysik */
  {/* p.upp: man har hoppat, inte bara klivit ner från en kant */if(!p.luft)p.upp=0;else if(p.vy>2)p.upp=1;const fri=run&&!p.brand&&!p.lyft,a=fri&&p.luft&&!p.dub&&p.upp?this.skola(p):null,gap=fri&&p.luft&&!p.dub&&!!this.klyfta(p.x,p.z)&&this.topp(p.x,p.z)<-90;
   if(p.dub&&!p.dub0&&(this.skola(p)||this.klyfta(p.x,p.z)))p.lard=(p.lard||0)+1;p.dub0=p.dub;
   const nu=w.rep.pa?(fri?w.rep.tips(p):0):a||gap?2:fri&&!p.luft&&(p.lard||0)<3&&this.infor(p)?1:0;
   if(nu!==(p.nuT||0)){p.nuT=nu;w.ui.hoppnu?.(p.i,nu)}}
  if(!p.luft){p.slog=0;if(!p.brand&&!this.ute(p.x,p.z)){const q=this.plats(p.x,p.z);p.sak={x:p.x,z:p.z,k:q?.k,i:q?.i}}}
  this.ballonger.studs(p,run);if(!run||p.brand||p.lyft)return;const k=this.klyfta(p.x,p.z);if(k&&p.y<=k.jy+.2&&this.topp(p.x,p.z)<-90)this.studsa(p,k);
  for(const a of this.avsatser)if(a.klump&&a.klump.k>.6&&p.y<a.b.fot+1.2&&Math.hypot(p.x-a.klump.x,p.z-a.klump.z)<1.7)this.klumpstuds(p,a)}
 /* Gelén kastar tillbaka den som ramlar i, dit man hoppade ifrån. Tredje gången från samma ställe kastar den en framåt i stället, till nästa plats.
    Då har man fortfarande hoppat själv, men ingen blir stående */
 studsa(p,k){const w=this.w;p.missar||(p.missar={});const tp0=(p.x-k.g.x)*k.g.dx+(p.z-k.g.z)*k.g.dz,fran=p.sak&&p.sak.k===k?p.sak.i:/* vet vi inte varifrån hoppet kom gäller platsen närmast bakom */Math.max(0,k.platser.findLastIndex(q=>q.t1<tp0)),nyckel='k'+k.nr+':'+fran,n=p.missar[nyckel]=(p.missar[nyckel]||0)+1,P=k.platser,tp=(p.x-k.g.x)*k.g.dx+(p.z-k.g.z)*k.g.dz,/* den som hoppade två gånger och kom mer än halvvägs var nära nog: gelén ger en knuff det sista stycket */nara=p.dub&&fran<P.length-1&&(tp-P[fran].t1)/(P[fran+1].t0-P[fran].t1)>.55,fram=(nara||n>=MISSAR)&&fran<P.length-1,i=fram?fran+1:fran,q=fram?k.platser[i]:this.inat(k,i,p.sak?.k===k?p.sak.x:k.platser[i].x,p.sak?.k===k?p.sak.z:k.platser[i].z);
  if(fram&&!nara)p.missar[nyckel]=0;if(nara)p.missar[nyckel]=n-1;p.hj=Math.min(1,p.hj+.05);this.flyg(p,q.x,q.z,fram?5.2:3.4,fram?1.25:1.0,fram);
  sfx.boing({g:.8,r:fram?1.25:.85});sfx.splat({g:.35});say(p.char,fram?'glad':'aj');w.ui.skak(p.i,.3);w.bst(p.x,k.jy+.2,p.z,30,8,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.34,0,12);this.ring(p.x,k.jy+.06,p.z,.6);
  if(!fram&&n<MISSAR)w.senare(1.15,()=>this.tips(p))}
 // en båge genom luften till x, z. Figuren sprattlar, och gelén stänker efter
 flyg(p,x,z,h,T,glad){p.kantT=p.kantK=0;p.brand={t:0,T,x0:p.x,z0:p.z,y0:p.y,x1:x,z1:z,h,a:Math.atan2(x-p.x,z-p.z),glad};p.f.akt=glad?null:'sprattla';p.jatte=0;p.platt=-.25;p.vx=p.vz=0}
 flyger(p,dt){const b=p.brand,w=this.w;if(!b)return false;if(b.bil)return this.jakt.fard(p,dt);b.t+=dt;const k=cl(b.t/b.T,0,1),y0=p.y;if(b.volt&&k>b.volt){b.volt=0;p.f.akt=null;p.volt=.52/* VOLT i aventyr.js */;sfx.trick?.({g:.5})}p.x=lp(b.x0,b.x1,k);p.z=lp(b.z0,b.z1,k);const m=this.golv(b.x1,b.z1);p.y=lp(b.y0,m,k)+Math.sin(k*Math.PI)*b.h;p.vy=(p.y-y0)/Math.max(dt,.001);p.vx=p.vz=0;p.v=0;p.luft=true;p.ror=false;p.h+=ang(b.a-p.h)*(1-Math.exp(-dt*12));p.h0=p.h;p.s=w.led.near(p.x,p.z).s;
  for(let i=R()+dt*34;i>=1;i--)w.P.add(w.C.x+p.x+R()*.6-.3,w.C.y+p.y+.3,w.C.z+p.z+R()*.6-.3,R()-.5,-1-R(),R()-.5,.5+R()*.3,.2+R()*.16,...rgb(R()<.3?'#ffffff':LILA,1.4),.9,0,6);
  if(k>=1){p.brand=null;p.y=m;p.vy=0;p.luft=false;p.dub=0;{const q=this.plats(p.x,p.z);p.sak={x:p.x,z:p.z,k:q?.k,i:q?.i}}p.inv=Math.max(p.inv,.6);p.vilse=0;p.vplatt+=5;p.f.akt=null;if(b.vingla){p.f.akt='vingla';p.f.sn=null;w.senare(.7,()=>{if(p.f.akt=='vingla')p.f.akt=null})}sfx.land({g:.6});w.bst(p.x,p.y+.1,p.z,12,4,[[.95,.85,.7]],.4,0,0)}
  w.kameraVrid(p,dt);w.ritaSp(p,dt,false);return true}
 // en ring som sprider sig på gelén där någon landade
 ring(x,y,z,a=.4){/* och en våg i gelén */{const S=this.sv,i=this.svI=((this.svI||0)+1)%S.length;S[i].set(x,z,uni.time.value,a)}const w=this.w,o=new THREE.Mesh(this.rG||(this.rG=new THREE.RingGeometry(.82,1,40).rotateX(-Math.PI/2)),new THREE.MeshBasicMaterial({color:new THREE.Color('#f0c8ff').multiplyScalar(1.6),transparent:true,depthWrite:false}));o.position.set(x,y,z);o.renderOrder=3;w.root.add(o);(this.ringar||(this.ringar=[])).push({o,t:0})}
 // en studsboll från kungen träffar: den gör inte ont, men man studsar ett stycke bakåt
 bollTraff(p,q){const w=this.w;if(p.brand||p.lyft||p.inv>0||w.blickar||w.film||w.lage!='kor')return;const L=w.led,a=L.at(Math.max(L.d.klot[0]-4,p.s-6.5)),n=L.near(p.x,p.z),e=cl((p.x-n.px)*Math.cos(a.h)-(p.z-n.pz)*Math.sin(a.h),-a.w+1.5,a.w-1.5);q.fl=1;q.vy=Math.max(q.vy,7);
  this.flyg(p,a.x+Math.cos(a.h)*e,a.z-Math.sin(a.h)*e,2.6,.8,false);p.hj=Math.min(1,p.hj+.05);sfx.boing({g:.8,r:.9});say(p.char,'aj');w.ui.skak(p.i,.3);w.bst(p.x,p.y+1,p.z,18,6,[rgb(LILA,1.5),[1,1,1]],.3,0,8);w.kung?.garva()}
 // ---------- hjälpen ----------
 // ett hopp som inte räckte upp på avsatsen
 miss(p,a){p.missar||(p.missar={});p.lard=0;const n=p.missar['a'+a.nr]=(p.missar['a'+a.nr]||0)+1;p.hj=Math.min(1,p.hj+.04);if(n>=MISSAR)this.klump(a,p);else this.w.senare(.7,()=>this.tips(p))}
 // bilden med två hopp, och hoppknappen blinkar två gånger
 tips(p){const w=this.w;if(w.lage!='kor'||w.film||p.lyft||p.brand)return;w.visaBubbla(p,['hopp2'],2.6);w.ui.tvahopp?.(p.i)}
 // en klump studsgelé växer upp framför väggen. Den som går på den flyger upp
 klump(a,p){if(a.klump)return;const w=this.w,e=cl((p.x-a.x)*a.b.dz-(p.z-a.z)*a.b.dx,-a.w+2.2,a.w-2.2),x=a.x-a.b.dx*1.9+a.b.dz*e,z=a.z-a.b.dz*1.9-a.b.dx*e,o=new THREE.Mesh(this.klumpG,this.klumpM);o.position.set(x,a.b.fot-.05,z);o.scale.setScalar(.01);o.castShadow=true;w.root.add(o);a.klump={o,x,z,k:0,q:0,vq:0};sfx.plop({g:.7,r:.7});sfx.boing({g:.5,r:.7});w.bst(x,a.b.fot+.3,z,26,6,[rgb(LILA,1.5),[1,1,1]],.3,0,6)}
 klumpstuds(p,a){const w=this.w,q=a.klump,l=cl((p.x-a.x)*a.b.dz-(p.z-a.z)*a.b.dx,-a.w+1.5,a.w-1.5);q.vq=-9;this.flyg(p,a.x+a.b.dx*4.3+a.b.dz*l,a.z+a.b.dz*4.3-a.b.dx*l,2.6,.95,true);sfx.boing({g:.9,r:1.2});say(p.char,'glad');w.bst(q.x,a.b.fot+.6,q.z,22,7,[rgb(LILA,1.5),[1,1,1]],.3,0,8)}
 // ---------- vännerna och monstren ----------
 // en vän går aldrig ut över kanten eller in i en vägg. När spelaren står stadigt på andra sidan tar den ett stort skutt dit
 van(v,p,dt,ox,oz){const w=this.w;if(this.ute(v.x,v.z)&&!this.ute(ox,oz)||this.topp(v.x,v.z,MARG)>v.y+STEG&&this.topp(ox,oz,MARG)<=v.y+STEG){v.x=ox;v.z=oz;v.v=0}
  if(p.luft||p.brand||p.lyft||w.film||this.ute(p.x,p.z))return;let l=Math.abs(this.golv(p.x,p.z)-this.golv(v.x,v.z))>1.2||this.ute(v.x,v.z);for(let i=1;i<10&&!l;i++)l=this.ute(v.x+(p.x-v.x)*i/10,v.z+(p.z-v.z)*i/10);v.vant=l?(v.vant||0)+dt:0;if(v.vant<.35)return;v.vant=0;
  let o=null;for(const[a,b]of[[1.6,.3],[-1.6,.3],[0,1.5],[0,-1.6]]){const s=Math.sin(p.yaw),c=Math.cos(p.yaw),q={x:p.x-c*a+s*b,z:p.z+s*a+c*b,y:p.y};if(!this.ute(q.x,q.z)&&Math.abs(this.golv(q.x,q.z)-this.golv(p.x,p.z))<.3&&Math.hypot(q.x-p.x,q.z-p.z)>1){o=q;break}}if(!o)return;const d=Math.hypot(o.x-v.x,o.z-v.z);v.skutt={t:-.28,T:.55+d*.035,x0:v.x,y0:v.y,z0:v.z,x1:o.x,z1:o.z,h:2.4+d*.16,a:Math.atan2(o.x-v.x,o.z-v.z)}}
 vanFlyger(v,dt){const b=v.skutt,w=this.w;if(!b)return false;const t0=b.t;b.t+=dt;v.h+=ang(b.a-v.h)*(1-Math.exp(-dt*14));v.vx=v.vz=0;if(b.t<0){v.v=0;v.y=b.y0;const u=mj(1+b.t/.28);v.f.g.scale.set(1.12*(1+.10*u),1.12*(1-.20*u),1.12*(1+.10*u));w.ritaVan(v,dt,false,false);return true}if(t0<0){sfx.hop();say(v.char,'glad',{g:.6})}
  const k=cl(b.t/b.T,0,1),y0=v.y;v.x=lp(b.x0,b.x1,k);v.z=lp(b.z0,b.z1,k);v.y=lp(b.y0,this.golv(b.x1,b.z1),k)+Math.sin(k*Math.PI)*b.h;v.vy=(v.y-y0)/Math.max(dt,.001);const u=mj(k*5);v.f.g.scale.set(1.12*(1.1-.1*u),1.12*(.8+.2*u),1.12*(1.1-.1*u));w.ritaVan(v,dt,false,true);if(k>=1){v.skutt=null;v.vy=0;v.f.g.scale.setScalar(1.12);sfx.land({g:.35});w.bst(v.x,v.y+.1,v.z,8,4,[[.95,.85,.7]],.32,0,0)}return true}
 monster(m,x0,z0){if(m.lage=='gomd')return;if(this.ute(m.x,m.z)||this.topp(m.x,m.z,.7)>m.y+STEG||this.topp(m.x,m.z,.7)>-90&&this.klyfta(m.x,m.z)){m.x=x0;m.z=z0;m.hx*=-.4;m.hz*=-.4;m.kx=m.kz=0}}
 // från pelaren ser man långt: där borta dammar det efter kungens bil, på väg mot stenbågen
 utsikt(){const w=this.w,g=w.gard,S=this.L.d.slott;this.damm={t:0,x:g.x+40,z:g.z+60,x1:S[0]-6,z1:S[1]-54};w.blick({x:g.x+14,y:g.y-22,z:g.z+80,kam:[g.x-5,g.y+11,g.z-9]},3.6);sfx.boost?.({g:.25})}
 // ---------- varje steg ----------
 steg(dt,run){const w=this.w;
  for(const a of this.avsatser){const q=a.klump;if(q){q.k=Math.min(1,q.k+dt*2.2);q.vq+=(-q.q*120-q.vq*7)*dt;q.q+=q.vq*dt;const s=mj(q.k)*(1+.04*Math.sin(w.t*5)),e=cl(q.q,-.5,.6);q.o.scale.set(1.75*s*(1-e*.4),.62*s*(1+e),1.75*s*(1-e*.4))}
   // den som står nedanför utan att komma upp får också hjälp, även utan att ha hoppat
   if(run&&!q)w.egna.forEach((p,i)=>{const nara=!p.borta&&!p.lyft&&a.s-p.s>-.5&&a.s-p.s<7&&p.y<a.b.topp-1.2;a.vant[i]=nara?a.vant[i]+dt:Math.max(0,a.vant[i]-dt*.5);if(a.vant[i]>VANTA)this.klump(a,p);else if(nara&&a.vant[i]>4&&!(p.tipsT>w.t)){p.tipsT=w.t+5;this.tips(p)}})}
  if(this.ringar)this.ringar=this.ringar.filter(q=>{q.t+=dt;const k=q.t/.7;q.o.scale.setScalar(.6+k*3.4);q.o.material.opacity=.8*(1-k);if(k>=1){w.root.remove(q.o);q.o.material.dispose();return false}return true});
  {const D=this.D||(this.D=new THREE.Object3D());this.bubblor.forEach((b,i)=>{const u=.5+.5*Math.sin(w.t*.7+b.f);D.position.set(b.x,b.y-.25,b.z);D.scale.set(b.s*(1.5-.3*u),b.s*(.25+.55*u),b.s*(1.5-.3*u));D.updateMatrix();this.bubM.setMatrixAt(i,D.matrix)});this.bubM.instanceMatrix.needsUpdate=true}
  if(this.damm){const d=this.damm;d.t+=dt;const k=Math.min(1,d.t/6),x=lp(d.x,d.x1,k),z=lp(d.z,d.z1,k);if(k<1)for(let i=R()+dt*30;i>=1;i--)w.P.add(w.C.x+x+R()*4-2,w.C.y-15+R()*2,w.C.z+z-R()*5,R()*2-1,3+R()*3,-3-R()*2,2.4+R(),6+R()*5,.96,.80,.58,.6,0,-.3);else this.damm=null}
  this.svampar.steg(dt,run);this.moss.steg(dt,run);this.ballonger.steg(dt);this.bil.steg(dt,run);this.jakt.steg(dt,run)}
 slapp(){this.klumpM.dispose();this.svampar.slapp();this.moss.slapp();this.ballonger.slapp()}}

/* Studssvamparna i den smala ravinen. Först ligger en plankbro över den, som kungen kör över. Bron rasar bakom honom, och ur gelén växer
   svampar upp. Den som går upp på svamphatten vid kanten studsar till nästa svamp, och vidare till andra sidan. Man kan också hoppa själv */
/* En svamp: rund, blank hatt som är ljusare på toppen och mörkare mot kanten, med vita prickar som buktar upp ur hatten,
   lameller under, en krage och en fot som är tjockare nertill. r är hattens radie där man står, H fotens längd. Toppen ligger på y=0 */
const HATT=[[0,0],[.22,-.004],[.45,-.02],[.66,-.055],[.84,-.12],[.98,-.21],[1.08,-.33],[1.13,-.46],[1.11,-.57],[1.03,-.65],[.93,-.68]],hattY=d=>{for(let i=1;i<HATT.length;i++)if(d<=HATT[i][0]){const a=HATT[i-1],b=HATT[i];return lp(a[1],b[1],(d-a[0])/(b[0]-a[0]))}return -.5};
const svampGeo=(r,H)=>{const C=new THREE.Color(),C2=new THREE.Color(),farg=(g,f)=>{const p=g.attributes.position,a=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){f(C,p.getX(i)/r,p.getY(i)/r,p.getZ(i)/r,i);a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g},
  varv=(l,n=44)=>new THREE.LatheGeometry(l.map(([a,b])=>new THREE.Vector2(a*r,b*r)).reverse(),n),h=H/r,L=[];
 // hatten
 L.push(farg(varv(HATT),(c,x,y,z)=>{const d=Math.hypot(x,z);c.set('#ff86c6').lerp(C2.set('#e02a86'),sm(.25,1.12,d)).lerp(C2.set('#b3186c'),sm(-.5,-.68,y)*.7)}));
 // lamellerna under hatten: ränder från foten ut mot kanten
 L.push(farg(varv([[.93,-.68],[.8,-.6],[.6,-.555],[.4,-.545],[.33,-.56]],64),(c,x,y,z,i)=>{const a=Math.atan2(z,x);c.set('#fff0dc').lerp(C2.set('#f4a9c4'),.5+.5*Math.sin(a*32))}));
 // foten: smal upptill, en mjuk midja, och en knöl nertill
 L.push(farg(varv([[.33,-.56],[.31,-.75],[.3,-1],[.31,-h*.55-.3],[.36,-h+.55],[.47,-h+.22],[.5,-h+.05],[.42,-h-.12]],28),(c,x,y)=>{c.set('#fff4e2').lerp(C2.set('#e9cfae'),sm(-.6,-h,y)*.8)}));
 // kragen
 L.push(farg(new THREE.TorusGeometry(.36*r,.075*r,10,28).rotateX(Math.PI/2).scale(1,.75,1).translate(0,-.86*r,0),c=>c.set('#fff8ec')));
 // prickarna: låga kullar som sitter i hatten och följer dess form
 for(const[d,a,sz]of[[.16,.6,.2],[.5,1.9,.17],[.52,3.6,.21],[.47,5.3,.15],[.86,.3,.15],[.9,1.25,.11],[.88,2.7,.16],[.92,4.3,.13],[.87,5.6,.17]]){const y=hattY(d),lut=Math.atan2(hattY(d+.05)-hattY(d-.05),.1),g=new THREE.SphereGeometry(sz*r,14,8,0,TAU,0,Math.PI*.5).scale(1,.42,1).translate(0,-.03*r,0).rotateZ(lut).translate(d*r,y*r,0).rotateY(-a);L.push(farg(g,c=>c.set('#fffaf0')))}
 return mergeGeometries(L)};
// det blanka svampmaterialet lyser lite av sig självt, så att svamparna syns även i skugga
const svampMat=()=>{const m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.24,clearcoat:.85,clearcoatRoughness:.18,envMapIntensity:1.2});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.2;')};m.customProgramCacheKey=()=>'svamp';return m};
class Svampar{
 constructor(w,V){this.w=w;this.V=V;this.l=[];this.pl=[];const k=this.k=V.klyftor.find(k=>k.svamp);if(!k)return;const g=k.g,h=Math.atan2(g.dx,g.dz);this.s0=g.s;this.s1=g.s+g.l;this.mitt={x:g.x+g.dx*g.l/2,y:g.y0,z:g.z+g.dz*g.l/2,dx:g.dx,dz:g.dz};
  const M=this.M=svampMat(),ny=(geo,x,z,topp,r,i)=>{const o=new THREE.Mesh(geo,M);o.position.set(x,topp,z);o.rotation.y=h;o.castShadow=o.receiveShadow=true;o.visible=false;w.root.add(o);this.l.push({o,x,z,topp,r,i,b:k.platser[i].b,k:0,d:-1,q:0,vq:0,t:[0,0]})};
  // vid kanten står tre låga svampar i rad tvärs över stigen, så att ingen går förbi dem
  this.hw=g.w0-.3;{const G=[[0,1.45,.95],[-2.45,1.2,.72],[2.45,1.25,.78]].map(([e,r,y])=>svampGeo(r,y+.45).rotateY(e*1.3).translate(e,y-.95,0));ny(mergeGeometries(G),g.x-g.dx*1.7,g.z-g.dz*1.7,g.y0+.95,1.45,0)}
  k.platser.forEach((q,i)=>{if(q.b.svamp)ny(svampGeo(q.b.r,q.b.hojd-k.jy+2.5).rotateY(i*2.1),q.b.x,q.b.z,q.b.hojd,q.b.r,i)});
  // bron: plankor tvärs över, och en bock under där svamparna ska växa upp
  const pm=this.pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),n=Math.round((g.l-KANT*2+.6)/1.5),d=(g.l-KANT*2+.6)/n;
  for(let i=0;i<n;i++){const t=KANT-.3+(i+.5)*d,o=new THREE.Mesh(tint(new THREE.BoxGeometry(g.w0*2-.6+(i%3)*.3,.17,d*.94),['#c98046','#e0a25e','#b56a35'][i%3]),pm);o.position.set(g.x+g.dx*t,g.y0-.04,g.z+g.dz*t);o.rotation.y=h;o.castShadow=o.receiveShadow=true;w.root.add(o);this.pl.push({o,t,d:.12*(i%3),f:0,vy:0,rx:(i%2?1:-1)*(1.5+i%3),rz:(i%3-1)*1.2})}
  for(const m of this.l.slice(1)){const t=m.b.t,H=DJUP+1.5,o=new THREE.Mesh(tint(new THREE.BoxGeometry(g.w0*2-1.6,H,.3),'#8a5a2b'),pm);o.position.set(m.x,g.y0-.13-H/2,m.z);o.rotation.y=h;o.castShadow=true;w.root.add(o);this.pl.push({o,t:t-3,d:0,f:0,vy:0,rx:1.6,rz:.5,bock:1})}}
 // bilen har kommit till s: plankorna bakom den faller
 ras(s){if(!this.k)return;const w=this.w,t=s-this.s0-5;for(const p of this.pl)if(!p.f&&p.t<t)p.f=1;if(!this.rasar&&t>0){this.rasar=1;sfx.wood?.({g:.8});w.skaka(.35)}if(!this.vaxer&&s>this.s1+5)this.vax()}
 // svamparna växer upp, en i taget
 vax(){this.vaxer=1;this.l.forEach((m,i)=>m.d=.35+(i?i*.42:1.5));for(const p of this.pl)if(!p.f)p.f=1}
 steg(dt,run){const w=this.w,V=this.V,k=this.k;if(!k)return;const g=k.g;
  this.pl=this.pl.filter(p=>{if(!p.f)return true;if((p.d-=dt)>0)return true;const o=o_=>o_,y0=p.o.position.y;if(p.f==1){p.vy-=26*dt;p.o.position.y+=p.vy*dt;p.o.rotation.x+=p.rx*dt;p.o.rotation.z+=p.rz*dt;if(p.o.position.y<k.jy+.1){p.f=2;p.vy=-2.6;w.bst(p.o.position.x,k.jy+.3,p.o.position.z,p.bock?26:10,6,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.3,0,10);V.ring(p.o.position.x,k.jy+.06,p.o.position.z,p.bock?.6:.3);if(p.bock||R()<.5)sfx.splat({g:.3,r:.8+R()*.5});else sfx.plop({g:.3,r:.6+R()*.4})}}
   else{p.o.position.y+=p.vy*dt;p.o.rotation.x+=p.rx*.15*dt;if(p.o.position.y<k.jy-(p.bock?4.5:2.2)){w.root.remove(p.o);p.o.geometry.dispose();return false}}return true});
  for(const m of this.l){if(m.d<0)continue;if(m.d>0){if((m.d-=dt)<=0){m.d=0;m.o.visible=true;sfx.plop({g:.8,r:.75+m.i*.12});sfx.boing({g:.45,r:.8+m.i*.14});const y=m.i?k.jy+.3:m.topp-.5;w.bst(m.x,y,m.z,28,7,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.34,0,10);if(m.i)V.ring(m.x,k.jy+.06,m.z,.7)}else continue}
   if(m.k<1){const k0=m.k;m.k=Math.min(1,m.k+dt*1.9);if(k0<.7&&m.k>=.7){m.klar=1;if(m.b.svamp)m.b.topp=m.b.hojd}if(m.k>=1)m.vq=5}
   m.vq+=(-m.q*110-m.vq*6.5)*dt;m.q+=m.vq*dt;const e=cl(m.q,-.5,.5),u=mj(m.k),s=.2+.8*u,dj=m.i?m.topp-k.jy+1:.9;m.o.position.y=m.topp-(1-u)*dj+Math.min(0,e)*m.r*.4;m.o.scale.set(s*(1-e*.3),s*(1+e*.5),s*(1-e*.3));
   if(!m.klar||!run)continue;
   w.egna.forEach((p,i)=>{const t=(p.x-g.x)*g.dx+(p.z-g.z)*g.dz,l=(p.x-g.x)*g.dz-(p.z-g.z)*g.dx,pa=!p.brand&&!p.lyft&&!p.borta&&(m.i?!p.luft&&(p.x-m.x)**2+(p.z-m.z)**2<m.r*m.r&&Math.abs(p.y-m.topp)<.4:t>-3.2&&t<-.2&&Math.abs(l)<this.hw+.4&&p.y<m.topp+.5);
    if(!pa){m.t[i]=0;return}if(!m.t[i]){m.vq=-8;sfx.boing({g:.35,r:.7})}m.t[i]+=dt;if(m.t[i]<(m.i?.2:.06))return;m.t[i]=0;
    // iväg till nästa svamp, eller till andra sidan
    const j=m.i+1,q=k.platser[j],sist=!q.b.svamp,e2=sist?cl(l,-g.w1+1.6,g.w1-1.6)*.6:(w.egna.length>1?(i?.8:-.8):0),tt=sist?g.l+2.6:q.b.t,x=g.x+g.dx*tt+g.dz*e2,z=g.z+g.dz*tt-g.dx*e2;
    m.vq=10;V.flyg(p,x,z,sist?4.8:3.7,sist?1.15:.92,true);/* sträcker ut sig i luften. På sista studsen slår man en volt och får vingla till när man landar */p.f.akt='studs';p.f.sn=null;p.brand.volt=sist?.42:0;p.brand.vingla=sist;sfx.boing({g:.9,r:1+m.i*.16});sfx.hop({g:.5,r:1.2+m.i*.15});say(p.char,'glad');w.ui.skak(p.i,.25);w.bst(m.x,m.topp+.3,m.z,22,7,[rgb(LILA,1.5),[1,1,1]],.3,0,8)})}}
 slapp(){this.M?.dispose();this.pm?.dispose();for(const m of this.l)m.o.geometry.dispose()}}

/* Ökenmössen visar hur man kommer upp: hopp, och hopp igen. De står vid sidan av vägen vid varje avsats och hoppar upp och ner hela tiden.
   Alla möss är en enda form som ritas flera gånger */
// en mus. Kronmusen i kronor.js är av samma sort
export const musForm=()=>{const L=[],del=(g,c)=>L.push(tint(g.index?g.toNonIndexed():g,c)),S=(r,sx,sy,sz,x,y,z,c,n=10)=>del(new THREE.SphereGeometry(r,n,Math.max(6,n-3)).scale(sx,sy,sz).translate(x,y,z),c);
  // kropp, mage, huvud, stora öron, nos, ögon, fötter och en svans med tofs. Den tittar åt +z
  S(.30,1,1.05,1.15,0,.36,-.04,'#d79a5e',14);S(.21,.9,.9,.8,0,.30,.13,'#fff1dc');S(.22,1,1,1.05,0,.70,.14,'#d79a5e',14);for(const e of[-1,1]){S(.16,1,1.35,.3,e*.17,.98,.08,'#d79a5e');S(.11,1,1.3,.3,e*.17,.98,.115,'#ff9ab0');S(.045,1,1,1,e*.09,.74,.335,'#1a1410',8);S(.09,1,.5,1.7,e*.14,.05,.10,'#c58a52',8)}S(.05,1,1,1,0,.66,.37,'#ff7a90',8);
  del(new THREE.CylinderGeometry(.025,.03,.55,6).rotateX(-.9).translate(0,.38,-.50),'#c58a52');S(.075,1,1,1,0,.56,-.72,'#fff1dc',8);
  return mergeGeometries(L)};
class Moss{
 constructor(w,V){this.w=w;const g=musForm(),m=this.m=new THREE.InstancedMesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.75}),0);
  this.l=[];V.avsatser.forEach((a,k)=>{const n=k?1:3;for(let j=0;j<n;j++){const e=(j==1?-1:1)*(a.w-2.7-(j==2?1.8:0))*(k%2?-1:1);this.l.push({a,e,f:j*1.25+k*.7,pip:0})}});
  this.m=new THREE.InstancedMesh(g,m.material,this.l.length);this.m.castShadow=true;this.m.frustumCulled=false;w.root.add(this.m);this.D=new THREE.Object3D();this.steg(0,false)}
 steg(dt,run){const w=this.w,D=this.D,T=4.2;this.l.forEach((q,i)=>{const a=q.a,b=a.b,t=(w.t+q.f)%T,pos=(u,e)=>({x:a.x+b.dx*u+b.dz*e,z:a.z+b.dz*u-b.dx*e});let u=-1.7,y=b.fot,rx=0,h=a.h,sq=0;
   const nara=(w.egna||[]).some(p=>!p.borta&&Math.hypot(p.x-a.x,p.z-a.z)<24&&p.y<b.topp+1);
   if(t<.45){/* tar sats */sq=-.3*Math.sin(t/.45*Math.PI)}
   else if(t<1.55){/* första hoppet når inte upp. Det andra, med en volt, gör det */const k=(t-.45)/1.1;if(k<.42){u=lp(-1.7,-1.0,k/.42);y=b.fot+1.9*Math.sin(k/.42*Math.PI/2)}else{const v=(k-.42)/.58;/* framåt först när den är över kanten */u=lp(-1.0,1.4,mj((v-.45)/.55));y=b.fot+1.9+(b.topp-b.fot-1.9)*Math.min(1,v/.6)+1.0*Math.sin(v*Math.PI);rx=TAU*mj(v);if(q.pip<2&&nara&&run){q.pip=2;sfx.hop({g:.22,r:2.1});const o=pos(u,q.e);w.bst(o.x,y+.2,o.z,6,2.5,[[1,1,1]],.2,0,0)}}sq=.18*Math.sin(k*Math.PI);if(q.pip<1&&nara&&run){q.pip=1;sfx.hop({g:.2,r:1.7})}}
   else if(t<2.5){/* uppe: vänder sig om och tittar ner på den som står där */u=1.4;y=b.topp;h=a.h+Math.PI*mj((t-1.55)/.3);sq=-.2*Math.exp(-(t-1.55)*9)+.05*Math.sin(t*14)*(t>1.9?1:0)}
   else if(t<3.15){/* och ner igen */const k=(t-2.5)/.65;u=lp(1.4,-1.7,Math.min(1,k/.7));y=lp(b.topp,b.fot,mj((k-.25)/.75))+.9*Math.sin(k*Math.PI);h=a.h+Math.PI;sq=.15}
   else{h=a.h+Math.PI*(1-mj((t-3.15)/.3));sq=-.22*Math.exp(-(t-3.15)*9);q.pip=0}
   const o=pos(u,q.e);D.position.set(o.x,y,o.z);D.rotation.set(rx,h,0,'YXZ');D.scale.set(1.6*(1-sq*.5),1.6*(1+sq),1.6*(1-sq*.5));D.updateMatrix();this.m.setMatrixAt(i,D.matrix)});this.m.instanceMatrix.needsUpdate=true}
 slapp(){this.m.geometry.dispose();this.m.material.dispose()}}

/* Ballongerna har ramlat av kungens bil och svävar kvar. Den som landar på en studsar upp och får sitt dubbelhopp tillbaka,
   så att man kan kedja hopp, ballong, hopp. De behövs aldrig för att komma fram, men de leder till guldkronorna */
class Ballonger{
 constructor(w,V){this.w=w;const D=w.led.d;this.l=(D.ballong||[]).map(([x,z,dy],i)=>({x,z,y:V.golv(x,z)+dy,y0:0,q:0,vq:0,f:i*1.7,c:BALLONG[i%5]}));for(const b of this.l)b.y0=b.y;
  const n=this.l.length;this.m=new THREE.InstancedMesh(new THREE.SphereGeometry(.95,18,14).scale(1,1.14,1),new THREE.MeshPhysicalMaterial({roughness:.14,clearcoat:1,emissive:0xffffff,emissiveIntensity:.05}),n);this.s=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.018,1,5).translate(0,-.5,0),new THREE.MeshBasicMaterial({color:0xfff4dd}),n);
  const c=new THREE.Color();this.l.forEach((b,i)=>this.m.setColorAt(i,c.set(b.c)));this.m.castShadow=true;this.m.frustumCulled=this.s.frustumCulled=false;if(n)w.root.add(this.m,this.s);this.D=new THREE.Object3D()}
 // landar någon på en ballong?
 studs(p,run){if(!run||p.brand||p.lyft||p.vy>-.5)return;const w=this.w;for(const b of this.l)if((p.x-b.x)**2+(p.z-b.z)**2<1.5&&p.y>b.y+.35&&p.y<b.y+1.7){p.vy=Math.sqrt(2*w.G*2.5);p.y=b.y+1.1;p.luft=true;p.mk=0;p.dub=0;p.vplatt-=5;b.vq=-10;sfx.boing({g:.7,r:1.5});say(p.char,'glad');w.bst(b.x,b.y+1,b.z,12,5,[rgb(b.c,1.4),[1,1,1]],.24,0,4);return}}
 steg(dt){const w=this.w,D=this.D;this.l.forEach((b,i)=>{b.vq+=(-b.q*110-b.vq*6)*dt;b.q+=b.vq*dt;b.y=b.y0+.16*Math.sin(w.t*1.1+b.f)+b.q*.5;const e=cl(b.q,-.5,.5);D.position.set(b.x,b.y,b.z);D.rotation.set(.06*Math.sin(w.t*.9+b.f),b.f,.06*Math.cos(w.t*.7+b.f));D.scale.set(1-e*.4,1+e,1-e*.4);D.updateMatrix();this.m.setMatrixAt(i,D.matrix);D.position.y=b.y-1.02*(1+e);D.rotation.set(.1*Math.sin(w.t*1.3+b.f),0,.1*Math.cos(w.t*1.1+b.f));D.scale.set(1,1.5,1);D.updateMatrix();this.s.setMatrixAt(i,D.matrix)});this.m.instanceMatrix.needsUpdate=this.s.instanceMatrix.needsUpdate=true}
 slapp(){this.m.geometry.dispose();this.m.material.dispose();this.s.geometry.dispose();this.s.material.dispose()}}

/* Kungens röda bil. Han sitter i den vid kanjonens mynning med pokalen på huvudet och lyktan där bak.
   När barnen kommer kör han upp för plankrampen, som rasar bakom honom. Kvar blir den första avsatsen */
const BILS=40/* där bilen står, meter in på stigen */,RAMP=8.5/* så lång är rampen */;
class Kungsbil{
 constructor(w,V){this.w=w;this.V=V;const L=w.led,a=V.avsatser[0],p=L.at(BILS);this.a=a;this.s=BILS;this.v=0;this.lage='star';this.t=0;this.nos=0;this.y=L.H(p.x,p.z);
  const k=this.k=w.M.kart(0,0,true);k.drv&&(k.drv.visible=false);k.g.scale.setScalar(2);w.root.add(k.g);
  // stolpen med lyktan, där bak
  const lg=new THREE.Group(),st=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.9,8).translate(0,.95,0),w.guld),la=new THREE.Mesh(mergeGeometries([tint(new THREE.BoxGeometry(.36,.46,.36).translate(0,2.08,0),'#ffd86a'),tint(new THREE.ConeGeometry(.33,.26,4).rotateY(Math.PI/4).translate(0,2.44,0),'#3a2a1a'),tint(new THREE.BoxGeometry(.42,.06,.42).translate(0,1.84,0),'#3a2a1a')]),new THREE.MeshStandardMaterial({vertexColors:true,emissive:0xffb020,emissiveIntensity:1.4,roughness:.5}));st.castShadow=la.castShadow=true;lg.add(st,la);lg.position.set(.62,.48,-1.3);k.g.add(lg);for(const o of[st,la])o.scale.setScalar(.5);la.position.y=0;
  // rampen: plankor på två bockar, fram till kanten av avsatsen
  this.plankor=[];const pm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),n=9;for(let i=0;i<n;i++){const u=(i+.5)/n,s=a.s-RAMP+u*RAMP,q=L.at(s),o=new THREE.Mesh(tint(new THREE.BoxGeometry(4.8,.16,RAMP/n*1.04),['#c98046','#e0a25e','#b56a35'][i%3]),pm);o.position.set(q.x,a.b.fot+u*(a.b.topp-a.b.fot)-.02,q.z);o.rotation.set(-Math.atan2(a.b.topp-a.b.fot,RAMP),q.h,0,'YXZ');o.castShadow=o.receiveShadow=true;w.root.add(o);const e=i%2?1:-1,m=L.at(a.s-RAMP+1.2+(i>>1)*.5);this.plankor.push({o,d:.05*i,T:.75+.05*(i%3),t:0,x0:o.position.x,y0:o.position.y,z0:o.position.z,x1:m.x+Math.cos(m.h)*e*(a.w-1.1),z1:m.z-Math.sin(m.h)*e*(a.w-1.1),y1:a.b.fot+.09+(i>>1)*.15,r0:o.rotation.clone(),r1:[(i%3-1)*.07,m.h+Math.PI/2+(i*1.3%1-.5)*.7,(i%2-.5)*.1]})}
  for(const u of[.45,.9]){const q=L.at(a.s-RAMP+u*RAMP),h=u*(a.b.topp-a.b.fot)-.2,o=new THREE.Mesh(tint(new THREE.BoxGeometry(4.4,h,.22),'#8a5a2b'),pm);o.position.set(q.x,a.b.fot+h/2,q.z);o.rotation.y=q.h;o.castShadow=true;w.root.add(o);const e=u<.6?1:-1,m=L.at(a.s-RAMP+3.6);this.plankor.push({o,d:.1,T:.8,t:0,x0:o.position.x,y0:o.position.y,z0:o.position.z,x1:m.x+Math.cos(m.h)*e*(a.w-1.3),z1:m.z-Math.sin(m.h)*e*(a.w-1.3),y1:a.b.fot+.85,r0:o.rotation.clone(),r1:[1.25,m.h+Math.PI/2+e*.3,0]})}
  this.stall()}
 // höjden under bilen: marken, rampen eller avsatsens topp
 hojd(s){const a=this.a,L=this.w.led,p=L.at(s);if(s>a.s)return Math.max(L.H(p.x,p.z),s<a.s+4.9?a.b.topp:-99);if(s>a.s-RAMP)return lp(a.b.fot,a.b.topp,(s-a.s+RAMP)/RAMP);return L.H(p.x,p.z)}
 sits(){const g=this.k.g.position,h=this.h;return{x:g.x-Math.sin(h)*.55,y:g.y+1.22,z:g.z-Math.cos(h)*.55}}
 stall(){const w=this.w,p=w.led.at(this.s),g=this.k.g;this.h=this.hh??p.h;g.position.set(p.x,this.y,p.z);g.rotation.set(this.nos,this.h,0,'YXZ')}
 // barnen kommer: han tutar, skrattar och kör
 starta(){if(this.lage!='star')return;const w=this.w,k=w.kung;this.lage='tuta';this.t=0;w.visaBubbla(k,['haha'],1.4);sfx.mega({r:.7,g:.5});sfx.tuta?.({g:.6});const g=this.k.g.position;w.blick({x:g.x,y:g.y,z:g.z,e:14,u:2.4},4.6);this.bl=w.blickar}
 /* Andra gången man ser honom står bilen vid klippans hörn, och han kastar studsbollar längs kanjonen. Bollarna gör inte ont:
    man springer under dem, hoppar över dem eller skjuter dem. När barnen är nära kör han över plankbron, som rasar bakom honom */
 kasta(){if(this.fas2)return;this.fas2=1;const w=this.w,k=w.kung,L=w.led,g=this.k.g;this.lage='kasta';this.t=0;this.kt=.4;this.s=L.d.klot[1]+1;this.v=0;this.nos=0;const p=L.at(this.s);this.y=L.H(p.x,p.z);this.hh=p.h;g.visible=true;this.stall();
  if(k){k.byt('tron');k.o.visible=true;const q=this.sits();k.x=q.x;k.y=q.y;k.z=q.z;w.visaBubbla(k,['haha'],1.6)}sfx.mega({r:.7,g:.5});w.bst(p.x,this.y+1,p.z,30,8,[[.95,.8,.6],[.86,.62,.44]],.6,0,1);w.blick({x:p.x,y:this.y,z:p.z,e:15,u:2.4},1.5)}
 // han tar sats med en boll som växer i handen, och kastar
 kast(a){const w=this.w,k=w.kung;if(this.lage!='kasta')return;if(!k){w.nyttKlot(a);return}if(!this.ihand){this.ihand=new THREE.Mesh(new THREE.IcosahedronGeometry(1.05,3),this.V.klumpM);this.ihand.castShadow=true;this.ihand.visible=false;w.root.add(this.ihand)}k.kasta(h=>{if(this.lage=='kasta'||this.lage=='tuta2')w.nyttKlot(a,h)},this.ihand)}
 steg2(dt,run){const w=this.w,k=w.kung,g=this.k.g,L=w.led,sv=this.V.svampar,S=w.sp.filter(p=>!p.borta),s=Math.max(...S.map(p=>p.s||0));
  if(this.lage=='kasta'){if(run&&w.vard&&!w.blickar&&!w.film&&s>L.d.klot[0]-10&&(this.kt-=dt)<0){/* glesare för den som har det svårt */this.kt=(1.3+R()*.6)*(1+1.4*Math.max(...S.map(p=>p.hn||0)));const a=(R()*2-1)*.72;this.kast(a);if(w.N)w.N.send({t:'g',e:'klot',a})}
   g.position.y=this.y+.02*Math.sin(w.t*38);
   if(run&&s>this.s-21){this.lage='tuta2';this.t=0;if(k)w.visaBubbla(k,['utrop'],.8);sfx.tuta?.({g:.6});const m=sv.mitt;w.blick({x:g.position.x,y:this.y,z:g.position.z,u:1.5,kam:[m.x-m.dx*14-m.dz*16,m.y+15,m.z-m.dz*14+m.dx*16]},6.2);this.bl=w.blickar}}
  if(this.lage=='tuta2'&&this.t>.7){this.lage='kor2';this.t=0;sfx.boost?.({g:.5})}
  if(this.lage=='kor2'){this.v=Math.min(27,this.v+dt*24);this.s+=this.v*dt;const p=L.at(this.s);this.y=L.H(p.x,p.z);this.hh+=ang(L.riktning(this.s+3)-this.hh)*Math.min(1,dt*7);this.nos*=1-Math.min(1,dt*6);this.stall();for(const h of this.k.wheels||[])h.rotation.x+=this.v*dt/.8;
   const si=Math.sin(this.h),c=Math.cos(this.h);for(const e of[-1,1])if(R()<.8)w.P.add(w.C.x+g.position.x-si*2.6+c*e*1.5,w.C.y+g.position.y+.3,w.C.z+g.position.z-c*2.6-si*e*1.5,R()-.5,1+R(),R()-.5,.8,.5+R()*.4,.86,.62,.44,.5,0,-.5);
   sv.ras(this.s);
   // kameran följer bilen till andra sidan och stannar sedan vid bron som rasar och svamparna som växer upp
   if(this.bl&&this.bl===w.blickar){const b=this.bl,q=this.s<sv.s1+2?g.position:sv.mitt,e=Math.min(1,dt*(this.s<sv.s1+2?12:2.5));b.x+=(q.x-b.x)*e;b.y+=(q.y-b.y)*e;b.z+=(q.z-b.z)*e}
   if(this.s>sv.s1+26){this.lage='borta';g.visible=false;if(k){k.byt('borta');k.o.visible=false}w.bst(g.position.x,g.position.y+1,g.position.z,40,8,[[.95,.8,.6],[.86,.62,.44]],.6,0,1)}}
  if(k&&this.lage!='borta'){const q=this.sits(),bak=this.lage=='kasta'?1:this.lage=='tuta2'?1-mj((this.t-.25)/.4):0;k.x=q.x;k.y=q.y;k.z=q.z;k.tronH=k.h=this.h+Math.PI*bak+(bak?.25*Math.sin(w.t*.8):0)}}
 steg(dt,run){const w=this.w,k=w.kung,g=this.k.g,a=this.a;if(this.lage=='borta')return;this.t+=dt;if(this.fas2){this.steg2(dt,run);return}
  if(!this.liten&&k){this.liten=1;k.s=.8;k.liten=1}
  if(this.lage=='tuta'&&this.t>1.5){this.lage='kor';this.t=0;sfx.boost?.({g:.5})}
  if(this.lage=='kor'){this.v=Math.min(15,this.v+dt*13);this.s+=this.v*dt;const y=this.hojd(this.s),f=this.hojd(this.s+2);this.vy=(this.vy||0)-34*dt;this.y+=this.vy*dt;if(this.y<=y){this.y=y;this.vy=Math.max(0,this.vy)}this.nos+=(cl(Math.atan2(this.y-f,2),-.5,.6)-this.nos)*Math.min(1,dt*8);this.stall();for(const h of this.k.wheels||[])h.rotation.x+=this.v*dt/.8;
   const s=Math.sin(this.h),c=Math.cos(this.h);for(const e of[-1,1])if(R()<.8)w.P.add(w.C.x+g.position.x-s*2.6+c*e*1.5,w.C.y+g.position.y+.3,w.C.z+g.position.z-c*2.6-s*e*1.5,R()-.5,1+R(),R()-.5,.8,.5+R()*.4,.86,.62,.44,.5,0,-.5);
   // kameran följer bilen upp på avsatsen och stannar sedan kvar vid rampen som rasar
   if(this.bl&&this.bl===w.blickar&&this.s<a.s+3){const b=this.bl,q=g.position;b.x=q.x;b.y=q.y;b.z=q.z}
   // rampen rasar när han är uppe
   if(!this.ras&&this.s>a.s+2.5){this.ras=1;sfx.wood?.({g:.8});sfx.thud({g:.7});w.skaka(.45);const q=w.led.at(a.s-RAMP/2);w.bst(q.x,a.b.fot+1,q.z,40,7,[[.95,.8,.6],[.8,.62,.44]],.5,0,2)}
   // längst bort på hyllan försvinner han i ett moln av damm, runt kröken
   if(this.s>a.s+26){this.lage='borta';g.visible=false;k.byt('borta');k.o.visible=false;w.bst(g.position.x,g.position.y+1,g.position.z,40,8,[[.95,.8,.6],[.86,.62,.44]],.6,0,1)}}
  else if(run&&R()<dt*6){const s=Math.sin(this.h),c=Math.cos(this.h);w.P.add(w.C.x+g.position.x-s*2.7+c*.9,w.C.y+g.position.y+.5,w.C.z+g.position.z-c*2.7-s*.9,R()*.4-.2,.5+R()*.6,-R(),.7,.3+R()*.2,.75,.72,.7,.45,0,-.6);g.position.y=this.y+.02*Math.sin(w.t*38)}
  if(this.ras)for(const p of this.plankor){if(p.klar||(p.d-=dt)>0)continue;p.t+=dt;const k=Math.min(1,p.t/p.T),o=p.o;o.position.set(lp(p.x0,p.x1,k),lp(p.y0,p.y1,k)+Math.sin(k*Math.PI)*2.2,lp(p.z0,p.z1,k));o.rotation.set(lp(p.r0.x,p.r1[0],k)+Math.sin(k*Math.PI)*2.5,lp(p.r0.y,p.r1[1],k),lp(p.r0.z,p.r1[2],k)+Math.sin(k*Math.PI)*1.2,'YXZ');if(k>=1){p.klar=1;if(R()<.6)sfx.thud({g:.25,r:1.5});w.bst(p.x1,p.y1+.2,p.z1,5,3,[[.95,.8,.6]],.35,0,1)}}
  // kungen sitter i bilen. Stående tittar han bakåt mot barnen, och när han kör tittar han framåt
  if(k&&this.lage!='borta'){const q=this.sits(),bak=this.lage=='star'?1:this.lage=='tuta'?1-mj((this.t-.9)/.5):0;k.x=q.x;k.y=q.y;k.z=q.z;k.tronH=k.h=this.h+Math.PI*bak+(bak?.25*Math.sin(w.t*.8):0)}}}

// ---------- ön byggs ----------
export function byggKanjon(st){new Kanjonvag(st);const{M,root,led,jm}=st,D=led.d,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(41);st.bollar=[];const sten=berg(st,false);
 marken(st,berg(st,true));
 // klipporna: avsatserna, kanterna vid klyftorna och pelarna. Allt i en enda form
 for(const b of st.vag.klippor){if(b.svamp)continue;const H=b.topp-(b.fot-(b.lada?1.2:0));let g,x=b.x,z=b.z,r=0;if(b.lada){const l=b.a1-b.a0;g=skrovlig(new THREE.BoxGeometry(b.hw*2,H,l,6,4,3).translate(0,-H/2,0),0,.16);r=Math.atan2(b.dx,b.dz);x+=b.dx*(b.a0+b.a1)/2;z+=b.dz*(b.a0+b.a1)/2}else g=skrovlig(new THREE.CylinderGeometry(b.r,b.r*.8,H,16,5).translate(0,-H/2,0),0,.24);
  inst(st,[{geometry:g,material:sten}],[{x,y:b.topp,z,s:1,r}],{r:70})}
 // gelén i klyftorna: blank och lila, med bubblor som sakta stiger och sjunker. Den fyller hela klyftan från vägg till vägg
 {const m=st.vag.geleM=new THREE.MeshStandardMaterial({color:LILA,roughness:.05,metalness:.1,envMapIntensity:1.6,emissive:LILA,emissiveIntensity:.34}),B=st.vag.bubblor=[],SV=st.vag.sv=Array.from({length:6},()=>new THREE.Vector4(0,0,-99,0));
  /* Ytan gungar sakta, och där något faller i går en våg ut i ringar (svall). Bara lådans ovansida rör sig, så bubblorna och sidorna är som förut.
     Vågtopparna är ljusare, så att man ser att det är något mjukt och inte ett golv */
  m.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.uniforms.svall={value:SV};
   s.vertexShader='uniform float time;uniform vec4 svall[6];varying float vGh;float gelH(vec2 q){float h=.15*sin(q.x*.33+time*.9)+.12*sin(q.y*.41-time*.75)+.06*sin((q.x+q.y)*.83+time*1.7);for(int i=0;i<6;i++){vec4 s=svall[i];float a=time-s.z;if(a>0.&&a<4.5){float d=distance(q,s.xy);h+=s.w*exp(-a*.9)*sin(d*1.7-a*7.5)*exp(-pow((d-a*4.2)*.3,2.));}}return h;}\n'+s.vertexShader
    .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat gT=step(1.4,position.y);vGh=0.;\n#ifndef USE_INSTANCING\nif(gT>.5){vec2 gq=(modelMatrix*vec4(position,1.)).xz;vGh=gelH(gq);vec3 gn=normalize(vec3(vGh-gelH(gq+vec2(.4,0.)),.4,vGh-gelH(gq+vec2(0.,.4))));objectNormal=normalize(transpose(mat3(modelMatrix))*gn);}\n#endif\n')
    .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=vGh;');
   s.fragmentShader='varying float vGh;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat gl=clamp(1.+2.2*vGh,.55,1.9);totalEmissiveRadiance*=gl;diffuseColor.rgb*=gl;')};m.customProgramCacheKey=()=>'kanjongele';
  for(const k of st.vag.klyftor){const g=k.g,sm_=k.sid<48,bw=sm_?k.sid*2+4:66,o=new THREE.Mesh(new THREE.BoxGeometry(bw,3,g.l+3,Math.round(bw/1.5),1,Math.round((g.l+3)/1.5)),m);o.position.set(g.x+g.dx*g.l/2,k.jy-1.5,g.z+g.dz*g.l/2);o.rotation.y=Math.atan2(g.dx,g.dz);o.receiveShadow=true;root.add(o);(st.vag.geleO||(st.vag.geleO=[])).push(o);
   for(let i=0;i<9;i++){const t=1+rnd()*(g.l-2),v=(rnd()*2-1)*(i<5?9:sm_?k.sid-3:26),x=g.x+g.dx*t+g.dz*v,z=g.z+g.dz*t-g.dx*v;if(st.vag.topp(x,z,2.2)>-90)continue;B.push({x,y:k.jy,z,s:.7+rnd()*1.3,f:rnd()*9})}}
  const im=st.vag.bubM=new THREE.InstancedMesh(blob(12),m,B.length);im.frustumCulled=false;root.add(im)}
 // långt borta: öknen, bergen och den stora stenbågen dit kungen är på väg
 {const L=[],z1=led.L,bas=-16;L.push(new THREE.CircleGeometry(560,40).rotateX(-Math.PI/2).translate(0,bas,z1/2));
  for(let i=0;i<22;i++){const sida=i%2?1:-1,z=-70+i*27+rnd()*14,x=sida*(105+rnd()*120),r=18+rnd()*30,h=30+rnd()*42,g=new THREE.CylinderGeometry(r*.72,r,h,9,3).translate(0,h/2,0);skrovlig(g,1e9,1.4);g.translate(x,bas,z);if(!st.biljakt.vag.nara(x,z,r+34)&&led.near(x,z).sd>r+16)L.push(g)}
  // stenbågen står på en platå rakt fram, högre än allt annat, så att man ser den hela vägen
  {const[x,z]=D.slott,y=30,p=new THREE.CylinderGeometry(46,58,y-bas,12,3).translate(0,(y-bas)/2,0);skrovlig(p,1e9,1.6);p.translate(x,bas,z+20);L.push(p);const c=new THREE.CatmullRomCurve3([[-25,-4],[-24,14],[-15,28],[0,33],[15,28],[24,14],[25,-4]].map(([a,b])=>new THREE.Vector3(a,b,0))),t=new THREE.TubeGeometry(c,22,6.5,9);skrovlig(t,1e9,.9);t.translate(x,y,z);L.push(t)}
  // klyftorna slutar i klippor åt båda håll, så att gelén ligger kvar
  for(const k of st.vag.klyftor)for(const e of D.smal?.[k.i]?.[1]||[-1,1]){const g=k.g,h=g.y0+8-bas,r=g.l*.5+7,u=(k.sid<48?k.sid-3:31)+r*.7,c=new THREE.CylinderGeometry(r*.8,r,h,10,3).translate(0,h/2,0);skrovlig(c,1e9,1.2);c.translate(g.x+g.dx*g.l/2+g.dz*e*u,bas,g.z+g.dz*g.l/2-g.dx*e*u);L.push(c)}
  const o=new THREE.Mesh(mergeGeometries(L.map(g=>{const q=g.index?g.toNonIndexed():g;q.deleteAttribute('uv');q.computeVertexNormals();return q})),sten);root.add(o)}
 const upptaget=[...D.bur.map(p=>[p[0],p[1],6]),...D.mon.map(m=>[m[1],m[2],1.6]),...D.paket.map(p=>[p[0],p[1],2]),...(D.ballong||[]).map(p=>[p[0],p[1],2])],ledigt=(x,z,r=0)=>upptaget.every(q=>Math.hypot(q[0]-x,q[1]-z)>q[2]+r)&&st.vag.topp(x,z,2+r)<-90&&!st.vag.klyfta(x,z),/* bara där marken är plan: i en brant vägg ser en sten ut att sväva */plant=(x,z,r=1)=>{const y=led.mark(x,z).mark;return[[r,0],[-r,0],[0,r],[0,-r]].every(([a,b])=>Math.abs(led.mark(x+a,z+b).mark-y)<.3*r+.15)};
 // röda stenar längs kanterna, hela stenen utanför stigen
 {const T={},RK={},bredd=o=>{const b=new THREE.Box3().setFromObject(o);return Math.max(b.max.x,-b.min.x,b.max.z,-b.min.z)};for(let s=6;s<led.L-12;s+=5.2)for(const e of[-1,1]){if(rnd()<.4)continue;const p=led.at(s);if(p.g.bro)continue;const n=['rock1','rock3','rock4','rock5'][rnd()*4|0],s1=.6+rnd()*.7,rr=(RK[n]||(RK[n]=bredd(M.make(n))))*s1,o=rnd()<.5?rr+.1:3+rnd()*2.2,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),q=led.mark(x,z);if(q.sd<rr||!ledigt(x,z,rr)||!plant(x,z,rr))continue;(T[n]||(T[n]=[])).push({x,y:q.mark-.3,z,s:s1,c:'#c8683e'})}for(const n in T)inst(st,M.make(n).children,T[n])}
 // kaktusar på hyllorna: en stam och två armar, alla i en form
 {const del=(r,h,x,y,z,rz=0)=>mergeGeometries([new THREE.CylinderGeometry(r,r,h,9).translate(0,h/2,0),new THREE.SphereGeometry(r,9,6).translate(0,h,0)]).rotateZ(rz).translate(x,y,z),g=tint(mergeGeometries([del(.34,2.5,0,0,0),del(.2,.7,-.95,1.25,0),del(.2,.55,-.34,1.1,0,Math.PI/2),del(.2,.9,.9,1.55,0),del(.2,.5,.9,1.4,0,Math.PI/2)]),'#3f9a4a'),K=[];
  for(let s=14;s<led.L-10;s+=7.5){const e=rnd()<.5?-1:1,p=led.at(s+rnd()*4);if(p.g.bro||rnd()<.3)continue;const o=rnd()<.4?.9:3+rnd()*2.4,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),q=led.mark(x,z);if(q.sd<.8||!ledigt(x,z,1)||!plant(x,z,1))continue;K.push({x,y:q.mark-.1,z,s:.8+rnd()*.7})}inst(st,[{geometry:g,material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7})}],K)}
 {const T={},S=[],K=[];for(let i=0;i<520;i++){const s=8+rnd()*(led.L-16),p=led.at(s);if(p.g.bro)continue;const e=rnd()<.5?-1:1,inne=rnd()<.45,o=inne?-rnd()*1.6:3+rnd()*2.6,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),q=led.mark(x,z);if(!ledigt(x,z,.3)||!plant(x,z,.7))continue;const v=rnd();
   if(v<.5){const n=['gclump1','gclump2','gclump4'][rnd()*3|0];(T[n]||(T[n]=[])).push({x,y:q.mark-.05,z,s:.9+rnd()*.8,c:['#e8c36a','#d9a55a','#c9b86a'][rnd()*3|0]})}else if(v<.82)S.push({x,y:q.mark+.02,z,s:.12+rnd()*.22,c:['#c8683e','#b0532e','#e0a070'][rnd()*3|0]});else if(rnd()<.25+s/led.L)K.push({x,y:q.mark-.1,z,s:.5+rnd()*.9*(.5+s/led.L)})}
  for(const n in T)inst(st,M.make(n).children,T[n],{skugga:false,r:60});inst(st,[{geometry:skrovlig(new THREE.IcosahedronGeometry(1,1),9,.18),material:new THREE.MeshStandardMaterial({roughness:.9})}],S,{skugga:false,r:60});
  const kg=mergeGeometries([tint(new THREE.CylinderGeometry(.13,.19,.9,8).translate(0,.45,0),'#fff4dd'),tint(new THREE.SphereGeometry(.62,14,8,0,TAU,0,Math.PI*.56).scale(1,.86,1).translate(0,.80,0),LILA)]);inst(st,[{geometry:kg,material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.15,emissive:LILA,emissiveIntensity:.18})}],K,{r:80})}
 // två palmer där man kommer i land
 {const T={};for(const[x,z,s,n]of[[-9.2,5,.8,'palm1'],[9.6,9,.7,'palm2']])(T[n]||(T[n]=[])).push({x,y:led.mark(x,z).mark-.2,z,s});for(const n in T)inst(st,M.make(n).children,T[n]);for(const[x,z]of[[-9.2,5],[9.6,9]])st.trad.push({x,z,l:1.2})}
 // kungen sitter i sin bil
 {const p=led.at(BILS);st.tron={x:p.x-Math.sin(p.h)*.55,y:led.H(p.x,p.z)+1.22,z:p.z-Math.cos(p.h)*.55};st.hinder.push({x:p.x,z:p.z,y:led.H(p.x,p.z),r:2.6,h:3,bil:1})}
 st.biljakt.bygg(sten);st.rep.bygg();st.vag.befolka();byggDelat(st)}
