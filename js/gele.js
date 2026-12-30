// Former och färger till Kung Gelés värld: gelén, ansiktena, figurerna till fots och burarna.
// Själva äventyret finns i aventyr.js, monstren i monster.js, kungen i kung.js och öarna i resa.js.
import * as THREE from 'three';
import * as OPS from './opsis.js';
import {CAST} from './models.js';
import {uni} from './world.js';
import {Figur,figurMat} from './figur.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
export const R=Math.random,cl=(v,a,b)=>Math.min(b,Math.max(a,v)),ang=a=>Math.atan2(Math.sin(a),Math.cos(a)),V3=(x,y,z)=>new THREE.Vector3(x,y,z),TAU=Math.PI*2;
export const rgb=(h,k=1)=>{const c=new THREE.Color(h);return[c.r*k,c.g*k,c.b*k]};
// en ö per värld: plats, mark, träd, monsterfärger och tyngdkraft
export const OAR={
 skog:{c:[6,52,-34],mark:['grass',3.2,[2.1,2.6,1.25]],trad:['oak1','birch1','spruce1'],gel:['#ff3f9e','#22a7ff','#ff9a1a'],g:24},
 vinter:{c:[0,58,-30],mark:['snow',5,[1.05,1.08,1.15]],trad:['spruce1','spruce2','pine1'],gel:['#ff3355','#a04dff','#ffb300'],g:24},
 vulkan:{c:[6,50,-62],mark:['slate',7,[3.0,1.75,1.7]],trad:['palm1','palm2','palm1'],gel:['#18c8ff','#ffd21a','#ff4fd0'],g:24},
 oken:{c:[4,56,-34],mark:['sand',4,[1.35,.92,.66]],trad:['palm1','palm2','palm2'],gel:['#12bfff','#ff3f9e','#8b5cff'],g:24},
 rymd:{c:[6,54,-34],mark:['slate',7,[1.7,1.5,3.2]],trad:[],gel:['#ff4fd0','#3fffc0','#ffb400'],g:11.5}};
// Kungen rymmer från ö till ö och har en ny smak och ett nytt trick varje gång
export const SMAK={skog:['#35e020','#7dff4a','KUNG GELÉ!',0],vinter:['#1fa8ff','#8fe0ff','FRUSEN GELÉ!',1],vulkan:['#ff4a12','#ffb02a','HET GELÉ!',2],oken:['#b03cff','#e59bff','STUDSGELÉ!',3],rymd:['#ff3fb4','#ffd23a','REGNBÅGSGELÉ!',4]};
// Vännerna som kungen tog i kuppen. Varje ö har sina egna, i den ordning burarna kommer. Den som barnen själva spelar sitter aldrig i en bur
export const HEMO={skog:[2,3,4],vinter:[8,1],vulkan:[5],oken:[6],rymd:[7]},RESERV=[0];
export const VANNER=[...Object.values(HEMO).flat(),...RESERV];
/* Vilka som sitter på ön. Spelar någon som en av dem fylls platsen av reserven, och sedan av den som sitter längst bort.
   Den som redan är fri, eller som barnen har spelat, sitter inte i en bur igen första gången ön spelas: då skulle den finnas både hemma och här.
   Den sista ön kan därför stå utan vän: där är det kungen själv som ska få komma med */
export function burade(id,spelar,fria=[],klar=false){const egna=HEMO[id]||[],l=Object.values(HEMO),sist=l[l.length-1]===egna;
 // de som ännu inte är fria, reserven först och sedan de som sitter längst bort. När ön spelas om tas i stället de vanliga vännerna, så att ingen från en senare ö råkar räddas här
 const ny=c=>!spelar.includes(c)&&!fria.includes(c),kvar=[...RESERV,...l.slice().reverse().flatMap(v=>v.slice().reverse())].filter(c=>!egna.includes(c)),ut=egna.map(c=>klar&&!spelar.includes(c)||ny(c)?c:-1);
 const fyll=f=>{for(const c of f){const j=ut.indexOf(-1);if(j<0)return;if(!ut.includes(c)&&!spelar.includes(c))ut[j]=c}};if(klar)fyll(kvar.filter(c=>fria.includes(c)));fyll(kvar.filter(ny));/* alla är redan fria: då har kungen tagit någon av dem igen */if(!sist)fyll([...egna,...kvar]);return ut.filter(c=>c>=0)}
/* Så hjälper vännerna till. Ingen av dem tar några hjärtan: det gör bara barnen.
   lura: springer runt monstret så att det jagar vännen. broms: en snöboll som gör monstret segt. hopp: hoppar på huvudet så att det blir yrt */
export const STIL={2:'lura',3:'hopp',4:'broms',8:'lura',1:'hopp',5:'hopp',6:'broms',7:'lura',0:'broms'};
export const KRAFT={pie:4,bubbles:5,fireworks:3,giant:0,shield:0,chicken:0,horn:0};

// ---------- gelé ----------
const geoC={};
export const tint=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),q=rgb(c);for(let i=0;i<n;i++)a.set(q,i*3);g.setAttribute('color',new THREE.BufferAttribute(a,3));g.deleteAttribute('uv');return g};
export function blob(n=14,pw=3.4){const k=n+'_'+pw;if(geoC[k])return geoC[k];const g=new THREE.BoxGeometry(2,2,2,n,n,n),p=g.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const l=Math.pow(Math.abs(x)**pw+Math.abs(y)**pw+Math.abs(z)**pw,1/pw);x/=l;y/=l;z/=l;const b=1.08-.16*y;p.setXYZ(i,x*b,y+1,z*b)}
 // mjuka normaler även över lådans sömmar
 g.computeVertexNormals();const N=g.attributes.normal,m=new Map();for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*500)).join();(m.get(q)||m.set(q,[]).get(q)).push(i)}for(const l of m.values()){const s=V3(0,0,0);for(const i of l)s.add(V3(N.getX(i),N.getY(i),N.getZ(i)));s.normalize();for(const i of l)N.setXYZ(i,s.x,s.y,s.z)}return geoC[k]=g}
export function gelMat(c,o={}){const m=new THREE.MeshPhysicalMaterial({color:c,roughness:.10,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.5,transparent:true,opacity:.90,emissive:c,emissiveIntensity:.20,...o});
 m.onBeforeCompile=s=>{s.uniforms.time=uni.time;s.vertexShader='uniform float time;varying float vGy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvGy=position.y;transformed+=normal*(.035*sin(position.y*5.+time*7.+position.x*3.)+.02*sin(position.z*7.-time*9.));');
  s.fragmentShader='varying float vGy;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\nfloat fr=1.-abs(dot(normalize(normal),normalize(vViewPosition)));vec3 gc=diffuseColor.rgb;totalEmissiveRadiance+=(gc*1.1+.10)*pow(fr,2.2)*.95+gc*.30*smoothstep(.9,.0,vGy);diffuseColor.a=mix(diffuseColor.a,1.,pow(fr,1.5));')};m.customProgramCacheKey=()=>'gele';return m}
let faceM=null;const faces={};export const FM=()=>faceM||(faceM=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.22,clearcoat:1}));
// ansikten: 0 glad, 1 arg, 2 guld, 3 kung, 4 rädd, 5 sover, 6 förvånad, 7 yr, 8 kungen rädd, 9 kungen arg, 10 kungen yr, 11 kungen skrattar
const MORK='#14202a',SVART='#10131c';
export function face(k){if(faces[k])return faces[k];const L=[],S=(r,x,y,z,c,sx=1,sy=1,sz=1)=>L.push(tint(new THREE.SphereGeometry(r,18,14).scale(sx,sy,sz).translate(x,y,z),c)),T=(r,b,x,y,z,a=Math.PI,vrid=0,c=MORK)=>L.push(tint(new THREE.TorusGeometry(r,b,8,18,a).rotateZ(vrid).translate(x,y,z),c)),
  // ögon: storlek, pupillens storlek och vart den tittar. bryn: lutning (positiv = arg, negativ = orolig)
  ogon=(e,p=.56,dx=0,dy=0)=>{for(const s of[-1,1]){S(e,s*.42,1.28,.90,'#ffffff',1,1.15,.5);S(e*p,s*.37+dx,1.24+dy,1.045,SVART,1,1.15,.45);S(e*.20,s*.37+.08+dx,1.37+dy,1.16,'#ffffff')}},
  bryn=(v,y=1.68)=>{for(const s of[-1,1])L.push(tint(new THREE.BoxGeometry(.52,.13,.16).rotateZ(s*v).translate(s*.42,y,1.0),MORK))},
  gap=(r,y,sx,sy)=>{S(r,0,y,.95,'#3a0713',sx,sy,.42);S(r*.5,0,y-r*.32*sy,1.05,'#ff5a7a',1.1,.55,.4)},tand=(y,l)=>{for(const x of l)L.push(tint(new THREE.BoxGeometry(.17,.15,.10).translate(x,y,1.10),'#ffffff'))},
  yr=()=>{for(const s of[-1,1]){S(.33,s*.42,1.28,.90,'#ffffff',1,1.15,.5);for(const[r,z]of[[.21,1.03],[.09,1.06]])T(r,.035,s*.41,1.27,z,Math.PI*1.75,s*r*9,SVART)}};
 if(k==0){ogon(.31);S(.23,0,.76,1.0,'#3a0713',1,.8,.35);S(.12,0,.67,1.06,'#ff5a7a',1.1,.6,.35)}
 if(k==1){ogon(.31);bryn(.42);T(.20,.055,0,.62,1.10)}
 if(k==2){ogon(.31);S(.23,0,.76,1.0,'#3a0713',1,.8,.35);S(.12,0,.67,1.06,'#ff5a7a',1.1,.6,.35)}
 if(k==3){ogon(.30);bryn(.42);gap(.40,.70,1.25,.62);tand(.86,[-.26,0,.26])}
 if(k==4){ogon(.36,.36,0,.03);bryn(-.45,1.78);for(let i=0;i<4;i++)T(.085,.04,-.255+i*.17,.70,1.08,Math.PI,i%2?Math.PI:0);S(.10,.86,1.62,.72,'#bff0ff',.8,1.35,.8)}
 if(k==5){for(const s of[-1,1])T(.23,.05,s*.42,1.26,1.04,Math.PI,Math.PI);S(.13,.05,.72,1.05,'#3a0713',1,1.15,.4)}
 if(k==6){ogon(.40,.34);bryn(-.2,1.92);S(.17,0,.66,1.04,'#3a0713',.9,1.3,.4)}
 if(k==7){yr();T(.16,.05,0,.66,1.09,Math.PI*1.1,-.2)}
 if(k==8){ogon(.37,.34,0,.03);bryn(-.42,1.80);gap(.34,.66,1.2,.75);S(.11,.88,1.6,.72,'#bff0ff',.8,1.35,.8)}
 if(k==9){ogon(.30,.42);bryn(.62,1.60);gap(.40,.66,1.3,.42);tand(.75,[-.34,-.115,.115,.34]);tand(.58,[-.23,0,.23])}
 if(k==10){yr();gap(.26,.66,1.3,.6);S(.17,.12,.50,1.10,'#ff5a7a',.8,1.3,.4)}
 if(k==11){for(const s of[-1,1])T(.25,.065,s*.42,1.22,1.03,Math.PI,0);bryn(.3,1.70);gap(.46,.70,1.25,.85);tand(.95,[-.28,0,.28])}
 return faces[k]=mergeGeometries(L)}
// Kronan är en hård sak för sig: ett tjockt band med en vadderad kant som vilar på gelén, spetsar som växer ur bandet, och röd sammet inuti så att huvudet inte sticker upp i den
let crownG=null,samG=null;export function crown(M){if(!crownG){const P=(r,y)=>new THREE.Vector2(r,y),L=[tint(new THREE.LatheGeometry([P(.55,-.17),P(.61,-.17),P(.665,.16),P(.655,.185),P(.615,.185),P(.60,.16),P(.55,-.17)],40),'#ffb21e'),tint(new THREE.TorusGeometry(.60,.075,10,40).rotateX(Math.PI/2).translate(0,-.15,0),'#ffc94a'),tint(new THREE.TorusGeometry(.645,.026,8,40).rotateX(Math.PI/2).translate(0,.165,0),'#ffc94a')];
  for(let i=0;i<7;i++){const a=i/7*TAU,at=(g,r,y)=>g.translate(Math.sin(a)*r,y,Math.cos(a)*r);L.push(tint(at(new THREE.ConeGeometry(.165,.50,18).scale(1,1,.62).rotateY(a),.635,.37),'#ffb21e'),tint(at(new THREE.SphereGeometry(.082,14,10),.635,.63),['#ff2f55','#29b6ff','#ffffff'][i%3]),tint(at(new THREE.SphereGeometry(.066,12,9),.632,.015),['#29b6ff','#ff2f55'][i%2]))}crownG=mergeGeometries(L);samG=tint(new THREE.SphereGeometry(.60,28,8,0,TAU,0,Math.PI/2).scale(1,.52,1).translate(0,-.03,0),'#a3122a')}
 const m=new THREE.Mesh(crownG,new THREE.MeshPhysicalMaterial({vertexColors:true,metalness:.75,roughness:.2,clearcoat:1,emissive:0xff9a00,emissiveIntensity:.12})),s=new THREE.Mesh(samG,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.85}));m.castShadow=true;s.receiveShadow=true;m.add(s);m.userData.sammet=s;return m}
export function monster(M,c,k=0){const g=new THREE.Group(),m=gelMat(c),b=new THREE.Mesh(blob(k==3?20:12),m),f=new THREE.Mesh(face(k),FM());b.castShadow=true;b.renderOrder=1;f.renderOrder=2;g.add(b,f);g.userData={m,b,f};if(k==3){const q=crown(M);q.position.set(0,2.10,0);q.rotation.z=.07;q.scale.setScalar(1.12);g.add(q);g.userData.crown=q}return g}
// kungen: figuren från Blender, med kronan fast på huvudet så att den svänger efter. topp är gruppen för sådant han bär på huvudet
export function kung(M,c='#35e020'){const m=figurMat({gel:1,elak:1,color:c,emissive:c,emissiveIntensity:.08,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.5}),fig=new Figur(M,'kung',{mat:m}),q=crown(M),g=fig.g;q.position.set(0,2.10,0);q.rotation.z=.07;q.scale.setScalar(1.12);const topp=fig.fast('krona',q);fig.plus={q:0,VU:0,HU:0,VB:0,HB:0,boj:0,huv:0,nick:0};g.userData={m,fig,crown:q,topp};return g}

// monstren på öarna: samma släkt som kungen, från Blender. Ett enda svep var
export function gelemonster(M,c){const m=figurMat({gel:1,color:c,emissive:c,emissiveIntensity:.08,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.5}),fig=new Figur(M,'monster',{mat:m}),g=fig.g;g.userData={m,fig};return g}

// ---------- figurerna till fots ----------
function blaster(col){const g=new THREE.Group(),L=[],a=(q,c)=>L.push(tint(q,c));a(new THREE.CylinderGeometry(.13,.15,.62,20).rotateX(Math.PI/2).translate(0,0,.30),col);a(new THREE.CylinderGeometry(.215,.15,.20,20).rotateX(Math.PI/2).translate(0,0,.66),'#ffc21a');a(new THREE.CylinderGeometry(.13,.13,.03,20).rotateX(Math.PI/2).translate(0,0,.765),'#1a1a22');a(new THREE.TorusGeometry(.15,.035,8,20).translate(0,0,.18),'#ffffff');a(new THREE.SphereGeometry(.21,18,14).translate(0,.13,-.02),'#ffffff');a(new THREE.BoxGeometry(.10,.24,.13).rotateX(.25).translate(0,-.18,.02),'#1d3b57');return[g,L]}
// en glad figur snurrar ett varv och vänder sedan ansiktet framåt igen, så att man ser att den är glad
const snurr=()=>{let g=0;return(dt,glad)=>{if(!glad)return g=0;g=(g+dt)%3;const k=Math.min(1,g/.65);return k<1?TAU*k*k*(3-2*k):Math.sin(g*6)*.3}};
// vad figuren gör just nu: det som ett filmklipp eller berättelsen har bett om, annars det som passar
const valj=(ud,air,glad)=>{const f=ud.fig||ud.regi;const n=ud.akt||(glad?'jubla':ud.volt?'volt':air?'luft':'vila');if(ud.sn===n)return;ud.sn=n;/* en dans börjar på olika ställen för olika figurer, men i musikens takt */const d=n.startsWith('dansa');f.spela(n,{om:1,t:d?(ud.fas||0)*.5:0,takt:d?.933:1})};
const MAGE=.95;
export function loper(M,ci){const sn=snurr();const c=CAST[ci],g=new THREE.Group(),vg=new THREE.Group(),r=new THREE.Group();g.add(vg);vg.add(r);const[bg,bl]=blaster(c.color),bm=new THREE.Mesh(mergeGeometries(bl),FM());bm.castShadow=true;bg.add(bm);let ph=0,rk=0;const ud={g,ci,gun:bg,skjut(){rk=1},/* slår runt framåt kring magen */volta(a){vg.rotation.x=a;vg.position.set(0,MAGE*(1-Math.cos(a)),-MAGE*Math.sin(a))}};const lp=(a,b,k)=>a+(b-a)*k;
 if(c.id=='L'){const A=M.L(null,c.hat),fig=ud.fig=A.userData.fig;r.add(A);r.scale.setScalar(1.12);bg.position.set(-.52,.62,.12);bg.scale.setScalar(1.15);r.add(bg);let t=0,lean=0,k0=0;fig.plus={y:0,q:0,rx:0,rz:0,boj:0,nick:0,ta:0};const P=fig.plus;
  ud.mot=(v,n)=>fig.mot(v,n);ud.update=(dt,v,air,glad,vy)=>{bm.visible=!ud.akt&&!glad;t+=dt;ph+=dt*(v>.3?3.2+v*1.2:0);rk*=1-Math.min(1,dt*9);const k=k0=lp(k0,Math.min(1,Math.pow(v/6,.7)),Math.min(1,dt*10)),s=Math.abs(Math.sin(ph));lean=lp(lean,k*.20,Math.min(1,dt*8));
   P.y=air?0:k*s*.30;P.q=(air?cl(vy*.02,-.12,.16):k*(s-.55)*.18)-rk*.05;P.rx=lean;P.rz=air?0:-Math.sin(ph)*.08*k;P.boj=air?0:Math.sin(ph)*.22*k;P.nick=-rk*.25-lean*.5+(air?cl(-vy*.02,-.25,.25):0);P.ta=air?cl(vy*.05,-.5,.4):k*Math.cos(ph*2)*.35;
   if(ud.akt&&ud.akt.startsWith('aka'))P.boj=(ud.lut||0)*.3;valj(ud,air,glad);fig.steg(dt);r.rotation.y=sn(dt,glad);bg.position.z=.12-rk*.28;if(fig.blad)fig.blad.rotation.y+=dt*(8+v*3)};return ud}
 if(c.id=='opsis'){const q=M.cat(.064),mo={...OPS.REST_MOTION},P=OPS.POSES;r.add(q.g);q.cat.snap('stand');q.quality(10);/* kanonen sitter på vänster sida i en sele, bredvid huvudet och inte genom det */bg.scale.setScalar(1.05);bg.position.set(-.68,.82,.16);r.add(bg);let t=0,gait=0,w=0;
  let sv=0,sn_=0,ak=null,at=0,dan=0;ud.mot=(v,n)=>{ud.mv=v;ud.mn=n};ud.quality=k=>q.quality(k);ud.update=(dt,v,air,glad)=>{t+=dt;const A=ud.akt;if(A!==ak){ak=A;at=0}at+=dt;sv+=((ud.mv||0)-sv)*Math.min(1,dt*7);sn_+=((ud.mn||0)-sn_)*Math.min(1,dt*7);
   if(A&&A.startsWith('dansa')){dan=1;const o=q.dance((t*.933+(ud.fas||0)*.5)%4,t,dt);r.position.y=o.hop*.62;r.rotation.set(0,o.rot,0);bm.visible=false;return}
   if(dan){dan=0;q.cat.arms=null;q.cat.neckShift.set(0,0,0);q.cat.group.rotation.z=0;for(const n in q.cat.limb)q.cat.limb[n].fill(0)}
   if(A&&A.startsWith('aka')){/* i släden sitter Opsis på bakdelen med framtassarna framför sig */const j=A.startsWith('akajubel'),L=ud.lut||0;mo.time=t;mo.walk=0;mo.tailWag=j?1:.35;mo.blink=t%3.7<.12?.1:1;mo.lookX=cl(sv,-1,1);mo.lookY=cl(sn_,-1,1);q.cat.blend({...P.sit,hipsX:-.75,spineX:.42,chestX:.30,neckX:j?-.05:.10,headX:-.04-sn_*.35,headY:cl(sv,-1,1)*.8,headZ:-L*.12,fFootY:5.2+(j?2.5+Math.sin(t*13)*2.2:.3*Math.sin(t*9)),fFootZ:3.4,fPawX:-.5,smile:1,mouth:j?.8:.25+.2*Math.sin(t*1.6),eyes:1,earX:j?-.1:-.35,tailX:1,tailY:L*.6,tailCurlX:.20},Math.min(dt,.05));q.cat.apply(mo,0);q.wind(0,.03,-.3);r.position.set(0,j?.06*Math.abs(Math.sin(t*6.3)):.012*Math.sin(t*14),0);r.rotation.set(-.04,0,-L*.18);bm.visible=false;return}
   if(A&&A!='vila'){/* Opsis visar känslan med öronen, svansen och ryggen */const sk=A=='rygga'||A=='radd',sp=A=='sprattla'||A=='balans',up=A=='tittaupp'||A=='stracka',be=A=='bestamd'&&at>1.2,bk=sk?Math.min(1,at/.5):0;mo.time=t;mo.walk=sp?1:sk&&at<.5?1:A=='bur'?.5*Math.max(0,Math.sin(t*1.3)):0;gait=(gait+dt*(sp?2.4:-1.6)+1)%1;mo.gait=gait;mo.tailWag=be||A=='bur'?.6:.05;mo.blink=t%3.7<.12?.1:1;mo.lookX=cl(sv,-1,1);mo.lookY=cl(sn_,-1,1);
    q.cat.blend({...P.stand,hipsY:sk?-2.2:0,neckX:up?-.45:sk?.12:A=='bestamd'&&!be?.35:-.05,headY:cl(sv,-1,1)*.8,headX:-sn_*.4,smile:be?.2:-.7,mouth:up?.7:sk||sp?.55:0,eyes:1,earX:sk||sp?-.65:up?.25:0,tailX:sk?-.25:be?.9:.4},Math.min(dt,.05));q.cat.apply(mo,0);q.wind(0,0,0);const d=sk||sp?.012*Math.sin(t*50):0;r.position.set(d,A=='rygga'&&at<.3?Math.sin(at/.3*Math.PI)*.3:0,-.95*bk*(2-bk));r.rotation.set(sp?.25*Math.sin(t*3):0,0,sp?.3*Math.sin(t*3.1):0);bm.visible=false;return}
   bm.visible=!glad;r.position.x=r.position.z=0;mo.lookX=cl(sv,-1,1);mo.lookY=cl(sn_,-1,1);const k=Math.min(1,v/4);w=lp(w,k,Math.min(1,dt*10));gait=(gait+dt*(.4+v*.24))%1;rk*=1-Math.min(1,dt*9);mo.time=t;mo.walk=w;mo.gait=gait;mo.tailWag=glad?1:.4;mo.blink=t%3.7<.15?.1:1;q.cat.blend({...P.stand,headY:cl(sv,-1,1)*.7,headX:-sn_*.35,smile:1,mouth:glad||rk>.3?.8:.1,eyes:1,earX:-Math.min(.3,v*.03),tailX:.55+w*.2,/* volten: ryggen kutar och tassarna dras in under magen */...(ud.volt?{spineX:.45,chestX:.35,neckX:.30,headX:.25,fFootY:4.2,fFootZ:-2,bFootY:4.2,bFootZ:2.5,mouth:.8,tailX:-.3,tailCurlX:-.2}:0)},Math.min(dt,.05));q.cat.apply(mo,0);q.wind(0,.03,-w*.25);r.position.y=air?.05:w*Math.abs(Math.sin(gait*TAU))*.09+(glad?Math.abs(Math.sin(t*7))*.5:0);r.rotation.set(air?-.12:0,sn(dt,glad),0);bg.position.z=.16-rk*.22};return ud}
 // katten, räven, pandan och draken. Stegen följer farten, så att fötterna inte glider när man går sakta
 const fig=ud.fig=new Figur(M,c.id);r.add(fig.g);r.scale.setScalar(1.32);bg.position.set(-.275,1.10,.42);bg.scale.setScalar(.95);r.add(bg);const P=fig.plus={y:0,q:0,rx:0,rz:0,boj:0,nick:0,hals:0,vrid:0,huv:0,huk:0,los:0,VL:0,HL:0,VU:0,HU:0,VB:0,HB:0,VF:0,HF:0,VK:0,HK:0,sv:0};let w=0,land=0,varLuft=false,sikt=0;
 ud.quality=k=>fig.pals(k>5);ud.mot=(v,n)=>fig.mot(v,n);ud.update=(dt,v,air,glad,vy=0)=>{bm.visible=!ud.akt&&!glad;const k=Math.min(1,Math.pow(v/6,.65));w=lp(w,air?0:k,Math.min(1,dt*10));ph+=dt*(v>.3?3.4+v*1.35:0);rk*=1-Math.min(1,dt*9);const s=Math.sin(ph),c_=Math.cos(ph);if(varLuft&&!air)land=1;varLuft=air;land*=1-Math.min(1,dt*7);sikt=lp(sikt,bg.visible&&!glad&&!ud.akt?1:0,Math.min(1,dt*12));
  // foten som är framme är rak, den bakre lyfts med böjt knä. Kroppen studsar, vrider sig emot armarna och lutar framåt i fart
  P.VF=w*(s*.95+.12);P.HF=w*(-s*.95+.12);P.VK=w*(.25+1.15*Math.max(0,c_));P.HK=w*(.25+1.15*Math.max(0,-c_));P.los=w*.55;P.y=w*(Math.abs(c_)*.075-.02);P.rx=w*.14;P.vrid=-s*.20*w;P.huv=s*.05*w;P.nick=w*.10-rk*.12+(air?cl(-vy*.012,-.15,.2):0);P.hals=-w*.16;P.huk=land*.55;P.q=-land*.05;P.sv=glad?.4:w*.2;
  P.VL=lp(-s*1.05*w,1.42-rk*.25,sikt);P.HL=s*1.05*w;P.VU=-.10*sikt;P.VB=lp(w*.75,-.12,sikt);P.HB=w*.75;fig.vy=vy*.03;
  P.boj=ud.akt&&ud.akt.startsWith('aka')?(ud.lut||0)*.22:0;valj(ud,air,glad);fig.steg(dt);r.rotation.y=sn(dt,glad);bg.position.set(-.275,1.10+P.y-land*.06,.42-rk*.20)};return ud}

// pilen som visar vägen: tjock och kort, med mörk kant och vit rand, så att den syns mot både gräs, snö och lava. Pekar längs z, med ovansidan uppåt
export const PILF={mitt:'#ff5a1f',rand:'#ffffff',kant:'#14283c'};
export function pilGeo(){const L=[],lag=(u,h,f)=>{/* u är hur långt utanför grundformen lagret når */const b=.27+u,v=.78+u*1.75,n=1.02+u*1.45,h0=.02-u,t=-.95-u,s=new THREE.Shape();s.moveTo(-b,t);s.lineTo(b,t);s.lineTo(b,h0);s.lineTo(v,h0);s.lineTo(0,n);s.lineTo(-v,h0);s.lineTo(-b,h0);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:h*2,bevelEnabled:false}).translate(0,0,-h).rotateX(Math.PI/2);
  g.deleteAttribute('uv');const c=new THREE.Color(f),N=g.attributes.normal,C=new Float32Array(N.count*3);for(let i=0;i<N.count;i++){const k=Math.abs(N.getY(i))>.5?1:.72;C.set([c.r*k,c.g*k,c.b*k],i*3)}g.setAttribute('color',new THREE.BufferAttribute(C,3));L.push(g)};
 lag(.2,.13,PILF.kant);lag(.11,.17,PILF.rand);lag(0,.23,PILF.mitt);return mergeGeometries(L)}
// en vinkel att lägga på marken, spetsen längs z. Fälten ligger bredvid varandra och inte ovanpå, så att den kan vara genomskinlig
export function vinkelGeo(){const kontur=u=>{const b=.78+u*1.0,k=.62,t=.46+u*1.3,a=.52+u*1.3/* spetsen, bredden och hur tjock armen är */,y=x=>t-x*k,n=u*1.0;return[[0,y(0)],[b,y(b)],[b,y(b)-a-n*.55],[0,y(0)-a-n*.75],[-b,y(b)-a-n*.55],[-b,y(b)]].map(q=>new THREE.Vector2(...q))},L=[],U=[.2,.1,0];
 U.forEach((u,i)=>{const s=new THREE.Shape(kontur(u));if(i<2)s.holes.push(new THREE.Path(kontur(U[i+1])));const g=new THREE.ShapeGeometry(s).rotateX(Math.PI/2),c=new THREE.Color([PILF.kant,PILF.rand,PILF.mitt][i]),C=new Float32Array(g.attributes.position.count*3);for(let j=0;j<C.length;j+=3)C.set([c.r,c.g,c.b],j);g.deleteAttribute('uv');g.setAttribute('color',new THREE.BufferAttribute(C,3));L.push(g)});return mergeGeometries(L)}
// samma pil, men den pekar ner på en bur och vänder framsidan mot kameran, eller mot den som är närmast när skärmen är delad
export const burPil=()=>new THREE.Mesh(pilGeo().scale(.85,.85,.85).rotateX(Math.PI/2),new THREE.MeshBasicMaterial({vertexColors:true}));
export const burPilSteg=(w,b,y,f=0)=>{const o=b.o.p,q=w.kam?{x:w.kam.position.x-w.C.x,z:w.kam.position.z-w.C.z}:w.narmast(b)[0];o.position.y=y+Math.abs(Math.sin(w.t*4+f))*.7;if(q)o.rotation.y=Math.atan2(q.x-b.x,q.z-b.z)-b.o.g.rotation.y+.3*Math.sin(w.t*2.2+f)};

// en guldbur med gelé i. Gelén är låset: den krymper när man skjuter på den
let burG=null;export function bur(M,c){if(!burG){const L=[];for(let i=0;i<12;i++){const a=i/12*TAU;L.push(new THREE.CylinderGeometry(.055,.055,2.7,8).translate(Math.sin(a)*1.5,1.5,Math.cos(a)*1.5))}for(const[y,q,k]of[[.2,1.5,.13],[1.55,1.5,.07],[2.85,1.5,.11]])L.push(new THREE.TorusGeometry(q,k,10,44).rotateX(Math.PI/2).translate(0,y,0));for(let i=0;i<6;i++)L.push(new THREE.TorusGeometry(1.5,.035,6,20,Math.PI/2).scale(1,.62,1).rotateY(i*Math.PI/3).translate(0,2.85,0));L.push(new THREE.CylinderGeometry(1.62,1.72,.2,36).translate(0,.1,0),new THREE.TorusGeometry(.26,.07,10,24).translate(0,4.05,0));burG=mergeGeometries(L.map(g=>{const q=g.index?g.toNonIndexed():g;q.deleteAttribute('uv');return q}))}
 const g=new THREE.Group(),b=new THREE.Mesh(burG,new THREE.MeshPhysicalMaterial({color:0xffb52e,metalness:1,roughness:.2,clearcoat:1,envMapIntensity:1.7,emissive:0xff8a00,emissiveIntensity:.12}));b.castShadow=true;const m=gelMat(c,{opacity:.20,depthWrite:false,emissiveIntensity:.05}),l=new THREE.Mesh(blob(14),m);l.renderOrder=3;g.add(b,l);
 // ljuspelare och en pil som studsar, så att burarna syns överallt ifrån
 const s=new THREE.Mesh(new THREE.CylinderGeometry(.5,1.0,22,24,1,true).translate(0,15.6,0),new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{time:uni.time},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u;uniform float time;void main(){gl_FragColor=vec4(vec3(1.5,1.05,.35)*pow(1.-u.y,1.6)*smoothstep(0.,.05,u.y)*(.26+.08*sin(time*4.+u.y*20.)),1.);}'}));const p=burPil();g.add(s,p);return{g,b,l,m,s,p}}
// former som delas av allt och aldrig ska slängas
export const delad=g=>g===crownG||g===samG||g===burG||Object.values(geoC).includes(g)||Object.values(faces).includes(g);
