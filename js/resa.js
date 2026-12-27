// Öarna som en resa: en stig genom flera platser, med höjder, broar, murar av gelé och ett slott som mål.
// En ö beskrivs bara med data i RESA. Allt annat här bygger marken, naturen och bilderna i pratbubblorna av den.
import * as THREE from 'three';
import {uni} from './world.js';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const RESA={
 // Skogssjön: stranden, skogsstigen, gläntan, bron, vattenfallet, backen och slottsgården
 skog:{c:[4,74,-96],
  led:[[0,0,10,0],[0,12,10,.2],[3,27,6,1.4],[-5,41,6,2.8],[-12,55,12.5,3.4],[-4,71,5.5,4.4],[3,79,4.6,5],[5,81.5,2.5,5.1],[14,95,2.5,6.2],[15.5,98,5,6.3],[21,109,14.5,6.6],[11,125,6.2,9],[-3,137,6.2,12],[-13,148,9.5,13.4],[-14,160,6,14],[-14,180,20,14.6]],
  bro:[7],// delar av stigen som är en bro
  sand:20,gard:[-14,180],slott:[-14,195],grind:15,
  bur:[[-17,59],[29.5,113],[-19,148]],
  gummi:[[-20,50],[25,103]],plat:[[-24,54,8.2],[31,103,10.5],[24,120,11.4]],
  // murar av gelé tvärs över stigen: punkt på stigen och vilken vän som måste vara fri
  mur:[{p:[-6.2,66.5],v:0},{p:[13.5,121],v:1},{p:[-14,155.5],v:2}],
  // monster: [sort, x, z, vad det gör]. 0 vanlig, 1 stor, 2 kastare, 3 guld, 4 liten, 5 med sköld, 6 proppen på bron
  mon:[[0,2,29,'sov'],[0,-12.5,52,'vakt'],[0,-20,55,'sov'],[0,-10,61,'sov'],[6,10,89.5,'propp'],[5,24,108,'vakt'],[0,14,113,'sov'],[1,30,105,'sov'],[2,7,129,'vakt'],[5,-6,139,'vakt'],[2,-19.5,142,'vakt'],[0,-9,149,'vakt'],[3,20,104,'sov']],
  buskar:[[-3.2,37,4],[-8.4,43.5,4],[13.5,104,4],[25.5,117,4],[5.5,133.5,4],[-9.5,143,4]],
  // vart man ska, i ordning
  mal:[['mon'],['bur',0],['propp'],['bur',1],['bur',2],['kung']]}};
// stigen: avstånd till kanten, höjd och hur långt man har kommit
export class Led{
 constructor(d){this.d=d;const p=d.led;this.seg=[];let s=0;for(let i=0;i<p.length-1;i++){const[a,b]=[p[i],p[i+1]],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);this.seg.push({i,x:a[0],z:a[1],dx:dx/l,dz:dz/l,l,w0:a[2],w1:b[2],y0:a[3],y1:b[3],s,bro:d.bro.includes(i)});s+=l}this.L=s}
 near(x,z,utanBro){let b=null,m=1e9,W=0,Y=0;for(const g of this.seg){if(utanBro&&g.bro)continue;const t=cl((x-g.x)*g.dx+(z-g.z)*g.dz,0,g.l),k=t/g.l,px=g.x+g.dx*t,pz=g.z+g.dz*t,d=Math.hypot(x-px,z-pz),w=g.w0+(g.w1-g.w0)*k,sd=d-w,q=1/Math.pow(.25+Math.max(0,d/w),5);W+=q;Y+=q*(g.y0+(g.y1-g.y0)*k);if(sd<m){m=sd;b=b||{};b.sd=sd;b.d=d;b.w=w;b.px=px;b.pz=pz;b.s=g.s+t;b.g=g}}b.y=Y/W;return b}
 H(x,z){return this.near(x,z).y}
 at(s){s=cl(s,0,this.L);const g=this.seg.findLast(q=>q.s<=s)||this.seg[0],t=s-g.s;return{x:g.x+g.dx*t,z:g.z+g.dz*t,h:Math.atan2(g.dx,g.dz),w:g.w0+(g.w1-g.w0)*t/g.l,g}}}
// samma modell många gånger i ett enda utrop till grafikkortet
function inst(M,root,n,l,skugga=true){if(!l.length)return;const o=new THREE.Object3D(),q=M.make(n);for(const c of q.children){const m=new THREE.InstancedMesh(c.geometry,c.material,l.length);l.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.r??Math.random()*TAU,0);o.scale.setScalar(p.s);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.castShadow=skugga;m.receiveShadow=true;m.computeBoundingSphere();root.add(m)}}
export function byggResa(st){const{M,tx,root,led,jm,O}=st,D=led.d,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(91);const P=D.led;
 // marken
 {const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs)-32,x1=Math.max(...xs)+32,z0=Math.min(...zs)-22,z1=Math.max(...zs)+32,q=1.3,nx=Math.ceil((x1-x0)/q),nz=Math.ceil((z1-z0)/q),id=new Int32Array((nx+1)*(nz+1)).fill(-1),V=[],U=[],A=[],I=[],ny=(x,z)=>{const n=led.near(x,z,true),b=n.sd+.35*Math.sin(x*.9)+.35*Math.sin(z*1.1+x*.4),e=Math.max(0,b-1.0);return[n.y-(e?Math.min(26,Math.pow(e,1.5)*2.3+e*.8):0),n]};
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*q,z=z0+j*q,[y,n]=ny(x,z);if(n.sd>8.5)continue;id[j*(nx+1)+i]=V.length/3;V.push(x,y,z);U.push(x/3.2,z/3.2);const k=n.g.w0>9.9&&n.d>4?.35:1;A.push(sm(D.sand+7,D.sand-6,n.s+Math.sin(x*.6)*2),sm(1.9,.7,n.d+.5*Math.sin(x*1.7)+.4*Math.sin(z*1.3))*k,n.s>led.seg[D.grind-1].s+4?1:0)}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*(nx+1)+i],b=id[j*(nx+1)+i+1],c=id[(j+1)*(nx+1)+i],d=id[(j+1)*(nx+1)+i+1];if(a<0||b<0||c<0||d<0)continue;I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('zon',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({map:tx[O.mark[0]],normalMap:tx[O.mark[0]+'N'],roughness:.9,side:THREE.DoubleSide,normalScale:new THREE.Vector2(.8,.8)}),G=new THREE.Color(...O.mark[2]);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uni.time,gB:{value:new THREE.Color(st.kf)},gA:{value:new THREE.Color(O.gel[0])},G:{value:G},nz:{value:tx.forest},sa:{value:tx.sand},cf:{value:tx.cliff},ma:st.ma});s.vertexShader='attribute vec3 zon;varying vec3 vZ,vP,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=zon;vP=position;vNo=normal;');
   s.fragmentShader='uniform float time;uniform vec3 gA,gB,G;uniform vec4 ma;uniform sampler2D nz,sa,cf;varying vec3 vZ,vP,vNo;float goo=0.;vec3 gcol;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 q=vP.xz;float n1=texture2D(nz,q/61.).g,n2=texture2D(nz,q.yx/19.+.4).g;vec3 gr=diffuseColor.rgb*G*(.72+.9*n1),sn=texture2D(sa,q/4.).rgb*vec3(1.35,1.15,.92),jo=texture2D(nz,q/2.6).rgb*vec3(2.1,1.6,1.15),kl=texture2D(cf,vec2(q.x+q.y,vP.y)/6.).rgb*vec3(1.5,1.35,1.3);
    float st=smoothstep(.35,.65,vZ.y+(n2-.3)*.7);vec3 c=mix(gr,jo,st*.8);c=mix(c,sn,smoothstep(.3,.7,vZ.x+(n2-.3)*.6));float up=smoothstep(.55,.78,normalize(vNo).y);c=mix(kl,c,up);diffuseColor.rgb=c;
    goo=smoothstep(1.05,1.12,sin(q.x*.31+1.3)*sin(q.y*.27-.6)+.55*sin(q.x*.63+q.y*.41)+(n2-.3)*1.1-(1.-vZ.z)*.35)*up;gcol=mix(gA,gB,smoothstep(.2,.8,vZ.z));diffuseColor.rgb=mix(diffuseColor.rgb,gcol*.75,goo*.93);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.9,.07,goo);').replace('#include <normal_fragment_maps>','vec3 gn0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,gn0,goo*.93));')
   .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=gcol*goo*.22;if(ma.w>0.){float r=length(vP.xz-ma.xy)/ma.z;totalEmissiveRadiance+=vec3(1.7,.25,.12)*ma.w*(smoothstep(1.,.96,r)*smoothstep(.80,.90,r)+step(r,.86)*.16);}`)};m.customProgramCacheKey=()=>'resa'+O.mark[0];
  const me=new THREE.Mesh(g,m);me.receiveShadow=true;root.add(me)}
 // gelésjön nedanför stranden
 {const b=new THREE.Mesh(st.blob(14),jm[1]);b.scale.set(26,1.1,15);b.position.set(0,-3.1,-13);root.add(b)}
 const kant=(s0,s1,steg,fn)=>{for(let s=s0;s<s1;s+=steg){const p=led.at(s);if(p.g.bro)continue;for(const e of[-1,1]){const o=fn(s,e);if(o==null)continue;const x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),n=led.near(x,z);if(n.sd<o-.25)continue;fn.ut(x,n.y,z,s,e)}}};
 // träden står tätt längs skogsstigen och glesare längre fram
 {const T={},f=()=>.9+rnd()*.7;f.ut=(x,y,z,s)=>{const n=O.trad.concat('pine2')[rnd()*4|0],k=.44+rnd()*.20;(T[n]||(T[n]=[])).push({x,y:y-.25,z,s:k});st.trad.push({x,z,l:1.5})};kant(20,74,4.6,f);kant(112,150,7.5,f);for(const n in T)inst(M,root,n,T[n])}
 // blommor, ormbunkar och gräs, men aldrig på stigen
 {const T={};for(let i=0;i<430;i++){const s=16+rnd()*(led.L-20),p=led.at(s);if(p.g.bro)continue;const e=(rnd()*2-1)*(p.w-.2),x=p.x+Math.cos(p.h)*e,z=p.z-Math.sin(p.h)*e,q=led.near(x,z,true);if(q.d<2.1||q.sd>.3)continue;const n=['fern1','gclump1','gclump2','fern3','gclump4'][rnd()*5|0];(T[n]||(T[n]=[])).push({x,y:q.y-.04,z,s:1.1+rnd()*.9})}for(const n in T)inst(M,root,n,T[n],false)}
 // stenar och stockar vid kanterna
 {const T={},f=()=>rnd()<.6?-.1+rnd()*.5:null;f.ut=(x,y,z)=>{const n=['rock1','rock3','rock4','rock5','stump'][rnd()*5|0];(T[n]||(T[n]=[])).push({x,y:y-.3,z,s:.8+rnd()*.7})};kant(6,led.L-26,7,f);for(const n in T)inst(M,root,n,T[n])}
 // polkagrisstolpar längs kanten på stranden, bron och slottsgården
 {const L=[],f=s=>s<20||s>98&&s<112||s>led.seg[D.grind-1].s-8?.55:null;f.ut=(x,y,z)=>L.push({x,y,z});kant(0,led.L+.1,3.1,f);const e=P[P.length-1];for(let a=0;a<TAU;a+=.155){const x=e[0]+Math.sin(a)*(e[2]+.55),z=e[1]+Math.cos(a)*(e[2]+.55);if(led.near(x,z).sd>.3)L.push({x,y:e[3],z})}const b=P[0];for(let a=1.7;a<4.6;a+=.29){const x=b[0]+Math.sin(a)*(b[2]+.5),z=b[1]+Math.cos(a)*(b[2]+.5);L.push({x,y:b[3],z})}
  for(const g of led.seg.filter(g=>g.bro))for(let t=0;t<=g.l;t+=2.2)for(const s of[-1,1])L.push({x:g.x+g.dx*t+g.dz*s*(g.w0+.35),y:g.y0+(g.y1-g.y0)*t/g.l,z:g.z+g.dz*t-g.dx*s*(g.w0+.35)});st.stolpar(L)}
 // bron: plankor av polkagris och kaka
 for(const g of led.seg.filter(g=>g.bro)){const n=Math.floor((g.l+3)/.72),o=new THREE.Object3D(),m=new THREE.InstancedMesh(new THREE.BoxGeometry(g.w0*2+.9,.26,.62),new THREE.MeshPhysicalMaterial({roughness:.45,clearcoat:.6}),n),c=new THREE.Color();for(let i=0;i<n;i++){const t=-1.5+i*.72,y=g.y0+(g.y1-g.y0)*cl(t/g.l,0,1);o.position.set(g.x+g.dx*t,y-.15-(i%2)*.02,g.z+g.dz*t);o.rotation.set(0,Math.atan2(g.dx,g.dz),(rnd()-.5)*.03);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.set(['#c98046','#ffd9a0','#b56a35'][i%3]))}m.castShadow=m.receiveShadow=true;root.add(m)}
 // vattenfallet av gelé, bakom den andra buren
 {const p=D.bur[1],n=led.near(p[0],p[1]),dx=p[0]-n.px,dz=p[1]-n.pz,l=Math.hypot(dx,dz)||1,x=n.px+dx/l*(n.w+3.4),z=n.pz+dz/l*(n.w+3.4),h=Math.atan2(-dx,-dz);for(const[a,b,s,y]of[[-3.4,-.6,4.2,1],[3.6,-.8,4.6,.5],[0,-2.2,5,3.4]]){const r=M.make('rock'+(3+(s|0)%3));r.scale.setScalar(s);r.position.set(x+Math.cos(h)*a+Math.sin(h)*b,n.y-3+y,z-Math.sin(h)*a+Math.cos(h)*b);r.rotation.y=a;root.add(r)}
  const m=new THREE.MeshPhysicalMaterial({color:O.gel[1],roughness:.06,clearcoat:1,transparent:true,opacity:.9,emissive:O.gel[1],emissiveIntensity:.25});m.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.vertexShader='varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=uv;');s.fragmentShader='uniform float time;varying vec2 vF;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float w=sin(vF.x*34.+sin(vF.y*5.+time*2.)*1.4)*.5+.5,f=sin(vF.y*16.+time*7.+w*3.)*.5+.5;totalEmissiveRadiance+=vec3(1.)*pow(w*f,3.)*.7;')};
  const c=new THREE.CatmullRomCurve3([[0,7.6,-2.4],[0,7.7,-1],[0,6.6,.4],[0,3,.9],[0,.2,1.5]].map(q=>new THREE.Vector3(...q))),f=new THREE.Mesh(new THREE.TubeGeometry(c,30,1.5,14).scale(1.25,1,1),m);f.position.set(x,n.y-.2,z);f.rotation.y=h;root.add(f);const pond=new THREE.Mesh(st.blob(14),jm[1]);pond.scale.set(3.4,.22,2.1);pond.rotation.y=h;pond.position.set(x+Math.sin(h)*2.4,n.y-.12,z+Math.cos(h)*2.4);root.add(pond);st.fall={x:x+Math.sin(h)*1.6,y:n.y+.3,z:z+Math.cos(h)*1.6}}
 // buskarna där något gömmer sig
 st.buskar=D.buskar.map(([x,z,ty])=>{const o=M.make('bush1');o.scale.set(1.25,.95,1.25);o.position.set(x,led.H(x,z)-.1,z);root.add(o);return{o,x,z,ty}})}
// ---------- bilder i pratbubblor och hjärtan ----------
const cache={};
const tex=(k,w,h,rita)=>{if(cache[k])return cache[k];const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;rita(c.getContext('2d'),t);return cache[k]=t};
const HJ='M50 90C5 58 4 34 12 22 22 6 43 9 50 28 57 9 78 6 88 22 96 34 95 58 50 90Z';
export function hjartan(n,max){return tex('h'+n+'_'+max,64*max,64,g=>{for(let i=0;i<max;i++){g.save();g.translate(i*64+4,4);g.scale(.56,.56);const p=new Path2D(HJ);g.lineWidth=16;g.strokeStyle='#fff';g.lineJoin='round';g.stroke(p);g.fillStyle=i<n?'#ff2f55':'#3a4658';g.fill(p);if(i<n){g.fillStyle='#ffffffaa';g.beginPath();g.ellipse(32,34,9,13,.5,0,7);g.fill()}g.restore()}})}
const RIT={hjarta:g=>{g.fillStyle='#ff2f55';g.fill(new Path2D(HJ))},stjarna:g=>{g.fillStyle='#ffb400';g.fill(new Path2D('M50 4 62 36 97 38 69 59 79 93 50 73 21 93 31 59 3 38 38 36Z'))},
 utrop:g=>{g.fillStyle='#ff2f55';g.beginPath();g.moveTo(36,6);g.lineTo(64,6);g.lineTo(57,64);g.lineTo(43,64);g.fill();g.beginPath();g.arc(50,82,11,0,7);g.fill()},
 zzz:g=>{g.fillStyle='#2b6fd6';g.font='700 58px Lilita,sans-serif';g.fillText('z',4,92);g.font='700 74px Lilita,sans-serif';g.fillText('Z',34,62)},
 bur:g=>{g.strokeStyle='#e09a00';g.lineWidth=8;g.lineCap='round';g.beginPath();g.arc(50,46,36,Math.PI,0);for(const x of[14,32,50,68,86]){g.moveTo(x,x==14||x==86?46:x==50?10:16);g.lineTo(x,90)}g.moveTo(8,92);g.lineTo(92,92);g.stroke()},
 hopp:g=>{g.strokeStyle='#1d3b57';g.lineWidth=12;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(10,84);g.quadraticCurveTo(44,-14,78,66);g.moveTo(58,56);g.lineTo(79,68);g.lineTo(90,46);g.stroke()},
 kung:g=>{g.fillStyle='#46e02a';g.beginPath();g.ellipse(50,68,38,30,0,0,7);g.fill();g.fillStyle='#ffc21a';g.beginPath();g.moveTo(22,42);g.lineTo(14,8);g.lineTo(34,24);g.lineTo(50,2);g.lineTo(66,24);g.lineTo(86,8);g.lineTo(78,42);g.fill();g.fillStyle='#10131c';for(const x of[36,64]){g.beginPath();g.arc(x,64,7,0,7);g.fill()}g.lineWidth=6;g.beginPath();g.moveTo(24,48);g.lineTo(43,56);g.moveTo(76,48);g.lineTo(57,56);g.stroke()},
 aj:g=>{g.font='90px sans-serif';g.fillStyle='#1d3b57';g.fillText('…',5,60)}};
// bilder: namn ur RIT, eller numret på en figur
export function bubbla(l,bild){return tex('b'+l.join('_'),150*l.length+50,210,(g,t)=>{const W=150*l.length+50;const bas=()=>{g.clearRect(0,0,W,210);g.fillStyle='#fff';g.strokeStyle='#17406f';g.lineWidth=8;g.beginPath();g.roundRect(6,6,W-12,158,52);g.fill();g.stroke();g.beginPath();g.moveTo(W/2-22,160);g.lineTo(W/2,202);g.lineTo(W/2+22,160);g.fill();g.stroke();g.fillRect(W/2-22,148,44,14)};bas();l.forEach((n,i)=>{const x=25+i*150+15;if(typeof n=='number'){const m=new Image();m.onload=()=>{g.save();g.beginPath();g.arc(x+60,85,62,0,7);g.clip();g.drawImage(m,x-2,23,124,124);g.restore();t.needsUpdate=true};m.src=bild(n)}else{g.save();g.translate(x+5,30);g.scale(1.1,1.1);RIT[n](g);g.restore()}})})}
export const skylt=(t,h)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:true,toneMapped:false}));s.scale.set(h*t.image.width/t.image.height,h,1);s.renderOrder=9;return s};
