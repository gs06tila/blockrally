// Sakerna på Vinterkvällen. Formerna kommer från assets/vinter.glb och hämtas först när ön behöver dem.
// Lyktorna: ljuset är målat i materialet. Lågan ritas i glasrutorna, isen lyser inifrån och en gloria syns på långt håll. Inga riktiga lampor.
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {nivaer,egen} from './lod.js';
import {uni} from './world.js';
let hamtat=null,F=null;
export const hamtaVinter=()=>hamtat||(hamtat=new GLTFLoader().loadAsync('assets/vinter.glb').then(g=>{F={};g.scene.traverse(o=>{if(!o.isMesh)return;const G=o.geometry,q=new THREE.BufferGeometry();/* namnen blir likadana vad filen än kallar dem */for(const k in G.attributes)q.setAttribute(k.toLowerCase().startsWith('_')?k.toLowerCase():k,G.attributes[k]);q.setIndex(G.index);F[o.name]=q});return F}).catch(e=>{hamtat=null;throw e}));
export const vinterForm=n=>F&&F[n];
// låga: var lågan brinner, i sakens egna mått. mått: hur stor lågan är. glod: hur stor glorian är. krok: var något kan hängas
export const SORT={lykta:{laga:[0,-.63,0],matt:.105,glod:1.5},islykta:{laga:[0,2.88,0],matt:.27,glod:5,glas:'islykta_glas'},lyktstolpe:{krok:[.613,2.638,0]},
 // släden: fram är +z. en och tva är var man sitter (dynans ovansida), rep är där händerna håller
 slade:{laga:[0,1.245,1.10],matt:.064,glod:1.1,en:[[0,.55,-.25]],tva:[[0,.55,.14],[0,.55,-.70]],rep:[[-.16,.72,.50],[.16,.72,.50]]},
 // palatset: ljus 0 är kallt och mörkt, 1 är varmt i alla fönster. tron: där kungen sitter, port: mitt i porten
 ispalats:{palats:1,laga:[0,5.5,-1],matt:1.5,tron:[0,6.12,.1],port:[0,0,2.6]},
 // kungens egen lykta: hänger i bygeln, y = 0 är där han håller
 kungslykta:{laga:[0,-.615,0],matt:.105,glod:1.5},
 // stugorna: skorsten = där röken kommer ut
 stuga1:{hus:1,laga:[.2,1.5,3.1],matt:1,glod:3.2,skorsten:[1.25,5.6,-1]},stuga2:{hus:1,laga:[0,1.5,2.9],matt:1,glod:3.2,skorsten:[-1.55,5.6,-.55]},stuga3:{hus:1,laga:[0,1.5,3.],matt:1,glod:3.2,skorsten:[-1.35,5.25,-1]}};
const HUVUD=`attribute vec3 _yta;attribute vec4 aL;varying vec3 vY,vLo,vLn,vKam;varying vec3 vLj;uniform float time;`;
const LJUS=`varying vec3 vY,vLo,vLn,vKam,vLj;uniform float time;uniform vec3 laga;uniform float matt;
float h1(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
float br(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
const vec3 VARM=vec3(1.,.40,.07);`;
function material(S,glas){const hus=S.hus,bit=glas||hus;const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,transparent:!!glas,depthWrite:true,side:THREE.FrontSide,envMapIntensity:1.1});
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uni.time,laga:{value:new THREE.Vector3(...S.laga||[0,0,0])},matt:{value:S.matt||1}});
  s.vertexShader=(bit?'attribute vec3 _bit;varying vec3 vBit;varying float vBort;\n':'')+HUVUD+'\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vColor.rgb*=vColor.rgb;/* färgen är sparad med rot, så att mörka toner får plats i en byte */vY=_yta;vLo=position;vLn=normal;float fl=sin(time*7.3+aL.z*40.)*.04+sin(time*12.7+aL.z*91.)*.03+sin(time*3.1+aL.z*17.)*.04;vLj=vec3(aL.x*(1.+fl),aL.y,aL.z);
   mat4 Wm=modelMatrix*instanceMatrix;vec3 kv=cameraPosition-Wm[3].xyz;vKam=vec3(dot(Wm[0].xyz,kv),dot(Wm[1].xyz,kv),dot(Wm[2].xyz,kv))/dot(Wm[0].xyz,Wm[0].xyz);
   ${bit?'vec3 bi=_bit*8.;vBit=bi;vBort=0.;':''}${glas?`/* bitarna lossnar en i taget, uppifrån, flyger utåt och faller */float rb=fract(sin(dot(bi,vec3(41.3,17.9,29.1)))*917.3),e=clamp((aL.y-.22-.38*mix(rb,1.-bi.y/2.7,.5))/.40,0.,1.),b1=smoothstep(0.,.22,aL.y);vBort=e;
   vec3 ut=normalize(vec3(bi.x,.0,bi.z)),d=position-bi;float a=e*(3.+5.*rb),ca=cos(a),sa=sin(a);vec3 ax=normalize(vec3(-ut.z,.4*(rb-.5),ut.x));d=d*ca+cross(ax,d)*sa+ax*dot(ax,d)*(1.-ca);
   transformed=bi+d*(1.-e*e)+ut*(b1*.035*rb+e*(.8+1.3*rb))+vec3(0.,e*(.9+rb)-e*e*(1.6+1.4*bi.y*.6),0.);`:''}`);
  s.fragmentShader=(bit?'varying float vBort;varying vec3 vBit;\n':'')+LJUS+'\n'+s.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
   vec3 vd=normalize(vLo-vKam),til=laga-vLo;float dl=length(til),is=vY.z*${glas?'1.':'step(.88,vY.y)'},varm=vY.z*step(vY.y,.88),ruta=step(.5,vY.x),lj=vLj.x;vec3 glo=vec3(0.);
   ${glas?`float frost=br(vLo*5.+3.)*.6+br(vLo*17.)*.4;diffuseColor.a=clamp(vY.y*(.72+.5*frost),0.,1.)*(1.-smoothstep(.55,1.,vBort));diffuseColor.rgb*=.9+.35*frost;glo+=mix(vec3(.25,.6,.9),VARM*1.5,lj)*smoothstep(.02,.22,vLj.y)*(1.-vBort)*smoothstep(.62,1.,vY.y)*.5;`:''}
   ${hus?`if(ruta>.5){/* fönstret: ett varmt rum en bit innanför rutan, med gardiner vid kanterna */
    vec3 nn=normalize(vLn),tx=normalize(cross(vec3(0.,1.,0.),nn)),o=vLo-vBit;float hw=vY.z,u=dot(o,tx),v=o.y;vec3 ri=vd/max(.15,-dot(vd,nn));vec2 p=vec2(u,v)+vec2(dot(ri,tx),ri.y)*.9;float fr=br(vLo*4.)*.5+br(vLo*11.)*.5,e=abs(u)/hw,ev=max(e,abs(v)/hw);
    vec2 lp=p-vec2(.25*sin(vLj.z*50.),.22);float sken=exp(-dot(lp,lp)*1.5),lampa=smoothstep(.17,.10,length(lp*vec2(1.,1.25)));
    vec3 rum=vec3(1.,.40,.075)*(.42+1.05*sken)+vec3(1.,.72,.34)*lampa*2.2;/* bordet och det som står på det */float m1=smoothstep(.03,-.03,p.y+.42),m2=smoothstep(.20,.16,length((p-vec2(-.42,-.30))*vec2(1.,.8)));rum*=1.-.72*max(m1,m2);
    float vag=.035*sin(u*38./max(hw,.4)),kg=.60+.13*v/hw*sign(v)*step(0.,v)-.10*(1.-abs(v)/hw),gar=smoothstep(kg-.02,kg+.03,e+vag*.3)*step(.6,vY.y);rum=mix(rum,vec3(.95,.17,.06)*(.62+.25*sin(u*46.))*(.6+.6*sken),gar*.92);
    vec3 mork=mix(vec3(.02,.035,.09),vec3(.26,.40,.62),smoothstep(.62,1.25,ev*.72+fr*.5));mork=mix(mork,mork*.6+vec3(.05,.015,.02),gar*.6);
    diffuseColor.rgb=mork*.4*(1.-lj*.7);glo+=mork*.5*(1.-lj)+rum*lj;}else if(ruta>2.){`:S.palats?`if(ruta>.5){/* isfönster: frost vid kanterna, och ett varmt sken som stiger inifrån */float a=br(vLo*vec3(.9,.5,.9)),b=br(vLo*3.+4.),c=br(vLo*9.);vec3 kall=mix(vec3(.025,.07,.19),vec3(.20,.42,.70),smoothstep(.45,1.05,a*.5+b*.35+c*.3));vec3 varm=vec3(1.,.40,.075)*(.55+.75*a)+vec3(1.,.70,.30)*smoothstep(.55,.95,b)*.45;diffuseColor.rgb=kall*.4*(1.-lj*.7);glo+=mix(kall*.6,varm*(.75+.35*c),lj);}else if(ruta>2.){`:'if(ruta>.5){'}/* rutan: lågan ligger mitt i lyktan, så den räknas ut längs blicken genom glaset */
    vec2 dh=normalize(vd.xz+1e-5);float t=dot(til.xz,dh)/max(.05,dot(vd.xz,dh));vec3 p=vLo+vd*t-laga;vec2 q=vec2(dot(p.xz,vec2(-dh.y,dh.x)),p.y)/matt;
    float vk=atan(vLo.x-laga.x,vLo.z-laga.z)/6.28318*6.;vk=abs(fract(vk+.5)-.5)*2.;/* 1 vid stolpen, 0 mitt på rutan. Frosten växer in från kanterna */float fr=br(vLo*2.4/matt)*.5+br(vLo*6.5/matt)*.3+br(vLo*vec3(14.,5.,14.)/matt)*.2,kant=smoothstep(.35,1.15,vk*.62+fr*.75+.16*smoothstep(.6,2.2,abs(q.y)));
    vec3 mork=mix(vec3(.03,.06,.15),vec3(.30,.47,.72),kant*(1.-lj*.8))*(1.-lj*.75);
    q.x+=sin(time*5.+vLj.z*30.+q.y*2.)*.07*max(0.,q.y+.6);float yy=q.y+.15,w=.50*sqrt(max(0.,1.-pow(abs(yy-.0)/ (yy>0.?1.55:.62),1.6)));float L=smoothstep(w+.10,w-.16,abs(q.x))*step(-.62,yy)*step(yy,1.55),K=smoothstep(w*.62+.06,w*.62-.16,abs(q.x))*step(-.55,yy)*step(yy,.95);
    float ljusst=step(abs(q.x),.30)*step(q.y,-.62)*step(-3.2,q.y);vec3 inne=mork+ljusst*mix(vec3(.10,.12,.18),vec3(1.1,.72,.38)*exp((q.y+.6)*.55),lj)*(1.-kant*.7);
    float r=length(q*vec2(1.,.8));inne+=lj*(vec3(1.,.33,.035)*(.55*exp(-r*.36)+.20)+vec3(1.,.55,.12)*.42*exp(-r*r*.45));inne=mix(inne,vec3(2.1,.80,.12),L*lj);inne=mix(inne,vec3(3.2,2.3,1.0),K*lj);
    diffuseColor.rgb=mork*.35;glo+=inne*.8;}
   else{float nl=dot(normalize(vLn),til/max(dl,.001)),R=matt*7.;
    /* ljuset som faller på järnet, snön och pelarna */${hus?'glo+=(diffuseColor.rgb*.9+.03)*vec3(1.,.42,.09)*lj*varm*2.2;':`glo+=diffuseColor.rgb*VARM*lj*1.0*max(0.,nl*.65+.35)/(1.+dl*dl/(R*R)*2.2);`}
    /* isen släpper igenom ljuset och glöder inifrån */float djup=br(vLo*vec3(3.,1.3,3.)/(matt*2.6)+7.);glo+=is*lj*${hus?'.0':S.palats?'.16':'1.'}*VARM*(.95*exp(-dl/(R*.85))+.10)*(.35+1.*djup);diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.50,.17),is*lj*${hus?'.0':S.palats?'.25':'1.'}*exp(-dl/(R*1.6)));
    float fk=pow(1.-abs(dot(normalize(vLn),vd)),2.5);glo+=is*(1.-lj*.5)*(vec3(.05,.20,.38)*(.28+.5*djup)+vec3(.25,.55,.85)*fk*.4)*${glas?'.35':'.55'};
    ${S.palats?'float vf=max(0.,vY.x)*2.2*step(vY.x,.5);diffuseColor.rgb*=mix(vec3(1.),vec3(1.,.70,.42),vf*lj*.8);glo+=vec3(1.,.38,.06)*vf*lj*(.45+.6*djup);':''}diffuseColor.rgb*=1.-is*.25*(1.-djup);}`)
   .replace('#include <roughnessmap_fragment>',`float roughnessFactor=ruta>.5?.14:${glas?'.16':'1.-vY.y*.9'};`).replace('#include <metalnessmap_fragment>','float metalnessFactor=vY.x<-.5?.85:0.;')
   .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=glo;')};
 m.customProgramCacheKey=()=>'vinter'+(glas?1:hus?2:S.palats?3:0);return m}
// glorian: ett mjukt sken som alltid vänder sig mot kameran och aldrig blir mindre än några punkter
const gloria=()=>new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{time:uni.time},vertexShader:`attribute vec4 iP,aL;uniform float time;varying vec2 vU;varying float vS;void main(){vU=position.xy*2.;vec4 c=viewMatrix*modelMatrix*vec4(iP.xyz,1.);float d=max(.1,-c.z),r=max(iP.w,d*.030);vS=aL.x*(1.+.05*sin(time*7.3+aL.z*40.))*mix(.16,1.,smoothstep(6.,50.,d))*mix(1.,smoothstep(18.,60.,d),aL.y);c.xyz*=max(.2,1.-iP.w*.55/d);c.xy+=position.xy*2.*r*step(.001,aL.x);gl_Position=projectionMatrix*c;}`,
 fragmentShader:`varying vec2 vU;varying float vS;void main(){float r=length(vU);if(r>1.)discard;float k=1.-r;vec3 c=vec3(1.,.40,.08)*(k*k*.36+pow(k,6.)*.9)+vec3(1.,.85,.55)*pow(k,18.)*1.2;gl_FragColor=vec4(c*vS,1.);}`});
const X=new THREE.Matrix4(),Q=new THREE.Quaternion(),UPP=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),SK=new THREE.Vector3();
/* En sort i många exemplar. lista: [{x,y,z,r,s}] i gruppens mått (y = marken, eller kroken för den hängande lyktan).
   satt(i,ljus) tänder mjukt, satt(i,ljus,true) direkt. spracka(i,varde): 0 hel is, 1 all is borta. steg(dt,t,kamera) varje bild. slapp() när ön lämnas */
export class Lyktor{constructor(grupp,lista,sort='lykta'){const S=this.S=SORT[sort],n=lista.length;this.grupp=grupp;this.l=lista.map((p,i)=>({...p,s:p.s||1,r:p.r||0,ljus:0,mal:0,brist:0,fro:(i*.618+.13)%1}));this.n=n;this.m=[];
  const G=F[sort],mat=material(S),skapa=(g,m,niv)=>{const q=new THREE.BufferGeometry();for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);const a=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage);q.setAttribute('aL',a);const o=new THREE.InstancedMesh(q,m,n);o.instanceMatrix.setUsage(THREE.DynamicDrawUsage);o.frustumCulled=false;o.castShadow=niv==-2;o.receiveShadow=true;o.count=0;o.visible=false;grupp.add(o);this.m.push({o,a,niv,glas:m.transparent,nu:[],var:[]});return o};
  if(!G.boundingSphere)G.computeBoundingSphere();const nv=nivaer(G,2e4);this.niv=[{c:0,g:G},...(F[sort+'_l']?[{c:.07,g:F[sort+'_l']}]:nv)];this.niv.forEach((v,i)=>skapa(v.g,mat,i));if(S.glas){const o=skapa(F[S.glas],material(S,true),-1);o.renderOrder=3}
  // skuggan har en egen ritning med enklare form, och bara det som kan skugga något i bilden är med
  egen.skugga(skapa(egen.form(G,nv,Math.max(...this.l.map(p=>p.s))),mat,-2));this.nr=1;egen.in(this);
  if(S.glod){const g=new THREE.InstancedBufferGeometry(),pl=new THREE.PlaneGeometry(1,1);g.index=pl.index;g.setAttribute('position',pl.attributes.position);this.iP=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4);this.iL=new THREE.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(THREE.DynamicDrawUsage);this.l.forEach((p,i)=>this.glans(i));g.setAttribute('iP',this.iP);g.setAttribute('aL',this.iL);g.instanceCount=n;const o=this.glo=new THREE.Mesh(g,gloria());o.frustumCulled=false;o.renderOrder=8;grupp.add(o)}
  this.steg(0,0)}
 satt(i,ljus,direkt){const p=this.l[i];p.mal=ljus;if(direkt)p.ljus=ljus}
 spracka(i,v){this.l[i].brist=v}
 /* glorian sitter vid lågan, även när saken är vriden */glans(i){const p=this.l[i],[a,h,b]=this.S.laga,r=p.r||0,s=p.s,c=Math.cos(r),d=Math.sin(r);this.iP.setXYZW(i,p.x+(a*c+b*d)*s,p.y+h*s,p.z+(b*c-a*d)*s,this.S.glod*s)}
 flytta(i,x,y,z,r=this.l[i].r){Object.assign(this.l[i],{x,y,z,r});if(this.iP){this.glans(i);this.iP.needsUpdate=true}this.nr++}
 steg(dt){this.l.forEach((p,i)=>{const a=p.ljus;p.ljus+=(p.mal-p.ljus)*Math.min(1,dt*3.2);if(Math.abs(p.mal-p.ljus)<.002)p.ljus=p.mal;if(a!==p.ljus||p.v1!==p.ljus||p.v2!==p.brist){p.v1=p.ljus;p.v2=p.brist;this.nr++;if(this.iL){this.iL.setXYZW(i,p.ljus,this.S.hus?1:0,p.fro,0);this.iL.needsUpdate=true}}})}
 // väljs för varje kamera strax innan bilden ritas (lod.js): bara det som syns, och enklare former på håll
 fyll(kam,k,syns,skugga){const W=this.grupp;W.updateWorldMatrix(true,false);const e=W.matrixWorld.elements,gs=Math.hypot(e[0],e[1],e[2]),b=this.niv[0].g.boundingSphere;for(const q of this.m)q.nu.length=0;
  this.l.forEach((p,i)=>{const s=p.s*gs,c=Math.cos(p.r),d=Math.sin(p.r),x=b.center.x,z=b.center.z,r=b.radius*s*(p.brist>.2?2.2:1.05);P.set(p.x+(x*c+z*d)*p.s,p.y+b.center.y*p.s,p.z+(z*c-x*d)*p.s).applyMatrix4(W.matrixWorld);SK.copy(P);const i1=syns(P,r),i2=skugga(SK,r);let v=0;const a=SK.distanceTo(kam.position)-b.radius*s;for(let j=1;j<this.niv.length;j++)if(this.niv[j].c*s*k<a)v=j;
   for(const q of this.m)if(q.niv==-2?i2:i1&&(q.glas?p.brist<1:q.niv===v))q.nu.push(i)});
  for(const q of this.m){const N=q.nu,o=q.o;if(q.niv!=-2)o.visible=N.length>0;o.count=N.length;if(!N.length||q.gam===this.nr&&N.length===q.var.length&&N.every((v,j)=>v===q.var[j]))continue;N.forEach((i,j)=>{const p=this.l[i];X.compose(P.set(p.x,p.y,p.z),p.q/* fri vridning, för det som lutar */||Q.setFromAxisAngle(UPP,p.r),SK.setScalar(p.s));o.setMatrixAt(j,X);q.a.setXYZW(j,p.ljus,p.brist,p.fro,0)});o.instanceMatrix.needsUpdate=q.a.needsUpdate=true;q.var=N.slice();q.gam=this.nr}}
 slapp(){egen.ut(this);for(const{o}of this.m){egen.slapp(o);o.removeFromParent();o.geometry.dispose();o.material.dispose();o.dispose()}if(this.glo){this.glo.removeFromParent();this.glo.geometry.dispose();this.glo.material.dispose()}this.m=[]}}
/* Kungens isrustning: ett skal av isbitar som följer hans kropp med samma skelett. const r=new Isrustning(kung.u.fig); r.spracka(v): 0 hel, upp till .3 tänds sprickorna,
   sedan lossnar bitarna uppifrån och ner tills allt är borta vid 1. r.slapp() */
export class Isrustning{constructor(fig){const g=vinterForm('isrustning'),q=new THREE.BufferGeometry(),p=g.attributes.position,n=p.count,I=new Uint16Array(n*4),W=new Float32Array(n*4),nr=b=>fig.ma.ben.findIndex(x=>x.n==b),b=[nr('ned'),nr('mitt'),nr('topp')],mj=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};for(const k in g.attributes)q.setAttribute(k,g.attributes[k]);q.setIndex(g.index);
  for(let i=0;i<n;i++){const y=p.getY(i),u=mj((.42-y)/.40),o=mj((y-1.70)/.28);I.set([...b,0],i*4);W.set([u,1-u-o,o,0],i*4)}q.setAttribute('skinIndex',new THREE.BufferAttribute(I,4));q.setAttribute('skinWeight',new THREE.BufferAttribute(W,4));
  const u=this.u={brist:{value:0},time:uni.time},vag=`/* bitarna lossnar en i taget, uppifrån, far utåt och faller */vec3 bi=_bit*8.;float rb=fract(sin(dot(bi,vec3(41.3,17.9,29.1)))*917.3),e=clamp((brist-.30-.32*mix(rb,1.-bi.y/2.,.55))/.38,0.,1.);vB=vec3(e,rb,0.);vec3 ut=normalize(vec3(bi.x,.001,bi.z)),d=position-bi;float a=e*(3.+6.*rb),ca=cos(a),sa=sin(a);vec3 ax=normalize(vec3(-ut.z,.5*(rb-.5),ut.x));d=d*ca+cross(ax,d)*sa+ax*dot(ax,d)*(1.-ca);transformed=bi+d*(1.-e*e)+ut*(smoothstep(0.,.3,brist)*.035*rb+e*(1.0+1.5*rb))+vec3(0.,e*(1.+rb)-e*e*(1.6+bi.y),0.);`;
  const m=this.m=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.14,clearcoat:.6,clearcoatRoughness:.08,envMapIntensity:1.3});m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec3 _yta,_bit;uniform float brist;varying vec3 vY,vB,vLo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvColor.rgb*=vColor.rgb;vY=_yta;vLo=position;'+vag);
   s.fragmentShader='varying vec3 vY,vB,vLo;uniform float brist,time;\nfloat h1(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}float br(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float djup=br(vLo*vec3(4.,2.,4.)+3.),fr=br(vLo*16.),k=vY.y;diffuseColor.rgb*=.55+.65*djup;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.82,.97),.75*smoothstep(.55,1.15,k*.8+fr*.45));float spr=smoothstep(.02,.30,brist)*(1.-vB.x)*smoothstep(.40,.74,k+.25*(fr-.5));diffuseColor.rgb*=1.-spr*vec3(.80,.93,.98);`)
    .replace('#include <emissivemap_fragment>',`{float fk=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.5),sp=smoothstep(.02,.30,brist)*(1.-vB.x);totalEmissiveRadiance+=vec3(.03,.14,.28)*(.25+.6*djup)+vec3(.20,.48,.75)*fk*.45+vec3(1.,.40,.07)*(spr*1.25+sp*.10*djup)*(.9+.1*sin(time*9.+vB.y*20.));}`)};m.customProgramCacheKey=()=>'isrustning';
  const sk=this.sk=new THREE.MeshDepthMaterial();sk.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader='attribute vec3 _bit;uniform float brist;vec3 vB;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+vag)};sk.customProgramCacheKey=()=>'isrustningskugga';
  const o=this.o=new THREE.SkinnedMesh(q,m);o.customDepthMaterial=sk;o.bindMode='attached';o.castShadow=o.receiveShadow=true;o.frustumCulled=false;fig.bas.add(o);o.bind(fig.sk,fig.ma.delar[0].bind)}
 spracka(v){this.u.brist.value=v;this.o.visible=v<1}
 slapp(){this.o.removeFromParent();this.o.geometry.dispose();this.m.dispose();this.sk.dispose()}}
