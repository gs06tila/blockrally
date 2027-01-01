// Striden på Röda kanjonen: hoppa rep under stenbågen.
// Kungen har druckit upp sin studsgelé och studsar mitt på platån. Varje gång han landar rullar en ring av gelé ut över marken, och den hoppar man över.
// Han stannar inte på ett ställe: ett rött märke visar var han tänker landa, och där ligger sedan en pöl av studsgelé ett tag. Den som står still får honom över sig oftare.
// Ibland blåser han upp sig, lyser och låter i två toner: då kommer en hög ring som kräver dubbelhopp. Efter den ligger han platt och yr, och då tar snöbollarna dubbelt.
// Slutet: han räcker fram pokalen, ingen tar den, och han åker till månen i raketen som har stått bakom bågen hela tiden.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sfx,say,song} from './audio.js';
import * as LJUD from './aventyrsljud.js';
import {R,cl,ang,TAU,rgb,tint} from './gele.js';
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k;
/* Måtten. Ett hopp når 2,2 m och två 3,65 m: den låga ringen klarar man med ett hopp, den höga bara med två.
   RA är planen man håller sig på, SV så stor kungen blir av gelén */
export const REP={x:3,z:495,RA:12.5,SV:2.7,LAG:[.9,.75],HOG:[2.6,2.3],LATT:[1.7,1.2]/* den höga ringen sjunker ihop framför den som har missat den två gånger */,RAKET:[13,460]};
const UP=new THREE.Vector3(0,1,0),UNDAN=8.5,SEG=72,NP=6,MOS=3.1/* så nära blir man mosad */,POL=2.5,POLT=12/* pölens radie, och sekunder den ligger kvar */,STILL=2.8/* så länge får man stå still innan han kommer */,LILA='#b03cff';
export class Hopprep{
 constructor(w,V){this.w=w;this.V=V;this.polar=[];this.pa=0;this.ringar=[];this.lag=0;this.yrT=4;this.t=0;this.C={x:REP.x,z:REP.z};this.pokal={x:REP.x+2.88,y:0,z:REP.z+1.6,h:0}}
 get y(){return this.w.biljakt.vag.H(REP.x,REP.z)}
 // ---------- det som står där från början: planen, raketen bakom bågen och månen på himlen ----------
 bygg(){const w=this.w,y=this.y;this.pokal.y=y;const M=(c,o)=>new THREE.MeshStandardMaterial({color:c,roughness:.6,...o});
  // planen: en rund häll av mörkare sten med en ljus kant, så att man ser var leken är
  {const g=mergeGeometries([tint(new THREE.CircleGeometry(REP.RA+1.2,56).rotateX(-Math.PI/2),'#c98a5c'),tint(new THREE.RingGeometry(REP.RA+.35,REP.RA+1.2,56).rotateX(-Math.PI/2).translate(0,.012,0),'#f1d9b0'),tint(new THREE.RingGeometry(3.1,3.5,40).rotateX(-Math.PI/2).translate(0,.012,0),'#f1d9b0')]),o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.92}));o.position.set(REP.x,y+.05,REP.z);o.receiveShadow=true;o.userData.ejMark=1;w.root.add(o)}
  // raketen: vit med röd nos, tre fenor och ett runt fönster. Den står på tre ben
  {const g=this.raket=new THREE.Group(),pts=[[0,1.1],[.75,1.1],[1.0,1.7],[1.28,3.2],[1.34,4.6],[1.2,6.1],[.86,7.4],[.42,8.4],[.02,8.9]].map(([a,b])=>new THREE.Vector2(a,b)),kr=new THREE.LatheGeometry(pts,32),p=kr.attributes.position,c=[],rod=new THREE.Color('#d3202a'),vit=new THREE.Color('#f6f3ea'),lila=new THREE.Color(LILA);
   for(let i=0;i<p.count;i++){const yy=p.getY(i),k=yy>6.9?rod:yy>2.9&&yy<3.25?lila:yy<1.75?rod:vit;c.push(k.r,k.g,k.b)}kr.setAttribute('color',new THREE.Float32BufferAttribute(c,3));
   const kropp=new THREE.Mesh(kr,new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.25,clearcoat:.8,envMapIntensity:1.3}));kropp.castShadow=true;g.add(kropp);
   const fs=new THREE.Shape();fs.moveTo(0,0);fs.bezierCurveTo(.7,-.3,1.4,-1.2,1.5,-2.9);fs.lineTo(1.05,-2.9);fs.bezierCurveTo(.85,-2.0,.5,-1.8,0,-1.7);const fena=[];for(let k=0;k<3;k++){const f=new THREE.ExtrudeGeometry(fs,{depth:.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2});f.translate(1.0,2.9,-.08);f.rotateY(k*TAU/3+.5);fena.push(f)}const fm=new THREE.Mesh(mergeGeometries(fena),M('#d3202a',{roughness:.35}));fm.castShadow=true;g.add(fm);
   const guld=new THREE.MeshStandardMaterial({color:0xffc021,metalness:.9,roughness:.25}),ruta=new THREE.Mesh(new THREE.TorusGeometry(.5,.09,10,28),guld),glas=this.glas=new THREE.Mesh(new THREE.CircleGeometry(.5,28),new THREE.MeshStandardMaterial({color:0x8fd8ff,roughness:.1,emissive:0x2a6fa8,emissiveIntensity:.5}));ruta.position.set(0,5.1,1.33);glas.position.set(0,5.1,1.30);g.add(ruta,glas);
   // han syns i fönstret när han har hoppat in: ett litet lila ansikte med krona
   {const f=this.ifonster=new THREE.Group(),h=new THREE.Mesh(new THREE.SphereGeometry(.34,16,12),new THREE.MeshStandardMaterial({color:LILA,roughness:.2,emissive:LILA,emissiveIntensity:.35})),kr2=new THREE.Mesh(new THREE.CylinderGeometry(.2,.16,.16,5,1,true),guld),o1=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),M('#fff')),o2=o1.clone(),p1=new THREE.Mesh(new THREE.SphereGeometry(.035,6,5),M('#111')),p2=p1.clone();kr2.position.y=.36;o1.position.set(-.12,.06,.3);o2.position.set(.12,.06,.3);p1.position.set(-.12,.06,.36);p2.position.set(.12,.06,.36);f.add(h,kr2,o1,o2,p1,p2);f.position.set(0,5.0,1.2);f.visible=false;g.add(f)}
   const eld=this.eld=new THREE.Mesh(new THREE.ConeGeometry(.75,3.4,16).rotateX(Math.PI).translate(0,-.6,0),new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.5,.3),transparent:true,opacity:.9,depthWrite:false}));eld.visible=false;g.add(eld);
   g.position.set(REP.RAKET[0],y,REP.RAKET[1]);g.rotation.y=Math.atan2(REP.x-REP.RAKET[0],REP.z-REP.RAKET[1]);w.root.add(g);this.rk={x:REP.RAKET[0],y,z:REP.RAKET[1],y0:y,h:g.rotation.y,v:0,t:-1}}
  // månen: dit åker han. Den syns blek på himlen hela ön
  {const m=this.mane=new THREE.Mesh(new THREE.SphereGeometry(34,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(1.25,1.2,1.05),fog:false}));m.position.set(REP.x-150,y+330,REP.z-560);m.frustumCulled=false;w.root.add(m);
   const k=new THREE.Mesh(new THREE.SphereGeometry(34.3,24,16),new THREE.MeshBasicMaterial({color:new THREE.Color(.95,.9,.82),fog:false}));const p=k.geometry.attributes.position,ix=[];/* några kratrar: mörkare fläckar på framsidan */const kr=[[.3,.2,.34],[-.35,-.1,.26],[.05,-.45,.2],[-.1,.45,.16],[.55,-.25,.14]];const I=k.geometry.index.array;for(let i=0;i<I.length;i+=3){const a=I[i],x=p.getX(a)/34.3,yy=p.getY(a)/34.3,z=p.getZ(a)/34.3;if(z>.2&&kr.some(([cx,cy,r])=>Math.hypot(x-cx,yy-cy)<r))ix.push(I[i],I[i+1],I[i+2])}k.geometry.setIndex(ix);k.frustumCulled=false;m.add(k);m.lookAt(REP.x,y,REP.z)}
  // pölarna
  this.pm=Array.from({length:4},()=>{const o=new THREE.Mesh(this.V.klumpG,this.V.klumpM);o.visible=false;o.userData.ejMark=1;w.root.add(o);return o});
  // ringarna: fyra åt gången räcker
  this.rm=Array.from({length:4},()=>{const g=new THREE.BufferGeometry(),n=(SEG+1)*(NP+1),ix=[];g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array(n*3),3));for(let j=0;j<SEG;j++)for(let i=0;i<NP;i++){const a=j*(NP+1)+i,b=a+NP+1;ix.push(a,b,a+1,a+1,b,b+1)}g.setIndex(ix);const o=new THREE.Mesh(g,this.ringM||(this.ringM=new THREE.MeshPhysicalMaterial({color:LILA,roughness:.12,clearcoat:1,emissive:LILA,emissiveIntensity:.5,envMapIntensity:1.5})));o.castShadow=true;o.frustumCulled=false;o.visible=false;o.position.set(REP.x,y+.04,REP.z);w.root.add(o);return o})}
 // ---------- in på planen: alla kliver ur bilarna, och bilarna ställs undan ----------
 borja(){const w=this.w,J=w.biljakt,y=this.y,n=w.sp.length;if(this.pa)return;this.pa=1;this.lag=0;w.gard={x:REP.x,y,z:REP.z};J.lage=3;if(J.k.ute)J.k.ute.klar=1;/* hans bil rullas åt sidan medan filmen klipper, annars sticker den ut genom magen på honom när gelén är slut */J.k.undan=1;J.k.e=J.k.e9=UNDAN;J.kungen(0,false);
  w.sp.forEach((p,i)=>{const b=J.b[p.i],e=n>1?(i?2.6:-2.6):0;if(b){b.x=REP.x+e;b.z=REP.z+REP.RA+5.5;b.y=J.vag.H(b.x,b.z);b.h=Math.PI;b.c.g.position.set(b.x,b.y,b.z);b.c.g.rotation.set(0,Math.PI,0,'YXZ');b.c.g.visible=true;b.c.drv.visible=false;for(const f of b.c.flames||[])f.visible=false;b.fj=null}
   p.f.g.visible=true;p.sh.visible=true;if(!p.egen)return;p.bil=null;p.tillBil=0;p.x=REP.x+(n>1?(i?1.5:-1.5):0);p.z=REP.z+9;p.y=y;p.vx=p.vz=p.vy=0;p.v=0;p.luft=false;p.h=p.h0=p.yaw=Math.PI;p.ry=null;p.inv=1.5;p.rm=0;p.rk=0});
  w.van.forEach((v,i)=>{v.x=REP.x+4+i*1.6;v.z=REP.z+10;v.y=y;v.h=Math.PI;v.v=0;v.vy=0;v.f.g.scale.setScalar(1)});
  // hans bil står kvar under bågen: den går man inte igenom
  w.hinder.push({x:J.k.x,z:J.k.z,y:J.k.y,r:3.4,h:4,bil:1})}
 // klippet är slut eller överhoppat: han står mitt på planen, stor av gelén
 igang(){const w=this.w,k=w.kung,J=w.biljakt;this.drick=0;J.bk=0;k.vx=null;k.s=REP.SV;k.liten=0;k.u.m.userData.elak.value=1;if(k.lage=='dod'||k.lage=='borta')return;if(Math.hypot(k.x-REP.x,k.z-REP.z)>.5||k.lage=='hopp'||k.lage=='tron'){k.x=REP.x;k.z=REP.z;k.y=this.y;k.tronH=null}if(k.lage!='yr'){k.vila=1.1;k.byt('vila')}this.lag=0}
 // ingen går utanför planen medan leken pågår
 inne(o,r){const dx=o.x-REP.x,dz=o.z-REP.z,d=Math.hypot(dx,dz),m=REP.RA-r;/* det som är kvar nere i kanjonen rör vi inte */if(d>m&&d<REP.RA+30){o.x=REP.x+dx/d*m;o.z=REP.z+dz/d*m}}
 // ---------- kungen (bara hos värden). Svarar true när den här filen bestämmer vad han gör ----------
 hopp(k,stor,pa,hn=0){const w=this.w;k.fx=k.x;k.fy=k.y;k.fz=k.z;k.tx=k.x;k.tz=k.z;if(stor){k.tx=REP.x;k.tz=REP.z}else if(pa){/* dit spelaren är på väg, men aldrig utanför planen */const x=pa.x+(pa.vx||0)*.3-REP.x,z=pa.z+(pa.vz||0)*.3-REP.z,d=Math.hypot(x,z)||1,m=Math.min(1,(REP.RA-2.4)/d);k.tx=REP.x+x*m;k.tz=REP.z+z*m;pa.stT=this.t;sfx.boing({g:.7,r:.6});LJUD.ljud('stenton',{g:.5,r:1})}k.ty=this.y;k.stor=stor;k.mosa=!!pa;k.tt=stor?1.15:pa?1.3+.5*hn:.5;k.hh=stor?8.5:pa?7:1.7;k.vq=6;k.byt('hopp')}
 kung(k,dt,p){if(!this.pa)return false;const w=this.w,l=k.lage;if(l=='dod')return false;const kv=cl(k.hp/k.max,0,1),hn=Math.max(...w.sp.map(q=>q.borta?0:q.hn||0));
  if(this.drick){k.vand(p,dt);return true}
  if(l=='hopp'){const n=cl(k.lt/k.tt,0,1),y0=k.y;k.x=lp(k.fx,k.tx,n);k.z=lp(k.fz,k.tz,n);k.y=lp(k.fy,k.ty,n)+Math.sin(n*Math.PI)*k.hh;k.vy=(k.y-y0)/Math.max(dt,.001);if(k.stor||k.mosa)w.ma.value.set(k.tx,k.tz,k.mosa?MOS:3.8,.35+.65*n);k.vand(p,dt);
   if(n>=1){k.y=k.ty;k.n++;k.land();if(w.film)k.byt('skratt');else if(k.stor){/* yr en kort stund. Hoppar någon över den höga ringen blir han liggande mycket längre: se bra() */this.yrT=1.9+1.1*hn;this.kort=0;this.forl=0;this.lag=0;k.byt('yr')}else if(k.mosa&&!w.sp.some(q=>!q.borta&&Math.hypot(q.x-k.x,q.z-k.z)<MOS&&q.y-this.y<2.4)){/* alla hann undan: han satte sig fast i sin egen gelé och är yr en stund. Det är så man får in träffarna */this.lag++;this.yrT=2.1+.8*hn;this.kort=1;k.byt('yr');w.bst(k.x,k.y+k.s*1.7,k.z,16,7,[[1,.85,.2],[1,1,1]],.32,1,6)}else{/* den som stod still och blev mosad ger honom gelé tillbaka: från en och samma fläck går han inte att slå */const q=k.mosa&&this.pastill;if(q&&!q.borta&&Math.hypot(q.x-k.x,q.z-k.z)<MOS){k.hp=Math.min(k.max,k.hp+k.max*.18*(1-.8*(q.hn||0)));w.ui.kung(k.hp/k.max);k.vq=6;LJUD.ljud('klunk',{g:.8});w.bst(k.x,k.y+k.s,k.z,26,7,[rgb(LILA,1.5),rgb('#e59bff',1.3)],.4,0,-3)}this.lag++;k.vila=lp(.3,.55,kv)+.4*hn+(k.mosa?.35:0);k.byt('vila')}}return true}
  if(l=='skratt'){k.vand(p,dt);if(!w.film&&k.lt>.5){k.vila=1.0;k.byt('vila')}return true}
  if(l=='yr'){if(k.lt>this.yrT){k.vila=this.kort?.4:.8;if(!this.kort)this.jagat=0;this.kort=0;k.byt('vila')}return true}
  if(l=='arg'){k.vand(p,dt);if(k.lt>1.35+.5*hn)this.hopp(k,true);return true}
  k.vand(p,dt);if(l!='vila'&&l!='radd'){k.vila=.6;k.byt('vila')}k.vila-=dt;
  if(k.vila<0){if(this.lag>=(kv>.5?3:2)){k.byt('arg');sfx.mega({r:.6,g:.5})}else{/* först i varje omgång hoppar han på någon, och alltid på den som står och trampar på samma fläck */const L=w.sp.filter(q=>!q.borta&&!q.lyft),still=L.filter(q=>this.t-(q.stT??this.t)>STILL+2*(q.hn||0)).sort((a,b)=>a.stT-b.stT)[0],mal=still||(!this.jagat?L[this.tur=((this.tur||0)+1)%L.length]:null);if(mal)this.jagat=1;this.pastill=still;this.hopp(k,false,mal,hn)}}return true}
 // ---------- han har landat: en ring rullar ut. Körs på båda paddorna ----------
 landat(stor,mosa){const w=this.w,k=w.kung,kv=k.max?cl(k.hp/k.max,0,1):1,hn=Math.max(...w.sp.map(q=>q.borta?0:q.hn||0));if(!this.pa)return;
  if(this.ringar.length>=4)this.ringar.shift();const cx=k.x,cz=k.z;this.ringar.push({x:cx,z:cz,max:Math.hypot(cx-REP.x,cz-REP.z)+REP.RA+2,r:k.s*.85,v:(stor?lp(8.2,6.6,kv):lp(9.2,7.2,kv))*(1-.22*hn),stor,t:0,hit:new Set(),lugn:!!w.film});if(w.film)/* i filmen rullar den så sakta att man hinner se den komma */this.ringar[this.ringar.length-1].v=3.6;
  if(stor){LJUD.ljud('stenton',{g:.9,r:.7});w.skaka(1)}
  if(mosa){w.skaka(.8);this.pol(cx,cz);if(w.lage=='boss'&&!w.film)for(const p of w.egna)if(!p.lyft&&!p.brand&&!p.borta&&Math.hypot(p.x-cx,p.z-cz)<MOS&&p.y-this.y<2.4)this.mosad(p,cx,cz)}}
 // han landade på någon: man far iväg över planen och hinner inte skjuta på en stund
 mosad(p,x,z){const w=this.w,hj=p.hj,a=this.utat(p,x,z),fri=p.inv>0||p.jatte>0;w.aj(p,x,z);p.hj=Math.min(hj+.03,1);/* det är lätt att flytta sig, så det räknas knappt som svårt */if(p.jatte>0)return;p.vx=a[0]*11;p.vz=a[1]*11;p.vy=7;p.y+=.05;p.luft=true;p.mk=0;if(fri)sfx.boing({g:.8});/* den som stod kvar på sin fläck är tillplattad längre */p.cd=Math.max(p.cd,2.8);p.vplatt+=9;p.rm=p.rm||0;p.mos=(p.mos||0)+1;w.kung?.garva()}
 // bort från x, z. Den som står vid kanten skickas in mot mitten i stället
 utat(p,x,z){let dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d<.3){dx=REP.x-x||.1;dz=REP.z-z;d=Math.hypot(dx,dz)||1}dx/=d;dz/=d;const ex=p.x+dx*4-REP.x,ez=p.z+dz*4-REP.z;if(Math.hypot(ex,ez)>REP.RA-.5){const cx=REP.x-x,cz=REP.z-z,c=Math.hypot(cx,cz)||1,s=(dx*cz-dz*cx)/c>0?1:-1;/* snett förbi pölen, in över planen */dx=cx/c*.6+cz/c*s*.8;dz=cz/c*.6-cx/c*s*.8}return[dx,dz]}
 pol(x,z){if(this.polar.length>=4)this.polar.shift();const q=this.polar.filter(q=>q.t<POLT);if(q.length>2)q[0].t=POLT;this.polar.push({x,z,t:0,q:0,vq:6})}
 polSteg(dt,egna){const w=this.w,y=this.y;this.polar=this.polar.filter(q=>{q.t+=dt;q.vq+=(-q.q*110-q.vq*6)*dt;q.q+=q.vq*dt;return q.t<POLT+.6});
  this.pm.forEach((o,i)=>{const q=this.polar[i];o.visible=!!q;if(!q)return;const k=sm(0,.3,q.t)*(1-sm(POLT,POLT+.6,q.t)),e=cl(q.q,-.5,.6),s=POL*.92*k*(1-e*.25);q.k=k;o.position.set(q.x,y-.02,q.z);o.scale.set(s,.34*k*(1+e)*(1+.06*Math.sin(this.t*4+i*2)),s)});
  for(const q of this.polar){if(q.k<.7)continue;for(const v of w.van){const dx=v.x-q.x,dz=v.z-q.z,d=Math.hypot(dx,dz)||.1;if(d<POL){v.x=q.x+dx/d*POL;v.z=q.z+dz/d*POL}}
   for(const p of egna){if(p.luft||p.borta||p.lyft||p.brand||p.jatte>0||Math.hypot(p.x-q.x,p.z-q.z)>POL)continue;/* gelén kastar en åt sidan. Det kostar ingenting, men man kan inte stå där */const a=this.utat(p,q.x,q.z);p.vx=a[0]*8;p.vz=a[1]*8;p.vy=7.2;p.y+=.05;p.luft=true;p.mk=0;p.cd=Math.max(p.cd,.4);q.vq=-9;sfx.boing({g:.7,r:1.15});say(p.char,'glad',{g:.6});w.bst(p.x,p.y+.3,p.z,14,6,[rgb(LILA,1.4),[1,1,1]],.3,0,9)}}}
 // så hög är ringen åt det hållet (a) just nu. Den växer fram, sjunker ihop längst ut, och är lägre framför den som har det svårt
 hojd(q,a,syn){const H=q.stor?REP.HOG:REP.LAG,in_=sm(0,.22,q.t);let h=H[syn?0:1];if(q.stor)for(const p of this.w.egna)if((p.rm||0)>=2){const b=Math.atan2(p.x-q.x,p.z-q.z),k=1-sm(.5,1.0,Math.abs(ang(a-b)));h=lp(h,REP.LATT[syn?0:1],k)}return h*in_}
 traff(p,q){const w=this.w,dx=p.x-q.x,dz=p.z-q.z,d=Math.hypot(dx,dz)||1;q.hit.add(p);
  if(q.stor){p.rm=(p.rm||0)+1;const f=p.inv>0;w.aj(p,q.x,q.z);if(f)return;p.vx=dx/d*9;p.vz=dz/d*9;p.cd=Math.max(p.cd,1.3)}
  else{/* den låga kostar ingenting: man studsar bara bakåt */p.hj=Math.min(1,p.hj+.02);p.vx=dx/d*8.5;p.vz=dz/d*8.5;p.vy=6.2;p.y+=.05;p.luft=true;p.mk=0;p.stel=.2;p.kombo=0;p.kT=0;p.lm=(p.lm||0)+1;/* den som far iväg hinner inte skjuta på en stund */p.cd=Math.max(p.cd,.9);sfx.boing({g:.7,r:1.1});say(p.char,'aj');w.ui.skak?.(p.i,.5);w.bst(p.x,p.y+.6,p.z,14,6,[rgb(LILA,1.4),[1,1,1]],.3,0,9)}
  w.kung?.garva()}
 // någon klarade den höga ringen: han tappar hakan och blir liggande. Körs på båda paddorna, men bara värden bestämmer tiden
 bra(){const w=this.w,k=w.kung;if(this.forl||(k.lage!='yr'||this.kort)&&w.vard)return;this.forl=1;if(w.vard)this.yrT+=3.0;k.vq=-4;for(let i=0;i<5;i++)w.stjarna(k.x+R()*2-1,k.y+k.s*1.5,k.z+R()*2-1,false,7);w.bst(k.x,k.y+k.s*1.7,k.z,24,8,[[1,.85,.2],[1,1,1]],.36,1,6);LJUD.ljud('k_va',{g:.8});w.ui.alla?.('NU!','hit')}
 // hoppknappen visar tryck, tryck när den höga ringen är på väg, tills man har klarat den ett par gånger
 tips(p){const k=this.w.kung;if(this.w.lage!='boss'||(p.rk||0)>=2&&!(p.rm>0))return 0;const pa=k.lage=='arg'||k.lage=='hopp'&&k.stor||this.ringar.some(q=>q.stor&&q.r<Math.hypot(p.x-q.x,p.z-q.z)+.5&&!q.hit.has(p));return!pa?0:p.luft&&!p.dub&&p.upp?2:1}
 // ---------- varje steg ----------
 steg(dt,run){const w=this.w,k=w.kung,J=w.biljakt,y=this.y;this.t+=dt;if(this.rk)this.raketSteg(dt);if(!this.pa)return;
  // han dricker upp gelén han sitter på, och sjunker ner med den
  if(this.drick){J.bk=Math.max(0,(J.bk??1)-dt/2.3);const o=J.berg.position;k.x=o.x;k.z=o.z-.5;k.y=Math.max(y,o.y+6.45*J.bk);k.tronH=null;if(J.bk<=0&&this.drick==1){this.drick=2}}
  // han blåser upp sig och lyser före den höga ringen, och låter i två toner
  {const a=k.lage=='arg'&&w.lage=='boss'?1:0;this.puff=(this.puff||0)+(a-(this.puff||0))*Math.min(1,dt*(a?3:9));if(a){const f=k.lt-dt,u=k.lt;for(const[t,r]of[[.12,.8],[.55,1.2]])if(f<t&&u>=t){LJUD.ljud('stenton',{g:.9,r});k.vq=5;w.bst(k.x,k.y+k.s*1.6,k.z,16,7,[rgb(LILA,1.8),[1,1,1]],.34,0,6)}k.fl=Math.max(k.fl,.35+.3*Math.sin(k.lt*22))}k.rs=1+.16*this.puff}
  // ringarna
  const egna=w.lage=='boss'&&run&&!w.film&&!w.blickar?w.egna:[];
  this.ringar=this.ringar.filter(q=>{q.t+=dt;q.r+=q.v*dt;if(q.r>=q.max)return false;
   for(const p of egna){if(q.lugn||q.hit.has(p)||p.borta||p.lyft||p.brand||p.jatte>0)continue;const d=Math.hypot(p.x-q.x,p.z-q.z);if(Math.abs(d-q.r)<.45){if(p.y-y<this.hojd(q,Math.atan2(p.x-q.x,p.z-q.z),false))this.traff(p,q)}else if(d<q.r-.45&&!q.hit.has(p)){q.hit.add(p);if(q.stor){p.rk=(p.rk||0)+1;p.rm=0;sfx.star?.(6);say(p.char,'glad');this.bra();if(!w.vard&&w.N)w.N.send({t:'g',e:'repk'})}p.hj=Math.max(0,p.hj-(q.stor?.03:.008))}}
   return true});
  this.polSteg(dt,egna);for(const p of w.sp)if(p.ax==null||w.film||Math.hypot(p.x-p.ax,p.z-p.az)>2.6){p.ax=p.x;p.az=p.z;p.stT=this.t}
  this.rm.forEach((o,i)=>{const q=this.ringar[i];o.visible=!!q;if(!q)return;o.position.x=q.x;o.position.z=q.z;const ox=q.x-REP.x,oz=q.z-REP.z;const P=o.geometry.attributes.position,N=o.geometry.attributes.normal,W=q.stor?.62:.46;let n=0;
   for(let j=0;j<=SEG;j++){const a=j/SEG*TAU,s=Math.sin(a),c=Math.cos(a),/* ringen sjunker ihop där planen tar slut */ut=1-sm(REP.RA-.1,REP.RA+1.7,Math.hypot(ox+s*q.r,oz+c*q.r)),h=this.hojd(q,a,true)*(1+.07*Math.sin(a*6+this.t*9+i))*ut-(ut<.02?.3:0);for(let u=0;u<=NP;u++){const b=u/NP*Math.PI,px=Math.cos(b)*W,py=Math.sin(b);P.setXYZ(n,s*(q.r+px),py*h,c*(q.r+px));N.setXYZ(n,s*Math.cos(b),py,c*Math.cos(b));n++}}P.needsUpdate=N.needsUpdate=true;
   if(R()<dt*30){const a=R()*TAU;if(Math.hypot(ox+Math.sin(a)*q.r,oz+Math.cos(a)*q.r)<REP.RA+.5)w.P.add(w.C.x+q.x+Math.sin(a)*q.r,w.C.y+y+.2,w.C.z+q.z+Math.cos(a)*q.r,Math.sin(a)*2,2+R()*2,Math.cos(a)*2,.5,.3,...rgb(LILA,1.5),1,0,8)}});
  // ingen får stå inne i kungen
  if(w.lage=='boss'&&!w.film&&!['dod','borta','tron'].includes(k.lage)){const ut=(q,r)=>{const dx=q.x-k.x,dz=q.z-k.z,d=Math.hypot(dx,dz)||.01,m=k.r+r;if(d>=m||q.y>k.y+3.6||k.y>q.y+1.9/* han är i luften ovanför */)return;const e=Math.min(m-d,14*dt),a=d<.3?k.h+(q.i||0):Math.atan2(dx,dz);q.x+=Math.sin(a)*e;q.z+=Math.cos(a)*e};for(const v of w.van)ut(v,.6);for(const p of w.egna)if(!p.lyft&&!p.brand)ut(p,.5)}
  if(this.slutT!=null)this.efter(dt)}
 // ---------- slutet ----------
 // kungen är liten och står mitt på planen. Barnen och vännen ställs framför honom
 stallupp(){const w=this.w,k=w.kung,q=k.flyr,y=this.y;this.slutT=0;this.ror=[];w.gard={x:REP.x,y,z:REP.z};if(q){q.x=REP.x;q.z=REP.z;q.y=y;q.rep=1;/* nästa bild räknas ut direkt, innan kungen har hunnit ritas på sin nya plats */k.o.position.set(q.x,q.y,q.z)}k.h=0;this.ringar=[];this.polar=[];
  w.egna.forEach((p,i)=>{p.x=REP.x+(p.i?1.5:-1.5)*(w.sp.length>1?1:.6);p.z=REP.z+4.6+(p.i?.4:0);p.y=y;p.vx=p.vz=p.vy=0;p.luft=false;p.h=p.h0=Math.PI;p.brand=null});
  const v=w.van[0];if(v){v.x=REP.x+3.1;v.z=REP.z+4.3;v.y=y;v.h=Math.PI-.3;v.v=0;v.vy=0;v.skutt=null}}
 // i sista bilden står vännen kvar på sin plats vid pokalen (annars går den och ställer sig bredvid spelaren)
 /* vännen hoppar över filmens ring */filmhopp(v){if(!this.w.van.includes(v))return;v.fh=1;v.vy=8.8;v.y+=.03}
 van(v,dt){const w=this.w,q=this.vh;if(v.fh){if(w.film){v.y=Math.max(this.y,v.y+(v.vy-=w.G*dt)*dt);v.v=0;if(v.y<=this.y+.01){v.fh=0;v.vy=0}w.ritaVan(v,dt,false,!!v.fh);return 1}v.fh=0;v.vy=0}if(!q||q.o!==v||!w.film)return 0;v.x=q.x;v.z=q.z;v.h=Math.PI;const H=this.y;v.y=Math.max(H,v.y+(v.vy-=w.G*dt)*dt);if(v.y<=H+.01)v.vy=0;v.v=0;w.ritaVan(v,dt,false,v.vy!=0);return 1}
 // något glider från där det är till en ny plats: [ting, x, z, sekunder, hopp]
 flytta(o,x,z,T,hopp=0,sen){this.ror.push({o,x0:o.x,z0:o.z,x,z,t:0,T,hopp,sen})}
 efter(dt){const w=this.w,k=w.kung,q=k.flyr;this.slutT+=dt;
  this.ror=this.ror.filter(m=>{m.t+=dt;const n=cl(m.t/m.T,0,1),e=sm(0,1,n);m.o.x=lp(m.x0,m.x,m.hopp?n:e);m.o.z=lp(m.z0,m.z,m.hopp?n:e);if(m.hopp){const f=(m.t*m.hopp)%1;m.o.dy=Math.sin(f*Math.PI)*(m.o===q?.9:.35);if(m.o!==q)m.o.y=this.y+m.o.dy;if(f<.1&&m.t>.1&&!(m.bT>w.t)){m.bT=w.t+.2;sfx.boing({g:.35,r:1.5})}}if(m.o===q&&n<1)k.h=Math.atan2(m.x-m.x0,m.z-m.z0);if(n>=1){m.o.dy=0;if(m.o!==q)m.o.y=this.y;m.sen&&m.sen();return false}return true});
  // pokalen: i hans famn, framsträckt, eller kvar i sanden
  const pk=k.pok,P=this.pk;if(P&&pk.parent){const n=sm(0,1,(P.t+=dt)/P.T);pk.position.set(lp(P.a[0],P.b[0],n),lp(P.a[1],P.b[1],n)+Math.sin(n*Math.PI)*P.hh,lp(P.a[2],P.b[2],n));if(P.ry!=null)pk.rotation.y=lp(P.ry0,P.ry,n)}
  if(q){q.y=this.y+(q.dy||0)}}
 pokalTill(b,T,hh=0,ry){const pk=this.w.kung.pok;this.pk={a:pk.position.toArray(),b,t:0,T,hh,ry,ry0:pk.rotation.y}}
 // pokalen ställs i sanden och hör inte längre till honom
 pokalKvar(){const w=this.w,pk=w.kung.pok;if(this.kvar)return;this.kvar=1;this.pk=null;const v=new THREE.Vector3();pk.getWorldPosition(v);v.sub(w.C);w.root.add(pk);pk.position.set(REP.x+2.88,this.y+.02,REP.z+1.6);pk.rotation.set(0,1.6,0);pk.scale.setScalar(1.2);this.pokal.x=pk.position.x;this.pokal.z=pk.position.z}
 // raketen: han hoppar in, den skakar, och så bär det av mot månen
 raketSteg(dt){const r=this.rk,w=this.w,g=this.raket;if(r.t<0)return;r.t+=dt;const T=1.0,UPP=2.4,RESA=4.7,m=this.mane.position;let s=1,ner=[0,-1,0];
  if(r.t<T){g.position.x=r.x+Math.sin(r.t*50)*.05;g.rotation.z=Math.sin(r.t*37)*.012}
  else if(r.t<T+UPP){/* rakt upp, fortare och fortare */const t=r.t-T;r.y=r.y0+3*t*t+2.67*t*t*t;g.position.set(r.x,r.y,r.z);g.rotation.set(0,r.h,0)}
  else{/* sedan i en lång båge mot månen. Den görs större ju längre bort den är, så att man ser den hela vägen från planen */const k=cl((r.t-T-UPP)/RESA,0,1),e=k*k*(3-2*k)*.9,A=r.a||(r.a=[r.x,r.y,r.z]),ax=A[0],ay=A[1],az=A[2],x0=r.x,y0=r.y,z0=r.z;r.x=lp(ax,m.x,e);r.y=lp(ay,m.y,e)+Math.sin(e*Math.PI)*40;r.z=lp(az,m.z,e);if(!r.far){r.far=1;x0==x0}const dx=r.x-x0,dy=r.y-y0,dz=r.z-z0,d=Math.hypot(dx,dy,dz)||1,av=Math.hypot(r.x-REP.x,r.y-r.y0,r.z-REP.z);s=1+av/55;g.position.set(r.x,r.y,r.z);if(r.far>1){this.qv=this.qv||new THREE.Vector3();g.quaternion.setFromUnitVectors(UP,this.qv.set(dx/d,dy/d,dz/d));ner=[-dx/d,-dy/d,-dz/d]}r.far=2;g.scale.setScalar(s);
   if(k>=1){g.visible=false;r.t=-1;/* framme: det blinkar till på månen */w.bst(m.x,m.y,m.z,30,60,[[2,1.8,1.2],[1,1,1]],18,1,0);return}}
  this.eld.visible=true;this.eld.scale.set(1+.2*Math.sin(r.t*60),(r.t<T?.5:1.2)+.25*Math.sin(r.t*43),1+.2*Math.sin(r.t*60));
  for(let i=0;i<(r.t<T?2:4);i++){const a=R()*TAU,d=R()*(r.t<T?1.6:.6)*s;w.P.add(w.C.x+r.x+Math.sin(a)*d,w.C.y+r.y+.3,w.C.z+r.z+Math.cos(a)*d,r.t<T?Math.sin(a)*5:ner[0]*7*s,r.t<T?.6:ner[1]*7*s,r.t<T?Math.cos(a)*5:ner[2]*7*s,1.1+(s-1)*.25,(.7+R()*.7)*s,...(i%2?[1,1,1]:[2.4,1.3,.4]),.9,0,-1)}}
 lyft(){const r=this.rk;if(r.t>=0||r.klar)return;r.klar=1;r.t=0;this.ifonster.visible=true;sfx.boost?.({g:.5});this.w.skaka(.8)}
 // filmen är slut eller överhoppad: allt står som det ska, och nu jublar man
 slut(){const w=this.w,k=w.kung;if(this.klar)return;this.klar=1;this.pokalKvar();this.ror=[];if(k.flyr){k.o.visible=false;k.flyr=null}const r=this.rk;if(!r.klar){r.klar=1;this.raket.visible=false}
  for(const p of w.sp)if(p.f){p.f.akt=null}w.segern()}}
/* Det klippen kan be om */
export const REPVERB={
 // han dricker upp gelén han sitter på och sväller
 dricker:f=>{const w=f.w,r=w.rep,k=w.kung;r.drick=1;k.sval(REP.SV,2.3);LJUD.ljud('klunk',{g:.9})},
 // ett stort hopp in till mitten av planen
 kliv:f=>{const w=f.w,r=w.rep,k=w.kung;r.drick=0;w.biljakt.bk=0;k.vx=null;k.s=REP.SV;k.liten=0;k.fx=k.x;k.fy=k.y;k.fz=k.z;k.tx=REP.x;k.tz=REP.z;k.ty=r.y;k.stor=false;k.tt=1.3;k.hh=9;k.vq=7;k.byt('hopp');sfx.boing({g:.8,r:.7})},
 // filmens första ring: den är på väg fram när bilden börjar, och var och en hoppar precis när den når fram och landar när den har passerat
 overringen:f=>{const w=f.w,r=w.rep,q=r.ringar[r.ringar.length-1];if(!q)return;q.v=6.2;const A=[...w.sp,...w.van].filter(o=>o.f&&!o.borta),d=o=>Math.hypot(o.x-q.x,o.z-q.z),n=Math.min(...A.map(d));q.r=Math.min(q.r,n-q.v*.95);q.max=99;
  for(const o of A)w.senare(Math.max(.02,(d(o)-q.r)/q.v-.36),()=>{if(r.w.film!==f)return;sfx.hop({g:.7,r:1+R()*.2});if(o.egen){o.vy=8.8;o.y+=.03;o.luft=true}else r.filmhopp(o);say(o.char,'glad',{g:.7})})},stada:f=>{const r=f.w.rep;r.ringar=[];r.polar=[]},stallupp:f=>f.w.rep.stallupp(),
 // han räcker fram pokalen utan att titta upp
 racker:f=>{const r=f.w.rep,k=f.w.kung;k.u.fig.spela('racker',{om:1,mjuk:.3});r.pokalTill([1.1,.03,1.9],.9,.12,.4)},
 // vännen kliver fram och skjuter pokalen åt sidan
 fram:f=>{const r=f.w.rep,v=f.roll('van');if(!v)return;v.h=Math.atan2(REP.x-.6-v.x,REP.z+2.2-v.z);r.flytta(v,REP.x-.6,REP.z+2.2,1.0,2.4,()=>{v.h=Math.PI*.62;if(v.f){v.f.akt='bestamd';v.re='bestamd'}})},
 puttar:f=>{const r=f.w.rep,v=f.roll('van');/* ett kliv åt sidan med hela kroppen, och pokalen far iväg över sanden */if(v){v.h=Math.PI*.5;r.flytta(v,REP.x+.05,REP.z+1.95,.28,0,()=>{v.h=Math.PI;if(v.f){v.f.akt='skratta';v.re='skratta'}})}f.w.senare(.14,()=>{r.pokalTill([3.6,.02,2.0],.5,.3,1.6);sfx.thud?.(.5);sfx.whiz?.({g:.4});f.w.bst(REP.x+1.2,r.y+.2,REP.z+1.2,12,4,[[.95,.8,.6]],.3,0,2)});f.w.senare(.7,()=>r.pokalKvar())},
 // han tror dem inte, vänder och springer till raketen
 springer:f=>{const w=f.w,r=w.rep,k=w.kung,q=k.flyr;if(!q)return;r.pokalKvar();k.u.fig.spela('fly',{om:1});r.flytta(q,REP.RAKET[0]+.2,REP.RAKET[1]+2.2,2.6,2.6,()=>{k.o.visible=false;sfx.pop();w.bst(q.x,q.y+1,q.z,14,5,[rgb(LILA,1.4),[1,1,1]],.3,0,6);r.lyft()})},
 lyfter:f=>{const r=f.w.rep,k=f.w.kung;k.o.visible=false;r.ror=r.ror.filter(m=>m.o!==k.flyr);r.lyft()},
 // alla tittar upp mot månen
 tittarupp:f=>{const w=f.w;for(const p of[...w.sp,...w.van])if(p.f){p.f.akt='tittaupp';p.re='tittaupp';p.h=p.h0=Math.PI}},
 // sista bilden: pokalen står mitt i bilden, och alla står på var sin sida om den och tittar upp. Ingen får hamna bakom den
 runtpokalen:f=>{const w=f.w,r=w.rep,P=r.pokal,y=r.y,tva=w.sp.length>1,st=(o,dx,dz)=>{if(!o)return;o.x=P.x+dx;o.z=P.z+dz;o.y=y;o.h=Math.PI;if(o.h0!=null)o.h0=Math.PI;o.vx=o.vz=o.vy=0;o.v=0;o.skutt=null};r.ror=r.ror.filter(m=>m.o===w.kung.flyr);st(w.sp[0],-1.75,2.4);st(w.van[0],tva?1.8:1.75,tva?2.1:2.2);if(tva)st(w.sp[1],3.45,2.6);const v0=w.van[0];r.vh=v0&&{o:v0,x:v0.x,z:v0.z};REPVERB.tittarupp(f)}};
