// Öarnas mark skymmer det mesta av rallybanan under dem, och en del av ön själv. Sådant behöver aldrig skickas till grafikkortet.
// Från kameran räknas för varje riktning ut hur högt upp marken skymmer på olika avstånd. En sak vars topp ligger under det, åt alla håll den når, syns inte i en enda bildpunkt.
// Allt som är osäkert räknas som synligt: hål i marken, det som ligger nära och det som sticker upp.
import * as THREE from 'three';
const RIKT=72,VID=1.35/* radianer åt var sida */,DA=2*VID/(RIKT-1),STEG=90,MARG=.5,b3=new THREE.Box3(),v3=new THREE.Vector3(),X=new THREE.Matrix4();
// en stor form delas i rutor om 12 meter, med högsta punkten i varje
function rutor(m){const G=m.geometry,P=G.attributes.position,I=G.index,n=I?I.count:P.count,S=12,R=new Map(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),W=m.matrixWorld;
 for(let i=0;i<n;i+=3){const q=j=>I?I.getX(j):j;a.fromBufferAttribute(P,q(i)).applyMatrix4(W);b.fromBufferAttribute(P,q(i+1)).applyMatrix4(W);c.fromBufferAttribute(P,q(i+2)).applyMatrix4(W);const y=Math.max(a.y,b.y,c.y),l=Math.min(a.y,b.y,c.y),x0=Math.floor(Math.min(a.x,b.x,c.x)/S),x1=Math.floor(Math.max(a.x,b.x,c.x)/S),z0=Math.floor(Math.min(a.z,b.z,c.z)/S),z1=Math.floor(Math.max(a.z,b.z,c.z)/S);if((x1-x0+1)*(z1-z0+1)>400)return null;
  for(let u=x0;u<=x1;u++)for(let w=z0;w<=z1;w++){const k=u+','+w,o=R.get(k);if(!o)R.set(k,{x:(u+.5)*S,z:(w+.5)*S,r:S*.71,y,l});else{if(y>o.y)o.y=y;if(l<o.l)o.l=l}}}return[...R.values()]}
export class Skymd{
 // rot: öns saker. Marken är den största täta ytan där, och den är ett jämnt rutnät
 constructor(rot,bana,delar,sol){this.ok=false;rot.updateMatrixWorld(true);bana.updateMatrixWorld(true);this.kot=Math.min(3,Math.hypot(sol.x,sol.z)/Math.max(.1,sol.y));let bast=null,yta=900;
  rot.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||m.isSkinnedMesh||m.userData.ejMark/* jaktvägen i kanjonen är ingen mark att gömma saker bakom */||Array.isArray(m.material)||m.material.transparent||!m.material.isMeshStandardMaterial||!m.geometry.index)return;b3.setFromBufferAttribute(m.geometry.attributes.position);const a=(b3.max.x-b3.min.x)*(b3.max.z-b3.min.z);if(a>yta){yta=a;bast=m}});
  if(!bast)return;const P=bast.geometry.attributes.position,I=bast.geometry.index,q=Math.abs(P.getX(I.getX(0))-P.getX(I.getX(2)))||Math.abs(P.getZ(I.getX(0))-P.getZ(I.getX(1)));if(!(q>.4&&q<4))return;b3.setFromBufferAttribute(P);const x0=b3.min.x,z0=b3.min.z,nx=Math.round((b3.max.x-x0)/q)+1,nz=Math.round((b3.max.z-z0)/q)+1,H=new Float32Array(nx*nz).fill(NaN),e=bast.matrixWorld.elements;
  for(let i=0;i<P.count;i++){const x=(P.getX(i)-x0)/q,z=(P.getZ(i)-z0)/q,a=Math.round(x),b=Math.round(z);if(Math.abs(a-x)>.02||Math.abs(b-z)>.02)return;H[b*nx+a]=P.getY(i)}
  // lägsta hörnet i varje ruta. En ruta där något hörn saknas är ett hål
  const L=this.L=new Float32Array(nx*nz).fill(NaN);for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const k=j*nx+i;L[k]=H[k]+H[k+1]+H[k+nx]+H[k+nx+1]===undefined?NaN:Math.min(H[k],H[k+1],H[k+nx],H[k+nx+1])+e[13]-MARG}
  Object.assign(this,{q,nx,nz,x0:x0+e[12],z0:z0+e[14],E:new Float32Array(RIKT*STEG),D:Array.from({length:STEG},(_,i)=>i<50?(i+1)*q:(50+(i-49)*2.5)*q),ok:true,gomda:[]});
  // det på banan och ön som ritas för sig, utanför samlingarna
  this.egna=[];const lagg=this.lagg=(m,extra)=>{if(m.geometry.isInstancedBufferGeometry)return;let R;if(m.isInstancedMesh){if(m.count>400)return;if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();const s=new THREE.Sphere();R=[];for(let i=0;i<m.count;i++){m.getMatrixAt(i,X);s.copy(m.geometry.boundingSphere).applyMatrix4(X.premultiply(m.matrixWorld));R.push({x:s.center.x,z:s.center.z,r:s.radius,y:s.center.y+s.radius,l:s.center.y-s.radius})}}else R=rutor(m);if(!R||!R.length||R.length>900)return;for(const o of R){o.y+=extra;o.r+=Math.min(25,Math.min(8,o.y-o.l)*this.kot)}this.egna.push({m,R,i:0})};
  bana.traverse(m=>{if(m.isMesh&&!m.isSkinnedMesh&&m.layers.mask&&m.frustumCulled&&!m.children.length)lagg(m,.3)});for(const d of delar)if(d.m.isMesh&&d.m.layers.mask&&!d.m.children.length)lagg(d.m,1.5)}
 // en gång per bild och kamera, innan urvalet görs
 bild(cam){this.pa=false;if(!this.ok||this.vanta)return;const p=cam.position,{q,nx,nz,x0,z0,L,E,D}=this;this.x=p.x;this.y=p.y;this.z=p.z;cam.getWorldDirection(v3);if(Math.hypot(v3.x,v3.z)<.3)return;this.a=Math.atan2(v3.x,v3.z);const g=L[Math.floor((p.z-z0)/q)*nx+Math.floor((p.x-x0)/q)];if(!(p.x>x0&&p.z>z0&&p.x<x0+q*nx&&p.z<z0+q*nz&&p.y>g+MARG+.3))return;this.pa=true;
  for(let i=0;i<RIKT;i++){const a=this.a-VID+i*DA,sx=Math.sin(a),sz=Math.cos(a);let e=-1e9,fast=true;for(let j=0;j<STEG;j++){const d=D[j],u=Math.floor((p.x+sx*d-x0)/q),w=Math.floor((p.z+sz*d-z0)/q),h=u>=0&&w>=0&&u<nx&&w<nz?L[w*nx+u]:NaN;if(h===h){const s=(h-p.y)/d;if(j===0)e=s;else if(s<=e)fast=true;else if(fast)e=s}else fast=false;E[i*STEG+j]=e}}}
 // är allt inom r meter från (x,z) och under höjden y skymt?
 dold(x,z,r,y){if(!this.pa)return false;const dx=x-this.x,dz=z-this.z,d=Math.hypot(dx,dz),nara=d-r;if(nara<3)return false;const h=y-this.y,s=h<0?h/(d+r):h/nara;let a=Math.atan2(dx,dz)-this.a;if(a>Math.PI)a-=2*Math.PI;else if(a<-Math.PI)a+=2*Math.PI;const w=Math.asin(Math.min(1,r/d)),i0=Math.floor((a-w+VID)/DA),i1=Math.ceil((a+w+VID)/DA);if(i0<0||i1>=RIKT)return false;
  const t=nara/this.q;let j=t<50?Math.floor(t)-1:49+Math.floor((t-50)/2.5);if(j<0)return false;if(j>=STEG)j=STEG-1;for(let i=i0;i<=i1;i++)if(!(this.E[i*STEG+j]>s))return false;return true}
 // ett klot, med plats för skuggan det kastar
 klot(b){if(!this.pa)return false;const c=b.center,r=b.radius;return this.dold(c.x,c.z,r+Math.min(25,2*r*this.kot),c.y+r)}
 visa(){if(this.gomda)for(const m of this.gomda)m.visible=true;this.gomda=[]}
 // det som ritas för sig. Den ruta som syntes sist provas först, så att det som syns avgörs direkt
 fyll(){if(!this.pa)return;for(const o of this.egna){const m=o.m;if(!m.visible)continue;const R=o.R,n=R.length;let k=0;for(;k<n;k++){const t=R[(o.i+k)%n];if(!this.dold(t.x,t.z,t.r,t.y))break}if(k<n)o.i=(o.i+k)%n;else{m.visible=false;this.gomda.push(m)}}}}
