// Det som far omkring under flygturen: damm, rök, eld, sken, skärvor och fartstreck. Allt av en sort ritas i ett enda svep.
import * as THREE from 'three';
import * as RY from './rymden.js';
import {blob,gelMat} from './gele.js';
import {fro} from './flygbana.js';
const R=Math.random,UPP=new THREE.Vector3(0,1,0);
/** många likadana saker. borja(), lagg(matris, färg) för var och en, slut() */
export class Svarm{constructor(rot,geo,mat,max,{skugga=false,tar=false,farg=false,ordning=0}={}){const m=this.m=new THREE.InstancedMesh(geo,mat,max);this.max=max;this.n=0;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(farg){m.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);m.instanceColor.setUsage(THREE.DynamicDrawUsage)}m.frustumCulled=false;m.castShadow=skugga;m.receiveShadow=tar;m.renderOrder=ordning;m.count=0;m.matrixAutoUpdate=false;m.userData.ejMark=1;rot.add(m)}
 borja(){this.n=0}lagg(M,c){if(this.n>=this.max)return;M.toArray(this.m.instanceMatrix.array,this.n*16);if(c)this.m.instanceColor.array.set(c,this.n*3);this.n++}
 slut(){const m=this.m;m.count=this.n;if(!this.n)return;for(const a of[m.instanceMatrix,m.instanceColor])if(a){a.clearUpdateRanges();a.addUpdateRange(0,this.n*a.itemSize);a.needsUpdate=true}}}
// puffarnas form: fyra molntussar i en bild. Röd och grön är lutningen, blå är tätheten
let BILD=null;function tussar(){if(BILD)return BILD;const N=128,W=N*2,d=new Uint8Array(W*W*4),h=(x,y)=>{const s=Math.sin(x*12.98+y*78.23)*43758.5;return s-Math.floor(s)},n=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v},fb=(x,y)=>{let r=0,k=.5;for(let i=0;i<5;i++){r+=k*n(x,y);x=x*2.1+3.7;y=y*2.1+3.7;k*=.5}return r};
 for(let t=0;t<4;t++){const H=new Float32Array((N+1)*(N+1)),s=t*17.3+4;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)H[j*(N+1)+i]=fb((i/N*2-1)*1.9+s,(j/N*2-1)*1.9+s*.7);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=H[j*(N+1)+i],o=(((t>>1)*N+j)*W+(t&1)*N+i)*4,c=v=>Math.min(255,Math.max(0,128+v*1900));d[o]=c(a-H[j*(N+1)+i+1]);d[o+1]=c(a-H[(j+1)*(N+1)+i]);d[o+2]=a*255;d[o+3]=255}}
 const t=BILD=new THREE.DataTexture(d,W,W);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t}
/** puffar: damm och rök (sort 0), eld (1) och sken (2) */
export class Puffar{constructor(rot,max=260){this.max=max;this.l=[];const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);const A=(n,k)=>{const a=new THREE.InstancedBufferAttribute(new Float32Array(max*k),k).setUsage(THREE.DynamicDrawUsage);g.setAttribute(n,a);return a};this.p=A('iP',4);this.c=A('iC',4);this.k=A('iK',3);g.instanceCount=0;this.g=g;
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:THREE.CustomBlending,blendSrc:THREE.OneFactor,blendDst:THREE.OneMinusSrcAlphaFactor,uniforms:{b:{value:tussar()},sol:{value:RY.SOL}},
   vertexShader:'attribute vec4 iP,iC;attribute vec3 iK;varying vec2 u,t;varying vec4 c;varying float s;varying vec2 L;uniform vec3 sol;void main(){u=position.xy;float a=cos(iK.x),b=sin(iK.x);t=(u*.5+.5)*.484+.008+vec2(mod(iK.y,2.),floor(iK.y/2.))*.5;c=iC;s=iK.z;if(s<1.5){float d=-(viewMatrix*vec4(iP.xyz,1.)).z;c.a*=smoothstep(3.,15.,d);}vec2 l=normalize((viewMatrix*vec4(sol,0.)).xy+1e-4);L=vec2(a*l.x+b*l.y,-b*l.x+a*l.y);vec4 m=viewMatrix*vec4(iP.xyz,1.);m.xy+=vec2(a*u.x-b*u.y,b*u.x+a*u.y)*iP.w;gl_Position=projectionMatrix*m;vec4 q=m;q.z=min(q.z+iP.w*1.1,-.3);q=projectionMatrix*q;if(m.z<-.5)gl_Position.z=q.z/q.w*gl_Position.w;}',
   fragmentShader:'varying vec2 u,t;varying vec4 c;varying float s;varying vec2 L;uniform sampler2D b;void main(){float r=length(u);if(r>1.)discard;if(s>1.5){gl_FragColor=vec4(c.rgb*c.a*pow(1.-r,2.6),0.);return;}vec3 q=texture2D(b,t).rgb;float d=smoothstep(1.,.15,r+(q.b-.5)*.9)*smoothstep(.15,.6,q.b+.25*(1.-r))*c.a;float l=clamp(.66+dot(q.rg-.5,L)*1.5+.34*dot(u,L),.14,1.35);gl_FragColor=vec4(c.rgb*(s>.5?q.b*1.6:l)*d,s>.5?0.:d);}'});
  const o=this.m=new THREE.Mesh(g,m);o.frustumCulled=false;o.renderOrder=5;o.userData.ejMark=1;rot.add(o);this.ogon=[]}
 /* o: v fart, g fall, r1 slutstorlek, sort, broms */
 ny(x,y,z,r,f,a,liv,o={}){if(this.l.length>=this.max-40)this.l.shift();this.l.push({x,y,z,r0:r,r1:o.r1??r*1.8,f,a,liv,t:0,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,g:o.g||0,br:o.br||0,rot:R()*6.3,vr:(R()-.5)*(o.vr??.7),bit:R()*4|0,sort:o.sort||0,inn:o.inn??.08,mark:o.mark})}
 /* ett sken som bara gäller i den här bilden */
 sken(p,r,f,a){if(this.ogon.length<40)this.ogon.push(p.x,p.y,p.z,r,f[0],f[1],f[2],a)}
 steg(dt){const l=this.l;let n=0;for(let i=0;i<l.length;i++){const p=l[i];p.t+=dt;if(p.t>=p.liv)continue;const b=Math.exp(-dt*p.br);p.vx*=b;p.vy=p.vy*b-p.g*dt;p.vz*=b;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.mark!=null&&p.y<p.mark){p.y=p.mark;p.vy=0;p.vx*=.9;p.vz*=.9}p.rot+=p.vr*dt;l[n++]=p}l.length=n}
 /* ritas bakifrån och fram. c: kameran */
 rita(c){const l=this.l,P=this.p.array,C=this.c.array,K=this.k.array;for(const p of l)p.d=(p.x-c.x)**2+(p.y-c.y)**2+(p.z-c.z)**2;l.sort((a,b)=>b.d-a.d);let n=0;for(const p of l){const u=p.t/p.liv,a=p.a*Math.min(1,p.t/p.inn)*(1-u)**1.35;P[n*4]=p.x;P[n*4+1]=p.y;P[n*4+2]=p.z;P[n*4+3]=p.r0+(p.r1-p.r0)*(1-(1-u)**2.2);C[n*4]=p.f[0];C[n*4+1]=p.f[1];C[n*4+2]=p.f[2];C[n*4+3]=a;K[n*3]=p.rot;K[n*3+1]=p.bit;K[n*3+2]=p.sort;n++}
  const o=this.ogon;for(let i=0;i<o.length&&n<this.max;i+=8,n++){P.set(o.slice(i,i+4),n*4);C.set(o.slice(i+4,i+8),n*4);K[n*3]=0;K[n*3+1]=0;K[n*3+2]=2}
  this.g.instanceCount=n;for(const a of[this.p,this.c,this.k]){a.clearUpdateRanges();a.addUpdateRange(0,Math.max(1,n)*a.itemSize);a.needsUpdate=true}}
 ny_bild(){this.ogon.length=0}}
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),P3=new THREE.Vector3(),S3=new THREE.Vector3(),D3=new THREE.Vector3(),F3=new THREE.Vector3(0,0,1);
export const matris=(x,y,z,sx,sy,sz,a,b,c)=>M.compose(P3.set(x,y,z),Q.setFromEuler(E.set(a,b,c)),S3.set(sx,sy,sz));
/** skärvor, gelédroppar och gnistor som far iväg i raka banor: här finns ingen luft som bromsar */
export class Skarvor{constructor(rot,D,sten,gel){this.l=[];this.s=new Svarm(rot,RY.stenform(1,fro(31),3),sten,150,{skugga:true,tar:true});this.gn=[];this.st=new Svarm(rot,new THREE.BoxGeometry(1,1,1),new THREE.MeshBasicMaterial({fog:false,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),330,{farg:true,ordning:4});this.gel=gel}
 ny(x,y,z,k,v,liv,o={}){if(this.l.length>220)this.l.shift();this.l.push({x,y,z,k,vx:v[0],vy:v[1],vz:v[2],liv,t:0,a:R()*6,b:R()*6,va:(R()-.5)*9,vb:(R()-.5)*9,g:o.g||0,f:o.f,mark:o.mark})}
 gnista(x,y,z,v,f,liv,l=.045,b=.05){if(this.gn.length>200)this.gn.shift();this.gn.push({x,y,z,vx:v[0],vy:v[1],vz:v[2],f,liv,t:0,l,b})}
 steg(dt){for(const L of['l','gn']){const l=this[L];let n=0;for(const p of l){p.t+=dt;if(p.t>=p.liv)continue;if(p.g)p.vy-=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.mark&&p.y<p.mark(p.x,p.z)){p.y=p.mark(p.x,p.z);if(p.vy<0)p.vy*=-.35;p.vx*=.6;p.vz*=.6;p.va*=.5;p.vb*=.5}l[n++]=p}l.length=n}}
 borja(){this.s.borja();this.st.borja()}
 strimma(x,y,z,dx,dy,dz,l,b,f){D3.set(dx,dy,dz);const n=D3.length()||1;D3.divideScalar(n);this.st.lagg(M.compose(P3.set(x,y,z),Q.setFromUnitVectors(F3,D3),S3.set(b,b,l)),f)}
 slut(){for(const p of this.l){const u=p.t/p.liv,k=p.k*(u>.8?(1-u)*5:1),m=matris(p.x,p.y,p.z,k,k*.75,k*.85,p.a+p.va*p.t,p.b+p.vb*p.t,0);if(p.f)this.gel.lagg(m,p.f);else this.s.lagg(m)}
  for(const p of this.gn){const u=1-p.t/p.liv,v=Math.hypot(p.vx,p.vy,p.vz);this.strimma(p.x,p.y,p.z,p.vx,p.vy,p.vz,Math.max(.15,v*p.l),p.b*(.4+.6*u),[p.f[0]*u,p.f[1]*u,p.f[2]*u])}this.s.slut();this.st.slut()}}
/** geléklumpar i alla färger i ett svep */
export function geleMat(env){const m=gelMat('#ffffff',{transparent:false,opacity:1,emissive:0,envMap:env,envMapIntensity:1.1,fog:false}),o=m.onBeforeCompile;m.onBeforeCompile=s=>{o.call(m,s);s.fragmentShader=s.fragmentShader.replace('vec3 gc=diffuseColor.rgb;','vec3 gc=diffuseColor.rgb;totalEmissiveRadiance+=gc*.34;')};m.customProgramCacheKey=()=>'gelesvarm';return m}
export const klumpform=()=>blob(8).clone().translate(0,-1,0);
