// Barnens rymdskepp till Månbasen: borstad metall, blå lack och guld, fyra motorer och en sittbrunn under glas där man ser alla ombord.
// Formen är byggd i Blender (verktyg/modell.py) och ytorna i verktyg/ytor.py. Framåt är +z, en enhet är en meter.
// Bredvid föraren står en tom tron i röd sammet. Den är till kungen.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
/* platserna, föraren och tronen längst fram, sedan fyra rader med vänner */
const RAD=[1.45,.25,-.95,-2.15,-3.28];
export const PLATS={forare:[-.70,0,RAD[0]],kung:[.72,.04,RAD[0]],van:RAD.slice(1).flatMap((f,i)=>[[-.70,-.02+.03*i,f],[.70,-.02+.03*i,f]])};
/* kulörta ytor som delar ett material: färg, metall, råhet */
const YTA={inre:[0x23262e,.55,.45],ram:[0xb9c0cc,1,.30],mork:[0x17191f,.9,.38],guld:[0xffb52e,1,.17],blad:[0xaab4c4,1,.26],fena:[0x1446c8,.75,.24],stal:[0xb4bdca,1,.27],golv:[0x343842,.4,.6],lader:[0xe9e2d4,0,.46],sammet:[0xc20d2a,0,.58],rubin:[0xff1030,.2,.1],krod:[0xd40f38,.55,.20],klila:[0x6a22d0,.6,.20],kvit:[0xf4f2f6,.25,.24]};
const GLOD={glod:[.35,1.9,3.6],glodm:[.25,1.1,2.4],ljus:[3.4,3.6,4.0],skarm:[.3,2.2,1.1],skarm2:[2.6,1.3,.25]};
let DEL=null;
const tal=a=>{if(a.array instanceof Float32Array&&!a.isInterleavedBufferAttribute)return a;const k=a.itemSize,F=new Float32Array(a.count*k);for(let i=0;i<a.count;i++)for(let j=0;j<k;j++)F[i*k+j]=a.getComponent(i,j);return new THREE.BufferAttribute(F,k)};
export const laddaSkepp=(rend,bas='assets/rymd/')=>DEL??=(async()=>{
 const tl=new THREE.TextureLoader(),tex=async(n,srgb)=>{const t=await tl.loadAsync(bas+n+'.webp');t.flipY=false;t.anisotropy=8;t.wrapS=t.wrapT=THREE.RepeatWrapping;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t};
 const[G,...T]=await Promise.all([new GLTFLoader().loadAsync(bas+'skepp.glb'),tex('top_c',1),tex('top_orm'),tex('top_n'),tex('motor_c',1),tex('motor_orm'),tex('motor_n')]);
 const delar={},karta=new Set(['top','motor']);
 for(const rot of G.scene.children){const H={fast:[],glod:[],top:[],motor:[],glas:[]};rot.updateMatrixWorld(true);rot.traverse(o=>{if(!o.isMesh)return;const n=o.material.name,g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();/* filen har små heltal, för att gå fort att hämta */for(const k of['position','normal','uv'])if(g.attributes[k])g.setAttribute(k,tal(g.attributes[k]));g.applyMatrix4(o.matrixWorld);const N=g.attributes.position.count,c=g.attributes.color,A=new Float32Array(N*3);for(let i=0;i<N;i++){const a=c?c.getX(i):1;A[i*3]=A[i*3+1]=A[i*3+2]=.25+.75*Math.min(1,a*1.12)}
   for(const k of Object.keys(g.attributes))if(!['position','normal',...(karta.has(n)?['uv']:[])].includes(k))g.deleteAttribute(k);
   if(GLOD[n]){for(let i=0;i<N;i++)A.set(GLOD[n],i*3);g.deleteAttribute('normal');g.setAttribute('color',new THREE.BufferAttribute(A,3));H.glod.push(g)}
   else if(karta.has(n)){g.setAttribute('color',new THREE.BufferAttribute(A,3));H[n].push(g)}
   else if(n=='glas')H.glas.push(g);
   else{const[q,me,ra]=YTA[n]||(console.warn('okänd yta',n),YTA.stal),f=new THREE.Color(q),mr=new Float32Array(N*2);for(let i=0;i<N;i++){A[i*3]*=f.r;A[i*3+1]*=f.g;A[i*3+2]*=f.b;mr[i*2]=me;mr[i*2+1]=ra}g.setAttribute('color',new THREE.BufferAttribute(A,3));g.setAttribute('mr',new THREE.BufferAttribute(mr,2));H.fast.push(g)}});
  delar[rot.name]=Object.fromEntries(Object.entries(H).filter(e=>e[1].length).map(([k,l])=>[k,mergeGeometries(l)]))}
 return{delar,T,env:studio(rend,.30),envMark:studio(rend,1)}})();
/* det metallen speglar: svart rymd, solen, en lång ljusrand ovanifrån, blått jordsken och månens yta nedtill. Utan något att spegla är blank metall bara svart */
const SOL=new THREE.Vector3(-.80,.36,-.30).normalize(),JORD=new THREE.Vector3(.35,.28,.89).normalize();
function studio(rend,mark){const w=512,h=256,d=new Float32Array(w*h*4),v=new THREE.Vector3(),ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const f=((j+.5)/h-.5)*Math.PI,a=((i+.5)/w-.5)*2*Math.PI;v.set(Math.cos(f)*Math.cos(a),Math.sin(f),Math.cos(f)*Math.sin(a));let r=.012,g=.016,b=.034;const s=v.dot(SOL),e=v.dot(JORD),add=(R,G,B,k)=>{r+=R*k;g+=G*k;b+=B*k};
  add(1.8,1.7,1.5,ss(.965,.992,s));add(1,.92,.8,.32*Math.pow(Math.max(0,s),7));add(.95,1.02,1.15,2.3*ss(.16,.07,Math.abs(v.x+.18))*ss(.50,.68,v.y));add(.5,.72,1.1,.75*ss(.10,.02,Math.abs(v.y-.16-.05*Math.sin(a*2)))*(.4+.6*ss(-.4,.8,v.z)));add(.25,.55,1.25,2.2*ss(.90,.97,e));add(.20,.16,.55,.26*Math.pow(Math.max(0,.75*v.x-.2*v.y-.55*v.z),3)*2);
  if(v.y<.02){const k=ss(.02,-.05,v.y)*mark,n=.75+.25*Math.sin(a*9+Math.sin(a*23))*Math.exp(v.y*3),l=.46*n*(1-.35*ss(-.2,-1,v.y));r=r*(1-k)+l*k;g=g*(1-k)+l*.97*k;b=b*(1-k)+l*.95*k}
  const o=(j*w+i)*4;d[o]=r;d[o+1]=g;d[o+2]=b;d[o+3]=1}
 const t=new THREE.DataTexture(d,w,h,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;const p=new THREE.PMREMGenerator(rend),r=p.fromEquirectangular(t).texture;t.dispose();return r}
const perYta=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 mr;varying vec2 vMR;').replace('#include <begin_vertex>','#include <begin_vertex>\nvMR=mr;');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vMR;').replace('#include <roughnessmap_fragment>','float roughnessFactor=vMR.y;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMR.x;')};return m};
/* motorflamman: en vit kärna och en blå mantel i en enda form, med ljusa knutar i strålen som på riktiga raketer */
const tidU={value:0};export const flamTid=t=>tidU.value=t;
const flamMat=f=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false,uniforms:{t:tidU,k:{value:1},f:{value:new THREE.Color(...f)}},vertexShader:`attribute vec2 l;varying vec2 vL;varying vec3 vN,vV;uniform float t,k;void main(){vL=l;vec3 p=position;float w=1.+.06*sin(l.x*40.-t*60.)*l.x;p.xy=mix(p.xy,p.xy,w);p.z*=1.;vec4 m=modelViewMatrix*vec4(p,1.);vN=normalMatrix*normal;vV=-m.xyz;gl_Position=projectionMatrix*m;}`,fragmentShader:`varying vec2 vL;varying vec3 vN,vV;uniform vec3 f;uniform float t,k;void main(){float u=vL.x,e=abs(dot(normalize(vN),normalize(vV)));float a=pow(e,vL.y>.5?1.3:2.2)*pow(1.-u,vL.y>.5?1.1:1.7)*smoothstep(0.,.04,u);float d=vL.y>.5?.55+.9*pow(.5+.5*cos(u*34.),5.)*(1.-u):.8+.2*sin(u*26.-t*50.);vec3 c=vL.y>.5?mix(vec3(3.4,3.8,4.2),f*2.6,smoothstep(0.,.75,u)):f;gl_FragColor=vec4(c*a*d*k*(vL.y>.5?1.5:1.15),1.);}`});
const MOT=[[2.95,.46,-3.6,1],[-2.95,.46,-3.6,1],[5.35,-.16,-5.1,.46],[-5.35,-.16,-5.1,.46],[0,.14,-4.5,.52]];
const flamG=new Map();function flamGeo(M=MOT){if(flamG.has(M))return flamG.get(M);const l=[];for(const[x,y,z,k]of M)for(const c of[0,1]){const L=(c?5.2:8.5)*k,R=(c?.50:.80)*k,n=28,m=18,P=[],N=[],A=[],I=[];for(let i=0;i<=m;i++){const u=i/m,r=R*(c?(1-u*.9)*(1+.10*Math.cos(u*34)*(1-u)):(1+.28*Math.sin(u*2.4))*(1-u**2.2*.9));for(let j=0;j<=n;j++){const a=j/n*Math.PI*2;P.push(x+Math.cos(a)*r,y+Math.sin(a)*r,z-4.0*k-u*L);N.push(Math.cos(a),Math.sin(a),-.15);A.push(u,c)}}for(let i=0;i<m;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j,b=a+n+1;I.push(a,b,a+1,a+1,b,b+1)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('l',new THREE.Float32BufferAttribute(A,2));g.setIndex(I);l.push(g)}const q=mergeGeometries(l);flamG.set(M,q);return q}
const ENDA=[[0,0,4,1]];
/** en lös flamma som börjar i nollpunkten och pekar mot -z: kungens raket, spår efter kast */
export const flamma=(glans,k=1)=>{const o=new THREE.Mesh(flamGeo(ENDA),flamMat(glans));o.material.uniforms.k.value=k;o.renderOrder=4;o.frustumCulled=false;return o};
/* byter den blå lacken mot en annan färg */
const malaom=(m,f,var_)=>{const L=new THREE.Color(f),o=m.onBeforeCompile;m.onBeforeCompile=s=>{o.call(m,s);s.uniforms.lack={value:L};s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 lack;').replace(var_,var_+'\n{float b=smoothstep(.02,.16,diffuseColor.b-diffuseColor.r*1.25);float l=max(diffuseColor.b,.01);diffuseColor.rgb=mix(diffuseColor.rgb,lack*clamp(l*1.9,0.,1.15),b);}')};m.customProgramCacheKey=()=>'lack'+f+var_};
/* vingarna fjädrar och skrovet tar färg av ljuset omkring. g.userData.boj: x båda spetsarna uppåt, y vridning. g.userData.sken: färgen från tunnelns gelé */
function levande(g){const boj={value:new THREE.Vector2()},sken={value:new THREE.Color(0,0,0)},B='transformed.y+=boj.x*transformed.x*transformed.x*.024+boj.y*transformed.x*abs(transformed.x)*.024;',gjort=new Set();
 const d=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:THREE.DoubleSide});d.onBeforeCompile=s=>{s.uniforms.boj=boj;s.vertexShader='uniform vec2 boj;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+B)};d.customProgramCacheKey=()=>'skeppskugga';
 g.traverse(o=>{if(!o.isMesh)return;if(o.castShadow)o.customDepthMaterial=d;const m=o.material;if(gjort.has(m))return;gjort.add(m);if(m.isShaderMaterial){m.uniforms.boj=boj;m.vertexShader=m.vertexShader.replace('uniform float t,k;','uniform float t,k;uniform vec2 boj;').replace('p.z*=1.;',B.replaceAll('transformed','p'));return}
  const f=m.onBeforeCompile,ny=m.customProgramCacheKey();m.onBeforeCompile=(s,r)=>{f.call(m,s,r);s.uniforms.boj=boj;s.uniforms.sken=sken;s.vertexShader='uniform vec2 boj;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+B);s.fragmentShader='uniform vec3 sken;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=sken*diffuseColor.rgb*(.35+.65*abs(normal.y));')};m.customProgramCacheKey=()=>'levande'+ny});
 g.userData.boj=boj.value;g.userData.sken=sken.value}
/** Ett skepp. lack: annan färg än blå, för den andra spelaren. stall: landningsbenen ute. mark: månen speglas i undersidan */
export function skepp(D,{lack=null,glans=[.16,.62,2.1],stall=false,mark=false,rorlig=false}={}){
 const g=new THREE.Group(),env=mark?D.envMark:D.env,[tc,to,tn,mc,mo,mn]=D.T,S=D.delar.skepp,add=(q,m,sk=true)=>{const o=new THREE.Mesh(q,m);o.castShadow=sk;o.receiveShadow=sk;g.add(o);return o};
 const metall=(c,o,n,x={})=>new THREE.MeshPhysicalMaterial({map:c,roughnessMap:o,metalnessMap:o,roughness:1.35,metalness:1,normalMap:n,normalScale:new THREE.Vector2(.9,-.9),vertexColors:true,envMap:env,envMapIntensity:1.25,clearcoat:.3,clearcoatRoughness:.12,side:THREE.DoubleSide,...x});
 const top=metall(tc,to,tn),mot=metall(mc,mo,mn,{clearcoat:.25,envMapIntensity:1.15});
 if(lack){malaom(top,lack,'#include <map_fragment>');malaom(mot,lack,'#include <map_fragment>')}
 add(S.top,top);add(S.motor,mot);const fast=perYta(new THREE.MeshPhysicalMaterial({vertexColors:true,envMap:env,envMapIntensity:1.2,clearcoat:.35,clearcoatRoughness:.08,side:THREE.DoubleSide}));if(lack)malaom(fast,lack,'#include <color_fragment>');add(S.fast,fast);
 const glm=new THREE.MeshBasicMaterial({vertexColors:true,fog:false,side:THREE.DoubleSide});add(S.glod,glm,false);
 const gl=add(D.delar.glas.glas,new THREE.MeshPhysicalMaterial({color:0xbfdcff,metalness:0,roughness:.16,transparent:true,opacity:.07,envMap:env,envMapIntensity:2.2,specularIntensity:.22,depthWrite:false}),false);gl.renderOrder=3;
 if(stall)add(D.delar.stall.fast,fast);
 const eld=add(flamGeo(),flamMat(glans),false);eld.visible=false;eld.renderOrder=4;eld.frustumCulled=false;if(rorlig)levande(g);g.userData={...g.userData,eld,glas:gl,kraft(k){eld.visible=k>0;eld.scale.z=.35+.65*k;eld.position.z=(eld.scale.z-1)*6.6;eld.material.uniforms.k.value=k}};return g}
/** Kungens raket: röd, vit och lila. Nollpunkten är marken under fenorna och den pekar uppåt */
export function kungsraket(D,{mark=false}={}){const g=new THREE.Group(),K=D.delar.kungraket;for(const[k,q]of Object.entries(K)){const m=k=='glod'?new THREE.MeshBasicMaterial({vertexColors:true,fog:false}):perYta(new THREE.MeshPhysicalMaterial({vertexColors:true,envMap:mark?D.envMark:D.env,envMapIntensity:1.1,clearcoat:1,clearcoatRoughness:.04,side:THREE.DoubleSide})),o=new THREE.Mesh(q,m);o.castShadow=o.receiveShadow=k!='glod';g.add(o)}
 /* kronan runt nosen */const G=new THREE.MeshPhysicalMaterial({color:0xffb52e,metalness:1,roughness:.17,envMap:mark?D.envMark:D.env,envMapIntensity:1.3}),l=[new THREE.LatheGeometry([[.98,0],[1.10,.02],[1.12,.28],[1.0,.30],[.98,0]].map(p=>new THREE.Vector2(...p)),40)];for(let i=0;i<8;i++){const a=i/8*Math.PI*2,c=new THREE.ConeGeometry(.24,.62,4).rotateY(Math.PI/4+.0);c.translate(0,.55,0).rotateX(.16).translate(0,0,1.05).rotateY(a);l.push(c,new THREE.SphereGeometry(.10,12,8).translate(0,.90,1.20).rotateY(a))}const c=new THREE.Mesh(mergeGeometries(l.map(q=>{q=q.index?q.toNonIndexed():q;return q})),G);c.position.y=NOSY;c.castShadow=true;g.add(c);return g}
const NOSY=7.15;
