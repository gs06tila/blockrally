// Banorna: varje bana är en sluten kurva med jämnt fördelade punkter. setTrack() byter bana.
import * as THREE from 'three';
export const HALF=7, WATER=3;
export const TRACKS=[
 {id:'skog',name:'Skogssjön',P:[[-120,6,-60],[-125,6,0],[-120,7,60],[-92,9,112],[-32,12,135],[30,14,122],[85,14,126],[130,13,90],[133,11,32],[97,9.5,-4],[45,8.5,2],[0,8.5,26],[-48,8.5,20],[-66,9,-25],[-32,9,-60],[30,9,-55],[80,10,-70],[112,10,-112],[62,8,-146],[-20,6.5,-141],[-92,6,-122]],
  ramp:[.925],pads:[.055,.30,.60,.80],rows:[.09,.235,.40,.545,.70,.86],stacks:[[.072,7.9],[.155,-6.2],[.27,7.6],[.505,-8],[.65,6.5],[.775,-7.8],[.885,7.8]],
  hay:[[.13,1],[.19,-1],[.585,1],[.62,-1],[.745,1],[.90,-1]],cabins:[[.018,-21],[.045,-24],[.985,-22],[.66,20],[.69,-22],[.30,24]],fence:f=>f<.10||f>.955||f>.625&&f<.70},
 {id:'vinter',name:'Vinterkvällen',P:[[-112,8,-105],[-130,9,-50],[-122,12,10],[-134,16,70],[-100,20,124],[-42,22,130],[-14,22,86],[-28,20,40],[16,18,16],[64,17,46],[76,17,100],[120,15.5,124],[142,13,70],[126,10.5,10],[135,8.5,-50],[102,8,-104],[48,8,-92],[20,8,-46],[-24,8,-40],[-46,8,-86],[-68,8,-132]],
  ramp:[.60],pads:[.06,.36,.66,.90],rows:[.095,.26,.44,.56,.73,.95],stacks:[[.075,-7.9],[.20,7.6],[.40,-7.8],[.53,7.8],[.70,-7.6],[.86,7.8]],
  hay:[[.14,-1],[.42,1],[.63,-1]],cabins:[[.02,-21],[.05,-24],[.985,-23],[.12,-22],[.47,22],[.55,-24],[.69,23],[.74,-22]],fence:f=>f<.12||f>.95||f>.44&&f<.52},
 {id:'vulkan',name:'Vulkanön',P:[[-126,6,-45],[-128,6.5,18],[-106,8,74],[-70,10,120],[-10,12,138],[42,14,120],[64,15.5,74],[54,16,30],[74,14,-12],[122,11.5,-4],[142,9,-48],[116,8,-96],[62,8,-106],[26,8.5,-72],[-20,8.5,-62],[-46,8,-100],[-92,6.5,-122],[-124,6,-92]],
  ramp:[.835],pads:[.05,.27,.56,.90],rows:[.09,.22,.36,.53,.67,.86],stacks:[[.07,7.9],[.17,-7.6],[.30,7.7],[.51,-7.9],[.64,7.6],[.94,-7.9]],
  hay:[],cabins:[[.02,-22],[.985,-23],[.12,22],[.80,23]],fence:f=>f<.09||f>.96},
 {id:'oken',name:'Röda kanjonen',P:[[-118,8,-70],[-124,8,-5],[-118,9,58],[-92,11,108],[-44,13,130],[4,14,116],[24,14,74],[50,13.5,42],[88,13,62],[122,12.3,84],[146,11.4,54],[146,10.6,12],[122,10,-16],[86,9.5,-24],[40,9.5,-14],[-6,9.5,4],[-48,9.5,6],[-72,9.5,-22],[-50,9.5,-56],[0,9.5,-62],[56,9.5,-66],[108,9.5,-74],[124,9,-112],[84,8.5,-140],[14,8,-134],[-50,8,-128],[-98,8,-114]],
  ramp:[.885],pads:[.055,.30,.56,.80],rows:[.09,.21,.335,.47,.60,.72,.86],stacks:[[.072,7.8],[.155,-7.6],[.40,7.7],[.52,-7.8],[.70,7.6],[.94,-7.8]],
  hay:[[.13,1],[.46,-1],[.83,1]],cabins:[[.02,-22],[.985,-23],[.10,23],[.55,24],[.78,-23]]},
 {id:'rymd',name:'Månbasen',P:[[-122,8,-50],[-126,8,14],[-114,9,72],[-74,11,108],[-30,12,92],[-14,12,48],[16,12,16],[56,13,24],[70,14,66],[72,15,106],[102,15,132],[138,14,106],[142,12.5,50],[126,11,-4],[92,10,-36],[44,9.5,-44],[-4,9.5,-34],[-46,9.5,-14],[-78,9.5,-42],[-62,9.5,-86],[-18,9.5,-97],[36,9.5,-92],[84,9.5,-90],[124,9.5,-104],[110,8.5,-140],[54,8,-147],[-20,8,-142],[-78,8,-134],[-110,8,-102]],
  ramp:[.395,.865],pads:[.055,.27,.52,.835],rows:[.09,.20,.33,.46,.58,.71,.80],stacks:[[.072,-7.8],[.17,7.6],[.47,-7.7],[.55,7.7],[.77,-7.7],[.95,7.7]],
  hay:[],cabins:[[.02,-23],[.985,-24],[.12,23],[.50,-24],[.62,24]]},
 // Kung Gelés rike: sedd uppifrån är banan formad som hans krona
 {id:'gele',name:'Gelériket',P:[[-126,8,-66],[-131,8,-10],[-133,10,46],[-132,12.5,90],[-123,13.8,114],[-105,14,121],[-88,13.5,107],[-77,12,68],[-67,11.6,42],[-51,11.6,31],[-36,13,45],[-30,15,86],[-21,17,121],[0,18,138],[21,17,121],[30,15,86],[36,13,45],[51,11.6,31],[67,11.6,42],[77,12,68],[88,13.5,107],[105,14,121],[123,13.8,114],[132,12.5,90],[133,10.5,46],[131,9,-10],[126,8.5,-66],[104,8.5,-106],[62,8.5,-112],[28,9.5,-94],[-10,9.5,-88],[-42,9,-104],[-74,8,-126],[-108,8,-112]],
  ramp:[.085,.655],pads:[.045,.255,.50,.625,.80],rows:[.125,.205,.33,.45,.565,.70,.875],stacks:[[.072,7.8],[.24,-7.6],[.41,7.7],[.53,-7.8],[.69,7.6],[.95,-7.8]],
  hay:[],cabins:[[.02,-23],[.985,-24],[.10,-24],[.62,-24],[.72,-24]]}];
export let N,LEN,DS,X,Y,Z,TX,TZ,CV,bridge,tunnel,RAMP,PADS,ROWS,cur,id=-1;
export const RAMPL=6.2, RAMPH=1.25;
export const wrap=i=>((i%N)+N)%N;
export function setTrack(k){id=k;cur=TRACKS[k];const curve=new THREE.CatmullRomCurve3(cur.P.map(p=>new THREE.Vector3(...p)),true,'centripetal');curve.arcLengthDivisions=4000;
 LEN=curve.getLength();N=Math.round(LEN);DS=LEN/N;[X,Y,Z,TX,TZ,CV]=Array.from({length:6},()=>new Float32Array(N));bridge=new Uint8Array(N);tunnel=new Uint8Array(N);
 const v=new THREE.Vector3();for(let i=0;i<N;i++){curve.getPointAt(i/N,v);X[i]=v.x;Y[i]=v.y;Z[i]=v.z}
 const y2=Y.slice();for(let i=0;i<N;i++){let s=0;for(let k=-14;k<=14;k++)s+=y2[(i+k+N)%N];Y[i]=s/29}
 for(let i=0;i<N;i++){const a=(i+1)%N,b=(i-1+N)%N,dx=X[a]-X[b],dz=Z[a]-Z[b],l=Math.hypot(dx,dz);TX[i]=dx/l;TZ[i]=dz/l}
 for(let i=0;i<N;i++){const a=(i+6)%N,b=(i-6+N)%N;CV[i]=Math.atan2(TX[b]*TZ[a]-TZ[b]*TX[a],TX[a]*TX[b]+TZ[a]*TZ[b])/(12*DS)}
 const q=l=>l.map(f=>Math.round(N*f)%N);RAMP=q(cur.ramp);PADS=q(cur.pads);ROWS=q(cur.rows)}
setTrack(0);
// banans form som liten karta (för banväljaren)
export function outline(k){const c=new THREE.CatmullRomCurve3(TRACKS[k].P.map(p=>new THREE.Vector3(...p)),true,'centripetal');return c.getPoints(120).map(p=>[p.x,p.z])}
// punkt på banan: s i meter-index (flyttal), lat = meter åt höger
export function at(s,lat=0,o={}){s=((s%N)+N)%N;const i=Math.floor(s)%N,f=s-Math.floor(s),j=(i+1)%N;const tx=TX[i]*(1-f)+TX[j]*f,tz=TZ[i]*(1-f)+TZ[j]*f;
 o.tx=tx;o.tz=tz;o.x=X[i]*(1-f)+X[j]*f-tz*lat;o.z=Z[i]*(1-f)+Z[j]*f+tx*lat;o.y=Y[i]*(1-f)+Y[j]*f;o.h=Math.atan2(tx,tz);return o}
// närmaste läge, sökt runt förra indexet
export function locate(x,z,near,o={}){let b=0,bd=1e9;if(near<0){for(let i=0;i<N;i++){const d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;b=i}}}
 else for(let k=-14;k<=14;k++){const i=wrap(near+k),d=(X[i]-x)**2+(Z[i]-z)**2;if(d<bd){bd=d;b=i}}
 const dx=x-X[b],dz=z-Z[b];o.i=b;o.f=(dx*TX[b]+dz*TZ[b])/DS;o.s=b+o.f;o.lat=-dx*TZ[b]+dz*TX[b];return o}
export function ground(s,lat){let i=Math.floor(s),f=s-i;i=wrap(i);let y=Y[i]*(1-f)+Y[(i+1)%N]*f+.03;
 for(const r of RAMP){const d=(wrap(i-r)+f)*DS;if(d<RAMPL&&Math.abs(lat)<6)y+=d/RAMPL*RAMPH+.08}
 return y}
export const latMax=i=>bridge[i]||tunnel[i]?6.2:9.3;
