// Öarna som en resa: en stig genom flera platser, med höjder, broar, murar av gelé och ett slott som mål.
// En ö beskrivs bara med data i RESA. Allt annat här bygger marken, naturen och bilderna i pratbubblorna av den.
import * as THREE from 'three';
import {uni} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {blob,tint,FM} from './gele.js';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* Så här beskrivs en ö. Alla punkter är [x, z] på ön, och man reser mot större z.
 led     stigen, punkt för punkt: x, z, halva bredden, höjden, och hur högt marken stiger på vänster och höger sida (0 = stup)
 bro     vilka delar av stigen som är broar
 sand    så långt räcker stranden. gard: från den punkten på stigen börjar slottsgården. slott: där slottet står
 bur     burarna med vänner, i den ordning man kommer till dem
 mur     geléväggar tvärs över stigen, och vilken bur som måste vara öppnad för att de ska smälta
 mon     monster: [sort (se TYPER i monster.js), x, z, beteende]. sov, vakt, gomd (i en buske), kast eller propp (spärrar en bro)
 gummi, plat, paket   studsmattor, svävande öar [x, z, höjd över marken] och paket
 klot    backen där kungen rullar geléklot: från och till (meter längs stigen)
 mal     vart pilen pekar, i ordning
 hander  berättelsen: [när, vad som händer]. Skrivs i berattelse.js */
export const RESA={
 // Skogssjön: stranden, skogsstigen, gläntan, bron, vattenfallet, backen, utsikten och slottsgården
 skog:{c:[8,74,-146],
  led:[[0,0,11,0,0,0],[0,13,11,.2,0,0],[3,27,6.5,1.4,4,5],[-6,44,6,2.8,6,5],[-4,60,6.5,3.4,6,6],[-14,79,14,4,5,6],[-3,99,6.5,5,5,3],[4,109,4.5,5.6,0,0],[6,113,2.8,5.8,0,0],[15,134,2.8,7,0,0],[17,138.5,6,7.1,0,0],[27,157,17,7.6,8,3],[20,179,7,8.6,5,4],[7,196,7,12.8,3,3],[-9,212,7,17,3,3],[-17,224,12,18.4,2,4],[-17,238,12,18.8,2,4],[-17,254,6.5,19.6,0,0],[-18,282,22,20,0,0]],
  bro:[8],sand:20,gard:17,slott:[-18,307],
  bur:[[-21,83],[37,160],[-24.5,235]],
  mur:[{p:[-6.8,92],v:0},{p:[21.6,173],v:1},{p:[-17,248],v:2}],
  mon:[[0,0,37,'sov'],[4,-10.2,50,'gomd'],[4,-.6,57,'gomd'],[0,-16,82,'vakt'],[0,-6,73,'sov'],[4,-22.5,74,'gomd'],[6,10.6,123.6,'propp'],[5,32,156,'vakt'],[2,31,168,'kast'],[0,19,163,'sov'],[3,14.6,153,'sov'],[4,12.8,186.5,'gomd'],[0,-3,207,'vakt'],[5,-20,230,'vakt'],[2,-24,243,'kast'],[1,-10,240,'sov']],
  gummi:[[-18,69.5],[18.5,146.5],[-30,271],[-7,271]],plat:[[-23.5,69.5,4.4],[14.6,153,4.4],[-34,277,4.6],[-2,277,4.6]],
  paket:[[2.4,21],[-9,67],[21,152],[14,186],[-11,221],[-17,257]],
  klot:[196,228],
  mal:[['mon',0],['bur',0],['mon',6],['bur',1],['bur',2],['kung']],
  hander:[['borjan','valkommen'],['s15','kungen flyr',46],['dog0','ropet'],['bur0','tack',0],['s118','proppen'],['dog6','fri bro'],['bur1','tack',1],['klot','kloten'],['bur2','tack',2],['slott','kungen kommer']]}};
// stigen: avstånd till kanten, höjd och hur långt man har kommit
export class Led{
 constructor(d){this.d=d;const p=d.led;this.seg=[];let s=0;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);this.seg.push({i,x:a[0],z:a[1],dx:dx/l,dz:dz/l,l,a,b,w0:a[2],w1:b[2],y0:a[3],y1:b[3],s,bro:d.bro.includes(i)});s+=l}this.L=s;this.gardS=this.seg[d.gard].s}
 // sd: avstånd till kanten (minus = på stigen), d: till mitten, s: hur långt man har kommit, y: höjden, r: hur mycket marken stiger utanför
 near(x,z,utanBro){let g0=null,m=1e9,t0=0,d0=0,W=0,Y=0,Q=0;for(const g of this.seg){if(utanBro&&g.bro)continue;const t=cl((x-g.x)*g.dx+(z-g.z)*g.dz,0,g.l),k=t/g.l,d=Math.hypot(x-g.x-g.dx*t,z-g.z-g.dz*t),w=g.w0+(g.w1-g.w0)*k,sd=d-w,b=.25+Math.max(0,d/w),q=1/(b*b*b*b*b),v=((x-g.x)*g.dz-(z-g.z)*g.dx)>0?4:5;W+=q;Y+=q*(g.y0+(g.y1-g.y0)*k);Q+=q*(g.a[v]+(g.b[v]-g.a[v])*k);if(sd<m){m=sd;g0=g;t0=t;d0=d}}
  return{sd:m,d:d0,w:d0-m,px:g0.x+g0.dx*t0,pz:g0.z+g0.dz*t0,s:g0.s+t0,g:g0,y:Y/W,r:Q/W}}
 // höjden där man går
 H(x,z){return this.near(x,z).y}
 // marken även utanför stigen: skogsbackar eller stup
 mark(x,z){const n=this.near(x,z,true),kn=.35*Math.sin(x*.9)+.35*Math.sin(z*1.1+x*.4),b=n.sd+kn,rand=1+13*sm(.4,2,n.r),e=Math.max(0,b-rand);n.kant=rand;n.mark=n.y+n.r*(sm(.2,6,b)+.45*sm(5,13,b))+(n.r>.5?sm(1,5,b)*(.5*Math.sin(x*.37+1)*Math.sin(z*.41)+.3*Math.sin(x*.8)):0)-(e?Math.min(32,Math.pow(e,1.5)*2.3+e*.8):0);return n}
 at(s){s=cl(s,0,this.L);let g=this.seg[0];for(const q of this.seg)if(q.s<=s)g=q;const t=s-g.s,k=t/g.l;return{x:g.x+g.dx*t,z:g.z+g.dz*t,y:g.y0+(g.y1-g.y0)*k,h:Math.atan2(g.dx,g.dz),w:g.w0+(g.w1-g.w0)*k,g,s}}
 // åt vilket håll stigen går, utjämnat så att kameran svänger mjukt
 riktning(s){const a=this.at(s-2),b=this.at(s+9);return Math.atan2(b.x-a.x,b.z-a.z)}}
// Samma modell många gånger i ett enda utrop till grafikkortet, uppdelat i rutor så att bara det som syns ritas
const RUTA=34;
export function rutor(l){const m=new Map();for(const p of l){const k=Math.floor(p.x/RUTA)*999+Math.floor(p.z/RUTA);(m.get(k)||m.set(k,[]).get(k)).push(p)}return[...m.values()]}
const DO=new THREE.Object3D(),FK=new THREE.Color();
function inst(st,delar,l,{skugga=true,r=130}={}){for(const c of rutor(l)){let x=0,z=0;for(const p of c){x+=p.x/c.length;z+=p.z/c.length}for(const d of delar){const m=new THREE.InstancedMesh(d.geometry,d.material,c.length);c.forEach((p,i)=>{DO.position.set(p.x,p.y,p.z);DO.rotation.set(p.rx||0,p.r??Math.random()*TAU,0);DO.scale.set(p.s*(p.b||1),p.s,p.s*(p.b||1));DO.updateMatrix();m.setMatrixAt(i,DO.matrix);if(p.c)m.setColorAt(i,FK.set(p.c))});m.castShadow=skugga;m.receiveShadow=true;m.computeBoundingSphere();st.root.add(m);st.delar.push({m,x,z,r})}}}
const PASTELL=['#ff5fae','#ffc21a','#4fc3ff','#ffffff','#b57bff'];
export function byggResa(st){const{M,tx,root,led,jm,O}=st,D=led.d,P=D.led,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(91),gele=s=>sm(.25,1,s/led.L);
 const make=(n,l,o)=>inst(st,M.make(n).children,l,o),upptaget=[...D.bur.map(p=>[...p,4]),...D.gummi.map(p=>[...p,3]),...D.mon.map(m=>[m[1],m[2],2]),...D.paket.map(p=>[...p,2])],ledigt=(x,z,r=0)=>upptaget.every(q=>Math.hypot(q[0]-x,q[1]-z)>q[2]+r);
 // marken
 {const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs)-44,x1=Math.max(...xs)+44,z0=Math.min(...zs)-24,z1=Math.max(...zs)+34,q=1.35,nx=Math.ceil((x1-x0)/q),nz=Math.ceil((z1-z0)/q),id=new Int32Array((nx+1)*(nz+1)).fill(-1),V=[],U=[],A=[],I=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*q,z=z0+j*q,n=led.mark(x,z);if(n.sd>n.kant+8.5)continue;id[j*(nx+1)+i]=V.length/3;V.push(x,n.mark,z);U.push(x/3.2,z/3.2);const k=n.w>9.9&&n.d>4?.35:1;A.push(sm(D.sand+7,D.sand-6,n.s+Math.sin(x*.6)*2),sm(1.9,.7,n.d+.5*Math.sin(x*1.7)+.4*Math.sin(z*1.3))*k,gele(n.s))}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*(nx+1)+i],b=id[j*(nx+1)+i+1],c=id[(j+1)*(nx+1)+i],d=id[(j+1)*(nx+1)+i+1];if(a<0||b<0||c<0||d<0)continue;I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('zon',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({map:tx[O.mark[0]],normalMap:tx[O.mark[0]+'N'],roughness:.9,side:THREE.DoubleSide,normalScale:new THREE.Vector2(.8,.8)}),G=new THREE.Color(...O.mark[2]);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uni.time,gB:{value:new THREE.Color(st.kf)},gA:{value:new THREE.Color(O.gel[0])},G:{value:G},nz:{value:tx.forest},sa:{value:tx.sand},cf:{value:tx.cliff},ma:st.ma});s.vertexShader='attribute vec3 zon;varying vec3 vZ,vP,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=zon;vP=position;vNo=normal;');
   s.fragmentShader='uniform float time;uniform vec3 gA,gB,G;uniform vec4 ma;uniform sampler2D nz,sa,cf;varying vec3 vZ,vP,vNo;float goo=0.;vec3 gcol;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 q=vP.xz;float n1=texture2D(nz,q/61.).g,n2=texture2D(nz,q.yx/19.+.4).g;vec3 gr=diffuseColor.rgb*G*(.72+.9*n1),sn=texture2D(sa,q/4.).rgb*vec3(1.35,1.15,.92),jo=texture2D(nz,q/2.6).rgb*vec3(2.1,1.6,1.15),kl=texture2D(cf,vec2(q.x+q.y,vP.y)/6.).rgb*vec3(1.5,1.35,1.3);
    float st=smoothstep(.35,.65,vZ.y+(n2-.3)*.7);vec3 c=mix(gr,jo,st*.8);c=mix(c,sn,smoothstep(.3,.7,vZ.x+(n2-.3)*.6));float up=smoothstep(.50,.70,normalize(vNo).y);c=mix(kl,c,up);diffuseColor.rgb=c;
    goo=smoothstep(1.05,1.12,sin(q.x*.31+1.3)*sin(q.y*.27-.6)+.55*sin(q.x*.63+q.y*.41)+(n2-.3)*1.1-(1.-vZ.z)*.45+.1)*up*step(.02,vZ.z);gcol=mix(gA,gB,smoothstep(.45,.9,vZ.z));diffuseColor.rgb=mix(diffuseColor.rgb,gcol*.75,goo*.93);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.9,.07,goo);').replace('#include <normal_fragment_maps>','vec3 gn0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,gn0,goo*.93));')
   .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=gcol*goo*.22;if(ma.w>0.){float r=length(vP.xz-ma.xy)/ma.z;totalEmissiveRadiance+=vec3(1.7,.25,.12)*ma.w*(smoothstep(1.,.96,r)*smoothstep(.80,.90,r)+step(r,.86)*.16);}`)};m.customProgramCacheKey=()=>'resa'+O.mark[0];
  const me=new THREE.Mesh(g,m);me.receiveShadow=true;root.add(me)}
 // gelésjön nedanför stranden, och ravinen under broarna
 const sjo=(x,z,y,a,b,r=0)=>{const o=new THREE.Mesh(blob(14),jm[1]);o.scale.set(a,1.1,b);o.position.set(x,y,z);o.rotation.y=r;root.add(o)};sjo(0,-15,-3.1,28,16);
 for(const g of led.seg.filter(g=>g.bro))sjo(g.x+g.dx*g.l/2,g.z+g.dz*g.l/2,g.y0-9,21,g.l*.42,Math.atan2(g.dx,g.dz));
 // skogen står tätt på backarna bredvid stigen
 {const T={},sort=O.trad.concat(['pine2','spruce3','pine2','spruce2']),k0=D.sand;for(let i=0;i<2600;i++){const s=k0+rnd()*(led.L-k0-30),p=led.at(s),o=1.2+rnd()*12,e=rnd()<.5?-1:1,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),n=led.mark(x,z);if(n.r<1.2||n.sd<1.1||n.sd>n.kant-.5||p.g.bro)continue;const glest=n.r<3.5?4.6:3.3;if(st.trad.some(q=>(q.x-x)**2+(q.z-z)**2<glest*glest))continue;const sp=sort[rnd()*sort.length|0];(T[sp]||(T[sp]=[])).push({x,y:n.mark-.25,z,s:.46+rnd()*.24});st.trad.push({x,z,l:1.5})}for(const n in T)make(n,T[n])}
 // blommor, ormbunkar och gräs, men aldrig mitt på stigen
 {const T={},B=[],bg=(()=>{const L=[tint(new THREE.CylinderGeometry(.018,.022,.42,5).translate(0,.21,0),'#3f9a34'),tint(new THREE.SphereGeometry(.075,8,6).translate(0,.44,0),'#ffc21a')];for(let i=0;i<5;i++){const a=i/5*TAU;L.push(tint(new THREE.SphereGeometry(.10,7,5).scale(1,.4,1).translate(Math.cos(a)*.13,.43,Math.sin(a)*.13),'#ffffff'))}return mergeGeometries(L)})();
  for(let i=0;i<900;i++){const s=D.sand-2+rnd()*(led.L-D.sand-6),p=led.at(s);if(p.g.bro)continue;const e=(rnd()*2-1)*(p.w+3),x=p.x+Math.cos(p.h)*e,z=p.z-Math.sin(p.h)*e,q=led.mark(x,z);if(q.d<2.3||q.sd>q.kant-.8||!ledigt(x,z,-1))continue;if(rnd()<.36){const c=PASTELL[rnd()*5|0];for(let k=0;k<3;k++){const X=x+rnd()*1.6-.8,Z=z+rnd()*1.6-.8,n=led.mark(X,Z);if(n.d>2.2&&n.sd<n.kant-.8)B.push({x:X,y:n.mark-.02,z:Z,s:.9+rnd()*.7,c})}}else{const n=['fern1','gclump1','gclump2','fern3','gclump4'][rnd()*5|0];(T[n]||(T[n]=[])).push({x,y:q.mark-.04,z,s:1.1+rnd()*.9})}}
  for(const n in T)make(n,T[n],{skugga:false,r:62});inst(st,[{geometry:bg,material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6})}],B,{skugga:false,r:70})}
 // geléklockor: fler och större ju närmare kungen man kommer
 {const L=[[],[],[]],g=mergeGeometries([tint(new THREE.CylinderGeometry(.13,.19,.9,10).translate(0,.45,0),'#fff4dd'),tint(new THREE.SphereGeometry(.62,20,12,0,TAU,0,Math.PI*.56).scale(1,.86,1).translate(0,.80,0),'#ffffff'),...[[.3,1.18,.32],[-.34,1.14,.2],[.02,1.32,-.12],[-.08,1.12,.5],[.42,1.02,-.2],[-.3,1.1,-.34]].map(([x,y,z])=>tint(new THREE.SphereGeometry(.10,8,6).translate(x,y,z),'#fffdf0'))]);
  for(let i=0;i<150;i++){const s=32+rnd()*(led.L-50),k=gele(s);if(rnd()>.25+k)continue;const p=led.at(s);if(p.g.bro)continue;const e=(rnd()<.5?-1:1)*(p.w+.1+rnd()*3),x=p.x+Math.cos(p.h)*e,z=p.z-Math.sin(p.h)*e,n=led.mark(x,z);if(n.sd<-.4||n.sd>n.kant-1||!ledigt(x,z))continue;L[rnd()*3|0].push({x,y:n.mark-.1,z,s:.5+rnd()*(.7+k)})}
  L.forEach((l,i)=>inst(st,[{geometry:g,material:new THREE.MeshPhysicalMaterial({vertexColors:true,color:O.gel[i],roughness:.14,clearcoat:1,emissive:O.gel[i],emissiveIntensity:.16})}],l,{r:95}))}
 // stenar och stubbar vid kanterna
 {const T={};for(let s=5;s<led.L-26;s+=6)for(const e of[-1,1]){if(rnd()<.45)continue;const p=led.at(s);if(p.g.bro)continue;const o=.1+rnd()*.8,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),q=led.mark(x,z);if(q.sd<0||!ledigt(x,z))continue;const n=['rock1','rock3','rock4','rock5','stump'][rnd()*5|0];(T[n]||(T[n]=[])).push({x,y:q.mark-.3,z,s:.8+rnd()*.7})}for(const n in T)make(n,T[n])}
 // polkagrisstolpar överallt där det är ett stup bredvid
 {const L=[],lagg=(x,y,z)=>{if(!L.some(q=>(q.x-x)**2+(q.z-z)**2<3.4))L.push({x,y:y+.45,z})};
  for(let s=0;s<=led.L;s+=.5){const p=led.at(s);for(const e of[-1,1]){const o=p.g.bro?.35:.55,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),n=led.near(x,z);if(p.g.bro?n.sd>.2:n.sd>.3&&n.r<1)lagg(x,n.y,z)}}
  for(const q of[P[0],P[P.length-1]])for(let a=0;a<TAU;a+=.03){const x=q[0]+Math.sin(a)*(q[2]+.55),z=q[1]+Math.cos(a)*(q[2]+.55),n=led.near(x,z);if(n.sd>.45)lagg(x,n.y,z)}
  const cg=new THREE.CylinderGeometry(.13,.15,1.15,12,8),p=cg.attributes.position,c=[];for(let i=0;i<p.count;i++)c.push(...(Math.sin(Math.atan2(p.getZ(i),p.getX(i))+p.getY(i)*9)>0?[1,1,1]:[.79,.015,.05]));cg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));inst(st,[{geometry:cg,material:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.25,clearcoat:1})}],L,{r:110});
  inst(st,[{geometry:new THREE.SphereGeometry(.27,16,12),material:new THREE.MeshPhysicalMaterial({roughness:.12,clearcoat:1,emissive:0xffffff,emissiveIntensity:.06})}],L.map((q,i)=>({...q,y:q.y+.73,s:1,c:['#ff3f9e','#ffc21a','#22c7ff','#5fe03a','#a55bff'][i%5]})),{r:110});for(const q of L)q.s=1}
 // broarna: plankor av polkagris och kaka
 for(const g of led.seg.filter(g=>g.bro)){const n=Math.floor((g.l+3)/.72),m=new THREE.InstancedMesh(new THREE.BoxGeometry(g.w0*2+.9,.26,.62),new THREE.MeshPhysicalMaterial({roughness:.45,clearcoat:.6}),n);for(let i=0;i<n;i++){const t=-1.5+i*.72,y=g.y0+(g.y1-g.y0)*cl(t/g.l,0,1);DO.position.set(g.x+g.dx*t,y-.13-(i%2)*.02,g.z+g.dz*t);DO.rotation.set(0,Math.atan2(g.dx,g.dz),(rnd()-.5)*.03);DO.scale.setScalar(1);DO.updateMatrix();m.setMatrixAt(i,DO.matrix);m.setColorAt(i,FK.set(['#c98046','#ffd9a0','#b56a35'][i%3]))}m.castShadow=m.receiveShadow=true;root.add(m)}
 // vattenfallet av gelé, i backen bakom den andra buren
 {const p=D.bur[1],n=led.near(p[0],p[1]),dx=p[0]-n.px,dz=p[1]-n.pz,l=Math.hypot(dx,dz)||1,x=n.px+dx/l*(n.w+3.4),z=n.pz+dz/l*(n.w+3.4),h=Math.atan2(-dx,-dz);for(const[a,b,s,y]of[[-3.4,-.6,4.2,1],[3.6,-.8,4.6,.5],[0,-2.2,5,3.4]]){const r=M.make('rock'+(3+(s|0)%3));r.scale.setScalar(s);r.position.set(x+Math.cos(h)*a+Math.sin(h)*b,n.y-3+y,z-Math.sin(h)*a+Math.cos(h)*b);r.rotation.y=a;root.add(r)}
  const m=new THREE.MeshPhysicalMaterial({color:O.gel[1],roughness:.06,clearcoat:1,transparent:true,opacity:.9,emissive:O.gel[1],emissiveIntensity:.25});m.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.vertexShader='varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=uv;');s.fragmentShader='uniform float time;varying vec2 vF;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float w=sin(vF.x*34.+sin(vF.y*5.+time*2.)*1.4)*.5+.5,f=sin(vF.y*16.+time*7.+w*3.)*.5+.5;totalEmissiveRadiance+=vec3(1.)*pow(w*f,3.)*.7;')};
  const c=new THREE.CatmullRomCurve3([[0,7.6,-2.4],[0,7.7,-1],[0,6.6,.4],[0,3,.9],[0,.2,1.5]].map(q=>new THREE.Vector3(...q))),f=new THREE.Mesh(new THREE.TubeGeometry(c,30,1.5,14).scale(1.25,1,1),m);f.position.set(x,n.y-.2,z);f.rotation.y=h;root.add(f);const pond=new THREE.Mesh(blob(14),jm[1]);pond.scale.set(3.4,.22,2.1);pond.rotation.y=h;pond.position.set(x+Math.sin(h)*2.4,n.y-.12,z+Math.cos(h)*2.4);root.add(pond);st.fall={x:x+Math.sin(h)*1.6,y:n.y+.3,z:z+Math.cos(h)*1.6}}
 // studsmattorna och de svävande öarna
 st.gummi=D.gummi.map(([x,z])=>{const y=led.H(x,z),o=new THREE.Mesh(blob(12),jm[1]);o.scale.set(1.75,.34,1.75);o.position.set(x,y,z);o.receiveShadow=true;const p=new THREE.Mesh(new THREE.TorusGeometry(1.95,.17,10,36).rotateX(Math.PI/2),st.vit);p.position.set(x,y+.12,z);p.castShadow=true;root.add(o,p);return{x,y,z,o,k:0}});
 st.plat=D.plat.map(([x,z,dy],i)=>{const r=2.5,y=led.H(x,z)+dy,o=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.82,.5,36).translate(0,-.25,0),[jm[2],new THREE.MeshStandardMaterial({map:tx[O.mark[0]],normalMap:tx[O.mark[0]+'N'],color:new THREE.Color(...O.mark[2]),roughness:.9}),jm[2]]),k=new THREE.Mesh(new THREE.SphereGeometry(r*.82,24,12).scale(1,.42,1).translate(0,-.45,0),jm[2]);m.castShadow=m.receiveShadow=true;o.add(m,k);o.position.set(x,y,z);root.add(o);return{x,y,z,y0:y,r,ph:i*2,o}});
 // murarna av gelé
 st.murar=D.mur.map(({p:[x,z],v})=>{const n=led.near(x,z),h=Math.atan2(n.g.dx,n.g.dz),g=new THREE.Group(),b=[],w=n.w+1.6,k=Math.ceil(w*2/2.5);g.position.set(n.px,n.y,n.pz);g.rotation.y=h;for(let i=0;i<k;i++){const m=new THREE.Mesh(blob(12),jm[i%3]),X=(i-(k-1)/2)*2.5;m.position.x=X;m.scale.set(1.5,1.9+.5*Math.sin(i*2.1),1.1);m.castShadow=true;g.add(m);b.push(m);st.hinder.push({x:n.px+Math.cos(h)*X,z:n.pz-Math.sin(h)*X,y:n.y,r:1.55,h:20,mur:v})}root.add(g);return{x:n.px,y:n.y,z:n.pz,h,v,o:g,b,s:n.s,k:1}});
 // slottet: Geléfabriken
 {const[x0,z0]=D.slott,y0=led.H(...D.slott),g=new THREE.Group();g.position.set(x0,y0,z0);root.add(g);const tow=(x,z,s,h,m)=>{const b=new THREE.Mesh(blob(14),m);b.scale.set(s,h/2,s);b.position.set(x,0,z);b.castShadow=b.receiveShadow=true;g.add(b);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,t=new THREE.Mesh(blob(12),m);t.scale.setScalar(s*.27);t.position.set(x+Math.cos(a)*s*.72,h*.97,z+Math.sin(a)*s*.72);g.add(t)}},tak=(x,y,z,r)=>{const f=new THREE.Mesh(new THREE.ConeGeometry(r,r*1.8,24),st.guld);f.position.set(x,y+r*.8,z);f.castShadow=true;g.add(f)};
  tow(0,1,5.4,14,jm[3]);for(const s of[-1,1]){tow(s*8.6,0,2.9,18,jm[0]);tak(s*8.6,18,0,2.6);tow(s*14.2,-3.2,2.2,11,jm[1]);tak(s*14.2,11,-3.2,2);tow(s*4.6,7,2.6,21,jm[2]);tak(s*4.6,21,7,2.4)}
  const d=new THREE.Mesh(new THREE.SphereGeometry(2.4,28,18).scale(1,1.45,.25),new THREE.MeshPhysicalMaterial({color:0x2a0a3a,roughness:.3,clearcoat:1,emissive:0x8a1fd0,emissiveIntensity:.35}));d.position.set(0,1,-4.4);const f=new THREE.Mesh(new THREE.BoxGeometry(9,2,.3),st.guld);f.position.set(0,5.6,-4.8);f.castShadow=true;const t=new THREE.Mesh(new THREE.PlaneGeometry(8.5,1.57),new THREE.MeshBasicMaterial({map:M.banner(1).map,color:0xe8e8e8}));t.position.set(0,5.6,-5);t.rotation.y=Math.PI;g.add(d,f,t);
  st.hinder.push({x:x0,z:z0+1,y:y0,r:6.4,h:14});for(const s of[-1,1])st.hinder.push({x:x0+s*8.6,z:z0,y:y0,r:3.6,h:18},{x:x0+s*14.2,z:z0-3.2,y:y0,r:2.7,h:11});st.tron={x:x0,y:y0+13.6,z:z0+1};
  // girlander av lyktor från tornen ut över gården
  const L=[],top=new THREE.Vector3(x0,y0+17,z0-1),e=P[P.length-1];for(const a of[-1.9,-1.25,1.25,1.9])for(let i=1;i<13;i++){const k=i/13,b=top.clone().lerp(new THREE.Vector3(e[0]+Math.sin(a+Math.PI)*e[2]*1.02,y0+3,e[1]+Math.cos(a+Math.PI)*e[2]*1.02),k);b.y-=Math.sin(k*Math.PI)*3;L.push(b)}const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshBasicMaterial(),L.length);L.forEach((p,i)=>{DO.position.copy(p);DO.rotation.set(0,0,0);DO.scale.setScalar(1);DO.updateMatrix();im.setMatrixAt(i,DO.matrix);im.setColorAt(i,FK.set(['#ff4f8f','#ffc83a','#3fc8ff','#7dff5a'][i%4]).multiplyScalar(2.1))});root.add(im)}
 // buskarna där något gömmer sig
 st.buskar=D.mon.map(([,x,z,b],i)=>b=='gomd'?[i,x,z]:null).filter(Boolean).map(([i,x,z])=>{const o=M.make('bush1');o.scale.set(1.25,.95,1.25);o.position.set(x,led.H(x,z)-.1,z);root.add(o);return{o,x,z,i,sk:0}})}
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
 pokal:g=>{g.fillStyle='#ffb400';g.beginPath();g.moveTo(24,8);g.lineTo(76,8);g.quadraticCurveTo(76,52,56,58);g.lineTo(58,76);g.lineTo(72,80);g.lineTo(72,92);g.lineTo(28,92);g.lineTo(28,80);g.lineTo(42,76);g.lineTo(44,58);g.quadraticCurveTo(24,52,24,8);g.fill();g.strokeStyle='#ffb400';g.lineWidth=8;for(const s of[-1,1]){g.beginPath();g.ellipse(50+s*30,26,14,16,0,0,7);g.stroke()}},
 haha:g=>{g.fillStyle='#17800a';g.font='700 46px Lilita,sans-serif';g.fillText('HA',2,46);g.fillText('HA!',22,92)}};
// bilder: namn ur RIT, eller numret på en figur
export function bubbla(l,bild){return tex('b'+l.join('_'),150*l.length+50,210,(g,t)=>{const W=150*l.length+50;const bas=()=>{g.clearRect(0,0,W,210);g.fillStyle='#fff';g.strokeStyle='#17406f';g.lineWidth=8;g.beginPath();g.roundRect(6,6,W-12,158,52);g.fill();g.stroke();g.beginPath();g.moveTo(W/2-22,160);g.lineTo(W/2,202);g.lineTo(W/2+22,160);g.fill();g.stroke();g.fillRect(W/2-22,148,44,14)};bas();l.forEach((n,i)=>{const x=25+i*150+15;if(typeof n=='number'){const m=new Image();m.onload=()=>{g.save();g.beginPath();g.arc(x+60,85,62,0,7);g.clip();g.drawImage(m,x-2,23,124,124);g.restore();t.needsUpdate=true};m.src=bild(n)}else{g.save();g.translate(x+5,30);g.scale(1.1,1.1);RIT[n](g);g.restore()}})})}
export const skylt=(t,h)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:true,toneMapped:false}));s.scale.set(h*t.image.width/t.image.height,h,1);s.renderOrder=9;return s};
