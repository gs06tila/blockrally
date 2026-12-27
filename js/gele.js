// Kung Gelé: figurerna hoppar ur bilarna, springer runt på hans svävande ö ovanför banan och tar tillbaka stjärnorna
// med spelets egna prylar. En eller två spelare på samma skärm. Ingen kan förlora, bara bli kladdig en stund.
import * as THREE from 'three';
import * as OPS from './opsis.js';
import * as T from './track.js';
import {sfx,say,song} from './audio.js';
import {CAST} from './models.js';
import {starGeo} from './prylar.js';
import {trail} from './present.js';
import {uni} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const R=Math.random,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),V3=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
const rgb=(h,k=1)=>{const c=new THREE.Color(h);return[c.r*k,c.g*k,c.b*k]};
export const ORAD=27;
// en ö per värld: plats, mark, träd, monsterfärger och tyngdkraft
export const OAR={
 skog:{c:[6,52,-34],mark:['grass',3.2,[2.1,2.6,1.25]],trad:['oak1','birch1','spruce1'],gel:['#ff3f9e','#22a7ff','#ff9a1a'],g:24},
 vinter:{c:[0,58,-30],mark:['snow',5,[1.05,1.08,1.15]],trad:['spruce1','spruce2','pine1'],gel:['#ff3355','#a04dff','#ffb300'],g:24},
 vulkan:{c:[6,50,-62],mark:['slate',7,[3.0,1.75,1.7]],trad:['palm1','palm2','palm1'],gel:['#18c8ff','#ffd21a','#ff4fd0'],g:24},
 oken:{c:[4,56,-34],mark:['sand',4,[1.35,.92,.66]],trad:['palm1','palm2','palm2'],gel:['#12bfff','#ff3f9e','#8b5cff'],g:24},
 rymd:{c:[6,54,-34],mark:['slate',7,[1.7,1.5,3.2]],trad:[],gel:['#ff4fd0','#3fffc0','#ffb400'],g:11.5}};
export const KRAFT={pie:9,bubbles:9,fireworks:7,giant:0,shield:0,chicken:0,horn:0};

// ---------- gelé ----------
const geoC={};
const tint=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),q=rgb(c);for(let i=0;i<n;i++)a.set(q,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
function blob(n=14,pw=3.4){const k=n+'_'+pw;if(geoC[k])return geoC[k];const g=new THREE.BoxGeometry(2,2,2,n,n,n),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=Math.pow(Math.abs(x)**pw+Math.abs(y)**pw+Math.abs(z)**pw,1/pw);x/=l;y/=l;z/=l;const b=1.08-.16*y;p.setXYZ(i,x*b,y+1,z*b)}
 // mjuka normaler även över lådans sömmar
 g.computeVertexNormals();const N=g.attributes.normal,m=new Map();for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*500)).join();(m.get(q)||m.set(q,[]).get(q)).push(i)}for(const l of m.values()){const s=V3(0,0,0);for(const i of l)s.add(V3(N.getX(i),N.getY(i),N.getZ(i)));s.normalize();for(const i of l)N.setXYZ(i,s.x,s.y,s.z)}return geoC[k]=g}
export function gelMat(c,o={}){const m=new THREE.MeshPhysicalMaterial({color:c,roughness:.10,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.5,transparent:true,opacity:.90,emissive:c,emissiveIntensity:.20,...o});
 m.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.vertexShader='uniform float time;varying float vGy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGy=position.y;transformed+=normal*(.035*sin(position.y*5.+time*7.+position.x*3.)+.02*sin(position.z*7.-time*9.));');
  s.fragmentShader='varying float vGy;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat fr=1.-abs(dot(normalize(normal),normalize(vViewPosition)));vec3 gc=diffuseColor.rgb;totalEmissiveRadiance+=(gc*1.1+.10)*pow(fr,2.2)*.95+gc*.30*smoothstep(.9,.0,vGy);diffuseColor.a=mix(diffuseColor.a,1.,pow(fr,1.5));')};m.customProgramCacheKey=()=>'gele';return m}
let faceM=null,faces={};const FM=()=>faceM||(faceM=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.22,clearcoat:1}));
// ansikten: 0 glad, 1 arg, 2 guld, 3 kung
function face(M,k){if(faces[k])return faces[k];const L=[],S=(r,x,y,z,c,sx=1,sy=1,sz=1)=>L.push(tint(new THREE.SphereGeometry(r,18,14).scale(sx,sy,sz).translate(x,y,z),c));const e=k==3?.30:.31;
 for(const s of[-1,1]){S(e,s*.42,1.28,.90,'#ffffff',1,1.15,.5);S(e*.56,s*.37,1.24,1.045,'#10131c',1,1.15,.45);S(e*.20,s*.37+.08,1.37,1.16,'#ffffff');if(k==1||k==3)L.push(tint(new THREE.BoxGeometry(.52,.13,.16).rotateZ(s*.42).translate(s*.42,1.68,1.0),'#14202a'))}
 if(k==1){L.push(tint(new THREE.TorusGeometry(.20,.055,8,18,Math.PI).translate(0,.62,1.10),'#14202a'))}
 else if(k==3){S(.40,0,.70,.93,'#3a0713',1.25,.62,.42);for(const x of[-.26,0,.26])L.push(tint(new THREE.BoxGeometry(.17,.15,.10).translate(x,.86,1.10),'#ffffff'));S(.2,0,.55,1.03,'#ff5a7a',1.1,.5,.4)}
 else{S(.23,0,.76,1.0,'#3a0713',1,.8,.35);S(.12,0,.67,1.06,'#ff5a7a',1.1,.6,.35)}
 return faces[k]=mergeGeometries(L)}
let crownG=null;function crown(M){if(!crownG){const L=[];L.push(tint(new THREE.CylinderGeometry(.62,.56,.30,32,1,true),'#ffb21e'),tint(new THREE.CylinderGeometry(.60,.60,.04,32).translate(0,-.12,0),'#a3122a'),tint(new THREE.TorusGeometry(.58,.06,8,36).rotateX(Math.PI/2).translate(0,-.14,0),'#ffc94a'));for(let i=0;i<7;i++){const a=i/7*TAU,x=Math.sin(a)*.62,z=Math.cos(a)*.62;L.push(tint(new THREE.ConeGeometry(.19,.52,10).translate(x,.36,z),'#ffb21e'),tint(new THREE.SphereGeometry(.085,12,10).translate(x,.66,z),['#ff2f55','#29b6ff','#ffffff'][i%3]),tint(new THREE.SphereGeometry(.075,10,8).translate(x*1.04,.02,z*1.04),['#29b6ff','#ff2f55'][i%2]))}crownG=mergeGeometries(L)}
 const m=new THREE.Mesh(crownG,new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.75,roughness:.2,clearcoat:1,side:THREE.DoubleSide,emissive:0xff9a00,emissiveIntensity:.12}));m.castShadow=true;return m}
export function monster(M,c,k=0){const g=new THREE.Group(),m=gelMat(c),b=new THREE.Mesh(blob(k==3?20:12),m),f=new THREE.Mesh(face(M,k),FM());b.castShadow=true;b.renderOrder=1;f.renderOrder=2;g.add(b,f);g.userData={m,b,f};if(k==3){const q=crown(M);q.position.set(0,2.08,0);q.rotation.z=.10;q.scale.setScalar(1.12);g.add(q);g.userData.crown=q}return g}
export const kung=M=>monster(M,'#35e020',3);

// ---------- figurerna till fots ----------
function blaster(col){const g=new THREE.Group(),L=[],a=(q,c)=>L.push(tint(q,c));a(new THREE.CylinderGeometry(.13,.15,.62,20).rotateX(Math.PI/2).translate(0,0,.30),col);a(new THREE.CylinderGeometry(.215,.15,.20,20).rotateX(Math.PI/2).translate(0,0,.66),'#ffc21a');a(new THREE.CylinderGeometry(.13,.13,.03,20).rotateX(Math.PI/2).translate(0,0,.765),'#1a1a22');a(new THREE.TorusGeometry(.15,.035,8,20).translate(0,0,.18),'#ffffff');a(new THREE.SphereGeometry(.21,18,14).translate(0,.13,-.02),'#ffffff');a(new THREE.BoxGeometry(.10,.24,.13).rotateX(.25).translate(0,-.18,.02),'#1d3b57');return[g,L]}
export function loper(M,ci){const c=CAST[ci],g=new THREE.Group(),r=new THREE.Group();g.add(r);const[bg,bl]=blaster(c.color),bm=new THREE.Mesh(mergeGeometries(bl),FM());bm.castShadow=true;bg.add(bm);let ph=0,rk=0;const ud={g,ci,gun:bg,skjut(){rk=1}};const lp=(a,b,k)=>a+(b-a)*k;
 if(c.id=='L'){const A=M.L('glad',c.hat),B=M.L('blink',c.hat);r.add(A,B);r.scale.setScalar(1.12);bg.position.set(-.52,.62,.12);bg.scale.setScalar(1.15);r.add(bg);let t=0,lean=0;
  ud.update=(dt,v,air,glad,vy)=>{t+=dt;ph+=dt*(4+v*1.15);rk*=1-Math.min(1,dt*9);const k=Math.min(1,v/5),s=Math.abs(Math.sin(ph)),h=air?0:k*s*.34+(glad?Math.abs(Math.sin(t*7))*.5:0),q=air?cl(vy*.02,-.12,.16):k*(s-.55)*.16+(1-k)*Math.sin(t*3)*.025;lean=lp(lean,k*.20,Math.min(1,dt*8));r.position.y=h;r.scale.set(1.12*(1-q*.6),1.12*(1+q),1.12*(1-q*.6));r.rotation.set(lean,glad?t*5:0,air?0:Math.sin(ph)*.10*k);bg.position.z=.12-rk*.28;const bi=t%4.3<.14;A.visible=!bi;B.visible=bi;for(const o of[A,B])if(o.userData.blade)o.userData.blade.rotation.y=t*(8+v*3)};return ud}
 if(c.id=='opsis'){const q=M.cat(.064),mo={...OPS.REST_MOTION},P=OPS.POSES;r.add(q.g);q.cat.snap('stand');q.quality(10);bg.scale.setScalar(1.25);bg.position.set(0,1.28,-.25);r.add(bg);let t=0,gait=0,w=0;
  ud.quality=k=>q.quality(k);ud.update=(dt,v,air,glad)=>{t+=dt;const k=Math.min(1,v/4);w=lp(w,k,Math.min(1,dt*10));gait=(gait+dt*(.4+v*.24))%1;rk*=1-Math.min(1,dt*9);mo.time=t;mo.walk=w;mo.gait=gait;mo.tailWag=glad?1:.4;mo.blink=t%3.7<.15?.1:1;q.cat.blend({...P.stand,smile:1,mouth:glad||rk>.3?.8:.1,eyes:1,earX:-Math.min(.3,v*.03),tailX:.55+w*.2},Math.min(dt,.05));q.cat.apply(mo,0);q.wind(0,.03,-w*.25);r.position.y=air?.05:w*Math.abs(Math.sin(gait*TAU))*.09+(glad?Math.abs(Math.sin(t*7))*.5:0);r.rotation.set(air?-.12:0,glad?t*5:0,0);bg.position.z=-.25-rk*.22};return ud}
 const S=1.32,hip=.62;r.scale.setScalar(S);const tor=new THREE.Group();tor.position.y=hip;r.add(tor);tor.add(M.make(c.id+'_torso'));const head=M.make(c.id+'_head');head.position.set(0,.84,.02);tor.add(head);const arm=[],leg=[];for(const s of[-1,1]){const a=M.make(c.id+'_arm');a.position.set(s*.27,.44,0);a.rotation.order='ZXY';tor.add(a);arm.push(a);const l=M.make(c.id+'_leg');l.position.set(s*.12,hip-.13,0);r.add(l);leg.push(l)}bg.position.set(-.27,.40,.36);tor.add(bg);bg.scale.setScalar(.95);let t=0,w=0;
 ud.update=(dt,v,air,glad)=>{t+=dt;const k=Math.min(1,v/5);w=lp(w,k,Math.min(1,dt*10));ph+=dt*(3+v*1.25);rk*=1-Math.min(1,dt*9);const s=Math.sin(ph);r.position.y=(air?0:Math.abs(Math.cos(ph))*.10*w)+(glad?Math.abs(Math.sin(t*7))*.55:0);r.rotation.y=glad?t*5:0;tor.rotation.set(.20*w+(air?-.1:0),s*.14*w,s*.05*w);tor.position.y=hip+(1-w)*Math.sin(t*2.6)*.012;head.rotation.set(-.14*w,-s*.10*w,(1-w)*Math.sin(t*1.7)*.08);
  if(glad){arm[0].rotation.set(0,0,-2.6);arm[1].rotation.set(0,0,2.6)}else{arm[0].rotation.set(-1.45+rk*.35,0,.05);arm[1].rotation.set(air?-2.4:s*1.1*w,0,air?.5:.14)}
  leg[0].rotation.x=air?-.7:s*1.05*w;leg[1].rotation.x=air?.5:-s*1.05*w;bg.position.z=.36-rk*.20;bg.visible=!glad};return ud}

// ---------- ön ----------
function island(st){const{M,tx,O,own}=st,root=st.root,A=ORAD,jm=st.jm;const tex=O.mark[0];
 // ovansidan
 {const P=[],C=[],U=[],I=[],nr=26,na=96;for(let i=0;i<=nr;i++)for(let j=0;j<=na;j++){const a=j/na*TAU,wv=1+.035*Math.sin(a*5+1)+.025*Math.sin(a*11),r=i/nr*(A+2.2)*(i==nr?wv:1+(wv-1)*(i/nr)**3),x=Math.cos(a)*r,z=Math.sin(a)*r,e=cl((r-A-.4)/1.8,0,1);P.push(x,-e*e*.9,z);U.push(x/O.mark[1],z/O.mark[1]);C.push(r/A,0,0)}
  for(let i=0;i<nr;i++)for(let j=0;j<na;j++){const a=i*(na+1)+j,b=a+na+1;I.push(a,a+1,b,a+1,b+1,b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({map:tx[tex],normalMap:tx[tex+'N'],roughness:.88,color:new THREE.Color(...O.mark[2]),normalScale:new THREE.Vector2(.9,.9)});
  // geléfläckar som glänser och pulserar i marken, och en tydlig ring där kungen landar
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uni.time,gA:{value:new THREE.Color(O.gel[0])},gB:{value:new THREE.Color('#35e020')},nz:{value:tx.forest},ma:st.ma});s.vertexShader='varying vec2 vXZ;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvXZ=position.xz;');
   s.fragmentShader='uniform float time;uniform vec3 gA,gB;uniform vec4 ma;uniform sampler2D nz;varying vec2 vXZ;float goo=0.;vec3 gcol;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    float n1=texture2D(nz,vXZ/61.).g,n2=texture2D(nz,vXZ.yx/23.+.4).g;float rr=length(vXZ);diffuseColor.rgb*=.72+.9*n1;
    float w1=sin(vXZ.x*.31+1.3)*sin(vXZ.y*.27-.6)+.55*sin(vXZ.x*.63+vXZ.y*.41)+(n2-.3)*1.1;goo=smoothstep(.98,1.06,w1)+smoothstep(${(A-1.7).toFixed(1)},${(A-.9).toFixed(1)},rr+1.1*sin(atan(vXZ.y,vXZ.x)*13.)*.6);goo=clamp(goo,0.,1.);
    gcol=mix(gA,gB,smoothstep(-6.,14.,vXZ.y+vXZ.x*.3));diffuseColor.rgb=mix(diffuseColor.rgb,gcol*.75,goo*.93);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.88,.07,goo);').replace('#include <normal_fragment_maps>','vec3 gn0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,gn0,goo*.93));')
   .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=gcol*goo*(.20+.07*sin(time*2.+vXZ.x*.4+vXZ.y*.3));if(ma.w>0.){float q=length(vXZ-ma.xy)/ma.z;totalEmissiveRadiance+=vec3(1.7,.25,.12)*ma.w*(smoothstep(1.,.96,q)*smoothstep(.80,.90,q)+step(q,.86)*.16);}`)};m.customProgramCacheKey=()=>'oyta'+tex;
  const me=new THREE.Mesh(g,m);me.receiveShadow=true;root.add(me)}
 // berget under, med gelé som rinner över kanten
 {const pts=[[A+2.2,-.88],[A+1.7,-2.4],[A-2,-5.5],[A-8,-10],[A-15,-16],[A-21,-22],[1,-28],[0,-29]],g=new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),64),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x),k=y<-1?1+.16*Math.sin(a*7+y*.4)+.10*Math.sin(a*13-y*.7):1+.035*Math.sin(a*5+1)+.025*Math.sin(a*11);p.setXYZ(i,x*k,y,z*k)}const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*18,p.getY(i)/7);g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({map:tx.cliff,normalMap:tx.cliffN,roughness:.95,side:THREE.DoubleSide,color:new THREE.Color(1.5,1.35,1.3)});root.add(new THREE.Mesh(g,m));
  const n=54,dg=new THREE.SphereGeometry(1,14,12),im=new THREE.InstancedMesh(dg,jm[0],n),o=new THREE.Object3D();for(let i=0;i<n;i++){const a=i/n*TAU+R()*.08,r=A+1.8+R()*.4,h=1.0+R()*R()*4.2;o.position.set(Math.cos(a)*r,-.5-h*.5,Math.sin(a)*r);o.scale.set(.75+R()*.55,h,.55+R()*.3);o.rotation.y=-a+Math.PI/2;o.updateMatrix();im.setMatrixAt(i,o.matrix)}root.add(im)}
 // staket av polkagrisstolpar med geléklot runt kanten
 {const n=44,o=new THREE.Object3D(),cg=new THREE.CylinderGeometry(.13,.15,1.15,12,8);{const p=cg.attributes.position,c=[];for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),w=Math.sin(a+p.getY(i)*9)>0;c.push(...(w?[1,1,1]:rgb('#e8203f')))}cg.setAttribute('color',new THREE.Float32BufferAttribute(c,3))}const a=new THREE.InstancedMesh(cg,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.25,clearcoat:1}),n),b=new THREE.InstancedMesh(new THREE.SphereGeometry(.27,18,14),new THREE.MeshPhysicalMaterial({roughness:.12,clearcoat:1,emissive:0xffffff,emissiveIntensity:.06}),n),col=new THREE.Color();
  for(let i=0;i<n;i++){const q=(i+.5)/n*TAU;o.position.set(Math.cos(q)*(A+.55),.45,Math.sin(q)*(A+.55));o.updateMatrix();a.setMatrixAt(i,o.matrix);o.position.y=1.18;o.updateMatrix();b.setMatrixAt(i,o.matrix);b.setColorAt(i,col.set(['#ff3f9e','#ffc21a','#22c7ff','#5fe03a','#a55bff'][i%5]))}a.castShadow=b.castShadow=true;root.add(a,b)}
 // träd, stenar och lådor från banornas värld
 const put=(n,x,z,s=1,r=R()*6,y=0)=>{const o=M.make(n);o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=r;root.add(o);return o},hin=(x,z,r,h=9)=>st.hinder.push({x,z,r,h});
 O.trad.forEach((n,i)=>{for(const s of[0,1]){const a=[.35,2.85,-.55][i]+(s?Math.PI*(i==1?1.05:.0):0)+(s&&i!=1?-.5-i*.35:0),x=Math.cos(a)*(A-3.2),z=Math.sin(a)*(A-3.2);if(z>12&&Math.abs(x)<13)continue;put(n,x,z,n[0]=='p'&&n[1]=='a'?.85:.62);hin(x,z,.8)}});
 for(let i=0;i<6;i++){const a=i*1.047+.5,x=Math.cos(a)*(11+i%3*4),z=Math.sin(a)*(11+i%2*5)-3;if(z>11||st.gummi.some(q=>Math.hypot(q.x-x,q.z-z)<4))continue;if(i%2){put('crate',x,z,1.15,.3*i);put('crate',x+1.25,z+.2,1.15,.1);if(i==3)put('barrel',x+.6,z+.1,1.1,0,1.16);hin(x+.6,z+.1,1.35,1.2)}else{put('rock'+(1+i%5),x,z,1.1,i,-.2);hin(x,z,1.2,1)}}
 // studsmattor av gelé och små öar med stjärnor
 for(const q of st.gummi){const b=q.o=new THREE.Mesh(blob(12),jm[1]);b.scale.set(1.75,.34,1.75);b.position.set(q.x,0,q.z);b.receiveShadow=true;root.add(b);const p=new THREE.Mesh(new THREE.TorusGeometry(1.95,.17,10,36).rotateX(Math.PI/2),st.vit);p.position.set(q.x,.12,q.z);p.castShadow=true;root.add(p)}
 for(const q of st.plat){const g=new THREE.CylinderGeometry(q.r,q.r*.82,.5,36).translate(0,-.25,0),m=new THREE.Mesh(g,[jm[2],new THREE.MeshStandardMaterial({map:tx[tex],normalMap:tx[tex+'N'],color:new THREE.Color(...O.mark[2]),roughness:.9}),jm[2]]);q.o=new THREE.Group();q.o.position.set(q.x,q.y,q.z);m.castShadow=m.receiveShadow=true;const k=new THREE.Mesh(new THREE.SphereGeometry(q.r*.82,24,12).scale(1,.42,1).translate(0,-.45,0),jm[2]);q.o.add(m,k);root.add(q.o)}
 // slottet: Geléfabriken
 {const g=new THREE.Group();g.position.set(0,0,A-4.6);root.add(g);const tow=(x,z,s,h,m)=>{const b=new THREE.Mesh(blob(14),m);b.scale.set(s,h/2,s);b.position.set(x,0,z);b.castShadow=b.receiveShadow=true;g.add(b);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,t=new THREE.Mesh(blob(12),m);t.scale.setScalar(s*.27);t.position.set(x+Math.cos(a)*s*.72,h*.97,z+Math.sin(a)*s*.72);g.add(t)}return b};
  tow(0,0,3.3,6.6,jm[3]);for(const s of[-1,1]){tow(s*5.7,-.6,1.75,8.6,jm[0]);tow(s*9.0,-2.6,1.35,5.2,jm[1]);const f=new THREE.Mesh(new THREE.ConeGeometry(1.5,2.6,24),st.guld);f.position.set(s*5.7,9.9,-.6);f.castShadow=true;g.add(f)}
  // porten och skylten
  const d=new THREE.Mesh(new THREE.SphereGeometry(1.5,28,18).scale(1,1.45,.25),new THREE.MeshPhysicalMaterial({color:0x2a0a3a,roughness:.3,clearcoat:1,emissive:0x8a1fd0,emissiveIntensity:.35}));d.position.set(0,.6,-3.30);g.add(d);{const f=new THREE.Mesh(new THREE.BoxGeometry(5.6,1.25,.2),st.guld);f.position.set(0,2.95,-3.62);f.castShadow=true;const t=new THREE.Mesh(new THREE.PlaneGeometry(5.3,.98),new THREE.MeshBasicMaterial({map:M.banner(1).map,color:0xe8e8e8}));t.position.set(0,2.95,-3.74);t.rotation.y=Math.PI;g.add(f,t)}
  st.slott=g;hin(0,A-4.6,4.1,6.4);for(const s of[-1,1]){hin(s*5.7,A-5.2,2.2,8);hin(s*9,A-7.2,1.8,5)}}
 // girlander av lyktor mellan tornen och ut mot kanten
 {const L=[],a=V3(0,9,A-5),n=9;for(const e of[[-A+3,3.4,4],[A-3,3.4,4],[-16,3.6,-19],[16,3.6,-19]])for(let i=1;i<n+3;i++){const k=i/(n+3),b=a.clone().lerp(V3(...e),k);b.y-=Math.sin(k*Math.PI)*1.2-2.2*(1-k);if(b.length()>7)L.push(b)}const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.17,12,10),new THREE.MeshBasicMaterial(),L.length),o=new THREE.Object3D(),c=new THREE.Color();L.forEach((p,i)=>{o.position.copy(p);o.updateMatrix();im.setMatrixAt(i,o.matrix);c.set(['#ff4f8f','#ffc83a','#3fc8ff','#7dff5a'][i%4]).multiplyScalar(2.1);im.setColorAt(i,c)});root.add(im)}}

// ---------- striden ----------
export class Strid{
 // sp: [{char,x}] spelare. ui: det som visas på skärmen
 constructor({scene,M,tx,parts,sky,varld,niva=0,sp,ui}){Object.assign(this,{scene,M,tx,P:parts,skyF:sky,ui,niva,varld});const O=this.O=OAR[T.TRACKS[varld].id];this.C=V3(...O.c);const root=this.root=new THREE.Group();root.position.copy(this.C);scene.add(root);this.G=O.g;
  this.t=0;this.tid=0;this.lage='intro';this.vag=-1;this.mon=[];this.skott=[];this.paket=[];this.hons=[];this.ringar=[];this.ko=[];this.hinder=[];this.fart=1;this.pT=6;this.ma={value:new THREE.Vector4(0,0,1,0)};
  this.jm=[O.gel[0],O.gel[1],O.gel[2],'#35e020'].map(c=>gelMat(c));this.vit=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.25,clearcoat:1});this.guld=new THREE.MeshPhysicalMaterial({color:0xffb52e,metalness:1,roughness:.18,clearcoat:1,envMapIntensity:1.7});
  this.gummi=[[-15,2],[15,2],[0,-3]].map(([x,z])=>({x,z,k:0}));this.plat=[[-11.5,4.0,8.5],[11.5,4.0,8.5],[7.5,4.4,-15.5]].map(([x,y,z],i)=>({x,y,z,y0:y,r:2.5,ph:i*2}));
  island(this);
  // stjärnor: de lösa, och de som kungen har tagit
  this.stj=Array.from({length:170},()=>({a:0,t:0}));this.sM=new THREE.InstancedMesh(starGeo(),new THREE.MeshPhysicalMaterial({color:0xffc021,metalness:.35,roughness:.22,clearcoat:1,emissive:0xff9a00,emissiveIntensity:.6}),this.stj.length+46);this.sM.frustumCulled=false;this.sM.castShadow=true;root.add(this.sM);this.byte=46;this.D=new THREE.Object3D();
  // kladd på marken
  this.kl=Array.from({length:34},()=>({t:0}));this.kn=0;{const g=new THREE.CircleGeometry(1,22);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=1;i<p.count;i++){const k=.78+.30*Math.abs(Math.sin(i*2.4));p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}this.kM=new THREE.InstancedMesh(g,new THREE.MeshPhysicalMaterial({roughness:.06,clearcoat:1,transparent:true,opacity:.85,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),this.kl.length);for(let i=0;i<this.kl.length;i++)this.kM.setColorAt(i,new THREE.Color(1,1,1));this.kM.frustumCulled=false;this.kM.receiveShadow=true;root.add(this.kM)}
  // kungen sitter på slottet och skrattar tills det är hans tur
  const k=this.kung={o:kung(M),x:0,y:6.4,z:ORAD-4.6,s:2.05,vy:0,q:0,vq:0,h:Math.PI,kung:1,r:2.3,lage:'tron',t:0,fl:0};k.o.position.set(k.x,k.y,k.z);k.o.rotation.y=Math.PI;root.add(k.o);
  this.sp=sp.map((s,i)=>{const f=loper(M,s.char),n=sp.length,x=n>1?(i?-2.4:2.4):0;root.add(f.g);const sh=new THREE.Mesh(new THREE.SphereGeometry(1.45,28,18),new THREE.MeshPhysicalMaterial({color:0x8fd8ff,transparent:true,opacity:.26,roughness:.02,clearcoat:1,depthWrite:false,emissive:0x2a86d8,emissiveIntensity:.35}));sh.position.y=1.05;sh.visible=false;f.g.add(sh);
   return{i,f,sh,char:s.char,xt:s.x||[0,0,0],x,y:0,z:-13,vx:0,vz:0,vy:0,h:0,yaw:0,v:0,in:{x:0,y:0,skjut:false,bak:false,hopp:false},cd:0,sikt:0,inv:0,stel:0,jatte:0,skold:0,big:1,vapen:null,n:0,stj:0,kombo:0,kT:0,max:0,luft:false,tr:0,fot:0,smal:0}});
  for(const p of this.plat)for(let i=0;i<5;i++){const a=i*1.257;this.stjarna(p.x+Math.cos(a)*1.4,p.y+.9,p.z+Math.sin(a)*1.4,true)}
  this.vagor=this.plan();ui.vag(0,this.vagor.length+1)}
 plan(){const n=this.sp.length,w=this.varld,l=Math.min(6,this.niva),k=a=>Math.round((a+w*.8+l*1.4)*(n>1?1.45:1));return[{n:k(5),t:[1,0,0,0]},{n:k(8),t:[.65,.35,0,0],guld:1},{n:k(10),t:[.5,.28,.22,0],guld:1}]}
 dispose(){this.scene.remove(this.root);this.root.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry&&!this.M.shared.has(o.geometry)&&!Object.values(geoC).includes(o.geometry)&&!Object.values(faces).includes(o.geometry)&&o.geometry!==crownG)o.geometry.dispose()})}
 // ---- hjälp ----
 bst(x,y,z,...a){this.P.burst(this.C.x+x,this.C.y+y,this.C.z+z,...a)}
 fri(x,z,r){const d=Math.hypot(x,z),m=ORAD-.4-r;if(d>m){x*=m/d;z*=m/d}return[x,z]}
 knuff(o,r){for(const h of this.hinder)if(o.y<h.h){const dx=o.x-h.x,dz=o.z-h.z,d=Math.hypot(dx,dz)||.01,m=h.r+r;if(d<m){o.x=h.x+dx/d*m;o.z=h.z+dz/d*m}}[o.x,o.z]=this.fri(o.x,o.z,r)}
 mark(x,z,y){let g=0;for(const p of this.plat)if(y>p.y-.45&&(p.x-x)**2+(p.z-z)**2<(p.r+.2)**2)g=Math.max(g,p.y);for(const h of this.hinder)if(h.h<2&&y>h.h-.4&&(h.x-x)**2+(h.z-z)**2<(h.r+.1)**2)g=Math.max(g,h.h);return g}
 kladd(x,z,s,c){const k=this.kl[this.kn];k.x=x;k.z=z;k.s=s;k.t=9;k.r=R()*6;this.kM.setColorAt(this.kn,new THREE.Color(c).multiplyScalar(.8));this.kM.instanceColor.needsUpdate=true;this.kn=(this.kn+1)%this.kl.length}
 stjarna(x,y,z,still=false,sp=5){let s=this.stj.find(q=>!q.a);if(!s)return;const a=R()*TAU;Object.assign(s,{a:1,x,y,z,vx:still?0:Math.cos(a)*sp*(.4+R()*.6),vz:still?0:Math.sin(a)*sp*(.4+R()*.6),vy:still?0:6+R()*5,t:0,still,ph:R()*6})}
 narmast(o,L=this.sp){let b=null,d=1e9;for(const p of L){const q=(p.x-o.x)**2+(p.z-o.z)**2;if(q<d){d=q;b=p}}return[b,Math.sqrt(d)]}
 mal(){const l=this.mon.filter(m=>m.t>0&&!m.bub);if(this.kung.lage!='tron'&&this.kung.lage!='dod')l.push(this.kung);return l}
 // ---- monster: 0 vanlig, 1 stor som delar sig, 2 kastare, 3 guld, 4 liten ----
 nytt(ty,x,z,fran){const c=ty==3?'#ffc21a':this.O.gel[ty==4?1:ty],s=[.80,1.30,.92,.62,.50][ty],o=monster(this.M,c,ty==2?1:ty==1?1:ty==3?2:0),f=fran||{x:0,y:7.5,z:ORAD-7};if(ty==3){o.userData.m.metalness=.5;o.userData.m.opacity=1}
  const m={o,ty,c,s,r:s*1.05,hp:[2,5,3,3,1][ty],x:f.x,y:f.y,z:f.z,h:Math.PI,fx:f.x,fy:f.y,fz:f.z,tx:x,tz:z,t:-.95,q:0,vq:0,vy:0,hop:.3+R()*.8,luft:false,fl:0,bub:0,liv:ty==3?15:1e9,kast:2+R()*2,ph:R()*6};o.scale.setScalar(s);this.root.add(o);this.mon.push(m);return m}
 skapa(){const v=this.vagor[this.vag],r=R();let ty=0,a=0;for(let i=0;i<3;i++){a+=v.t[i];if(r<a){ty=i;break}}if(v.guld&&this.ko==Math.ceil(v.n/2)){v.guld=0;ty=3;this.ui.alla('GULDMONSTER!','tio')}let x,z,n=0;do{const q=R()*TAU,d=6+R()*13;x=Math.cos(q)*d;z=Math.sin(q)*d-2}while(n++<20&&(this.narmast({x,z})[1]<6||z>13));this.nytt(ty,x,z);const k=this.kung;k.vq=3.2;sfx.plop({g:.7,r:.8})}
 // ---- träff ----
 skada(m,n,p,dx=0,dz=0){if(m.kung){if(m.lage=='tron'||m.lage=='dod')return;m.hp-=n;m.fl=1;m.vq-=2.2;this.ui.kung(Math.max(0,m.hp/m.max));this.bst(m.x,m.y+3,m.z+0,8,7,[rgb('#5cff3a',1.2),rgb('#b8ff8a')],.34,0,12);if(R()<.35)this.stjarna(m.x,m.y+3.5,m.z,false,8);sfx.hit({g:.6,r:.75});if(p)this.kombo(p,.34);if(m.hp<=0)this.kungDor(p);return}
  if(m.dod)return;m.hp-=n;m.fl=1;m.vq-=5;m.kx=dx*5;m.kz=dz*5;sfx.hit({g:.7,r:.95+R()*.2});if(m.hp<=0)this.dor(m,p);else this.bst(m.x,m.y+m.s,m.z,8,5,[rgb(m.c,1.3)],.26,0,10)}
 dor(m,p){if(m.dod)return;m.dod=1;const c=rgb(m.c,1.35),w=[1,1,1];this.bst(m.x,m.y+m.s,m.z,26+m.s*14|0,7+m.s*3,[c,c,rgb(m.c,.8),w],.34+m.s*.16,0,13);this.bst(m.x,m.y+m.s,m.z,10,8,[c],.30,6,6);this.kladd(m.x,m.z,m.s*2.1,m.c);sfx.splat({g:.8});
  const n=[1,2,2,8,1][m.ty];for(let i=0;i<n;i++)this.stjarna(m.x,m.y+m.s,m.z);if(m.ty==1)for(let i=0;i<3;i++){const a=R()*TAU,[x,z]=this.fri(m.x+Math.cos(a)*3,m.z+Math.sin(a)*3,1),q=this.nytt(4,x,z,{x:m.x,y:m.y+1,z:m.z});q.t=-.55}
  if(m.ty==3){this.ui.alla('GULD!','tio');sfx.win()}if(p)this.kombo(p,1)}
 kombo(p,k){p.kT=3.2;const a=Math.floor(p.kombo);p.kombo+=k;const b=Math.floor(p.kombo);p.max=Math.max(p.max,b);if(b==a)return;if(b>1){this.ui.kombo(p.i,b);sfx.star(Math.min(14,b))}if([5,10,20,35].includes(b)){this.ui.ban(p.i,{5:'KLADDIGT!',10:'SUPERKLADD!',20:'MEGAKLADD!',35:'GELÉMÄSTARE!'}[b],'hit');say(p.char,'glad');for(let i=0;i<b/5;i++)this.stjarna(p.x,p.y+2,p.z,false,4);sfx.spark(3)}}
 aj(p,fx,fz){if(p.inv>0||p.jatte>0||this.lage=='vinst'||this.lage=='intro')return;if(p.skold>0){p.skold=0;p.inv=1.2;sfx.shield();return}p.inv=2.4;p.stel=.45;p.kombo=0;p.kT=0;const dx=p.x-fx,dz=p.z-fz,d=Math.hypot(dx,dz)||1;p.vx=dx/d*9;p.vz=dz/d*9;p.vy=7;p.y+=.05;p.luft=true;sfx.boing();say(p.char,'aj');this.ui.aj(p.i);this.bst(p.x,p.y+1,p.z,16,6,[rgb(this.O.gel[0],1.2),rgb('#35e020',1.2)],.3,0,10)}
 // ---- skjuta ----
 eld(p){const bak=p.in.bak,w=p.vapen,ty=w||'snowball';let h=bak?p.yaw+Math.PI:p.v>1?p.h:p.siktH??p.h;if(bak)h=p.h0+Math.PI;
  // hjälper till att sikta på det som är framför
  let b=null,bs=1e9;for(const m of this.mal()){const dx=m.x-p.x,dz=m.z-p.z,d=Math.hypot(dx,dz);if(d>30)continue;const a=Math.abs(ang(Math.atan2(dx,dz)-h));if(a>1.05+(d<6?.5:0))continue;const s=d*(1+a*1.6)*(m.ty==3?.6:1);if(s<bs){bs=s;b=m}}
  if(b)h=Math.atan2(b.x-p.x,b.z-p.z);p.sikt=.38;p.h=h;p.siktH=h;p.f.skjut();const s=Math.sin(h),c=Math.cos(h),x=p.x+s*.9*p.big-c*.35*p.big,z=p.z+c*.9*p.big+s*.35*p.big,y=p.y+1.05*p.big,sk=(mesh,q,o={})=>{const g=this.M.make(mesh);g.scale.setScalar(q);this.root.add(g);const dh=o.dh||0,v=o.v||27;this.skott.push({o:g,ty,x,y,z,vx:Math.sin(h+dh)*v,vz:Math.cos(h+dh)*v,vy:0,v,tg:b,p,l:o.l||1.25,s:q,c:o.c||0,by:ty=='bubbles'?.35:0})};
  if(ty=='snowball'){sk('snowball',.62*p.big);sfx.toss({g:.55,r:1.1});p.cd=.25}else if(ty=='pie'){sk('pie',.95,{v:24});sfx.toss({g:.8});p.cd=.42}else if(ty=='bubbles'){for(const d of[-.16,.16])sk('bubble',.55,{v:16,dh:d,l:1.6});sfx.bubble({g:.6});p.cd=.42}else{for(let i=0;i<3;i++)sk('fw'+i,1.15,{v:23,dh:(i-1)*.32,c:i});sfx.whiz({g:.8});p.cd=.6}
  this.bst(x,y,z,4,3,ty=='snowball'?[[.95,.98,1.05]]:[[1.4,1.1,.4]],.18,0,2);if(w&&--p.n<=0){p.vapen=null;this.ui.vapen(p.i,null)}else if(w)this.ui.vapen(p.i,w,p.n);if(R()<.10)say(p.char,'kasta')}
 skottSteg(dt){this.skott=this.skott.filter(s=>{s.l-=dt;const t=s.tg;if(t&&!t.dod&&t.lage!='dod'){const H=t.kung?2.2:t.s,dx=t.x-s.x,dz=t.z-s.z,dy=t.y+H-s.y,d=Math.hypot(dx,dz)||.1,k=Math.min(1,dt*(s.ty=='fireworks'?6:4.5));s.vx+=(dx/d*s.v-s.vx)*k;s.vz+=(dz/d*s.v-s.vz)*k;s.vy+=(cl(dy/d*s.v,-14,14)-s.vy)*Math.min(1,dt*10)}else s.tg=null;
   s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.o.position.set(s.x,s.y,s.z);const h=Math.atan2(s.vx,s.vz),X=this.C.x+s.x,Y=this.C.y+s.y,Z=this.C.z+s.z;
   if(s.ty=='snowball'){s.o.rotation.set(this.t*14,h,0,'YXZ');if(R()<dt*40)this.P.add(X,Y,Z,0,.3,0,.32,.34,.93,.96,1,.4,0,0)}else if(s.ty=='pie'){s.o.rotation.set(.6,h+this.t*9,0,'YXZ');if(R()<dt*30)this.P.add(X,Y,Z,R()*2-1,R(),R()*2-1,.45,.2,1,.96,.88,.9,0,4)}else if(s.ty=='fireworks'){s.o.rotation.set(0,h,this.t*8,'YXZ');this.P.add(X,Y,Z,R()*2-1,R()*2,R()*2-1,.5,.24,...[[3,1.2,.3],[.6,2,3],[2.4,.6,3]][s.c],1,2,3)}else s.o.scale.setScalar(s.s*(1+.08*Math.sin(this.t*9+s.x)));
   for(const m of this.mal()){const H=m.kung?2.2:m.s,r=m.r+(s.ty=='pie'?.7:s.ty=='bubbles'?.75:.45)*(s.p.big>1.4?1.6:1);if((m.x-s.x)**2+(m.z-s.z)**2<r*r&&Math.abs(m.y+H-s.y)<H+.8){this.small(s,m);this.root.remove(s.o);return false}}
   if(s.l<0||Math.hypot(s.x,s.z)>ORAD+7){if(s.ty=='fireworks')this.small(s,null);this.root.remove(s.o);return false}return true})}
 small(s,m){const vl=Math.hypot(s.vx,s.vz)||1,dx=s.vx/vl,dz=s.vz/vl;if(s.ty=='bubbles'){if(m.kung||m.s>1.2)this.skada(m,1.5,s.p);else{m.bub=1.7;m.bp=s.p;sfx.bubble({g:.7})}return}
  if(s.ty=='snowball'){this.bst(s.x,s.y,s.z,10,5,[[.95,.98,1.1],[.8,.9,1]],.26,0,6);this.skada(m,s.p.big>1.4?3:1,s.p,dx,dz);return}
  const pie=s.ty=='pie',rr=pie?3.6:3.0;if(pie){this.bst(s.x,s.y,s.z,34,9,[[1,.96,.88],[1,.9,.78],[.85,.08,.12]],.42,0,11);this.kladd(s.x,s.z,2.2,'#fff1dc');sfx.splat({g:.9})}else{this.skyF({x:this.C.x+s.x,y:this.C.y+s.y-1,z:this.C.z+s.z,c:s.c});sfx.bang({g:.6})}
  for(const q of this.mal())if(q===m||(q.x-s.x)**2+(q.z-s.z)**2<(rr+q.r)**2)this.skada(q,pie?3:2,s.p,dx,dz)}
 // ---- paket ----
 ge(p){const l=['pie','pie','fireworks','fireworks','bubbles','giant','shield','chicken','horn'].filter(q=>q!=this.sist),k=l[R()*l.length|0];this.sist=k;sfx.pick();this.ui.kraft(p.i,k);say(p.char,'glad',{d:.15});
  if(KRAFT[k]){p.vapen=k;p.n=KRAFT[k];this.ui.vapen(p.i,k,p.n)}else if(k=='giant'){p.jatte=8;sfx.grow()}else if(k=='shield'){p.skold=12;sfx.shield()}else if(k=='horn'){sfx.mega();this.ring(p.x,p.z,'#ffd23a',22,13);for(const m of this.mal())if(Math.hypot(m.x-p.x,m.z-p.z)<13){const a=Math.atan2(m.x-p.x,m.z-p.z);this.skada(m,2,p,Math.sin(a)*2.4,Math.cos(a)*2.4)}}
  else{sfx.cluck();for(let i=0;i<6;i++){const o=this.M.make('chicken'),a=i*1.047;o.scale.setScalar(1.05);this.root.add(o);this.hons.push({o,x:p.x+Math.sin(a),z:p.z+Math.cos(a),h:a,t:7+R(),p,cd:0,y:0})}}}
 ring(x,z,c,v,max,ond=false){const o=new THREE.Mesh(this.rG||(this.rG=new THREE.TorusGeometry(1,.045,10,72).rotateX(Math.PI/2)),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(2.2),transparent:true,depthWrite:false}));this.root.add(o);this.ringar.push({o,x,z,r:1,v,max,ond})}
 // ---------- ett steg ----------
 steg(dt){this.t+=dt;if(this.fart<1)this.slo-=dt;if(this.slo<0)this.fart=1;dt*=this.fart;const run=this.lage=='kor'||this.lage=='boss';this.tid+=run?dt:0;
  if(this.lage=='intro'&&this.t>3.6){this.lage='kor';this.nasta()}
  if(this.lage=='kor'){if(this.ko>0&&this.mon.length<5+this.varld*.5+this.sp.length*2&&(this.kT0=(this.kT0||0)-dt)<0){this.skapa();this.ko--;this.kT0=.55+R()*.6}else if(!this.ko&&!this.mon.length&&(this.paus-=dt)<0)this.nasta()}
  if(this.lage=='vinst'&&(this.vT+=dt)>6&&!this.slut){this.slut=true;this.ui.klar()}
  for(const g of this.gummi){g.k*=1-Math.min(1,dt*5);const q=g.k*Math.cos(this.t*24);g.o.scale.set(1.75*(1-q*.12),.34*(1+q*.9),1.75*(1-q*.12))}for(const p of this.plat){p.y=p.y0+Math.sin(this.t*.9+p.ph)*.16;p.o.position.y=p.y}
  for(const p of this.sp)this.spelare(p,dt,run);for(const m of this.mon)this.monsterSteg(m,dt);this.mon=this.mon.filter(m=>!m.dod||(this.root.remove(m.o),m.o.userData.m.dispose(),false));this.kungSteg(this.kung,dt);this.skottSteg(dt);this.smatt(dt,run)}
 nasta(){this.vag++;this.paus=1.6;this.ui.vag(this.vag,this.vagor.length+1);if(this.vag<this.vagor.length){this.ko=this.vagor[this.vag].n;this.ui.alla(this.vag?this.vag==2?'ÄNNU FLER!':'FLER KOMMER!':'KÖR!','cup');sfx.beep(true);if(this.vag){this.paketNy();sfx.lap()}else song('race')}
  else{this.lage='boss';this.ui.alla('KUNG GELÉ!','hit');this.paketNy();song('last');const k=this.kung;k.lage='hopp';k.t=0;k.hp=k.max=(30+this.varld*4+Math.min(5,this.niva)*6)*(this.sp.length>1?2:1);k.n=0;this.sikta(k,0,2,1.25);this.ui.kung(1);sfx.mega({r:.6})}}
 paketNy(){if(this.paket.length>2)return;const a=R()*TAU,d=4+R()*13,o=this.M.make('parcel');let[x,z]=[Math.cos(a)*d,Math.sin(a)*d-4];const q={x,z,y:0};this.knuff(q,1);this.root.add(o);this.paket.push({o,x:q.x,z:q.z,y:14,t:0});o.position.set(q.x,14,q.z)}
 spelare(p,dt,run){for(const k of['cd','inv','stel','jatte','skold','kT','sikt'])if(p[k]>0){p[k]-=dt;if(k=='kT'&&p[k]<=0){p.kombo=0;this.ui.kombo(p.i,0)}}const i=p.in,vinst=this.lage=='vinst';
  let mx=i.x,my=i.y,l=Math.hypot(mx,my);if(l>1){mx/=l;my/=l;l=1}if(!run&&!vinst){mx=my=l=0}const s=Math.sin(p.yaw),c=Math.cos(p.yaw),wx=s*my-c*mx,wz=c*my+s*mx,V=(p.jatte>0?10.2:8.6);
  const g=this.mark(p.x,p.z,p.y),ak=p.stel>0?2:p.luft?6:14;p.vx+=(wx*V-p.vx)*Math.min(1,dt*ak);p.vz+=(wz*V-p.vz)*Math.min(1,dt*ak);p.x+=p.vx*dt;p.z+=p.vz*dt;p.v=Math.hypot(p.vx,p.vz);this.knuff(p,.55*p.big);
  if(l>.12){p.h0=Math.atan2(wx,wz);if(p.sikt<=0)p.h+=ang(p.h0-p.h)*Math.min(1,dt*13)}else p.h0??=p.h;
  // kameran följer mjukt med dit man springer, och vänder sig sakta mot monstren om man tappat bort dem
  p.yaw-=mx*1.55*dt*(my<-.5?.45:1);if(run){const L=this.mal();if(L.length){const[m,d]=this.narmast(p,L),e=ang(Math.atan2(m.x-p.x,m.z-p.z)-p.yaw);if(L.every(q=>Math.abs(ang(Math.atan2(q.x-p.x,q.z-p.z)-p.yaw))>.62)&&d>2)p.letar=(p.letar||0)+dt;else p.letar=0;if(p.letar>.5)p.yaw+=cl(e*1.4,-1.5,1.5)*dt}}
  // hopp, studsmatta och landning
  if(i.hopp&&!p.luft&&(run||vinst)){p.vy=Math.sqrt(2*this.G*(p.jatte>0?3:2.1));p.luft=true;p.y+=.02;sfx.hop();i.hopp=false}i.hopp=false;
  p.vy-=this.G*dt;p.y+=p.vy*dt;if(p.y<=g&&p.vy<=0){if(p.luft&&p.vy<-7){sfx.land({g:.5});this.bst(p.x,g+.1,p.z,8,4,[[.9,.9,.85]],.35,0,0);if(p.jatte>0){this.ring(p.x,p.z,'#d06bff',16,6);this.ui.skak(p.i,.6);for(const m of this.mal())if(Math.hypot(m.x-p.x,m.z-p.z)<5.5)this.skada(m,2,p)}}p.y=g;p.vy=0;p.luft=false;
   if(!g)for(const q of this.gummi)if((p.x-q.x)**2+(p.z-q.z)**2<3.6){p.vy=Math.sqrt(2*this.G*6.6);p.luft=true;p.y=.05;q.k=1;sfx.boing();say(p.char,'glad');this.bst(q.x,.5,q.z,18,6,[rgb(this.O.gel[1],1.4),[1,1,1]],.28,0,8)}}else if(p.y>g+.12)p.luft=true;
  if(run&&i.skjut&&p.cd<=0&&p.stel<=0)this.eld(p);
  // hoppa på ett monster, eller bli träffad
  for(const m of this.mal()){const H=(m.kung?4.1:m.s*2),r=m.r+.45*p.big;if((m.x-p.x)**2+(m.z-p.z)**2<r*r&&p.y<m.y+H&&p.y+1.8*p.big>m.y){if(p.jatte>0){if(!(m.jT>this.t)){m.jT=this.t+.5;const a=Math.atan2(m.x-p.x,m.z-p.z);this.skada(m,m.kung?3:9,p,Math.sin(a),Math.cos(a));sfx.squash()}}else if(p.vy<-1&&p.y>m.y+H*.45){p.vy=Math.sqrt(2*this.G*2.6);p.y=m.y+H;p.luft=true;p.inv=Math.max(p.inv,.5);m.vq-=7;sfx.boing();this.skada(m,3,p)}else if(run&&m.ty!=3)this.aj(p,m.x,m.z)}}
  p.big+=((p.jatte>0?2.1:1)-p.big)*Math.min(1,dt*6);const f=p.f;f.g.position.set(p.x,p.y,p.z);f.g.rotation.y=p.h;f.g.scale.setScalar(p.big*(p.jatte>0&&p.jatte<1.3?1+Math.sin(this.t*26)*.05:1));f.g.visible=!(p.inv>0&&p.inv<2&&Math.sin(this.t*34)>.35);f.update(dt,p.luft?0:p.v,p.luft,vinst,p.vy);p.sh.visible=p.skold>0&&(p.skold>2||Math.sin(this.t*18)>0);p.sh.scale.setScalar(1+Math.sin(this.t*4)*.03);
  if(p.xt[1]&&p.v>3){p.tr+=dt*16;while(p.tr>1){p.tr--;trail(this.P,p.xt[1],this.C.x+p.x,this.C.y+p.y,this.C.z+p.z,p.vx*.4,p.vz*.4,this.t)}}else if(!p.luft&&p.v>6&&(p.fot+=dt*9)>1){p.fot=0;this.P.add(this.C.x+p.x,this.C.y+p.y+.1,this.C.z+p.z,R()-.5,.8,R()-.5,.5,.32,.85,.85,.8,.3,0,0)}
  if(vinst&&!p.luft&&R()<dt*1.2)i.hopp=true}
 monsterSteg(m,dt){if(m.dod)return;m.fl*=1-Math.min(1,dt*7);const u=m.o.userData;m.o.userData.m.emissiveIntensity=.20+m.fl*2.2+(m.ty==3?.25+.15*Math.sin(this.t*8):0);m.vq+=(-m.q*170-m.vq*9)*dt;m.q+=m.vq*dt;m.q=cl(m.q,-.5,.6);let y=m.y,rotX=0;
  if(m.t<0){ // flyger ut ur slottet
   m.t+=dt;const T0=m.ty==4&&m.fy<5?.55:.95,k=cl(1+m.t/T0,0,1);m.x=m.fx+(m.tx-m.fx)*k;m.z=m.fz+(m.tz-m.fz)*k;m.y=y=m.fy*(1-k)+Math.sin(k*Math.PI)*(T0<.9?1.5:4.5);rotX=k*TAU;if(m.t>=0){m.t=.001;m.y=y=0;m.vq=-6;this.bst(m.x,.2,m.z,12,5,[rgb(m.c,1.3)],.3,0,8);this.kladd(m.x,m.z,m.s*1.1,m.c);sfx.plop({g:.45})}}
  else if(m.bub>0){m.bub-=dt;m.y+=dt*1.6;y=m.y;rotX=Math.sin(this.t*3)*.4;if(!m.bo){m.bo=this.M.make('bubble');m.bo.scale.setScalar(1.75);m.bo.position.y=1;m.o.add(m.bo)}if(m.bub<=0){sfx.pop();this.dor(m,m.bp)}}
  else{m.t+=dt;m.liv-=dt;const[p,d]=this.narmast(m);if(m.kx||m.kz){m.x+=m.kx*dt;m.z+=m.kz*dt;const f=1-Math.min(1,dt*6);m.kx*=f;m.kz*=f}
   if(!m.luft){m.hop-=dt;if(m.hop<.24&&m.hop>0)m.q+=(-.30-m.q)*Math.min(1,dt*16);let a=Math.atan2(p.x-m.x,p.z-m.z);if(m.ty==3)a+=Math.PI+Math.sin(m.t*2+m.ph)*.9;else a+=Math.sin(m.t*1.3+m.ph)*.45;if(m.ty==3&&Math.hypot(m.x,m.z)>ORAD-4)a=Math.atan2(-m.x,-m.z)+Math.sin(m.t*3);m.h+=ang((m.ty==3?a:Math.atan2(p.x-m.x,p.z-m.z))-m.h)*Math.min(1,dt*7);
    if(m.ty==2&&d<17&&(m.kast-=dt)<0&&this.lage!='vinst'){m.kast=3.2+R()*1.5;m.vq=5;const o=new THREE.Mesh(blob(12),this.jm[2]);o.scale.setScalar(.34);this.root.add(o);const tt=Math.max(.8,d/11);this.hons.push({o,klet:1,x:m.x,y:m.s*2,z:m.z,vx:(p.x-m.x)/tt,vz:(p.z-m.z)/tt,vy:(this.G*tt)/2-m.s*2/tt,t:4});sfx.toss({g:.35,r:.7})}
    if(m.hop<=0){m.luft=true;const sp=[3.6,2.9,3.0,7.4,4.6][m.ty]*(1+this.varld*.04+Math.min(5,this.niva)*.05);m.vy=Math.sqrt(2*this.G*[1.0,1.3,.8,1.1,.9][m.ty]);m.hx=Math.sin(a)*sp;m.hz=Math.cos(a)*sp;m.vq=4.5}}
   else{m.vy-=this.G*dt;m.y+=m.vy*dt;m.x+=m.hx*dt;m.z+=m.hz*dt;if(m.y<=0){m.y=0;m.luft=false;m.vq=-5.5;m.hop=m.ty==3?.12+R()*.2:.42+R()*.65}y=m.y}
   if(m.ty==3&&m.liv<0){m.dod=1;this.bst(m.x,m.y+.6,m.z,20,6,[[1.8,1.3,.3]],.3,2,2)}
   for(const o of this.mon)if(o!==m&&o.t>0){const dx=m.x-o.x,dz=m.z-o.z,q=Math.hypot(dx,dz)||.01,r=(m.r+o.r)*.95;if(q<r){const k=(r-q)*.5;m.x+=dx/q*k;m.z+=dz/q*k}}this.knuff(m,m.r*.9)}
  const q=m.q,s=m.s;m.o.position.set(m.x,y,m.z);m.o.rotation.set(rotX,m.h,0,'YXZ');m.o.scale.set(s*(1-q*.55),s*(1+q),s*(1-q*.55));if(m.ty==3&&R()<dt*22)this.P.add(this.C.x+m.x+R()-.5,this.C.y+y+R(),this.C.z+m.z+R()-.5,0,1.2,0,.6,.16,2.4,1.7,.4,1,2,0)}
 // ---- kungen ----
 sikta(k,x,z,tt){[x,z]=this.fri(x,z,2.4);k.fx=k.x;k.fy=k.y;k.fz=k.z;k.tx=x;k.tz=z;k.tt=tt;k.t=0;k.stor=tt>1.1;k.hh=k.stor?9:2.4;k.lage='hopp';k.vq=6}
 kungSteg(k,dt){const o=k.o,u=o.userData;k.fl*=1-Math.min(1,dt*7);u.m.emissiveIntensity=.20+k.fl*1.5;k.vq+=(-k.q*95-k.vq*5)*dt;k.q=cl(k.q+k.vq*dt,-.45,.5);this.ma.value.w*=k.lage=='hopp'?1:.8;if(k.lage=='borta')return;const[p]=this.narmast(k);
  if(k.lage=='tron'){k.t+=dt;k.q+=(Math.sin(this.t*5.2)*.07-k.q)*Math.min(1,dt*3);k.h=Math.PI+Math.sin(this.t*.8)*.4;o.position.y=k.y+Math.abs(Math.sin(this.t*2.6))*.5}
  else if(k.lage=='hopp'){k.t+=dt;const n=cl(k.t/k.tt,0,1);k.x=k.fx+(k.tx-k.fx)*n;k.z=k.fz+(k.tz-k.fz)*n;k.y=k.fy*(1-n)+Math.sin(n*Math.PI)*k.hh;if(k.stor)this.ma.value.set(k.tx,k.tz,3.6,.35+.65*n);
   if(n>=1){k.y=0;k.lage='vila';k.vq=-6.5;k.vila=k.stor?1.7:.55;this.bst(k.x,.3,k.z,30,11,[rgb('#5cff3a',1.2),[.9,.9,.8]],.5,0,9);this.kladd(k.x,k.z,k.stor?4.6:3,'#35e020');sfx.squash();sfx.thud(1);for(const q of this.sp)this.ui.skak(q.i,k.stor?1:.45);if(k.stor){this.ring(k.x,k.z,'#7dff4a',9.5,17,true);const m=this.mon.length;for(let i=0;i<(m<5?2+(this.sp.length>1):0);i++){const a=R()*TAU,[x,z]=this.fri(k.x+Math.cos(a)*7,k.z+Math.sin(a)*7,1);this.nytt(R()<.25?0:4,x,z,{x:k.x,y:3,z:k.z})}}k.n++}}
  else if(k.lage=='vila'){k.vila-=dt;k.h+=ang(Math.atan2(p.x-k.x,p.z-k.z)-k.h)*Math.min(1,dt*4);if(k.vila<.4)k.q+=(-.26-k.q)*Math.min(1,dt*9);if(k.vila<0){if(k.n%4==3)this.sikta(k,p.x+p.vx*.35,p.z+p.vz*.35,1.45);else{const a=Math.atan2(p.x-k.x,p.z-k.z)+(R()-.5)*.9;this.sikta(k,k.x+Math.sin(a)*4.6,k.z+Math.cos(a)*4.6,.72)}}}
  else if(k.lage=='dod'){k.t+=dt;k.q=Math.sin(k.t*30)*.12*(1+k.t);u.m.emissiveIntensity=.3+k.t*2.4;const s=1+k.t*.35;o.position.set(k.x+Math.sin(k.t*70)*.12,k.y,k.z);o.scale.set(k.s*s,k.s*s,k.s*s);if(k.t>.85)this.kungSmall(k);return}
  if(k.lage!='tron'){o.position.set(k.x,k.y,k.z)}const s=k.s*(k.max?.78+.22*Math.max(0,k.hp/k.max):1),q=k.q;o.rotation.y=k.h;o.scale.set(s*(1-q*.55),s*(1+q),s*(1-q*.55))}
 kungDor(p){const k=this.kung;k.lage='dod';k.t=0;this.lage='vinst';this.vT=-1;this.fart=.45;this.slo=1.5;this.ma.value.w=0;song(null);sfx.mega({r:.5});for(const m of this.mon)if(!m.dod)this.dor(m,null);this.ui.kung(null)}
 kungSmall(k){k.lage='borta';k.o.visible=false;sfx.bang();sfx.splat();sfx.cheer();song('win');const c=[rgb('#5cff3a',1.4),rgb('#35e020'),rgb('#d8ff9a'),[1,1,1]];this.bst(k.x,k.y+2.5,k.z,170,17,c,.75,0,12);this.bst(k.x,k.y+2.5,k.z,120,15,[[1,.2,.15],[1,.75,.1],[.2,.5,1],[.75,.3,.95],[1,1,1]],.34,1,5);this.ring(k.x,k.z,'#ffd23a',20,26);this.ring(k.x,k.z,'#7dff4a',13,26);this.kladd(k.x,k.z,6.5,'#35e020');
  for(let i=0;i<30+this.niva*2;i++)this.stjarna(k.x+R()*2-1,k.y+2+R()*2,k.z+R()*2-1,false,11);this.byte=0;for(const p of this.sp){this.ui.skak(p.i,1.4);say(p.char,'vinst',{d:.4+p.i*.6});p.skold=p.jatte=0}
  const cr=crown(this.M);cr.scale.setScalar(2.2);this.root.add(cr);this.kr={o:cr,x:k.x,y:k.y+4,z:k.z,vy:11,t:0};this.ui.alla('DU VANN!','cup')}
 smatt(dt,run){const C=this.C,D=this.D;
  if(this.lage=='vinst'&&this.kung.lage=='borta'&&(this.fT=(this.fT||0)-dt)<0){this.fT=.35+R()*.4;const a=R()*TAU;this.skyF({x:C.x+Math.cos(a)*18,y:C.y+7+R()*7,z:C.z+Math.sin(a)*18,c:R()*3|0});sfx.bang({g:.25})}
  if(this.kr){const q=this.kr;q.vy-=16*dt;q.y+=q.vy*dt;if(q.y<.5){q.y=.5;q.vy=Math.abs(q.vy)*.5}q.o.position.set(q.x,q.y+.2,q.z);q.o.rotation.y+=dt*3}
  if(run&&(this.pT-=dt)<0){this.pT=this.lage=='boss'?8:11;this.paketNy()}
  this.paket=this.paket.filter(b=>{b.t+=dt;b.y+=(.65-b.y)*Math.min(1,dt*2.6);b.o.position.set(b.x,b.y+Math.sin(b.t*2.4)*.13,b.z);b.o.rotation.y=b.t*1.1;for(const p of this.sp)if((p.x-b.x)**2+(p.z-b.z)**2<(1.35+.5*p.big)**2&&Math.abs(p.y-b.y)<2.4){this.root.remove(b.o);this.bst(b.x,b.y+.5,b.z,26,8,[[.9,.1,.15],[1,.8,.2],[1,1,1]],.32,1);this.ge(p);return false}return true});
  // hönor som jagar monster, och klet som kastas
  this.hons=this.hons.filter(q=>{q.t-=dt;if(q.klet){q.vy-=this.G*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.o.position.set(q.x,q.y,q.z);for(const p of this.sp)if((p.x-q.x)**2+(p.z-q.z)**2<1&&Math.abs(p.y+1-q.y)<1.3)this.aj(p,q.x-q.vx,q.z-q.vz),q.t=-1;if(q.y<0||q.t<0){this.kladd(q.x,q.z,1.1,this.O.gel[2]);this.bst(q.x,.2,q.z,8,4,[rgb(this.O.gel[2],1.3)],.24,0,8);this.root.remove(q.o);return false}return true}
   const L=this.mal(),[m,d]=L.length?this.narmast(q,L):[null,99];q.h+=ang((m?Math.atan2(m.x-q.x,m.z-q.z):q.h+Math.sin(q.t*3))-q.h)*Math.min(1,dt*6);q.x+=Math.sin(q.h)*8.5*dt;q.z+=Math.cos(q.h)*8.5*dt;this.knuff(q,.4);q.cd-=dt;if(m&&d<m.r+.7&&q.cd<0){q.cd=.7;this.skada(m,2,q.p);q.h+=Math.PI*.7;this.bst(q.x,.6,q.z,8,4,[[1,1,1],[1,.95,.85]],.2,1,3)}q.o.position.set(q.x,Math.abs(Math.sin(q.t*17))*.18,q.z);q.o.rotation.set(0,q.h,Math.sin(q.t*17)*.13);if(q.t<0){this.bst(q.x,.6,q.z,10,4,[[1,1,1]],.24,1,3);this.root.remove(q.o);return false}return true});
  this.ringar=this.ringar.filter(r=>{r.r+=r.v*dt;const k=r.r/r.max;r.o.position.set(r.x,.35,r.z);r.o.scale.set(r.r,1+5*(1-k),r.r);r.o.material.opacity=Math.max(0,1-k*k);if(r.ond&&run)for(const p of this.sp)if(Math.abs(Math.hypot(p.x-r.x,p.z-r.z)-r.r)<.6&&p.y<.7)this.aj(p,r.x,r.z);if(k>=1){this.root.remove(r.o);r.o.material.dispose();return false}return true});
  // stjärnorna dras till spelarna
  let n=0;for(const s of this.stj){if(s.a){s.t+=dt;const klar=this.lage=='vinst'&&s.t>1.2,[p]=this.narmast(s),dx=p.x-s.x,dy=p.y+1-s.y,dz=p.z-s.z,d=Math.hypot(dx,dy,dz);if(!s.still||klar){if(s.t>.45&&(d<5.5||klar||s.t>9)){const v=(9+s.t*7)*Math.min(1,dt*7),w=9+s.t*8;s.vx+=(dx/d*w-s.vx)*Math.min(1,dt*9);s.vy+=(dy/d*w-s.vy)*Math.min(1,dt*9);s.vz+=(dz/d*w-s.vz)*Math.min(1,dt*9)}else{s.vy-=22*dt;const f=1-Math.min(1,dt*1.4);s.vx*=f;s.vz*=f}s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;const g=this.mark(s.x,s.z,s.y)+.55;if(s.y<g&&s.vy<0){s.y=g;s.vy*=-.45}[s.x,s.z]=this.fri(s.x,s.z,.3)}
    if(d<1.25*p.big+.2&&(s.t>.3||s.still)){s.a=0;p.stj++;this.ui.stjarna(p.i,1);p.sk=this.t-(p.sT||0)<1.2?Math.min(12,(p.sk||0)+1):0;p.sT=this.t;sfx.star(p.sk);this.P.burst(C.x+s.x,C.y+s.y,C.z+s.z,5,2,[[2.6,1.7,.3]],.16,2,3)}
    D.position.set(s.x,s.y+(s.still?Math.sin(this.t*2.4+s.ph)*.12:0),s.z);D.rotation.set(0,this.t*3+s.ph,0);D.scale.setScalar(s.a?.86:.001)}else D.scale.setScalar(.001);D.updateMatrix();this.sM.setMatrixAt(n++,D.matrix)}
  for(let i=0;i<46;i++){const k=this.kung,a=i*2.39996+this.t*(.5+i%3*.12),r=5.2+(i%5)*.7;if(i<this.byte){D.position.set(Math.cos(a)*r,11.4+Math.sin(i*1.7+this.t*1.1)*1.9+(i%4)*.5,ORAD-4.6+Math.sin(a)*r*.75);D.rotation.set(0,this.t*2+i,0);D.scale.setScalar(1.15)}else D.scale.setScalar(.001);D.updateMatrix();this.sM.setMatrixAt(n++,D.matrix)}this.sM.instanceMatrix.needsUpdate=true;
  this.kl.forEach((k,i)=>{if(k.t>0)k.t-=dt;const s=k.t>0?k.s*Math.min(1,k.t*.8)*Math.min(1,(9-k.t)*9+.2):.001;D.position.set(k.x||0,.025+i*.0011,k.z||0);D.rotation.set(0,k.r||0,0);D.scale.set(s,1,s);D.updateMatrix();this.kM.setMatrixAt(i,D.matrix)});this.kM.instanceMatrix.needsUpdate=true}
 // ---------- kamera ----------
 kamera(v,i,dt,delad){const p=this.sp[i],C=this.C,c=v.cam;let yaw=p.yaw,D=(delad?8.4:8.0)+(p.big-1)*4.2,h=(delad?4.5:4.2)+(p.big-1)*2.4;v.y=v.y==null?p.y:v.y+(p.y-v.y)*(1-Math.exp(-dt*7));
  const pos=V3(p.x-Math.sin(yaw)*D,v.y+h,p.z-Math.cos(yaw)*D),to=V3(p.x+Math.sin(yaw)*3.2,v.y+1.5*p.big,p.z+Math.cos(yaw)*3.2);
  if(this.lage=='intro'){const e=x=>x*x*(3-2*x),k=e(cl((this.t-1.7)/1.8,0,1)),a=-.5+this.t*.22+(i?1:0)*.0;pos.lerpVectors(V3(Math.sin(a)*11,9.2,ORAD-4.6-15),pos,k);to.lerpVectors(V3(0,8.6,ORAD-4.6),to,k)}
  if(this.lage=='vinst'){const k=cl((this.vT-1.2)/1.6,0,1),a=Math.atan2(p.x,p.z-3)+Math.sin(this.vT*.5)*.5;pos.lerp(V3(p.x-Math.sin(a)*5.6,p.y*.5+2.6,p.z-Math.cos(a)*5.6),k*k*(3-2*k));to.lerp(V3(p.x,p.y*.6+1.3,p.z),k)}
  v.cam.position.copy(pos).add(C);if(v.sk>0){v.sk=Math.max(0,v.sk-dt*2.2);const a=v.sk*v.sk*.45,t=this.t;c.position.x+=Math.sin(t*61)*a;c.position.y+=Math.sin(t*47+1)*a*.8;c.position.z+=Math.cos(t*53)*a}c.lookAt(to.x+C.x,to.y+C.y,to.z+C.z);v.focus.set(p.x+C.x,C.y,p.z+C.z)}
}
