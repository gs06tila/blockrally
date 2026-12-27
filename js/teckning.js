// Kung Gelés teckningar. De står på stafflier längs vägen och berättar varför han tog pokalen: han blev aldrig bjuden.
// Den som inte kan läsa förstår av bilden, och den som läser högt har en rad att läsa.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {tex} from './resa.js';
import {tint,FM,R} from './gele.js';
import {sfx} from './audio.js';
import {berattar} from './aventyrsljud.js';
const slump=n=>()=>(n=(n*16807)%2147483647)/2147483647;
// kritor: varje streck dras två gånger och darrar lite, som när ett barn ritar
const kritor=(g,r)=>{const d=(n=5)=>(r()-.5)*n,st={
 linje(l,c,b=7){g.strokeStyle=c;g.lineWidth=b;g.lineCap=g.lineJoin='round';for(let k=0;k<2;k++){g.globalAlpha=.75;g.beginPath();l.forEach(([x,y],i)=>i?g.lineTo(x+d(),y+d()):g.moveTo(x+d(),y+d()));g.stroke()}g.globalAlpha=1},
 rund(x,y,a,b,c,w=7){st.linje(Array.from({length:19},(_,i)=>[x+Math.cos(i/18*6.283)*a,y+Math.sin(i/18*6.283)*b]),c,w)},
 fyll(x,y,a,b,c){g.save();g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.clip();for(let i=-a-b;i<a+b;i+=9)st.linje([[x+i-b*.6,y+b],[x+i+b*.6,y-b]],c,8);g.restore()},
 kung(x,y,s,min){st.fyll(x,y,46*s,40*s,'#4fd63a');st.rund(x,y,46*s,40*s,'#1d8a1a',6);st.linje([[-30,-36],[-36,-72],[-16,-52],[0,-80],[16,-52],[36,-72],[30,-36],[-30,-36]].map(([a,b])=>[x+a*s,y+b*s]),'#f0a400',7);for(const e of[-1,1])st.rund(x+e*15*s,y-6*s,4*s,5*s,'#222',6);st.linje((min>0?[[-16,10],[-8,19],[8,19],[16,10]]:[[-14,22],[-6,14],[6,14],[14,22]]).map(([a,b])=>[x+a*s,y+b*s]),'#222',5);if(min<0)st.linje([[x+24*s,y],[x+25*s,y+13*s]],'#2f9bff',8)},
 van(x,y,s,c){st.fyll(x,y,18*s,18*s,c);st.rund(x,y,18*s,18*s,'#333',4);st.linje([[x,y+18*s],[x,y+50*s],[x-11*s,y+70*s]],'#333',5);st.linje([[x,y+50*s],[x+11*s,y+70*s]],'#333',5);st.linje([[x-17*s,y+26*s],[x,y+32*s],[x+17*s,y+26*s]],'#333',5);for(const e of[-1,1])st.rund(x+e*6*s,y-3*s,1.6,2,'#222',4);st.linje([[x-6*s,y+5*s],[x,y+9*s],[x+6*s,y+5*s]],'#222',3)},
 hjarta(x,y,s){st.linje([[0,8],[-9,-4],[-18,2],[-16,14],[0,32],[16,14],[18,2],[9,-4],[0,8]].map(([a,b])=>[x+a*s,y+b*s]),'#ff2f55',9)},
 pokal(x,y,s){st.linje([[-18,-20],[18,-20],[12,6],[0,14],[-12,6],[-18,-20]].map(([a,b])=>[x+a*s,y+b*s]),'#f0a400',9);st.linje([[0,14],[0,28],[-14,30],[14,30]].map(([a,b])=>[x+a*s,y+b*s]),'#f0a400',9)}};return st};
const F=['#ff8a1f','#e9e9f2','#35b45a','#8d5cff','#ff5fa8'];
const RITA={
 // de andra har fest i tältet, och han står utanför
 utanfor:['Alla är på festen',(k,g)=>{k.linje([[196,250],[196,140],[330,62],[470,140],[470,250]],'#e0102e',9);k.linje([[196,140],[240,152],[284,140],[330,152],[376,140],[424,152],[470,140]],'#e0102e',7);F.slice(0,4).forEach((c,i)=>k.van(232+i*66,186,.85,c));for(const[x,y,c]of[[210,60,'#ff4fa3'],[452,64,'#22a7ff'],[330,34,'#ffb02e']]){k.rund(x,y,14,17,c,6);k.linje([[x,y+18],[x+3,y+38]],'#777',3)}k.linje([[10,264],[502,262]],'#4a9a3a',8);k.kung(78,216,.92,-1)}],
 // alla andra har fått brev. Hans låda är tom
 brev:['Inget brev till mig',(k,g)=>{k.linje([[10,268],[502,266]],'#4a9a3a',8);F.slice(0,3).forEach((c,i)=>{const x=262+i*92;k.van(x,180,.95,c);k.linje([[x-20,226],[x+20,226],[x+20,252],[x-20,252],[x-20,226],[x,241],[x+20,226]],'#2b6fd6',5)});k.linje([[176,266],[176,170]],'#8a5a2b',10);k.linje([[146,170],[146,130],[160,116],[192,116],[206,130],[206,170],[146,170]],'#e0102e',9);k.linje([[158,140],[194,140],[194,160],[158,160],[158,140]],'#333',5);k.kung(74,214,.92,-1)}],
 // det han drömmer om
 drom:['Min dröm',(k,g)=>{k.rund(56,52,24,24,'#ffb400',9);for(let i=0;i<8;i++){const a=i*.785;k.linje([[56+Math.cos(a)*36,52+Math.sin(a)*36],[56+Math.cos(a)*52,52+Math.sin(a)*52]],'#ffb400',6)}k.linje([[10,268],[502,266]],'#4a9a3a',8);k.van(94,186,1,F[0]);k.van(166,186,1,F[1]);k.kung(256,214,.98,1);k.van(346,186,1,F[2]);k.van(418,186,1,F[3]);k.linje([[184,212],[214,222]],'#333',5);k.linje([[298,222],[328,212]],'#333',5);k.pokal(256,74,1.05);for(const[x,y]of[[150,72],[362,72],[440,110]])k.hjarta(x,y,.8)}],
 // vinterön. Han står i snön och ser in genom ett fönster som lyser
 fonster:['Alla har ljus utom jag',(k,g)=>{g.fillStyle='#24406e';g.fillRect(0,0,512,300);k.linje([[10,270],[502,268]],'#dfeaff',12);k.linje([[250,266],[250,120],[366,44],[482,120],[482,266]],'#e0102e',10);k.fyll(366,176,62,46,'#ffd23a');k.linje([[304,128],[428,128],[428,224],[304,224],[304,128]],'#fff',9);k.linje([[366,128],[366,224]],'#fff',7);k.van(338,168,.62,F[0]);k.van(396,168,.62,F[3]);for(const[x,y]of[[40,50],[110,90],[180,40],[220,110],[60,140],[150,150]])k.rund(x,y,4,4,'#fff',5);k.kung(96,218,.9,-1)}],
 // hans födelsedag: en tårta, ett ljus och två tomma stolar
 fodelsedag:['Min födelsedag',(k,g)=>{k.linje([[10,268],[502,266]],'#8a5a2b',8);k.linje([[196,206],[404,206]],'#8a5a2b',11);for(const x of[214,386])k.linje([[x,206],[x,264]],'#8a5a2b',9);k.fyll(300,176,54,26,'#ffb3d1');k.linje([[246,200],[246,158],[354,158],[354,200],[246,200]],'#e0508a',7);k.linje([[300,156],[300,120]],'#2b6fd6',9);k.fyll(300,102,11,16,'#ffb400');k.rund(300,102,11,16,'#ff7a1a',5);for(const x of[446,490])k.linje([[x-20,150],[x-20,262],[x-20,212],[x+16,212],[x+16,262]],'#777',7);k.linje([[120,40],[180,64],[240,44],[300,68],[360,44],[420,64],[480,40]],'#22a7ff',5);k.kung(98,214,.92,1)}],
 // och så blåste ljuset ut
 slocknat:['Ingen kom',(k,g)=>{g.fillStyle='#24406e';g.fillRect(0,0,512,300);k.linje([[10,268],[502,266]],'#8fa3c8',8);k.linje([[226,206],[434,206]],'#8a5a2b',11);for(const x of[244,416])k.linje([[x,206],[x,264]],'#8a5a2b',9);k.fyll(330,176,54,26,'#b98aa4');k.linje([[276,200],[276,158],[384,158],[384,200],[276,200]],'#8a4a6a',7);k.linje([[330,156],[330,120]],'#5f86c8',9);k.linje([[330,112],[322,96],[338,80],[326,62],[336,44]],'#cfd8e8',7);k.kung(118,216,.92,-1)}]};
const bild=n=>tex('teck_'+n,512,384,(g,t)=>{const rit=()=>{const[rad,f]=RITA[n];g.fillStyle='#fffdf4';g.fillRect(0,0,512,384);f(kritor(g,slump(77)),g);g.fillStyle='#2b6fd6';g.font='700 50px Lilita,sans-serif';g.textAlign='center';g.fillText(rad,256,346);t.needsUpdate=true};rit();document.fonts?.load('50px Lilita').then(rit).catch(()=>{})});
let ram;const stafflig=()=>ram||(ram=mergeGeometries([...[[0,1.97,2.9,.16],[0,-.23,2.9,.16]].map(([x,y,b,h])=>tint(new THREE.BoxGeometry(b,h,.16).translate(x,y+1.45,0),'#ffc21a')),...[-1.42,1.42].map(x=>tint(new THREE.BoxGeometry(.16,2.3,.16).translate(x,2.32,0),'#ffc21a')),...[-1,1].map(e=>tint(new THREE.CylinderGeometry(.07,.09,3.9,8).rotateZ(e*.13).translate(e*1.0,1.75,-.16),'#a5692f')),tint(new THREE.CylinderGeometry(.07,.09,3.7,8).rotateX(.3).translate(0,1.7,-.75),'#a5692f')]));
export const delatStaffli=g=>g===ram;
// en teckning på ön: h är åt vilket håll den tittar
export class Teckning{
 constructor(w,x,z,h,namn){Object.assign(this,{w,x,z,h,namn,y:w.led.H(x,z),q:0,vq:0});const o=this.o=new THREE.Group(),s=new THREE.Mesh(stafflig(),FM()),b=new THREE.Mesh(new THREE.PlaneGeometry(2.76,2.07),new THREE.MeshStandardMaterial({map:bild(namn),roughness:.9,emissive:0xffffff,emissiveMap:bild(namn),emissiveIntensity:.22}));b.position.set(0,2.32,.06);s.castShadow=b.castShadow=true;o.add(s,b);o.position.set(x,this.y,z);o.rotation.set(-.06,h,0,'YXZ');o.scale.setScalar(1.35);w.root.add(o);w.hinder.push({x,y:this.y,z,r:1,h:4})}
 // första gången någon kommer nära stannar blicken på teckningen, och figuren säger vad den känner
 steg(dt,run){const w=this.w;this.vq+=(-this.q*90-this.vq*5)*dt;this.q+=this.vq*dt;this.o.rotation.z=this.q;if(this.sedd||!run)return;for(const p of w.egna)if(!p.borta&&Math.hypot(p.x-this.x,p.z-this.z)<8.5){this.sedd=1;this.vq=1.2;sfx.pop();w.blick({x:this.x,y:this.y+1.4,z:this.z},1.9);w.senare(.9,()=>berattar(RITA[this.namn][0]));w.senare(.5,()=>w.visaBubbla(p,{drom:['kung','hjarta'],fonster:['kung','fonster'],fodelsedag:['kung','hjarta']}[this.namn]||['kung','ledsen'],2.6));for(let i=0;i<3;i++)w.stjarna(this.x+Math.sin(this.h)*1.5,this.y+2.5,this.z+Math.cos(this.h)*1.5,false,3);break}}}
