// Vulkanön: stranden, palmdalen, lavaströmmarna, vägen runt berget och kratern där kungen har dukat till fest.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {uni} from './world.js';
import {cl,TAU,tint,rgb,bur} from './gele.js';import {sfx} from './audio.js';
import {inst,tex,byggDelat} from './resa.js';
import {Lava} from './lava.js';
/* Berget: mitt, kraterns radie, foten och hur högt det är. Vägen i RESA.vulkan följer samma lutning */
export const BERG={x:0,z:276,r0:25,r1:100,y0:7,y1:43};
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const hojd=r=>BERG.y0+(BERG.y1-BERG.y0)*Math.pow(cl((BERG.r1-r)/(BERG.r1-BERG.r0),0,1),1.12);
// en punkt på berget: vinkel i grader (0 = mot stranden), avstånd till mitten, halv bredd
export const paBerget=(a,r,w,v,h)=>{const q=a*Math.PI/180;return[Math.round((BERG.x+Math.sin(q)*r)*10)/10,Math.round((BERG.z-Math.cos(q)*r)*10)/10,w,Math.round(hojd(r)*10)/10,v,h]};
const LJUSA=['#ff5fae','#ffd21a','#35c8ff','#ffffff','#8dff5a'];
function marken(st){const{tx,root,led}=st,P=led.d.led,xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs)-36,x1=Math.max(...xs)+36,z0=Math.min(...zs)-24,z1=Math.max(...zs)+34,q=1.5,nx=Math.ceil((x1-x0)/q),nz=Math.ceil((z1-z0)/q),id=new Int32Array((nx+1)*(nz+1)).fill(-1),V=[],A=[],I=[];
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*q,z=z0+j*q,n=led.mark(x,z);if(n.sd>n.kant+8.5)continue;id[j*(nx+1)+i]=V.length/3;V.push(x,n.mark,z);A.push(sm(2.6,1,n.d+.5*Math.sin(x*1.7)+.4*Math.sin(z*1.3))*(n.w>9.9&&n.d>4?.35:1),sm(150,95,n.s))}
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*(nx+1)+i],b=id[j*(nx+1)+i+1],c=id[(j+1)*(nx+1)+i],d=id[(j+1)*(nx+1)+i+1];if(a<0||b<0||c<0||d<0)continue;I.push(a,c,b,b,c,d)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('zon',new THREE.Float32BufferAttribute(A,2));g.setIndex(I);g.computeVertexNormals();const me=new THREE.Mesh(g,sten(st,true));me.receiveShadow=true;root.add(me)}
// svart lavasten med rosa aska på stigen, grönt nere i dalen, och glöd där lavan når upp
function sten(st,zon){const{tx}=st,m=new THREE.MeshStandardMaterial({roughness:.92,side:zon?THREE.DoubleSide:THREE.FrontSide});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uni.time,nz:{value:tx.forest},sl:{value:tx.slate},gs:{value:tx.grass},cf:{value:tx.cliff},niva:st.lava.niva,ma:st.ma});s.vertexShader=(zon?'attribute vec2 zon;varying vec2 vZ;':'')+'varying vec3 vP,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vNo=normal;'+(zon?'vZ=zon;':''));
  s.fragmentShader='uniform float time,niva;uniform vec4 ma;uniform sampler2D nz,sl,gs,cf;varying vec3 vP,vNo;'+(zon?'varying vec2 vZ;':'')+'\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 q=vP.xz;float n1=texture2D(nz,q/61.).g,n2=texture2D(nz,q.yx/19.+.4).g;float up=smoothstep(.50,.74,normalize(vNo).y);vec3 kl=texture2D(cf,vec2(q.x+q.y,vP.y)/7.).rgb*vec3(.78,.58,.62),c=mix(texture2D(sl,q/6.).rgb,texture2D(sl,q.yx/23.+n1*.2).rgb,.55)*vec3(1.35,1.0,1.12)*(.35+1.7*n1);
   ${zon?`vec3 gr=texture2D(gs,q/3.2).rgb*vec3(1.9,2.5,1.0)*(.7+.8*n1);c=mix(c,gr,smoothstep(.35,.62,vZ.y*.9+(n2-.3)*.9));vec3 as=mix(vec3(.62,.40,.36),vec3(.78,.54,.45),n2*1.7);c=mix(c,as,smoothstep(.35,.65,vZ.x+(n2-.3)*.6)*.9);`:''}
   diffuseColor.rgb=mix(kl,c,up);`)
  .replace('#include <emissivemap_fragment>',`float g=vP.y-niva-(n2-.3)*1.6;totalEmissiveRadiance+=vec3(1.7,.36,.04)*(smoothstep(1.5,-.1,g)*.9+smoothstep(6.,0.,g)*.14);
   ${zon?'':'float a=atan(vP.x,-vP.z),r=length(vP.xz),f=sin(a*5.+sin(r*.09)*1.3);float ra=smoothstep(.955,.995,f)*smoothstep(26.,34.,r);totalEmissiveRadiance+=vec3(1.9,.42,.04)*ra*(.7+.3*sin(time*1.6+r*.5));'}
   if(ma.w>0.){float r=length(vP.xz-ma.xy)/ma.z;totalEmissiveRadiance+=vec3(1.7,.25,.12)*ma.w*(smoothstep(1.,.96,r)*smoothstep(.80,.90,r)+step(r,.86)*.16);}`)};m.customProgramCacheKey=()=>'vulkan'+(zon?1:0);return m}
export function byggVulkan(st){const{M,root,led,jm}=st,D=led.d,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(53);st.bollar=[];st.lava=new Lava(st,[BERG.x,BERG.z*.5]);st.lava.satt(D.lava);
 marken(st);
 // hela berget bakom vägen är en enda form
 {const L=[],n=26;for(let i=0;i<=n;i++){const r=BERG.r1+16-(BERG.r1+16-BERG.r0-1)*i/n;L.push(new THREE.Vector2(r,(r>BERG.r1?BERG.y0-(r-BERG.r1)*.9:hojd(r))-2.4))}L.push(new THREE.Vector2(BERG.r0-3,BERG.y1-6));const g=new THREE.LatheGeometry(L,72),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),a=Math.atan2(x,-z),b=sm(1.5,2.4,Math.abs(a));p.setY(i,p.getY(i)-.7*Math.abs(Math.sin(a*9+p.getY(i)*.2))+b*2.2*Math.sin(a*6+p.getY(i)*.13))}g.computeVertexNormals();const o=new THREE.Mesh(g,sten(st,false));o.position.set(BERG.x,0,BERG.z);o.receiveShadow=true;root.add(o)}
 const upptaget=[...D.bur.map(p=>[p[0],p[1],6]),...D.gummi.map(p=>[p[0],p[1],3]),...D.mon.map(m=>[m[1],m[2],1.6]),...D.paket.map(p=>[p[0],p[1],2])],ledigt=(x,z,r=0)=>upptaget.every(q=>Math.hypot(q[0]-x,q[1]-z)>q[2]+r);
 // palmer bara i dalen: löv är det dyraste som finns att rita
 {const T={};for(let i=0;i<900;i++){const s=8+rnd()*150,p=led.at(s),o=1+rnd()*8,e=rnd()<.5?-1:1,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),n=led.mark(x,z);if(n.sd<.9||n.sd>n.kant||n.mark<st.lava.niva.value+1||p.g.bro||!ledigt(x,z)||st.trad.some(q=>(q.x-x)**2+(q.z-z)**2<42))continue;const k=rnd()<.6?'palm1':'palm2';(T[k]||(T[k]=[])).push({x,y:n.mark-.2,z,s:.62+rnd()*.3});st.trad.push({x,z,l:1.2})}for(const n in T)inst(st,M.make(n).children,T[n])}
 {const T={};for(let s=6;s<led.L-30;s+=5.4)for(const e of[-1,1]){if(rnd()<.45)continue;const p=led.at(s);if(p.g.bro)continue;const o=.2+rnd()*.9,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),q=led.mark(x,z);if(q.sd<0||!ledigt(x,z))continue;const n=['rock1','rock3','rock4','rock5'][rnd()*4|0];(T[n]||(T[n]=[])).push({x,y:q.mark-.3,z,s:.8+rnd()*.8,c:'#6b5560'})}for(const n in T)inst(st,M.make(n).children,T[n])}
 fest(st);byggDelat(st)}
// ---------- festen som ingen kom till ----------
// vimplar mellan stolpar, ballonger, kuvert på marken och ett dukat bord. Allt i några få former
function fest(st){const HOG=7.4/* så högt att kameran går under vimplarna */,{root,led,jm}=st,D=led.d,DO=new THREE.Object3D(),FK=new THREE.Color(),V=[],C=[],S=[];
 const flagga=(a,b,n,h)=>{for(let i=0;i<n;i++){const k=(i+.5)/n,x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k,y=a.y+(b.y-a.y)*k-Math.sin(k*Math.PI)*h,dx=(b.x-a.x),dz=(b.z-a.z),l=Math.hypot(dx,dz)||1,u=.34;V.push(x-dx/l*u,y,z-dz/l*u,x+dx/l*u,y,z+dz/l*u,x,y-.85,z);const c=rgb(LJUSA[i%5]);C.push(...c,...c,...c)}};
 for(const s of D.vimplar){const p=led.at(s),c=Math.cos(p.h),q=Math.sin(p.h),w=p.w+.6,a={x:p.x-c*w,z:p.z+q*w},b={x:p.x+c*w,z:p.z-q*w};a.y=led.H(a.x,a.z)+HOG;b.y=led.H(b.x,b.z)+HOG;flagga(a,b,Math.round(w*1.5),1);S.push(a,b)}
 const e=D.led[D.led.length-1],K={x:e[0],z:e[1],y:led.H(e[0],e[1])};for(let i=0;i<8;i++){const a=i/8*TAU+.39,b=(i+1)/8*TAU+.39,R=e[2]-1,p={x:K.x+Math.sin(a)*R,y:K.y+HOG,z:K.z+Math.cos(a)*R},q={x:K.x+Math.sin(b)*R,y:K.y+HOG,z:K.z+Math.cos(b)*R};S.push(p);if(Math.cos(a)<-.8&&Math.cos(b)<-.8)continue;flagga(p,q,10,1.4)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();root.add(new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide,roughness:.7,emissive:0xffffff,emissiveIntensity:.06})));
 inst(st,[{geometry:tint(new THREE.CylinderGeometry(.10,.13,1,7).translate(0,.5,0),'#f6e6d2'),material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6})}],S.map(p=>({x:p.x,y:p.y-HOG-.6,z:p.z,s:HOG+1,b:1/(HOG+1),r:0})),{skugga:false});
 // ballongerna sitter i knippen vid stolparna
 {const L=[];S.forEach((p,i)=>{if(i%2)return;for(let j=0;j<3;j++)L.push({x:p.x+Math.sin(j*2.1+i)*.62,y:p.y+.5+j*.42,z:p.z+Math.cos(j*2.1+i)*.62,s:.62,r:0,c:LJUSA[(i+j)%5]})});inst(st,[{geometry:new THREE.SphereGeometry(1,14,10).scale(.88,1.08,.88),material:new THREE.MeshPhysicalMaterial({roughness:.16,clearcoat:1,emissive:0xffffff,emissiveIntensity:.03})}],L,{skugga:false})}
 // kuverten: vitt papper med ett rött hjärta. Hans inbjudningar, som han aldrig vågade skicka
 {const k=tex('kuvert',128,88,g=>{g.fillStyle='#fffdf4';g.fillRect(0,0,128,88);g.strokeStyle='#cbb79a';g.lineWidth=4;g.strokeRect(2,2,124,84);g.beginPath();g.moveTo(3,4);g.lineTo(64,50);g.lineTo(125,4);g.stroke();g.fillStyle='#e8203c';g.beginPath();g.arc(56,46,10,0,7);g.arc(72,46,10,0,7);g.fill();g.beginPath();g.moveTo(47,51);g.lineTo(64,72);g.lineTo(81,51);g.fill()}),m=new THREE.MeshStandardMaterial({map:k,side:THREE.DoubleSide,roughness:.8,emissive:0xffffff,emissiveMap:k,emissiveIntensity:.25});st.brev=D.brev.map(([x,z,r=0])=>{const o=new THREE.Mesh(new THREE.PlaneGeometry(1.5,1.03),m);o.position.set(x,led.H(x,z)+.85,z);o.rotation.set(-.35,Math.PI+r,.10,'YXZ');o.castShadow=true;root.add(o);return{o,x,z,y0:o.position.y,r0:Math.PI+r}})}
 // bordet i kratern: en plats till varje vän, och ingen har kommit
 {const[x,z]=D.slott,y=led.H(x,z),L=[],b=(w,h,d,X,Y,Z,c,r=0)=>L.push(tint(new THREE.BoxGeometry(w,h,d).rotateY(r).translate(X,Y,Z),c)),cy=(a,c,h,X,Y,Z,f,n=18)=>L.push(tint(new THREE.CylinderGeometry(a,c,h,n).translate(X,Y,Z),f));
  b(13,.28,3.4,0,1.55,0,'#ffffff');b(13.1,.9,.08,0,1.15,-1.72,'#ff4f8f');b(13.1,.9,.08,0,1.15,1.72,'#ff4f8f');for(const s of[-5.6,5.6])b(.5,1.5,2.6,s,.75,0,'#7a3d24');
  for(let i=0;i<7;i++){const X=-5.4+i*1.8;cy(.44,.38,.06,X,1.73,-1.05,LJUSA[i%5]);L.push(tint(new THREE.ConeGeometry(.26,.62,14).translate(X,2.05,-1.05),LJUSA[(i+2)%5]));/* en liten stol till var och en */b(.95,.14,.95,X,.95,-2.7,'#ffc21a');b(.95,1.15,.14,X,1.5,-3.15,'#ffc21a');for(const a of[-.38,.38])for(const c of[-.38,.38])b(.12,.95,.12,X+a,.47,-2.7+c,'#a5692f')}
  cy(1.25,1.3,.75,0,2.05,.2,'#fff1dc',28);cy(.85,.9,.65,0,2.75,.2,'#ff9ac2',28);cy(.5,.52,.5,0,3.3,.2,'#fff1dc',24);cy(.06,.06,.5,0,3.8,.2,'#35c8ff',8);L.push(tint(new THREE.SphereGeometry(.13,8,8).scale(.8,1.5,.8).translate(0,4.2,.2),'#ffb400'));
  // hans egen stol är störst
  b(2.6,.3,2,0,1.2,3.3,'#c8102e');b(2.6,3.6,.3,0,2.9,4.2,'#c8102e');for(const s of[-1.4,1.4]){cy(.16,.16,4.9,s,2.45,4.2,'#ffc21a',10);L.push(tint(new THREE.SphereGeometry(.32,14,10).translate(s,5.05,4.2),'#ffc21a'))}
  const o=new THREE.Mesh(mergeGeometries(L.map(g=>g.index?g.toNonIndexed():g)),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}));o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;root.add(o);st.tron={x,y:y+1.35,z:z+3.2};st.hinder.push(...[-5,-1.7,1.7,5].map(a=>({x:x+a,z,y,r:1.9,h:2})))}}

// Paketet som den enda gästen sitter i. Fyra sidor som står på var sin kant, och en rosett. Skotten knyter upp rosetten, och då faller sidorna utåt
const SIDA=1.66,VAGG=.16;let pakG=null;
function former(){if(pakG)return pakG;const r='#ff3f7e',v='#fff4e0',M=L=>mergeGeometries(L.map(g=>g.index?g.toNonIndexed():g)),b=(w,h,d,x,y,z,c)=>tint(new THREE.BoxGeometry(w,h,d).translate(x,y,z),c),sida=h=>M([b(3.36,h,VAGG,0,h/2,0,r),b(.72,h+.03,VAGG+.05,0,h/2,0,v),b(3.44,.12,VAGG+.08,0,h,0,'#ff6d9e')]);
 const ogla=M([tint(new THREE.TorusGeometry(.40,.13,8,20).scale(1.2,.78,1).translate(.58,0,0),v)]),knut=M([tint(new THREE.SphereGeometry(.22,14,10),v)]),band=M([tint(new THREE.BoxGeometry(.2,.62,.07).translate(0,-.31,0),v)]);
 return pakG={botten:M([b(3.5,.14,3.5,0,.07,0,r)]),lag:sida(.95),hog:sida(1.5),ogla,knut,band}}
export function paketbur(w,x,y,z){const F=former(),m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.45}),g=new THREE.Group(),del=(q,till=g)=>{const o=new THREE.Mesh(q,m);o.castShadow=o.receiveShadow=true;till.add(o);return o},n=w.led.at(w.led.near(x,z).s-7);g.rotation.y=Math.atan2(n.x-x,n.z-z);const p=del(F.botten),
 sidor=[0,1,2,3].map(i=>{const a=new THREE.Group(),o=new THREE.Group();a.rotation.y=i*Math.PI/2;o.position.set(0,.12,SIDA);a.add(o);g.add(a);del(i?F.hog:F.lag,o);return o}),ros=new THREE.Group();ros.position.set(0,.80,VAGG/2+.16);sidor[0].add(ros);const o=[-1,1].map(s=>{const q=del(F.ogla,ros);q.scale.x=s;return q}),k=del(F.knut,ros),t=[-1,1].map(s=>{const q=del(F.band,ros);q.position.set(s*.10,-.05,-.02);return q});
 // ljuspelaren och pilen är desamma som på burarna
 const l=bur(w.M,w.kf);l.p.position.y=4.6;g.add(l.s,l.p);return{g,sidor,ros,ogla:o,knut:k,band:t,p:l.p,s:l.s,botten:p}}
export function paketSteg(w,b,dt){const o=b.o,t=w.t;if(b.klar)return;if(!b.dod){const L=1-b.k/* hur uppknuten den är */,d=(b.fl||0);b.fl=d*(1-Math.min(1,dt*8));o.p.position.y=4.6+Math.abs(Math.sin(t*4))*.7;o.p.rotation.y=t*2.5;o.p.visible=!w.bubblor.some(q=>q.o===b);
  // öglorna slaknar, och paketet guppar när den som sitter i det hoppar
  o.ogla.forEach((q,i)=>{const s=i?1:-1;q.scale.set(s*(1-.55*L),1-.35*L,1);q.rotation.z=s*(.32-1.15*L+b.q*.7)});o.knut.scale.setScalar(1+.35*d-.25*L);o.band.forEach((q,i)=>{q.rotation.z=(i?1:-1)*(.35-.1*L+b.q*.5);q.scale.y=1+.7*L});o.sidor.forEach((q,i)=>{q.rotation.x=.02+.10*L+Math.max(0,b.q)*.12+.012*Math.sin(t*9+i*1.7)*(1+2*L)});return}
 b.ot=(b.ot||0)+dt;const u=b.ot;o.p.visible=o.s.visible=false;if(!b.smack){b.smack=1;o.ros.visible=false;const s=Math.sin(o.g.rotation.y),c=Math.cos(o.g.rotation.y);w.bst(b.x+s*2,b.y+1,b.z+c*2,30,8,[[1,.95,.85],[1,.3,.5]],.34,1,6)}
 // sidorna faller utåt med tyngd: långsamt först, sedan slår de i och studsar till
 o.sidor.forEach((q,i)=>{const v=Math.max(0,u-.05*i),f=.12+4.6*v*v+.5*v,M=Math.PI/2-.02;if(f<M)q.rotation.x=f;else{const e=v-.52;q.rotation.x=M-.22*Math.abs(Math.sin(Math.max(0,e)*13))*Math.exp(-Math.max(0,e)*6)}});if(u>.55&&!b.dunk){b.dunk=1;sfx.wood({g:.7});sfx.thud({g:.6});w.bst(b.x,b.y+.2,b.z,20,8,[[.9,.85,.75]],.4,0,3)}
 if(u>3.2){const k=cl((u-3.2)/.35,0,1);o.g.scale.setScalar(Math.max(.001,1-k));if(k>=1){b.klar=1;w.root.remove(o.g);sfx.pop();w.bst(b.x,b.y+.4,b.z,40,8,[[1,.25,.5],[1,.95,.85],[1,.8,.2]],.3,1,6)}}}
// ---------- breven ----------
// Den som går fram till ett brev får det: det far upp, snurrar ett varv och kommer med. Det är hans inbjudan, och på toppen får han den tillbaka
export function brevSteg(w,dt,run){w.brev.forEach((b,i)=>{if(b.borta)return;if(!b.p){b.o.position.y=b.y0+Math.sin(w.t*1.8+i)*.10;b.o.rotation.y=b.r0+Math.sin(w.t*.9+i)*.25;if(run)for(const p of w.egna)if(!p.lyft&&!p.brand&&Math.hypot(p.x-b.x,p.z-b.z)<1.9&&Math.abs(p.y-b.y0)<2.5){b.p=p;b.t=0;b.f=b.o.position.clone();w.brevN=(w.brevN||0)+1;sfx.pick();sfx.flip();w.senare(.75,()=>w.visaBubbla(p,w.brevN>1?['kung','hjarta']:['kung','kuvert','ledsen'],2.8));break}return}
  b.t+=dt;const p=b.p,a=cl(b.t/.35,0,1),k=a*a*(3-2*a),s=cl((b.t-1.0)/.3,0,1);b.o.position.set(b.f.x+(p.x-b.f.x)*k,b.f.y+(p.y+3.5*p.big-b.f.y)*k-1.6*s*s,b.f.z+(p.z-b.f.z)*k);b.o.rotation.set(0,p.yaw+Math.PI+TAU*cl(b.t/.9,0,1),0);b.o.scale.setScalar(Math.max(.001,1-s));if(s>=1){b.borta=1;w.root.remove(b.o);w.bst(p.x,p.y+2.4*p.big,p.z,16,4,[[2.2,.3,.5],[1,1,1]],.24,2,3);sfx.star(5)}})}
