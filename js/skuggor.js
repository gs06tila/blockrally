// Skuggor från det som står still, som träd och stenar, räknas ut en gång och sparas. Varje bild börjar med den sparade skuggbilden, och bara det som rör sig ritas ovanpå.
// Skuggrutan följer spelaren i steg om ungefär tre meter. Nästa ruta görs färdig lite i taget i förväg, så att ingen enskild bild blir tung. Rutnätet i skuggbilden ligger kvar, så skuggorna blir desamma.
import * as THREE from 'three';
import {egen} from './lod.js';
const MANGD=9e4/* trianglar per bild medan nästa ruta görs */,STEG=3;
let nu=null;// den som gäller i just den här bilden
export class Stillskugga{
 constructor(R,sun,riktning,hoger,upp,sam,delar){Object.assign(this,{R,sun,riktning,hoger,upp,sam});this.scen=new THREE.Scene();this.scen.matrixWorldAutoUpdate=false;this.vid=delar.filter(d=>d.vid);this.del=new Map(delar.map(d=>[d.m,d]));this.syn=1;this.m=new Map();this.akt=this.nytt=null;this.led=[];this.fr=new THREE.Frustum();this.gl=R.getContext();this.av=false}
 ruta(s){const rt=new THREE.WebGLRenderTarget(s,s,{format:THREE.RedFormat,type:THREE.UnsignedByteType,minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});const d=rt.depthTexture=new THREE.DepthTexture(s,s,THREE.UnsignedIntType);d.format=THREE.DepthFormat;return{rt,s,a:0,b:0,c:0,klar:false}}
 stall(o){const u=this.sun,t=u.target;t.position.set(0,0,0).addScaledVector(this.hoger,o.a).addScaledVector(this.upp,o.b).addScaledVector(this.riktning,o.c);u.position.copy(t.position).addScaledVector(this.riktning,130);t.updateMatrixWorld();u.updateMatrixWorld()}
 // var ska skuggrutan ligga i den här bilden? a, b, c är spelarens plats i solens mått och ts är storleken på en skuggpunkt
 plats(a,b,c,ts){const s=this.sun.shadow.mapSize.x,G=Math.round(STEG/ts)*ts,m={a:Math.round(a/G)*G,b:Math.round(b/G)*G,c:Math.round(c/STEG)*STEG};let v=0;for(let i=0;i<this.vid.length;i++)if(this.vid[i].vid())v=(v*31+i+1)|0;
  if(this.rutor&&this.rutor[0].s!==s)this.tom();if(!this.rutor){this.rutor=[this.ruta(s),this.ruta(s)];this.akt=this.nytt=null}
  if(this.nytt&&this.nytt.klar){this.akt=this.nytt;this.nytt=null}
  const A=this.akt,ny=()=>{const o=this.rutor.find(r=>r!==A);Object.assign(o,m,{klar:false,v,val:false,borjad:false});this.nytt=o};
  // först, efter ett hopp eller när något har ändrats: hela rutan på en gång
  if(!A||A.v!==v||Math.max(Math.abs(a-A.a),Math.abs(b-A.b),Math.abs(c-A.c))>STEG*3){ny();this.akt=this.nytt;this.nytt=null;this.hela=true}
  else if(!this.nytt&&(Math.abs(a-A.a)>G*.6||Math.abs(b-A.b)>G*.6||Math.abs(c-A.c)>STEG*1.2))ny();
  nu=this.av?null:this;return this.akt}
 // vilka saker som kastar skugga i rutan, i lagom stora bitar. Allt i rutan är med, åt alla håll, så att kameran kan vridas fritt
 /* three.js skickar en lista högst en gång per bild, så en hel ruta får inte delas */urval(o,allt){this.stall(o);this.sun.shadow.updateMatrices(this.sun);this.fr.copy(this.sun.shadow.getFrustum());const C=this.sam.rot.matrixWorld.elements,p=this.sun.target.position,x=p.x-C[12],z=p.z-C[14],G=new Map();for(const q of this.sam.l){const m=q.m,d=this.del.get(m);if(!d||!d.skugga||d.vid&&!d.vid()||(d.x-x)**2+(d.z-z)**2>(d.r*this.syn+22)**2||q.far.length&&q.far.some(x=>!x.visible)||!this.fr.intersectsSphere(q.b))continue;(G.get(q.grp)||G.set(q.grp,[]).get(q.grp)).push(q)}
  this.led=[];for(const[g,L]of G){const M=this.sort(g),mest=allt?1/0:Math.max(1,Math.floor(MANGD/M.userData.tri));let bit=[],n=0;for(const q of L){if(n&&n+q.n>mest){this.led.push([M,bit,n]);bit=[];n=0}bit.push(q);n+=q.n}if(n)this.led.push([M,bit,n])}}
 sort(g){let M=this.m.get(g);if(M)return M;const m0=g.m0,G=egen.form(m0.geometry,g.niv,g.s);M=new THREE.InstancedMesh(G,m0.material,g.max);M.instanceMatrix.setUsage(THREE.DynamicDrawUsage);if(m0.customDepthMaterial)M.customDepthMaterial=m0.customDepthMaterial;M.userData.tri=(G.index||G.attributes.position).count/3;M.castShadow=true;M.frustumCulled=false;M.matrixAutoUpdate=false;M.matrixWorldAutoUpdate=false;M.matrixWorld.copy(this.sam.rot.matrixWorld);M.visible=false;this.scen.add(M);this.m.set(g,M);return M}
 // ritar nästa bit av en ruta
 bit(o,rita,cam,allt){let t=0;const S=this.sun.shadow,karta=S.map,clear=this.R.clear;this.stall(o);S.map=o.rt;try{const med=new Set();while(this.led.length){const[M,L,n]=this.led[0],k=n*M.userData.tri;if(med.has(M)||!allt&&t&&t+k>MANGD)break;this.led.shift();med.add(M);t+=k;let i=0;for(const q of L){M.instanceMatrix.array.set(q.m.instanceMatrix.array.subarray(q.i0*16,(q.i0+q.n)*16),i*16);i+=q.n}M.count=i;const a=M.instanceMatrix;a.clearUpdateRanges();a.addUpdateRange(0,i*16);a.needsUpdate=true;M.visible=true}
   if(o.borjad)this.R.clear=()=>{};rita(this.scen,cam);this.R.clear=clear;o.borjad=true;for(const M of med)M.visible=false}finally{this.R.clear=clear;S.map=karta}if(!this.led.length){o.klar=true;o.borjad=false}}
 // hela skuggpasset för en bild
 pass(rita,scene,cam){const R=this.R,gl=this.gl,S=this.sun.shadow,clear=R.clear;for(const o of[this.hela&&this.akt,this.nytt])if(o&&!o.val){o.val=true;this.urval(o,o===this.akt)}if(this.hela){this.bit(this.akt,rita,cam,true);this.hela=false}else if(this.nytt&&!this.nytt.klar)this.bit(this.nytt,rita,cam,false);
  this.stall(this.akt);const fran=this.akt.rt,s=this.akt.s;
  R.clear=()=>{clear.call(R,true,false,false);const P=R.properties,till=P.get(S.map).__webglFramebuffer,kalla=P.get(fran).__webglFramebuffer;R.state.bindFramebuffer(gl.READ_FRAMEBUFFER,kalla);gl.blitFramebuffer(0,0,s,s,0,0,s,s,gl.DEPTH_BUFFER_BIT,gl.NEAREST);R.state.bindFramebuffer(gl.READ_FRAMEBUFFER,till)};
  try{rita(scene,cam)}finally{R.clear=clear}}
 tom(){if(this.rutor)for(const r of this.rutor){r.rt.depthTexture.dispose();r.rt.dispose()}this.rutor=null;this.akt=this.nytt=null;this.led=[]}
 bort(){this.tom();for(const M of this.m.values())M.dispose();this.m.clear();if(nu===this)nu=null}}
// gäller i den här bilden, eller null
export const stillNu=()=>nu;export const ingenStill=()=>{nu=null};
