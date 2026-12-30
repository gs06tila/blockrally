// Driften: tre laddningar, deras färger och boost, och däckspåren på vägen
import * as THREE from 'three';
import {ground,wrap} from './track.js';
// Sekunder av laddning till blå, orange och lila. På Lätt går det fortare, för där börjar sladden först när svängen har hållits en stund
export const LADD=[[.7,1.55,2.7],[.5,1.3,2.4]];
// Boosten efter varje nivå: hur länge den varar och hur mycket fortare bilen går. Rad 0 är all annan boost (fartplattor, raket och trick)
export const DBOOST=[[0,1.42],[.8,1.32],[1.4,1.42],[2.2,1.52]];
// gnistor, sken och eldslågor. Rad 0: damm innan laddningen börjar, och den vanliga lågan
export const DFARG=[[1.1,1.0,.8],[.35,1.3,3.4],[3.6,1.35,.2],[2.6,.5,3.6]],LAGA=[[1.2,3.2,7],[.25,1.5,4.2],[4.2,1.15,.1],[2.3,.28,3.8]];
// Däckspår: en enda yta med plats för ett bestämt antal bitar, så att alla bilars spår ritas på en gång. Den äldsta biten skrivs över.
// Nya spår glöder i nivåns färg och blir sedan svart gummi som bleknar.
const ANT=900,BRED=.13,LIV=9;
export class Spar{
 constructor(scene){this.i=0;this.scene=scene;this.senast=-99;const g=this.g=new THREE.BufferGeometry(),n=ANT*4,at=(s,k)=>{const a=new THREE.BufferAttribute(new Float32Array(n*s),s);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a);return a};
  this.p=at(3,'position');this.f=at(3,'col');this.q=at(2,'born');this.q.array.fill(-99);const I=new Uint16Array(ANT*6);for(let i=0;i<ANT;i++)I.set([0,1,2,2,1,3].map(k=>k+i*4),i*6);g.setIndex(new THREE.BufferAttribute(I,1));
  this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,uniforms:{t:{value:0}},
   vertexShader:'attribute vec3 col;attribute vec2 born;uniform float t;varying vec3 vC;varying float vA,vS;void main(){float a=t-born.x;vS=born.y;float g=exp(-a*4.5)*step(.01,dot(col,col));vC=mix(vec3(.018,.016,.016),col*.75,g);vec4 m=modelViewMatrix*vec4(position,1.);vA=(.55+.1*g)*smoothstep(9.,5.,a)*step(0.,a)*smoothstep(95.,45.,-m.z);gl_Position=projectionMatrix*m;}',
   fragmentShader:'varying vec3 vC;varying float vA,vS;void main(){float a=vA*smoothstep(1.,.25,abs(vS));if(a<.01)discard;gl_FragColor=vec4(vC,a);}'});
  const o=this.o=new THREE.Mesh(g,this.m);o.frustumCulled=false;o.renderOrder=2;o.visible=false;scene.add(o)}
 // en bit från förra platsen till den här. h: var hjulet var sist, [x,z,vänsterkant, högerkant], eller null när spåret börjar
 bit(h,x,y,z,s,lat,farg,t){const y1=ground(s,lat)+.02;if(!h)return{x,z,y:y1,k:null};const dx=x-h.x,dz=z-h.z,l=Math.hypot(dx,dz);if(l<.32)return h;if(l>4)return{x,z,y:y1,k:null};
  const nx=dz/l*BRED,nz=-dx/l*BRED,k=[x-nx,z-nz,x+nx,z+nz],a=h.k||[h.x-nx,h.z-nz,h.x+nx,h.z+nz],i=this.i;this.i=(i+1)%ANT;
  this.p.array.set([a[0],h.y,a[1],a[2],h.y,a[3],k[0],y1,k[1],k[2],y1,k[3]],i*12);for(let j=0;j<4;j++){this.f.array.set(farg,(i*4+j)*3);this.q.array.set([t,j&1?1:-1],(i*4+j)*2)}
  for(const[b,n]of[[this.p,12],[this.f,12],[this.q,8]]){b.addUpdateRange(i*n,n);b.needsUpdate=true}this.senast=t;return{x,z,y:y1,k}}
 steg(t){this.m.uniforms.t.value=t;this.o.visible=t-this.senast<LIV}
 tom(){this.q.array.fill(-99);this.q.clearUpdateRanges();this.q.needsUpdate=true;this.senast=-99;this.i=0}
 bort(){this.scene.remove(this.o);this.g.dispose();this.m.dispose()}
}
// Skenet på vägen under bakhjulen när driften laddar. En platt ljusfläck per hjul, alla i ett enda ritanrop
const D=new THREE.Object3D(),F=new THREE.Color();
export class Sken{
 constructor(scene,n=24){this.scene=scene;this.max=n;this.n=0;this.m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
   vertexShader:'varying vec2 vU;varying vec3 vC;void main(){vU=uv*2.-1.;vC=instanceColor;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 vU;varying vec3 vC;void main(){float r=max(0.,1.-length(vU));gl_FragColor=vec4(vC*(r*r*.75+pow(r,6.)*1.2),1.);}'});
  const g=this.g=new THREE.PlaneGeometry(1,1);g.rotateX(-Math.PI/2);const o=this.o=new THREE.InstancedMesh(g,this.m,n);o.setColorAt(0,F);o.frustumCulled=false;o.renderOrder=3;o.count=0;o.visible=false;scene.add(o)}
 // en fläck den här bilden. lut: vägens lutning
 lys(x,y,z,h,lut,storlek,farg,styrka){if(this.n>=this.max)return;D.position.set(x,y+.05,z);D.rotation.set(-lut,h,0,'YXZ');D.scale.set(storlek,1,storlek*1.25);D.updateMatrix();this.o.setMatrixAt(this.n,D.matrix);this.o.setColorAt(this.n++,F.setRGB(farg[0]*styrka,farg[1]*styrka,farg[2]*styrka))}
 klar(){const o=this.o;o.visible=this.n>0;o.count=this.n;if(this.n){o.instanceMatrix.needsUpdate=true;o.instanceColor.needsUpdate=true}this.n=0}
 bort(){this.scene.remove(this.o);this.o.dispose();this.g.dispose();this.m.dispose()}
}
