// Laddar Blender-modellerna och kopplar på texturerna
import{LAPP}from'./lapp.js';
import * as OPS from './opsis.js';
import * as THREE from 'three';
import {skins} from './present.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {snowify,uni} from './world.js';
import {addItems} from './prylar.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {mall,Figur} from './figur.js';
export const CAST=[
 {id:'L',name:'L:et',color:'#c4161c',ui:'#c4161c'},
 {id:'cat',name:'Missan',color:'#1f66d6',ui:'#2a6fdc'},
 {id:'fox',name:'Räven',color:'#ef6a12',ui:'#e8690f'},
 {id:'panda',name:'Pandan',color:'#129a78',ui:'#0f8f6f'},
 {id:'dragon',name:'Draken',color:'#7a35c9',ui:'#7a35c9'},
 {id:'L',hat:'prop',name:'Propeller-L',color:'#ffb80f',ui:'#e39a00'},
 {id:'L',hat:'pirate',name:'Pirat-L',color:'#24262c',ui:'#3a3d46'},
 {id:'L',hat:'crown',name:'Kung L',color:'#e23a8c',ui:'#d42f80'},
 {id:'opsis',name:'Opsis',color:'#1597c9',ui:'#1186b5'}];
// kaross, startnummer och randfärg per förare
const CAR=[['B',24,'#f4efe4'],['A',7,'#f4f4f4'],['C',12,'#1c1d20'],['B',88,'#f2f2ee'],['A',66,'#f5c518'],['C',3,'#c4161c'],['C',13,'#c9a24a'],['B',1,'#f6e2b0'],['A',9,'#f3ece2']];
// fordon att välja: 0 är figurens egen bil, resten är motorcyklar som alla kan köra. Lackade delar får figurens färg
export const RIDES=['Bil','KTM 890 Duke R','Racer','Cross','Chopper','Polis'];
export const okRide=r=>Number.isInteger(r)&&r>0&&r<RIDES.length?r:0;
// fw = framhjulets läge i gaffeln, bak = bakdäckets bredd, dy/dz/arm = hur föraren sitter, eld = avgasrörens mynningar
const MC=[null,{k:'D',eld:[[-.212,1.13,-1.36],[.212,1.13,-1.36]]},{k:'R',eld:[[-.225,.80,-1.40],[.225,.80,-1.40]]},{k:'X',eld:[[.225,.94,-1.40]]},{k:'C',fw:.56,bak:1.35,dy:.90,dz:-.30,arm:-1.92,eld:[[-.22,.34,-1.55]]},{k:'P',eld:[[-.225,.56,-1.35],[.225,.56,-1.35]]}];
export async function loadModels(tx,prog){
 const gl=new GLTFLoader();const catP=OPS.loadCat();const G=await Promise.all(['modeller','bilar','bana','natur','opsis','mc'].map(n=>gl.loadAsync(`assets/${n}.glb`)));prog();
 const catA=await catP;const FIG=await Promise.all(['louisel','kung','cat','fox','panda','dragon','monster'].map(n=>gl.loadAsync(`assets/${n}.glb`).then(q=>[n,mall(q)])));
 const mats={},nodes={};const flat=t=>{const c=t.clone();c.needsUpdate=true;return c};
 const std=(n,o)=>new THREE.MeshStandardMaterial({name:n,vertexColors:true,...o});const sunV={value:new THREE.Vector3()};
 // löv och barr: mjuka normaler från kronans form och ljus som lyser igenom
 const foliage=(n,map,o={})=>{const m=std(n,{map,alphaTest:.36,side:THREE.DoubleSide,roughness:.78,alphaToCoverage:true,...(({tr,gain,...q})=>q)(o)});const tr=o.tr||'vec3(1.0,1.15,.45)',ga=o.gain||1.5;m.onBeforeCompile=s=>{s.uniforms.sunV=sunV;s.uniforms.time=uni.time;s.vertexShader='uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nvec3 ip=instanceMatrix[3].xyz;float sw=sin(time*1.1+ip.x*.3+ip.z*.2+position.y*.35)*.012+sin(time*3.1+position.x*1.7+ip.z+position.y)*.006;transformed.xz+=sw*position.y*smoothstep(0.,3.,length(position.xz)+position.y*.3);\n#endif');s.fragmentShader='uniform vec3 sunV;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>\ndiffuseColor.rgb*=${ga.toFixed(2)};`).replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>\nfloat trn=pow(max(dot(normalize(vViewPosition),-sunV),0.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*${tr}*trn*1.1*directionalLights[0].color*RECIPROCAL_PI*vColor.r;`)};m.customProgramCacheKey=()=>'fol'+n;return m};
 const T2=(n,k,o={})=>std(n,{map:tx['m_'+k],normalMap:tx['m_'+k+'_n'],roughness:.88,...o});
 const NAT={needle_spruce:()=>foliage('needle_spruce',tx.needle_spruce,{gain:1.75}),needle_pine:()=>foliage('needle_pine',tx.needle_pine,{gain:1.55}),leaf_birch:()=>foliage('leaf_birch',tx.leaf_birch,{gain:1.0}),leaf_oak:()=>foliage('leaf_oak',tx.leaf_oak,{gain:1.05}),frond:()=>foliage('frond',tx.frond,{gain:1.0,roughness:.5}),fern:()=>foliage('fern',tx.m_fern,{gain:1.35}),grassm:()=>foliage('grassm',tx.m_grassm,{gain:1.35}),
  fir_bark:()=>T2('fir_bark','fir_bark',{color:0xd8ccc0}),pine_bark:()=>T2('pine_bark','pine_bark',{color:0xffd9b8}),bark_birch:()=>std('bark_birch',{map:tx.bark_birch,roughness:.75}),dead:()=>T2('dead','dead',{color:isl=>0}),roots1:()=>T2('roots1','roots1'),roots2:()=>T2('roots2','roots2'),stump:()=>T2('stump','stump'),ruin1:()=>T2('ruin1','ruin1'),ruin2:()=>T2('ruin2','ruin2'),ruin3:()=>T2('ruin3','ruin3'),
  cliff:()=>std('cliff',{map:tx.cliff,normalMap:tx.cliffN,roughness:.95,normalScale:new THREE.Vector2(.75,.75)}),slate:()=>{const m=std('slate',{map:tx.slate,normalMap:tx.slateN,roughness:.95,normalScale:new THREE.Vector2(.6,.6)});m.color.setRGB(2.1,1.95,1.7);m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec3 ra=texture2D(map,vMapUv).rgb;diffuseColor.rgb*=mix(ra,vec3(.20,.19,.175),.45);')};return m},concrete:()=>{const m=std('concrete',{map:tx.slate,roughness:.93});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec3 ca=texture2D(map,vMapUv).rgb,cb=texture2D(map,vMapUv*.23+.3).rgb;float cg=dot(ca,vec3(.33))*1.0+dot(cb,vec3(.33))*1.5;diffuseColor.rgb*=mix(vec3(.36,.34,.31),vec3(.50,.475,.435),clamp(cg,0.,1.));')};return m},masonry:()=>{const m=std('masonry',{map:tx.cliff,normalMap:tx.cliffN,roughness:.9});m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','vec2 mb=vMapUv*7.;float ro=floor(mb.y/.9);mb.x+=mod(ro,2.)*.8;vec2 mf=fract(mb/vec2(1.6,.9));vec2 me=min(mf,1.-mf)*vec2(1.6,.9);float mj=smoothstep(.02,.07,min(me.x,me.y));float mr=fract(sin(dot(floor(mb/vec2(1.6,.9)),vec2(12.9,78.2)))*43758.);vec4 mt=texture2D(map,vMapUv*1.3+mr);diffuseColor.rgb*=mt.rgb*mix(.35,1.,mj)*(.75+mr*.45);')};m.customProgramCacheKey=()=>'mas';return m}};
 delete NAT.dead;NAT.dead=()=>T2('dead','dead',{color:0xfff0dd});
 const texd={wood:['wood',.7],bark:['wood',.9],stone:['slate',.85]};
 const fix=m=>{const n=m.name.replace(/\.\d+$/,'');if(mats[n])return mats[n];if(NAT[n]){m=NAT[n]();}
  else{
  if(texd[n]){m.map=tx[texd[n][0]];m.normalMap=tx[texd[n][0]+'N'];m.color.set('#fff');m.roughness=texd[n][1]}
  

  if(n=='kraft'){m.roughness=.72}if(n.startsWith('suit_')){m.roughness=.62}
  if(n=='ice'){m.normalMap=tx.stoneN;m.normalScale.set(.3,.3)}
  if(n=='L_hud'){m.emissive=new THREE.Color('#ffd9b0');m.emissiveIntensity=.10;m.roughness=.42}
  if(n=='jelly'){m=new THREE.MeshPhysicalMaterial({name:n,color:0x3fdc2c,roughness:.06,transparent:true,opacity:.72,clearcoat:1,emissive:0x0f5a08,emissiveIntensity:.5})}
  if(n=='led')m.emissiveIntensity=2.2;if(n=='tail'||n=='lamp')m.emissiveIntensity=n=='lamp'?2.4:1.6;if(n=='glass')m.emissiveIntensity=2.2;
  }
  if(['needle_spruce','needle_pine','leaf_birch','leaf_oak','frond','fern','fir_bark','cliff','slate','concrete','masonry','ruin1','ruin2','ruin3','roots1','roots2','stump','dead','galv','seatb','seatr','tyrew','tyrer','tyrep','trussm','wood','stone','leaf','leafcore','roof','straw','bark','iron','palm'].includes(n))snowify(m);if(n=='potion')m.emissiveIntensity=.55;if(n=='palm')m.side=THREE.DoubleSide;
  if(n=='carbon'){m.onBeforeCompile=q=>{q.fragmentShader=q.fragmentShader.replace('#include <map_fragment>','')}}
  if(n=='glassw'||n=='lens'){m=new THREE.MeshPhysicalMaterial({name:n,color:0xdfeefa,transparent:true,opacity:n=='lens'?.18:.22,roughness:.03,clearcoat:1,envMapIntensity:1.6,depthWrite:false})}
  if(n=='ofur'){m.color.set('#fff');m.roughness=.9;m.vertexColors=true}if(n=='o_iris'){m.vertexColors=true}
  if(n=='galv'){m.roughness=.42;m.metalness=.75;m.color.set('#b9bec2')}if(n=='roof'){m.map=tx.wood;m.normalMap=tx.woodN;m.color.set('#e0573a')}if(n=='plaster'){m.normalMap=tx.slateN;m.normalScale.set(.12,.12);m.color.set('#efe6d4')}if(n=='tyre'||n=='tyrew'){m.color.set('#26262a');m.roughness=.82}
  if(['paint','plate','kart_strip'].includes(n))m.envMapIntensity=1.25;
  mats[n]=m;return m};
 for(const g of G)g.scene.children.slice().forEach(o=>{const L=[];o.updateMatrixWorld(true);o.traverse(c=>{if(c.isMesh){
   if(c.geometry.attributes.uv&&!c.geometry.attributes.uv1){}
   if(c.material.name=='L_hud'){const k=c.geometry.attributes.color,arr=new Float32Array(k.count*3);for(let i=0;i<k.count;i++)[k.getX(i),k.getY(i),k.getZ(i)].forEach((v,j)=>arr[i*3+j]=1-(1-v)*[.4,.55,.62][j]);c.geometry.setAttribute('color',new THREE.BufferAttribute(arr,3))}
   if(!c.geometry.attributes.color)c.geometry.setAttribute('color',new THREE.BufferAttribute(new Uint8Array(c.geometry.attributes.position.count*3).fill(255),3,true));
   c.material=fix(c.material);c.castShadow=c.receiveShadow=true;L.push(c)}});nodes[o.name]={o,L}});
 
 {const src=nodes.arrow.L;nodes.arrowR={L:src.map(m=>{const g=m.geometry.clone();g.applyMatrix4(new THREE.Matrix4().makeScale(-1,1,1));const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t}return{geometry:g,material:m.material}})}}
 const shared=new Set();for(const k in nodes)for(const m of nodes[k].L)shared.add(m.geometry);
 const ban={};const M={mallar:Object.fromEntries(FIG),mats,shared,sunV,brick(){const a=M.mat('masonry'),m=a.clone();m.name='masonry';m.side=THREE.DoubleSide;m.onBeforeCompile=a.onBeforeCompile;m.customProgramCacheKey=()=>'valv';return m},banner(b,W=6,y0=.25,H=1.1){const bk=b+'_'+W;if(ban[bk])return ban[bk];const c=document.createElement('canvas');c.width=1024;c.height=188;const g=c.getContext('2d'),[bg,fg,ac,t]=[['#c4161c','#fff','#ffc21a','GELÉKUPPEN'],['#1d3b57','#fff','#4fc36b','GELÉFABRIKEN'],['#ffc21a','#241a08','#c4161c','HÖNSEXPRESSEN'],['#f4f2ec','#16407a','#1f8fd0','RAKET & CO'],['#1f7a4a','#fff','#ffc21a','SNÖBOLLS GP']][b];g.fillStyle=bg;g.fillRect(0,0,1024,188);g.fillStyle=ac;g.beginPath();g.moveTo(0,188);g.lineTo(150,188);g.lineTo(230,0);g.lineTo(80,0);g.fill();g.beginPath();g.moveTo(1024,0);g.lineTo(930,0);g.lineTo(850,188);g.lineTo(1024,188);g.fill();g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';let fs=126;do{g.font=fs+'px Lilita';fs-=4}while(g.measureText(t).width>600);g.fillText(t,542,100);const x=new THREE.CanvasTexture(c);x.colorSpace=THREE.SRGBColorSpace;x.wrapS=THREE.RepeatWrapping;x.anisotropy=8;const m=new THREE.MeshStandardMaterial({map:x,roughness:.5,vertexColors:true,name:'ban'+W});m.onBeforeCompile=s=>{s.vertexShader='varying vec3 vBp;varying float vBn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBp=position;vBn=normal.z;');s.fragmentShader='varying vec3 vBp;varying float vBn;\n'+s.fragmentShader.replace('#include <map_fragment>','vec4 bt=texture2D(map,vec2(vBp.x/'+W.toFixed(3)+(W==6||W<5?'+.5':'')+',(vBp.y-'+y0.toFixed(3)+')/'+H.toFixed(3)+'));diffuseColor.rgb*=vBn>.3?bt.rgb:vec3(.35);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*.14;')};m.customProgramCacheKey=()=>'ban'+W;return ban[bk]=snowify(m)},parts:n=>nodes[n].L,mat:n=>mats[n]||fix(new THREE.MeshStandardMaterial({name:n,vertexColors:true})),merge:g=>mergeGeometries(g),
  make(n){const g=new THREE.Group();for(const m of nodes[n].L){const c=new THREE.Mesh(m.geometry,m.material);c.castShadow=c.receiveShadow=true;g.add(c)}return g}};
 // L:et, med originalluvan eller en annan mössa
 for(const k in M.mallar)for(const d of M.mallar[k].delar){shared.add(d.g);d.pals&&d.pals.forEach(q=>shared.add(q))}
 const DJUR={cat:1,fox:1,panda:1,dragon:1};
 // en vän i sitsen: samma figur som till fots, men sittande
 M.forare=(id,klipp)=>{const f=new Figur(M,id),g=new THREE.Group();f.spela(klipp,{mjuk:.001});f.plus={VL:0,HL:0,vrid:0,boj:0,nick:0,y:0};f.g.position.y=-.60;g.add(f.g);f.steg(.01);g.userData.fig=f;return g};
 /* piratens lapp satt inne i det nya ansiktet. Den gamla tas bort ur hatten, och den nya följer ansiktets form */
 let lappG=null;const pirat=f=>{const h=M.make('hat_pirate');h.updateMatrixWorld(true);if(!lappG){const v=new THREE.Vector3();h.traverse(m=>{if(!m.isMesh||m.material.name!='h_black')return;const g=m.geometry,P=g.attributes.position,I=g.index,b=[];for(let i=0;i<I.count;i+=3){const k=[I.getX(i),I.getX(i+1),I.getX(i+2)];if(k.some(j=>v.fromBufferAttribute(P,j).applyMatrix4(m.matrixWorld).y>1.12))b.push(...k)}g.setIndex(b)});
   lappG=new THREE.BufferGeometry();lappG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(LAPP.v).map(x=>x/1e4),3));lappG.setIndex(LAPP.f);lappG.computeVertexNormals();M.shared.add(lappG);M.lappM=new THREE.MeshStandardMaterial({name:'lapp',color:0x1b1c21,roughness:.62,side:THREE.DoubleSide})}
  const l=new THREE.Mesh(lappG,M.lappM);l.receiveShadow=true;f.fast('topp',h);f.fast(f.b.oga_H.parent.name,l)};
 M.L=(min,hat)=>{const f=new Figur(M,'louisel',{utan:hat?['luva']:[]}),g=f.g;f.min=min;g.userData.fig=f;if(hat){if(hat=='pirate')pirat(f);else f.fast('topp',M.make('hat_'+hat));if(hat=='prop'){const b=M.make('hat_prop_blade');b.position.set(-.05,1.61,0);f.fast('topp',b);f.blad=b}}return g};
 // ---------- päls: tolv skal med strån ovanpå varje pälsdel ----------
 const SH=12,furM={},ID=new THREE.Matrix4();const isFur=n=>n.startsWith('fur_')&&!/pink|nose|belly/.test(n);
 const furMat=m=>{const n=m.name;if(furM[n])return furM[n];const o=n=='ofur',f=new THREE.MeshStandardMaterial({name:'FUR'+n,color:m.color.clone(),roughness:.92,vertexColors:true});f.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.vertexShader='uniform float time;varying vec3 vFp;varying float vFh,vFl;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vFh=(float(gl_InstanceID)+1.)/${SH}.;vFl=${o?'color.a*.085':'.040'};vFp=position;transformed+=normal*vFl*vFh+vec3(sin(time*2.3+position.y*9.)*.05,-.30,-.12)*vFl*vFh*vFh;`);
  s.fragmentShader=`varying vec3 vFp;varying float vFh,vFl;float hf(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n`+s.fragmentShader.replace('#include <map_fragment>',`if(vFl<.004)discard;vec3 cc=floor(vFp*21.);vec3 ce=(cc+.5+(vec3(hf(cc),hf(cc+7.1),hf(cc+3.3))-.5)*.7)/21.;vec3 fq=(vFp+(ce-vFp)*vFh*.30)*165.;vec3 fi=floor(fq);float fr=hf(fi);vec3 fl2=vec3(hf(fi+1.3),hf(fi+5.7),hf(fi+9.1))-.5;vec3 ff=fract(fq)-.5-fl2*vFh*.5;float ft=vFh/mix(.45,1.,fr);if(ft>1.||length(ff)>.66*pow(max(0.,1.-ft),.6)+.05)discard;diffuseColor.rgb*=mix(.62,1.12,vFh)*(.86+fr*.28);`)};f.customProgramCacheKey=()=>'fur'+(o?1:0);return furM[n]=f};
 const make0=M.make;M.make=n=>{const g=make0(n);for(const m of g.children.slice())if(isFur(m.material.name)){const f=new THREE.InstancedMesh(m.geometry,furMat(m.material),SH);for(let i=0;i<SH;i++)f.setMatrixAt(i,ID);f.receiveShadow=true;f.castShadow=false;f.frustumCulled=false;f.userData.fur=1;g.add(f)}return g};
 // ---------- lack: metallic med klarlack, racerränder och fartdamm ----------
 const paints=CAST.map((c,i)=>{const[st,,ac]=CAR[i],p=new THREE.MeshPhysicalMaterial({name:'lack',color:new THREE.Color(c.color),vertexColors:true,metalness:.38,roughness:.36,clearcoat:1,clearcoatRoughness:.035,envMapIntensity:1.35});const S={A:'smoothstep(.012,.0,abs(abs(q.x)-.085)-.022)*step(.2,vPn.y)+smoothstep(.008,.0,abs(q.y-.40-.05*q.z)-.028)*step(.43,abs(q.x))*step(q.z,.4)*step(-.75,q.z)',B:'smoothstep(.008,.0,abs(abs(q.x)-.105)-.055)*step(.15,vPn.y)*step(abs(q.x),.4)',C:'smoothstep(.01,.0,abs(fract((q.z+q.y*.9)*2.6)-.5)-.13)*step(.40,abs(q.x))*step(abs(q.x),.62)+smoothstep(.01,.0,abs(abs(q.x)-.27)-.018)*step(.2,vPn.y)*step(.2,q.z)'}[st];
  p.onBeforeCompile=s=>{s.uniforms.uAc={value:new THREE.Color(ac)};s.vertexShader='varying vec3 vPp,vPn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPp=position;vPn=normal;');s.fragmentShader='uniform vec3 uAc;varying vec3 vPp,vPn;float pS=0.;float hp(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n'+s.fragmentShader.replace('#include <map_fragment>',`vec3 q=vPp;pS=clamp(${S},0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,uAc,pS);float dst=smoothstep(.42,.16,q.y)*(.25+.5*hp(floor(q*60.)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.14,.11),dst*.55);`).replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*(1.-pS);').replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\nvec3 fc=floor(vPp*420.);vec3 fk=vec3(hp(fc),hp(fc+3.7),hp(fc+8.1))-.5;normal=normalize(normal+fk*.16*(1.-pS)*smoothstep(9.,2.,length(vViewPosition)));')};p.customProgramCacheKey=()=>'lack'+st;return p});
 const numT=CAST.map((c,i)=>{const cv=document.createElement('canvas');cv.width=cv.height=128;const g=cv.getContext('2d');g.fillStyle='#f7f7f4';g.beginPath();g.arc(64,64,63,0,7);g.fill();g.lineWidth=5;g.strokeStyle='#17181b';g.beginPath();g.arc(64,64,58,0,7);g.stroke();g.fillStyle='#17181b';g.font='76px Lilita';g.textAlign='center';g.textBaseline='middle';g.fillText(CAR[i][1],64,69);const t=new THREE.CanvasTexture(cv);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.MeshPhysicalMaterial({map:t,transparent:true,roughness:.4,clearcoat:1,polygonOffset:true,polygonOffsetFactor:-2})});
 // ---------- Opsis: den riktiga katten med skelett, päls och ansikte ----------
 M.light=(sun,dir,sky,gnd,face)=>{OPS.LIGHT.uSunCol.value.copy(sun);OPS.LIGHT.uSunDir.value.copy(dir);OPS.LIGHT.uSky.value.copy(sky);OPS.LIGHT.uGround.value.copy(gnd);OPS.FACE.value.copy(face)};
 // Kattens skugga kastas av en enkel form per ben. Den riktiga, mjuka kroppen i skuggan tog lika lång tid som hela resten av bilden.
 const shM=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),shG=new THREE.SphereGeometry(1,12,9);M.shared.add(shG);let shL=null;
 const catShadow=cat=>{const m0=cat.fur.meshes[0],sk=m0.skeleton;m0.castShadow=false;if(!shL){shL=[];const g=m0.geometry,P=g.attributes.position,SI=g.attributes.skinIndex,SW=g.attributes.skinWeight,bx=sk.bones.map(()=>new THREE.Box3()),n=sk.bones.map(()=>0),v=new THREE.Vector3();
   for(let i=0;i<P.count;i++){let b=0,w=-1;for(let k=0;k<4;k++){const q=SW.getComponent(i,k);if(q>w){w=q;b=SI.getComponent(i,k)}}v.fromBufferAttribute(P,i).applyMatrix4(m0.bindMatrix).applyMatrix4(sk.boneInverses[b]);bx[b].expandByPoint(v);n[b]++}
   bx.forEach((b,i)=>{if(n[i]>P.count*.012)shL.push([i,b.getCenter(new THREE.Vector3()),b.getSize(new THREE.Vector3()).multiplyScalar(.53)])})}
  for(const[i,c,z]of shL){const m=new THREE.Mesh(shG,shM);m.position.copy(c);m.scale.copy(z);m.castShadow=true;m.frustumCulled=false;m.userData.sh=1;sk.bones[i].add(m)}};
 // antal pälslager: i menyn, för den man själv kör, för bilar nära och för bilar långt bort
 M.pals={meny:20,jag:18,nara:10,langt:5};
 M.cat=sc=>{const cat=new OPS.Cat(catA),g=new THREE.Group();g.add(cat.group);g.scale.setScalar(sc);cat.fur.uniforms.uScale.value=sc;
  const hb=cat.bones.head,gg=make0('opsis_goggles');cat.group.updateMatrixWorld(true);const hw=cat.group.worldToLocal(hb.getWorldPosition(new THREE.Vector3()));gg.scale.setScalar(1/.0415);gg.position.set(0,19.6-hw.y,2.5-hw.z);hb.add(gg);gg.traverse(m=>m.frustumCulled=false);
  const mo={...OPS.REST_MOTION},P=OPS.POSES;const SIT={...P.sit,hipsX:-.75,spineX:.42,chestX:.30,neckX:.12,headX:-.04,fFootY:7.6,fFootZ:4.4,fPawX:-.5,tailX:1.0,tailY:0,tailCurlX:.20,tailCurlY:0};let tb=2,ew=0,lq=0,sw=0,ss=0;
  const life=(t,dt)=>{tb-=dt;if(tb<0)tb=2.2+Math.random()*3;mo.blink=tb<.16?Math.abs(tb-.08)/.08:1;ew-=dt;if(ew<-3.5)ew=.35;mo.earTwitch=ew>0?Math.sin(ew/.35*Math.PI*2)*.5:0;mo.time=t};
  catShadow(cat);
  // Benens läge skrivs en gång per bild, till nästa av fyra texturer. Annars får processorn vänta på att grafikkortet läst klart, och det halverade farten.
  {const sk=cat.fur.meshes[0].skeleton,pool=[],up=sk.update;let n=0,last=-1;for(let i=0;i<4;i++){sk.computeBoneTexture();pool.push([sk.boneTexture,sk.boneMatrices])}sk.update=function(){if(M.bild&&last===M.bild)return;last=M.bild;[sk.boneTexture,sk.boneMatrices]=pool[n++&3];up.call(sk)}}
 cat.snap('sit',SIT);cat.fur.setQuality(lq=M.pals.meny);
  return{g,cat,quality(q){if(q!==lq){lq=q;cat.fur.setQuality(q)}},
   drive(t,dt,st,v,boost,done,air){life(t,dt);const tg={...SIT,headY:-st*.55,headZ:st*.12,neckY:-st*.25,earX:-Math.min(.5,v*.011)-(boost?.25:0),tailY:st*.7,fFootY:7.6+(done?2.5+Math.sin(t*9)*2.5:0),neckX:.12-(boost?.12:0)-(air?.15:0),smile:1,mouth:boost||done||air?.75:0,eyes:1};mo.tailWag=done?1:.25;mo.lookX=-st*.6;cat.blend(tg,Math.min(dt,.05));cat.apply(mo,0)},
   wind(x,y,z){cat.fur.uniforms.uLag.value.set(x,y,z)},
   // dansar på bakbenen. Armarna styrs direkt och hålls ut från kroppen, så att tassarna alltid syns var för sig
   dance(b,t,dt){life(t,dt);const f=b%1,s=Math.sin(b*Math.PI),e5=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10);let T,A,hop=0,rot=0;const L={bL:[0,0,0],bR:[0,0,0]};mo.walk=0;mo.lookX=s*.35;
    const UP={...P.stand,hipsX:-1.22,hipsY:.4,hipsZ:2.6,spineX:.10,chestX:.10,neckX:1.02,headX:0,bFootZ:2.8,bSplay:.10,tailX:.55,tailCurlX:.20,smile:1};
    if(b<4){T={...UP,headZ:s*.20,headY:s*.16,tailY:-s*.55,hipsY:.4-Math.abs(s)*.5,mouth:.35};mo.tailWag=.6;A=[[.05+.45*s,.75,.25,.1],[.05-.45*s,.75,.25,.1]];L.bL=[Math.max(0,s)*1.8,Math.max(0,s),0];L.bR=[Math.max(0,-s)*1.8,Math.max(0,-s),0];sw=s*.13}
    else if(b<5){const k=e5(f*1.4);T={...UP,hipsY:.4-2.0*k,earX:-.12};mo.tailWag=.2;A=[[-.30*k,.80,.15,0],[-.30*k,.80,.15,0]];sw=0}
    else if(b<6){hop=4*f*(1-f);rot=e5(f)*Math.PI*2;T={...UP,hipsY:1.0,mouth:.85,tailX:1.0};A=[[.75,.95,.1,.1],[.75,.95,.1,.1]];L.bL=[1.4,-1,.1];L.bR=[1.4,1,.1];sw=0}
    else if(b<7.1){T={...UP,headZ:-s*.14,mouth:.6,hipsY:.4-Math.abs(s)*.4};const q=Math.sin(t*8)*.22;A=[[.70+q,.90,.15,.1],[.70-q,.90,.15,.1]];mo.tailWag=1;sw=Math.sin(b*Math.PI*2)*.07}
    else{T={...UP,headY:.30,headZ:.14,mouth:.3,tailY:.6};A=[[-.20,.70,.15,0],[.80,.95+Math.sin(t*10)*.22,.1,.15]];mo.tailWag=.8;sw=-.05}
    const lp=1-Math.exp(-dt*9);cat.neckShift.set(0,-1.5,2.3);cat.arms||={L:A[0].slice(),R:A[1].slice()};for(let i=0;i<4;i++){cat.arms.L[i]+=(A[0][i]-cat.arms.L[i])*lp;cat.arms.R[i]+=(A[1][i]-cat.arms.R[i])*lp}for(const k in L)for(let i=0;i<3;i++)cat.limb[k][i]+=(L[k][i]-cat.limb[k][i])*lp;ss+=(sw-ss)*lp;cat.blend(T,Math.min(dt,.05));cat.apply(mo,0);cat.group.rotation.z=-ss;return{hop,rot}}}};
 // sätter ihop en komplett kart med förare. hi/lo = detaljnivåer
 const skin=skins(uni.time);M.ride=(ci,r,x=0,tom=false)=>okRide(r)?M.bike(ci,r,x,tom):M.kart(ci,x,tom);// tom = utan förare
 M.kart=(ci,sk=0,tom)=>{const c=CAST[ci],st0=CAR[ci][0],g=new THREE.Group(),body=new THREE.Group();g.add(body);const hi=[],lo=[];const add=(n,x,y,z,p=body)=>{const o=M.make(n);o.position.set(x,y,z);p.add(o);o.traverse(m=>{if(m.isMesh&&m.material.name=='paint')m.material=skin[sk]||paints[ci]});return o};
  hi.push(add('kart'+st0,0,0,0));lo.push(add('kart'+st0+'_lo',0,0,0));{const[y,z,a]={A:[.5795,1.02,.235],B:[.7555,1.02,.105],C:[.7425,.98,.19]}[st0];const n=new THREE.Mesh(new THREE.CircleGeometry(.108,28),numT[ci]);n.rotation.order='YXZ';n.rotation.set(-Math.PI/2+a,0,0);n.position.set(0,y,z);body.add(n)}
  const st=add('steer',0,.82,.22);st.rotation.order='YXZ';st.rotation.x=.9;const wh=[];for(const[x,z,s]of[[-.80,.78,1],[.80,.78,1],[-.82,-.88,1.08],[.82,-.88,1.08]]){const p=new THREE.Group();p.position.set(x,.35*s,z);p.scale.setScalar(s);const w=new THREE.Group(),a=M.make('wheel'),b=M.make('wheel_lo');w.add(a,b);hi.push(a);lo.push(b);p.add(w);g.add(p);wh.push(p)}
  const drv=new THREE.Group();body.add(drv);let head,cat=null;if(tom)head=new THREE.Group();else if(c.id=='opsis'){cat=M.cat(.052);drv.position.set(0,.42,-.26);drv.add(cat.g);head=new THREE.Group()}else if(c.id=='L'){drv.position.set(0,.40,-.27);head=M.L('fokus',c.hat);drv.add(head)}else{drv.position.set(0,.42,-.26);head=M.forare(c.id,'kor');drv.add(head)}
  const fm=new THREE.MeshBasicMaterial({color:new THREE.Color(1.2,3.2,7),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false});const fl=[];for(const s of[-1,1]){const f=new THREE.Mesh(new THREE.ConeGeometry(.13,1.1,12,1,true),fm);f.rotation.x=-Math.PI/2;f.position.set(s*.283,.87,-2.08);f.visible=false;body.add(f);fl.push(f)}
  const sh=new THREE.Mesh(new THREE.SphereGeometry(2.0,32,20),new THREE.MeshPhysicalMaterial({color:0x8fd8ff,transparent:true,opacity:.24,roughness:.02,envMapIntensity:2.6,clearcoat:1,depthWrite:false,emissive:0x2a86d8,emissiveIntensity:.35}));sh.position.y=.9;sh.visible=false;g.add(sh);
  for(const o of[...hi,...lo,...drv.children]){const L=[];o.traverse(m=>{if(m.isMesh&&!m.userData.fur&&!m.isSkinnedMesh&&!m.userData.sh)L.push(m)});L.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count);L.forEach((m,i)=>m.castShadow=i<3)}const fu=[];g.traverse(m=>{if(m.userData.fur)fu.push(m)});let cur=null;const lod=(k,jag)=>{cat&&cat.quality(jag?M.pals.jag:k?M.pals.nara:M.pals.langt);if(cur===k)return;cur=k;for(const o of hi)o.visible=k;for(const o of lo)o.visible=!k;for(const o of fu)o.count=k?SH:4};lod(true);const skugg=on=>{if(cur){for(const o of hi)o.visible=!on;for(const o of lo)o.visible=on}};
  return{lod,skugg,cat,g,body,steer:st,wheels:wh,drv,head,flames:fl,shield:sh}};
 // motorcykel: allt sitter i body så att hela ekipaget lutar i kurvorna. Gaffeln vrids runt styraxeln
 const blink=function(_,__,___,____,m){const t=(uni.time.value*2.4+(m.name=='blar'?.5:0))%1;m.emissiveIntensity=t<.5&&(t*8)%1<.6?7:.25;m.uniformsNeedUpdate=true};
 M.bike=(ci,r,sk=0,tom)=>{const c=CAST[ci],mc=MC[r],st0=mc.k,g=new THREE.Group(),body=new THREE.Group();g.add(body);const hi=[],lo=[],fu=[];const pair=(n,p)=>[n,n+'_lo'].map((q,i)=>{const o=M.make(q);o.traverse(m=>{if(!m.isMesh)return;if(m.material.name=='paint')m.material=skin[sk]||paints[ci];else if(sk&&(st0=='D'&&m.material.name=='vit'||m.material.name=='polbla'))m.material=skin[sk];else if(m.material.name.startsWith('bla')&&m.material.name.length==4)m.onBeforeRender=blink});p.add(o);(i?lo:hi).push(o);return o});
  pair('mc'+st0,body);const head0=new THREE.Group(),turn=new THREE.Group(),fork=new THREE.Group();head0.position.set(0,1.02,.47);head0.rotation.x=-.553;fork.rotation.x=.553;head0.add(turn);turn.add(fork);body.add(head0);pair('mcfork'+st0,fork);
  const spin=[[fork,0,-.60,mc.fw||.37],[body,0,.42,-.80]].map(([p,x,y,z],i)=>{const w=new THREE.Group();w.position.set(x,y,z);if(i&&mc.bak)w.scale.x=mc.bak;p.add(w);pair('mcwheel'+st0,w);return w});
  const num=(p,x,y,z,rx,ry,r)=>{const n=new THREE.Mesh(new THREE.CircleGeometry(r,28),numT[ci]);n.rotation.set(rx,ry,0,'YXZ');n.position.set(x,y,z);p.add(n)};
  if(st0=='X'){num(fork,0,.13,.164,0,0,.092);for(const s of[-1,1])num(body,s*.189,.775,-.43,0,s*Math.PI/2,.09)}else if(st0=='R')for(const s of[-1,1])num(body,s*.262,.70,.44,0,s*Math.PI/2,.105);
  const drv=new THREE.Group();body.add(drv);let head,cat=null,dy=mc.dy||.92;if(tom)head=new THREE.Group();else if(c.id=='opsis'){dy=.90;drv.position.set(0,dy,-.30);cat=M.cat(.048);drv.add(cat.g);head=new THREE.Group()}else if(c.id=='L'){dy=.90;drv.position.set(0,dy,-.34);head=M.L('fokus',c.hat);head.scale.setScalar(.92);drv.add(head)}
  else{drv.position.set(0,dy,-.30);head=M.forare(c.id,'mc');head.userData.fig.plus.VL=head.userData.fig.plus.HL=-(mc.arm||-1.5)-1.5;drv.add(head)}
  const fm=new THREE.MeshBasicMaterial({color:new THREE.Color(1.2,3.2,7),transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}),fl=[];for(const q of mc.eld){const f=new THREE.Mesh(new THREE.ConeGeometry(.12,1.1,12,1,true),fm);f.rotation.x=-Math.PI/2+.2;f.position.set(...q);f.visible=false;body.add(f);fl.push(f)}
  const sh=new THREE.Mesh(new THREE.SphereGeometry(1.75,32,20),new THREE.MeshPhysicalMaterial({color:0x8fd8ff,transparent:true,opacity:.24,roughness:.02,envMapIntensity:2.6,clearcoat:1,depthWrite:false,emissive:0x2a86d8,emissiveIntensity:.35}));sh.position.y=1.0;sh.visible=false;g.add(sh);
  for(const o of[...hi,...lo]){const L=[];o.traverse(m=>{if(m.isMesh)L.push(m)});L.sort((a,b)=>b.geometry.attributes.position.count-a.geometry.attributes.position.count);L.forEach((m,i)=>m.castShadow=i<4)}g.traverse(m=>{if(m.userData.fur)fu.push(m)});let cur=null;const lod=(k,jag)=>{cat&&cat.quality(jag?M.pals.jag:k?M.pals.nara:M.pals.langt);if(cur===k)return;cur=k;for(const o of hi)o.visible=k;for(const o of lo)o.visible=!k;for(const o of fu)o.count=k?SH:4};lod(true);const skugg=on=>{if(cur){for(const o of hi)o.visible=!on;for(const o of lo)o.visible=on}};
  return{mc:true,lod,skugg,cat,g,body,turn,spin,wheels:[],steer:new THREE.Group(),drv,dy,head,flames:fl,shield:sh}};
 // stående figur som dansar bredvid bilen (menyn). update(t): t i taktslag
 const ease=x=>x<0?0:x>1?1:x*x*(3-2*x),hop=x=>x<0||x>1?0:4*x*(1-x);
 M.figure=ci=>{const c=CAST[ci],g=new THREE.Group(),r=new THREE.Group();g.add(r);
  if(c.id=='L'){const A=M.L(null,c.hat),fig=A.userData.fig;r.add(A);fig.plus={boj:0,ta:0,huv:0};
   // halva musikens takt. Alla rörelser är mjuka kurvor och går dessutom genom en fjäder, så inget hoppar
   const S1={x:0,b:0,q:0},V1={x:0,b:0,q:0};const spr=(k,to,dt,w)=>{const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++){V1[k]+=((to-S1[k])*w*w-V1[k]*2*w*.62)*h;S1[k]+=V1[k]*h}return S1[k]};const sm=x=>x<=0?0:x>=1?1:x*x*x*(x*(x*6-15)+10);
   return{g,ci,update(t,dt){dt=Math.min(dt,.05);const b=(((t*.68)%8)+8)%8,f=b%1;let y=0,q=0,x=0,rot=0,bd=0;const sw=Math.sin(b*Math.PI);
     if(b<4){const a=Math.floor(b)%2?1:-1,k=f/.62;x=a*(-.17+.34*sm(k));y=hop(Math.min(1,k))*.20;q=k<1?.09*Math.sin(k*Math.PI):-.13*Math.sin((f-.62)/.38*Math.PI);bd=a*.30*Math.cos(sm(f)*Math.PI)}   // små gungande skutt
     else if(b<5){q=-.30*sm(f*1.25);bd=.10*Math.sin(f*Math.PI*2)}                                                                                       // hukar sig och laddar
     else if(b<6){const k=f/.92;y=hop(Math.min(1,k))*.85;q=k<1?.26*Math.cos(k*Math.PI)*(k<.5?1:.35):-.1;rot=ease(k)*Math.PI*2}                             // glädjeskutt med ett lugnt varv
     else{bd=.46*Math.sin((b-6)*Math.PI);x=.10*Math.sin((b-6)*Math.PI);q=.07*Math.sin((b-6)*Math.PI*2)-(b<6.3?.20*(1-(b-6)/.3):0)}                       // vajar skönt
     x=spr('x',x,dt,13);bd=spr('b',bd,dt,11);q=spr("q",q,dt,13);r.position.set(x,y,0);r.scale.set(1-q*.5,1+q,1-q*.5);r.rotation.set(0,rot,-bd*.10);
     // huvudet och tofsen kommer lite efter kroppen, foten klappar takten och ansiktet följer med i dansen
     fig.plus.boj=bd*1.15;fig.plus.huv=-V1.b*.05;fig.plus.ta=b<4||b>=6?Math.max(0,Math.sin(b*Math.PI*2))*.45:b<5?0:-.5*Math.sin(f*Math.PI);fig.min=b<4?'glad':b<5?'lurig':b<6?'jublar':'skratt';if(fig.blad)fig.blad.rotation.y+=dt*(y>.3?22:9);fig.steg(dt)}}}
  if(c.id=='opsis'){const q=M.cat(.064);r.add(q.g);q.cat.snap('stand');return{g,ci,update(t,dt){const b=((t*.5%8)+8)%8,o=q.dance(b,t*.536,Math.max(dt,.001));r.position.y=o.hop*.62;r.rotation.y=o.rot;q.wind(0,-o.hop*.2,0)}}}
  const S=1.32;r.scale.setScalar(S);const fig=new Figur(M,c.id).spela('tom',{mjuk:.001});r.add(fig.g);const P=fig.plus={y:0,VL:0,HL:0,VU:0,HU:0,VB:0,HB:0,VX:0,HX:0,VF:0,HF:0,VK:0,HK:0,boj:0,vrid:0,nick:0,huv:0,huk:0,los:0,sv:.6};
  return{g,ci,fig,update(t,dt){t*=.75;const b=((t%8)+8)%8,f=b%1,sw=Math.sin(t*Math.PI),bn=Math.abs(sw),d=(1-Math.cos(t*2*Math.PI))/2;const T={y:0,VL:0,HL:0,VU:.2,HU:.2,VB:.25,HB:.25,VX:0,HX:0,VF:0,HF:0,VK:0,HK:0,boj:sw*.10,vrid:0,nick:0,huv:sw*.16,huk:.12,los:0,sv:.6};let rot=0,min='glad';
    if(b<4){const V=Math.max(0,sw),H=Math.max(0,-sw),k=ci==2?1.1:.6;T.y=bn*.10;T.VF=V*k;T.HF=H*k;T.VK=V*k*1.5;T.HK=H*k*1.5;T.VU=1.75+.7*sw;T.HU=1.75-.7*sw;T.VX=.45+.3*sw;T.HX=.45-.3*sw;T.vrid=sw*.25;T.huk=.12+.2*(1-bn)}
    else if(b<6){T.VL=1.3+.9*Math.sin(t*Math.PI*2);T.HL=1.3-.9*Math.sin(t*Math.PI*2);T.VU=T.HU=.3;T.VB=T.HB=.8;T.y=0;T.huk=.15+.3*(1-d);T.vrid=sw*.5;T.nick=d*.18;if(ci==3)T.boj*=2.4;min='ler'}
    else if(b<7){const q=ease(f*1.3);T.huk=.12+.62*q;T.nick=.28*q;T.VL=T.HL=-.6*q;T.VU=T.HU=.35+.2*q;T.VB=T.HB=.5;min='lurig'}
    else{const q=f/.82,h=hop(q);T.y=h*.75;rot=ease(q)*Math.PI*2*(ci==4||ci==1?1:0);T.VU=T.HU=2.7;T.VF=.6*h;T.HF=-.3*h;T.VK=1.0*h;T.HK=.8*h;T.nick=-.22*h;T.los=h;T.huk=q>1?.35:.05;T.sv=1.2;min='jublar'}
    const lp=1-Math.exp(-dt*13);for(const n in P)P[n]+=(T[n]-P[n])*(n=='y'?1:lp);fig.min=min;fig.steg(dt);r.rotation.y=rot}}};
 return addItems(M)}
