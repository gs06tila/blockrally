// Lavan på Vulkanön. En enda slät yta som inte är genomskinlig: den täcker allt som ligger under den, så ju mer lava desto mindre att rita.
// Den lyser av sig själv i skuggaren och är ingen lampa. niva är höjden i öns mått och delas med marken, som glöder där lavan når den.
import * as THREE from 'three';
import {uni} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {cl,tint,TAU} from './gele.js';
export const STENAR=48;
let bild=null;function flak(){if(bild)return bild;const N=256,K=7,d=new Uint8Array(N*N*2),P=[];let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let i=0;i<K*K;i++)P.push([(i%K+.12+.76*r())/K,(Math.floor(i/K)+.12+.76*r())/K,r()]);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=(i+.5)/N,y=(j+.5)/N,X=Math.floor(x*K),Y=Math.floor(y*K);let a=9,b=9,g=0;for(let v=-2;v<3;v++)for(let u=-2;u<3;u++){const q=P[((Y+v+K)%K)*K+(X+u+K)%K],dx=q[0]+Math.floor((X+u)/K)-x,dy=q[1]+Math.floor((Y+v)/K)-y,e=Math.hypot(dx,dy);if(e<a){b=a;a=e;g=q[2]}else if(e<b)b=e}d[(j*N+i)*2]=Math.min(255,(b-a)*K*300);d[(j*N+i)*2+1]=g*255}
 const t=bild=new THREE.DataTexture(d,N,N,THREE.RGFormat,THREE.UnsignedByteType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
export class Lava{
 // mitt: [x, z] mitt på ön. bort: färgen vid horisonten, där lavan går över i diset
 constructor(w,mitt,r=420,bort=[.80,.36,.20]){this.w=w;this.niva={value:0};this.till=0;this.fart=1;
  const m=this.m=new THREE.ShaderMaterial({uniforms:{time:uni.time,f:{value:flak()},bort:{value:new THREE.Color(...bort)}},
   vertexShader:'varying vec2 p;varying float l;void main(){vec4 q=modelMatrix*vec4(position,1.);p=q.xz;vec4 v=viewMatrix*q;l=-v.z;gl_Position=projectionMatrix*v;}',
   /* svala flak som driver, med glödande sprickor mellan. Bilden är liten och räknas fram en gång: r är avståndet till närmaste spricka, g skiljer flaken åt */
   fragmentShader:`varying vec2 p;varying float l;uniform float time;uniform sampler2D f;uniform vec3 bort;void main(){vec2 w=texture2D(f,p/140.+vec2(time*.002,-time*.0015)).rg-.5;vec2 u=mat2(.8,-.6,.6,.8)*p/38.+w*.13+vec2(time*.004,time*.0025);vec2 k=texture2D(f,u).rg;
    float puls=.5+.5*sin(time*.9+k.g*17.),varm=clamp(w.x*1.5+.45,0.,1.),br=.09+.24*varm+.06*puls,h=1.-smoothstep(0.,br,k.r);vec3 flak=mix(vec3(.17,.020,.014),vec3(.60,.07,.012),clamp(varm*.8+k.g*.35-.1+.12*puls,0.,1.)),c=mix(flak,vec3(1.35,.24,.015),smoothstep(0.,.55,h));c=mix(c,vec3(2.3,1.05,.20),smoothstep(.55,1.,h));
    c=mix(c,vec3(.85,.13,.015),.75*smoothstep(50.,190.,l));gl_FragColor=vec4(mix(c,bort,smoothstep(110.,360.,l)),1.);}`});
  const o=this.o=new THREE.Mesh(new THREE.CircleGeometry(r,40).rotateX(-Math.PI/2),m);o.position.set(mitt[0],0,mitt[1]);o.frustumCulled=false;o.renderOrder=2/* efter marken, så att det som ligger under aldrig räknas två gånger */;w.root.add(o);
  // strömmar nerför berget: samma lava, men mönstret rinner. rinn: [längs strömmen, tvärs över]
  this.rM=new THREE.ShaderMaterial({uniforms:m.uniforms,side:THREE.DoubleSide,vertexShader:'attribute vec2 rinn;varying vec2 p;varying float l;uniform float time;void main(){p=vec2(rinn.y,rinn.x-time*2.6);vec4 v=modelViewMatrix*vec4(position,1.);l=-v.z;gl_Position=projectionMatrix*v;}',fragmentShader:m.fragmentShader});
  // stenarna som lavan stelnar till. Alla i ett enda utrop
  const s=new THREE.CylinderGeometry(1,.86,.62,9,1).toNonIndexed(),P=s.attributes.position;for(let i=0;i<P.count;i++){const v=Math.atan2(P.getZ(i),P.getX(i)),k=1+.10*Math.sin(v*3+1)+.07*Math.sin(v*5);P.setX(i,P.getX(i)*k);P.setZ(i,P.getZ(i)*k)}s.computeVertexNormals();const c=[];for(let i=0;i<P.count;i++){const y=P.getY(i),r=Math.hypot(P.getX(i),P.getZ(i));c.push(...(y>0?(r<.3?[.34,.32,.36]:[.24,.22,.26]):[.10,.05,.05]))}s.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
  const sm=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85});sm.onBeforeCompile=q=>{q.vertexShader='varying float vH;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvH=position.y;');q.fragmentShader='varying float vH;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(2.2,.55,.06)*smoothstep(.12,-.18,vH);')};sm.customProgramCacheKey=()=>'lavasten';
  this.sM=new THREE.InstancedMesh(s,sm,STENAR);this.sM.count=0;this.sM.frustumCulled=false;this.sM.receiveShadow=true;w.root.add(this.sM);this.l=[];this.D=new THREE.Object3D()}
 satt(y){this.niva.value=this.till=y;this.o.position.y=y}
 // en sten: lavan stelnar här. r: hur bred den blir
 sten(x,z,r=1.7,direkt){if(this.l.length>=STENAR)this.l.shift();const s={x,z,r,t:direkt?9:0,y:this.niva.value+.08,a:(x*7+z*3)%TAU};this.l.push(s);return s}
 steg(dt){const v=this.niva,k=this.till-v.value;if(k)v.value+=cl(k,-this.fart*dt,this.fart*dt);this.o.position.y=v.value;const D=this.D;this.l.forEach((s,i)=>{if(s.vantar){D.scale.setScalar(.0001);D.position.set(s.x,v.value-3,s.z);D.updateMatrix();this.sM.setMatrixAt(i,D.matrix);return}s.t+=dt;const u=cl(s.t/.35,0,1),q=1-Math.pow(1-u,3)+.10*Math.sin(u*Math.PI);
   /* ner: ger efter lite under den som kliver på. djup: en sten som inte orkar längre darrar först och sjunker sedan */
   s.vner=(s.vner||0)+(((s.pa?.09:0)-(s.ner||0))*130-(s.vner||0)*13)*Math.min(dt,.034);s.ner=(s.ner||0)+s.vner*Math.min(dt,.034);const dar=s.kvar!=null&&s.kvar<1.8?1:0;if(s.kvar<=0)s.djup=(s.djup||0)+dt*.62;s.y=Math.max(v.value+.08+.04*Math.sin(s.t*1.5+s.a),s.golv??-1e9)-s.ner-(s.djup||0);
   D.position.set(s.x+dar*.05*Math.sin(s.t*47),s.y,s.z+dar*.05*Math.sin(s.t*39));D.rotation.set(dar*.03*Math.sin(s.t*31),s.a,dar*.03*Math.sin(s.t*27));D.scale.set(s.r*q,1,s.r*q);D.updateMatrix();this.sM.setMatrixAt(i,D.matrix)});this.sM.count=this.l.length;this.sM.instanceMatrix.needsUpdate=true}}
