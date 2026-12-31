// Figurerna från Blender: ett skinn, ett skelett och ett ansikte som kan känna saker.
// Formerna (ögonlock, mun, bryn, tårar) och benen kommer från glb-filerna, minerna och rörelserna finns i rorelser.js.
// Allt ritas i ett enda svep per figur. Hörnens _yta säger hur mycket som tar kroppens färg, hur blank ytan är och hur mycket den lyser.
import * as THREE from 'three';
import {MINER,KLIPP,ORON} from './rorelser.js';
import {uni} from './world.js';
const cl=(v,a,b)=>v<a?a:v>b?b:v,mj=x=>{x=cl(x,0,1);return x*x*(3-2*x)},R=Math.random;
// ---------- materialet ----------
const matC={};
/* Minerna rör bara ansiktet. _min är 1 i de hörn som någon min flyttar, så att grafikkortet slipper räkna miner för armar, ben och kläder.
   Bilden blir exakt densamma. Skuggan ritas på samma sätt */
const baraAnsiktet=s=>'attribute float _min;\n'+s.replace('#include <morphtarget_vertex>','if(_min>.5){\n#include <morphtarget_vertex>\n}').replace('#include <morphnormal_vertex>','if(_min>.5){\n#include <morphnormal_vertex>\n}');
let skuggM=null;export const skuggMat=()=>{if(skuggM)return skuggM;skuggM=new THREE.MeshDepthMaterial();skuggM.onBeforeCompile=s=>{s.vertexShader=baraAnsiktet(s.vertexShader)};skuggM.customProgramCacheKey=()=>'figurskugga';return skuggM};
const markera=g=>{const n=g.attributes.position.count,a=new Float32Array(n),P=g.morphAttributes.position||[],N=g.morphAttributes.normal||[];for(const[L,e]of[[P,1e-6],[N,1e-3]])for(const q of L)for(let i=0;i<n;i++)if(!a[i]&&Math.abs(q.getX(i))+Math.abs(q.getY(i))+Math.abs(q.getZ(i))>e)a[i]=1;g.setAttribute('_min',new THREE.BufferAttribute(a,1))};
export function figurMat(o={}){const{gel,elak,...q}=o,elk={value:elak||0};const m=new(gel?THREE.MeshPhysicalMaterial:THREE.MeshStandardMaterial)({vertexColors:true,roughness:.6,...q});m.name='figur';/* elak 0-1: mörk upptill och upplyst underifrån, som den som berättar en spökhistoria med ficklampa */m.userData.elak=elk;
 m.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.uniforms.elak=elk;s.vertexShader='attribute vec3 _yta;varying vec3 vY;varying vec3 vPo;uniform float time;\n'+baraAnsiktet(s.vertexShader).replace('#include <begin_vertex>','#include <begin_vertex>\nvY=_yta;vPo=position;'+(gel?'transformed+=normal*(.032*sin(position.y*5.+time*7.+position.x*3.)+.02*sin(position.z*7.-time*9.))*_yta.x*smoothstep(.75,.2,position.z);':''));
  // kroppsfärgen (color) gäller bara där ytan ber om den. Ögon, tänder och mun har sin egen färg
  s.fragmentShader='varying vec3 vY;varying vec3 vPo;uniform float elak;\n'+s.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor=vec4(mix(vec3(1.),diffuse,vY.x),opacity);').replace('#include <roughnessmap_fragment>','float roughnessFactor=mix('+(gel?'.42':'.74')+',.05,vY.y);')
   .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nfloat inne=clamp(-vY.z,0.,1.);'+(gel?'/* i vecken vid armarna är ytan vänd bort från en, och där ska den inte spegla himlen och träden */inne=max(inne,1.-smoothstep(-.06,.04,dot(normalize(normal),normalize(vViewPosition))));':'')+'material.specularColor*=1.-inne;material.specularF90*=1.-inne;\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=(1.-inne)*max(vY.x,step(.9,vY.y));\n#endif')
   .replace('#include <emissivemap_fragment>',(gel?`vec3 vd=normalize(vViewPosition),nn=normalize(normal);float fr=1.-abs(dot(nn,vd)),gm=vY.x;diffuseColor.rgb*=mix(1.,mix(1.05,.40,smoothstep(.15,1.75,vPo.y)),elak*gm);vec3 gc=diffuseColor.rgb;
    // gelé: himlen och marken lyser igenom kroppen, brutna som i ett glas saft, och kanterna glöder
    vec3 ig=vec3(.6);
    #ifdef ENVMAP_TYPE_CUBE_UV
    ig=textureCubeUV(envMap,envMapRotation*inverseTransformDirection(refract(-vd,nn,.74),viewMatrix),.62).rgb;ig=ig/(1.+ig*.55);
    #endif
    totalEmissiveRadiance=totalEmissiveRadiance*gm+gc*(gm*(ig*ig*.42+.85*pow(fr,2.4)+(.26+.40*elak)*smoothstep(1.,.0,vPo.y))+max(vY.z,0.))+.10*gm*(1.-.7*elak)*pow(fr,2.2);diffuseColor.rgb*=mix(1.,.62,gm);`
    :'float fr=1.-abs(dot(normalize(normal),normalize(vViewPosition)));totalEmissiveRadiance+=diffuseColor.rgb*(max(vY.z,0.)+(1.-clamp(-vY.z,0.,1.))*(vec3(.24,.175,.125)+vec3(.42,.30,.22)*pow(fr,3.)*(1.-vY.y)));'))};
 m.customProgramCacheKey=()=>'figur'+(gel?1:0);return m}
// ---------- pälsen: tunna skal med strån ovanpå skinnet, ritade i ett svep och böjda av samma skelett ----------
const furM={};const furMat=SH=>{if(furM[SH])return furM[SH];const f=new THREE.MeshStandardMaterial({name:'FURdjur',roughness:.92,vertexColors:true});f.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.uniforms.skal={value:SH};/* antalet skal är ett värde, så att nära och långt håll delar program */s.vertexShader='attribute vec3 _yta;uniform float time,skal;varying vec3 vFp;varying float vFh,vFl;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  vFh=(float(gl_InstanceID)+1.)/skal;vFl=_yta.x*.046;vFp=position;transformed+=normal*vFl*vFh+vec3(sin(time*2.3+position.y*9.)*.05,-.30,-.12)*vFl*vFh*vFh;`);
 s.fragmentShader=`varying vec3 vFp;varying float vFh,vFl;float hf(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n`+s.fragmentShader.replace('#include <map_fragment>',`if(vFl<.003)discard;vec3 cc=floor(vFp*21.);vec3 ce=(cc+.5+(vec3(hf(cc),hf(cc+7.1),hf(cc+3.3))-.5)*.7)/21.;vec3 fq=(vFp+(ce-vFp)*vFh*.30)*165.;vec3 fi=floor(fq);float fr=hf(fi);vec3 fl2=vec3(hf(fi+1.3),hf(fi+5.7),hf(fi+9.1))-.5;vec3 ff=fract(fq)-.5-fl2*vFh*.5;float ft=vFh/mix(.45,1.,fr);if(ft>1.||length(ff)>.66*pow(max(0.,1.-ft),.6)+.05)discard;diffuseColor.rgb*=mix(.66,1.14,vFh)*(.86+fr*.28);`).replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=diffuseColor.rgb*(vec3(.24,.175,.125)+vec3(.30,.22,.16)*vFh*pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.));')};f.customProgramCacheKey=()=>'furdjur';return furM[SH]=f};
const skal=(g,n)=>{const q=new THREE.InstancedBufferGeometry();q.index=g.index;q.attributes=g.attributes;q.boundingSphere=g.boundingSphere;q.boundingBox=g.boundingBox;q.instanceCount=n;return q};const NARA=12,LANGT=4;
// pälsen på nära och på långt håll. Båda ska ha samma inställningar, annars måste färgprogrammet göras om mitt i spelet när en figur kommer nära
export const palsar=()=>[furMat(NARA),furMat(LANGT)];
// ---------- mallen: det som alla figurer av samma sort delar ----------
export function mall(gltf){const sk=[];gltf.scene.updateMatrixWorld(true);gltf.scene.traverse(o=>{if(o.isSkinnedMesh)sk.push(o)});const s=sk[0].skeleton,ix=new Map(s.bones.map((b,i)=>[b,i])),q=new THREE.Quaternion();
 const ben=s.bones.map((b,i)=>({n:b.name,p:ix.has(b.parent)?ix.get(b.parent):-1,pos:b.position.clone(),q:b.quaternion.clone(),W:b.getWorldQuaternion(new THREE.Quaternion()),h:b.getWorldPosition(new THREE.Vector3())}));ben.forEach(b=>b.Wi=b.W.clone().invert());
 return{ben,inv:s.boneInverses,delar:sk.sort((a,b)=>a.name.endsWith('_pals')-b.name.endsWith('_pals')).map(m=>{const g=m.geometry;if(g.morphAttributes.position)markera(g);g.computeBoundingBox();g.computeBoundingSphere();return{pals:m.name.endsWith('_pals')&&[skal(g,NARA),skal(g,LANGT)],namn:m.name,g,bind:m.bindMatrix,nyckel:m.morphTargetDictionary||{},sf:g.boundingSphere.clone(),bx:g.boundingBox.clone()}})}}
const E=new THREE.Euler(0,0,0,'YXZ'),Q=new THREE.Quaternion();
// ---------- kurvor: [tid,värde, tid,värde ...] med mjuk gång som aldrig skjuter över ----------
const kurvor=new WeakMap();function kurva(a,t){let k=kurvor.get(a);if(!k){const n=a.length/2,T=[],V=[],D=[];for(let i=0;i<n;i++){T.push(a[i*2]);V.push(a[i*2+1])}const s=[];for(let i=0;i<n-1;i++)s.push((V[i+1]-V[i])/Math.max(1e-6,T[i+1]-T[i]));for(let i=0;i<n;i++)D.push(i==0||i==n-1||s[i-1]*s[i]<=0?0:2*s[i-1]*s[i]/(s[i-1]+s[i]));kurvor.set(a,k={T,V,D,n})}
 const{T,V,D,n}=k;if(t<=T[0])return V[0];if(t>=T[n-1])return V[n-1];let i=0;while(t>T[i+1])i++;const h=T[i+1]-T[i],u=(t-T[i])/h,u2=u*u,u3=u2*u;return V[i]*(2*u3-3*u2+1)+h*D[i]*(u3-2*u2+u)+V[i+1]*(3*u2-2*u3)+h*D[i+1]*(u3-u2)}
/* Kanalerna i en rörelse, i figurens egna riktningar:
   q ihoptryckt (minus) eller utdragen, y lyft, x i sidled, z framåt, rx framåtlutad, ry snurr, rz lutad åt sidan (hela figuren)
   boj böjd åt sidan, nick böjd framåt, vrid vriden, hals huvudet ner, huv huvudet på sned, ta tån upp, bred utplattad nertill
   VL/HL arm framåt-uppåt, VU/HU arm ut åt sidan, VB/HB armbåge böjd, VX/HX ben framåt
   VF/HF låret framåt, VG/HG benet ut, VK/HK knät böjt, huk båda knäna, los hur mycket foten hänger löst (djuren)
   sv hur mycket svansen viftar, bx/by blicken åt sidan och uppåt, AL gelearmarna sträcks ut (0 är vanlig längd), blink ögonlocken, dar darrande läpp, prat munnen pratar */
export const NOLL={q:0,y:0,x:0,z:0,rx:0,ry:0,rz:0,boj:0,nick:0,vrid:0,hals:0,huv:0,ta:0,bred:0,VL:0,HL:0,VU:0,HU:0,VB:0,HB:0,VX:0,HX:0,VF:0,HF:0,VG:0,HG:0,VK:0,HK:0,huk:0,los:0,sv:0,bx:0,by:0,blink:0,dar:0,prat:0,AL:0};const KAN=Object.keys(NOLL);
/* Spelar rörelser ur KLIPP: byter mjukt mellan dem och räknar ut kanalerna. Används av alla figurer, även djuren och Opsis som har andra kroppar */
export class Regi{
 constructor(sort){this.sort=sort;this.k={...NOLL};this.f={...NOLL};this.ut={...NOLL};this.t=0;this.ft=1;this.fd=.15;this.namn='';this.min='vila';this.fas=R()*10}
 finns(n){return !!(KLIPP[this.sort]?.[n]||KLIPP.alla[n])}
 spela(n,o={}){if(this.namn===n&&!o.om)return;const c=KLIPP[this.sort]?.[n]||KLIPP.alla[n];if(!c)return;Object.assign(this.f,this.ut);this.ft=0;this.fd=o.mjuk??c.mjuk??.16;this.namn=n;this.c=c;this.t=o.t||0;this.takt=o.takt||1;this.sen=o.sen||null;return this}
 steg(dt){this.t+=dt*(this.takt||1);this.ft+=dt;this.fas+=dt;const c=this.c,u=this.ut;if(!c)return u;let t=this.t;if(c.slinga)t%=c.T;else if(t>c.T&&(this.sen||c.sen)){this.spela(this.sen||c.sen);return this.steg(0)}const a=mj(this.ft/this.fd);for(const n of KAN){const s=c.k[n],v=s===undefined?0:typeof s=='number'?s:typeof s=='function'?s(this.t,this.fas):kurva(s,t);u[n]=a<1?this.f[n]+(v-this.f[n])*a:v}
  if(c.m){if(typeof c.m=='string')this.min=c.m;else{let m=c.m[0][1];for(const[s,n]of c.m)if(t>=s)m=n;this.min=m}}else this.min=null;return u}}
/* Ansiktet: minen, blinkningar, blicken och pratet blir till vikter på formnycklarna. Allt glider, så att inget hoppar */
export class Ansikte{
 constructor(nycklar){this.nk=nycklar;this.v={};for(const n in nycklar)this.v[n]=0;this.min='vila';this.nb=1+R()*3;this.bt=-1;this.bx=0;this.by=0;this.sx=0;this.sy=0;this.ns=0;this.pt=0;this.B=0;this.tar=0;this.ora=0;this.oy=0;this.or=[0,0,0]}
 steg(dt,k,min){const v=this.v,m=MINER[min]||MINER.vila,t=this.pt+=dt,e=1-Math.exp(-dt*(m.fart||15));
  {const o=ORON[min]??0;this.ora+=(o-this.ora)*(1-Math.exp(-dt*11));const q=this.or;q[0]-=dt;if(q[0]<0){q[0]=1.5+R()*4;q[1]=R()<.5?-1:1;q[2]=1}q[2]*=Math.exp(-dt*9)}
  // blinkar av sig själv, men aldrig mitt i en stor min
  this.nb-=dt;if(this.nb<0){this.nb=(R()<.18?.22:2+R()*3.4)/(m.blinkar||1);this.bt=0}let b=0;if(this.bt>=0){this.bt+=dt;const q=this.bt/.17;b=q<.35?q/.35:1-(q-.35)/.65;if(q>=1){this.bt=-1;b=0}}
  this.B+=((m.blink||0)+k.blink-this.B)*(1-Math.exp(-dt*22));const B=cl(Math.max(this.B,m.stirrar?0:b),0,1);this.blinkar=B;
  const pr=k.prat?k.prat*(.5+.5*Math.sin(t*23+Math.sin(t*9)*2)):0,da=(k.dar||m.dar||0)*Math.sin(t*41)*(.6+.4*Math.sin(t*5.3));this.tar+=((m.tar||0)-this.tar)*(1-Math.exp(-dt*1.6));
  for(const n in v){if(n.startsWith('blink'))continue;let g=m[n]||0;if(n=='b_upp_V'||n=='b_upp_H')g+=m.b_upp||0;if(n=='m_o'||n=='m_glad'&&g>.2)g=n=='m_o'?g+pr*.55:g*(1-pr*.6);if(n=='m_sur'||n=='m_grat')g+=g>.05?da*.28:0;if(n=='tar')g=cl(this.tar*2,0,1);if(n=='tar_rinn')g=cl(this.tar*2-1,0,1);if(n=='o_ledsen'&&g)g+=da*.06;v[n]+=(g-v[n])*(n[0]=='t'?1:e)}
  const tr=x=>cl(x,0,1);for(const s of'VH'){const z=tr(B+(m['blink'+s]||0));if('blink1_'+s in v){v['blink1_'+s]=z<.5?z*2:2-z*2;v['blink2_'+s]=z<.5?0:z*2-1}}
  // när ögonlocket stängs får minens egna lock ge efter, annars drar de åt olika håll
  for(const n of['o_vid','o_knip','o_arg','o_ledsen','o_skratt'])if(n in v)this[n]=v[n]*(1-B);
  // blicken: små ryck, som riktiga ögon
  this.ns-=dt;if(this.ns<0){this.ns=.5+R()*1.7;this.sx=(R()-.5)*(m.stirrar?.05:.22);this.sy=(R()-.5)*(m.stirrar?.03:.12)}const g=1-Math.exp(-dt*26);this.bx+=((m.bx||0)+k.bx+this.sx-this.bx)*g;this.by+=((m.by||0)+k.by+this.sy-this.by)*g}
 skriv(inf){for(const n in this.nk){const w=n[0]=='o'&&n[1]=='_'?this[n]??this.v[n]:this.v[n];inf[this.nk[n]]=Math.abs(w)<.002?0:w}}}
// En figur som inte syns behöver inte räkna ut var benen är. De räknas ut igen samma bild som den blir synlig
function ritasBara(f){let o=this;while(o){if(!o.visible){this.sov=true;return}o=o.parent}if(this.sov){this.sov=false;f=true}THREE.Object3D.prototype.updateMatrixWorld.call(this,f)}
/* En hel figur. g är det man lägger i scenen. steg(dt) varje bild, spela(rörelse), min='glad' om man vill bestämma minen själv */
export class Figur{
 constructor(M,sort,o={}){const ma=this.ma=M.mallar[sort],s=this.sort=sort;this.djur=DJUR.has(sort);this.M=M;this.g=new THREE.Group();this.bas=new THREE.Group();this.g.add(this.bas);this.lista=[];this.g.updateMatrixWorld=ritasBara;const mat=o.mat||(matC[s]||(matC[s]=figurMat()));
  const B=this.b={},L=ma.ben.map(b=>{const q=new THREE.Bone();q.matrixAutoUpdate=false;q.name=b.n;q.position.copy(b.pos);q.quaternion.copy(b.q);q.userData=b;this.lista.push(q);return B[b.n]=q});ma.ben.forEach((b,i)=>(b.p<0?this.bas:L[b.p]).add(L[i]));this.vila=ma.ben.map(b=>b.pos);
  const sk=this.sk=new THREE.Skeleton(L,ma.inv);poola(M,sk);this.nat=ma.delar.filter(d=>!(o.utan||[]).includes(d.namn)).map(d=>{const m=new THREE.SkinnedMesh(d.pals?d.pals[0]:d.g,d.pals?furMat(NARA):mat);if(d.pals){m.userData.pals=d.pals;m.userData.fur=1;this.pm=m}m.bindMode='attached';m.castShadow=m.receiveShadow=true;if(!d.pals)m.customDepthMaterial=skuggMat();m.boundingSphere=d.sf.clone();m.boundingSphere.radius*=1.7;m.boundingBox=d.bx.clone();this.bas.add(m);m.bind(sk,d.bind);m.userData.fig=1;if(d.pals){m.castShadow=false;m.morphTargetInfluences=undefined}return m});this.mat=mat;
  this.regi=new Regi(o.klipp||(this.djur?'djur':sort));this.ans=new Ansikte(ma.delar[0].nyckel);this.min=null;this.led=LED[this.djur?'djur':sort]||LED.gele;this.hi=this.djur?1:this.led.length-2;this.nara=true;this.mv=this.mn=this.mv1=this.mn1=0;this.mf=5+R()*4;this.sf=0;this.sl=[0,0];this.x=this.led.map(()=>[0,0,0]);this.sv=[0,0,0,0];this.lp=new THREE.Vector3();this.lv=new THREE.Vector3();this.extra={bx:0,by:0};this.regi.spela('vila');this.steg(.001)}
 // päls på nära håll, kortare och glesare längre bort
 pals(k){if(!this.pm||this.nara===k)return;this.nara=k;this.pm.geometry=this.pm.userData.pals[k?0:1];this.pm.material=furMat(k?NARA:LANGT)}
 spela(n,o){this.regi.spela(n,o);return this}
 // sätter fast en sak (i figurens egna mått) i ett ben: en mössa på huvudet, en pokal i handen
 fast(ben,...o){const b=this.b[ben],u=b.userData,g=new THREE.Group();g.quaternion.copy(u.Wi);g.position.copy(u.h).negate().applyQuaternion(u.Wi);g.add(...o);b.add(g);return g}
 // vrid ett ben i figurens egna riktningar: rx framåt, ry runt, rz åt sidan
 vrid(n,rx,ry,rz){const b=this.b[n];if(!b)return;const u=b.userData;Q.setFromEuler(E.set(rx,ry,rz));b.quaternion.copy(u.pv||(u.pv=(u.p<0?new THREE.Quaternion():this.ma.ben[u.p].Wi.clone()))).multiply(Q).multiply(u.W)}
 steg(dt){dt=Math.min(dt,.05);const k=this.regi.steg(dt),pl=this.plus,B=this.b,o=this.bas;if(pl)for(const n in pl)k[n]+=pl[n];/* instängd i is: armarna hålls tätt intill, så att de inte sticker ut */if(this.inne){k.VU=k.HU=-.5;k.VL=k.HL=.1;k.VX=k.HX=.1;k.AL=-.12}{/* vänder sig mot det den ser på: först ögonen, sedan huvudet */const a=1-Math.exp(-dt*this.mf);this.mv+=(this.mv1-this.mv)*a;this.mn+=(this.mn1-this.mn)*a;k.vrid+=this.mv*.8;k.nick-=this.mn*.24;k.hals-=this.mn*.24;k.bx+=cl((this.mv1-this.mv)*1.6+this.mv*.25,-1,1);k.by+=cl(this.mn1*.8,-1,1)}const q=cl(k.q,-.6,.7);const cs=x=>1-Math.cos(x);o.position.set(k.x,k.y-(this.djur?.44*cs(k.huk)*(1+q):0),k.z);o.rotation.set(k.rx,k.ry,k.rz,'YXZ');const br=1-q*.5;if(B.kropp)B.kropp.scale.set(br*(1+k.bred),1+q,br*(1+k.bred));
  // kroppen följer med i leder, den ena efter den andra, så att toppen kommer lite efter
  this.led.forEach(([n,w,f],i)=>{const x=this.x[i],a=1-Math.exp(-dt*f);x[0]+=(k.nick*w+k.hals*(i==this.hi?1:0)-x[0])*a;x[1]+=(k.vrid*w-x[1])*a;x[2]+=(-k.boj*w-k.huv*(i==this.hi?1:0)-x[2])*a;this.vrid(n,x[0],x[1],x[2])});if(B.ta)this.vrid('ta',0,0,k.ta);
  // tofsen, kronan och annat löst svänger efter
  if(B.luva1||B.krona){const p=this.x[this.led.length-1],s=this.sv,h=k.boj+k.rz*-1,v=(h-(this.h0??h))/Math.max(dt,.004),w=(q-(this.q0??q)+(k.y-(this.y0??k.y))*1.4)/Math.max(dt,.004);this.h0=h;this.q0=q;this.y0=k.y;const dr=cl(v,-6,6),dw=cl(w,-6,6);for(let i=0,n=Math.ceil(dt/.012),e=dt/n;i<n;i++){s[1]+=(-s[0]*90-s[1]*7+dr*26)*e;s[0]+=s[1]*e;s[3]+=(-s[2]*110-s[3]*6.5-dw*20)*e;s[2]+=s[3]*e}const a=cl(s[0],-.6,.6),c=cl(s[2],-.7,.7);this.vrid('luva1',0,0,-a*.35-c*.12);this.vrid('luva2',0,0,-a*.7-c*.45);this.vrid('luva3',0,0,-a*.9-c*.75);if(B.krona&&!this.kronfast){B.krona.position.copy(B.krona.userData.pos);B.krona.position.y+=Math.max(0,c)*.16*(B.krona.userData.pos.y||1);this.vrid('krona',a*.1,0,-a*.25)}}
  // armarna: U ut och upp, L fram, B armbågen uppåt, X armbågen framåt
  if(this.djur){for(const s of'VH'){const t=s=='V'?1:-1,F=k[s+'F']+k.huk,K=k[s+'K']+k.huk*2;this.vrid('arm_'+s,-k[s+'L'],0,-t*k[s+'U']);this.vrid('hand_'+s,-k[s+'B'],0,-t*k[s+'X']);this.vrid('ben_'+s,-F,0,-t*k[s+'G']);this.vrid('kna_'+s,K,0,0);this.vrid('fot_'+s,(F-K)*(1-k.los)+k.los*.45,0,t*k[s+'G']*(1-k.los));
    // öronen visar känslan: bakåt och ner när man är rädd eller ledsen, rakt upp när man är nyfiken. Ibland rycker ett till
    const e=this.ans,o=e.ora,w=e.or[1]==t?e.or[2]*Math.sin(e.or[2]*18)*.3:0,l=cl(-this.sl[1]*.05,-.35,.35);this.vrid('ora_'+s,o<0?o*.75-l:o*.14-l,0,t*((o<0?-o*.75:-o*.1)+w))}
   // svansen: viftar när man är glad, hänger när man är ledsen, och släpar efter kroppen
   const o=this.ans.ora,s=this.sl;this.sf+=dt*(5+7*Math.min(1.5,k.sv));const vy=(k.y+(this.vy||0)-(this.sy0??0))/Math.max(dt,.004);this.sy0=k.y+(this.vy||0);s[1]+=(cl(vy,-7,7)-s[1])*Math.min(1,dt*8);const a=k.sv*.62;this.vrid('svans1',.18+o*.35-s[1]*.04,Math.sin(this.sf)*a,0);this.vrid('svans2',.1+o*.4-s[1]*.06,Math.sin(this.sf-.9)*a*1.15,0)}
  else if(B.arm_V)for(const s of'VH'){const t=s=='V'?1:-1;this.vrid('arm_'+s,0,t*k[s+'L'],-t*k[s+'U']);this.b['arm_'+s].scale.set(1,1+k.AL,1);this.vrid('hand_'+s,0,t*k[s+'X'],-t*k[s+'B'])}
  const mi=this.min||k&&this.regi.min||'vila',A=this.ans;const e=this.extra;if(e.bx||e.by){k.bx+=e.bx;k.by+=e.by}A.steg(dt,k,mi);for(const m of this.nat)if(m.morphTargetInfluences)A.skriv(m.morphTargetInfluences);if(B.oga_V)for(const s of'VH')this.vrid('oga_'+s,-A.by*.5,A.bx*.6,0);this.klar()}
 klar(){for(const b of this.lista)b.updateMatrix()}
 /* se åt ett håll: v åt sidan och n uppåt, i radianer. Huvudet hinner efter i sin egen takt */
 mot(v,n){this.mv1=cl(v,-1.2,1.2);this.mn1=cl(n,-.6,1)}
 /* titta mot en punkt i figurens egna riktningar, -1 till 1 */
 titta(x,y){this.extra.bx=cl(x,-1,1);this.extra.by=cl(y,-1,1)}
 slapp(){this.sk.dispose()}}
// lederna: ben, hur mycket av rörelsen som hamnar där och hur snabbt det följer med
const DJUR=new Set(['cat','fox','panda','dragon']);
const LED={djur:[['brost',.5,20],['huvud',.5,14]],louisel:[['mage',.24,24],['brost',.34,18],['huvud',.30,14],['topp',.12,10]],gele:[['ned',.25,24],['mitt',.45,16],['topp',.30,10]]};
// Benens läge skrivs en gång per bild, till nästa av tre texturer, precis som för Opsis. Annars får processorn vänta på grafikkortet
function poola(M,sk){const pool=[],up=sk.update;let n=0,last=-1;for(let i=0;i<3;i++){sk.computeBoneTexture();pool.push([sk.boneTexture,sk.boneMatrices])}sk.update=function(){if(M.bild&&last===M.bild)return;last=M.bild;[sk.boneTexture,sk.boneMatrices]=pool[n++%3];up.call(sk)};const d=sk.dispose;sk.dispose=()=>{for(const p of pool)p[0].dispose();d.call(sk)}}
