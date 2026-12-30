// Spelreglerna: kartar, styrhjälp, motståndare, prylar, krockar och partiklar
import * as THREE from 'three';
import * as CANNON from 'cannon-es';
import * as T from './track.js';
import {sfx,say} from './audio.js';
import {CAST,okRide} from './models.js';
import {starGeo} from './prylar.js';
import {okX,trail} from './present.js';
import {Svep} from './lod.js';
import * as Forare from './forare.js';
import {Spar,Sken,LADD,DBOOST,DFARG,LAGA} from './sladd.js';
import {N,DS,at,locate,ground,wrap} from './track.js';
const ang=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI},cl=(v,a,b)=>Math.min(b,Math.max(a,v)),R=Math.random;
export const ITEMS=['rocket','snowball','shield','jelly','giant','chicken','tornado','balloon','horn','pie','bubbles','fireworks'];
export const INFO={rocket:['Raket','Kör superfort'],snowball:['Snöboll','Träffar närmaste bil'],shield:['Bubbla','Skyddar dig'],jelly:['Gelékub','Släpps bakom dig, studsar iväg andra'],giant:['Jättedryck','Bli jättestor och platta till andra'],chicken:['Hönsflock','Sex hönor springer ut bakom dig'],tornado:['Virvelvind','Lyfter bilarna i vägen'],balloon:['Ballonger','Flyg högt över allt'],horn:['Megatuta','Blåser bort alla nära dig'],pie:['Gräddtårta','Splash! Grädde på rutan'],bubbles:['Såpbubblor','Tre bubblor som lyfter bilar'],fireworks:['Fyrverkeri','Tre raketer som siktar själva']};
export const DROPS=['jelly','chicken'];
// det här går att skjuta både framåt och bakåt. Resten verkar på en själv eller åt alla håll
export const SKOTT=['snowball','pie','bubbles','fireworks','tornado'];
// vad man får beror på placering: sist får kraftigast prylar
const pickItem=(pos,n)=>{const t=pos==0?{jelly:3,chicken:3,shield:2,horn:2,balloon:1,bubbles:2,fireworks:2}:pos>=n-2?{rocket:4,giant:3,balloon:3,tornado:3,snowball:2,horn:1,pie:3,fireworks:3,bubbles:1}:{rocket:2,snowball:3,shield:1,pie:3,fireworks:2,bubbles:3,jelly:2,chicken:2,giant:2,tornado:2,balloon:2,horn:2};let r=Math.random()*Object.values(t).reduce((a,b)=>a+b);for(const k in t)if((r-=t[k])<=0)return k;return'rocket'};
export function tornadoMesh(){const g=new THREE.Group(),m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{t:{value:0}},vertexShader:'varying vec2 vU;varying vec3 vN2,vV;uniform float t;void main(){vU=uv;vec3 p=position;float h=uv.y;p.x+=sin(t*3.+h*5.)*.45*h;p.z+=cos(t*2.6+h*4.)*.45*h;vec4 q=modelViewMatrix*vec4(p,1.);vN2=normalize(normalMatrix*normal);vV=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',fragmentShader:'varying vec2 vU;varying vec3 vN2,vV;uniform float t;void main(){float s=sin(vU.x*25.13+vU.y*16.-t*13.)*.5+.5;float s2=sin(vU.x*12.57-vU.y*30.-t*9.)*.5+.5;float e=pow(clamp(1.-abs(dot(vN2,vV)),0.,1.),1.5);float a=(.20+.45*s*s2+.35*e)*smoothstep(0.,.08,vU.y)*smoothstep(1.,.72,vU.y);vec3 c=mix(vec3(.62,.66,.72),vec3(1.05,1.08,1.12),s);gl_FragColor=vec4(c,a);}'});
 for(const[r,k]of[[1,1],[.62,1.5]]){const P=[];for(let i=0;i<=14;i++){const h=i/14;P.push(new THREE.Vector2((.35+1.9*Math.pow(h,1.6))*r,h*5.2))}const q=new THREE.Mesh(new THREE.LatheGeometry(P,28),m);q.renderOrder=4;g.add(q)}g.userData.m=m;return g}
// skott: fart, träffyta, höjd över marken, livslängd
const SHOT={snowball:{v:34,r:4,y:.62,l:4.5},tornado:{v:28,r:6.2,y:0,l:8},pie:{v:33,r:4.4,y:.8,l:4.5},bubble:{v:25,r:5,y:1.0,l:4.2},fw:{v:42,r:4.4,y:1.0,l:2.6}};
const RAIN=[[3.2,.5,.4],[3,2.1,.3],[.5,2.8,.7],[.4,1.6,3.4],[2.4,.6,3.2],[3,3,2.8]];

// ---------- partiklar ----------
class Parts{constructor(scene,n=1800){this.n=n;this.i=0;this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.c=new Float32Array(n*4);this.s=new Float32Array(n);this.l=new Float32Array(n);this.m=new Float32Array(n);this.k=new Uint8Array(n);this.g=new Float32Array(n);this.a0=new Float32Array(n);this.s0=new Float32Array(n);this.kf=new Float32Array(n);
  const g=this.geo=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(this.p,3));g.setAttribute('col',new THREE.BufferAttribute(this.c,4));g.setAttribute('size',new THREE.BufferAttribute(this.s,1));g.setAttribute('kind',new THREE.BufferAttribute(this.kf,1));
  this.mat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{H:{value:800}},vertexShader:'attribute vec4 col;attribute float size,kind;uniform float H;varying vec4 vC;varying float vK;void main(){vC=col;vK=kind;vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(kind>.5&&kind<1.5||kind>3.5?H*.055:H*.5,size*H*projectionMatrix[1][1]*.5/max(.1,-m.z));}',
   fragmentShader:'varying vec4 vC;varying float vK;void main(){if(vC.a<.004)discard;vec2 q=gl_PointCoord*2.-1.;float a;vec3 c=vC.rgb;if(vK<.5){float r=length(q);a=smoothstep(1.,.15,r);c*=.82+.3*smoothstep(.6,-.8,q.y);}else if(vK<1.5){a=step(max(abs(q.x),abs(q.y)),.72);float an=vC.a*9.+c.r*5.+c.b*3.;vec2 e=vec2(q.x*cos(an)+q.y*sin(an),q.y*cos(an)-q.x*sin(an));e.y/=.35+.65*abs(cos(an*1.7));a=step(max(abs(e.x),abs(e.y)),.62);c*=.78+.30*abs(cos(an*1.7));}else if(vK<2.5){a=pow(max(0.,1.-length(q)),2.);}else if(vK>5.5){float r=length(q);a=smoothstep(.96,.86,r)*(.22+.78*smoothstep(.62,.84,r))+.8*smoothstep(.2,.1,length(q-vec2(-.35,-.38)));}else if(vK>4.5){float an=atan(q.x,-q.y)/1.25664,m=abs(fract(an)-.5)*2.,l=mix(.42,.97,m);a=smoothstep(l,l-.09,length(q));c*=.85+.3*step(q.y,0.);}else if(vK>3.5){vec2 h=vec2(q.x,-q.y)*1.24+vec2(0.,.12);float e=dot(h,h)-1.,f=e*e*e-h.x*h.x*h.y*h.y*h.y;a=smoothstep(.02,-.05,f);c+=.5*smoothstep(.3,.0,length(q-vec2(-.4,-.35)));}else{float r=length(q+vec2(sin(q.y*5.),cos(q.x*4.))*.10);a=smoothstep(1.,.1,r);c=mix(c,vec3(1.,.55,.35),.35*smoothstep(.9,-.9,-q.y));}gl_FragColor=vec4(c,vC.a*a);}'});
  const m=new THREE.Points(g,this.mat);m.frustumCulled=false;m.renderOrder=5;this.obj=m;scene.add(m)}
 add(x,y,z,vx,vy,vz,life,size,r,g,b,a,kind,grav){const i=this.i;this.i=(i+1)%this.n;this.p.set([x,y,z],i*3);this.v.set([vx,vy,vz],i*3);this.c.set([r,g,b,a],i*4);this.a0[i]=a;this.s0[i]=this.s[i]=size;this.l[i]=this.m[i]=life;this.kf[i]=kind;this.g[i]=grav}
 burst(x,y,z,n,sp,cols,size,kind=1,grav=9){for(let i=0;i<n;i++){const a=R()*6.28,u=R()*1.6-.4,c=cols[Math.floor(R()*cols.length)];this.add(x,y,z,Math.cos(a)*sp*R(),(u+.6)*sp*.8,Math.sin(a)*sp*R(),.7+R()*.9,size*(.6+R()*.8),...c,1,kind,grav)}}
 step(dt){for(let i=0;i<this.n;i++){if(this.l[i]<=0)continue;this.l[i]-=dt;const t=Math.max(0,this.l[i]/this.m[i]),j=i*3;this.v[j+1]-=this.g[i]*dt;const dr=this.kf[i]==3?1-.12*dt:this.kf[i]==2&&this.g[i]>8?1:this.kf[i]==1?1-1.2*dt:1-2.2*dt;for(let q=0;q<3;q++){this.v[j+q]*=dr;this.p[j+q]+=this.v[j+q]*dt}this.c[i*4+3]=this.a0[i]*(this.kf[i]==1?Math.min(1,t*4):t);if(!this.kf[i]||this.kf[i]==3)this.s[i]=this.s0[i]*(1+2.2*(1-t))}
  for(const k of['position','col','size','kind'])this.geo.attributes[k].needsUpdate=true}}
const CONF=[[1,.2,.15],[1,.75,.1],[.2,.75,.3],[.2,.5,1],[.75,.3,.95],[1,1,1]];

// sekunder tills ett taget paket kommer tillbaka
const BOX_BACK=1.2;
const D=new THREE.Object3D(),STARM=new THREE.MeshPhysicalMaterial({color:0xffc021,metalness:.35,roughness:.22,clearcoat:1,emissive:0xff9a00,emissiveIntensity:.55});let STARG=null;
export class Game{
 constructor(scene,M,W){this.scene=scene;this.M=M;this.W=W;this.karts=[];this.time=0;this.state='menu';this.parts=new Parts(scene);this.spar=new Spar(scene);this.sken=new Sken(scene);this.shots=[];this.jellies=[];this.onEvent=()=>{};this.send=()=>{};this.myId=1;this.amHost=true;
  // paket
  this.svep={paket:new Svep(scene,M,'parcel',T.ROWS.length*4),tavla:new Svep(scene,M,'target',9),crate:new Svep(scene,M,'crate',W.stacks.length*4),barrel:new Svep(scene,M,'barrel',W.stacks.length*2)};
  this.boxes=[];for(const s of T.ROWS)for(let k=0;k<4;k++){const p=at(s,-4.8+k*3.2),o=this.svep.paket.ny();o.scale.setScalar(.92);this.boxes.push({s,lat:-4.8+k*3.2,x:p.x,y:p.y+.55,z:p.z,o,t:0,ph:k})}
  // stjärnor att samla och ballonger att skjuta på
  this.G=W.theme.g||24;this.stars=[];for(let r=0;r<11;r++){const s0=(.034+r/11)*N,a=(r%3-1)*2.6;for(let i=0;i<6;i++){const s=wrap(Math.round(s0+i*3.4)),lat=cl(a+Math.sin(i*.55+r)*1.9,-5,5),p=at(s,lat);this.stars.push({s,x:p.x,y:ground(s,lat)+1.0,z:p.z,t:0,k:1})}}
  this.starM=new THREE.InstancedMesh(STARG||(STARG=starGeo()),STARM,this.stars.length);this.starM.frustumCulled=false;this.starM.castShadow=true;scene.add(this.starM);
  this.targets=[];for(let i=0;i<9;i++){const s=wrap(Math.round((.065+i/9)*N)),o=this.svep.tavla.ny();this.targets.push({s,o,t:0,k:1,ph:i*1.7,lat:0,x:0,y:0,z:0})}
  // fysiktravar
  const w=this.phys=new CANNON.World({gravity:new CANNON.Vec3(0,-16,0)});w.allowSleep=true;w.broadphase=new CANNON.SAPBroadphase(w);w.solver.iterations=8;w.defaultContactMaterial.friction=.5;w.defaultContactMaterial.restitution=.12;
  this.stacks=W.stacks.map(q=>{const p=at(q.s,q.lat),b=[];const gb=new CANNON.Body({mass:0,shape:new CANNON.Box(new CANNON.Vec3(26,.5,26))});gb.position.set(p.x,p.y-.47,p.z);w.addBody(gb);const cr=Math.cos(p.h),sr=Math.sin(p.h);const put=(n,u,v,y)=>{const o=this.svep[n].ny();const bar=n=='barrel';const bd=new CANNON.Body({mass:bar?5:4,shape:bar?new CANNON.Cylinder(.44,.44,1,10):new CANNON.Box(new CANNON.Vec3(.5,.5,.5)),angularDamping:.25,linearDamping:.08});bd.allowSleep=true;bd.sleepSpeedLimit=.35;bd.sleepTimeLimit=.4;const x=p.x+u*cr+v*sr,z=p.z-u*sr+v*cr;bd.home=[x,p.y+.04+y+.5,z,p.h+(R()-.5)*.12];w.addBody(bd);b.push({o,bd})};
   for(let i=0;i<3;i++)put(i==1?'barrel':'crate',0,(i-1)*1.12,0);put('crate',0,-.56,1.01);put('crate',0,.56,1.01);put('barrel',0,0,2.02);const st={x:p.x,z:p.z,b,hit:0};this.resetStack(st);return st});
 }
 synlig(v){this.starM.visible=v;if(!v)for(const k in this.svep)for(const n of this.svep[k].n)for(const m of n.m)m.visible=false}
 dispose(){this.clear();this.scene.remove(this.starM);this.starM.dispose();for(const k in this.svep)this.svep[k].bort();this.spar.bort();this.sken.bort();const p=this.parts;this.scene.remove(p.obj);p.geo.dispose();p.mat.dispose()}
 resetStack(st){for(const{bd}of st.b){bd.position.set(...bd.home.slice(0,3));bd.quaternion.setFromEuler(0,bd.home[3],0);bd.velocity.setZero();bd.angularVelocity.setZero();bd.sleep()}st.hit=0}
 // roster: [{char,owner,ctrl}] ctrl: spelarnummer på den datorn, eller -1 för datorstyrd
 setup(roster,{easy=true,laps=2,seed=1,ai=1}={}){this.clear();this.lvl=ai;this.easy=easy;this.laps=laps;this.time=0;this.finished=0;this.rng=seed;this.state='grid';
  roster.forEach((r,i)=>{const xt=okX(r.x),v=this.M.ride(r.char,r.ride,xt[0]);this.scene.add(v.g);const row=Math.floor(i/2),s=N-6-row*4.2-(i%2)*2.1,lat=i%2?2.6:-2.6,p=at(s,lat);
   const body=new CANNON.Body({type:CANNON.Body.KINEMATIC,shape:new CANNON.Box(new CANNON.Vec3(.85,.7,1.6)),mass:0});this.phys.addBody(body);
   const k={i,xt,char:r.char,ride:okRide(r.ride),stars:0,bub:0,owner:r.owner,ctrl:r.ctrl,ai:r.ctrl<0,v3:v,x:p.x,z:p.z,y:ground(p.s??s,lat),h:p.h,dir:p.h,v:0,vy:0,py:0,idx:wrap(Math.round(s)),s,lat,lap:0,prog:s-N,steer:0,in:{l:0,r:0,b:0,h:0},drift:0,dt:0,dl:0,bl:0,hall:0,ute:0,vila:0,puls:0,hop0:0,trick:0,hopAir:false,boost:0,spin:0,shield:0,hop:0,air:false,item:null,itemT:0,roll:0,done:0,lane:lat,laneT:0,wheel:0,pitch:0,tilt:0,sq:0,net:null,body,aiT:4+R()*4,skill:.955+R()*.05,yaw:0,smoke:0,cool:0,giant:0,fly:0,flat:0,big:1,ny:0,held:null};
   body.addEventListener('collide',e=>{if(e.body.mass>0&&this.local(k)){if(k.cool<=0){k.v*=.93;k.cool=.25;if(!k.ai)sfx.wood(.9);else sfx.wood(this.near(k)*.5)}}});this.karts.push(k)});Forare.rang(this);
  for(const k of this.karts)this.pose(k,0);for(const st of this.stacks)this.resetStack(st);for(const b of this.boxes){b.t=0;b.pop=1}for(const q of this.stars.concat(this.targets)){q.t=0;q.k=1}}
 clear(){this.spar.tom();for(const k of this.karts){this.scene.remove(k.v3.g);this.phys.removeBody(k.body)}this.karts=[];for(const s of this.shots.concat(this.jellies,this.rings||[]))this.scene.remove(s.o);this.rings=[];this.shots=[];this.jellies=[]}
 local(k){return k.ai?this.amHost:k.owner===this.myId}
 // hur starkt och från vilket håll ett ljud hörs för spelarna vid den här datorn
 snd(k){if(!k.ai&&k.owner===this.myId)return{g:1,p:0};let b=null,d=1e9;for(const o of this.karts)if(!o.ai&&o.owner===this.myId){const q=Math.hypot(o.x-k.x,o.z-k.z);if(q<d){d=q;b=o}}if(!b)return{g:0,p:0};const sh=Math.sin(b.dir),ch=Math.cos(b.dir),dx=k.x-b.x,dz=k.z-b.z;return{g:cl(1.15/(1+d*d/170)-.06,0,1),p:cl((-dx*ch+dz*sh)/(d+3),-.8,.8)}}
 say(k,kind,d=0){const q=this.snd(k);if(q.g>.05)say(k.char,kind,{...q,d})}
 near(k){let d=1e9;for(const o of this.karts)if(!o.ai&&o.owner===this.myId)d=Math.min(d,Math.hypot(o.x-k.x,o.z-k.z));return cl(1-d/45,0,1)}
 order(){return this.karts.slice().sort((a,b)=>a.done&&b.done?a.done-b.done:a.done?-1:b.done?1:b.prog-a.prog)}
 step(dt){dt=Math.min(dt,.05);this.time+=dt;const run=this.state=='race'||this.state=='finish';
  if(run){if(this.amHost)Forare.nivaSteg(this,dt);this.raceT=this.clock?Math.max(this.raceT,this.clock()):this.raceT+dt;for(const k of this.karts)this.local(k)?this.drive(k,dt):this.remote(k,dt);this.collide();this.shotsStep(dt)}
  for(const k of this.karts)this.pose(k,dt);this.sken.klar();this.boxStep(dt,run);this.funStep(dt,run);
  // travar
  for(const st of this.stacks){let far=true;for(const k of this.karts)if((k.x-st.x)**2+(k.z-st.z)**2<4900)far=false;if(!far)st.hit=1;else if(st.hit)this.resetStack(st)}
  if(run||this.karts.length){for(const k of this.karts){k.body.position.set(k.x,k.y+.75,k.z);k.body.quaternion.setFromEuler(0,k.h,0);const d=k.dir;k.body.velocity.set(Math.sin(d)*k.v,0,Math.cos(d)*k.v)}this.phys.step(1/60,dt,3)}
  for(const st of this.stacks)for(const{o,bd}of st.b){o.position.copy(bd.position);o.quaternion.copy(bd.quaternion);o.translateY(-.5)}
  const sm=this.W.smoke;if(sm&&(this.smT=(this.smT||0)-dt)<0){this.smT=.22;this.parts.add(sm[0]+R()*8-4,sm[1],sm[2]+R()*8-4,1.6+R(),5+R()*2.5,.8+R(),13,13+R()*7,.42,.30,.28,.55,3,-1.2);if(R()<.55)this.parts.add(sm[0]+R()*6-3,sm[1],sm[2]+R()*6-3,R()*14-7,15+R()*9,R()*14-7,2.6,1.3,4,1.1,.15,1,2,9)}
  this.parts.step(dt);this.spar.steg(this.time)}
 start(){this.state='race';this.raceT=0;for(const k of this.karts)if(k.in.b==0){}}
 drive(k,dt){
  const e=this.easy;if(k.cool>0)k.cool-=dt;for(const q of['boost','spin','shield','giant','fly','flat','bub'])k[q]=Math.max(0,k[q]-dt);
  let st=0,brake=0;const s=k.s+6+k.v*.42;let target,assist;
  if(k.ai||k.done){k.laneT-=dt;if(k.ai&&!k.done)st=Forare.drifta(this,k,dt);if(k.laneT<0&&!(k.ai&&!k.done&&Forare.spar(this,k))){k.laneT=1.2+R()*2.2;k.lane=cl(k.lane+(R()-.5)*5,-4.6,4.6);const ro=T.ROWS.find(r=>wrap(r-k.idx)<45&&wrap(r-k.idx)>8);if(ro!=null&&!k.item)k.lane=-4.8+3.2*Math.floor(R()*4);
     for(const q of this.stacks){const l=this.W.stacks[this.stacks.indexOf(q)];if(wrap(l.s-k.idx)<40)k.lane=l.lat>0?-3:3}}for(const j of this.jellies)if(wrap(j.s-k.idx)<35&&Math.abs(j.lat-k.lane)<1.6)k.lane+=k.lane>0?-3:3;
   const p=at(s,k.lane);target=Math.atan2(p.x-k.x,p.z-k.z);assist=4}
  else{st=k.in.r-k.in.l;brake=k.in.b;const p=at(s,cl(k.lat,-4.6,4.6));target=Math.atan2(p.x-k.x,p.z-k.z);const er=Math.abs(ang(target-k.dir));assist=e?3.1-1.0*Math.abs(k.steer):(er>1.2||Math.abs(k.lat)>8.2?2.2:st?0:.35)}
  // ratten vrids i jämn takt, så att ett kort tryck ger en liten sväng. Den rätas upp snabbare än den vrids ut
  if(k.ai||k.done)k.steer+=(st-k.steer)*Math.min(1,dt*9);
  else{const ut=st*k.steer>=0&&Math.abs(st)>Math.abs(k.steer),q=(ut?(e?3.4:5.5):(e?7:9))*dt;k.steer+=cl(st-k.steer,-q,q)}
  if(!e&&!k.done){const h=k.in.h&&k.spin<=0&&k.flat<=0,press=h&&!k.hop0;k.hop0=h;
   if(press&&k.fly<=0){if(!k.air){k.vy=6.2;k.y+=.05;k.air=true;k.hopAir=true;if(!k.ai)sfx.hop()}else if(!k.hopAir&&!k.trick&&k.y-ground(k.s,k.lat)>.35){k.trick=1;k.tyaw=0;if(!k.ai)sfx.trick();this.say(k,'glad')}}
   if(h&&Math.abs(st)>.25)k.want=Math.sign(st);if(!h)k.want=0;if(h&&!k.air&&!k.drift&&k.want&&k.v>11){k.drift=k.want;k.dt=0;k.dl=0;k.dw=Math.abs(k.slip||0)<.6?0:.3}
   if(k.drift&&(!h||k.v<9||k.spin>0||k.flat>0))this.slapp(k,!h);this.ladda(k,dt,st)}
  // Lätt: ingen extra knapp. Håller man svängen genom en kurva börjar bilen sladda själv, och boosten kommer när man släpper eller när kurvan tar slut
  else if(e&&!k.ai&&!k.done){const sg=Math.abs(st)>.45?Math.sign(st):0,q=(T.CV[wrap(k.idx+3)]+T.CV[wrap(k.idx+8)]+T.CV[wrap(k.idx+13)])/3*k.v;k.hall=sg&&sg===k.hd?k.hall+dt:0;k.hd=sg;k.vila=Math.max(0,k.vila-dt);
   if(k.drift){k.ute=q*k.drift<.13?k.ute+dt:0;const slut=k.v<9||k.spin>0||k.flat>0;if(slut||sg!==k.drift||k.ute>.25)this.slapp(k,!slut)}
   else if(k.hall>.22&&!k.air&&!k.vila&&k.v>12&&!(k.spin+k.flat+k.fly+k.bub)&&q*sg>.27&&Math.abs(k.lat)<7){k.drift=sg;k.dt=k.dl=k.ute=0;k.dw=k.v>0?Math.max(0,q*sg*.8):0;k.sq=Math.max(k.sq,.45)}
   this.ladda(k,dt,st)}
  else k.drift=k.dl=0;
  const err=ang(target-k.h);
  // fart
  let vm=e?21.5:26.5;if(k.ai){let best=-1e9;for(const o of this.karts)if(!o.ai)best=Math.max(best,o.prog);const gap=(k.prog-best)*DS;vm*=Forare.fart(this,k)*this.lvl*(best<-1e8?1:Forare.band(this,gap))}
  else if(e){let first=-1e9;for(const o of this.karts)first=Math.max(first,o.prog);const gap=(first-k.prog)*DS;if(gap>30)vm*=gap>90?1.13:1.07}
  if(k.done)vm*=.62;if(Math.abs(k.lat)>7.6&&k.boost<=0&&!k.air&&k.giant<=0)vm*=e?.80:.62;if(k.boost>0)vm*=DBOOST[k.bl][1];else k.bl=0;if(brake)vm=-5;if(k.fly>0)vm*=1.18;if(k.giant>0)vm*=1.14;if(k.flat>0)vm*=.45;if(k.bub>0)vm*=.55;if(k.spin>0)vm*=.18;
  vm*=1-Math.min(.12,Math.abs(k.steer)*.05+(k.drift?0:Math.abs(k.slip||0)*.25));
  k.v+=cl(vm-k.v,-dt*(brake?26:k.spin>0?34:11),dt*(k.boost>0?34:k.v<8?13:8.5));
  // styrning
  if((!k.air||e||k.fly>0)&&!(k.drift&&!k.air)&&!(k.rec>0)){const f=cl(k.v/9,-.6,1);let rate=-k.steer*(e?1.4-.25*cl((k.v-12)/10,0,1):1.75-.2*cl((k.v-20)/12,0,1))*f;
   // på Lätt tar svängen mjukt slut när bilen är på väg ut över kanten
   if(e&&k.steer*k.lat>0)rate*=cl((7.4-Math.abs(k.lat))/3.2,.12,1);let as=err*assist;if(e&&st&&Math.abs(err)>.75)as*=2.6;k.h+=(rate+cl(as,-2.2,2.2)*Math.abs(f))*dt}
  if(k.drift&&!k.air){const d=k.drift,cv=(T.CV[wrap(k.idx+4)]+T.CV[wrap(k.idx+9)]+T.CV[wrap(k.idx+15)])/3,need=k.v*cv*d,s2=k.steer*d;
   // spaken väljer vinkel mot vägen: neutral följer kurvan, inåt skär in, utåt pressar bilen mot ytterkanten medan den fortsätter sladda
   const outE=-k.lat*d,oa=d*ang(k.dir-at(k.s,0).h),room=q=>cl(q/2.5,-.5,1);let tg=s2>0?-.30*s2:-s2*.26;if(tg>=0)tg=Math.min(tg+(s2<0?0:.0),.26*room((e?5.4:6.6)-outE));if(s2===0||Math.abs(s2)<.15)tg=cl((2.2-outE)*.045,-.22,.04);if(tg<0)tg=Math.max(tg,-.30*Math.max(0,room((e?4.3:5.8)+outE)));
   /* på Lätt håller vägen alltid i sladden, så att den inte bär ut i gräset */const A=e?1:cl((need-.06)/.30,0,1),hold=need+(oa-tg)*3.4,free=s2>0?.30+s2*.75:.30+s2*.42;let w=cl(hold*A+free*(1-A),-.5,2.6);
   k.dw+=(w-k.dw)*Math.min(1,dt*11);k.dir-=k.dw*d*dt;const vis=.46+.17*s2;const cur=ang(k.h-k.dir);k.h=k.dir+cur+(-d*vis-cur)*Math.min(1,dt*6.5);k.slip=ang(k.h-k.dir)}
  else if(k.rec>0){k.rec-=dt;k.h+=ang(k.dir-k.h)*Math.min(1,dt*9);k.slip=ang(k.h-k.dir)}
  else {k.slip=ang(k.h-k.dir);k.dir+=k.slip*Math.min(1,dt*(k.boost>0?7:e?8:5.2));}
  k.x+=Math.sin(k.dir)*k.v*dt;k.z+=Math.cos(k.dir)*k.v*dt;this.place(k,dt,true);
  if(k.item){k.itemT+=dt;if(k.ai&&!k.done){const w=Forare.vass(this);if(w>0){const b=Forare.pryl(this,k,dt);if(b!==undefined)this.use(k,!!b)}else if((k.aiT-=dt)<0){this.use(k);k.aiT=3+R()*5}}}
  for(const s of T.PADS){const d=(k.s-s+N)%N;if((d<3.3||d>N-3.3)&&Math.abs(k.lat-(s%2?2.6:-2.6))<2.6&&k.boost<.9&&!k.air){k.boost=1.25;k.bl=0;if(!k.ai)sfx.boost()}}}
 // en datorstyrd bils ljud hörs bara när den är nära
 hors(k,f){const q=this.snd(k);if(q.g>.05)f(q)}
 // driften laddas: tre nivåer, snabbare om man styr in i kurvan
 ladda(k,dt,st){if(!k.drift||k.air)return;const q=st*k.drift,L=LADD[this.easy?1:0];k.dt+=dt*(this.easy?1:q>.2?1.6:q<-.2?1:1.3);const l=k.dt>L[2]?3:k.dt>L[1]?2:k.dt>L[0]?1:0;if(l>k.dl){k.dl=l;this.hors(k,q=>sfx.spark(l,q));if(l>2)this.say(k,'glad')}}
 // driften släpps, och boosten beror på hur länge den laddades
 slapp(k,ok){const l=k.dl;if(ok&&l){k.boost=Math.max(k.boost,DBOOST[l][0]*(this.easy?.8:1));k.bl=Math.max(k.bl,l);this.hors(k,q=>sfx.drift(l,q));if(l==2)this.say(k,'glad',.1)}k.drift=k.dl=0;k.want=0;k.rec=.45;k.vila=.5;k.hall=0}
 // läge längs banan, kanter, mark och hopp
 place(k,dt,own){const o=locate(k.x,k.z,k.idx,this._l||(this._l={}));let ds=o.s-k.s;if(ds>N/2)ds-=N;if(ds<-N/2)ds+=N;k.idx=o.i;k.s=o.s;k.lat=o.lat;
  if(own){k.prog+=ds;const lap=Math.floor(k.prog/N)+1;if(lap>k.lap){k.lap=lap;if(lap>1)this.onEvent('lap',k);if(lap>this.laps&&!k.done){k.done=this.raceT;this.finish(k);this.send({t:'fin',k:k.i,at:k.done})}}
   const mx=T.latMax(o.i);if(Math.abs(o.lat)>mx){const sg=Math.sign(o.lat),p=at(o.s,sg*mx);k.x=p.x;k.z=p.z;k.lat=sg*mx;const into=-sg*ang(k.dir-p.h);if(into>0){const f=ang(k.dir-p.h);k.dir-=f*Math.min(1,dt*14);k.h-=ang(k.h-p.h)*Math.min(1,dt*6);if(into>.3&&k.cool<=0){k.v*=.86;k.drift=k.dl=0;k.cool=.5;if(!k.ai)sfx.thud(.6);for(let i=0;i<8;i++)this.parts.add(k.x-p.tz*sg,k.y+.4,k.z+p.tx*sg,R()*4-2,R()*3,R()*4-2,.5,.5,.55,.45,.34,.5,0,2)}else k.v*=1-dt*.5}}
   const g=ground(k.s,k.lat);if(k.fly>0||k.bub>0){const ty=g+(k.fly>0?3.3:1.9)+Math.sin(this.time*3)*.18;k.vy+=((ty-k.y)*9-k.vy*4.5)*dt+this.G*dt}k.vy-=this.G*dt;let ny=k.y+k.vy*dt;if(ny<=g){if(k.air&&k.vy<-4){k.sq=Math.min(1,-k.vy/12);if(!k.ai)sfx.land();for(let i=0;i<10;i++)this.parts.add(k.x+R()*2-1,g+.2,k.z+R()*2-1,R()*5-2.5,R()*1.5,R()*5-2.5,.6,.7,.7,.66,.6,.4,0,0)}const up=(g-k.y)/Math.max(dt,.001);k.y=g;k.vy=cl(up,-9,8.5);k.air=false;k.hopAir=false;if(k.trick){k.trick=0;k.boost=Math.max(k.boost,1.1);if(!k.ai)sfx.boost()}}else{k.y=ny;k.air=ny>g+.18}}}
 remote(k,dt){const n=k.net;if(!n)return;n.age+=dt;const a=Math.min(n.age,.25),tx=n.x+Math.sin(n.dir)*n.v*a,tz=n.z+Math.cos(n.dir)*n.v*a,f=1-Math.exp(-dt*14);if((k.x-tx)**2+(k.z-tz)**2>400){k.x=tx;k.z=tz;k.y=n.y;k.idx=-1;k.idx=locate(tx,tz,-1).i}
  k.x+=(tx-k.x)*f;k.z+=(tz-k.z)*f;k.y+=(n.y-k.y)*f;k.h+=ang(n.h-k.h)*f;k.dir=n.dir;k.slip=ang(k.h-k.dir);k.v=n.v;k.steer=n.st;k.prog=n.prog;k.lap=n.lap;k.air=!!(n.fl&1);k.giant=n.fl&8?.3:0;k.fly=n.fl&16?.3:0;k.bub=n.fl&1024?.3:0;k.flat=n.fl&32?.3:0;{const d=n.fl>>6&7;k.drift=d?(k.slip>0?-1:1):0;k.dl=d?d-1:0;k.trick=n.fl&512?1:0}k.item=n.it>=0?ITEMS[n.it]||null:null;k.boost=n.fl&2?.2:0;k.bl=n.fl>>11&3;k.shield=n.fl&4?.3:0;k.spin=n.spin;this.place(k,dt,false)}
 snap(){const r=v=>Math.round(v*100)/100;return this.karts.filter(k=>this.local(k)).map(k=>[k.i,r(k.x),r(k.y),r(k.z),r(k.h),r(k.dir),r(k.v),r(k.steer),r(k.prog),k.lap,r(k.spin),(k.air?1:0)|(k.boost>0?2:0)|(k.shield>0?4:0)|(k.giant>0?8:0)|(k.fly>0?16:0)|(k.flat>0?32:0)|((k.drift?k.dl+1:0)<<6)|(k.trick?512:0)|(k.bub>0?1024:0)|(k.boost>0?k.bl<<11:0),k.item?ITEMS.indexOf(k.item):-1])}
 applySnap(l,from){for(const a of l){const k=this.karts[a[0]];if(!k||this.local(k)||a.some(v=>!Number.isFinite(v))||!k.ai&&k.owner!==from)continue;k.net={x:a[1],y:a[2],z:a[3],h:a[4],dir:a[5],v:a[6],st:a[7],prog:a[8],lap:a[9],spin:a[10],fl:a[11],it:a[12],age:0}}}
 collide(){for(let i=0;i<this.karts.length;i++)for(let j=i+1;j<this.karts.length;j++){const a=this.karts[i],b=this.karts[j];if(Math.abs(a.y-b.y)>1.5)continue;let dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01;const m=1.175*(a.big+b.big);if(d>=m)continue;if(a.giant>0!=b.giant>0){const q=a.giant>0?b:a;if(this.local(q))this.hit(q,'flat')}dx/=d;dz/=d;const p=(m-d)/2;const rel=(Math.sin(a.dir)*a.v-Math.sin(b.dir)*b.v)*dx+(Math.cos(a.dir)*a.v-Math.cos(b.dir)*b.v)*dz;
   for(const[k,sg]of[[a,-1],[b,1]])if(this.local(k)){k.x+=dx*p*sg;k.z+=dz*p*sg;const sd=(-Math.cos(k.dir)*dx+Math.sin(k.dir)*dz)*sg;k.dir-=sd*cl(rel,0,6)*.02;const fw=(Math.sin(k.dir)*dx+Math.cos(k.dir)*dz)*sg;k.v+=fw*cl(rel,0,8)*.35}
   if(rel>3&&a.cool<=0&&b.cool<=0){a.cool=b.cool=.35;const n=Math.max(this.near(a),this.near(b));if(n>.3)sfx.thud(.7*n);this.parts.burst((a.x+b.x)/2,a.y+.6,(a.z+b.z)/2,6,5,[[1,.85,.4]],.18,2,6)}}}
 boxStep(dt,run){for(const[i,b]of this.boxes.entries()){if(b.t>0){b.t-=dt;b.o.visible=b.t<=0;b.pop=0;if(b.t>0)continue}b.o.visible=true;const t=this.time+b.ph;b.o.position.set(b.x,b.y+Math.sin(t*2.1)*.14,b.z);b.o.rotation.set(Math.sin(t*1.3)*.07,t*.8,Math.cos(t*1.1)*.07);b.pop=Math.min(1,(b.pop??1)+dt*4);b.o.scale.setScalar(.92*(1-(1-b.pop)**3));
   if(run)for(const k of this.karts)if(this.local(k)&&!k.done&&(k.x-b.x)**2+(k.z-b.z)**2<3.6&&Math.abs(k.y-b.y)<(k.fly>0?3.6:2.4)){this.take(i);this.send({t:'box',i});if(!k.item){k.item=pickItem(this.order().indexOf(k),this.karts.length);k.itemT=0}if(!k.ai){sfx.pick();this.onEvent('item',k)}break}}}
 take(i){const b=this.boxes[i];if(!b||b.t>0)return;b.t=BOX_BACK;b.o.visible=false;this.parts.burst(b.x,b.y+.5,b.z,26,8,[[.55,.36,.19],[.62,.42,.24],[.7,.03,.05],[.8,.06,.08]],.34)}
 use(k,bak=false){if(!k.item||k.spin>0||this.state=='grid')return;const ty=k.item;k.item=null;const m={t:'use',k:k.i,ty,x:k.x,y:k.y,z:k.z,dir:k.dir,s:k.s,lat:k.lat,id:k.i*1000+Math.floor(R()*999)};if(bak&&SKOTT.includes(ty))m.b=1;const w=m.b?-1:1,nara=max=>this.karts.filter(o=>o!==k&&!o.done&&(o.prog-k.prog)*w>0&&(o.prog-k.prog)*w*DS<max).sort((p,q)=>(p.prog-q.prog)*w);
  if(ty=='snowball'){const a=nara(90)[0];m.tg=a?a.i:-1}
  if(ty=='pie'||ty=='fireworks'){const l=nara(95).map(o=>o.i);m.tg=ty=='pie'?l[0]??-1:[0,1,2].map(i=>l.length?l[i%l.length]:-1)}
  this.used(m);this.send(m);this.onEvent('item',k)}
 used(m){const k=this.karts[m.k];if(!k||!ITEMS.includes(m.ty))return;const w=m.b?-1:1;const n=k.ai||k.owner!==this.myId?this.near(k):1,T0=m.ty,loud=n>.3,so=this.snd(k);this.say(k,T0=='rocket'||T0=='giant'||T0=='balloon'?'glad':T0=='shield'?'hej':'kasta',.04);
  if(T0=='rocket'){k.boost=2.3;k.bl=0;loud&&sfx.boost(so)}else if(T0=='shield'){k.shield=7;loud&&sfx.shield(so)}
  else if(T0=='giant'){k.giant=6.5;k.flat=0;loud&&sfx.grow(so);this.parts.burst(m.x,m.y+1,m.z,26,6,[[.85,.3,1],[1,.8,1],[1,.8,.2]],.34,2,-1)}
  else if(T0=='balloon'){k.fly=5.5;loud&&sfx.balloon(so)}
  else if(T0=='horn'){loud&&sfx.mega(so);const o=new THREE.Mesh(this.ringG||(this.ringG=new THREE.TorusGeometry(1,.09,10,64)),new THREE.MeshBasicMaterial({color:new THREE.Color(3,1.9,.35),transparent:true,opacity:.9,depthWrite:false}));o.rotation.x=Math.PI/2;this.scene.add(o);this.rings.push({o,x:m.x,y:m.y+.7,z:m.z,t:0});
   for(const q of this.karts)if(q!==k&&this.local(q)&&(q.x-m.x)**2+(q.z-m.z)**2<17*17)this.hit(q,'horn')}
  else if(T0=='pie')this.shoot(m,'pie','pie',m.lat,m.tg,0,loud&&sfx.toss(so));
  else if(T0=='bubbles'){loud&&sfx.bubble(so);for(let i=0;i<3;i++)this.shoot(m,'bubble','bubble',m.lat+(i-1)*1.5,-1,i*.10,0,(i-1)*1.3)}
  else if(T0=='fireworks')for(let i=0;i<3;i++)this.shoot(m,'fw','fw'+i,m.lat+(i-1)*1.1,Array.isArray(m.tg)?m.tg[i]??-1:-1,i*.22,0,(i-1)*2.2,i);
  else if(T0=='snowball'||T0=='tornado'){const o=T0=='snowball'?this.M.make('snowball'):tornadoMesh();o.scale.setScalar(T0=='snowball'?1.15:1);this.scene.add(o);const f=(T0=='snowball'?2.6:5)*w;this.shots.push({o,w,ty:T0,x:m.x+Math.sin(m.dir)*f,z:m.z+Math.cos(m.dir)*f,s:m.s+f,lat:m.lat,y:m.y+.6,by:m.k,tg:m.tg??-1,life:T0=='snowball'?4.5:8,hit:new Set()});loud&&(T0=='snowball'?sfx.toss(so):sfx.wind(so))}
  else{ // släpps bakåt: flyger i en båge upp ur bilen och landar på vägen bakom
   const c=T0=='chicken'?6:1;for(let i=0;i<c;i++){const o=this.M.make(T0);this.scene.add(o);const lat=cl(m.lat+(c>1?(i-2.5)*1.9:0),-6,6),s1=m.s+(c>1?3+((i*37)%5)*.9:4.5);const p=at(s1,lat);this.jellies.push({o,kind:T0,id:m.id*10+i,x0:m.x,y0:m.y+1.5,z0:m.z,x:p.x,z:p.z,y:ground(((s1%N)+N)%N,lat),s:((s1%N)+N)%N,lat,lat0:lat,s0:s1,by:m.k,t:-.62-i*.07,seed:(m.id%97)+i*1.7})}
   while(this.jellies.length>34)this.scene.remove(this.jellies.shift().o);if(loud)T0=='chicken'?sfx.cluck(so):sfx.plop(so);k.drop=this.jellies[this.jellies.length-(c>1?4:1)];this.onEvent('drop',k)}
  if(m.b){k.drop=this.shots[this.shots.length-1];this.onEvent('drop',k)}}
 // ett skott framåt. drift = hur det glider i sidled om det inte har något mål
 shoot(m,ty,mesh,lat,tg,wait=0,_,drift=0,c=0){const o=this.M.make(mesh);o.visible=false;this.scene.add(o);this.shots.push({o,w:m.b?-1:1,ty,x:m.x,z:m.z,y:m.y+.8,s:m.s+(m.b?-2.8:2.8),lat,by:m.k,tg:tg??-1,life:SHOT[ty].l,wait,drift,c,hit:new Set()})}
 // stjärnor och måltavlor: den dator som styr bilen eller skottet avgör träffen och berättar för de andra
 funStep(dt,run){const t=this.time;this.stars.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.k=0}else q.k=Math.min(1,q.k+dt*4);D.position.set(q.x,q.y+Math.sin(t*2.4+q.s*.3)*.12,q.z);D.rotation.set(0,t*2.2+q.s*.12,0);D.scale.setScalar(Math.max(.001,q.k));D.updateMatrix();this.starM.setMatrixAt(i,D.matrix);
   if(run&&q.t<=0)for(const k of this.karts)if(!k.ai&&!k.done&&this.local(k)&&(k.x-q.x)**2+(k.z-q.z)**2<4.4*k.big&&Math.abs(k.y+.8-q.y)<(k.fly>0?4.2:2.6)){this.star(i,k);this.send({t:'star',i,k:k.i});break}});this.starM.instanceMatrix.needsUpdate=true;
  this.targets.forEach((q,i)=>{if(q.t>0){q.t-=dt;q.k=0;q.o.visible=q.t<=0;return}q.o.visible=true;q.k=Math.min(1,q.k+dt*2.5);q.lat=Math.sin(t*.55+q.ph)*4.2;const p=at(q.s,q.lat);q.x=p.x;q.z=p.z;q.y=p.y+2.35+Math.sin(t*1.6+q.ph)*.22;q.o.position.set(q.x,q.y,q.z);q.o.rotation.set(0,p.h+Math.PI/2+Math.sin(t*.9+q.ph)*.25,Math.sin(t*1.3+q.ph)*.09,'YXZ');q.o.scale.setScalar(1-(1-q.k)**3||.01);
   if(run)for(const k of this.karts)if(!k.ai&&!k.done&&this.local(k)&&(k.x-q.x)**2+(k.z-q.z)**2<4.2*k.big&&Math.abs(k.y+1-q.y)<2.6){this.pop(i,k);this.send({t:'pop',i,k:k.i});break}})}
 star(i,k,n=1){if(i>=0){const q=this.stars[i];if(!q||q.t>0)return;q.t=7;this.parts.burst(q.x,q.y,q.z,9,4,[[2.6,1.7,.3],[3,2.6,1.2]],.18,2,3)}if(!k)return;const a=k.stars;k.stars+=n;if(!k.ai&&k.owner===this.myId){k.combo=this.time-(k.comboT||-9)<1.3?Math.min(12,(k.combo||0)+1):0;k.comboT=this.time;sfx.star(k.combo);if((k.stars/10|0)>(a/10|0)){k.boost=Math.max(k.boost,1.5);sfx.boost();this.say(k,'glad',.05);this.onEvent('tio',k)}this.onEvent('star',k,n)}}
 // en träff på en motståndare ger två stjärnor
 credit(k){if(!k||k.ai||k.done||!this.local(k))return;this.star(-1,k,2);this.send({t:'star',i:-1,k:k.i,n:2});this.onEvent('hit',k)}
 pop(i,k){const q=this.targets[i];if(!q||q.t>0)return;q.t=5;q.k=0;q.o.visible=false;this.parts.burst(q.x,q.y,q.z,46,9,CONF,.30,1,5);this.parts.burst(q.x,q.y,q.z,16,6,[[2.8,1.9,.4]],.30,2,3);if(k){const o=this.snd(k);if(o.g>.1)sfx.pop(o);this.star(-1,k,3)}}
 hit(k,kind){if(k.spin>0||k.bub>0||k.done||k.giant>0||k.fly>0&&kind!='horn'||k.flat>0)return;if(k.shield>0){k.shield=0;this.puff(k,'sh');return}const me=!k.ai;k.boost=0;k.traff=this.time;if(me)this.onEvent('aj',k);this.say(k,'aj',.08);
  if(kind=='pie'){k.spin=this.easy?.4:.7;k.v*=.7;me&&sfx.splat();if(me)this.onEvent('splat',k)}else if(kind=='bubble'){k.bub=this.easy?1.5:2.1;k.air=true;k.y+=.06;me&&sfx.bubble()}else if(kind=='fw'){k.vy=5.5;k.y+=.1;k.air=true;k.v*=.7;k.spin=.45;me&&sfx.bang()}
  else if(kind=='snow'){k.spin=this.easy?.8:1.15;me&&sfx.hit()}else if(kind=='flat'){k.flat=1.9;me&&sfx.squash()}else if(kind=='torn'){k.vy=12.5;k.y+=.1;k.air=true;k.v*=.55;k.spin=1.25;me&&sfx.wind()}
  else if(kind=='horn'){k.fly=0;k.vy=7;k.y+=.1;k.air=true;k.v*=.45;k.spin=.7;me&&sfx.boing()}else if(kind=='chicken'){k.v*=.6;k.spin=.35;me&&sfx.cluck()}else{k.vy=8.5;k.y+=.1;k.air=true;k.v*=.62;k.spin=.45;me&&sfx.boing()}
  this.puff(k,kind);this.send({t:'hit',k:k.i,kind})}
 puff(k,kind){const C={snow:[[.95,.97,1],[.82,.9,1]],sh:[[.5,.85,1],[.8,.95,1]],chicken:[[1,.98,.93],[1,1,1],[1,.9,.7]],flat:[[1,.85,.3],[1,1,1]],torn:[[.8,.84,.9],[.6,.65,.7]],horn:[[1,.8,.2],[1,1,.8]],pie:[[1,.96,.88],[1,.9,.78],[.85,.08,.12]],bubble:[[.6,.9,1],[1,.75,1],[.8,1,.9]],fw:RAIN}[kind]||[[.25,.85,.2],[.5,1,.4]];this.parts.burst(k.x,k.y+1,k.z,kind=='snow'||kind=='chicken'?34:20,7,C,kind=='chicken'?.24:.38,kind=='snow'||kind=='torn'?0:1,kind=='chicken'?2.2:7)}
 shotsStep(dt){this.shots=this.shots.filter(s=>{const tor=s.ty=='tornado',Q=SHOT[s.ty],own=this.karts[s.by],mine=own&&this.local(own);if(s.wait>0){s.wait-=dt;if(s.wait<=0&&s.ty=='fw')sfx.whiz(this.snd(own));return true}s.o.visible=true;s.life-=dt;s.s+=(s.w<0?-Q.v*.5:Q.v)*dt/DS;const t=this.karts[s.tg];if(t)s.lat+=cl(t.lat-s.lat,-9*dt,9*dt);
   // utan bil att sikta på söker skottet närmaste måltavla
   if(!tor&&!t){let b=60,g=null;for(const q of this.targets){const d=wrap(Math.round((q.s-s.s)*s.w))*DS;if(q.t<=0&&d<b){b=d;g=q}}if(g)s.lat+=cl(g.lat-s.lat,-8*dt,8*dt);else if(s.drift)s.lat=cl(s.lat+s.drift*dt,-6.5,6.5)}
   if(mine&&!own.ai)for(const[i,q]of this.targets.entries())if(q.t<=0&&(q.x-s.x)**2+(q.z-s.z)**2<5&&Math.abs(q.y-s.y)<3.4){this.pop(i,own);this.send({t:'pop',i,k:own.i});if(!tor){this.scene.remove(s.o);return false}}if(tor){let q=null,b=60;for(const k of this.karts){const d=((k.prog*DS-(s.s0??(s.s0=s.s,s.p0=this.karts[s.by].prog,s.s0),s.p0+s.s-s.s0)*DS))*s.w;if(k.i!==s.by&&!s.hit.has(k.i)&&d>-2&&d<b){b=d;q=k}}const w=q?q.lat:Math.sin(this.time*1.6)*3.5;s.lat+=cl(w-s.lat,-5*dt,5*dt)}
   const p=at(s.s,s.lat);s.x=p.x;s.z=p.z;s.y=ground(((s.s%N)+N)%N,s.lat)+Q.y;s.o.position.set(s.x,s.y,s.z);
   if(tor){s.o.userData.m.uniforms.t.value=this.time;s.o.rotation.y=this.time*3;const g=Math.min(1,(8-s.life)*2.5,s.life*2);s.o.scale.setScalar(Math.max(.01,g));if(R()<dt*34){const a=R()*6.28;this.parts.add(s.x+Math.cos(a)*1.3,s.y+.2,s.z+Math.sin(a)*1.3,-Math.sin(a)*5,3+R()*4,Math.cos(a)*5,.9,.55,.62,.58,.52,.45,0,-1)}}
   else if(s.ty=='pie'){s.o.rotation.set(.5,p.h+this.time*9,0,'YXZ');s.o.scale.setScalar(1.35);if(R()<dt*30)this.parts.add(s.x,s.y,s.z,R()*2-1,R(),R()*2-1,.5,.22,1,.96,.88,.9,0,4)}
   else if(s.ty=='bubble'){const g=Math.min(1,(Q.l-s.life)*4),w=Math.sin(this.time*6+s.drift*3)*.07;s.y+=Math.sin(this.time*3+s.drift)*.3;s.o.position.y=s.y;s.o.scale.set(g*(1+w),g*(1-w),g*(1+w))}
   else if(s.ty=='fw'){s.o.rotation.set(0,p.h+(s.w<0?Math.PI:0),this.time*8,'YXZ');s.o.scale.setScalar(1.6);for(let i=0;i<2;i++)this.parts.add(s.x,s.y,s.z,R()*3-1.5,R()*2,R()*3-1.5,.55,.24,...RAIN[(s.c*2+i)%6],1,2,3)}
   else{s.o.rotation.set(this.time*14*s.w,p.h,0,'YXZ');this.parts.add(s.x,s.y,s.z,0,.4,0,.5,.55,.93,.96,1,.4,0,0)}
   for(const k of this.karts)if(k.i!==s.by&&!s.hit.has(k.i)&&(k.x-s.x)**2+(k.z-s.z)**2<Q.r*(tor?1:k.big)&&Math.abs(k.y-s.y)<(tor?3:2.4)){s.hit.add(k.i);const kd={tornado:'torn',snowball:'snow'}[s.ty]||s.ty;if(!tor)this.puff(k,kd);if(s.ty=='fw')this.sky(s);if(this.local(k))this.hit(k,kd);if(mine)this.credit(own);if(!tor){this.scene.remove(s.o);return false}}
   if(s.life<0){if(s.ty=='fw')this.sky(s);if(s.ty=='bubble')this.puff({x:s.x,y:s.y-1,z:s.z},'bubble');this.scene.remove(s.o);return false}return true});
  this.rings=(this.rings||[]).filter(r=>{r.t+=dt;const k=r.t/.55,q=1+k*16;r.o.position.set(r.x,r.y,r.z);r.o.scale.set(q,q,q*.35);r.o.material.opacity=Math.max(0,1-k);if(k>=1){this.scene.remove(r.o);r.o.material.dispose();return false}return true});
  this.jellies=this.jellies.filter(j=>{j.t+=dt;const ch=j.kind=='chicken';
   if(j.t<0){const u=cl(1+j.t/.62,0,1);j.o.visible=u>0;j.o.position.set(j.x0+(j.x-j.x0)*u,j.y0+(j.y-j.y0)*u+Math.sin(u*Math.PI)*(ch?1.0:.75),j.z0+(j.z-j.z0)*u);j.o.scale.setScalar((ch?1.05:1.35)*(.45+.55*u*u));j.o.rotation.set(u*6.28*(ch?1:.6),at(j.s).h+Math.PI,0,'YXZ');if(j.t+dt>=0){if(!ch)this.parts.burst(j.x,j.y+.2,j.z,10,4,[[.4,1,.35]],.22,1,8);j.land=0}return true}
   const p0=at(j.s,j.lat);if(ch){const q=j.t+j.seed;j.lat=cl(j.lat0+Math.sin(q*1.3)*2.2+Math.sin(q*.47)*1.2,-6.4,6.4);j.s=((j.s0+Math.sin(q*.9)*1.6)%N+N)%N;const p=at(j.s,j.lat);const dx=p.x-j.x,dz=p.z-j.z;j.x=p.x;j.z=p.z;j.y=ground(j.s,j.lat);const st=this.time*17+j.seed;j.o.position.set(j.x,j.y+Math.abs(Math.sin(st))*.16,j.z);if(dt)j.o.rotation.set(Math.sin(st*.5)*.10,Math.atan2(dx,dz),Math.sin(st)*.13,'YXZ');j.o.scale.setScalar(1.05);if(j.t>16){this.scene.remove(j.o);return false}}
   else{j.land+=dt;const w=Math.exp(-j.land*4)*Math.cos(j.land*22)*.45,q=1+Math.sin(j.t*5)*.05-w;j.o.position.set(j.x,j.y,j.z);j.o.scale.set(1.35/Math.sqrt(q),1.35*q,1.35/Math.sqrt(q));j.o.rotation.set(0,p0.h+Math.PI,0)}
   for(const k of this.karts)if((k.i!==j.by||j.t>1.2)&&(k.x-j.x)**2+(k.z-j.z)**2<(ch?2.6:3.2)*k.big&&k.y-j.y<1.2&&this.local(k)){if(k.giant>0)this.puff(k,j.kind);this.hit(k,j.kind);if(k.i!==j.by)this.credit(this.karts[j.by]);this.send({t:'jx',id:j.id});this.scene.remove(j.o);return false}return true})}
 // fyrverkeriet slår ut som en färgad boll i luften
 sky(s){const c=RAIN[s.c*2%6],d=RAIN[(s.c*2+1)%6];for(let i=0;i<70;i++){const u=R()*2-1,a=R()*6.283,q=Math.sqrt(1-u*u),v=9+R()*3,k=i%3?c:d;this.parts.add(s.x,s.y+2.2,s.z,Math.cos(a)*q*v,u*v+3,Math.sin(a)*q*v,.9+R()*.6,.34,...k,1,2,5)}const n=this.near(s);if(n>.05)sfx.bang({g:n})}
 onNet(m){if(m.t=='star'){this.star(m.i,this.karts[m.k],m.n===2?2:1);return}if(m.t=='pop'){this.pop(m.i,this.karts[m.k]);return}if(m.t=='s')this.applySnap(m.k,m.from);else if(m.t=='box')this.take(m.i);else if(m.t=='use')this.used(m);else if(m.t=='hit'){const k=this.karts[m.k];if(k&&!this.local(k)){this.puff(k,m.kind);this.say(k,'aj',.08)}}
  else if(m.t=='jx')this.jellies=this.jellies.filter(j=>j.id!==m.id||(this.scene.remove(j.o),false));else if(m.t=='fin'){const k=this.karts[m.k];if(k&&!k.done){k.done=m.at;this.finish(k)}}}
 finish(k){k.place=this.karts.filter(o=>o.done&&o!==k).length+1;for(let i=0;i<5;i++)this.parts.burst(k.x+R()*8-4,k.y+4+R()*3,k.z+R()*8-4,24,9,CONF,.26,1,4);if(k.place<4)this.say(k,'vinst',.25);sfx.cheer(this.snd(k));this.onEvent('done',k)}
 // utseende: lutning, fjädring, hjul, förarens rörelser, damm
 pose(k,dt){const v=k.v3,g=v.g;const sh=Math.sin(k.h),ch=Math.cos(k.h);let pit=0,rol=0;if(!k.air){const a=ground(k.s,k.lat),b=ground((k.s+1.2/DS)%N,k.lat);pit=cl(Math.atan2(b-a,1.2),-.4,.4)}else pit=cl(k.vy*.035,-.3,.35);
  k.pitch+=(pit-k.pitch)*Math.min(1,dt*9||1);const acc=dt?cl((k.v-(k.pv||0))/dt,-20,20):0;k.pv=k.v;k.tilt+=((k.steer*.085*cl(k.v/15,0,1)-(k.slip||0)*.25)-k.tilt)*Math.min(1,dt*7);k.nose=(k.nose||0)+(-acc*.0042-(k.nose||0))*Math.min(1,dt*6);k.sq*=1-Math.min(1,dt*7);k.wheel+=k.v*dt/.35;
  const jit=Math.abs(k.lat)>7.6&&!k.air?Math.sin(this.time*47+k.i)*.02*cl(k.v/15,0,1):Math.sin(this.time*60+k.i*2)*.003;if(k.spin>0)k.yaw+=dt*11;else if(k.trick)k.yaw+=dt*9.5;else k.yaw+=ang(-k.yaw)*Math.min(1,dt*10);
  if(v.mc){k.lean=(k.lean||0)+(cl(k.steer*.46+(k.slip||0)*-.5,-.62,.62)*cl(k.v/10,0,1)-(k.lean||0))*Math.min(1,dt*7);const wh=k.trick?.5:k.boost>0&&!k.air?.34:k.done?.28+.1*Math.sin(this.time*3):0;k.whe=(k.whe||0)+(wh-(k.whe||0))*Math.min(1,dt*6)}
  g.position.set(k.x,k.y,k.z);g.rotation.set(-k.pitch,k.h+k.yaw,0,'YXZ');v.body.rotation.set(k.nose,0,k.tilt);v.body.position.y=jit-k.sq*.12;v.steer.rotation.z=-k.steer*1.1;
  if(v.mc){v.body.rotation.set(k.nose*1.6-k.whe,0,k.lean);v.body.position.y=jit-k.sq*.08+Math.sin(k.whe)*.80;v.turn.rotation.y=-k.steer*.34;for(const w of v.spin)w.rotation.x=k.wheel*.84}
  v.wheels.forEach((w,i)=>{w.rotation.set(0,i<2?-k.steer*.42:0,0);w.children[0].rotation.x=k.wheel});
  if(v.cat){v.cat.drive(this.time,dt||.001,k.steer,k.v,k.boost>0,!!k.done,k.air);const w=Math.min(.75,k.v*.022);v.cat.wind(-sh*w,.05,-ch*w)}
  const L=CAST[k.char].id=='L';v.drv.rotation.z=v.mc?k.steer*.06:-k.steer*.10-k.tilt*.5;v.drv.rotation.x=k.boost>0?(v.mc?.12:-.10):0;const F=v.head.userData.fig;if(F){const f=F;if(!L){const p=f.plus;p.vrid=-k.steer*.42;p.boj=k.steer*.12;if(!v.mc){p.VL=k.steer*.16;p.HL=-k.steer*.16}if(f.pals)f.pals(v.pk!==false);f.spela(k.done&&!v.mc?'korjubel':v.mc?'mc':'kor')}f.min=k.done?'jublar':k.flat>0?'ont':k.spin>0?'yr':k.fly>0?'forvanad':k.boost>0||k.giant>0||k.dl>2?'jublar':k.air||k.dl?'glad':'fokus';f.titta(-k.steer*.8,0);f.steg(dt)}v.head.rotation.y=(L||!F?-k.steer*(L?.22:.42):0)+(k.done?Math.sin(this.time*5)*.3:0);v.head.scale.set(1+k.sq*.10,1-k.sq*.16,1+k.sq*.10);v.drv.position.y=(v.dy||(L?.40:.42))+(k.done?Math.abs(Math.sin(this.time*7+k.i))*.16:0);
  k.big+=((k.giant>0?2.0:1)-k.big)*Math.min(1,dt*5);const fl=k.flat>0?.32:1,pu=1+Math.sin((k.puls||0)*Math.PI)*.09;k.fy=(k.fy??1)+(fl-(k.fy??1))*Math.min(1,dt*13);g.scale.set(k.big*pu*(1+(1-k.fy)*.35),k.big*pu*k.fy,k.big*pu*(1+(1-k.fy)*.35));if(k.giant>0&&k.giant<1.2)g.scale.multiplyScalar(1+Math.sin(this.time*26)*.05);
  if(k.fly>0&&!v.bal){v.bal=this.M.make('balloon');v.bal.position.set(0,.55,-.35);v.g.add(v.bal);v.bs=0}if(v.bal){v.bs+=((k.fly>0?1.15:0)-v.bs)*Math.min(1,dt*7);v.bal.visible=v.bs>.03;v.bal.scale.setScalar(Math.max(.01,v.bs));v.bal.rotation.set(-.12+Math.sin(this.time*2.1)*.07,0,Math.sin(this.time*1.7)*.10)}
  if(k.bub>0&&!v.bub){v.bub=this.M.make('bubble');v.g.add(v.bub);v.bz=0}if(v.bub){v.bz+=((k.bub>0?2.45:0)-v.bz)*Math.min(1,dt*9);v.bub.visible=v.bz>.05;v.bub.scale.setScalar(Math.max(.01,v.bz)*(1+Math.sin(this.time*7)*.03));v.bub.position.y=1.05}
  // prylen man bär syns bakpå bilen
  const hk=k.item||null;if(k.held!==hk){if(v.hold)g.remove(v.hold);v.hold=null;k.held=hk;if(hk&&hk!='shield'){const q=v.hold=hk=='tornado'?tornadoMesh():this.M.make(hk),z={rocket:.62,snowball:.75,jelly:.62,giant:.75,chicken:.72,tornado:.17,balloon:.30,horn:.72,pie:.8,bubbles:.95,fireworks:.85}[hk];q.scale.setScalar(z);q.userData.y={jelly:1.12,chicken:1.12,tornado:1.12,balloon:.95}[hk]||1.45;g.add(q)}}
  if(v.hold){const q=v.hold;q.position.set(0,q.userData.y+Math.sin(this.time*4)*.04,-1.55);q.rotation.y=k.item=='chicken'||k.item=='jelly'?Math.PI+Math.sin(this.time*3)*.3:this.time*1.5;if(q.userData.m)q.userData.m.uniforms.t.value=this.time}
  {const b=k.boost>0?k.bl:0,z=[1,.8,1.15,1.6][b];for(const f of v.flames){f.visible=k.boost>0;if(f.visible){f.material.color.setRGB(...LAGA[b]);f.scale.set(.7+z*.3,z*(.8+R()*.6),.7+z*.3)}}}v.shield.visible=k.shield>0&&(k.shield>1.5||Math.sin(this.time*18)>0);if(k.shield>0)v.shield.scale.setScalar(1+Math.sin(this.time*4)*.02);
  if(dt&&k.xt[1]&&k.v>6&&this.state!='grid'){k.tr=(k.tr||0)+dt*30;while(k.tr>1){k.tr--;trail(this.parts,k.xt[1],k.x-sh*1.5,k.y,k.z-ch*1.5,Math.sin(k.dir)*k.v,Math.cos(k.dir)*k.v,this.time)}}
  // sladden: gnistor och sken vid bakhjulen, en smäll av ljus vid varje ny nivå och när boosten släpps, och spår på vägen
  if(dt){const l=k.drift?k.dl:0,c=DFARG[l],P=this.parts,mc=v.mc,bb=mc?.07:.85,sid=mc?[1]:[-1,1],hj=q=>[k.x-sh*.95-ch*q*bb,k.z-ch*.95+sh*q*bb];
   const fyr=(l,n,f)=>{const c=DFARG[l];for(const q of sid){const[x,z]=hj(q);P.add(x,k.y+.5,z,Math.sin(k.dir)*k.v,.4,Math.cos(k.dir)*k.v,.22,1,...c,.8,2,0);for(let i=0;i<n;i++){const a=R()*6.283;P.add(x,k.y+.15,z,Math.sin(k.dir)*k.v*f+Math.cos(a)*5,2+R()*(3+l),Math.cos(k.dir)*k.v*f+Math.sin(a)*5,.4+R()*.3,.18+.05*l,...c,1,2,9.5)}}};
   if(l>(k.dl0||0)){fyr(l,5+l*3,.7);k.puls=1}k.dl0=l;const b=k.boost>0?k.bl:0;if(b>(k.bl0||0)){fyr(b,6+b*5,.35);k.puls=1}k.bl0=b;k.puls=Math.max(0,k.puls-dt*3.6);
   if(k.drift&&!k.air){k.sp=(k.sp||0)+dt*(l?46+l*16:28);while(k.sp>1){k.sp--;const s=R()<.5?-1:1,[x,z]=hj(s);if(l)P.add(x,k.y+.12,z,-sh*(3+R()*4)+R()*4-2,1.5+R()*(2.5+l),-ch*(3+R()*4)+R()*4-2,.35+R()*.2,.17+.05*l,...c,1,2,9.5);else P.add(x,k.y+.12,z,R()*1.4-.7,.6,R()*1.4-.7,.8,.55,.84,.84,.86,.35,0,-.3)}
    const S=k.spr||(k.spr=[null,null]);for(let i=0;i<sid.length;i++){const[x,z]=hj(sid[i]);S[i]=this.spar.bit(S[i],x,k.y,z,k.s,k.lat,l?c:[0,0,0],this.time)}}else k.spr=null;
   // skenet flämtar medan driften laddar och slår upp stort vid en ny nivå och när boosten släpps
   const L=l||b,st=(l?.42+.12*l:0)*(.8+R()*.4)+k.puls*k.puls*1.1;if(L&&st>.02&&!k.air)for(const q of sid){const[x,z]=hj(q);this.sken.lys(x,k.y,z,k.h,k.pitch,(1.5+.5*L)*(1+k.puls*.9),DFARG[L],st)}}
  if(dt&&this.state!='grid'){const off=Math.abs(k.lat)>7.6,sl=Math.abs(k.slip||0)>.17&&k.v>12;k.smoke+=dt*(k.v>6?(off?34:sl?40:0):0)+(k.boost>0?dt*45:0);while(k.smoke>1){k.smoke--;const s=R()<.5?-1:1,x=k.x-sh*1.0+ -ch*s*.8,z=k.z-ch*1.0+sh*s*.8;if(k.boost>0&&R()<.6)this.parts.add(x,k.y+.8,z,-sh*4+R()*2-1,R(),-ch*4+R()*2-1,.35,.28+.05*k.bl,...(k.bl?DFARG[k.bl]:[2.4,1.1,.25]),.9,2,-1);else if(!k.air)off?this.parts.add(x,k.y+.15,z,R()*2-1,1+R()*1.6,R()*2-1,.8,.55,.46,.37,.25,.38,0,1):this.parts.add(x,k.y+.12,z,R()*1.4-.7,.5+R()*.6,R()*1.4-.7,.9,.55,.82,.82,.84,.26,0,-.3)}}}
}
