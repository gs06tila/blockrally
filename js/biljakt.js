// Biljakten i Röda kanjonen. När Pirat-L är fri hoppar man ner till macken, där de egna rallybilarna står, och kör efter kungen
// till stenbågen: först kanjonens botten, sedan den trånga ravinen med trasiga broar, och sist serpentinvägen upp på berget.
// Bilen kör av sig själv. Spaken svänger, och den som håller svängen genom en kurva sladdar och får fart, som i rallyt.
// Ingen kan köra fel eller köra av: vägen har kanter, och hoppen bär alltid över. Allt räknas på den egna skärmen, som släden på vinterön.
import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {sfx,say,song,engine,others} from './audio.js';
import {CAST} from './models.js';
import {R,cl,ang,TAU,tint,rgb,blob,V3} from './gele.js';
import {inst} from './resa.js';
import {starGeo} from './prylar.js';
import {Loop,Jojo,LOOP,LR,LV,LVARV,LS} from './jaktspratt.js';
import {LADD,DBOOST,DFARG,LAGA,Sken} from './sladd.js';
const sm=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},lp=(a,b,k)=>a+(b-a)*k,mot=(dt,k)=>1-Math.exp(-dt*k);
export const BAS=-14.5/* öknens golv, där vägen börjar */,BERG=[3,490]/* berget med stenbågen */,TOPP=30.3;
const LILA='#b03cff',DS=2/* meter mellan vägens tvärsnitt */,bergR=y=>58-12*(y+16)/46;
/* ---------- vägen ----------
   Varje punkt: x, z, höjd, halv bredd, vänster sida och höger sida. En sida är [sort, höjd, avstånd]:
   0 öppen öken, 1 klippvägg, 2 stup (bergets utsida), 3 bergvägg (bergets insida) */
function rutt(){const P=[],p=(x,z,y,w,v,h)=>P.push({x,z,y,w,v,h}),O=[0,0,0],V=(h,d=2)=>[1,h,d];
 // macken och kanjonens botten: breda svängar mellan röda väggar
 p(3,387,BAS,9,O,O);p(-34,390,BAS,8.5,O,V(7,5));p(-74,402,BAS,7.5,V(10,3),V(9,4));p(-108,432,BAS,7.5,V(12,3),V(8,3));p(-124,474,BAS,7.5,V(9,4),O);p(-146,516,BAS,7.5,V(13,3),O);p(-158,562,BAS,7.5,V(12,3),V(10,3));
 // ravinen: trång och hög, med två trasiga broar
 P.ravin=P.length;p(-142,608,BAS,6,V(17,1.2),V(15,1.2));p(-112,640,BAS,5,V(21,.8),V(19,.8));p(-70,652,BAS,5,V(22,.8),V(24,.8));p(-28,642,BAS,5,V(24,.8),V(20,.8));p(12,652,BAS,5,V(20,.8),V(23,.8));p(52,646,BAS,5,V(23,.8),V(21,.8));p(92,654,BAS,5,V(21,.8),V(22,.8));p(130,640,BAS,5,V(22,.8),V(19,.8));
 p(160,604,BAS,5.5,V(18,1),V(18,1));p(170,556,BAS,6,V(14,1.5),V(13,1.5));
 // ut ur ravinen, och en hårnål runt till bergets fot
 p(166,500,BAS,6.5,V(8,3),O);p(150,446,BAS,7,V(5,4),O);p(117,424,BAS,7,V(5,4),O);p(84,440,BAS,6.5,V(4,4),O);
 // serpentinvägen: ett och ett kvarts varv runt berget, hela tiden åt höger, med stupet till vänster
 P.berg=P.length;const u0=.47,u1=1.64;for(let i=0;i<=15;i++){const u=lp(u0,u1,i/15),y=lp(BAS,TOPP,sm(.02,.98,i/15)*.25+i/15*.75),r=bergR(y)+8.5,a=u*TAU;p(BERG[0]-r*Math.cos(a),BERG[1]-r*Math.sin(a),y,6,i<1?O:[2,0,0],i<1?O:[3,0,0])}
 // uppe på berget: en sista högersväng, och rakt mot stenbågen
 P.topp=P.length;p(26,535,TOPP,6.5,O,O);p(11,527,TOPP,7,O,O);p(4,511,TOPP,7,O,O);p(3,494,TOPP,7,O,O);p(3,478,TOPP,7,O,O);return P}
// tvärsnittet utanför vägkanten: sex punkter, [meter utåt, meter uppåt]
function profil([sort,h,d]){return sort==1?[[0,0],[1+d,.2],[2+d,h*.45],[3.4+d,h],[9+d,h+1.2],[16+d,-3.2]]:sort==2?[[0,0],[.9,.4],[1.7,-.3],[.9,-5],[-2.5,-11],[-6.5,-15]]:sort==3?[[0,0],[.9,.25],[1.8,3.6],[2.7,8],[4.4,12],[6.6,13.4]]:[[0,0],[2,-.15],[5,-.8],[9,-1.9],[13,-2.7],[17,-3.2]]}
export class Vag{
 constructor(){const P=this.P=rutt(),c=new THREE.CatmullRomCurve3(P.map(q=>new THREE.Vector3(q.x,q.y,q.z)),false,'centripetal'),L=c.getLength(),n=this.n=Math.round(L/DS);this.L=n*DS;
  const pr=P.map(q=>[profil(q.v),profil(q.h)]),X=this.X=new Float32Array(n+1),Y=this.Y=new Float32Array(n+1),Z=this.Z=new Float32Array(n+1),W=this.W=new Float32Array(n+1),H=this.H_=new Float32Array(n+1),K=this.K=new Float32Array(n+1);this.pv=[];this.ph=[];
  for(let i=0;i<=n;i++){const t=c.getUtoTmapping(i/n)*(P.length-1),j=Math.min(P.length-2,Math.floor(t)),k=sm(0,1,t-j),q=c.getPointAt(i/n);X[i]=q.x;Y[i]=q.y;Z[i]=q.z;W[i]=lp(P[j].w,P[j+1].w,k);for(const[l,e]of[[this.pv,0],[this.ph,1]])l.push(pr[j][e].map((a,m)=>[lp(a[0],pr[j+1][e][m][0],k),lp(a[1],pr[j+1][e][m][1],k)]))}
  for(let i=0;i<=n;i++){const a=Math.max(0,i-1),b=Math.min(n,i+1);H[i]=Math.atan2(X[b]-X[a],Z[b]-Z[a])}for(let i=1;i<=n;i++)H[i]=H[i-1]+ang(H[i]-H[i-1]);/* utan språng, så att den går att räkna medel på */
  for(let i=0;i<=n;i++){const a=Math.max(0,i-3),b=Math.min(n,i+3);K[i]=(H[b]-H[a])/((b-a)*DS)}
  // delarna: var ravinen och berget börjar, och var de trasiga broarna är
  const vid=j=>{let b=0,d=1e9;for(let i=0;i<=n;i++){const e=(X[i]-P[j].x)**2+(Z[i]-P[j].z)**2;if(e<d){d=e;b=i}}return b*DS};this.s1=vid(P.ravin);this.s2=vid(P.berg);this.s3=vid(P.topp);this.slut=this.L-16;this.hopp=[vid(P.ravin+3)+4,vid(P.ravin+6)+2].map(s=>({s,l:13}));
  // rutnät över tvärsnitten, för att snabbt hitta det närmaste
  this.rut=new Map();for(let i=0;i<=n;i++){const k=(X[i]>>4)*4096+(Z[i]>>4);(this.rut.get(k)||this.rut.set(k,[]).get(k)).push(i)}}
 // läget s meter in på vägen: mitten, höjd, riktning, halv bredd och hur mycket den svänger (plus är åt vänster)
 at(s){s=cl(s,0,this.L-.001);const f=s/DS,i=Math.floor(f),k=f-i,l=a=>lp(a[i],a[i+1],k);return{s,x:l(this.X),y:l(this.Y)+this.gupp(s),z:l(this.Z),h:l(this.H_),w:l(this.W),k:l(this.K)}}
 // rampen före en trasig bro lyfter vägen, och efter hoppet landar man i en mjuk nerförsbacke
 gupp(s){let y=0;for(const h of this.hopp){const d=s-h.s;if(d>-16&&d<=0)y+=1.7*sm(-16,0,d);else if(d>0&&d<h.l)y+=1.7-.9*d/h.l;else if(d>=h.l&&d<h.l+14)y+=.8*sm(h.l+14,h.l,d)}return y}
 over(s){return this.hopp.find(h=>s>h.s&&s<h.s+h.l)}
 // en plats på vägen: s meter in och e meter till vänster om mitten
 plats(s,e){const a=this.at(s),c=Math.cos(a.h),d=Math.sin(a.h);a.x+=c*e;a.z-=d*e;return a}
 // närmaste tvärsnitt till en punkt: {s, e, d (avstånd till mitten), w}. null långt från vägen
 near(x,z){let b=-1,d=1e9;const gx=x>>4,gz=z>>4;for(let a=-1;a<=1;a++)for(let c=-1;c<=1;c++){const l=this.rut.get((gx+a)*4096+gz+c);if(l)for(const i of l){const e=(this.X[i]-x)**2+(this.Z[i]-z)**2;if(e<d){d=e;b=i}}}if(b<0)return null;
  const h=this.H_[b],fx=Math.sin(h),fz=Math.cos(h),t=(x-this.X[b])*fx+(z-this.Z[b])*fz,e=(x-this.X[b])*fz-(z-this.Z[b])*fx;return{s:cl(b*DS+t,0,this.L),e,d:Math.abs(e),w:this.W[b]}}
 // höjden där bilarna kör och där saker landar
 H(x,z){const n=this.near(x,z);return n?this.at(n.s).y:BAS-1.5}
 // är punkten närmare än r meter från vägen? Bergen långt borta får inte stå på den
 nara(x,z,r){for(let i=0;i<=this.n;i+=4)if((this.X[i]-x)**2+(this.Z[i]-z)**2<r*r)return true;return false}}

// vägens yta: packad röd jord med hjulspår, och rödvita kanter i kurvorna
function vagMat(tx){const m=new THREE.MeshStandardMaterial({roughness:.88,map:tx.dirt||tx.sand});
 m.onBeforeCompile=s=>{s.vertexShader='attribute float kurva;varying float vK;varying vec2 vRa;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=kurva;vRa=uv;');
  s.fragmentShader='varying float vK;varying vec2 vRa;\n'+s.fragmentShader.replace('#include <map_fragment>',`vec2 u=vRa;float a=abs(u.x);vec3 t=texture2D(map,vec2(u.x*1.7,u.y/6.)).rgb;float g=dot(t,vec3(.4,.4,.2));vec3 d=mix(vec3(.50,.20,.12),vec3(.86,.44,.25),smoothstep(.15,.75,g));
   float spar=smoothstep(.16,.0,abs(a-.40));d*=1.-.30*spar;d=mix(d,vec3(.93,.62,.38),.55*smoothstep(.70,.86,a));
   vec3 kant=mix(vec3(.97,.95,.90),vec3(.90,.12,.09),step(.5,fract(u.y/3.2)));
   diffuseColor.rgb=mix(d,kant,smoothstep(.868,.882,a)*vK);`)};m.customProgramCacheKey=()=>'jaktvag';return m}

// vägen och klipporna längs den, i bitar om 80 meter så att bara det som syns ritas
export function byggVag(w,vag,sten){const n=vag.n,RV=[-1,-.875,-.4,0,.4,.875,1],NP=6,T=RV.length+2*NP,pos=[],uv=[],ku=[],bitar=[];
 const brus=(s,j,f)=>.55*Math.sin(s*.31+j*1.7+f)+.35*Math.sin(s*.83+j*.9+f*2);
 for(let i=0;i<=n;i++){const s=i*DS,a=vag.at(s),c=Math.cos(a.h),d=Math.sin(a.h),kv=sm(.006,.014,Math.abs(a.k)),hojd=1+.22*Math.sin(s*.043)+.13*Math.sin(s*.117+2);
  const ut=(e,y)=>pos.push(a.x+c*e,y,a.z-d*e);
  // vänster sida utifrån och in, vägen, höger sida inifrån och ut
  for(let j=NP-1;j>=0;j--){const[o,dy]=vag.pv[i][j],v=j>1&&dy>1?brus(s,j,0)*(j<5?1:2):0;ut(a.w+o+v,a.y+(dy>1?dy*hojd:dy));uv.push(0,0);ku.push(0)}
  for(const r of RV){ut(-r*a.w,a.y+(Math.abs(r)<1?.04:0));uv.push(-r,s);ku.push(kv)}
  for(let j=0;j<NP;j++){const[o,dy]=vag.ph[i][j],v=j>1&&dy>1?brus(s,j,4)*(j<5?1:2):0;ut(-(a.w+o+v),a.y+(dy>1?dy*hojd:dy));uv.push(0,0);ku.push(0)}}
 // alla normaler räknas på hela vägen, så att skarvarna mellan bitarna inte syns
 const hel=new THREE.BufferGeometry(),I=[];hel.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));for(let i=0;i<n;i++)for(let j=0;j<T-1;j++){const p=i*T+j,q=p+T;I.push(p,p+1,q,p+1,q+1,q)}hel.setIndex(I);hel.computeVertexNormals();const no=hel.attributes.normal.array;
 const vm=vagMat(w.tx),N=40;for(let i0=0;i0<n;i0+=N){const i1=Math.min(n,i0+N),del=(j0,j1,m,vagen)=>{const g=new THREE.BufferGeometry(),P=[],Nn=[],U=[],Ku=[],Ix=[],br=j1-j0+1;for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i*T+j;P.push(pos[k*3],pos[k*3+1],pos[k*3+2]);Nn.push(no[k*3],no[k*3+1],no[k*3+2]);U.push(uv[k*2],uv[k*2+1]);Ku.push(ku[k])}
    for(let i=i0;i<i1;i++){if(vagen&&vag.over(i*DS+DS/2))continue;/* här är bron trasig */for(let j=0;j<br-1;j++){const p=(i-i0)*br+j,q=p+br;Ix.push(p,p+1,q,p+1,q+1,q)}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));if(vagen){g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('kurva',new THREE.Float32BufferAttribute(Ku,1))}g.setIndex(Ix);const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.userData.ejMark=1;w.root.add(o);bitar.push(o);return o};
  del(0,NP,sten);del(NP,NP+RV.length-1,vm,true);del(NP+RV.length-1,T-1,sten)}
 hel.dispose();return bitar}

/* ---------- det som står längs vägen ---------- */
const lada=(x,y,z,a,b,c,f,ry=0)=>{const g=tint(new THREE.BoxGeometry(a,b,c).toNonIndexed(),f);if(ry)g.rotateY(ry);g.translate(x,y,z);return g},rund=(r,h,x,y,z,f,n=10)=>tint(new THREE.CylinderGeometry(r,r,h,n).toNonIndexed().translate(x,y+h/2,z),f);
// form i vägens mått (fram, upp, vänster) ställs på sin plats
const stall=(g,a,e=0,y=0)=>{g.rotateY(a.h);g.translate(a.x+Math.cos(a.h)*e,a.y+y,a.z-Math.sin(a.h)*e);return g};
// macken: ett litet hus, ett tak med två pumpar som ger gelé, och en hög skylt som syns uppifrån pelaren
function macken(w,vag){const a=vag.at(9),L=[],e=13.5;/* till vänster om vägen, mot klippan */
 L.push(lada(e+4.5,1.6,0,5,3.2,6.4,'#f4e3c1'),lada(e+4.5,3.35,0,5.8,.3,7.2,'#d8452e'),lada(e+1.95,1.15,-1.2,.12,2.1,1.3,'#7a4a2a'),lada(e+1.95,1.9,1.4,.12,1,1.6,'#9fe0ff'));
 L.push(lada(e-3,4.1,0,6.5,.34,8.4,'#fff6ea'),lada(e-3,3.86,0,6.7,.22,8.6,'#e0452e'));for(const z of[-3.6,3.6])L.push(rund(.16,3.9,e-5.6,0,z,'#fff6ea'));
 for(const z of[-1.5,1.5])L.push(lada(e-3,.95,z,.7,1.9,.9,LILA),lada(e-3,2,z,.8,.22,1,'#fff6ea'),lada(e-3.37,1.25,z,.06,.5,.5,'#2a2030'));
 L.push(rund(.18,8.6,e-7.2,0,-7.5,'#fff6ea'),tint(new THREE.CylinderGeometry(1.5,1.5,.3,22).toNonIndexed().rotateX(Math.PI/2).translate(e-7.2,9.3,-7.5),'#ffd21a'),tint(new THREE.SphereGeometry(.8,14,10).toNonIndexed().scale(1,1.15,.3).translate(e-7.2,9.2,-7.5),LILA));
 for(const[x,z,n]of[[e+1,5.4,3],[e+2.2,5.6,2],[e-7,6.5,2]])for(let i=0;i<n;i++)L.push(tint(new THREE.TorusGeometry(.42,.2,8,14).toNonIndexed().rotateX(Math.PI/2).translate(x,.2+i*.4,z),'#2a2630'));
 for(const[x,z,f]of[[e+1.4,-5,'#3f7fd0'],[e+2.5,-4.6,'#d8452e'],[e+1.9,-5.9,'#3f7fd0']])L.push(rund(.36,1,x,0,z,f,12));
 // i vägens mått är x åt vänster och z framåt: vrid så att z pekar längs vägen
 const g=mergeGeometries(L);g.rotateY(a.h);g.translate(a.x,a.y-.05,a.z);const o=new THREE.Mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6}));o.castShadow=o.receiveShadow=true;w.root.add(o);
 const T={};for(const[s,ee,sk,n]of[[2,11,.85,'palm1'],[17,15,.75,'palm2'],[-2,-13,.8,'palm2']]){const q=vag.plats(Math.max(0,s),ee);(T[n]||(T[n]=[])).push({x:q.x,y:q.y-.3,z:q.z,s:sk})}for(const n in T)inst(w,w.M.make(n).children,T[n])}
// de trasiga broarna: plankor fram till kanten, och studsgelé i hålet
function broar(w,vag,gel){const L=[];for(const h of vag.hopp){const m=vag.at(h.s+h.l/2),o=new THREE.Mesh(new THREE.BoxGeometry(2*m.w+8,3,h.l+5),gel);o.position.set(m.x,BAS-1.2,m.z);o.rotation.y=m.h;w.root.add(o);
  for(const[s0,n,ner]of[[h.s-6.3,7,0],[h.s+h.l+.4,5,1]])for(let i=0;i<n;i++){const s=s0+i*.93,a=vag.at(s),sista=ner?i==0:i==n-1,g=lada(0,0,0,2*a.w-.5-(sista?1.6:0)-(i%3)*.2,.16,.82,['#c98046','#e0a25e','#b56a35'][i%3]);if(sista)g.rotateZ(.12),g.rotateX(ner?-.3:.25);g.rotateX(-Math.atan2(vag.at(s+.5).y-vag.at(s-.5).y,1));L.push(stall(g,a,sista?.6:0,.1))}
  for(const s of[h.s-.4,h.s+h.l+.4])for(const e of[-1,1]){const a=vag.at(s);L.push(stall(rund(.2,5.2,0,-3.4,0,'#8a5a2b',8),a,e*(a.w-.5)))}}
 const o=new THREE.Mesh(mergeGeometries(L),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8}));o.castShadow=o.receiveShadow=true;w.root.add(o)}
// pilskyltar i ytterkanten av de skarpa kurvorna, kaktusar och stenar. Allt som står still ritas många i taget
function langsVagen(w,vag){const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(77),pil=v=>{const L=[lada(0,1.5,0,2.6,1,.1,'#fff6ea')];for(const z of[-1.05,1.05])L.push(rund(.07,1.1,z,0,0,'#5a4636',6));for(let i=-1;i<=1;i++)for(const u of[-1,1])L.push(lada(0,0,0,.52,.15,.12,'#e0251a').rotateZ(u*v*.75).translate(i*.8,1.5+u*.17,.03));return mergeGeometries(L)},S=[[],[]],K=[],T={};
 for(let s=40;s<vag.L-70;s+=9){const a=vag.at(s);if(Math.abs(a.k)>.019&&!vag.over(s)&&s<vag.s3-30){const ut=a.k>0?-1:1,q=vag.plats(s,ut*(a.w+1.1));S[a.k>0?0:1].push({x:q.x,y:q.y+.1,z:q.z,s:1,r:a.h+Math.PI+(ut>0?1:-1)*.35})}}
 for(let s=30;s<vag.L-90;s+=6.5){const a=vag.at(s),i=Math.round(s/DS);for(const[e,pr]of[[1,vag.pv[i]],[-1,vag.ph[i]]]){if(rnd()<.45||vag.over(s))continue;const vagg=pr[3][1]>3,stup=pr[3][1]<-2;if(stup)continue;const o=vagg?.5+rnd()*Math.max(.3,pr[1][0]-1.4):1.5+rnd()*9,q=vag.plats(s+rnd()*4,e*(a.w+o)),y=a.y+(vagg?.1:-.1-.14*Math.max(0,o-2)),v=rnd();
   if(v<.4)K.push({x:q.x,y:y-.1,z:q.z,s:.7+rnd()*.8});else{const n=['rock1','rock3','rock4','rock5'][rnd()*4|0];(T[n]||(T[n]=[])).push({x:q.x,y:y-.3,z:q.z,s:.4+rnd()*.6,c:'#c8683e'})}}}
 const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.6});for(const i of[0,1])if(S[i].length)inst(w,[{geometry:pil(i?-1:1),material:m}],S[i],{r:150});
 {const del=(r,h,x,y,z,rz=0)=>mergeGeometries([new THREE.CylinderGeometry(r,r,h,9).translate(0,h/2,0),new THREE.SphereGeometry(r,9,6).translate(0,h,0)]).rotateZ(rz).translate(x,y,z),g=tint(mergeGeometries([del(.34,2.5,0,0,0),del(.2,.7,-.95,1.25,0),del(.2,.55,-.34,1.1,0,Math.PI/2),del(.2,.9,.9,1.55,0),del(.2,.5,.9,1.4,0,Math.PI/2)]),'#3f9a4a');inst(w,[{geometry:g,material:new THREE.MeshStandardMaterial({vertexColors:true,roughness:.7})}],K,{r:110})}
 for(const n in T)inst(w,w.M.make(n).children,T[n],{r:110})}

/* ---------- jakten ----------
   lage: 0 stängd, 1 macken är öppen (klumpen på pelaren kastar ner en), 2 jakten går, 3 framme vid bågen.
   p.bil finns medan spelaren kör: s och e är platsen på vägen, v farten, st ratten, sladd åt vilket håll bilen sladdar (1 är vänster) */
const FART=20.5,SIDA=8.5,G=26,STJ=70,KS=2/* kungens bil är dubbelt så stor */,START=9/* där bilarna står */,KLIV=.34,SJUNK=.36/* sekunder på klumpen */,KT=5.2/* så högt över klumpen når man */,KG=19,VILA={st:0,pitch:0,tilt:0,lean:0},E=new THREE.Euler(0,0,0,'YXZ');
/* var på vägen det händer något, i meter. Ravinen med gelékasten och de två broarna ligger mellan tornet och lasset */
const TORN=128,MATTOR=[232,1168],LASTEN=[655,905]/* utom just vid loopen */;
export class Biljakt{
 constructor(w,V){this.w=w;this.V=V;this.vag=new Vag();this.lage=0;this.t=0;this.sak=[];this.klet=[];this.kt=3;this.b=[];this.k=null}
 get igang(){return this.lage==2}
 // hör punkten till jaktens mark och inte till ön?
 inom(x,z){return z>366||Math.abs(x)>135}
 bygg(sten){const w=this.w,vag=this.vag;this.bitar=byggVag(w,vag,sten);macken(w,vag);broar(w,vag,this.V.geleM||(this.V.geleM=new THREE.MeshStandardMaterial({color:LILA,roughness:.05,metalness:.1,envMapIntensity:1.6,emissive:LILA,emissiveIntensity:.34})));langsVagen(w,vag);
  // kungens gelé under stenbågen: dit kör han till slut rakt in
  {const a=vag.at(vag.L-1.5),o=this.berg=new THREE.Mesh(blob(12),this.V.klumpM);o.position.set(a.x,a.y-.4,a.z+2);o.scale.set(6,3.3,4.2);o.castShadow=true;w.root.add(o);this.bq=0;this.bvq=0}
  // det som faller av kungens lass: stjärnor som ligger kvar på vägen
  {const m=this.sM=new THREE.InstancedMesh(starGeo(),new THREE.MeshPhysicalMaterial({color:0xffc021,metalness:.35,roughness:.22,clearcoat:1,emissive:0xff9a00,emissiveIntensity:.6}),STJ);m.frustumCulled=false;m.count=0;w.root.add(m)}
  {const m=this.kM=new THREE.InstancedMesh(blob(12),this.V.klumpM,10);m.frustumCulled=false;m.count=0;m.castShadow=true;w.root.add(m);this.rM=new THREE.InstancedMesh(new THREE.RingGeometry(.78,1,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff3b2a,transparent:true,opacity:.85,depthWrite:false}),10);this.rM.frustumCulled=false;this.rM.count=0;this.rM.renderOrder=2;w.root.add(this.rM)}
  this.byggHandelser(sten);this.loop=new Loop(w,vag);this.jojo=new Jojo(w,this);this.sken=new Sken(w.root,8);this.D=new THREE.Object3D()}
 // när spelarna finns: deras bilar ställs vid macken, och kungens bil väntar en bit bort
 redo(){const w=this.w,vag=this.vag,n=w.sp.length;this.b=w.sp.map((p,i)=>{const s=w.o.sp[i],c=w.M.ride(s.char,s.ride||0,s.x?.[0]||0,false),e=n>1?(i?-2.7:2.7):0,a=vag.plats(START,e);c.drv.visible=false;c.g.position.set(a.x,a.y,a.z);c.g.rotation.set(0,a.h,0,'YXZ');for(const f of c.flames||[])f.visible=false;if(c.shield)c.shield.visible=false;c.g.visible=false;w.root.add(c.g);return{i,c,e,x:a.x,y:a.y,z:a.z,h:a.h,p}});
  const B=this.V.bil,a=vag.plats(46,0);this.k={c:B.k,s:46,e:0,v:0,y:a.y,h:a.h,hits:0,trott:0,lass:[],t:0,n:0,l:0,ser:0};
  // lasset: paket som han har tagit med sig. Varje träff skakar loss ett
  for(let i=0;i<6;i++){const o=w.M.make('parcel');o.scale.setScalar(.36);o.position.set((i%2?.34:-.34),.62+(i>>1)*.36,-.95-(i%2)*.06);o.rotation.y=i*.7;o.visible=false;B.k.g.add(o);this.k.lass.push(o)}}
 // ---------- starten ----------
 // Pirat-L har pekat ut macken: klumpen växer fram längst ut på pelaren, och kungen tutar nere på vägen
 oppna(){if(this.lage)return;const w=this.w,g=w.gard,V=this.V;this.lage=1;this.t=0;const o=this.kl=new THREE.Mesh(V.klumpG,V.klumpM);this.kx=g.x;this.kz=g.z+6.6;this.ky=w.led.H(this.kx,this.kz);o.position.set(this.kx,this.ky-.05,this.kz);o.scale.setScalar(.01);o.castShadow=true;w.root.add(o);
  for(const b of this.b)b.c.g.visible=true;const K=this.k;V.bil.lage='borta';K.c.g.visible=true;for(const o of K.lass)o.visible=true;const k=w.kung;k.o.visible=true;k.byt('tron');this.kungen(0,false);
  // en enda film: kungen tutar och retas, de egna bilarna vaknar, och klumpen växer upp framför fötterna på en. Sedan hoppar vännen först och visar hur man gör
  const b=this.b[w.egna[0].i];w.klipp('bilarna',{kbil:K,mack:{x:b.x,y:b.y,z:b.z,h:b.h},klump:{x:this.kx,y:this.ky,z:this.kz,h:0}},()=>{this.stallupp();this.vaxer=1;const v=w.van[0];w.senare(.5,()=>this.lage==1&&w.visaBubbla(v||w.egna[0],['pil','bil'],2.4));for(const p of w.egna)p.vilse=9})}
 // alla står vända mot klumpen, några steg ifrån den
 stallupp(){const w=this.w;if(this.upp)return;this.upp=1;if(w.niva_)return;const n=w.egna.length;w.egna.forEach((p,i)=>{if(p.lyft)return;p.x=this.kx+(n>1?(i?-1.1:1.1):w.N&&!w.vard?-1.1:w.N?1.1:0);p.z=this.kz-5.4;p.y=w.mark(p.x,p.z,99);p.vx=p.vz=p.vy=0;p.v=0;p.luft=false;p.h=p.h0=p.yaw=0;p.ry=null;p.yv=0;p.brand=null});const v=w.van[0];if(v){v.x=this.kx+2.6;v.z=this.kz-2.6;v.y=w.mark(v.x,v.z,99);v.h=-.6;v.v=v.vy=0;v.skutt=null}}
 // hoppskolans gelé sticker ut ur klipporna sedd nerifrån öknen: borta när alla har lämnat pelaren
 gomGele(){for(const o of this.V.geleO||[])o.visible=false;if(this.V.bubM)this.V.bubM.visible=false}
 // dit pilarna pekar för den som inte har hittat ner
 mal(p){return this.kl&&!p.bil?{x:this.kx,y:this.ky,z:this.kz}:null}
 /* ---------- hoppet ner till bilen ----------
    Man kliver upp mitt på klumpen, sjunker ner med den, skjuts upp mot himlen, hänger ett ögonblick, slår två volter på väg ner och landar i sätet så att hela bilen studsar.
    Kastet är ett riktigt kast: samma tyngd hela vägen, så att man faller fortare och fortare */
 bana(o,x1,y1,z1){const y0=this.ky+1.5,u=Math.sqrt(2*KT*KG);return{t:0,sx:o.x,sy:o.y,sz:o.z,x0:this.kx,y0,z0:this.kz,x1,y1,z1,u,T:(u+Math.sqrt(2*KG*(KT+y0-y1)))/KG,a:Math.atan2(x1-this.kx,z1-this.kz),n:0}}
 // flyttar o ett steg längs banan. Svarar med vilken del man är i: 0 kliver upp, 1 sjunker ihop, 2 flyger, 3 framme
 banSteg(o,F,dt){const w=this.w,t0=F.t,t=F.t+=dt,f=t-KLIV-SJUNK,y0=o.y,topp=this.ky+1.56*(1+cl(this.kq||0,-.5,.6));o.h+=ang(F.a-o.h)*mot(dt,10);
  if(t<KLIV){const k=t/KLIV;o.x=lp(F.sx,F.x0,k);o.z=lp(F.sz,F.z0,k);o.y=lp(F.sy,topp,k)+Math.sin(k*Math.PI)*1.1}
  else if(f<0){o.x=F.x0;o.z=F.z0;o.y=topp;if(t0<KLIV){/* klumpen ger efter under en */this.kvq=-9;sfx.squash({g:.6,r:.8});sfx.boing({g:.35,r:.6})}}
  else{if(t0<KLIV+SJUNK){F.y0=Math.max(o.y,this.ky+.5);this.kvq=17;sfx.boing({g:1,r:1.2});sfx.toss?.({g:.6,r:.8});say(o.char,'glad');w.bst(F.x0,this.ky+.8,F.z0,30,9,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.34,0,8)}
   const k=cl(f/F.T,0,1);o.x=lp(F.x0,F.x1,k);o.z=lp(F.z0,F.z1,k);o.y=f>=F.T?F.y1:Math.max(F.y1,F.y0+F.u*f-KG*f*f/2);
   for(let i=R()+dt*(f<.5?40:16);i>=1;i--)w.P.add(w.C.x+o.x+R()*.6-.3,w.C.y+o.y+.3,w.C.z+o.z+R()*.6-.3,R()-.5,-1-R(),R()-.5,.5+R()*.3,.2+R()*.16,...rgb(R()<.4?'#ffffff':LILA,1.4),.9,0,6)}
  o.vy=(o.y-y0)/Math.max(dt,.001);return f>=F.T?3:f>=0?2:t>=KLIV?1:0}
 kasta(p){const b=this.b[p.i],F=this.bana(p,b.x,b.y+.3,b.z);p.tillBil=1;p.brand={bil:1,F};p.jatte=0;p.vilse=0;p.volt=0;p.f.akt=null;p.vx=p.vz=0;sfx.hop()}
 fard(p,dt){const w=this.w,F=p.brand.F,f0=F.t-KLIV-SJUNK,d=this.banSteg(p,F,dt),f=F.t-KLIV-SJUNK,topp=F.u/KG,vid=t=>f0<t&&f>=t;p.h0=p.h;p.ry=null;p.vx=p.vz=0;p.v=0;p.luft=d!=1;p.ror=false;
  if(d==1){p.platt=lp(p.platt,.30,mot(dt,16));p.vplatt=0}if(vid(0)){p.platt=-.28;p.vplatt=-1;p.f.akt='studs';p.f.sn=null;w.ui.skak(p.i,.5)}
  // två volter efter varandra på väg ner, och benen framåt precis före sätet
  if(vid(topp+.12)||vid(topp+.68)){p.f.akt=null;w.volt(p,.8)}if(vid(Math.max(topp+1.22,F.T-.28)))p.f.akt='aka';
  w.ritaSp(p,dt,false);if(d==3){p.brand=null;p.f.akt=null;p.volt=0;p.f.volta?.(0);this.borja(p)}return true}
 // filmkameran under hoppet: först över axeln ner mot bilen, sedan bredvid i luften, och sist nere vid bilen när man kommer farande ur himlen
 fardKamera(v,p,dt,delad){const w=this.w,C=w.C,c=v.cam,F=p.brand.F,f=F.t-KLIV-SJUNK,b=this.b[p.i],s=Math.sin(b.h),co=Math.cos(b.h);v.jx=null;let pos,to,fov=60;
  if(f<.34){if(!F.kp)F.kp=c.position.clone().sub(C);const k=sm(0,.6,F.t);pos=F.kp.clone().lerp(V3(this.kx+2.6,this.ky+5.0,this.kz-7.2),k);to=V3(this.kx,this.ky+1.6,this.kz+1).lerp(V3(p.x,p.y+.6,p.z),.7)}
  else if(f<F.T-.5){const k=(f-.34)/(F.T-.84);pos=V3(p.x+lp(4.9,4.1,k),p.y+lp(-.8,1.6,k),p.z+lp(2.8,1.7,k));to=V3(p.x,p.y+.8,p.z)}
  else{const k=sm(F.T-.5,F.T,f);pos=V3(b.x-s*6.2+co*2.6,b.y+.9,b.z-co*6.2-s*2.6);to=V3(p.x,p.y+.7,p.z).lerp(V3(b.x,b.y+.9,b.z),.25+.5*k);fov=66}
  if(delad)fov+=6;if(Math.abs(c.fov-fov)>.05){c.fov=fov;c.updateProjectionMatrix()}c.position.copy(pos).add(C);c.lookAt(to.x+C.x,to.y+C.y,to.z+C.z);v.focus.set(p.x+C.x,p.y+C.y,p.z+C.z);v.y=v.my=p.y;v.fx=v.px=p.x;v.fz=v.pz=p.z}
 // spelaren sätter sig och kör
 borja(p){if(p.bil)return;const w=this.w,b=this.b[p.i];p.tillBil=0;this.vaxer=1;p.bil={s:START,e:b.e,ve:0,v:0,st:0,kn:0,y:b.y,vy:0,luft:false,boost:0,bl:0,sladd:0,dt:0,dl:0,hall:0,hd:0,ute:0,vila:0,slip:0,pitch:0,tilt:0,nose:0,sq:1.5,wheel:0,lean:0,whe:0,vingel:0,lt:0,n:0};/* bilen trycks ihop under en och studsar till */p.bil.luft=true;p.bil.vy=3.4;p.bil.y+=.02;sfx.boing({g:.5,r:.7});sfx.thud?.(.6);p.luft=false;p.jatte=0;p.vilse=0;p.f.g.visible=false;p.sh.visible=false;b.c.drv.visible=true;b.c.lod?.(true);sfx.land({g:.6});sfx.squash({g:.5});sfx.boost?.({g:.5});say(p.char,'glad');w.ui.skak(p.i,.4);w.bst(b.x,b.y+.3,b.z,18,5,[[.95,.8,.6]],.4,0,2);
  if(this.lage<2){this.lage=2;this.t=0;w.blickar=null;w.ui.alla('EFTER KUNGEN!','hit');song('last')}}
 // efter en bubbelfärd till kompisen som redan kör
 efterLyft(p,q){if(q.tillBil&&!p.bil)this.borja(p)}
 // ---------- den egna bilen ----------
 kor(p,dt,run){const w=this.w,q=p.bil,i=p.in,vag=this.vag,b=this.b[p.i],u=run&&!w.blickar&&q.lt>.4?1:0,a0=vag.at(q.s),K=a0.k;q.lt+=dt;p.akt=w.t;if(q.loop!=null){this.loopa(p,q,dt);return}
  for(const k of['boost','vila'])q[k]=Math.max(0,q[k]-dt);q.vingel*=Math.exp(-dt*1.8);
  // ratten vrids i jämn takt och rätas upp fortare än den vrids ut, som i rallyt
  const x=cl(i.x,-1,1)*u;{const ut=x*q.st>=0&&Math.abs(x)>Math.abs(q.st),r=(ut?4.2:8)*dt;q.st+=cl(x-q.st,-r,r)}
  /* Sladden. Håller man svängen in i en kurva börjar bilen sladda av sig själv och laddar: blått, orange, lila.
     Boosten kommer när man släpper eller när kurvan tar slut */
  {const sg=Math.abs(x)>.45?-Math.sign(x):0,kv=K*q.v;q.hall=sg&&sg===q.hd?q.hall+dt:0;q.hd=sg;
   if(q.sladd){q.ute=kv*q.sladd<.12?q.ute+dt:0;const slut=q.v<9||q.vingel>.5||q.luft;if(slut||sg!==q.sladd||q.ute>.25)this.slapp(p,!slut);else{q.dt+=dt;const L=LADD[1],l=q.dt>L[2]?3:q.dt>L[1]?2:q.dt>L[0]?1:0;if(l>q.dl){q.dl=l;sfx.spark(l);if(l>2)say(p.char,'glad')}if(q.dt>L[2]+.45)this.slapp(p,true)}}
   else if(q.hall>.2&&!q.luft&&!q.vila&&q.v>12&&q.vingel<.3&&kv*sg>.24){q.sladd=sg;q.dt=q.dl=q.ute=0;q.sq=Math.max(q.sq,.45)}}
  // fart: bilen gasar själv. Den som ligger efter kompisen får lite extra, och sista biten bromsar den in av sig själv
  const kvar=vag.slut-q.s,andra=w.sp.find(o=>o!==p&&!o.borta&&(o.bil||o.fs));let vm=(FART+cl(i.y,-1,1)*1.6)*u;if(andra){const gap=andra.s-p.s;vm*=gap>12?1+Math.min(.22,(gap-12)*.006):gap<-30?.94:1}if(q.boost>0)vm*=DBOOST[q.bl][1];else q.bl=0;vm*=1-Math.min(.1,Math.abs(q.st)*.045)-(q.vingel>.2?.45*Math.min(1,q.vingel):0);if(kvar<34)vm=Math.min(vm,Math.max(0,kvar)*.75+.4)*u;
  q.v+=cl(vm-q.v,-dt*(kvar<34?40:12),dt*(q.boost>0?34:q.v<8?14:8.5));
  // i sidled: spaken flyttar bilen, kurvan trycker den utåt, och kanterna tar emot
  const kant=a0.w-1.15,vill=-x,ut=vill*q.e>0?cl((kant-Math.abs(q.e))/1.3,0,1):1,tryck=-K*q.v*q.v*(q.sladd?.07:.2),mal=vill*ut*SIDA*(q.sladd?.75:1)*cl(q.v/9,0,1)+tryck;q.kn*=Math.exp(-dt*3.4);q.ve+=(mal-q.ve)*mot(dt,q.luft?3:11);
  q.s+=q.v*dt/cl(1-q.e*K,.75,1.3);q.e+=(q.ve+q.kn)*dt;if(Math.abs(q.e)>kant){if(Math.abs(q.ve+q.kn)>3.2&&!q.luft){sfx.land({g:.35});const a=vag.plats(q.s,q.e);w.bst(a.x,a.y+.4,a.z,10,5,[[.95,.75,.55]],.34,0,6);w.ui.skak(p.i,.18);q.v*=.93;if(q.sladd)this.slapp(p,false)}q.e=Math.sign(q.e)*kant;q.kn=-(q.ve+q.kn)*.3;q.ve=0}
  // två bilar i bredd knuffar isär varandra, och kungens bil är för stor att köra igenom
  for(const o of[...w.sp.filter(o=>o!==p&&!o.borta&&(o.bil||o.fs)).map(o=>({s:o.s-w.led.L,e:o.bil?o.bil.e:vag.near(o.x,o.z)?.e??0,r:2.3})),...(this.k?[{s:this.k.s,e:this.k.e,r:3.6,k:1}]:[])])if(Math.abs(o.s-q.s)<(o.k?5.5:3.4)&&Math.abs(q.e-o.e)<o.r){q.kn+=(Math.sign(q.e-o.e)||(p.i?-1:1))*dt*36;if(o.k&&o.s>q.s)q.v=Math.min(q.v,this.k.v+1)}
  // in i loopen: bilen styr själv in mitt på banan de sista metrarna
  if(!q.lk&&q.s>LOOP-34){if(q.sladd)this.slapp(p,true);{const k=sm(LOOP-34,LOOP-10,q.s),e1=cl(q.e,LS-1.2,LS+1.2);q.ve*=1-.9*k;q.kn*=1-k;q.e+=(e1-q.e)*mot(dt,7*k)}if(q.s>LOOP-14)i.hopp=false;if(q.s>=LOOP){q.lk=1;q.loop=(q.s-LOOP)/LR;q.le=this.loop.in(q.e);q.luft=false;q.vingel=0;q.boost=Math.max(q.boost,.5);q.bl=Math.max(q.bl,1);this.loop.lagg(TAU);this.loop.fyll();sfx.boost?.({g:.6});say(p.char,'glad');this.loopa(p,q,dt);return}}
  const a=vag.plats(q.s,q.e),g=a.y;
  // de trasiga broarna: rampen kastar bilen över hålet, hur fort den än kör. Ett eget hopp går också
  if(!q.luft){const h=vag.over(q.s+.5);if(h){const T=(h.s+h.l+2.5-q.s)/Math.max(q.v,15);q.luft=true;q.flyger=h;q.vy=G*T/2+.5;q.v=Math.max(q.v,17);q.boost=Math.max(q.boost,.9);sfx.boing({g:.6});sfx.boost?.({g:.6});say(p.char,'glad');for(let k=0;k<5;k++){const m=vag.plats(h.s+2+k*2.2,q.e*.6);this.stjarna(m.x,m.y+2.6+Math.sin((k+.5)/5*Math.PI)*1.6,m.z)}}else if(i.hopp&&u){q.luft=true;q.vy=6.4;sfx.hop()}else q.y=g}i.hopp=false;
  if(!q.luft||q.y<g+.8)for(const m of this.mattor)if(m.k>.7&&q.s>m.s-3.2&&q.s<m.s+3.2&&!(q.mt>w.t))this.studs(p,q,m,g);
  if(q.luft){q.vy-=G*dt;q.y+=q.vy*dt;if(q.flyger&&!vag.over(q.s))q.flyger=null;if(q.y<=g&&!q.flyger&&q.vy<0){q.y=g;q.luft=false;q.sq=1;p.vplatt+=2;sfx.land({g:.6});w.ui.skak(p.i,.3);w.bst(a.x,g+.2,a.z,18,6,[[.95,.75,.55]],.4,0,5)}else if(q.flyger&&q.y<g-1.2)q.y=g-1.2,q.vy=Math.max(q.vy,0)}
  // åt vilket håll bilen pekar: lite åt det håll den glider, och i sladden med nosen in i kurvan
  const glid=cl(Math.atan2(q.ve,Math.max(q.v,6)),-.3,.3),vinkel=q.sladd?q.sladd*(.48-.14*x*q.sladd):glid*.9;q.slip+=(vinkel-q.slip)*mot(dt,q.sladd?6.5:9);const h=a.h+q.slip+q.vingel*.3*Math.sin(w.t*15),pit=q.luft?cl(q.vy*.035,-.3,.35):Math.atan2(vag.at(q.s+1.2).y-vag.at(q.s-1.2).y,2.4);
  q.snurr=q.luft?(q.snurr||0):0;if(q.snurr>0)q.snurr=Math.max(0,q.snurr-dt/.95);const x0=p.x,z0=p.z;p.x=a.x;p.z=a.z;p.y=q.y;p.vx=(p.x-x0)/Math.max(dt,.001);p.vz=(p.z-z0)/Math.max(dt,.001);p.s=w.led.L+q.s;p.smax=Math.max(p.smax,p.s);p.v=0;p.vy=0;p.luft=false;p.ror=true;p.h=p.h0=a.h+q.slip*.5;p.ry=p.yaw;q.ef=Math.max(0,(q.ef||0)-dt);p.vilse=0;p.sid=p.mot=0;p.yv=0;
  this.posera(b,q,dt,a.x,q.y,a.z,h,pit,p.char);b.x=a.x;b.y=q.y;b.z=a.z;b.h=h;this.rok(p,q,a,h,dt);
  if(u&&i.skjut&&p.cd<=0&&this.lage==2)w.eld(p);
  // det som har fallit av kungens lass plockas upp, och gelén på vägen ska man väja för
  this.plocka(p,q);if(u)for(const j of this.klet)if(j.t>0&&!j.tagen&&Math.abs(j.s-q.s)<1.9&&Math.abs(j.e-q.e)<1.75&&q.y<g+1){j.tagen=1;this.traffad(p,j)}if(u)this.krockar(p,q,g)
  {const m=vag.at(Math.min(q.s+9,vag.L)).h;p.yaw+=ang(m+q.slip*.25-p.yaw)*mot(dt,3.2)}
  engine(p.i,q.v,q.boost>0,q.luft,Math.abs(q.slip)*(q.sladd?1:.3));if(this.lage==2&&kvar<.8&&q.v<1.5&&!q.framme){q.framme=1;sfx.cheer({g:.5});say(p.char,'vinst')}}
 /* runt i loopen: farten är jämn, spaken flyttar bilen lite åt sidan, och kameran följer med upp och ner */
 loopa(p,q,dt){const w=this.w,o=this.loop,b=this.b[p.i],x=cl(p.in.x,-1,1);p.in.hopp=false;q.v+=(LV-q.v)*mot(dt,3);q.st+=(x-q.st)*mot(dt,8);q.ve=0;q.kn=0;q.slip*=Math.exp(-dt*8);q.boost=Math.max(q.boost,.3);q.le=cl(q.le-x*4.5*dt,-1.7,1.7);const a0=q.loop,a=q.loop+=q.v*dt/LR;
  if(a0<Math.PI&&a>=Math.PI){say(p.char,'vinst');w.ui.skak(p.i,.2);if(p===w.egna[0]&&w.van[0])w.visaBubbla(w.van[0],['utrop'],.9)}
  if(a>=TAU){q.loop=null;q.s=LOOP+(a-TAU)*LR;q.e=this.loop.ut(q.le);q.y=this.vag.at(q.s).y;q.pitch=0;q.ef=.7;q.sq=1;q.boost=Math.max(q.boost,1.1);q.bl=Math.max(q.bl,2);p.vplatt+=2;sfx.land({g:.7});sfx.boost?.({g:.7});w.ui.skak(p.i,.35);const m=this.vag.plats(q.s,q.e);w.bst(m.x,m.y+.3,m.z,26,8,[rgb(LILA,1.5),[1,1,1]],.36,0,6);return}
  const m=o.punkt(a,q.le,0),x1=m.x,y1=m.y,z1=m.z,h=o.c.h+q.slip-x*.12;p.vx=(x1-p.x)/Math.max(dt,.001);p.vz=(z1-p.z)/Math.max(dt,.001);p.x=x1;p.y=q.y=y1;p.z=z1;p.s=w.led.L+LOOP;p.smax=Math.max(p.smax,p.s);p.v=p.vy=0;p.luft=false;p.ror=true;p.h=p.h0=p.yaw=o.c.h;p.ry=null;p.vilse=0;
  q.pitch=a;this.posera(b,q,dt,x1,y1,z1,h,a,p.char);b.x=x1;b.y=y1;b.z=z1;b.h=h;this.plocka(p,q);engine(p.i,q.v,true,false,0);
  if(R()<dt*40){const u=o.punkt(a-1.3/LR,q.le+(R()<.5?-.7:.7),.15);w.P.add(w.C.x+u.x,w.C.y+u.y,w.C.z+u.z,(R()-.5)*3,(R()-.5)*3,(R()-.5)*3,.45,.2+R()*.14,...rgb(R()<.4?'#ffffff':LILA,1.5),1,1,2)}}
 // så långt har någon kört, med loopens varv inräknat
 langd(p){const s=p.s-this.w.led.L;if(p.bil)return s+(p.bil.loop!=null?p.bil.loop*LR:p.bil.lk?LVARV:0);const a=s>LOOP-LR-2&&s<LOOP+LR+2?this.loop.vinkel(p.x,p.y,p.z):null;return a!=null?LOOP+a*LR:s>LOOP+1?s+LVARV:s}
 // sladden släpps: boosten beror på hur länge den laddades
 slapp(p,ok){const q=p.bil,l=q.dl;if(ok&&l){q.boost=Math.max(q.boost,DBOOST[l][0]*.85);q.bl=Math.max(q.bl,l);sfx.drift(l);if(l>1)say(p.char,'glad',{d:.1})}q.sladd=q.dl=0;q.vila=.5;q.hall=0}
 // kungens gelé på vägen: bilen snurrar till och tappar fart, och rutan blir kladdig
 traffad(p,j){const w=this.w,q=p.bil;if(p.skold>0){p.skold=0;sfx.shield();return}q.vingel=1.3;q.gel=(q.gel||0)+1;w.kung?.garva();q.v*=.5;q.boost=0;q.kn+=(R()<.5?-1:1)*3;if(q.sladd)this.slapp(p,false);p.hj=Math.min(1,p.hj+.1);p.kombo=0;p.kT=0;sfx.boing();sfx.splat({g:.6});say(p.char,'aj');w.ui.aj(p.i);const a=this.vag.plats(j.s,j.e);w.bst(a.x,a.y+1,a.z,26,8,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.34,0,12)}
 // bilen och föraren ritas som i rallyt: karossen kränger, hjulen snurrar och föraren lutar sig i svängen
 posera(b,q,dt,x,y,z,h,pit,char){const v=b.c,g=v.g,t=this.w.t;q.pitch+=(pit-q.pitch)*mot(dt,9);const acc=cl((q.v-(q.pv??q.v))/Math.max(dt,.001),-20,20);q.pv=q.v;q.tilt+=((q.st*.085*cl(q.v/15,0,1)-q.slip*.25)-q.tilt)*mot(dt,7);q.nose+=(-acc*.0042-q.nose)*mot(dt,6);q.sq*=1-Math.min(1,dt*7);q.wheel+=q.v*dt/.35;
  g.position.set(x,y,z);g.rotation.set(-q.pitch,h,0,'YXZ');/* ett helt varv runt sig själv i luften, kring mitten av bilen */if(q.snurr>0){const k=1-q.snurr,a=TAU*(k*k*(3-2*k))*(q.sdir||1);g.rotation.z=a;g.position.x-=Math.cos(h)*(-Math.sin(a))*.8;g.position.z+=Math.sin(h)*(-Math.sin(a))*.8;g.position.y+=.8*(1-Math.cos(a))}v.body.rotation.set(q.nose,0,q.tilt);v.body.position.y=Math.sin(t*60+b.i*2)*.003-q.sq*.12;v.steer.rotation.z=-q.st*1.1;
  if(v.mc){q.lean+=(cl(q.st*.46-q.slip*.5,-.62,.62)*cl(q.v/10,0,1)-q.lean)*mot(dt,7);q.whe+=((q.boost>0&&!q.luft?.34:0)-q.whe)*mot(dt,6);v.body.rotation.set(q.nose*1.6-q.whe,0,q.lean);v.body.position.y=-q.sq*.08+Math.sin(q.whe)*.8;v.turn.rotation.y=-q.st*.34;for(const o of v.spin)o.rotation.x=q.wheel*.84}
  v.wheels.forEach((o,i)=>{o.rotation.set(0,i<2?-q.st*.42:0,0);o.children[0].rotation.x=q.wheel});if(v.cat){v.cat.drive(t,dt||.001,q.st,q.v,q.boost>0,!!q.framme,q.luft);const k=Math.min(.75,q.v*.022);v.cat.wind(-Math.sin(h)*k,.05,-Math.cos(h)*k)}
  const L=CAST[char].id=='L',F=v.head.userData.fig;v.drv.rotation.z=v.mc?q.st*.06:-q.st*.10-q.tilt*.5;v.drv.rotation.x=q.boost>0?(v.mc?.12:-.10):0;if(F){if(!L){const P=F.plus;P.vrid=-q.st*.42;P.boj=q.st*.12;if(!v.mc){P.VL=q.st*.16;P.HL=-q.st*.16}if(F.pals)F.pals(v.pk!==false);F.spela(q.framme&&!v.mc?'korjubel':v.mc?'mc':'kor')}F.min=q.framme?'jublar':q.vingel>.3?'yr':q.boost>0||q.dl>2?'jublar':q.luft||q.dl?'glad':'fokus';F.titta(-q.st*.8,0);F.steg(dt)}
  v.head.rotation.y=(L||!F?-q.st*(L?.22:.42):0)+(q.framme?Math.sin(t*5)*.3:0);v.head.scale.set(1+q.sq*.10,1-q.sq*.16,1+q.sq*.10);v.drv.position.y=(v.dy||(L?.40:.42))+(q.framme?Math.abs(Math.sin(t*7+b.i))*.16:0);
  {const n=q.boost>0?q.bl:0,z=[1,.8,1.15,1.6][n];for(const f of v.flames||[]){f.visible=q.boost>0;if(f.visible){f.material.color.setRGB(...LAGA[n]);f.scale.set(.7+z*.3,z*(.8+R()*.6),.7+z*.3)}}}}
 // damm efter bakhjulen, gnistor och sken i sladdens färg
 rok(p,q,a,h,dt){const w=this.w,C=w.C,s=Math.sin(h),c=Math.cos(h),l=q.sladd?q.dl:0;if(q.luft||q.v<3)return;for(const e of[-1,1]){const x=a.x-s*1.1+c*e*.7,z=a.z-c*1.1-s*e*.7;if(R()<dt*(q.sladd?60:q.v>12?16:6))w.P.add(C.x+x,C.y+q.y+.15,C.z+z,-s*2+R()-.5,.7+R(),-c*2+R()-.5,.5+R()*.3,.3+R()*.26,.78,.47,.3,.34,0,-.4);
   if(q.sladd){if(R()<dt*(30+25*l)){const f=DFARG[l];w.P.add(C.x+x,C.y+q.y+.1,C.z+z,-s*5+(R()-.5)*4,2+R()*3,-c*5+(R()-.5)*4,.3+R()*.2,.14,f[0],f[1],f[2],1,2,9)}if(l)this.sken.lys(x,q.y,z,h,0,1.5+.3*l,DFARG[l],.5+.2*Math.sin(w.t*30))}}}
 // en stjärna på vägen
 stjarna(x,y,z,vx=0,vy=0,vz=0){if(this.sak.length>=STJ)this.sak.shift();this.sak.push({x,y,z,vx,vy,vz,f:R()*6,g:this.vag.H(x,z)+.95,fri:vy==0})}
 plocka(p,q){const w=this.w;for(const o of this.sak)if(!o.tagen&&(o.x-p.x)**2+(o.z-p.z)**2<6.2&&Math.abs(o.y-q.y-.8)<2.6){o.tagen=1;p.stj++;w.ui.stjarna(p.i,1);p.sk=w.t-(p.sT||0)<1.2?Math.min(12,(p.sk||0)+1):0;p.sT=w.t;sfx.star(p.sk);w.P.burst(w.C.x+o.x,w.C.y+o.y,w.C.z+o.z,5,2,[[2.6,1.7,.3]],.16,2,3)}}
 // ---------- kungen ----------
 // Han håller sin egen fart, men aldrig för långt före eller för nära: den som kör bra kommer tätt inpå, och den som krockar ser honom vänta och retas.
 // Uppför berget orkar hans bil mindre och mindre, och vid bågen är alla ikapp
 kungen(dt,run){const w=this.w,k=w.kung,q=this.k,vag=this.vag,c=q.c;if(!q||!k)return;
  if(this.lage==2&&run&&!q.fast){const L=w.sp.filter(p=>!p.borta&&(p.bil||p.fs)),ks=q.s+(q.loop!=null?q.loop*LR:q.lk?LVARV:0)/* loopens varv räknas med */,lm=L.length?Math.max(...L.map(p=>this.langd(p))):START,led=lm>LOOP+LVARV?lm-LVARV:Math.min(lm,LOOP),lv=Math.max(...L.map(p=>p.bil?.v??FART),0),upp=sm(vag.s2,vag.s3-40,q.s),rav=sm(vag.s1-60,vag.s1+20,q.s)*(1-sm(LASTEN[0]-30,LASTEN[0]+10,q.s))/* där han kastar gelé ligger han längre fram, så att man hinner se klumparna */,gap=ks-lm,jj=this.jojo.igang?1:0,nara=lp(Math.max(lp(18,26,rav),q.s>LOOP-60&&q.s<LOOP+30?25:0,jj*19),15,sm(vag.s3-60,vag.s3,q.s)),bort=lp(lp(38,42,rav),30-4*jj,upp);q.t+=dt;
   /* Avståndet andas. Han tröttnar sakta, så att man kommer närmare och närmare. När man nästan har honom, eller har prickat honom några gånger,
      tutar han, slår på raketerna och drar ifrån. Den som sladdar och skjuter kommer ikapp oftare, men ingen får ligga i röven på honom */
   q.dm=q.dm==null?30:Math.max(nara-3,q.dm-dt*1.75);q.rus=Math.max(0,(q.rus||0)-dt);q.ruv=Math.max(0,(q.ruv||0)-dt);if(this.t>3&&!q.ruv&&q.s<vag.s3-30&&q.loop==null&&this.jojo.lage!='hem'&&(gap<nara||q.prick>=5&&!jj))this.rusa(bort);
   let mal=cl(FART-.8+(q.dm-gap)*.9,13,q.rus>0?36:28);if(gap<nara-3)mal=Math.max(mal,lv+2+(nara-3-gap)*1.5);if(gap>52)mal=Math.max(4,Math.min(mal,lv-(gap-52)*.7));if(this.t<1.2)mal=Math.min(mal,22);q.v+=cl(mal-q.v,-dt*12,dt*(q.rus>0||gap<nara?26:10));q.vantar=gap>56;if(q.loop!=null)q.v=Math.max(q.v,LV-1);else this.handelser(dt,led,L);
   const a0=vag.at(q.s),alla=L.map(p=>({s:p.s-w.led.L,e:p.bil?p.bil.e:vag.near(p.x,p.z)?.e??0})).filter(o=>Math.abs(o.s-q.s)<9),vid=alla[0];let em=upp>.05?-(a0.w-3.3)*.55/* han håller insidan uppför berget, så att man kommer upp jämsides */:(a0.w-3.6)*Math.sin(q.t*.8);if(vid&&Math.abs(vid.e-em)<4)em=cl(vid.e+(vid.e>em?-4.4:4.4),-(a0.w-2.4),a0.w-2.4);if(q.s>vag.s3)em=0;if(!q.lk&&q.s>LOOP-45)em=LS;q.e9=q.e;if(q.loop!=null){/* runt i loopen, som han lägger ut under sig medan han kör */q.loop+=q.v*dt/LR;this.loop.lagg(Math.min(TAU,q.loop+.35));if(q.loop>=TAU){q.s=LOOP+(q.loop-TAU)*LR;q.e=q.e9=-LS;q.loop=null;q.skak=1;sfx.land({g:.5});w.visaBubbla(w.kung,['haha'],1.4)}}
   else{q.e+=cl(em-q.e,-dt*4,dt*4);q.s+=q.v*dt/cl(1-q.e*a0.k,.75,1.3);if(!q.lk&&q.s>LOOP-26&&!q.spr){q.spr=1;/* han siktar framåt med geléslangen */sfx.splat({g:.8});sfx.toss?.({g:.6,r:.6});this.loop.lagg(.3)}if(!q.lk&&q.s>=LOOP){q.lk=1;q.loop=(q.s-LOOP)/LR;q.s=LOOP;sfx.boost?.({g:.8});sfx.boing({g:.7,r:.7})}}
   // rakt in i sin egen gelé
   if(q.s>=vag.L-3.5){q.s=vag.L-3.5;q.fast=.001;q.v=0;this.krasch()}
   // i ravinen kastar han studsgelé bakåt. Den som har det svårt får färre
   if(w.vard&&q.s>vag.s1+10&&q.s<LASTEN[0]-20&&L.length&&(this.kt-=dt)<0){const p=L.reduce((a,b)=>a.s<b.s?a:b),hn=Math.max(...L.map(p=>p.hn||0));const gel=p.bil?.gel||0/* den som redan har fått gelé på sig får det lättare */;this.kt=1.7+R()*.9+hn*2.2+gel*.5;const ps=p.s-w.led.L,pe=p.bil?p.bil.e:0,sl=q.s+4/* kastet tar en halv sekund, och då har han hunnit tio meter till */,e=cl(pe+(gel>=2?(R()<.5?-1:1)*(2.7+R()*2):(R()-.5)*(2+hn*7+gel*3)),-3.6,3.6);if(sl>ps+20&&!vag.over(sl)&&!vag.over(sl-3)){this.kasta_([sl,e]);if(w.N)w.N.send({t:'g',e:'jgel',q:[Math.round(sl*10)/10,Math.round(e*10)/10]})}}
   // i början tappar han en stjärna då och då: de visar var vägen går
   if(q.s<vag.s2&&(q.n-=q.v*dt)<0){q.n=7.5;const m=vag.plats(q.s-3,q.e);this.stjarna(m.x,m.y+1.6,m.z,(R()-.5)*2,4,(R()-.5)*2)}
   // han går att träffa: då skakar ett paket loss ur lasset och blir stjärnor på vägen, och bilen saktar in
   for(const s of w.skott)if(s.l>0&&(s.x-q.x)**2+(s.z-q.z)**2<8.5&&q.loop==null&&s.y<q.y+4.5&&s.y>q.y-1){s.l=0;this.traff(s)}}
  else if(q.fast){q.fast+=dt}
  // bilen
  const a=vag.plats(q.s,q.e),h=a.h+(q.fast?0:cl((q.e-(q.e9??q.e))/Math.max(dt,.001)/Math.max(q.v,6),-.35,.35))+(q.skak||0)*.12*Math.sin(w.t*31),g=c.g;q.skak=Math.max(0,(q.skak||0)-dt*2.2);q.x=a.x;q.y=a.y-(q.fast&&!q.undan?Math.min(.7,q.fast*3):0);q.z=a.z;q.h=h;g.position.set(a.x,q.y+(this.lage<2?.02*Math.sin(w.t*38):0),a.z);g.rotation.set(-Math.atan2(vag.at(q.s+2).y-vag.at(q.s-2).y,4)+(q.fast&&!q.undan?.16:0),h,(q.skak||0)*.08*Math.sin(w.t*23),'YXZ');for(const o of c.wheels||[])o.children[0]&&(o.children[0].rotation.x+=q.v*dt/.7);
  if(q.loop!=null){this.loop.stall(g,q.loop,0,0);q.x=g.position.x;q.y=g.position.y;q.z=g.position.z}k.iLoop=q.loop!=null&&!q.ute?o=>{o.quaternion.copy(g.quaternion);o.position.set(0,1.22,-.55).applyQuaternion(g.quaternion).add(g.position)}:null;
  if(this.malK){this.malK.x=q.x;this.malK.y=q.y+.4;this.malK.z=q.z}
  if(q.v>3&&q.loop==null){const s=Math.sin(h),co=Math.cos(h);for(const e of[-1,1])if(R()<dt*26)w.P.add(w.C.x+a.x-s*2.6+co*e*1.4,w.C.y+a.y+.3,w.C.z+a.z-co*2.6-s*e*1.4,R()-.5,1+R(),R()-.5,.8,.5+R()*.4,.9,.68,.48,.5,0,-.5);if(this.lage==2)for(const f of c.flames||[]){f.visible=q.rus>0;if(f.visible){f.material.color.setRGB(...LAGA[3]);f.scale.set(1.2,1.5*(.8+R()*.6),1.2)}}if(upp_(this,q)>.5&&R()<dt*9*upp_(this,q))w.P.add(w.C.x+a.x-s*2.9,w.C.y+a.y+1.2,w.C.z+a.z-co*2.9,R()-.5,1.6+R(),R()-.5,1.1,.5+R()*.5,.16,.14,.14,.7,0,-1.2)}
  // kungen sitter i bilen. Han tittar framåt när han kör, och bakåt när han retas, kastar eller väntar
  if(!q.ute){const bak=this.lage<2&&w.film?.namn!='bilarna'||q.vantar||q.ser>0?1:0;q.ser=Math.max(0,q.ser-dt);q.bk=(q.bk||0)+(bak-(q.bk||0))*mot(dt,7);const s=Math.sin(h),co=Math.cos(h);k.x=a.x-s*.55;k.y=q.y+1.22;k.z=a.z-co*.55;k.tronH=k.h=h+Math.PI*q.bk+(bak?.2*Math.sin(w.t*.9):0);if(k.lage!='tron')k.byt('tron');k.o.visible=true;if(q.vantar&&run&&(q.rop=(q.rop||0)-dt)<0){q.rop=5;w.visaBubbla(k,['haha'],1.4);sfx.mega({r:.7,g:.4})}}
  if(this.lage==2)others([{v:q.v,r:.8,g:cl(1.2-Math.hypot(a.x-w.egna[0].x,a.z-w.egna[0].z)/60,0,1)}])}
 traff(s){const w=this.w,q=this.k,p=s.p;w.bst(s.x,s.y,s.z,16,6,[[1,1.05,1.2],rgb(w.kf,1.2)],.3,0,8);sfx.hit({g:.6});q.skak=1;if(!p.egen)return;p.vilse=0;w.kombo(p,.5);q.hits++;q.prick=(q.prick||0)+1;q.v*=.95;if(p.hj)p.hj=Math.max(0,p.hj-.005);
  const o=q.lass.pop(),ps=p.s-w.led.L,vag=this.vag;if(o){o.visible=false;sfx.pop();w.bst(q.x,q.y+2.4,q.z,20,7,[[.9,.1,.15],[1,.8,.2],[1,1,1]],.3,1,6)}if(q.hits%3==1)sfx.mega({r:.9,g:.35});
  // stjärnorna landar på vägen mellan honom och den som sköt
  for(let i=0;i<(o?3:q.hits%2);i++){const m=vag.plats(lp(ps,q.s,.45+.14*i),lp(p.bil?.e??0,q.e,.4)+(R()-.5)*1.5);this.stjarna(q.x,q.y+2.2,q.z,(m.x-q.x)/.9,7,(m.z-q.z)/.9)}}
 // en klump studsgelé landar på vägen framför spelaren och ligger kvar och studsar en stund
 kasta_([s,e]){const w=this.w,q=this.k,k=w.kung,B=this.V.bil;if(!B.ihand2){B.ihand2=new THREE.Mesh(new THREE.IcosahedronGeometry(.8,3),this.V.klumpM);B.ihand2.visible=false;w.root.add(B.ihand2)}q.ser=1.6;
  /* han tar sats först, så att man hinner se att det kommer något. Klumpen landar där det var tänkt */k.kasta(h=>{if(this.klet.length>=10)this.klet.shift();const m=this.vag.plats(s,e),T=.6;this.klet.push({s,e,x:m.x,g:m.y,z:m.z,t:-T,T,x0:h.x,y0:h.y,z0:h.z});sfx.toss({g:.35,r:.7})},B.ihand2)}
 // han kör in i sin egen gelé under bågen, flyger ur bilen och landar på toppen av den
 krasch(){const w=this.w,k=w.kung,q=this.k;this.bvq=-11;sfx.splat({g:1});sfx.boing({g:1,r:.6});sfx.thud?.({g:.8});w.skaka(.9);w.bst(q.x,q.y+1.5,q.z,90,13,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.55,0,12);q.ute={t:0,x:k.x,y:k.y,z:k.z};for(const o of q.lass)o.visible=false;LJUDK()}
/* ---------- det som händer på vägen ----------
    Allt utlöses av var kungen är, så att man ser honom göra det och hinner se vad som kommer:
    tornet som rasar och blir en bro över vägen, studsmattorna han tappar, lasset han slänger av. Loopen och jojon finns i jaktspratt.js */
 rusa(bort){const w=this.w,q=this.k;q.rus=1.7;q.ruv=6.5;q.dm=bort;q.prick=0;q.ser=1.3;q.skak=.6;sfx.boost?.({g:.8});sfx.tuta?.(3);w.visaBubbla(w.kung,['haha'],1.3);const s=Math.sin(q.h),c=Math.cos(q.h);w.bst(q.x-s*2.8,q.y+.8,q.z-c*2.8,34,8,[[2.4,1.4,.4],[.9,.9,.9],[.8,.75,.7]],.6,0,1)}
 byggHandelser(sten){const w=this.w,vag=this.vag;
  // tornet: fyra stenblock på varandra, på kanten till vänster vägg
  {const a=vag.at(TORN),i=Math.round(TORN/DS),pv=vag.pv[i],ph=vag.ph[i],g=this.torn=new THREE.Group(),L=[],hd=1+.22*Math.sin(TORN*.043)+.13*Math.sin(TORN*.117+2),hv=a.y+pv[3][1]*hd,hh=a.y+ph[4][1]*hd,e0=a.w+pv[3][0]+1.6,bredd=a.w*2+pv[3][0]+ph[4][0];let y=0;
   [[3,10],[2.5,9],[2.7,9],[2.3,7],[1.5,4]].forEach(([r,h],k)=>{const c=new THREE.CylinderGeometry(r*.9,r,h,10,3).toNonIndexed(),p=c.attributes.position;for(let n=0;n<p.count;n++){const x=p.getX(n),yy=p.getY(n),z=p.getZ(n),d=1+.09*Math.sin(x*2.1+yy*1.7+k)+.08*Math.sin(z*2.3-yy*1.3+k*2);p.setX(n,x*d);p.setZ(n,z*d)}c.translate((k%2-.5)*.3,y+h/2,0);y+=h-.5;L.push(tint(c,['#c4643c','#d98850','#b9552f','#dd9460','#c4643c'][k]))});const geo=mergeGeometries(L);geo.computeVertexNormals();
   const o=new THREE.Mesh(geo,this.tornM=sten);o.castShadow=o.receiveShadow=true;g.add(o);const q=vag.plats(TORN,e0);g.position.set(q.x,hv-.6,q.z);g.rotation.order='YXZ';g.rotation.y=a.h;w.root.add(g);/* faller åt höger tvärs över vägen och vilar på andra väggens kant */this.tv={f:0,v:0,a:0,slut:Math.PI/2-Math.atan2(hh+1.6-hv,bredd+1),t:-1}}
  // studsmattorna och lasset
  this.mattor=MATTOR.map(s=>{const a=vag.at(s),o=new THREE.Mesh(blob(12),this.V.klumpM);o.position.set(a.x,a.y-.25,a.z);o.rotation.y=a.h;o.scale.setScalar(.01);o.visible=false;o.userData.ejMark=1;w.root.add(o);return{s,w:a.w,o,k:0,pa:0,q:0,vq:0}});
  this.tunna=new THREE.Mesh(new THREE.IcosahedronGeometry(1.1,3),this.V.klumpM);this.tunna.visible=false;w.root.add(this.tunna);
  this.lador=Array.from({length:7},()=>{const o=w.M.make('parcel');o.scale.setScalar(.78);o.visible=false;w.root.add(o);return{o,a:0}});}
 handelser(dt,led,L){const w=this.w,q=this.k,vag=this.vag,hn=Math.max(0,...L.map(p=>p.hn||0));
  // tornet: han kör in i väggen så att det börjar luta
  if(this.tv.t<0&&q.s>TORN-3){this.tv.t=0;q.skak=1.4;q.e+=1.2;w.skaka(.5);sfx.thud?.(1);sfx.wood?.({g:.6,r:.6});w.visaBubbla(w.kung,['utrop'],.9);const m=vag.plats(TORN,vag.at(TORN).w+1);w.bst(m.x,m.y+2,m.z,40,9,[[.9,.6,.4],[.75,.42,.28]],.8,0,7)}
  // mattorna: en klump far av lasset och breder ut sig över hela vägen
  for(const m of this.mattor)if(!m.pa&&q.s>m.s+5){m.pa=.001;m.fx=q.x;m.fy=q.y+2.2;m.fz=q.z;sfx.toss?.({g:.6,r:.7})}
  // lasset: han slänger av sina paket. De studsar mot en och ligger kvar, och man får krossa dem
  if(q.s>LASTEN[0]&&q.s<LASTEN[1]&&(q.s<LOOP-42||q.s>LOOP+22)&&(this.lt=(this.lt||0)-dt)<0){this.lt=1.15;const o=this.lador.find(o=>!o.a);if(o){const n=this.ln=(this.ln||0)+1,e=[-2.6,1.4,2.8,-.8][n%4]*Math.min(1,vag.at(q.s).w/5),s=q.s-3;Object.assign(o,{a:1,t:0,s,v:5/* glider vidare framåt */,e,e0:q.e,y:2.6,vy:7,rx:0,hit:0});o.o.visible=true;q.ser=1;const u=q.lass.find(u=>u.visible);if(u&&n%2){u.visible=false;q.lass.splice(q.lass.indexOf(u),1)}sfx.toss?.({g:.45,r:.9})}}}
 // det som händer fortsätter även när kungen har kört förbi
 handelseSteg(dt){const w=this.w,vag=this.vag;if(!this.torn)return;
  {const T=this.tv;if(T.t>=0&&T.t<9){T.t+=dt;if(!T.klar){/* vinglar först, och faller sedan fortare och fortare */const vg=T.t<.55?.03*Math.sin(T.t*26):0;if(T.t>.4){T.v+=dt*(.35+3.4*Math.sin(Math.max(.1,T.a)));T.a+=T.v*dt}if(T.a>=T.slut){T.a=T.slut;if(T.v>.5){T.v*=-.16;if(!T.duns){T.duns=1;sfx.bang?.({g:.7});sfx.thud?.(1);w.skaka(1.1);const a=vag.at(TORN);for(const e of[-1,-.3,.4,1]){const m=vag.plats(TORN,e*(a.w+2));w.bst(m.x,m.y+9,m.z,22,7,[[.92,.66,.46],[.8,.48,.32],[.7,.36,.24]],1.1,0,8)}}}else{T.v=0;T.klar=1}}this.torn.rotation.z=(T.a+vg);}
    // grus som regnar ner från bron en stund
    if(T.duns&&R()<dt*22){const m=vag.plats(TORN+(R()-.5)*3,(R()-.5)*2*vag.at(TORN).w);w.P.add(w.C.x+m.x,w.C.y+m.y+8.5,w.C.z+m.z,0,-1,0,1.1,.16+R()*.2,.8,.46,.3,1,0,14)}}}
  for(const m of this.mattor){if(!m.pa)continue;if(m.pa<1){m.pa=Math.min(1,m.pa+dt/.5);const o=this.tunna,p=m.o.position,k=m.pa;o.visible=k<1;o.position.set(lp(m.fx,p.x,k),lp(m.fy,p.y+.3,k)+Math.sin(k*Math.PI)*3,lp(m.fz,p.z,k));if(k>=1){m.o.visible=true;m.vq=5;sfx.splat({g:.8});sfx.plop({g:.6,r:.6});w.bst(p.x,p.y+.5,p.z,34,9,[rgb(LILA,1.5),rgb('#e59bff',1.3),[1,1,1]],.42,0,12)}continue}
   m.k=Math.min(1,m.k+dt*3);m.vq+=(-m.q*110-m.vq*6)*dt;m.q+=m.vq*dt;const e=cl(m.q,-.5,.6),k=sm(0,1,m.k);m.o.scale.set(m.w*1.0*k*(1-e*.12),.55*k*(1+e)*(1+.05*Math.sin(w.t*4+m.s)),3.1*k*(1-e*.3))}
  for(const o of this.lador){if(!o.a)continue;o.t+=dt;if(o.v>0)o.v=Math.max(0,o.v-dt*3);o.s=Math.min(vag.L-40,o.s+o.v*dt);o.e+=(o.e-0)*0;const k=cl(o.t/.9,0,1);const e=lp(o.e0,o.e,k);o.ee=e;o.vy-=24*dt;o.y+=o.vy*dt;if(o.y<0){o.y=0;if(o.vy<-3){o.vy*=-.42;sfx.wood?.({g:.2,r:1.2})}else o.vy=0}const a=vag.plats(o.s,e);if(o.y>.05)o.rx+=dt*7;else o.rx+=(Math.round(o.rx/(Math.PI/2))*Math.PI/2-o.rx)*mot(dt,14);o.o.position.set(a.x,a.y+o.y+.02,a.z);o.o.rotation.set(o.y>.05?o.rx:0,a.h+o.e,0,'YXZ');
   const bak=Math.min(...w.sp.filter(p=>!p.borta&&(p.bil||p.fs)).map(p=>p.s-w.led.L));if(o.hit||o.s<bak-20){o.a=0;o.o.visible=false}}}
 // bilen kör på en matta och far iväg högt upp, snurrar ett varv och tar stjärnorna däruppe
 studs(p,q,m,g){const w=this.w;q.mt=w.t+1.5;q.luft=true;q.y=Math.max(q.y,g)+.1;q.vy=14.5;q.snurr=1;q.sdir=q.e>0?-1:1;q.v=Math.max(q.v,20);q.boost=Math.max(q.boost,.6);q.bl=Math.max(q.bl,1);m.vq=-9;if(q.sladd)this.slapp(p,false);sfx.boing({g:1,r:.9});sfx.trick?.({g:.6});say(p.char,'glad');w.ui.skak(p.i,.4);w.bst(p.x,p.y+.6,p.z,26,8,[rgb(LILA,1.5),[1,1,1]],.34,0,9);for(let k=0;k<7;k++){const n=(k+1)/8,a=vag_(this,q.s+n*q.v*1.11);this.stjarna(a.x,a.y+1.2+Math.sin(n*Math.PI)*3.6,a.z)}}
 krockar(p,q,g){const w=this.w,vag=this.vag;
  for(const o of this.lador)if(o.a&&!o.hit&&o.t>.35&&Math.abs(o.s-q.s)<2.1&&Math.abs(o.ee-q.e)<1.9&&q.y<g+o.y+1.6){/* krasch! Paketet går i bitar och ur det far stjärnor */o.hit=1;const a=o.o.position;sfx.wood?.({g:.8});sfx.pop();sfx.hit({g:.5});w.bst(a.x,a.y+.8,a.z,34,10,[[.9,.1,.15],[1,.8,.2],[1,1,1],[.72,.45,.25]],.4,1,9);w.ui.skak(p.i,.25);say(p.char,'glad');w.kombo?.(p,.4);for(let k=0;k<4;k++){const m=vag.plats(q.s+13+k*3.2,q.e*.8+(k%2-.5));this.stjarna(a.x,a.y+1,a.z,(m.x-a.x)/.8,8,(m.z-a.z)/.8)}}}
 // ---------- vännen och den andra paddan ----------
 // Pirat-L åker med den första spelaren vid den här skärmen, bakom föraren
 van(v,dt){const w=this.w,p=w.egna[0],b=this.b[p.i];if(v!==w.van[0]||!b)return false;
  // vännen hoppar först, och sitter sedan och väntar där bak
  if(!p.bil&&!v.bilen){const F=v.fard;if(!F)return false;const f0=F.t-KLIV-SJUNK,d=this.banSteg(v,F,dt),f=F.t-KLIV-SJUNK,topp=F.u/KG;v.v=0;v.vx=v.vz=0;const k=cl((f-topp-.1)/1.0,0,1),hp=d==1?.3:0;v.f.akt=f<0?null:f<topp+.1?'studs':k<1?null:'aka';if(f0<0&&f>=0)v.f.sn=null;v.f.volt=k>0&&k<1;v.f.volta?.(k>0&&k<1?TAU*2*(1-Math.pow(1-k,1.3)):0);w.ritaVan(v,dt,false,d!=1);v.f.g.scale.set(1.12*(1+hp*.5),1.12*(1-hp),1.12*(1+hp*.5));if(d<3)return true;
   v.f.volt=false;v.f.volta?.(0);v.bilen=1;this.b[p.i].duns=1;sfx.land({g:.6});sfx.squash({g:.4});w.bst(b.x,b.y+.3,b.z,16,5,[[.95,.8,.6]],.4,0,2);w.visaBubbla(v,['bil','utrop'],2.2)}
  const q=p.bil||VILA,s=Math.sin(b.h),c=Math.cos(b.h),mc=b.c.mc;v.bilen=1;v.x=b.x-s*(mc?.95:1.0);v.z=b.z-c*(mc?.95:1.0);v.y=b.y+(mc?.72:.78);v.h=b.h;v.v=0;v.vy=0;v.f.g.position.set(v.x,v.y,v.z);E.set(-q.pitch,b.h,(mc?q.lean:q.tilt)||0);v.f.g.rotation.copy(E);v.f.g.scale.setScalar(.92);if(q.snurr>0||q.loop!=null){/* vännen följer med bilen runt */const G=b.c.g;v.f.g.position.set(0,mc?.72:.78,mc?-.95:-1).applyQuaternion(G.quaternion).add(G.position);v.f.g.quaternion.copy(G.quaternion)}v.f.lut=-q.st*.6;v.f.akt=q.framme||q.boost>0||q.luft||q===VILA?'akajubel':'aka';v.f.gun.visible=false;v.f.quality?.(8);v.f.update(dt,0,false,false,0);v.f.gun.visible=false;return true}
 // figuren på den andra paddan: dess bil ritas där den är
 fjarr(p,dt){const b=this.b[p.i];if(!b)return false;if(!p.fs||!p.til){if(b.fj){/* inte kvar i bilen */}return false}if(!b.fj){b.fj={s:START,e:b.e,ve:0,v:FART,st:0,slip:0,pitch:0,tilt:0,nose:0,sq:.9,wheel:0,lean:0,whe:0,boost:0,bl:0,dl:0,vingel:0};b.c.g.visible=true;b.c.drv.visible=true;if(this.lage<2){this.lage=2;this.t=0;this.gomGele();if(this.kl)this.w.root.remove(this.kl)}}
  const q=b.fj,n=this.vag.near(p.x,p.z),a=n?this.vag.at(n.s):null;q.v=Math.hypot(p.vx,p.vz);q.st+=(cl(-ang(p.til.h-(a?a.h:p.til.h))*2.5,-1,1)-q.st)*mot(dt,6);q.luft=p.luft;p.f.g.visible=false;p.sh.visible=false;const la=n&&Math.abs(n.s-LOOP)<LR+3?this.loop.vinkel(p.x,p.y,p.z):null;if(la!=null)this.loop.lagg(TAU);if(la!=null||q.la)q.pitch=la||0;q.la=la;this.posera(b,q,dt,p.x,p.y,p.z,p.h,la!=null?la:a?Math.atan2(this.vag.at(n.s+1.2).y-this.vag.at(n.s-1.2).y,2.4):0,p.char);b.x=p.x;b.y=p.y;b.z=p.z;b.h=p.h;if(n)p.s=this.w.led.L+n.s;return true}
 // ---------- kameran: bakom bilen, längs vägen ----------
 kamera(v,p,dt,delad){const w=this.w,q=p.bil,C=w.C,c=v.cam,yaw=p.yaw,fart=cl(q.v/FART,0,1.45),bo=v.jb=(v.jb||0)+((q.boost>0?1:0)-(v.jb||0))*mot(dt,4),fov=(delad?62:60)+9*fart+7*bo;if(Math.abs(c.fov-fov)>.05){c.fov=fov;c.updateProjectionMatrix()}
  if(v.jx==null){v.jx=p.x;v.jz=p.z;v.jy=p.y;v.jt=0;v.jp=c.position.clone().sub(C);v.jq=V3(p.x,p.y+1.5,p.z)}v.jt+=dt;v.jx+=(p.x-v.jx)*mot(dt,22);v.jz+=(p.z-v.jz)*mot(dt,22);v.jy+=(p.y-v.jy)*mot(dt,p.bil.luft?3.5:9);
  if(q.loop!=null||q.ef>0){/* runt i loopen åker kameran med, och glider sedan tillbaka till sin vanliga plats */const o=this.loop,a=q.loop??TAU+(q.s-LOOP)/LR,D=7.4-1.1*bo+(delad?.6:0),P=V3(0,0,0),T=V3(0,0,0),U=V3(0,1,0);o.kamera(a,q.loop!=null?q.le:q.e+LS,D,3.15,P,T,U);if(q.loop==null){const k=1-sm(0,.7,q.ef),s=Math.sin(yaw),co=Math.cos(yaw);P.lerp(V3(p.x-s*D,p.y+3.15,p.z-co*D),k);T.lerp(V3(p.x+s*5,p.y+1.25,p.z+co*5),k);U.lerp(V3(0,1,0),k)}c.up.copy(U).normalize();c.position.copy(P).add(C);c.lookAt(T.x+C.x,T.y+C.y,T.z+C.z);c.up.set(0,1,0);v.jx=p.x;v.jy=v.y=v.my=p.y;v.jz=p.z;v.jt=9;v.jp=P;v.jq=T;v.focus.set(C.x+p.x,C.y+p.y,C.z+p.z);v.fx=v.px=p.x;v.fz=v.pz=p.z;return}
  const D=7.4-1.1*bo+(delad?.6:0),hh=3.15+(delad?.3:0),pos=V3(v.jx-Math.sin(yaw)*D,v.jy+hh,v.jz-Math.cos(yaw)*D),to=V3(v.jx+Math.sin(yaw)*5,v.jy+1.25,v.jz+Math.cos(yaw)*5);
  if(q.framme&&this.k){/* framme: bilden tar in bågen och kungen i gelén */const k=sm(0,1.6,(q.ft=(q.ft||0)+dt));to.lerp(V3(this.k.x,this.k.y+2.6,this.k.z),k*.75);pos.y+=k*1.2}
  {/* mjukt från hoppet ner till bilen */const k=sm(0,1.1,v.jt);if(k<1){pos.lerpVectors(v.jp,pos,k);to.lerpVectors(v.jq,to,k)}}
  c.position.copy(pos).add(C);if(v.sk>0){v.sk=Math.max(0,v.sk-dt*2.2);const a=v.sk*v.sk*.45,t=w.t;c.position.x+=Math.sin(t*61)*a;c.position.y+=Math.sin(t*47+1)*a*.8;c.position.z+=Math.cos(t*53)*a}c.lookAt(to.x+C.x,to.y+C.y,to.z+C.z);v.focus.set(C.x+p.x+Math.sin(yaw)*8,C.y+p.y,C.z+p.z+Math.cos(yaw)*8);v.y=p.y;v.my=p.y;v.fx=v.px=p.x;v.fz=v.pz=p.z}
 // ---------- varje steg ----------
 steg(dt,run){const w=this.w,vag=this.vag,D=this.D;if(!this.b.length&&w.sp)this.redo();if(!this.k)return;this.t+=dt;
  if(this.kl){const o=this.kl;if(this.vaxer&&!this.kk){sfx.plop({g:.7,r:.7});sfx.boing({g:.5,r:.7});w.bst(this.kx,this.ky+.3,this.kz,26,6,[rgb(LILA,1.5),[1,1,1]],.3,0,6)}this.kk=Math.min(1,(this.kk||0)+(this.vaxer?dt*2.2:0));{const v=w.van[0];if(v&&!v.fard&&!v.bilen&&this.kk>.9&&!v.sprang&&!v.skutt){v.fard=this.bana(v,0,0,0);const b=this.b[w.egna[0].i],mc=b.c.mc;v.fard=this.bana(v,b.x-Math.sin(b.h),b.y+.72,b.z-Math.cos(b.h))}}this.kvq=(this.kvq||0)+(-(this.kq||0)*120-(this.kvq||0)*7)*dt;this.kq=(this.kq||0)+this.kvq*dt;const s=sm(0,1,this.kk)*(1+.05*Math.sin(w.t*5)),e=cl(this.kq,-.5,.6);o.scale.set(2.2*s*(1-e*.4),.8*s*(1+e),2.2*s*(1-e*.4));
   if(run&&!w.blickar)for(const p of w.egna)if(!p.bil&&!p.lyft&&!p.brand&&!p.tillBil&&this.kk>.6&&Math.hypot(p.x-this.kx,p.z-this.kz)<2.5)this.kasta(p);
   if(this.lage>1&&w.egna.every(p=>p.bil)){/* när den sista har lämnat pelaren städas den */w.root.remove(o);this.kl=null;this.gomGele()}}
  for(const b of this.b)if(b.duns>0&&!b.p.bil){b.duns=Math.max(0,b.duns-dt*1.6);b.c.body.position.y=-.16*b.duns*Math.cos((1-b.duns)*16)}
  if(this.lage==2&&run){// kompisen har redan kört iväg: då flyger man till sin egen bil i en bubbla
   for(const p of w.egna)if(!p.bil&&!p.lyft&&!p.brand&&!p.tillBil&&w.sp.some(o=>o!==p&&(o.bil?.lt>4||o.fs))){const b=this.b[p.i];p.lyft={t:.6,x:p.x,y:p.y,z:p.z,q:{x:b.x,y:b.y,z:b.z,s:w.led.L,yaw:b.h+Math.PI,tillBil:1}};sfx.bubble();say(p.char,'glad')}else if(!p.bil&&p.tillBil&&!p.brand)this.borja(p);
   // alla framme: berättelsen går vidare
   const L=w.egna.filter(p=>p.bil);if(w.vard&&this.k.fast>2.2&&L.length&&L.every(p=>p.bil.framme)&&!this.klar){this.klar=1;w.hand_(w.led.d.hander.length-1)}}
  // före macken hör bilen och kungen till hoppskolan: där kör han sönder rampen
  if(this.lage)this.kungen(dt,run);if(this.lage>1){this.handelseSteg(dt);if(this.loop.lagd)this.loop.steg(dt);this.jojo.steg(dt,run&&!w.blickar)}
  // gelén under bågen dallrar
  {this.bvq+=(-this.bq*60-this.bvq*4)*dt;this.bq+=this.bvq*dt;const e=cl(this.bq,-.4,.5),o=this.berg,b=this.bk??1/* kungen dricker upp den före striden */,bb=.35+.65*b;o.visible=b>.02;o.scale.set(6*(1-e*.3)*bb,3.3*(1+e)*(1+.02*Math.sin(w.t*2.2))*b,4.2*(1-e*.3)*bb)}
  // kungen flyger ur bilen och landar på gelén
  {const u=this.k.ute,k=w.kung;if(u&&!u.klar){u.t+=dt;const o=this.berg.position,T=1.15,n=cl(u.t/T,0,1);k.x=lp(u.x,o.x,n);k.z=lp(u.z,o.z-.5,n);k.y=lp(u.y,o.y+6.45*(1+cl(this.bq,-.4,.5)),n)+Math.sin(n*Math.PI)*5.5;k.tronH=k.h=this.k.h+Math.PI+(n<1?n*TAU*2:0);if(n>=1&&!u.landat){u.landat=1;this.bvq=-7;k.byt('yr');sfx.boing({g:.8,r:.8});w.visaBubbla(k,['utrop'],1.2)}if(u.landat&&k.lage!='yr')k.byt('yr')}}
  // stjärnorna på vägen
  {let n=0;this.sak=this.sak.filter(o=>{if(o.tagen)return false;if(!o.fri){o.vy-=22*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;if(o.y<o.g&&o.vy<0){o.g=vag.H(o.x,o.z)+.95;o.y=o.g;if(o.vy>-3){o.fri=1}else{o.vy*=-.4;o.vx*=.4;o.vz*=.4}}}D.position.set(o.x,o.y+(o.fri?Math.sin(w.t*2.4+o.f)*.12:0),o.z);D.rotation.set(0,w.t*3+o.f,0);D.scale.setScalar(.95);D.updateMatrix();this.sM.setMatrixAt(n++,D.matrix);return true});this.sM.count=n;this.sM.instanceMatrix.needsUpdate=true;
   // de som alla har kört förbi tas bort
   if(this.lage==2&&(this.rensT=(this.rensT||0)-dt)<0){this.rensT=1;const L=w.sp.filter(p=>!p.borta&&(p.bil||p.fs)),bak=L.length?Math.min(...L.map(p=>p.s))-w.led.L-25:-1;this.sak=this.sak.filter(o=>{const m=vag.near(o.x,o.z);return!m||m.s>bak});this.klet=this.klet.filter(j=>j.s>bak)}}
  // geléklumparna: en båge från kungen, sedan studsar de på stället
  {let n=0,r=0;D.rotation.set(0,0,0);for(const j of this.klet){const t0=j.t;j.t+=dt;let x=j.x,y,z=j.z,sq=0;if(j.t<0){const k=1+j.t/j.T;x=lp(j.x0,j.x,k);z=lp(j.z0,j.z,k);y=lp(j.y0,j.g,k)+Math.sin(k*Math.PI)*5;D.position.set(j.x,j.g+.1,j.z);D.scale.setScalar(1.5*(1.6-.6*k));D.updateMatrix();this.rM.setMatrixAt(r++,D.matrix)}else{if(t0<0){sfx.plop({g:.4});w.bst(j.x,j.g+.3,j.z,10,4,[rgb(LILA,1.4)],.26,0,8)}const b=Math.abs(Math.sin(j.t*3.4));y=j.g+b*1.5*(j.tagen?0:1);sq=.35*(1-b)}if(j.tagen){j.d=(j.d||0)+dt;if(j.d>.3)continue}D.position.set(x,y+.55,z);D.scale.set(1.15*(1+sq*.5),1.15*(1-sq),1.15*(1+sq*.5));D.updateMatrix();this.kM.setMatrixAt(n++,D.matrix)}this.kM.count=n;this.rM.count=r;this.kM.instanceMatrix.needsUpdate=this.rM.instanceMatrix.needsUpdate=true}
  this.sken.klar();if(this.lage>=2&&!w.egna.some(p=>p.bil))for(const p of w.egna)engine(p.i,null)}
 // kungen som ett mål för den som siktar från bilen
 sikte(){const q=this.k;if(!(this.lage==2&&q&&!q.fast))return[];const m=this.malK||(this.malK={s:1.5,r:2.6,lage:'ga'});m.x=q.x;m.y=q.y+.4;m.z=q.z;const j=this.jojo.sikte();return j?[j,m]:[m]}
 slapp_(){this.jojo?.slapp();this.sken.bort();for(const p of this.w.egna)engine(p.i,null);others([])}}
/* det filmen 'bilarna' kan be om */
export const BILVERB={
 tutar:f=>{const w=f.w;sfx.tuta?.(3);w.visaBubbla(w.kung,['haha'],1.5,1.5);w.kung.garva?.();sfx.mega({r:.7,g:.35})},
 // de egna bilarna skuttar till: de har väntat
 vaknar:f=>{const w=f.w,J=w.biljakt;J.b.forEach((b,i)=>w.senare(.12+i*.25,()=>{b.duns=1;sfx.boost?.({g:.35});sfx.spark?.(1);w.bst(b.x-Math.sin(b.h)*1.4,b.y+.3,b.z-Math.cos(b.h)*1.4,16,4,[[.9,.88,.85],[1,1,1]],.4,0,-.5)}))},
 uppvid:f=>f.w.biljakt.stallupp(),vaxer:f=>{f.w.biljakt.vaxer=1}};
const vag_=(J,s)=>J.vag.at(s),upp_=(J,q)=>sm(J.vag.s2+80,J.vag.s3,q.s),LJUDK=()=>{sfx.mega({r:.5,g:.6})};
