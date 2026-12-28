// Vinterön: byn som kungen har släckt, granskogen och den frusna sjön. Data står i RESA.vinter i resa.js.
// Allt som ändras av ljuset läser samma ljuskarta (lyktor.js) i grafikkortet. Därför räknas inget om medan man springer.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {uni} from './world.js';
import {cl,ang,TAU,tint,blob,rgb,R,loper} from './gele.js';
import {sfx,say} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {LITEN} from './kung.js';
import {inst,tex,byggDelat,skylt,hjartan} from './resa.js';
import {Lyktor as Form,SORT} from './vinter.js';import {egnaNivaer} from './lod.js';
import {Lyktor,LYST,isbur,krok} from './lyktor.js';
import {Snogubbe} from './snogubbe.js';
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* Husen: [x, z, sort, lyktan som väcker det]. De tittar mot stigen. Det sista står ensamt: där såg kungen in genom fönstret */
export const HUS=[[-11.5,12.5,1,0],[13.2,17,2,0],[-17.3,27,3,1],[18,33.5,1,2],[-19.5,42,2,3],[20,47,3,4],[-13.5,57,1,3],[14.5,62.5,2,4]];
export const TORG=[1,38.5];
const GUBBE=[-6.4,29.5],GUBBLYKTA=1,PALATS=1.9;
// ---------- hus ----------
// stugorna är Blenderformer i vinter.js, med målade rum bakom rutorna. Den där kungen kikar in är alltid en stuga1
const FONSTER=[.98,1.52,2.62];
function husen(st){const{root,led,lyktor:Y}=st;st.husen=HUS.map(([x,z,k,l],i)=>{const n=led.near(x,z);return{i,x,z,k,l,s:1,h:Math.atan2(n.px-x,n.pz+(i<2?3:0)-z),y:led.mark(x,z).mark-.15}});
 st.stugor=[1,2,3].map(k=>{const L=st.husen.filter(q=>q.k==k),f=new Form(root,L.map(q=>({x:q.x,y:q.y,z:q.z,r:q.h})),'stuga'+k);return{L,f}});
 for(const q of st.husen){st.hinder.push({x:q.x,z:q.z,y:q.y,r:3.4,h:6});const s=Math.sin(q.h),c=Math.cos(q.h),[a,b,d]=SORT['stuga'+q.k].skorsten;q.rok={x:q.x+c*a+s*d,y:q.y+b,z:q.z-s*a+c*d};
  // när ett hus vaknar faller ljuset ut på snön framför dörren
  Y.pol.push(q.pol={x:q.x+s*4.8,z:q.z+c*4.8,r0:5,tand:0,k:0,m:0,fl:0,utan:1})}}
const FK=new THREE.Color();
export function tandHus(st,q,on){q.pol.tand=on?1:0}
/* Snögubben på torget. lag: 0 snö, 1 arg (kungens frost), 2 smält.
   Ljuset väcker honom, men frosten i ögonen gör honom arg: han skuttar efter den som går förbi. Fem träffar så smälter han till en pöl. Pölen med hatten och halsduken ligger kvar, och han kommer inte tillbaka.
   Man behöver inte slåss med honom för att komma vidare. Värden bestämmer var han är, och den andra paddan följer efter */
const GHP=5,GRAD=15;
const smalt=(st,q)=>{if(q.lag!=1)return;q.lag=2;q.arg=false;q.lt=0;q.hp=0;q.f.spela('smalt');q.hin.h=.01;sfx.squash({g:.7});st.bst(q.x,q.y+1.6,q.z,44,8,[[1,1.05,1.2],[.55,.8,1.2]],.36,1,9);for(let i=0;i<6;i++)st.stjarna(q.x,q.y+1.6,q.z,false,6)};
export function gubbSkada(st,n){const q=st.gubbe;if(q.lag!=1)return;q.hp-=n;if(q.hp<=0)smalt(st,q)}
const gubbTraff=(st,q,n)=>{if(q.f.lage!='traff'||q.f.lt>.3)q.f.spela('traff',{om:true});sfx.splat({g:.5});q.syns=3;if(q.lag==1){if(st.vard)gubbSkada(st,n);else if(st.N)st.N.send({t:'g',e:'gu',n})}};
export const gubbSnap=(q,r)=>[q.lag,r(q.x),r(q.z),r(q.h),q.hp,q.slar?1:0,q.f.lage=='ga'?r(q.f.fas%1):-1];
export function gubbTa(st,[lag,x,z,h,hp,slar,fas]){const q=st.gubbe;q.til={x,z,h,fas:fas>=0?fas:-1};if(q.lag==1){q.hp=hp;if(slar&&!q.slar)q.f.spela('attack',{om:true});q.slar=!!slar;if(lag>1)smalt(st,q)}}
export function gubbSteg(st,dt){const q=st.gubbe,f=q.f,l=st.lyktor.l[GUBBLYKTA],[p,d]=st.narmast(q,st.egna),ser=st.film||d<62;f.g.visible=ser;q.lt+=dt;q.syns-=dt;
 if(q.lag==0){if(l.tand==2&&l.k>.6&&!st.film&&!st.oppn){q.lag=1;q.arg=true;q.lt=0;q.cd=1.2;f.spela('vakna');sfx.boing({g:.6,r:.8});st.bst(q.x,q.y+1.6,q.z,26,6,[[1,1.05,1.2],[.85,.95,1.2]],.3,1,8);q.syns=4}}
 else{for(const s of st.skott)if(s.l>0&&q.lag==1&&(s.x-q.x)**2+(s.z-q.z)**2<4.4&&s.y<q.y+3.4&&s.y>q.y-1){s.l=0;st.bst(s.x,s.y,s.z,22,6,[[1,1.05,1.2],[.8,.9,1.1]],.3,0,7);if(s.p.egen)gubbTraff(st,q,s.ty=='pie'?3:s.ty=='snowball'?1:2)}
  if(q.lag==1&&!st.film){
   // ett hopp på hatten studsar och räknas som två träffar
   for(const e of st.egna)if(e.vy<-1&&e.y>q.y+1.7&&e.y<q.y+3.4&&(e.x-q.x)**2+(e.z-q.z)**2<2.4){e.vy=Math.sqrt(2*st.G*2.6);e.luft=true;e.mk=0;e.inv=Math.max(e.inv,.6);sfx.boing();gubbTraff(st,q,2)}
   if(f.lage!='vakna'){if(st.vard)jaga(st,q,dt);else if(q.til){const k=Math.min(1,dt*12);q.x+=(q.til.x-q.x)*k;q.z+=(q.til.z-q.z)*k;q.h+=ang(q.til.h-q.h)*k;if(['vila','ga'].includes(f.lage)){const g=q.til.fas;f.takt=TAKT;f.spela(g>=0?'ga':'vila');/* samma skutt i samma stund på båda skärmarna */if(g>=0){const v=f.fas%1,o=((g-v+1.5)%1)-.5;f.fas+=o*k;if(v<LAND&&f.fas%1>=LAND)q.duns=1}}}
    if(q.duns){q.duns=0;if(ser&&d<24){st.bst(q.x,q.y+.25,q.z,7,3,[[1,1.05,1.2],[.85,.92,1.1]],.26,0,6);sfx.squash({g:.22*(1-d/26),r:.7})}}
    if(f.slag){sfx.pop();for(const e of st.egna)if(Math.hypot(e.x-q.x-Math.sin(q.h)*1.2,e.z-q.z-Math.cos(q.h)*1.2)<2.1&&e.y<q.y+2)st.aj(e,q.x,q.z)}}}
  if(q.lag==2){/* pölen ska ligga på samma ställe på båda skärmarna */if(!st.vard&&q.til){const k=Math.min(1,dt*12);q.x+=(q.til.x-q.x)*k;q.z+=(q.til.z-q.z)*k}if(q.lt<3&&R()<dt*14)st.P.add(st.C.x+q.x+R()*1.6-.8,st.C.y+q.y+.3+R()*1.6*(1-q.lt/3),st.C.z+q.z+R()*1.6-.8,0,-.8,0,.5,.13,.6,.85,1.2,.9,0,6)}
  f.titta(d<16&&f.lage!='ga'?ang(Math.atan2(p.x-q.x,p.z-q.z)-q.h):0)}
 q.y=st.led.mark(q.x,q.z).mark-.05;q.hin.x=q.x;q.hin.z=q.z;q.hin.y=q.y;f.flytta(q.x,q.y,q.z,q.h);
 const hj=q.hj,vis=q.lag==1&&ser&&!st.film&&(q.syns>0||d<11);hj.visible=vis;if(vis){const n=Math.max(0,q.hp);if(q.hp0!==n){q.hp0=n;hj.material.map=hjartan(n,GHP)}hj.scale.set(.6*GHP,.6,1);hj.position.set(q.x,q.y+3.75,q.z)}
 if(ser)f.steg(dt,st.t,st.kam)}
/* Skuttar tungt mot den som är närmast men lämnar inte torget. Står alla långt bort går han hem.
   Varje skutt har en ansats på marken, där han vänder sig dit han ska. I luften går han rakt fram till en plats som är bestämd när han lyfter, så att man hinner se vart han är på väg */
const TAKT=.8,LYFT=.22,LAND=.78,SKUTT=2.7;
const vagen=(st,q,a,l)=>{const s=Math.sin(a),c=Math.cos(a);if(Math.hypot(q.x+s*l-GUBBE[0],q.z+c*l-GUBBE[1])>GRAD)return false;for(const h of st.hinder){if(h===q.hin||q.y>h.y+h.h-.3||q.y<h.y-6)continue;const dx=h.x-q.x,dz=h.z-q.z,t=Math.max(0,Math.min(l,dx*s+dz*c)),m=h.r+1;if(Math.hypot(dx-s*t,dz-c*t)<m&&(dx*s+dz*c>0))return false}return true};
function jaga(st,q,dt){const f=q.f;q.cd-=dt;q.slar=f.lage=='attack';if(q.slar||f.lage=='traff'){q.sk=null;return}
 const[p,d]=st.narmast(q),jakt=p&&d<13&&Math.hypot(p.x-GUBBE[0],p.z-GUBBE[1])<GRAD&&st.lage=='kor',m=jakt?p:{x:GUBBE[0],z:GUBBE[1]},e=Math.hypot(m.x-q.x,m.z-q.z),u=f.fas%1;
 if(q.sk){const s=q.sk,h=Math.floor(f.fas)>s.n?1:Math.min(1,Math.max(0,(u-LYFT)/(LAND-LYFT)));q.x=s.x+s.dx*h;q.z=s.z+s.dz*h;q.h+=ang(s.a-q.h)*Math.min(1,dt*10);if(h<1)return;q.sk=null;q.duns=1}
 if(jakt||e>.9)q.h+=ang(Math.atan2(m.x-q.x,m.z-q.z)-q.h)*Math.min(1,dt*6);
 if(jakt&&e<2.6){if(q.cd<=0&&!(p.inv>0)){q.cd=2.6;f.spela('attack',{om:true});q.slar=true}else f.spela('vila');return}
 if(e<(f.lage=='ga'?.9:jakt?3:1.4)){f.spela('vila');return}
 f.takt=TAKT;f.spela('ga');const v=f.fas%1;if(v<LYFT||v>=LAND)return;
 // lyfter: rakt fram om det är fritt, annars så lite åt sidan som det går
 const l=Math.min(SKUTT,Math.max(.6,e-(jakt?2:0))),a0=Math.atan2(m.x-q.x,m.z-q.z);for(const o of[0,.5,-.5,1,-1,1.5,-1.5,2.2,-2.2])if(vagen(st,q,a0+o,l)){const a=a0+o;q.sk={x:q.x,z:q.z,dx:Math.sin(a)*l,dz:Math.cos(a)*l,a,n:Math.floor(f.fas)};return}
 q.sk={x:q.x,z:q.z,dx:0,dz:0,a:a0,n:Math.floor(f.fas)}}
export function husSteg(st,dt,direkt){for(const{L,f}of st.stugor){L.forEach((q,i)=>f.satt(i,q.pol.tand,direkt));f.steg(dt,st.t,st.kam)}for(const q of st.husen)if(q.pol.k>.6&&R()<dt*3&&st.narmast(q,st.egna)[1]<45)st.P.add(st.C.x+q.rok.x,st.C.y+q.rok.y,st.C.z+q.rok.z,.3,1.1,.2,2.6,.45,.55,.60,.72,.35,1,-.3)}
// ---------- marken ----------
function marken(st){const{tx,root,led}=st,D=led.d,P=D.led,xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs)-44,x1=Math.max(...xs)+44,z0=Math.min(...zs)-24,z1=Math.max(...zs)+34,q=1.35,nx=Math.ceil((x1-x0)/q),nz=Math.ceil((z1-z0)/q),id=new Int32Array((nx+1)*(nz+1)).fill(-1),V=[],U=[],A=[],I=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*q,z=z0+j*q,n=led.mark(x,z);if(n.sd>n.kant+8.5)continue;id[j*(nx+1)+i]=V.length/3;const u=sm(.2,1.6,n.sd);V.push(x,n.mark+u*(.22+.20*Math.sin(x*.7+z*.3)*Math.sin(z*.6)),z);U.push(x/3.2,z/3.2);A.push(sm(2.4,1.0,n.d+.5*Math.sin(x*1.7)+.4*Math.sin(z*1.3))*(n.w>9.9&&n.d>4?.35:1))}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*(nx+1)+i],b=id[j*(nx+1)+i+1],c=id[(j+1)*(nx+1)+i],d=id[(j+1)*(nx+1)+i+1];if(a<0||b<0||c<0||d<0)continue;I.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('zon',new THREE.Float32BufferAttribute(A,1));g.setIndex(I);g.computeVertexNormals();
 const m=new THREE.MeshStandardMaterial({map:tx.snow,normalMap:tx.snowN,roughness:.85,side:THREE.DoubleSide,normalScale:new THREE.Vector2(.55,.55)});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uni.time,nz:{value:tx.forest},gs:{value:tx.grass},cf:{value:tx.cliff},ma:st.ma},st.lyktor.u);s.vertexShader='attribute float zon;varying float vZ;varying vec3 vP,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=zon;vP=position;vNo=normal;');
  s.fragmentShader='uniform float time;uniform vec4 ma;uniform sampler2D nz,gs,cf;varying float vZ;varying vec3 vP,vNo;vec2 lj;\n'+LYST+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 q=vP.xz;float n1=texture2D(nz,q/61.).g,n2=texture2D(nz,q.yx/19.+.4).g;lj=lyst(q);
   vec3 sn=mix(vec3(.80,.86,.98),vec3(.93,.95,1.),smoothstep(.2,.5,n1))*(.80+.35*diffuseColor.g),tr=mix(vec3(.60,.70,.90),vec3(.74,.81,.95),n2*1.6);sn=mix(sn,tr,smoothstep(.35,.65,vZ+(n2-.3)*.6)*.75);
   vec3 gr=texture2D(gs,q/3.2).rgb*vec3(2.3,2.9,1.2)*(.75+.8*n1),jo=texture2D(nz,q/2.6).rgb*vec3(2.5,1.8,1.2);gr=mix(gr,jo,smoothstep(.35,.65,vZ+(n2-.3)*.7)*.85);
   float sm=smoothstep(.42,.56,lj.g+(n2-.3)*.55+(n1-.3)*.2);float up=smoothstep(.45,.68,normalize(vNo).y);
   vec3 c=mix(sn,gr,sm);c=mix(texture2D(cf,vec2(q.x+q.y,vP.y)/6.).rgb*vec3(1.0,1.1,1.45),c,up);diffuseColor.rgb=c;`)
  .replace('#include <emissivemap_fragment>',`vec3 v=diffuseColor.rgb;totalEmissiveRadiance+=v*vec3(1.55,.80,.26)*lj.r*(.55+.65*lj.r);
   {vec2 c=floor(q*7.);float h=fract(sin(dot(c,vec2(12.9898,78.233)))*43758.5453);vec2 f=fract(q*7.)-.5;totalEmissiveRadiance+=vec3(.75,.85,1.1)*step(.972,h)*smoothstep(.30,.0,length(f))*(.5+.5*sin(time*2.3+h*900.))*smoothstep(38.,12.,length(vViewPosition))*(1.-smoothstep(.42,.5,lj.g))*up;}
   if(ma.w>0.){float r=length(vP.xz-ma.xy)/ma.z;totalEmissiveRadiance+=vec3(1.7,.25,.12)*ma.w*(smoothstep(1.,.96,r)*smoothstep(.80,.90,r)+step(r,.86)*.16);}`)};m.customProgramCacheKey=()=>'vinterby';
 const me=new THREE.Mesh(g,m);me.receiveShadow=true;root.add(me)}
// ett material som visar olika mycket beroende på hur ljust det är där saken står
const vidLjus=(m,st,kod,namn)=>{m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uni.time},st.lyktor.u);s.vertexShader='uniform float time;varying float vL;\n'+LYST+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 rot=instanceMatrix[3].xyz;vec2 lj=lyst(rot.xz);\n#else\nvec3 rot=vec3(0.);vec2 lj=vec2(0.);\n#endif\n'+kod);if(namn=='slinga')s.fragmentShader='varying float vL;\n'+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight*=.10+vL*2.2;\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'ljus'+namn;return m};
export function byggVinter(st){const{M,tx,root,led,jm,O}=st,D=led.d,P=D.led,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(53),Y=st.lyktor=new Lyktor(st),L=Y.l;st.bollar=[];
 marken(st);husen(st);Y.bygg();for(const l of L)st.hinder.push({x:l.x,z:l.z,y:l.y0,r:.45,h:4});
 const upptaget=[...D.bur.map(p=>[p[0],p[1],5]),...D.gummi.map(p=>[p[0],p[1],3]),...D.mon.map(m=>[m[1],m[2],1.6]),...D.paket.map(p=>[p[0],p[1],2]),...L.map(l=>[l.x,l.z,1.6]),...HUS.map(h=>[h[0],h[1],4.6]),[...TORG,4]],ledigt=(x,z,r=0)=>upptaget.every(q=>Math.hypot(q[0]-x,q[1]-z)>q[2]+r);
 // sjön som har frusit, och kungens ispalats långt borta på andra sidan
 {const ya=P[P.length-1][3]-.55,g=new THREE.CircleGeometry(74,60).rotateX(-Math.PI/2),m=new THREE.MeshPhysicalMaterial({color:0x5d8fc4,roughness:.16,metalness:.1,clearcoat:1,envMapIntensity:1.5});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{nz:{value:tx.forest}},Y.u);s.vertexShader='varying vec3 vP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=(modelMatrix*vec4(position,1.)).xyz-vec3('+[st.C.x,st.C.y,st.C.z].map(v=>v.toFixed(1)).join()+');');s.fragmentShader='uniform sampler2D nz;varying vec3 vP;\n'+LYST+s.fragmentShader.replace('#include <map_fragment>','float a=texture2D(nz,vP.xz/23.).g,b=texture2D(nz,vP.zx/7.).g,k=smoothstep(.03,.0,abs(a-.30))*.8+smoothstep(.02,.0,abs(b-.26))*.35;diffuseColor.rgb=mix(diffuseColor.rgb*(.6+a),vec3(.85,.93,1.),clamp(k*.5+smoothstep(.36,.6,a)*.8,0.,1.));').replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(1.2,.62,.2)*lyst(vP.xz).r*.45;')};m.customProgramCacheKey=()=>'sjois';const o=new THREE.Mesh(g,m);o.position.set(D.slott[0],ya,D.slott[1]-12);o.receiveShadow=true;root.add(o);
  // palatset är samma form som man kommer fram till senare. Porten är vänd mot byn, och det är mörkt i alla fönster
  const y0=ya-.4,x0=D.slott[0],z0=D.slott[1]+22,k=PALATS,t=SORT.ispalats.tron;st.palats=new Form(root,[{x:x0,y:y0,z:z0,r:Math.PI,s:k}],'ispalats');st.tron={x:x0-t[0]*k,y:y0+t[1]*k,z:z0-t[2]*k-1}}
 // snögubben på torget. Han är bara snö tills lyktan bredvid lyser
 {const[x,z]=GUBBE,n=led.near(x,z),y=led.mark(x,z).mark-.05;const h=Math.atan2(n.px-x,n.pz-6-z),hin={x,z,y,r:1.15,h:2.6},hj=skylt(hjartan(GHP,GHP),.6);hj.visible=false;root.add(hj);/* s, r och lage läser siktet */st.gubbe={x,y,z,h,big:1.15,s:1.3,r:1.2,lage:'ga',lag:0,arg:false,hp:GHP,lt:0,cd:0,syns:0,hin,hj,f:new Snogubbe(root,{x,y,z,r:h,s:1.15,lage:'stilla'})};st.hinder.push(hin)}
 // granarna, tätare ju längre in i skogen man kommer
 {const T={},B=[],sort=['spruce1','spruce2','spruce3','spruce1','pine1'];for(let i=0;i<2800;i++){const s=rnd()*(led.L-16),p=led.at(s),o=1.2+rnd()*13,e=rnd()<.5?-1:1,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),n=led.mark(x,z);if(n.r<.8||n.sd<1.1||n.sd>n.kant-.5||p.g.bro||!ledigt(x,z))continue;const g=s<62?5.6:n.r<3.5?4.4:3.5;if(st.trad.some(q=>(q.x-x)**2+(q.z-z)**2<g*g))continue;const sp=sort[rnd()*sort.length|0],S=.44+rnd()*.24;(T[sp]||(T[sp]=[])).push({x,y:n.mark-.25,z,s:S});st.trad.push({x,z,l:1.5})}for(const n in T)M.make(n)&&inst(st,M.make(n).children,T[n])}
 // den stora granen på torget. Slingorna tänds när hela byn lyser
 {const[x,z]=TORG,y=led.H(x,z),g=M.make('spruce3');g.scale.setScalar(.95);g.position.set(x,y-.2,z);root.add(g);const bb=new THREE.Box3().setFromObject(g),H=bb.max.y-y;st.gran={x,z,y,H,k:0,on:0};st.hinder.push({x,z,y,r:1.5,h:8});const n=150,kl=st.kulor=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,12,8),new THREE.MeshBasicMaterial(),n+1),O_=new THREE.Object3D();const rad=Math.min(bb.max.x-bb.min.x,bb.max.z-bb.min.z)*.5;for(let i=0;i<=n;i++){const u=i/n,a=u*TAU*7.5,r=rad*.80*Math.pow(1-u,.9)+.10;O_.position.set(x+Math.sin(a)*r,y+H*(.16+.82*u),z+Math.cos(a)*r);O_.scale.setScalar(i==n?4.2:1.0+.4*(1-u));O_.updateMatrix();kl.setMatrixAt(i,O_.matrix);kl.setColorAt(i,FK.setRGB(.05,.07,.13))}kl.frustumCulled=false;kl.renderOrder=1;root.add(kl);Y.pol.push(st.gran.pol={x,z,r0:13,tand:0,k:0,m:0,fl:0})}
 // blommor som sover under snön och slår ut där det tinar
 {const B=[],blom=(a,b,c)=>{const l=[tint(new THREE.CylinderGeometry(.018,.022,.42,a).translate(0,.21,0),'#3f9a34'),tint(new THREE.SphereGeometry(.075,b,b-2).translate(0,.44,0),'#ffc21a')];for(let i=0;i<5;i++){const a=i/5*TAU;l.push(tint(new THREE.SphereGeometry(.10,c,c-2).scale(1,.4,1).translate(Math.cos(a)*.13,.43,Math.sin(a)*.13),'#ffffff'))}return mergeGeometries(l)},bg=blom(5,8,7),C=['#ff5fae','#ffc21a','#4fc3ff','#ffffff','#b57bff'];
  for(const l of L)for(let i=0;i<(l.kung?0:34);i++){const a=rnd()*TAU,d=1.1+Math.sqrt(rnd())*l.r0*.62,x=l.x+Math.sin(a)*d,z=l.z+Math.cos(a)*d,n=led.mark(x,z);if(n.sd>n.kant-.8||n.d<1.5||HUS.some(h=>Math.hypot(h[0]-x,h[1]-z)<3.6))continue;B.push({x,y:n.mark-.02+(n.sd>.2?.2:0),z,s:1+rnd()*.8,c:C[rnd()*5|0]})}
  /* var blomma väljs för sig, med färre kanter på håll. Under snön ritas de inte alls */bg.userData.en=1;egnaNivaer(bg,[[.02,blom(3,5,5)]]);const n0=st.delar.length;
  inst(st,[{geometry:bg,material:vidLjus(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,emissive:0xffffff,emissiveIntensity:.05}),st,'float up=smoothstep(.42,.70,lj.g+.12*sin(rot.x*9.+rot.z*7.));transformed*=up*(1.+.22*sin(up*3.14));transformed.x+=.05*sin(time*1.6+rot.x)*position.y;transformed.y-=(1.-up)*.3;vL=lj.r;','blom')}],B,{skugga:false,r:60});for(const d of st.delar.slice(n0)){d.m.computeBoundingSphere();const k=d.m.boundingSphere,N=[...Y.l,st.gran.pol].filter(l=>Math.hypot(l.x-k.center.x,l.z-k.center.z)<k.radius+l.r0);d.vid=()=>N.some(l=>l.m>.02)}}
 // snöhögar och stenar längs kanterna
 {const T={},S=[];for(let s=4;s<led.L-10;s+=4.4)for(const e of[-1,1]){if(rnd()<.3)continue;const p=led.at(s);if(p.g.bro)continue;const o=.3+rnd()*1.0,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),q=led.mark(x,z);if(q.sd<0||!ledigt(x,z))continue;if(rnd()<.35){const n=['rock1','rock3','rock4','rock5'][rnd()*4|0];(T[n]||(T[n]=[])).push({x,y:q.mark-.3,z,s:.8+rnd()*.7})}else S.push({x,y:q.mark-.15,z,s:.7+rnd()*.9})}for(const n in T)inst(st,M.make(n).children,T[n]);inst(st,[{geometry:tint(new THREE.SphereGeometry(1,14,8,0,TAU,0,Math.PI/2).scale(1.25,.62,1),'#dfe9fb'),material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9})}],S,{r:90})}
 // tre stora snöbollar att sparka på
 {const bm=new THREE.MeshStandardMaterial({map:tx.snow,color:0xe6eefc,roughness:.9}),bg=new THREE.IcosahedronGeometry(1,3);st.bollar=[[-5.5,33],[7.5,41],[-3,50]].map(([x,z],i)=>{const r=[.8,.62,.7][i],o=new THREE.Mesh(bg,bm);o.scale.setScalar(r);o.castShadow=true;root.add(o);return{o,x,z,y:led.H(x,z)+r,r,vx:0,vy:0,vz:0}})}
 // teckningen med fönstret står bredvid ett riktigt fönster
 byggDelat(st);{const[x,z]=D.bur[0];st.krok=krok(st,x,led.H(x,z),z,1)}}
// granen lyser när den är tänd. Kulorna får varsin färg och blinkar till en i taget nedifrån och upp
const KULA=['#ff4f8f','#ffc83a','#3fc8ff','#7dff5a','#b57bff'];
export function granSteg(st,dt){const g=st.gran;if(g.on&&g.k<1.35||!g.on&&g.k>0){g.k=cl(g.k+(g.on?dt*.75:-dt*3),0,1.35);const n=st.kulor.count-1;for(let i=0;i<=n;i++){const k=cl((g.k-i/n)*6,0,1);FK.set(i==n?'#ffc83a':KULA[i%5]).multiplyScalar(.06+k*(i==n?3.2:2.2));st.kulor.setColorAt(i,FK)}st.kulor.instanceColor.needsUpdate=true}}
// ---------- öppningen: byn lyser, och så blåser kungen ut allt ----------
const GRON=new THREE.Color('#35e020');
/* Det som bara finns medan filmen går: katterna på torget, deras islyktor och den ensamma gnistan. Kungen är liten och grön, som när han lämnade Skogssjön, och blir blå av kylan */
export class Oppning{
 constructor(w){this.w=w;const c=w.bur[0].char,d=w.annan,f=w.husen[6],s=Math.sin(f.h),k=Math.cos(f.h),fx=f.x+k*FONSTER[0],fz=f.z-s*FONSTER[0]/* fönstret vid sidan av dörren */,K=this.K={x:fx+s*4.15,z:fz+k*4.15};/* han är för liten för att nå upp, så han har rullat ihop en snöboll att stå på */K.y=f.y+.62;{const b=w.bollar[0],g=this.pall=new THREE.Mesh(b.o.geometry,b.o.material),y=w.led.mark(K.x,K.z).mark-.2,h=(K.y-y)/2+.06;g.scale.set(h*1.0+.35,h,h*1.0+.35);g.position.set(K.x,y+h,K.z);g.castShadow=g.receiveShadow=true;w.root.add(g)}/* byn som den var innan kungen kom: inga murar, stjärnor, paket eller teckningar */this.gomt=[w.sM,...w.murar.map(q=>q.o),...w.paket.map(q=>q.o),...w.teck.map(q=>q.o||q.g),...w.guldet.map(q=>q.o),...w.gummi.flatMap(q=>[q.o,q.p]),...w.plat.map(q=>q.o),...w.mon.map(m=>m.o)].filter(o=>o&&o.visible);for(const o of this.gomt)o.visible=false;const[tx,tz]=TORG;
  this.k=[c,d].filter(v=>v!=null).map((c,i)=>{const x=tx+(i?1.9:-1.7),z=tz-3.6+i*.3,g={char:c,x,z,y:w.led.H(x,z),h:Math.PI+(i?-.35:.35),van:1,f:i?loper(w.M,c):w.bur[0].f,dans:1};if(i)w.root.add(g.f.g);g.f.gun.visible=false;return g});this.f0=w.bur[0].f.g.scale.x;w.bur[0].o.g.visible=false;
  const a=this.k[0],b=this.k[1]||a;this.roller={opsis:a,missan:b,par:{get x(){return(a.x+b.x)/2},get y(){return a.y},get z(){return(a.z+b.z)/2},h:Math.PI},torg:{x:tx,y:w.led.H(tx,tz),z:tz,h:Math.PI},fonster:{x:fx+s*2.7,y:f.y+1.52,z:fz+k*2.7,h:f.h},start:{x:0,y:w.led.H(0,6),z:6,h:Math.PI}};
  for(const l of w.lyktor.l){l.tand0=l.tand;l.tand=1;l.k=l.m=1}for(const q of w.husen){q.pol.tand=1;q.pol.k=1}husSteg(w,0,true);Object.assign(w.gran,{on:1,k:1.3});Object.assign(w.gran.pol,{tand:1,k:1,m:1});w.lyktor.mala();
  const u=w.kung;Object.assign(u,{x:K.x,y:K.y,z:K.z,h:f.h+Math.PI,s:LITEN,liten:1,vx:null,pts:[]});u.byt('vila');u.vila=99;u.u.fig.spela('langta');u.u.m.userData.elak.value=0;this.farg=1}
 steg(dt){const w=this.w,t=w.t,k=w.kung;if(this.vrid!=null)k.h+=(this.vrid-k.h)*Math.min(1,dt*2.6);for(const o of this.gomt)o.visible=false;if(this.farg>0||k.vx){this.farg=k.vx||k.liten>0?k.liten:0;const c=FK.set(w.kf).lerp(GRON,this.farg);k.u.m.color.copy(c);k.u.m.emissive.copy(c)}
  for(const g of this.k){const f=g.f;f.akt=g.is?'radd':g.dans?(g===this.k[0]?'dansa':'dansa2'):'rygga';if(g.tar){/* kungen bär dem under armarna när han flyger */g.x+=(k.x+(g===this.k[0]?-2.4:2.4)-g.x)*Math.min(1,dt*7);g.z+=(k.z-g.z)*Math.min(1,dt*7);g.y+=(k.y+1.6-g.y)*Math.min(1,dt*9)}f.g.visible=true;f.g.position.set(g.x,g.y+(g.is?.32:0),g.z);if(!g.is){const m=g.dans?g.h:Math.atan2(k.x-g.x,k.z-g.z);g.h+=ang(m-g.h)*Math.min(1,dt*7)}f.g.rotation.y=g.h;if(!g.is||g.iT<.5)f.update(dt,0,false,false,0);f.gun.visible=false;
   if(g.is){g.iT+=dt;const q=Math.min(1,g.iT/.55),s=q<1?1-Math.pow(1-q,3)*1.0:1+.05*Math.sin((g.iT-.55)*22)*Math.exp(-(g.iT-.55)*6);g.is.position.set(g.x,g.y,g.z);g.is.scale.setScalar(Math.max(.01,s));g.o.is.steg(dt,t)}}
  const L=this.los;if(L){L.t+=dt;const p=w.egna[0],u=sm(1.4,3.0,L.t);L.x=L.x0+(p.x-L.x0)*u*.6+Math.sin(L.t*2.1)*.35;L.z=L.z0+(4.5-L.z0)*u+Math.cos(L.t*1.7)*.35;L.y=w.led.H(L.x,L.z)+.25+1.7*sm(.6,1.8,L.t)+.15*Math.sin(L.t*5);L.s=Math.min(1,L.t*2.5);w.lyktor.los=L;if(R()<.6)w.P.add(w.C.x+L.x,w.C.y+L.y,w.C.z+L.z,(R()-.5)*.8,.2,(R()-.5)*.8,.8,.14,2.4,1.5,.5,1,2,1)}}
 blas(l,d){const w=this.w;w.senare(d,()=>w.lyktor.slack(l))}
 visaAllt(){for(const o of this.gomt)o.visible=true;this.gomt=[]}
 slut(){const w=this.w,b=w.bur[0];this.visaAllt();w.root.remove(this.pall);for(const l of w.lyktor.l){l.tand=l.tand0;l.k=l.m=l.tand}for(const q of w.husen){q.pol.tand=0;q.pol.k=0}husSteg(w,0,true);Object.assign(w.gran,{on:0,k:.01});Object.assign(w.gran.pol,{tand:0,k:0,m:0});w.lyktor.mala();w.lyktor.los=null;for(const g of this.k){if(g.is){g.o.is.slapp();w.root.remove(g.is)}g.f.akt=null;if(g.f!==b.f)w.root.remove(g.f.g)}b.f.g.position.set(b.x,b.y+.32,b.z);b.f.g.scale.setScalar(this.f0);b.o.g.visible=true;w.vantar=[];w.ljus=w.ljusM=1;
  const k=w.kung;k.s=2.2;k.liten=0;k.vx=null;k.o.visible=true;k.u.m.color.set(w.kf);k.u.m.emissive.set(w.kf);k.tillTronen()}}
export const VINTERVERB={
 // han vänder sig om mot torget, suger i sig snö och blir stor
 bort(f){f.w.oppn.vrid=f.w.kung.h+1.05;f.w.kung.u.fig.spela('ledsen',{om:1})},
 vand(f){const w=f.w,k=w.kung,g=w.gran;w.oppn.vrid=null;k.h=Math.atan2(g.x-k.x,g.z-k.z)},
 svall(f){f.w.kung.sval(2.2,2.2)},
 fram(f){const w=f.w,k=w.kung,g=w.oppn.k[0],x=g.x-1,z=g.z-9;k.vq=6;Object.assign(k,{fx:k.x,fy:k.y,fz:k.z,tx:x,tz:z,ty:w.led.H(x,z),tt:.9,hh:7,pts:[]});k.stanna=true;k.byt('fly');sfx.boing({g:.6,r:.7})},
 // han drar in luft och blåser: vinden går genom byn och tar lyktorna i tur och ordning
 blas(f){const w=f.w,k=w.kung,o=w.oppn,g=w.gran;k.byt('arg');k.vq=7;LJUD.ljud('pust');const D=q=>Math.hypot(q.x-k.x,q.z-k.z),D0=w.lyktor.l.map(D);for(const l of w.lyktor.l)if(!l.start&&!l.kung)w.senare(f.hoppad?0:D(l)*.055,()=>w.lyktor.slack(l,/* de som är långt borta hörs inte */Math.max(0,1-D0[l.i]/75)));for(const q of w.husen)w.senare(D(q)*.06,()=>{tandHus(w,q,false);sfx.thud(.12)});w.senare(D(g)*.055,()=>{g.on=0;g.pol.tand=0});
  for(let i=0;i<90;i++)w.senare(R()*1.3,()=>{const a=Math.atan2(g.x-k.x,g.z-k.z)+(R()-.5)*1.5,v=16+R()*14;w.P.add(w.C.x+k.x,w.C.y+k.y+2.6+R(),w.C.z+k.z,Math.sin(a)*v,1+R()*3,Math.cos(a)*v,1.2+R()*.8,.35+R()*.4,.85,.93,1.15,.7,1,1)})},
 radda(f){for(const g of f.w.oppn.k)g.dans=0},
 // isen växer upp runt dem
 frys(f,i){const w=f.w,g=w.oppn.k[i];if(!g)return;g.dans=0;g.is=(o=>{o.p.visible=false;w.root.add(o.g);g.o=o;return o.g})(isbur(w,g.x,g.y,g.z));g.iT=0;w.bst(g.x,g.y+1.4,g.z,50,9,[[.7,.95,1.4],[1,1.05,1.3]],.4,1,6);LJUD.ljud('fryser');say(g.char,'aj',{g:.7})},
 dagen(f){f.w.oppn.visaAllt()},
 ta(f){for(const g of f.w.oppn.k)g.tar=1},
 ivag(f){const w=f.w,k=w.kung;k.pts=[];k.stanna=false;const t=w.tron;k.ivag([])},
 gnista(f){const w=f.w;w.oppn.los={t:0,x0:.8,z0:9,x:.8,y:0,z:9,s:0}},
 // slutet: han kikar fram bakom sin lykta, blåser ut den och flyr över isen
 kika(f){const w=f.w,l=f.roller.l,k=w.kung,p=w.egna[0];k.pts=[];k.stanna=false;const x=l.x+2.6,z=l.z+3.4;k.stall(x,z);k.h=Math.atan2(l.x-x,l.z-z);k.byt('vila');k.vila=99;k.u.fig.spela('langta');k.u.m.userData.elak.value=0},
 slack(f){const w=f.w,k=w.kung;k.byt('arg');k.vq=7;LJUD.ljud('pust',{g:.7,r:1.15});w.lyktor.slack(f.roller.l)},
 tand(f){const l=f.roller.l;if(!l.tand)f.w.lyktor.tand(l,null,false)},
 stallJag(f){const w=f.w,l=f.roller.l;w.sp.forEach((p,i)=>{p.x=l.x-1.7-(i?1.6:0);p.z=l.z-1.9-i*.6;p.y=w.led.H(p.x,p.z);p.vx=p.vz=p.vy=0;p.h=Math.atan2(l.x-p.x,l.z-p.z);p.luft=false});w.van.forEach((v,i)=>{v.x=l.x+1.9;v.z=l.z-2.4;v.y=w.led.H(v.x,v.z);v.h=Math.atan2(l.x-v.x,l.z-v.z)})},
 mjau(f){const w=f.w;if(w.annan!=null&&!f.hoppad){say(w.annan,'aj',{g:.3});w.senare(.8,()=>say(w.annan,'hej',{g:.22}))}}};
