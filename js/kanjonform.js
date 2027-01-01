// Formerna till Röda kanjonen: svamparna och ökenmusen är gjorda i Blender och ligger i assets/kanjon.bin.
// Här finns också materialen: hatten är blank och foten matt, musens ögon blänker, och gelén ser man ner i.
import * as THREE from 'three';
import {uni} from './world.js';
let hamtat=null,F=null;
const bild=(n,farg)=>new THREE.TextureLoader().loadAsync('assets/'+n+'.webp').then(t=>{t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;if(farg)t.colorSpace=THREE.SRGBColorSpace;return t});
// talen packas upp till vanliga former. Musens ställningar (poser) ligger som skillnader mot den sittande musen
function las(b){const n=new DataView(b).getUint32(0,true),J=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),T={h:Int16Array,b:Int8Array,B:Uint8Array,H:Uint16Array},ut={},
  tal=([o,k,t],s)=>{const a=new T[t](b,4+n+o,k),f=new Float32Array(k);for(let i=0;i<k;i++)f[i]=a[i]*s;return f},at=(d,s)=>new THREE.BufferAttribute(tal(d,s),3);
 for(const k in J){const q=J[k],g=new THREE.BufferGeometry();g.setAttribute('position',at(q.p,q.s));g.setAttribute('normal',at(q.n,1/127));g.setAttribute('uv',new THREE.BufferAttribute(tal(q.u,1/65535),2));
  const c=tal(q.c,1/255);for(let i=0;i<c.length;i++)c[i]*=c[i];g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setIndex(new THREE.BufferAttribute(new Uint16Array(new T.H(b,4+n+q.i[0],q.i[1])),1));
  if(q.m.length){g.morphTargetsRelative=true;g.morphAttributes.position=q.m.map(m=>at(m[1],q.s));g.morphAttributes.normal=q.m.map(m=>at(m[2],1/63));g.userData.poser=q.m.map(m=>m[0])}ut[k]=g}
 return ut}
export const hamtaKanjon=()=>hamtat||(hamtat=Promise.all([fetch('assets/kanjon.bin').then(r=>{if(!r.ok)throw Error('kanjon.bin '+r.status);return r.arrayBuffer()}),bild('svamp_f',1),bild('svamp_n'),bild('gele')]).then(([b,f,n,g])=>F={...las(b),f,n,gele:g}).catch(e=>{hamtat=null;throw e}));
export const kanjonForm=n=>F[n];
/* En svamp med hattens radie r och en fot som är H lång. Toppen ligger på y=0. Foten är gjord 1,56 radier lång: skaftet dras ut eller trycks ihop.
   En kort svamp har ingen kjol */
const KJOL=6*55;
export function svampForm(r,H){const d=H/r-1.56,L=[F.hatt,F.fot].map((g,i)=>{g=g.clone();const p=g.attributes.position;for(let n=0;n<p.count;n++){let y=p.getY(n);if(i&&n<p.count-KJOL){const k=Math.min(1,Math.max(0,(-.98-y)/.26));y-=d*k}p.setXYZ(n,p.getX(n)*r,y*r,p.getZ(n)*r)}
  if(i&&d<-.3){const k=p.count-KJOL,a=g.index.array;let m=a.length;while(m&&a[m-1]>=k)m-=3;g.setIndex(new THREE.BufferAttribute(a.slice(0,m),1))}return g});return L}
// hattens del av bilden är blank. Kanten och lamellerna släpper igenom lite ljus
export function svampMat(){const m=new THREE.MeshPhysicalMaterial({vertexColors:true,map:F.f,normalMap:F.n,roughness:.75,clearcoat:1,clearcoatRoughness:.16,envMapIntensity:1.15,side:THREE.DoubleSide});m.normalScale.set(.8,.8);
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','float hatt=step(vMapUv.x,.624)*step(.376,vMapUv.y),lam=step(.31,vMapUv.x)*step(vMapUv.x,.626)*step(vMapUv.y,.376);float roughnessFactor=mix(roughness,.34,hatt);')
  .replace('#include <emissivemap_fragment>','float kk=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.5);totalEmissiveRadiance+=diffuseColor.rgb*(.16+.30*lam+.55*kk*hatt);')
  .replace('#include <clearcoat_normal_fragment_maps>','#include <clearcoat_normal_fragment_maps>\n')
  .replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.clearcoat*=mix(.04,.85,hatt);')};m.customProgramCacheKey=()=>'kanjonsvamp';return m}
// musen: uv.x är blankt (ögon och nos), uv.y är 0 i ögonens glans och under 1 i öronen, där ljuset går igenom
export function musMat(){const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85,envMapIntensity:.9});
 m.onBeforeCompile=s=>{s.vertexShader='varying vec2 vMu;varying vec3 vPm;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMu=uv;vPm=position;');
  s.fragmentShader=`varying vec2 vMu;varying vec3 vPm;
float mh(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
float mb(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(mh(i),mh(i+vec3(1,0,0)),f.x),mix(mh(i+vec3(0,1,0)),mh(i+vec3(1,1,0)),f.x),f.y),mix(mix(mh(i+vec3(0,0,1)),mh(i+vec3(1,0,1)),f.x),mix(mh(i+vec3(0,1,1)),mh(i+vec3(1,1,1)),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat pals=1.-smoothstep(.1,.5,vMu.x);float ha=mb(vPm*vec3(95.,26.,70.)+3.)*.6+mb(vPm*vec3(190.,50.,140.))*.4;diffuseColor.rgb*=1.+pals*.42*(ha-.5);')
  .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(roughness,.07,vMu.x);')
  .replace('#include <emissivemap_fragment>','float kk=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.2);float ora=step(.3,1.-vMu.y)*pals;totalEmissiveRadiance+=diffuseColor.rgb*(pals*(.05+.55*kk)+.22*ora)+vec3(1.)*step(vMu.y,.2);')};m.customProgramCacheKey=()=>'kanjonmus';return m}
/* ---------- gelén ----------
   Man ser ner i den: bubblor på två djup som flyttar sig mot varandra när man rör sig, ljus som dansar på sanden där det är grunt, och moln av färg.
   Ljuset tas upp på vägen ner, så det djupa är mörkt lila och kanterna är ljusa och genomskinliga. Allt räknas i en enda yta, utan att rita något två gånger.
   gA: geléns egna kullar (höjd, lutning åt två håll och fas). gB: hur mycket grundare än 3 meter det är */
export function geleMat(farg,sv){const m=new THREE.MeshStandardMaterial({color:farg,roughness:.05,metalness:.0,envMapIntensity:1.5,emissive:farg,emissiveIntensity:.34});
 m.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.uniforms.svall={value:sv};s.uniforms.gT={value:F.gele};
  s.vertexShader='uniform float time;uniform vec4 svall[6];attribute vec4 gA;attribute float gB;varying float vGh,vTopp,vDj;varying vec3 vWg;float gelH(vec2 q){float h=.13*sin(q.x*.33+time*.9)+.10*sin(q.y*.41-time*.75)+.05*sin((q.x+q.y)*.83+time*1.7);for(int i=0;i<6;i++){vec4 s=svall[i];float a=time-s.z;if(a>0.&&a<4.5){float d=distance(q,s.xy);h+=s.w*exp(-a*.9)*sin(d*1.7-a*7.5)*exp(-pow((d-a*4.2)*.3,2.));}}return h;}\n'+s.vertexShader
   .replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nfloat gT_=step(1.4,position.y);vGh=0.;vTopp=0.;vDj=3.-gB;\nmat4 gM=modelMatrix;\n#ifdef USE_INSTANCING\ngM=modelMatrix*instanceMatrix;\n#endif\nif(gT_>.5){vTopp=smoothstep(.5,.9,normal.y);vec2 gq=(gM*vec4(position,1.)).xz;float an=1.+.30*sin(time*.8+gA.w);vGh=gelH(gq);vec3 gn=normalize(vec3(vGh-gelH(gq+vec2(.3,0.))-gA.y*an*.3,.3,vGh-gelH(gq+vec2(0.,.3))-gA.z*an*.3));vGh+=gA.x*an;if(vTopp>.5)objectNormal=normalize(transpose(mat3(gM))*gn);}\n')
   .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=vGh;vWg=(gM*vec4(transformed,1.)).xyz;');
  s.fragmentShader='uniform float time;uniform sampler2D gT;varying float vGh,vTopp,vDj;varying vec3 vWg;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(vTopp>.5){vec3 V=normalize(vWg-cameraPosition),N_=inverseTransformDirection(normal,viewMatrix);vec2 d=(V.xz-N_.xz*.5)/max(.40,-V.y*.8+.22);float dj=vDj+vGh;
    vec2 q=vWg.xz;float b1=texture2D(gT,(q+d*.30)*.145+vec2(time*.003,time*.002)).r*smoothstep(.15,.55,dj),b2=texture2D(gT,(q.yx+d.yx*.95)*.105+vec2(.37-time*.002,.11)).r*smoothstep(.8,1.3,dj),
     nat=texture2D(gT,(q+d*min(dj,2.2))*.085+.02*vec2(sin(time*.5+q.y*.4),cos(time*.43+q.x*.4))).g,mol=texture2D(gT,(q+d*.8)*.041+vec2(0.,time*.0015)).b;
    float vg=length(vec2(1.,length(d)*.6));vec3 T=exp(-vec3(.62,2.3,.30)*max(dj,0.)*vg);
    vec3 botten=vec3(.72,.38,.17)*(.45+1.1*nat),gel=mix(vec3(.17,.012,.42),vec3(.62,.07,.98),clamp(mol*.85+vGh*1.1,0.,1.));
    float kant=1.-smoothstep(.0,.38,dj),kr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    diffuseColor.rgb=botten*T+gel*(1.-T)*.72+vec3(1.,.55,1.)*kant*.22;
    totalEmissiveRadiance=gel*(1.-T)*(.30+.55*max(vGh,0.))+vec3(.55,.20,.80)*(b2*.26+nat*.10*T.b)+vec3(1.,.62,1.)*b1*.5+vec3(.75,.22,1.)*kr*.20;
   }else{float gl=clamp(1.+2.2*vGh,.55,1.9);totalEmissiveRadiance*=gl;diffuseColor.rgb*=gl;}`)};m.customProgramCacheKey=()=>'kanjongele3';return m}
// geléns yta: ett fint nät ovanpå och släta sidor. kulle(x,z) ger [höjd, fas], djup(x,z) hur djupt det är ner till sanden. Måtten är världens
export function geleForm(b,l,kulle,djup,till){const nx=Math.round(b/.85),nz=Math.round(l/.85),t=new THREE.PlaneGeometry(b,l,nx,nz).rotateX(-Math.PI/2).translate(0,1.5,0),p=t.attributes.position,A=new Float32Array(p.count*4),B=new Float32Array(p.count),e=.25;
 for(let i=0;i<p.count;i++){const[x,z]=till(p.getX(i),p.getZ(i)),[h,f]=kulle(x,z);A[i*4]=h;A[i*4+1]=(kulle(x+e,z)[0]-h)/e;A[i*4+2]=(kulle(x,z+e)[0]-h)/e;A[i*4+3]=f;B[i]=3-Math.min(3,Math.max(-.2,djup(x,z)))}
 t.setAttribute('gA',new THREE.BufferAttribute(A,4));t.setAttribute('gB',new THREE.BufferAttribute(B,1));
 const s=new THREE.BoxGeometry(b,3,l),I=s.index.array,S=[];for(const g of s.groups)if(g.materialIndex!=2)for(let i=g.start;i<g.start+g.count;i++)S.push(I[i]+p.count);
 const n=s.attributes.position.count,ut=new THREE.BufferGeometry();for(const[k,w]of[['position',3],['normal',3],['uv',2],['gA',4],['gB',1]]){const a=new Float32Array((p.count+n)*w);a.set(t.attributes[k].array);if(s.attributes[k])a.set(s.attributes[k].array,p.count*w);ut.setAttribute(k,new THREE.BufferAttribute(a,w))}ut.setIndex([...t.index.array,...S]);return ut}
