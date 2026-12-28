// Öarna som en resa: en stig genom flera platser, med höjder, broar, murar av gelé och ett slott som mål.
// En ö beskrivs bara med data i RESA. Allt annat här bygger marken, naturen och bilderna i pratbubblorna av den.
import * as THREE from 'three';
import {uni} from './world.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {blob,tint,FM} from './gele.js';
import {paBerget} from './vulkan.js';
const cl=(v,a,b)=>Math.min(b,Math.max(a,v)),TAU=Math.PI*2,sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)};
/* Så här beskrivs en ö. Alla punkter är [x, z] på ön, och man reser mot större z.
 led     stigen, punkt för punkt: x, z, halva bredden, höjden, och hur högt marken stiger på vänster och höger sida (0 = stup)
 bro     vilka delar av stigen som är broar
 sand    så långt räcker stranden. gard: från den punkten på stigen börjar slottsgården. slott: där slottet står
 bur     burarna med vänner, i den ordning man kommer till dem: [x, z, hur den öppnas]. skjut (låset av gelé), ballong (buren svävar) eller nyckel och numret på monstret som har den
 mur     geléväggar tvärs över stigen, och vilken bur som måste vara öppnad för att de ska smälta
 mon     monster: [sort (se TYPER i monster.js), x, z, beteende]. sov, vakt, gomd (i en buske), kast eller propp (spärrar en bro)
 teckningar [hur långt in på stigen, sida, bild ur teckning.js]
 tuffare [från vilket besök, numret på monstret, ny sort]
 gummi, plat, paket   studsmattor, svävande öar [x, z, höjd över marken] och paket [x, z, vapnet första gången]
 guld    gömda guldkronor [x, z, höjd över marken]
 klot    backen där kungen rullar geléklot: från och till (meter längs stigen)
 mal     vart pilen pekar, i ordning
 hander  berättelsen: [när, vad som händer]. Skrivs i berattelse.js
 lyktor  bara på vinterön, se lyktor.js. del: ön är inte färdig, så den slutar med en fortsättning och räknas inte som klar
 strom   vilka delar av stigen som korsas av en lavaström, som man gör stenar i. sjunker: i vilka av dem stenarna sjunker en stund efter att man har klivit på dem. lava: höjden där lavan ligger från början. brev, vimplar: se vulkan.js
 is      [från, till] på stigen: frusen sjö som man glider på. sjo: isens mitt och radie
 slade   [från, till] på stigen: backen man åker släde i. hoppen: guppen, [hur långt in i backen, åt sidan]. Allt om isen och backen finns i isen.js */
// en mjuk väg genom punkterna, en ny punkt var sjätte meter. Backen ska svänga utan hörn
const mjukled=P=>{const c=new THREE.CatmullRomCurve3(P.map(p=>new THREE.Vector3(p[0],p[3],p[1])),false,'centripetal'),ut=[],n=P.length-1;for(let i=0;i<n;i++){const a=P[i],b=P[i+1],m=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/6));for(let j=0;j<m;j++){const k=j/m,q=c.getPoint((i+k)/n),g=v=>a[v]+(b[v]-a[v])*k;ut.push([q.x,q.z,g(2),q.y,g(4),g(5)].map(v=>Math.round(v*100)/100))}}return ut};
const BACKE=mjukled([[-78,352,9,24,3,3],[-94,372,7,22.8,4,4],[-103,398,7,20.6,4,4],[-93,424,7.5,18.2,4,4],[-68,439,7.5,15.8,4,4],[-43,431,7,13.4,3,4],[-32,412,7,11.4,3,3],[-36,392,7,9.6,3,3],[-29,378,7.5,8.2,3,2],[-14,374,9,7,2,2]]);
// lyktor varannan gång till vänster och höger i backen, så nära kanten att man får svänga för att nå dem
const BACKLYKTOR=[5,10,15,20,24,28,32].map((i,k)=>{const a=BACKE[i-1],b=BACKE[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),e=(k%2?-1:1)*(BACKE[i][2]-3);return[BACKE[i][0]+(b[1]-a[1])/l*e,BACKE[i][1]-(b[0]-a[0])/l*e,'backe'].map(v=>typeof v=='number'?Math.round(v*10)/10:v)});
export const RESA={
 // Skogssjön: stranden, skogsstigen, gläntan, bron, vattenfallet, backen, utsikten och slottsgården
 skog:{c:[8,74,-146],
  led:[[0,0,11,0,0,0],[0,13,11,.2,0,0],[3,27,6.5,1.4,4,5],[-6,44,6,2.8,6,5],[-4,60,6.5,3.4,6,6],[-14,79,14,4,5,6],[-3,99,6.5,5,5,3],[4,109,4.5,5.6,0,0],[6,113,2.8,5.8,0,0],[15,134,2.8,7,0,0],[17,138.5,6,7.1,0,0],[27,157,17,7.6,8,3],[20,179,7,8.6,5,4],[7,196,7,12.8,3,3],[-9,212,7,17,3,3],[-17,224,12,18.4,2,4],[-17,238,12,18.8,2,4],[-17,254,6.5,19.6,0,0],[-18,282,22,20,0,0]],
  bro:[8],sand:20,gard:17,slott:[-18,307],
  bur:[[-21,83,'skjut'],[37,160,'ballong'],[-24.5,235,'nyckel',15]],
  mur:[{p:[-6.8,92],v:0},{p:[21.6,173],v:1},{p:[-17,248],v:2}],
  mon:[[0,0,37,'sov'],[4,-10.2,50,'gomd'],[4,-.6,57,'gomd'],[0,-16,82,'vakt'],[0,-6,73,'sov'],[4,-22.5,74,'gomd'],[6,10.6,123.6,'propp'],[5,32,156,'vakt'],[2,31,168,'kast'],[0,19,163,'sov'],[3,14.6,153,'sov'],[4,12.8,186.5,'gomd'],[0,-3,207,'vakt'],[5,-20,230,'vakt'],[2,-24,243,'kast'],[1,-17.5,238,'sov']],
  tuffare:[[1,3,5],[1,9,2],[1,13,1],[2,1,2],[2,7,1],[2,15,5]],
  gummi:[[-18,69.5],[18.5,146.5],[-30,271],[-7,271]],plat:[[-22.2,69.5,4.4],[14.6,153,4.4],[-34,277,4.6],[-2,277,4.6]],
  paket:[[2.4,21,'pie'],[-9,67,'bubbles'],[21,152,'fireworks'],[14,186,'pie'],[-11,221,'bubbles'],[-17,257,'fireworks']],
  guld:[[0,-9.4,.4],[-22.2,69.5,7.7],[18.5,146.5,6.4],[-34,277,7.9],[-18,300.2,.5]],
  teckningar:[[66,1,'utanfor'],[178,-1,'brev'],[262,1,'drom']],
  klot:[196,228],
  mal:[['mon',0],['bur',0],['mon',6],['bur',1],['bur',2],['kung']],
  hander:[['borjan','valkommen'],['s15','kungen flyr',46],['dog0','ropet'],['bur0','tack',0],['s118','proppen'],['dog6','fri bro'],['dog6','kungen kastar',152],['bur1','tack',1],['klot','kloten'],['s244','kungen väcker',15],['bur2','tack',2],['slott','kungen kommer']]},
 // Vinterkvällen: byn, granskogen, gläntan, isen, berget, slädbacken och ispalatset. Kungen har blåst ut alla ljus för att inget var tänt för honom
 vinter:{c:[0,78,-140],lat:'vinter',oppning:'slacker',
  led:[[0,0,9,0,0,0],[0,13,9,.2,1.5,1.5],[1,28,13,.6,4,4],[1,44,15,1,5,5],[5,62,7,1.6,5,5],[5,74,5.5,2.2,5,5],[-4,94,8,3,6,6],[-14,114,7.5,4.2,6,5],[-8,134,7,5.2,4,4],[-4,143,5,5.7,0,0],[-2,147.5,2.8,5.9,0,0],[5,168,2.8,6.9,0,0],[7,172.5,6,7,0,0],[12,192,15,7.6,6,6],[8,212,10,8.6,5,5],[2,230,6.5,9.2,3,3],[0,246,9,9,2,2],[0,262,15,8.8,0,0],
   // isen, och berget på andra sidan
   [-6,278,15,8.3,0,0],[-18,297,16,8.3,0,0],[-34,312,13,8.3,0,0],[-47,322,8,8.9,2,2],[-58,331,6.5,12.4,5,5],[-70,342,6.5,18.4,5,5],
   ...BACKE,[-14,374,9,7,2,2],[14,392,20,6,0,0]],
  bro:[10],is:[17,20],sjo:[-16,306,50],slade:[24,24+BACKE.length-3],hoppen:[[46,-2.2],[92,2.4],[138,0],[176,-1.5]],sand:0,gard:24+BACKE.length,slott:[14,426],
  bur:[[12,199,'is'],[-16,367.6,'is']],
  mur:[{p:[5,70],v:'byn'},{p:[-5.5,139.5],v:'bron'},{p:[6.5,216.5],v:0},{p:[-50,324.5],v:'is'},{p:[-9,376.9],v:1}],
  // de tänds när man går fram. hog: sitter högt, så gnistan får klättra en stund. En glödande snöboll går fortare. tand: lyser tills kungen blåser ut dem
  lyktor:[[2.6,11,'byn'],[-8.5,25,'byn'],[10.5,31,'byn'],[-10,45,'byn'],[11.5,50,'byn'],[9.6,79,'stig'],[-10.5,97,'stig',{tand:1}],[-19.5,113,'stig',{tand:1}],[-3.2,124,'stig',{tand:1}],[-2.6,136,'bron'],[-13.6,137,'bron',{hog:1,h:7}],[2.4,176,'glanta'],[22.5,186,'glanta'],[1.6,198,'glanta'],[14,210.5,'glanta'],[-2.8,232,'slut'],[0,267.5,'kung',{kung:1,h:2.2,r:7}],
   [6,284,'is'],[-22,287,'is'],[-9,304,'is'],[-34,318,'is'],[-64.5,341,'berg'],[-73,356,'berg'],...BACKLYKTOR,[-22.5,370,'missan'],[-8,369,'missan'],
   // runt gården. gard: kungen blåser ut dem, och bara värden vet vilka som lyser
   [4,382,'gard',{gard:1,r:9.5}],[25,383,'gard',{gard:1,r:9.5}],[2,402,'gard',{gard:1,r:9.5}],[26,402,'gard',{gard:1,r:9.5}]],
  mon:[[0,4,87,'vakt'],[4,-8,93,'sov'],[4,-4,101,'sov'],[0,-16,120,'vakt'],[4,-10,118,'sov'],[0,-7,129,'vakt'],[1,15,186,'vakt'],[2,17,204,'kast'],[0,5,189,'sov'],[4,17,178,'sov'],[4,7,204,'sov'],[3,4,226,'sov'],[4,2,294,'sov'],[0,-26,300,'vakt'],[4,-20,310,'sov'],[0,-60,335,'vakt']],
  tuffare:[[1,1,0],[1,8,5],[2,3,5],[2,0,1]],
  gummi:[[-11,34],[23.5,194]],plat:[[-10.8,38.5,4.4],[22.2,198.6,4.4]],
  paket:[[-4,19,'pie'],[-12,107,'bubbles'],[8,178,'fireworks'],[4,234,'pie'],[-30,304,'bubbles'],[-79,345.5,'fireworks'],[-20,376,'pie']],
  guld:[[0,-7.4,.4],[-10.8,38.5,7.7],[22.2,198.6,7.7],[8,276,.5],[31.5,392,.5]],
  teckningar:[[53,1,'fonster'],[112,1,'fodelsedag'],[243,-1,'slocknat']],
  klot:[9998,9999],
  mal:[['lyg','byn'],['mon',0],['lyg','bron'],['lyg','glanta'],['bur',0],['lyg','kung'],['lyg','is'],['slade'],['lyg','missan'],['bur',1],['kung']],
  hander:[['borjan','gnistan'],['lyg:0','huset vaknar'],['lyg:byn','granen'],['s84','kungen blåser',[6,7,8]],['lyg:bron','fri bro'],['s176','vännen ropar'],['bur0','vännen fri'],['lyg:kung','inte den'],['s270','vid isen'],['s286','kungen halkar'],['s371','kungen har en släde'],['bur1','äntligen'],['slott','kungen kommer']]},
 // Vulkanön: stranden, palmdalen, lavaströmmarna, vägen runt berget och kratern. Kungen har dukat till fest, men han vågade aldrig skicka inbjudningarna
 vulkan:{c:[0,70,-140],lat:'vulkan',lava:-1.6,
  led:[[0,0,10,0,0,0],[0,13,10,.1,1,1],[2,28,8,.4,4,4],[-4,46,7,0,4,4],[-3,58,6,-.7,0,0],[2,72,6,-.7,0,0],[4,84,8,.2,3,3],[14,100,14,.9,3,0],[20,120,7,.2,2,0],[20,130,6,-.7,0,0],[14,146,6,-.7,0,0],[8,158,8,2.4,3,3],
   ...[[2,100,8],[12,97,7],[21,94,7],[31,91,7],[40,88,7],[49,86,7],[60,80,7.5],[53,62,6],[20,60,6],[-4,57.5,6],[-28,55,6],[-50,50,7],[-34,42,5.5],[-6,37,5.5],[6,31,6.5]].map(([a,r,w],i)=>paBerget(a,r,w,i<6?0:i<11?4:0,i<6?4:i<11?0:4)),[0,252,8,42.5,1,1],[0,272,19,42,1,1]],
  bro:[],strom:[4,9],sjunker:[9],pust:[[13,0],[15,0],[18,6.5]],jakt:[270,436],sand:0,gard:27,slott:[0,284],
  bur:[[21.5,103,'paket']],mur:[{p:[19.6,118.5],v:0}],mon:[[0,0,37,'sov'],[4,-7,45,'sov'],[4,1,86,'sov'],[0,7,103,'vakt'],[0,16,111,'vakt'],[4,22,125,'sov'],[4,42,195,'sov'],[0,60,214,'vakt'],[4,36,219,'sov'],[4,8,216,'sov'],[0,-16,218,'vakt'],[4,-36,236,'sov'],[4,-14,241,'sov']],
  gummi:[],plat:[],paket:[[3,22,'pie'],[8,104,'bubbles']],guld:[[0,-7,.4],[16.8,97,.5],[6.9,150.2,.5],[51.4,203.6,7.3]/* mitt i flykten över den andra strömmen */,[-33.9,243.7,.5]],teckningar:[[35,1,'dukat'],[84,-1,'brevlada'],[345,-1,'ensambord']],klot:[9998,9999],
  vimplar:[17,38,96,132,182,266,342,420],brev:[[-3,9,.4],[-8,31,-.3],[9,92,.5],[10,150,-.4],[66.5,228,.6]],
  mal:[['bur',0],['kung']],
  hander:[['borjan','till festen'],['s14','kungen bjuder',30],['s50','vid lavan'],['alla91','lavan stiger',.35],['bur0','paketet öppet'],['alla297','kungen häller'],['s376','kungen kastar',411],['slott','kungen kommer']]}};
// stigen: avstånd till kanten, höjd och hur långt man har kommit
export class Led{
 constructor(d){this.d=d;const p=d.led;this.seg=[];let s=0;for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);this.seg.push({i,x:a[0],z:a[1],dx:dx/l,dz:dz/l,l,a,b,w0:a[2],w1:b[2],y0:a[3],y1:b[3],s,bro:d.bro.includes(i)||!!d.strom?.includes(i),strom:!!d.strom?.includes(i)});s+=l}this.L=s;this.gardS=this.seg[d.gard].s}
 // sd: avstånd till kanten (minus = på stigen), d: till mitten, s: hur långt man har kommit, y: höjden, r: hur mycket marken stiger utanför
 near(x,z,utanBro){let g0=null,m=1e9,t0=0,d0=0,W=0,Y=0,Q=0;for(const g of this.seg){if(utanBro&&g.bro)continue;const t=cl((x-g.x)*g.dx+(z-g.z)*g.dz,0,g.l),k=t/g.l,d=Math.hypot(x-g.x-g.dx*t,z-g.z-g.dz*t),w=g.w0+(g.w1-g.w0)*k,sd=d-w,b=.25+Math.max(0,d/w),q=1/(b*b*b*b*b),v=((x-g.x)*g.dz-(z-g.z)*g.dx)>0?4:5;W+=q;Y+=q*(g.y0+(g.y1-g.y0)*k);Q+=q*(g.a[v]+(g.b[v]-g.a[v])*k);if(sd<m){m=sd;g0=g;t0=t;d0=d}}
  return{sd:m,d:d0,w:d0-m,px:g0.x+g0.dx*t0,pz:g0.z+g0.dz*t0,s:g0.s+t0,g:g0,y:Y/W,r:Q/W}}
 // är man ute på isen
 paIs(n){const i=this.d.is;return !!i&&n.g.i>=i[0]&&n.g.i<i[1]}
 // höjden där man går
 H(x,z){return this.near(x,z).y}
 // marken även utanför stigen: skogsbackar eller stup
 mark(x,z){const n=this.near(x,z,true),S=this.d.slott,vid=Math.hypot(x-S[0],z-S[1])-21/* slottet står på egen mark */;if(vid<n.sd){n.sd=Math.max(vid,-3);n.w=n.d-n.sd;n.r*=sm(-6,0,vid)}const kn=.35*Math.sin(x*.9)+.35*Math.sin(z*1.1+x*.4),b=n.sd+kn,rand=1+13*sm(.4,2,n.r),e=Math.max(0,b-rand);n.kant=rand;n.mark=n.y+n.r*(sm(.2,6,b)+.45*sm(5,13,b))+(n.r>.5?sm(1,5,b)*(.5*Math.sin(x*.37+1)*Math.sin(z*.41)+.3*Math.sin(x*.8)):0)-(e?Math.min(32,Math.pow(e,1.5)*2.3+e*.8):0)-this.ravin(x,z);return n}
 // lavan som rinner nerför berget och korsar stigen, där man flyger över på en varm pust. Svaret är hur djup fåran är
 ranna(x,z){let r=0;if(this.d.pust)for(const[i,t0]of this.d.pust){const g=this.seg[i],t=(x-g.x)*g.dx+(z-g.z)*g.dz+.3*Math.sin(x*.9+z*.7),l=(x-g.x)*g.dz-(z-g.z)*g.dx,v=Math.abs(l),m=t0&&l<0?9:16/* den tredje slutar i en grop, för nedanför går stigen */;if(t>t0&&t<g.l&&v<m)r=Math.max(r,1.8*sm(.1,1.3,Math.min(t-t0,g.l-t))*sm(m,m*.8,v))}return r}
 // under en bro går en djup ravin rakt genom ön
 ravin(x,z){let r=0;for(const g of this.seg)if(g.bro){const t=(x-g.x)*g.dx+(z-g.z)*g.dz+.5*Math.sin(x*.5+z*.3),v=Math.abs((x-g.x)*g.dz-(z-g.z)*g.dx);r=Math.max(r,13*sm(.3,4.5,Math.min(t,g.l-t))*sm(75,55,v))}return this.d.pust?Math.max(r,this.ranna(x,z)):r}
 at(s){s=cl(s,0,this.L);let g=this.seg[0];for(const q of this.seg)if(q.s<=s)g=q;const t=s-g.s,k=t/g.l;return{x:g.x+g.dx*t,z:g.z+g.dz*t,y:g.y0+(g.y1-g.y0)*k,h:Math.atan2(g.dx,g.dz),w:g.w0+(g.w1-g.w0)*k,g,s}}
 // åt vilket håll stigen går, utjämnat så att kameran svänger mjukt
 riktning(s){const a=this.at(s-2),b=this.at(s+9);return Math.atan2(b.x-a.x,b.z-a.z)}}
// Samma modell många gånger i ett enda utrop till grafikkortet, uppdelat i rutor så att bara det som syns ritas
const RUTA=34;
export function rutor(l){const m=new Map();for(const p of l){const k=Math.floor(p.x/RUTA)*999+Math.floor(p.z/RUTA);(m.get(k)||m.set(k,[]).get(k)).push(p)}return[...m.values()]}
const DO=new THREE.Object3D(),FK=new THREE.Color();
export function inst(st,delar,l,{skugga=true,r=130}={}){for(const c of rutor(l)){let x=0,z=0;for(const p of c){x+=p.x/c.length;z+=p.z/c.length}for(const d of delar){const m=new THREE.InstancedMesh(d.geometry,d.material,c.length);c.forEach((p,i)=>{DO.position.set(p.x,p.y,p.z);DO.rotation.set(p.rx||0,p.r??Math.random()*TAU,0);DO.scale.set(p.s*(p.b||1),p.s,p.s*(p.b||1));DO.updateMatrix();m.setMatrixAt(i,DO.matrix);if(p.c)m.setColorAt(i,FK.set(p.c))});m.castShadow=skugga;m.receiveShadow=true;m.computeBoundingSphere();st.root.add(m);st.delar.push({m,x,z,r,skugga})}}}
const PASTELL=['#ff5fae','#ffc21a','#4fc3ff','#ffffff','#b57bff'];
export function byggResa(st){const{M,tx,root,led,jm,O}=st,D=led.d,P=D.led,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(91),gele=s=>sm(.25,1,s/led.L);
 const make=(n,l,o)=>inst(st,M.make(n).children,l,o),upptaget=[...D.bur.map(p=>[...p,4]),...D.gummi.map(p=>[...p,3]),...D.mon.map(m=>[m[1],m[2],2]),...D.paket.map(p=>[...p,2])],ledigt=(x,z,r=0)=>upptaget.every(q=>Math.hypot(q[0]-x,q[1]-z)>q[2]+r);
 // marken
 {const xs=P.map(p=>p[0]),zs=P.map(p=>p[1]),x0=Math.min(...xs)-44,x1=Math.max(...xs)+44,z0=Math.min(...zs)-24,z1=Math.max(...zs)+34,q=1.35,nx=Math.ceil((x1-x0)/q),nz=Math.ceil((z1-z0)/q),id=new Int32Array((nx+1)*(nz+1)).fill(-1),V=[],U=[],A=[],I=[];
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*q,z=z0+j*q,n=led.mark(x,z);if(n.sd>n.kant+8.5)continue;id[j*(nx+1)+i]=V.length/3;V.push(x,n.mark,z);U.push(x/3.2,z/3.2);const k=n.w>9.9&&n.d>4?.35:1;A.push(sm(D.sand+7,D.sand-6,n.s+Math.sin(x*.6)*2),sm(1.9,.7,n.d+.5*Math.sin(x*1.7)+.4*Math.sin(z*1.3))*k,gele(n.s))}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=id[j*(nx+1)+i],b=id[j*(nx+1)+i+1],c=id[(j+1)*(nx+1)+i],d=id[(j+1)*(nx+1)+i+1];if(a<0||b<0||c<0||d<0)continue;I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('zon',new THREE.Float32BufferAttribute(A,3));g.setIndex(I);g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({map:tx[O.mark[0]],normalMap:tx[O.mark[0]+'N'],roughness:.9,side:THREE.DoubleSide,normalScale:new THREE.Vector2(.8,.8)}),G=new THREE.Color(...O.mark[2]);
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{time:uni.time,gB:{value:new THREE.Color(st.kf)},gA:{value:new THREE.Color(O.gel[0])},G:{value:G},nz:{value:tx.forest},sa:{value:tx.sand},cf:{value:tx.cliff},ma:st.ma});s.vertexShader='attribute vec3 zon;varying vec3 vZ,vP,vNo;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvZ=zon;vP=position;vNo=normal;');
   s.fragmentShader='uniform float time;uniform vec3 gA,gB,G;uniform vec4 ma;uniform sampler2D nz,sa,cf;varying vec3 vZ,vP,vNo;float goo=0.;vec3 gcol;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec2 q=vP.xz;float n1=texture2D(nz,q/61.).g,n2=texture2D(nz,q.yx/19.+.4).g;vec3 gr=diffuseColor.rgb*G*(.72+.9*n1),sn=texture2D(sa,q/4.).rgb*vec3(1.35,1.15,.92),jo=texture2D(nz,q/2.6).rgb*vec3(2.1,1.6,1.15),kl=texture2D(cf,vec2(q.x+q.y,vP.y)/6.).rgb*vec3(1.5,1.35,1.3);
    float st=smoothstep(.35,.65,vZ.y+(n2-.3)*.7);vec3 c=mix(gr,jo,st*.8);c=mix(c,sn,smoothstep(.3,.7,vZ.x+(n2-.3)*.6));float up=smoothstep(.50,.70,normalize(vNo).y);c=mix(kl,c,up);diffuseColor.rgb=c;
    goo=smoothstep(1.05,1.12,sin(q.x*.31+1.3)*sin(q.y*.27-.6)+.55*sin(q.x*.63+q.y*.41)+(n2-.3)*1.1-(1.-vZ.z)*.45+.1)*up*step(.02,vZ.z);gcol=mix(gA,gB,smoothstep(.45,.9,vZ.z));diffuseColor.rgb=mix(diffuseColor.rgb,gcol*.75,goo*.93);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(.9,.07,goo);').replace('#include <normal_fragment_maps>','vec3 gn0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,gn0,goo*.93));')
   .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=gcol*goo*.22;if(ma.w>0.){float r=length(vP.xz-ma.xy)/ma.z;totalEmissiveRadiance+=vec3(1.7,.25,.12)*ma.w*(smoothstep(1.,.96,r)*smoothstep(.80,.90,r)+step(r,.86)*.16);}`)};m.customProgramCacheKey=()=>'resa'+O.mark[0];
  const me=new THREE.Mesh(g,m);me.receiveShadow=true;root.add(me)}
 // gelésjön nedanför stranden, och ravinen under broarna
 const sjo=(x,z,y,a,b,r=0)=>{const o=new THREE.Mesh(blob(14),jm[1]);o.scale.set(a,1.1,b);o.position.set(x,y,z);o.rotation.y=r;root.add(o)};sjo(0,-15,-3.1,28,16);
 for(const g of led.seg.filter(g=>g.bro))sjo(g.x+g.dx*g.l/2,g.z+g.dz*g.l/2,g.y0-9,21,g.l*.42,Math.atan2(g.dx,g.dz));
 // skogen står tätt på backarna bredvid stigen
 {const T={},sort=O.trad.concat(['pine2','spruce3','pine2','spruce2']),k0=D.sand;for(let i=0;i<2600;i++){const s=k0+rnd()*(led.L-k0-30),p=led.at(s),o=1.2+rnd()*12,e=rnd()<.5?-1:1,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),n=led.mark(x,z);if(n.r<1.2||n.sd<1.1||n.sd>n.kant-.5||p.g.bro)continue;const glest=n.r<3.5?4.6:3.3;if(st.trad.some(q=>(q.x-x)**2+(q.z-z)**2<glest*glest))continue;const sp=sort[rnd()*sort.length|0];(T[sp]||(T[sp]=[])).push({x,y:n.mark-.25,z,s:.46+rnd()*.24});st.trad.push({x,z,l:1.5})}for(const n in T)make(n,T[n])}
 // blommor, ormbunkar och gräs, men aldrig mitt på stigen
 {const T={},B=[],bg=(()=>{const L=[tint(new THREE.CylinderGeometry(.018,.022,.42,5).translate(0,.21,0),'#3f9a34'),tint(new THREE.SphereGeometry(.075,8,6).translate(0,.44,0),'#ffc21a')];for(let i=0;i<5;i++){const a=i/5*TAU;L.push(tint(new THREE.SphereGeometry(.10,7,5).scale(1,.4,1).translate(Math.cos(a)*.13,.43,Math.sin(a)*.13),'#ffffff'))}return mergeGeometries(L)})();
  for(let i=0;i<900;i++){const s=D.sand-2+rnd()*(led.L-D.sand-6),p=led.at(s);if(p.g.bro)continue;const e=(rnd()*2-1)*(p.w+3),x=p.x+Math.cos(p.h)*e,z=p.z-Math.sin(p.h)*e,q=led.mark(x,z);if(q.d<2.3||q.sd>q.kant-.8||!ledigt(x,z,-1))continue;if(rnd()<.36){const c=PASTELL[rnd()*5|0];for(let k=0;k<3;k++){const X=x+rnd()*1.6-.8,Z=z+rnd()*1.6-.8,n=led.mark(X,Z);if(n.d>2.2&&n.sd<n.kant-.8)B.push({x:X,y:n.mark-.02,z:Z,s:.9+rnd()*.7,c})}}else{const n=['fern1','gclump1','gclump2','fern3','gclump4'][rnd()*5|0];(T[n]||(T[n]=[])).push({x,y:q.mark-.04,z,s:1.1+rnd()*.9})}}
  for(const n in T)make(n,T[n],{skugga:false,r:62});inst(st,[{geometry:bg,material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6})}],B,{skugga:false,r:70})}
 // geléklockor: fler och större ju närmare kungen man kommer
 {const L=[[],[],[]],g=mergeGeometries([tint(new THREE.CylinderGeometry(.13,.19,.9,10).translate(0,.45,0),'#fff4dd'),tint(new THREE.SphereGeometry(.62,20,12,0,TAU,0,Math.PI*.56).scale(1,.86,1).translate(0,.80,0),'#ffffff'),...[[.3,1.18,.32],[-.34,1.14,.2],[.02,1.32,-.12],[-.08,1.12,.5],[.42,1.02,-.2],[-.3,1.1,-.34]].map(([x,y,z])=>tint(new THREE.SphereGeometry(.10,8,6).translate(x,y,z),'#fffdf0'))]);
  for(let i=0;i<150;i++){const s=32+rnd()*(led.L-50),k=gele(s);if(rnd()>.25+k)continue;const p=led.at(s);if(p.g.bro)continue;const e=(rnd()<.5?-1:1)*(p.w+.1+rnd()*3),x=p.x+Math.cos(p.h)*e,z=p.z-Math.sin(p.h)*e,n=led.mark(x,z);if(n.sd<-.4||n.sd>n.kant-1||!ledigt(x,z))continue;L[rnd()*3|0].push({x,y:n.mark-.1,z,s:.5+rnd()*(.7+k)})}
  L.forEach((l,i)=>inst(st,[{geometry:g,material:new THREE.MeshPhysicalMaterial({vertexColors:true,color:O.gel[i],roughness:.14,clearcoat:1,emissive:O.gel[i],emissiveIntensity:.16})}],l,{r:95}))}
 // stenar och stubbar vid kanterna
 {const T={};for(let s=5;s<led.L-26;s+=6)for(const e of[-1,1]){if(rnd()<.45)continue;const p=led.at(s);if(p.g.bro)continue;const o=.1+rnd()*.8,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),q=led.mark(x,z);if(q.sd<0||!ledigt(x,z))continue;const n=['rock1','rock3','rock4','rock5','stump'][rnd()*5|0];(T[n]||(T[n]=[])).push({x,y:q.mark-.3,z,s:.8+rnd()*.7})}for(const n in T)make(n,T[n])}
 // randiga parasoller på stranden
 {const g=new THREE.ConeGeometry(2.1,.95,16,1,true).toNonIndexed(),t=g.attributes.position,c=[];for(let i=0;i<t.count;i+=3){let a=0;for(let k=0;k<3;k++)a=Math.max(a,Math.abs(t.getX(i+k))+Math.abs(t.getZ(i+k))>.1?((Math.atan2((t.getZ(i)+t.getZ(i+1)+t.getZ(i+2)),(t.getX(i)+t.getX(i+1)+t.getX(i+2)))+Math.PI)/TAU*16|0)%2+1:0);for(let k=0;k<3;k++)c.push(...(a==1?[1,1,1]:[.9,.05,.18]))}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6,side:THREE.DoubleSide}),pg=new THREE.CylinderGeometry(.06,.06,3,8);for(const[x,z,r]of[[-7.2,6,.12],[7.6,11.5,-.14],[-6.8,14.5,.1]]){const o=new THREE.Group(),a=new THREE.Mesh(g,m),b=new THREE.Mesh(pg,st.vit),k=new THREE.Mesh(new THREE.SphereGeometry(.42,20,14),jm[x>0?0:1]);a.position.y=2.75;b.position.y=1.5;k.position.set(x>0?-1.4:1.3,.4,-1);a.castShadow=k.castShadow=true;o.add(a,b,k);o.position.set(x,led.H(x,z),z);o.rotation.z=r;root.add(o);st.hinder.push({x,z,y:led.H(x,z),r:.35,h:3})}}
 // sandslottet, och bollarna som går att sparka på
 {const sand=new THREE.MeshStandardMaterial({map:tx.sand,color:0xffe2a8,roughness:.95}),g=new THREE.Group(),x=-3.8,z=11,torn=(a,b,r,h)=>{const o=new THREE.Mesh(new THREE.CylinderGeometry(r*.82,r,h,18),sand),t=new THREE.Mesh(new THREE.ConeGeometry(r*.95,r*1.5,18),jm[a>0?0:1]);o.position.set(a,h/2,b);t.position.set(a,h+r*.7,b);o.castShadow=t.castShadow=o.receiveShadow=true;g.add(o,t)};torn(0,0,.62,1.7);for(const a of[-1,1])for(const b of[-1,1])torn(a*1.05,b*.95,.4,.95);for(const[a,b,l,r]of[[0,-.95,2.1,0],[0,.95,2.1,0],[-1.05,0,1.9,1],[1.05,0,1.9,1]]){const o=new THREE.Mesh(new THREE.BoxGeometry(l,.6,.28),sand);o.position.set(a,.3,b);o.rotation.y=r*Math.PI/2;o.castShadow=true;g.add(o)}g.position.set(x,led.H(x,z)-.05,z);g.rotation.y=.35;root.add(g);st.hinder.push({x,z,y:led.H(x,z),r:1.5,h:2.4});
  const k=tex('boll',128,64,g=>{['#ff3f6e','#fff','#ffc21a','#fff','#22a7ff','#fff'].forEach((c,i)=>{g.fillStyle=c;g.fillRect(i*128/6,0,22,64)})}),bg=new THREE.SphereGeometry(1,24,16),bm=new THREE.MeshPhysicalMaterial({map:k,roughness:.25,clearcoat:1});st.bollar=[[2.5,9],[-1.5,17],[5,16]].map(([x,z],i)=>{const r=[.75,.6,.68][i],o=new THREE.Mesh(bg,bm);o.scale.setScalar(r);o.castShadow=true;root.add(o);return{o,x,z,y:led.H(x,z)+r,r,vx:0,vy:0,vz:0}})}
 // slottsgården: röd matta fram till porten, och klubbor runt kanten
 {const a=P[P.length-1],s0=D.slott,n=40,V=[],I=[],U=[],z0=P[P.length-2][1]-2,z1=s0[1]-4;for(let i=0;i<=n;i++){const z=z0+(z1-z0)*i/n,p=led.near(a[0],z),x=z<a[1]?p.px:a[0]+(s0[0]-a[0])*(z-a[1])/(z1-a[1]);for(const e of[-1,1]){V.push(x+e*1.7,led.H(x+e*1.7,z)+.07,z);U.push(e>0?1:0,i/n*14)}if(i<n){const k=i*2;I.push(k,k+2,k+1,k+1,k+2,k+3)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(V,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);g.computeVertexNormals();const k=tex('matta',64,32,g=>{g.fillStyle='#c8102e';g.fillRect(0,0,64,32);g.fillStyle='#ffc21a';g.fillRect(3,0,5,32);g.fillRect(56,0,5,32)});k.wrapT=THREE.RepeatWrapping;const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:k,roughness:.85,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.receiveShadow=true;root.add(m);
  const sp=['#ff3f9e','#22a7ff','#5fc93a'].map(c=>new THREE.MeshPhysicalMaterial({roughness:.18,clearcoat:1,map:tex('klubba'+c,128,128,g=>{g.fillStyle='#fff';g.fillRect(0,0,128,128);g.strokeStyle=c;g.lineWidth=11;g.beginPath();for(let a=0;a<18;a+=.1)g.lineTo(64+Math.cos(a)*a*3.6,64+Math.sin(a)*a*3.6);g.stroke()})})),dg=new THREE.CylinderGeometry(1,1,.34,30).rotateX(Math.PI/2),pg=new THREE.CylinderGeometry(.09,.09,1,8).translate(0,.5,0);
  for(let i=0;i<14;i++){const v=i/14*TAU+.22,x=a[0]+Math.sin(v)*(a[2]-1.1),z=a[1]+Math.cos(v)*(a[2]-1.1);if(Math.hypot(x-s0[0],z-s0[1])<19||led.near(x,z).sd<-1.6||!ledigt(x,z))continue;const y=led.H(x,z),h=2.3+(i%3)*.7,r=.95+(i%2)*.25,o=new THREE.Group(),d=new THREE.Mesh(dg,sp[i%3]),p=new THREE.Mesh(pg,st.vit);d.scale.setScalar(r);d.position.y=h+r*.8;p.scale.y=h;d.castShadow=p.castShadow=true;o.add(d,p);o.position.set(x,y,z);o.rotation.y=Math.atan2(a[0]-x,a[1]-z);root.add(o);st.hinder.push({x,z,y,r:.35,h:h+r*2})}}
 // porten där stigen börjar: en regnbåge av polkagris med gelékulor
 {const p=led.at(D.sand+3),R0=p.w*.82,g=new THREE.Group();g.position.set(p.x,p.y-.4,p.z);g.rotation.y=p.h;root.add(g);for(const[r,t,a,n]of[[R0,.42,'#e0102e',14],[R0-.8,.3,'#22a7ff',14]]){const k=tex('rand'+a,64,64,g=>{g.fillStyle='#fff';g.fillRect(0,0,64,64);g.fillStyle=a;for(const x of[-64,0,64]){g.beginPath();g.moveTo(x,0);g.lineTo(x+32,0);g.lineTo(x+96,64);g.lineTo(x+64,64);g.fill()}});k.wrapS=k.wrapT=THREE.RepeatWrapping;k.repeat.set(n,1);k.anisotropy=4;const o=new THREE.Mesh(new THREE.TorusGeometry(r,t,14,90,Math.PI),new THREE.MeshPhysicalMaterial({map:k,roughness:.22,clearcoat:1}));o.castShadow=true;g.add(o)}
  for(let i=0;i<7;i++){const a=Math.PI*(i+.5)/7,o=new THREE.Mesh(new THREE.SphereGeometry(.42,20,14),jm[i%3]);o.position.set(Math.cos(a)*(R0+.62),Math.sin(a)*(R0+.62),0);o.castShadow=true;g.add(o)}for(const s of[-1,1])st.hinder.push({x:p.x+Math.cos(p.h)*s*R0,z:p.z-Math.sin(p.h)*s*R0,y:p.y,r:.7,h:5})}
 // vattenfallet av gelé, i backen bakom den andra buren
 {const p=D.bur[1],n=led.near(p[0],p[1]),dx=p[0]-n.px,dz=p[1]-n.pz,l=Math.hypot(dx,dz)||1,x=n.px+dx/l*(n.w+3.4),z=n.pz+dz/l*(n.w+3.4),h=Math.atan2(-dx,-dz);for(const[a,b,s,y]of[[-3.4,-.6,4.2,1],[3.6,-.8,4.6,.5],[0,-2.2,5,3.4]]){const r=M.make('rock'+(3+(s|0)%3));r.scale.setScalar(s);r.position.set(x+Math.cos(h)*a+Math.sin(h)*b,n.y-3+y,z-Math.sin(h)*a+Math.cos(h)*b);r.rotation.y=a;root.add(r)}
  const m=new THREE.MeshPhysicalMaterial({color:O.gel[1],roughness:.06,clearcoat:1,transparent:true,opacity:.9,emissive:O.gel[1],emissiveIntensity:.25});m.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.vertexShader='varying vec2 vF;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvF=uv;');s.fragmentShader='uniform float time;varying vec2 vF;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','float w=sin(vF.x*34.+sin(vF.y*5.+time*2.)*1.4)*.5+.5,f=sin(vF.y*16.+time*7.+w*3.)*.5+.5;totalEmissiveRadiance+=vec3(1.)*pow(w*f,3.)*.7;')};
  const c=new THREE.CatmullRomCurve3([[0,7.6,-2.4],[0,7.7,-1],[0,6.6,.4],[0,3,.9],[0,.2,1.5]].map(q=>new THREE.Vector3(...q))),f=new THREE.Mesh(new THREE.TubeGeometry(c,30,1.5,14).scale(1.25,1,1),m);f.position.set(x,n.y-.2,z);f.rotation.y=h;root.add(f);const pond=new THREE.Mesh(blob(14),jm[1]);pond.scale.set(3.4,.22,2.1);pond.rotation.y=h;pond.position.set(x+Math.sin(h)*2.4,n.y-.12,z+Math.cos(h)*2.4);root.add(pond);st.fall={x:x+Math.sin(h)*1.6,y:n.y+.3,z:z+Math.cos(h)*1.6}}
 // slottet: Geléfabriken
 {const[x0,z0]=D.slott,y0=led.H(...D.slott),g=new THREE.Group();g.position.set(x0,y0,z0);root.add(g);const tow=(x,z,s,h,m)=>{const b=new THREE.Mesh(blob(14),m);b.scale.set(s,h/2,s);b.position.set(x,0,z);b.castShadow=b.receiveShadow=true;g.add(b);for(let i=0;i<4;i++){const a=i*Math.PI/2+.785,t=new THREE.Mesh(blob(12),m);t.scale.setScalar(s*.27);t.position.set(x+Math.cos(a)*s*.72,h*.97,z+Math.sin(a)*s*.72);g.add(t)}},tak=(x,y,z,r)=>{const f=new THREE.Mesh(new THREE.ConeGeometry(r,r*1.8,24),st.guld);f.position.set(x,y+r*.8,z);f.castShadow=true;g.add(f)};
  tow(0,1,5.4,14,jm[3]);for(const s of[-1,1]){tow(s*8.6,0,2.9,18,jm[0]);tak(s*8.6,18,0,2.6);tow(s*14.2,-3.2,2.2,11,jm[1]);tak(s*14.2,11,-3.2,2);tow(s*4.6,7,2.6,21,jm[2]);tak(s*4.6,21,7,2.4)}
  const d=new THREE.Mesh(new THREE.SphereGeometry(2.4,28,18).scale(1,1.45,.25),new THREE.MeshPhysicalMaterial({color:0x2a0a3a,roughness:.3,clearcoat:1,emissive:0x8a1fd0,emissiveIntensity:.35}));d.position.set(0,1,-4.8);const f=new THREE.Mesh(new THREE.BoxGeometry(9,2,1.2),st.guld);f.position.set(0,5.6,-5.1);/* tornet buktar ut mitt på: skylten måste stå utanför det, annars rinner gelén över bokstäverna */f.castShadow=true;const t=new THREE.Mesh(new THREE.PlaneGeometry(8.5,1.57),new THREE.MeshBasicMaterial({map:M.banner(1).map,color:0xe8e8e8}));t.position.set(0,5.6,-5.73);t.rotation.y=Math.PI;g.add(d,f,t);
  st.hinder.push({x:x0,z:z0+1,y:y0,r:6.4,h:14});for(const s of[-1,1])st.hinder.push({x:x0+s*8.6,z:z0,y:y0,r:3.6,h:18},{x:x0+s*14.2,z:z0-3.2,y:y0,r:2.7,h:11});st.tron={x:x0,y:y0+13.6,z:z0+1};
  // girlander av lyktor från tornen ut över gården
  const L=[],top=new THREE.Vector3(x0,y0+17,z0-1),e=P[P.length-1];for(const a of[-1.9,-1.25,1.25,1.9])for(let i=1;i<13;i++){const k=i/13,b=top.clone().lerp(new THREE.Vector3(e[0]+Math.sin(a+Math.PI)*e[2]*1.02,y0+3,e[1]+Math.cos(a+Math.PI)*e[2]*1.02),k);b.y-=Math.sin(k*Math.PI)*3;L.push(b)}const im=new THREE.InstancedMesh(new THREE.SphereGeometry(.2,12,10),new THREE.MeshBasicMaterial(),L.length);L.forEach((p,i)=>{DO.position.copy(p);DO.rotation.set(0,0,0);DO.scale.setScalar(1);DO.updateMatrix();im.setMatrixAt(i,DO.matrix);im.setColorAt(i,FK.set(['#ff4f8f','#ffc83a','#3fc8ff','#7dff5a'][i%4]).multiplyScalar(2.1))});root.add(im)}
 byggDelat(st)}
// det som ser likadant ut på alla öar: broar, studsmattor, svävande öar, murar och buskar
export function byggDelat(st){const{M,tx,root,led,jm,O}=st,D=led.d,P=D.led,rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(17);
 // polkagrisstolpar överallt där det är ett stup bredvid
 {const L=[],lagg=(x,y,z)=>{if(Math.hypot(x-D.slott[0],z-D.slott[1])>18&&!L.some(q=>(q.x-x)**2+(q.z-z)**2<3.4))L.push({x,y:y+.45,z,s:1})};
  for(let s=0;s<=led.L;s+=.5){const p=led.at(s);for(const e of[-1,1]){const o=p.g.bro?.35:.55,x=p.x+Math.cos(p.h)*e*(p.w+o),z=p.z-Math.sin(p.h)*e*(p.w+o),n=led.near(x,z);if(p.g.strom||D.pust?.some(q=>q[0]==p.g.i))continue;if(p.g.bro?n.sd>.2:n.sd>.3&&n.r<1)lagg(x,n.y,z)}}
  for(const q of[P[0],P[P.length-1]])for(let a=0;a<TAU;a+=.03){const x=q[0]+Math.sin(a)*(q[2]+.55),z=q[1]+Math.cos(a)*(q[2]+.55),n=led.near(x,z);if(n.sd>.45)lagg(x,n.y,z)}
  const cg=new THREE.CylinderGeometry(.13,.15,1.15,12,8),p=cg.attributes.position,c=[];for(let i=0;i<p.count;i++)c.push(...(Math.sin(Math.atan2(p.getZ(i),p.getX(i))+p.getY(i)*9)>0?[1,1,1]:[.79,.015,.05]));cg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));inst(st,[{geometry:cg,material:new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.25,clearcoat:1})}],L,{r:110});
  inst(st,[{geometry:new THREE.SphereGeometry(.27,16,12),material:new THREE.MeshPhysicalMaterial({roughness:.12,clearcoat:1,emissive:0xffffff,emissiveIntensity:.06})}],L.map((q,i)=>({...q,y:q.y+.73,s:1,c:['#ff3f9e','#ffc21a','#22c7ff','#5fe03a','#a55bff'][i%5]})),{r:110})}
 // broarna: plankor av polkagris och kaka
 for(const g of led.seg.filter(g=>g.bro&&!g.strom)){const n=Math.floor((g.l+3)/.72),m=new THREE.InstancedMesh(new THREE.BoxGeometry(g.w0*2+.9,.26,.62),new THREE.MeshPhysicalMaterial({roughness:.45,clearcoat:.6}),n);for(let i=0;i<n;i++){const t=-1.5+i*.72,y=g.y0+(g.y1-g.y0)*cl(t/g.l,0,1);DO.position.set(g.x+g.dx*t,y-.13-(i%2)*.02,g.z+g.dz*t);DO.rotation.set(0,Math.atan2(g.dx,g.dz),(rnd()-.5)*.03);DO.scale.setScalar(1);DO.updateMatrix();m.setMatrixAt(i,DO.matrix);m.setColorAt(i,FK.set(['#c98046','#ffd9a0','#b56a35'][i%3]))}m.castShadow=m.receiveShadow=true;root.add(m)}
 // studsmattorna och de svävande öarna
 st.gummi=D.gummi.map(([x,z])=>{const y=led.H(x,z),o=new THREE.Mesh(blob(12),jm[1]);o.scale.set(1.75,.34,1.75);o.position.set(x,y,z);o.receiveShadow=true;const p=new THREE.Mesh(new THREE.TorusGeometry(1.95,.17,10,36).rotateX(Math.PI/2),st.vit);p.position.set(x,y+.12,z);p.castShadow=true;root.add(o,p);return{x,y,z,o,p,k:0}});
 st.plat=D.plat.map(([x,z,dy],i)=>{const r=2.5,y=led.H(x,z)+dy,o=new THREE.Group(),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.82,.5,36).translate(0,-.25,0),[jm[2],new THREE.MeshStandardMaterial({map:tx[O.mark[0]],normalMap:tx[O.mark[0]+'N'],color:new THREE.Color(...O.mark[2]),roughness:.9}),jm[2]]),k=new THREE.Mesh(new THREE.SphereGeometry(r*.82,24,12).scale(1,.42,1).translate(0,-.45,0),jm[2]);m.castShadow=m.receiveShadow=true;o.add(m,k);o.position.set(x,y,z);root.add(o);return{x,y,z,y0:y,r,ph:i*2,o}});
 // murarna av gelé
 st.murar=D.mur.map(({p:[x,z],v})=>{const n=led.near(x,z),h=Math.atan2(n.g.dx,n.g.dz),g=new THREE.Group(),b=[],w=n.w+1.6,k=Math.ceil(w*2/2.5);g.position.set(n.px,n.y,n.pz);g.rotation.y=h;for(let i=0;i<k;i++){const m=new THREE.Mesh(blob(12),jm[i%3]),X=(i-(k-1)/2)*2.5;m.position.x=X;m.scale.set(1.5,1.9+.5*Math.sin(i*2.1),1.1);m.castShadow=true;g.add(m);b.push(m);st.hinder.push({x:n.px+Math.cos(h)*X,z:n.pz-Math.sin(h)*X,y:n.y,r:1.55,h:20,mur:v})}root.add(g);return{x:n.px,y:n.y,z:n.pz,h,v,o:g,b,s:n.s,k:1}});
 // buskarna där något gömmer sig
 st.buskar=D.mon.map(([,x,z,b],i)=>b=='gomd'?[i,x,z]:null).filter(Boolean).map(([i,x,z])=>{const o=M.make('bush1');o.scale.set(1.25,.95,1.25);o.position.set(x,led.H(x,z)-.1,z);root.add(o);return{o,x,z,i,sk:0}})}
// ---------- bilder i pratbubblor och hjärtan ----------
const cache={};
export const tex=(k,w,h,rita)=>{if(cache[k])return cache[k];const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;rita(c.getContext('2d'),t);return cache[k]=t};
const HJ='M50 90C5 58 4 34 12 22 22 6 43 9 50 28 57 9 78 6 88 22 96 34 95 58 50 90Z';
export function hjartan(n,max){return tex('h'+n+'_'+max,64*max,64,g=>{for(let i=0;i<max;i++){g.save();g.translate(i*64+4,4);g.scale(.56,.56);const p=new Path2D(HJ);g.lineWidth=16;g.strokeStyle='#fff';g.lineJoin='round';g.stroke(p);g.fillStyle=i<n?'#ff2f55':'#3a4658';g.fill(p);if(i<n){g.fillStyle='#ffffffaa';g.beginPath();g.ellipse(32,34,9,13,.5,0,7);g.fill()}g.restore()}})}
const RIT={hjarta:g=>{g.fillStyle='#ff2f55';g.fill(new Path2D(HJ))},stjarna:g=>{g.fillStyle='#ffb400';g.fill(new Path2D('M50 4 62 36 97 38 69 59 79 93 50 73 21 93 31 59 3 38 38 36Z'))},
 utrop:g=>{g.fillStyle='#ff2f55';g.beginPath();g.moveTo(36,6);g.lineTo(64,6);g.lineTo(57,64);g.lineTo(43,64);g.fill();g.beginPath();g.arc(50,82,11,0,7);g.fill()},
 zzz:g=>{g.fillStyle='#2b6fd6';g.font='700 58px Lilita,sans-serif';g.fillText('z',4,92);g.font='700 74px Lilita,sans-serif';g.fillText('Z',34,62)},
 bur:g=>{g.strokeStyle='#e09a00';g.lineWidth=8;g.lineCap='round';g.beginPath();g.arc(50,46,36,Math.PI,0);for(const x of[14,32,50,68,86]){g.moveTo(x,x==14||x==86?46:x==50?10:16);g.lineTo(x,90)}g.moveTo(8,92);g.lineTo(92,92);g.stroke()},
 hopp:g=>{g.strokeStyle='#1d3b57';g.lineWidth=12;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(10,84);g.quadraticCurveTo(44,-14,78,66);g.moveTo(58,56);g.lineTo(79,68);g.lineTo(90,46);g.stroke()},
 kung:g=>{g.fillStyle='#46e02a';g.beginPath();g.ellipse(50,68,38,30,0,0,7);g.fill();g.fillStyle='#ffc21a';g.beginPath();g.moveTo(22,42);g.lineTo(14,8);g.lineTo(34,24);g.lineTo(50,2);g.lineTo(66,24);g.lineTo(86,8);g.lineTo(78,42);g.fill();g.fillStyle='#10131c';for(const x of[36,64]){g.beginPath();g.arc(x,64,7,0,7);g.fill()}g.lineWidth=6;g.beginPath();g.moveTo(24,48);g.lineTo(43,56);g.moveTo(76,48);g.lineTo(57,56);g.stroke()},
 // pil: leder till. oppen: buren är öppen. mur: geléväggen med en öppning i
 pil:g=>{g.fillStyle='#1d3b57';g.fill(new Path2D('M8 38H52V16L94 50 52 84V62H8Z'))},
 oppen:g=>{RIT.bur(g);g.clearRect(26,24,48,64);g.fillStyle='#fff';g.fillRect(26,24,48,64);g.fillStyle='#ff2f55';g.save();g.translate(27,32);g.scale(.46,.46);g.fill(new Path2D(HJ));g.restore()},
 mur:g=>{['#ff4fa3','#ffb02e','#35b6ff','#ff4fa3'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.roundRect([0,17,66,83][i],[34,24,28,36][i],18,[58,68,64,56][i],8);g.fill()});g.strokeStyle='#17a53a';g.lineWidth=8;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(50,90);g.lineTo(50,44);g.moveTo(41,54);g.lineTo(50,42);g.lineTo(59,54);g.stroke()},
 las:g=>{g.strokeStyle='#17406f';g.lineWidth=12;g.beginPath();g.arc(50,38,20,Math.PI,0);g.lineTo(70,52);g.moveTo(30,38);g.lineTo(30,52);g.stroke();g.fillStyle='#17406f';g.beginPath();g.roundRect(14,46,72,48,11);g.fill();g.fillStyle='#ffc21a';g.beginPath();g.arc(50,69,8,0,7);g.fill()},
 nyckel:g=>{g.strokeStyle='#e09a00';g.lineWidth=13;g.lineCap='round';g.beginPath();g.arc(28,50,19,0,7);g.moveTo(48,50);g.lineTo(94,50);g.moveTo(74,50);g.lineTo(74,72);g.moveTo(90,50);g.lineTo(90,68);g.stroke()},
 pokal:g=>{g.fillStyle='#ffb400';g.beginPath();g.moveTo(24,8);g.lineTo(76,8);g.quadraticCurveTo(76,52,56,58);g.lineTo(58,76);g.lineTo(72,80);g.lineTo(72,92);g.lineTo(28,92);g.lineTo(28,80);g.lineTo(42,76);g.lineTo(44,58);g.quadraticCurveTo(24,52,24,8);g.fill();g.strokeStyle='#ffb400';g.lineWidth=8;for(const s of[-1,1]){g.beginPath();g.ellipse(50+s*30,26,14,16,0,0,7);g.stroke()}},
 ledsen:g=>{g.fillStyle='#ffc93a';g.beginPath();g.arc(50,50,44,0,7);g.fill();g.fillStyle='#10131c';for(const x of[34,66]){g.beginPath();g.arc(x,42,6,0,7);g.fill()}g.strokeStyle='#10131c';g.lineWidth=7;g.lineCap='round';g.beginPath();g.arc(50,82,20,Math.PI*1.18,Math.PI*1.82);g.stroke();g.fillStyle='#2f9bff';g.beginPath();g.ellipse(70,62,7,11,0,0,7);g.fill()},
 // vinterön: lykta med låga, gnistan och ett fönster som lyser
 lykta:g=>{g.fillStyle='#27324a';g.beginPath();g.moveTo(24,28);g.lineTo(50,6);g.lineTo(76,28);g.fill();g.fillRect(22,84,56,10);g.fillStyle='#ffd23a';g.fillRect(28,30,44,54);g.fillStyle='#ff7a1a';g.beginPath();g.moveTo(50,38);g.quadraticCurveTo(68,60,50,78);g.quadraticCurveTo(32,60,50,38);g.fill();g.strokeStyle='#27324a';g.lineWidth=7;g.strokeRect(28,30,44,54)},
 gnista:g=>{for(const[r,c]of[[42,'#ffe9a8'],[29,'#ffc21a'],[15,'#fff']]){g.fillStyle=c;g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.5:r;g.lineTo(50+Math.cos(a)*q,50+Math.sin(a)*q)}g.fill()}},
 snoboll:g=>{g.fillStyle='#ffb02e';g.beginPath();g.arc(54,50,40,0,7);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(54,50,26,0,7);g.fill();g.strokeStyle='#ffb02e';g.lineWidth=8;g.lineCap='round';for(const y of[30,50,70]){g.beginPath();g.moveTo(2,y);g.lineTo(y==50?6:14,y);g.stroke()}},
 is:g=>{g.strokeStyle='#2f9bff';g.lineWidth=9;g.lineCap='round';for(let i=0;i<3;i++){g.save();g.translate(50,50);g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,-42);g.lineTo(0,42);for(const s of[-1,1]){g.moveTo(-13,s*36);g.lineTo(0,s*23);g.lineTo(13,s*36)}g.stroke();g.restore()}},
 fonster:g=>{g.fillStyle='#ffd23a';g.fillRect(12,12,76,76);g.strokeStyle='#7a2f1c';g.lineWidth=11;g.strokeRect(12,12,76,76);g.lineWidth=7;g.beginPath();g.moveTo(50,12);g.lineTo(50,88);g.moveTo(12,50);g.lineTo(88,50);g.stroke()},
 // vulkanön: ett brev med hjärta, ett paket och en sten i lavan
 kuvert:g=>{g.fillStyle='#fffdf4';g.strokeStyle='#17406f';g.lineWidth=7;g.lineJoin='round';g.beginPath();g.roundRect(6,20,88,62,6);g.fill();g.stroke();g.beginPath();g.moveTo(8,24);g.lineTo(50,58);g.lineTo(92,24);g.stroke();g.save();g.translate(36,44);g.scale(.28,.28);RIT.hjarta(g);g.restore()},
 pust:g=>{g.strokeStyle='#35b6ff';g.lineWidth=9;g.lineCap=g.lineJoin='round';for(const x of[22,50,78]){g.beginPath();g.moveTo(x,92);g.bezierCurveTo(x-20,72,x+20,58,x,32);g.stroke();g.beginPath();g.moveTo(x-12,34);g.lineTo(x,14);g.lineTo(x+12,34);g.stroke()}},
 paket:g=>{g.fillStyle='#ff3f7e';g.beginPath();g.roundRect(12,38,76,56,6);g.fill();g.fillStyle='#fff4e0';g.fillRect(42,38,16,56);g.strokeStyle='#e8b84a';g.lineWidth=9;for(const s of[-1,1]){g.beginPath();g.ellipse(50+s*17,24,16,11,s*.35,0,7);g.stroke()}},
 sten:g=>{/* en liten figur på en sten i lavan. Bara stenen såg ut som en hamburgare */g.fillStyle='#ff5a0a';g.beginPath();g.roundRect(0,66,100,32,10);g.fill();g.strokeStyle='#ffd23a';g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(8,82);g.quadraticCurveTo(28,72,46,84);g.quadraticCurveTo(70,96,92,80);g.stroke();g.fillStyle='#5b5866';g.beginPath();g.ellipse(50,68,44,15,0,0,7);g.fill();g.fillStyle='#8b8896';g.beginPath();g.ellipse(50,62,42,13,0,0,7);g.fill();/* figuren jublar */g.strokeStyle='#17406f';g.lineWidth=5;g.fillStyle='#fff4e0';g.beginPath();g.roundRect(36,14,24,48,10);g.fill();g.stroke();g.lineWidth=7;g.beginPath();g.moveTo(34,36);g.lineTo(20,20);g.moveTo(62,36);g.lineTo(76,20);g.stroke();g.fillStyle='#e8202e';g.beginPath();g.moveTo(34,16);g.lineTo(48,-4);g.lineTo(62,16);g.fill()},
 jam:g=>{g.fillStyle='#17406f';g.font='700 40px Lilita,sans-serif';g.fillText('MJAU',0,64)},
 haha:g=>{g.fillStyle='#17800a';g.font='700 46px Lilita,sans-serif';g.fillText('HA',2,46);g.fillText('HA!',22,92)}};
// bilder: namn ur RIT, eller numret på en figur
export function bubbla(l,bild){return tex('b'+l.join('_'),150*l.length+50,210,(g,t)=>{const W=150*l.length+50;const bas=()=>{g.clearRect(0,0,W,210);g.fillStyle='#fff';g.strokeStyle='#17406f';g.lineWidth=8;g.beginPath();g.roundRect(6,6,W-12,158,52);g.fill();g.stroke();g.beginPath();g.moveTo(W/2-22,160);g.lineTo(W/2,202);g.lineTo(W/2+22,160);g.fill();g.stroke();g.fillRect(W/2-22,148,44,14)};bas();l.forEach((n,i)=>{const x=25+i*150+15;if(typeof n=='number'){const m=new Image();m.onload=()=>{g.save();g.beginPath();g.arc(x+60,85,62,0,7);g.clip();g.drawImage(m,x-2,23,124,124);g.restore();t.needsUpdate=true};m.src=bild(n)}else{g.save();g.translate(x+5,30);g.scale(1.1,1.1);RIT[n](g);g.restore()}})})}
export const skylt=(t,h)=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false,depthTest:true,toneMapped:false}));s.scale.set(h*t.image.width/t.image.height,h,1);s.renderOrder=9;return s};
