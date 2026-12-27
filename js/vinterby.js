// Vinterön: byn som kungen har släckt, granskogen och den frusna sjön. Data står i RESA.vinter i resa.js.
// Allt som ändras av ljuset läser samma ljuskarta (lyktor.js) i grafikkortet. Därför räknas inget om medan man springer.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {uni} from './world.js';
import {cl,ang,TAU,tint,blob,rgb,R,loper} from './gele.js';
import {sfx,say} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {LITEN} from './kung.js';
import {inst,tex,byggDelat} from './resa.js';
import {Lyktor,LYST,isbur,krok} from './lyktor.js';
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* Husen: [x, z, färg, lyktan som väcker det]. De tittar mot stigen. Det sista står ensamt: där såg kungen in genom fönstret */
export const HUS=[[-11.5,12.5,'#c8372d',0],[13.2,17,'#e0a02a',0],[-17.3,27,'#3f7fb8',1],[18,33.5,'#c8372d',2],[-19.5,42,'#5a9a4a',3],[20,47,'#e7dcc6',4],[-13.5,57,'#e0a02a',3],[14.5,62.5,'#3f7fb8',4]];
export const TORG=[1,38.5];
// ---------- hus ----------
const rutaBild=k=>tex('fonster'+k,128,128,g=>{const l=g.createRadialGradient(64,54,8,64,64,92);l.addColorStop(0,'#fff3c4');l.addColorStop(.55,'#ffc765');l.addColorStop(1,'#e8892c');g.fillStyle=l;g.fillRect(0,0,128,128);g.fillStyle='#6b2c12';
 /* det är någon hemma: en katt på fönsterbrädan, två som vinkar eller en gran */if(k==0){g.beginPath();g.ellipse(80,104,19,26,0,0,7);g.fill();g.beginPath();g.arc(80,70,16,0,7);g.fill();for(const s of[-1,1]){g.beginPath();g.moveTo(80+s*15,64);g.lineTo(80+s*13,44);g.lineTo(80+s*2,56);g.fill()}g.lineWidth=8;g.strokeStyle='#6b2c12';g.beginPath();g.moveTo(64,118);g.quadraticCurveTo(34,120,38,92);g.stroke()}
 if(k==1){for(const[x,r]of[[42,17],[86,13]]){g.beginPath();g.arc(x,74,r,0,7);g.fill();g.beginPath();g.ellipse(x,118,r*1.3,30,0,0,7);g.fill()}g.lineWidth=8;g.lineCap='round';g.strokeStyle='#6b2c12';g.beginPath();g.moveTo(98,104);g.lineTo(112,74);g.stroke()}
 if(k==2){for(const[y,w]of[[34,18],[56,28],[80,38]]){g.beginPath();g.moveTo(64,y-16);g.lineTo(64+w,y+22);g.lineTo(64-w,y+22);g.fill()}g.fillRect(58,100,12,20);g.fillStyle='#fff3c4';for(const[x,y]of[[58,48],[72,62],[52,76],[80,88],[62,94]]){g.beginPath();g.arc(x,y,4,0,7);g.fill()}}
 g.fillStyle='#fff';g.fillRect(0,0,128,9);g.fillRect(0,119,128,9);g.fillRect(0,0,9,128);g.fillRect(119,0,9,128);g.fillRect(60,0,8,128);g.fillRect(0,58,128,7)});
function husen(st){const{root,led,lyktor:Y}=st,vagg=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}),b=(x,y,z,X,Yy,Z,c)=>tint(new THREE.BoxGeometry(x,y,z).translate(X,Yy,Z),c),W=5.2,D=4.4,H=3.0;
 // väggar av plank: varannan bräda lite mörkare
 const v=[];for(let i=0;i<13;i++){const x=-W/2+(i+.5)*W/13,c=i%2?'#ffffff':'#dcdcdc';v.push(b(W/13,H,D,x,H/2,0,c))}{const s=new THREE.Shape();s.moveTo(-D/2,0);s.lineTo(D/2,0);s.lineTo(0,2.1);v.push(tint(new THREE.ExtrudeGeometry(s,{depth:W-.1,bevelEnabled:false}).rotateY(Math.PI/2).translate(-W/2+.05,H,0),'#eeeeee').toNonIndexed())}
 const jo=l=>mergeGeometries(l.map(g=>{const q=g.index?g.toNonIndexed():g;q.deleteAttribute('uv');return q}));
 const sno='#eef4ff',r=[];for(const s of[-1,1]){const a=Math.atan2(2.1,D/2),l=Math.hypot(2.1,D/2)+.75,g=new THREE.BoxGeometry(W+1.1,.42,l,14,1,5),p=g.attributes.position;/* tjock snö med mjuk, ojämn kant */for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.10*Math.sin(x*2.1+s)+.07*Math.sin(x*4.7);p.setXYZ(i,x,y>0?y+.12-.22*Math.pow(Math.abs(x)/(W/2+.6),6):y,z+(z*s>l*.3?s*k*1.6:0))}g.computeVertexNormals();r.push(tint(g.rotateX(s*a).translate(0,H+2.1/2+.18,s*D/4+s*.16),sno))}
 for(const x of[-W/2,W/2])for(const z of[-D/2,D/2])r.push(b(.2,H,.2,x,H/2,z,'#ffffff'));r.push(b(1.25,2.1,.12,0,1.05,D/2+.03,'#ffffff'),b(1.0,1.95,.16,0,.98,D/2+.05,'#7a2f1c'),tint(new THREE.SphereGeometry(.07,8,6).translate(.34,1.0,D/2+.17),'#ffc21a'),b(1.7,.25,.9,0,.12,D/2+.5,sno),b(.75,1.7,.75,1.45,H+2.0,-.5,'#9a4b3a'),b(.95,.28,.95,1.45,H+2.95,-.5,sno));
 for(const x of[-1.72,1.72])r.push(b(1.32,.12,.3,x,1.02,D/2+.12,sno));/* kransen på dörren */r.push(tint(new THREE.TorusGeometry(.24,.08,8,16).translate(0,1.45,D/2+.16),'#2f8a3a'),tint(new THREE.SphereGeometry(.08,8,6).translate(0,1.24,D/2+.22),'#e0102e'));
 // drivor längs väggarna
 r.push(...[[-2,D/2+.2,1.3],[2.3,D/2+.1,1.1],[-W/2,-.6,1.4],[W/2,.4,1.5],[0,-D/2,2.2]].map(([x,z,s])=>tint(new THREE.SphereGeometry(s,12,6,0,TAU,0,Math.PI/2).scale(1,.38,.7).translate(x,-.05,z),sno)));
 const L=HUS.map(([x,z,c,l],i)=>{const n=led.near(x,z),h=Math.atan2(n.px-x,n.pz+(i<2?3:0)-z),y=led.mark(x,z).mark-.15;return{x,z,y,s:1,r:h,c,l}});st.husen=L.map((q,i)=>({...q,h:q.r,i,k:0}));
 inst(st,[{geometry:jo(v),material:vagg}],L,{r:200});inst(st,[{geometry:jo(r),material:vagg}],L.map(({c,...q})=>q),{r:200});
 for(const q of L)st.hinder.push({x:q.x,z:q.z,y:q.y,r:3.3,h:6});
 // fönstren: tre sorters bild, och varje hus har sin egen styrka på ljuset
 const F=[[-1.72,1.72,D/2+.06,0],[1.72,1.72,D/2+.06,0],[W/2+.04,1.72,.2,1],[-W/2-.04,1.72,-.2,-1]],G=[[],[],[]];L.forEach((q,i)=>F.forEach(([x,y,z,v],j)=>G[(i+j*2)%3].push({i,x,y,z,v})));const O=new THREE.Object3D(),pg=new THREE.PlaneGeometry(1.2,1.2);st.fonster=G.map((l,k)=>{const m=new THREE.InstancedMesh(pg,new THREE.MeshBasicMaterial({map:rutaBild(k)}),l.length);l.forEach((f,j)=>{const q=L[f.i],s=Math.sin(q.r),c=Math.cos(q.r);O.position.set(q.x+c*f.x+s*f.z,q.y+f.y,q.z-s*f.x+c*f.z);O.rotation.set(0,q.r+f.v*Math.PI/2,0);O.updateMatrix();m.setMatrixAt(j,O.matrix);m.setColorAt(j,FK.setRGB(...SLACKT))});m.renderOrder=1;m.computeBoundingSphere();root.add(m);return{m,l}});
 // när ett hus vaknar faller ljuset ut på snön framför dörren
 for(const q of st.husen){const s=Math.sin(q.h),c=Math.cos(q.h);Y.pol.push(q.pol={x:q.x+s*4.6,z:q.z+c*4.6,r0:5,tand:0,k:0,m:0,fl:0,utan:1})}}
const FK=new THREE.Color(),SLACKT=[.045,.07,.13],VARMT=[1.55,1.25,.85];
export function tandHus(st,q,on){if(!!q.pol.tand===on)return;q.pol.tand=on?1:0;q.fl=on?1:0}
export function husSteg(st,dt){for(const q of st.husen){const k=q.pol.k,f=k+(q.fl=(q.fl||0)*(1-Math.min(1,dt*3)))*k*.7;if(Math.abs(f-(q.vis??-1))>.004){q.vis=f;for(const{m,l}of st.fonster){let n=0;l.forEach((w,j)=>{if(w.i===q.i){m.setColorAt(j,FK.setRGB(...SLACKT.map((s,a)=>s+(VARMT[a]-s)*f)));n=1}});if(n)m.instanceColor.needsUpdate=true}}
  if(k>.6&&R()<dt*3&&(st.narast=st.narmast(q,st.egna)[1])<45){const s=Math.sin(q.h),c=Math.cos(q.h);st.P.add(st.C.x+q.x+c*1.45-s*.5,st.C.y+q.y+6.3,st.C.z+q.z-s*1.45-c*.5,.3,1.1,.2,2.6,.45,.55,.60,.72,.35,1,-.3)}}}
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
  const y0=ya-1,x0=D.slott[0],z0=D.slott[1]+14,is=new THREE.MeshPhysicalMaterial({color:0x8fc6f2,roughness:.12,clearcoat:1,emissive:0x2f6fd0,emissiveIntensity:.42}),T=[[0,0,6,30],[-9,-2,4,21],[9,-2,4,23],[-16,1,3.2,14],[16,1,3.2,15],[-4.6,-5,2.6,16],[4.8,-5,2.6,15],[-22,4,3,9],[23,4,3,10]].map(([x,z,r,h],i)=>{const g=mergeGeometries([new THREE.CylinderGeometry(r*.72,r,h,6,1).translate(0,h/2,0),new THREE.ConeGeometry(r*.8,h*.55,6).translate(0,h*1.27,0)]);return g.rotateY(i).translate(x,0,z)}),p=new THREE.Mesh(mergeGeometries(T),is);p.position.set(x0,y0,z0);root.add(p);st.tron={x:x0,y:y0+23,z:z0-3}}
 // granarna, tätare ju längre in i skogen man kommer
 {const T={},B=[],sort=['spruce1','spruce2','spruce3','spruce1','pine1'];for(let i=0;i<2800;i++){const s=rnd()*(led.L-16),p=led.at(s),o=1.2+rnd()*13,e=rnd()<.5?-1:1,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),n=led.mark(x,z);if(n.r<.8||n.sd<1.1||n.sd>n.kant-.5||p.g.bro||!ledigt(x,z))continue;const g=s<62?5.6:n.r<3.5?4.4:3.5;if(st.trad.some(q=>(q.x-x)**2+(q.z-z)**2<g*g))continue;const sp=sort[rnd()*sort.length|0],S=.44+rnd()*.24;(T[sp]||(T[sp]=[])).push({x,y:n.mark-.25,z,s:S});st.trad.push({x,z,l:1.5})}for(const n in T)M.make(n)&&inst(st,M.make(n).children,T[n])}
 // den stora granen på torget. Slingorna tänds när hela byn lyser
 {const[x,z]=TORG,y=led.H(x,z),g=M.make('spruce3');g.scale.setScalar(.95);g.position.set(x,y-.2,z);root.add(g);const bb=new THREE.Box3().setFromObject(g),H=bb.max.y-y;st.gran={x,z,y,H,k:0,on:0};st.hinder.push({x,z,y,r:1.5,h:8});const n=150,kl=st.kulor=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,8,6),new THREE.MeshBasicMaterial(),n+1),O_=new THREE.Object3D();const rad=Math.min(bb.max.x-bb.min.x,bb.max.z-bb.min.z)*.5;for(let i=0;i<=n;i++){const u=i/n,a=u*TAU*7.5,r=rad*.80*Math.pow(1-u,.9)+.10;O_.position.set(x+Math.sin(a)*r,y+H*(.16+.82*u),z+Math.cos(a)*r);O_.scale.setScalar(i==n?4.2:1.0+.4*(1-u));O_.updateMatrix();kl.setMatrixAt(i,O_.matrix);kl.setColorAt(i,FK.setRGB(.05,.07,.13))}kl.frustumCulled=false;kl.renderOrder=1;root.add(kl);Y.pol.push(st.gran.pol={x,z,r0:13,tand:0,k:0,m:0,fl:0})}
 // blommor som sover under snön och slår ut där det tinar
 {const B=[],bg=(()=>{const l=[tint(new THREE.CylinderGeometry(.018,.022,.42,5).translate(0,.21,0),'#3f9a34'),tint(new THREE.SphereGeometry(.075,8,6).translate(0,.44,0),'#ffc21a')];for(let i=0;i<5;i++){const a=i/5*TAU;l.push(tint(new THREE.SphereGeometry(.10,7,5).scale(1,.4,1).translate(Math.cos(a)*.13,.43,Math.sin(a)*.13),'#ffffff'))}return mergeGeometries(l)})(),C=['#ff5fae','#ffc21a','#4fc3ff','#ffffff','#b57bff'];
  for(const l of L)for(let i=0;i<(l.kung?0:34);i++){const a=rnd()*TAU,d=1.1+Math.sqrt(rnd())*l.r0*.62,x=l.x+Math.sin(a)*d,z=l.z+Math.cos(a)*d,n=led.mark(x,z);if(n.sd>n.kant-.8||n.d<1.5||HUS.some(h=>Math.hypot(h[0]-x,h[1]-z)<3.6))continue;B.push({x,y:n.mark-.02+(n.sd>.2?.2:0),z,s:1+rnd()*.8,c:C[rnd()*5|0]})}
  inst(st,[{geometry:bg,material:vidLjus(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,emissive:0xffffff,emissiveIntensity:.05}),st,'float up=smoothstep(.42,.70,lj.g+.12*sin(rot.x*9.+rot.z*7.));transformed*=up*(1.+.22*sin(up*3.14));transformed.x+=.05*sin(time*1.6+rot.x)*position.y;transformed.y-=(1.-up)*.3;vL=lj.r;','blom')}],B,{skugga:false,r:60})}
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
 constructor(w){this.w=w;const c=w.bur[0].char,d=w.annan,f=w.husen[6],s=Math.sin(f.h),k=Math.cos(f.h),fx=f.x+k*1.72,fz=f.z-s*1.72/* fönstret vid sidan av dörren */,K=this.K={x:fx+s*3.75,z:fz+k*3.75};/* han är för liten för att nå upp, så han har rullat ihop en snöboll att stå på */K.y=f.y+.78;{const b=w.bollar[0],g=this.pall=new THREE.Mesh(b.o.geometry,b.o.material),y=w.led.mark(K.x,K.z).mark-.2,h=(K.y-y)/2+.06;g.scale.set(h*1.0+.35,h,h*1.0+.35);g.position.set(K.x,y+h,K.z);g.castShadow=g.receiveShadow=true;w.root.add(g)}/* byn som den var innan kungen kom: inga murar, stjärnor, paket eller teckningar */this.gomt=[w.sM,...w.murar.map(q=>q.o),...w.paket.map(q=>q.o),...w.teck.map(q=>q.o||q.g),...w.guldet.map(q=>q.o),...w.gummi.flatMap(q=>[q.o,q.p]),...w.plat.map(q=>q.o),...w.mon.map(m=>m.o)].filter(o=>o&&o.visible);for(const o of this.gomt)o.visible=false;const[tx,tz]=TORG;
  this.k=[c,d].filter(v=>v!=null).map((c,i)=>{const x=tx+(i?1.9:-1.7),z=tz-3.6+i*.3,g={char:c,x,z,y:w.led.H(x,z),h:Math.PI+(i?-.35:.35),van:1,f:i?loper(w.M,c):w.bur[0].f,dans:1};if(i)w.root.add(g.f.g);g.f.gun.visible=false;return g});this.f0=w.bur[0].f.g.scale.x;w.bur[0].o.g.visible=false;
  const a=this.k[0],b=this.k[1]||a;this.roller={opsis:a,missan:b,par:{get x(){return(a.x+b.x)/2},get y(){return a.y},get z(){return(a.z+b.z)/2},h:Math.PI},torg:{x:tx,y:w.led.H(tx,tz),z:tz,h:Math.PI},fonster:{x:fx+s*2.3,y:f.y+1.7,z:fz+k*2.3,h:f.h},start:{x:0,y:w.led.H(0,6),z:6,h:Math.PI}};
  for(const l of w.lyktor.l){l.tand0=l.tand;l.tand=1;l.k=l.m=1}for(const q of w.husen){q.pol.tand=1;q.pol.k=1}Object.assign(w.gran,{on:1,k:1.3});Object.assign(w.gran.pol,{tand:1,k:1,m:1});w.lyktor.mala();
  const u=w.kung;Object.assign(u,{x:K.x,y:K.y,z:K.z,h:f.h+Math.PI,s:LITEN,liten:1,vx:null,pts:[]});u.byt('vila');u.vila=99;u.u.fig.spela('langta');u.u.m.userData.elak.value=0;this.farg=1}
 steg(dt){const w=this.w,t=w.t,k=w.kung;if(this.vrid!=null)k.h+=(this.vrid-k.h)*Math.min(1,dt*2.6);for(const o of this.gomt)o.visible=false;if(this.farg>0||k.vx){this.farg=k.vx||k.liten>0?k.liten:0;const c=FK.set(w.kf).lerp(GRON,this.farg);k.u.m.color.copy(c);k.u.m.emissive.copy(c)}
  for(const g of this.k){const f=g.f;f.akt=g.is?'radd':g.dans?(g===this.k[0]?'dansa':'dansa2'):'rygga';if(g.tar){/* kungen bär dem under armarna när han flyger */g.x+=(k.x+(g===this.k[0]?-2.4:2.4)-g.x)*Math.min(1,dt*7);g.z+=(k.z-g.z)*Math.min(1,dt*7);g.y+=(k.y+1.6-g.y)*Math.min(1,dt*9)}f.g.visible=true;f.g.position.set(g.x,g.y+(g.is?.32:0),g.z);if(!g.is){const m=g.dans?g.h:Math.atan2(k.x-g.x,k.z-g.z);g.h+=ang(m-g.h)*Math.min(1,dt*7)}f.g.rotation.y=g.h;if(!g.is||g.iT<.5)f.update(dt,0,false,false,0);f.gun.visible=false;
   if(g.is){g.iT+=dt;const q=Math.min(1,g.iT/.55),s=q<1?1-Math.pow(1-q,3)*1.0:1+.05*Math.sin((g.iT-.55)*22)*Math.exp(-(g.iT-.55)*6);g.is.position.set(g.x,g.y,g.z);g.is.scale.setScalar(Math.max(.01,s));g.o.is.steg(dt,t)}}
  const L=this.los;if(L){L.t+=dt;const p=w.egna[0],u=sm(1.4,3.0,L.t);L.x=L.x0+(p.x-L.x0)*u*.6+Math.sin(L.t*2.1)*.35;L.z=L.z0+(4.5-L.z0)*u+Math.cos(L.t*1.7)*.35;L.y=w.led.H(L.x,L.z)+.25+1.7*sm(.6,1.8,L.t)+.15*Math.sin(L.t*5);L.s=Math.min(1,L.t*2.5);w.lyktor.los=L;if(R()<.6)w.P.add(w.C.x+L.x,w.C.y+L.y,w.C.z+L.z,(R()-.5)*.8,.2,(R()-.5)*.8,.8,.14,2.4,1.5,.5,1,2,1)}}
 blas(l,d){const w=this.w;w.senare(d,()=>w.lyktor.slack(l))}
 visaAllt(){for(const o of this.gomt)o.visible=true;this.gomt=[]}
 slut(){const w=this.w,b=w.bur[0];this.visaAllt();w.root.remove(this.pall);for(const l of w.lyktor.l){l.tand=l.tand0;l.k=l.m=l.tand}for(const q of w.husen){q.pol.tand=0;q.pol.k=0}Object.assign(w.gran,{on:0,k:.01});Object.assign(w.gran.pol,{tand:0,k:0,m:0});w.lyktor.mala();w.lyktor.los=null;for(const g of this.k){if(g.is)w.root.remove(g.is);g.f.akt=null;if(g.f!==b.f)w.root.remove(g.f.g)}b.f.g.position.set(b.x,b.y+.32,b.z);b.f.g.scale.setScalar(this.f0);b.o.g.visible=true;w.vantar=[];w.ljus=w.ljusM=1;
  const k=w.kung;k.s=2.2;k.liten=0;k.vx=null;k.o.visible=true;k.u.m.color.set(w.kf);k.u.m.emissive.set(w.kf);k.tillTronen()}}
export const VINTERVERB={
 // han vänder sig om mot torget, suger i sig snö och blir stor
 bort(f){f.w.oppn.vrid=f.w.kung.h+1.05},
 vand(f){const w=f.w,k=w.kung,g=w.gran;w.oppn.vrid=null;k.h=Math.atan2(g.x-k.x,g.z-k.z)},
 svall(f){f.w.kung.sval(2.2,2.2)},
 fram(f){const w=f.w,k=w.kung,g=w.oppn.k[0],x=g.x-1,z=g.z-9;k.vq=6;Object.assign(k,{fx:k.x,fy:k.y,fz:k.z,tx:x,tz:z,ty:w.led.H(x,z),tt:.9,hh:7,pts:[]});k.stanna=true;k.byt('fly');sfx.boing({g:.6,r:.7})},
 // han drar in luft och blåser: vinden går genom byn och tar lyktorna i tur och ordning
 blas(f){const w=f.w,k=w.kung,o=w.oppn,g=w.gran;k.byt('arg');k.vq=7;sfx.toss({g:.9,r:.35});sfx.boost({g:.5});const D=q=>Math.hypot(q.x-k.x,q.z-k.z);for(const l of w.lyktor.l)if(!l.start&&!l.kung)w.senare(f.hoppad?0:D(l)*.055,()=>w.lyktor.slack(l));for(const q of w.husen)w.senare(D(q)*.06,()=>{tandHus(w,q,false);sfx.thud(.12)});w.senare(D(g)*.055,()=>{g.on=0;g.pol.tand=0});
  for(let i=0;i<90;i++)w.senare(R()*1.3,()=>{const a=Math.atan2(g.x-k.x,g.z-k.z)+(R()-.5)*1.5,v=16+R()*14;w.P.add(w.C.x+k.x,w.C.y+k.y+2.6+R(),w.C.z+k.z,Math.sin(a)*v,1+R()*3,Math.cos(a)*v,1.2+R()*.8,.35+R()*.4,.85,.93,1.15,.7,1,1)})},
 radda(f){for(const g of f.w.oppn.k)g.dans=0},
 // isen växer upp runt dem
 frys(f,i){const w=f.w,g=w.oppn.k[i];if(!g)return;g.dans=0;g.is=(o=>{o.p.visible=false;w.root.add(o.g);g.o=o;return o.g})(isbur(w,g.x,g.y,g.z));g.iT=0;w.bst(g.x,g.y+1.4,g.z,50,9,[[.7,.95,1.4],[1,1.05,1.3]],.4,1,6);sfx.wood({g:.6,r:1.6});say(g.char,'aj',{g:.7})},
 dagen(f){f.w.oppn.visaAllt()},
 ta(f){for(const g of f.w.oppn.k)g.tar=1},
 ivag(f){const w=f.w,k=w.kung;k.pts=[];k.stanna=false;const t=w.tron;k.ivag([])},
 gnista(f){const w=f.w;w.oppn.los={t:0,x0:.8,z0:9,x:.8,y:0,z:9,s:0}},
 // slutet: han kikar fram bakom sin lykta, blåser ut den och flyr över isen
 kika(f){const w=f.w,l=f.roller.l,k=w.kung,p=w.egna[0];k.pts=[];k.stanna=false;const x=l.x+2.6,z=l.z+3.4;k.stall(x,z);k.h=Math.atan2(l.x-x,l.z-z);k.byt('vila');k.vila=99;k.u.fig.spela('langta');k.u.m.userData.elak.value=0},
 slack(f){const w=f.w,k=w.kung;k.byt('arg');k.vq=7;sfx.toss({g:.9,r:.4});w.lyktor.slack(f.roller.l)},
 tand(f){const l=f.roller.l;if(!l.tand)f.w.lyktor.tand(l,null,false)},
 stallJag(f){const w=f.w,l=f.roller.l;w.sp.forEach((p,i)=>{p.x=l.x-1.7-(i?1.6:0);p.z=l.z-1.9-i*.6;p.y=w.led.H(p.x,p.z);p.vx=p.vz=p.vy=0;p.h=Math.atan2(l.x-p.x,l.z-p.z);p.luft=false});w.van.forEach((v,i)=>{v.x=l.x+1.9;v.z=l.z-2.4;v.y=w.led.H(v.x,v.z);v.h=Math.atan2(l.x-v.x,l.z-v.z)})},
 mjau(f){const w=f.w;if(w.annan!=null&&!f.hoppad){say(w.annan,'aj',{g:.3});w.senare(.8,()=>say(w.annan,'hej',{g:.22}))}}};
