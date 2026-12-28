// De varma pustarna på Vulkanön, och lavan som jagar uppför berget.
// En pust är luft som blåser upp ur ett hål. Den som kliver på den flyger över lavan och landar på andra sidan, åt vilket håll man än tittar. Det går inte att missa.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {uni} from './world.js';
import {sfx,say} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {R,cl,ang,TAU,tint} from './gele.js';
const RAD=2.1/* så nära hålets mitt fångar vinden en */,RING=6,mj=x=>{x=cl(x,0,1);return x*x*(3-2*x)};
export class Pustar{
 constructor(w){this.w=w;const L=w.led,D=L.d,m=w.lava;this.tagen=0;this.l=(D.pust||[]).map(([i,t0])=>{const g=L.seg[i],a=L.at(g.s+t0-3),b=L.at(g.s+g.l+3);return{i,g,t0,s0:g.s+t0,s1:g.s+g.l,x:a.x,z:a.z,y:L.H(a.x,a.z),x1:b.x,z1:b.z,y1:L.H(b.x,b.z),h:Math.atan2(b.x-a.x,b.z-a.z),d:Math.hypot(b.x-a.x,b.z-a.z),k:0,visad:0}});if(!this.l.length)return;
  // hålet: en krans av stenar runt en varm glöd
  const S=[];for(let i=0;i<11;i++){const a=i/11*TAU,k=.34+.10*Math.sin(i*2.7);S.push(tint(new THREE.IcosahedronGeometry(k,1).scale(1.25,.72,1).rotateY(i*1.3).translate(Math.sin(a)*1.55,.10,Math.cos(a)*1.55),i%2?'#4a3d49':'#5c4a55'))}S.push(tint(new THREE.CircleGeometry(1.42,28).rotateX(-Math.PI/2).translate(0,.05,0),'#ffb45a'));
  const G=mergeGeometries(S.map(g=>g.index?g.toNonIndexed():g)),M=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}),V=new THREE.CylinderGeometry(1.75,1.15,6.5,28,1,true).translate(0,3.3,0),vm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{time:uni.time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float time;void main(){float a=u.x*18.85+u.y*3.,s=smoothstep(.35,1.,sin(a+sin(u.y*7.-time*5.)*.6))*smoothstep(.2,1.,sin(u.y*13.-time*9.+u.x*12.57)*.5+.6);gl_FragColor=vec4(1.25,1.12,.95,(s*.34+.035)*smoothstep(0.,.06,u.y)*smoothstep(1.,.45,u.y));}'});
  for(const p of this.l){const o=new THREE.Mesh(G,M),v=new THREE.Mesh(V,vm);o.position.set(p.x,p.y,p.z);v.renderOrder=4;o.add(v);o.receiveShadow=true;w.root.add(o);p.v=v;w.delar.push({m:o,x:p.x,z:p.z,r:110});this.strom(p,m)}
  // vindringar i en båge visar vart man kommer
  this.ringM=new THREE.InstancedMesh(new THREE.TorusGeometry(1,.05,6,30),new THREE.MeshBasicMaterial({color:new THREE.Color('#fff2dc').multiplyScalar(1.15),transparent:true,opacity:.5,depthWrite:false}),this.l.length*RING);this.ringM.frustumCulled=false;this.ringM.renderOrder=4;w.root.add(this.ringM);this.D=new THREE.Object3D()}
 // lavan som rinner nerför berget i sin fåra
 strom(p,lava){const L=this.w.led,g=p.g,bx=g.x+g.dx*g.l/2,bz=g.z+g.dz*g.l/2,B={x:0,z:276};let ux=-g.dz,uz=g.dx;if(ux*(B.x-bx)+uz*(B.z-bz)<0){ux=-ux;uz=-uz}const V=[],A=[],I=[],nx=9,ny=20;
  for(let j=0;j<=ny;j++){const q=13-j*(p===this.l[2]?1.12:1.45);for(let i=0;i<=nx;i++){const t=p.t0+(i/nx)*(g.l-p.t0+.6)-.3,x=g.x+g.dx*t+ux*q,z=g.z+g.dz*t+uz*q,n=L.mark(x,z);V.push(x,n.mark+L.ranna(x,z)-.55-(q>9?(q-9)*.5:0)-Math.max(0,j-(ny-4))**2*.22,z);A.push(q,t)}}
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+1,c=a+nx+1,d=c+1;I.push(a,b,c,b,d,c)}const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(V,3));G.setAttribute('rinn',new THREE.Float32BufferAttribute(A,2));G.setIndex(I);G.computeBoundingSphere();const o=new THREE.Mesh(G,lava.rM);o.renderOrder=1;this.w.root.add(o);this.w.delar.push({m:o,x:bx,z:bz,r:150})}
 // iväg! till: var man landar
 ivag(p,x1,z1,h,T){const w=this.w;p.kantT=p.kantK=0;if(p.f.akt=='balans')p.f.akt=null;p.brand={pust:1,t:0,T,x0:p.x,z0:p.z,y0:p.y,x1,z1,h,a:Math.atan2(x1-p.x,z1-p.z)};p.f.akt='flyger';p.vplatt-=5;LJUD.ljud('vind',{g:.9,r:.85});LJUD.stick('flyg');sfx.hop();say(p.char,'glad');for(let i=0;i<16;i++){const a=R()*TAU;w.P.add(w.C.x+p.x+Math.sin(a)*1.1,w.C.y+p.y+.2,w.C.z+p.z+Math.cos(a)*1.1,Math.sin(a)*1.5,5+R()*6,Math.cos(a)*1.5,.5+R()*.4,.30,1,.97,.9,.5,1,0)}}
 // lätta vita strimmor efter den som flyger
 svans(p,dt){const w=this.w,s=Math.sin(p.h),c=Math.cos(p.h);for(let i=R()+dt*22;i>=1;i--){const e=(R()<.5?-1:1)*(.5+R()*.3);w.P.add(w.C.x+p.x-s*.9+c*e,w.C.y+p.y+1.0,w.C.z+p.z-c*.9-s*e,0,-.3,0,.45,.18,1,.98,.94,.55,.5,0)}}
 steg(dt,run){const w=this.w,t=w.t;if(!this.l.length)return;let n=0;for(const p of this.l){p.k*=1-Math.min(1,dt*3);p.v.scale.set(1+.35*p.k,1+.8*p.k+.05*Math.sin(t*3+p.i),1+.35*p.k);const nara=Math.min(...w.egna.map(q=>Math.hypot(q.x-p.x,q.z-p.z)));
   for(let i=0;i<RING;i++){const u=((i+t*.55)/RING)%1,a=this.bage(p,u),b=this.bage(p,u+.02);this.D.position.set(a[0],a[1],a[2]);this.D.lookAt(b[0],b[1],b[2]);this.D.scale.setScalar(nara>34||w.egna.some(q=>q.brand)||w.egna.every(q=>q.s>p.s1)/* den som flyger ska inte få en ring i ansiktet */||p.y<w.vag.y+.3?.001:(.55+.5*Math.sin(u*Math.PI))*mj(u*7)*mj((1-u)*7)+.001);this.D.updateMatrix();this.ringM.setMatrixAt(n++,this.D.matrix)}
   if(nara<40&&R()<dt*9){const a=R()*TAU;w.P.add(w.C.x+p.x+Math.sin(a),w.C.y+p.y+.3,w.C.z+p.z+Math.cos(a),0,4+R()*3,0,.8,.22,1,.96,.88,.35,1,0)}
   if(run)for(const q of w.egna){const d=Math.hypot(q.x-p.x,q.z-p.z);if(!q.brand&&!q.lyft&&this.over(p,q,d)&&q.y<p.y+1.6&&(q.v>.4||d<1.3)&&w.lage=='kor'){p.k=1;this.tagen++;q.undrat=0;const e=w.sp.length>1?(q.i?1.3:-1.3):0;this.ivag(q,p.x1+Math.cos(p.h)*e,p.z1-Math.sin(p.h)*e,4.6+p.d*.10,.75+p.d*.052)}
    else if(d<11&&q.s<p.s0+1&&!q.brand&&(q.undrat=(q.undrat||0)+dt)>5){q.undrat=0;w.visaBubbla(q,['pil','pust','hopp'],3)}}}
  this.ringM.instanceMatrix.needsUpdate=true}
 // vinden drar in den som går bredvid hålet: hela stigens bredd räknas
 over(p,q,d){if(d<RAD)return true;const g=p.g,dx=q.x-p.x,dz=q.z-p.z,l=dx*g.dx+dz*g.dz;return l>-1.1&&l<3.4&&Math.abs(dx*g.dz-dz*g.dx)<8}
 bage(p,u){return[p.x+(p.x1-p.x)*u,p.y+.9+(p.y1-p.y)*u+Math.sin(u*Math.PI)*(4.6+p.d*.10),p.z+(p.z1-p.z)*u]}
 /* Vännen springer före fram till pusten, flyger över och står och hoppar på andra sidan tills man kommer efter */
 fore(v,p,dt,run){const w=this.w;if(v!==w.van[0]||w.lage!='kor')return false;let f=v.fore;if(!f){if(!run||p.luft||p.brand||p.lyft)return false;const P=this.l.find(P=>p.s>P.s0-15&&p.s<P.s0-1&&Math.abs(w.led.near(v.x,v.z).s-p.s)<14);if(!P)return false;/* han håller sig på andra sidan hålet, så att de inte flyger in i varandra */f=v.fore={P,t:0,e:w.sp.length>1?0:(p.x-P.x)*Math.cos(P.h)-(p.z-P.z)*Math.sin(P.h)>0?-1:1}}
  const P=f.P;f.t+=dt;if(p.s>P.s1-.5&&!p.brand||p.s<P.s0-26||P.y<w.vag.y){v.fore=null;v.f.akt=null;return false}const g=w.led.H(v.x,v.z);
  if(!f.over){const dx=P.x+Math.cos(P.h)*f.e*1.35-v.x,dz=P.z-Math.sin(P.h)*f.e*1.35-v.z,d=Math.hypot(dx,dz),k=Math.min(d,9*dt);if(d<.5){f.over=1;f.t=0;P.k=1;v.f.akt='flyger';const e=f.e*2.1;v.skutt={pust:1,t:-.001,T:.75+P.d*.052,x0:v.x,y0:v.y,z0:v.z,x1:P.x1+Math.sin(P.h)*1.6+Math.cos(P.h)*e,z1:P.z1+Math.cos(P.h)*1.6-Math.sin(P.h)*e,h:4.6+P.d*.10,a:P.h};LJUD.ljud('vind',{g:.5});return false}
   v.x+=dx/d*k;v.z+=dz/d*k;v.v=9;v.vy=0;v.y=g;v.h+=ang(Math.atan2(dx,dz)-v.h)*Math.min(1,dt*11);w.ritaVan(v,dt,false,false);return true}
  // framme: vänder sig om, hoppar och ropar
  v.v=0;v.vy-=w.G*dt;v.y+=v.vy*dt;if(v.y<=g){v.y=g;v.vy=0;if(f.t>.9){f.t=0;v.vy=6.5}}if(!f.ropat){f.ropat=1;w.senare(.5,()=>v.fore===f&&(say(v.char,'hej'),w.visaBubbla(v,['pust','pil','hjarta'],2.4)))}v.h+=ang(Math.atan2(p.x-v.x,p.z-v.z)-v.h)*Math.min(1,dt*9);w.ritaVan(v,dt,false,v.y>g+.05);return true}}
/* Lavan som jagar. this.s är hur långt upp på stigen den har kommit. Den går fort när man är långt före och långsamt när den är nära, så att den alltid syns i ögonvrån men aldrig hinner ifatt den som försöker.
   Den som står still får en varm pust i baken och flyger en bit framåt. Värden räknar, och den andra paddan får läget i ögonblicksbilden */
export class Jakten{
 constructor(w){this.w=w;this.pa=0;this.s=0;const D=w.led.d;this.s0=D.jakt?.[0];this.s1=D.jakt?.[1]}
 borja(){if(this.pa||this.klar)return;this.pa=1;const w=this.w;this.s=Math.max(this.s,Math.min(this.s0,this.min()-24));LJUD.ljud('lavastig',{g:.8});sfx.thud(1);w.skaka(.8)}
 min(){return Math.min(...this.w.sp.filter(p=>!p.borta&&!p.lyft).map(p=>p.s))}
 steg(dt,run){const w=this.w,L=w.led;if(!this.pa)return;if(w.vard&&run){const d=this.min()-this.s,hn=Math.max(0,...w.egna.map(p=>p.hn));if(isFinite(d)&&!w.blickar){const v=(d>26?10:d>18?7.6:d>13?5.6:d>9?3:d>6?1.6:.8)*(1-.35*hn);this.s=Math.min(this.s1,this.s+v*dt)}{const y=Math.max(w.lava.till,L.at(this.s).y-.3);w.vag.till(y,Math.abs(y-w.vag.y)/4.5+.01)};if(this.s>=this.s1){this.pa=0;this.klar=1}}
  if(run&&w.lage=='kor'&&!w.blickar)for(const p of w.egna)if(!p.brand&&!p.lyft&&!p.luft&&p.s-this.s<3.4&&p.s<this.s1){const a=L.at(Math.min(L.gardS+3,p.s+15)),n=L.at(p.s),e=cl((p.x-n.x)*Math.cos(n.h)-(p.z-n.z)*Math.sin(n.h),-3,3);w.pustar.ivag(p,a.x+Math.cos(a.h)*e,a.z-Math.sin(a.h)*e,5.5,1.5);p.hj=Math.min(1,p.hj+.06)}
  // det bubblar och ryker längs kanten, och marken mullrar
  if((this.r=(this.r||0)-dt)<0){this.r=.07;const n=L.at(this.s),e=(R()*2-1)*n.w,x=n.x+Math.cos(n.h)*e,z=n.z-Math.sin(n.h)*e;for(let i=0;i<3;i++)w.P.add(w.C.x+x+R()-.5,w.C.y+w.vag.y+.15,w.C.z+z+R()-.5,R()*2-1,2+R()*4,R()*2-1,.6+R()*.4,.2+R()*.25,2.7,.9+R()*.5,.12,1,0,11)}
  if((this.m=(this.m||0)-dt)<0){this.m=3.2;for(const p of w.egna)if(p.s-this.s<16)w.ui.skak(p.i,.28);sfx.thud(.35)}}
 snap(r){return[r(this.w.lava.till),r(this.s),this.pa]}
 ta(a){this.s=a[1];if(a[2]&&!this.pa)this.pa=1;if(!a[2]&&this.pa){this.pa=0;this.klar=1}if(Math.abs(a[0]-this.w.lava.till)>.02)this.w.vag.till(a[0],Math.max(.3,Math.abs(a[0]-this.w.vag.y)/3))}}
