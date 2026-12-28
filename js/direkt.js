// Direktkoppling mellan två skärmar, utan spelserver. Samma gränssnitt som Net i net.js.
// En öppen förmedling (PeerJS egen, gratis och utan konto) hjälper skärmarna att hitta varandra. Den ser bara koden och
// anslutningsuppgifterna. Själva loppet går krypterat direkt mellan skärmarna (WebRTC) och passerar aldrig förmedlingen.
// Meddelandena till förmedlingen följer PeerJS eget format, för annat släpps inte fram.
// Höj PROTO när meddelandena ändras så att en äldre version av spelet inte längre kan vara med.
const PRE='k7q2xv9r-',Q=new URLSearchParams(location.search),TEST=Q.has('test'),PROTO=TEST&&+Q.get('proto')||12,RELAY=TEST&&Q.get('relay')||'wss://0.peerjs.com/peerjs?key=peerjs',ICE={iceServers:[{urls:'stun:stun.l.google.com:19302'}],...(TEST&&Q.has('block')?{iceTransportPolicy:'relay'}:{})};
const rnd=()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>(x%36).toString(36)).join(''),nap=ms=>new Promise(r=>setTimeout(r,ms));
const fel=k=>Object.assign(new Error(k),{k});
export const DIREKT=!!(self.RTCPeerConnection&&self.WebSocket);
// kopplingen till förmedlingen
class Relay{constructor(id,token,on){Object.assign(this,{id,token,on})}
 open(){return new Promise((ok,no)=>{let w;try{w=this.w=new WebSocket(`${RELAY}&id=${this.id}&token=${this.token}&version=1.5.5`)}catch{no(fel('natlos'));return}
  const to=setTimeout(()=>{no(fel('natlos'));w.close()},9000);
  w.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(m.type=='OPEN'){clearTimeout(to);this.hb=setInterval(()=>this.send({type:'HEARTBEAT'}),5000);this.up=true;ok()}else if(m.type=='ID-TAKEN')no(fel('tagen'));else if(m.type=='ERROR')no(fel('natlos'));else this.on(m)};
  w.onclose=w.onerror=()=>{clearTimeout(to);clearInterval(this.hb);no(fel('natlos'));if(this.up){this.up=false;this.down&&this.down()}}})}
 send(m){if(this.w&&this.w.readyState==1)this.w.send(JSON.stringify(m))}
 close(){this.down=null;clearInterval(this.hb);this.w&&this.w.close()}}
export class Direkt{
 // kod: fyra siffror. Den som skapar spelet har id 1 och den som går med har id 2, även efter ett avbrott
 constructor(on,kod,skapar){this.on=on;this.direkt=true;this.kod=kod;this.id=skapar?1:2;this.peers=[this.id];this.adr=PRE+kod.join('-');this.g=skapar?null:rnd();this.token=rnd();this.up=false;this.slut=false;this.stangd=false;this.ut=0;this.inn=-1;this.miss=0;
  this.vis=()=>{if(!document.hidden){if(this.up)this.miss=Math.max(this.miss,3);this.vack&&this.vack()}};document.addEventListener('visibilitychange',this.vis);
  this.tick=setInterval(()=>{if(!this.up)return;this.miss++;this.skicka({t:'hb'});
   // en låst padda tappar kontakten helt. En padda som bygger banan kan vara tyst en stund men har kontakten kvar
   if(this.miss>(this.pc&&this.pc.connectionState=='connected'&&!this.kor?15:this.kor?5:3))this.ner()},1000)}
 get host(){return this.id===Math.min(...this.peers)}
 connect(){return this.id==1?this.oppna():this.ring()}
 // ---- den som skapar spelet ligger kvar hos förmedlingen, så att kompisen kan komma tillbaka ----
 async oppna(){const r=this.r=new Relay(this.adr,this.token,m=>this.fran(m));await r.open();if(this.stangd){r.close();throw fel('stangd')}r.down=()=>this.oppnaIgen()}
 async oppnaIgen(){for(let n=0;!this.stangd;n++){await this.paus(Math.min(15000,1000*2**n));if(this.stangd)return;try{await this.oppna();return}catch{}}}
 // väntar en stund, men fortsätter direkt när skärmen tänds igen
 paus(ms){return new Promise(ok=>{const klar=()=>{clearTimeout(t);this.vack=null;ok()};let t=setTimeout(function f(){document.hidden?t=setTimeout(f,1000):klar()},ms);this.vack=klar})}
 async fran(m){const p=m.payload;if(!p||typeof p!=='object')return;
  if(m.type=='CANDIDATE'){if(m.src===this.mot&&p.connectionId===this.c)this.kand(p.candidate);return}if(m.type!='OFFER'||!p.sdp||!p.metadata)return;
  const{g,p:v}=p.metadata;if(this.up&&g!==this.g){this.r.send({type:'LEAVE',dst:m.src});return}
  if(this.up)this.ner();this.mot=m.src;this.g=g;this.c=p.connectionId;const pc=this.ny(v===PROTO?'':'version');
  try{await pc.setRemoteDescription(p.sdp);this.tomKand();await pc.setLocalDescription();if(pc!==this.pc)return;setTimeout(()=>{if(pc===this.pc&&!this.up&&!this.stangd)this.on({t:'natet'})},13000);this.r.send({type:'ANSWER',dst:m.src,payload:{sdp:pc.localDescription.toJSON(),type:'data',connectionId:this.c}})}catch(e){console.warn('direkt',e)}}
 // ---- den som går med ringer upp ----
 async ring(){const c='dc_'+rnd();let svar,ned;const vanta=new Promise((ok,no)=>{svar=ok;ned=no});vanta.catch(()=>{});
  const r=this.r=new Relay(rnd(),rnd(),m=>{const p=m.payload||{};if(m.type=='EXPIRE'){ned(fel('ingen'));return}if(m.type=='LEAVE'){ned(fel('upptagen'));return}if(p.connectionId!==c)return;if(m.type=='CANDIDATE')this.kand(p.candidate);else if(m.type=='ANSWER')svar(p.sdp)});
  let pc;try{await r.open();if(this.stangd)throw fel('stangd');r.down=()=>ned(fel('natlos'));this.mot=this.adr;this.c=c;pc=this.ny();const uppe=new Promise((ok,no)=>{this.uppe=ok;this.nekad=k=>no(fel(k))});uppe.catch(()=>{});
   await pc.setLocalDescription();r.send({type:'OFFER',dst:this.adr,payload:{sdp:pc.localDescription.toJSON(),type:'data',connectionId:c,label:'spel',reliable:true,serialization:'json',metadata:{g:this.g,p:PROTO}}});
   const sdp=await Promise.race([vanta,nap(10000).then(()=>{throw fel('ingen')})]);await pc.setRemoteDescription(sdp);this.tomKand();
   await Promise.race([uppe,nap(13000).then(()=>{throw fel('natet')})]);if(this.stangd)throw fel('stangd')
  }catch(e){if(pc&&pc===this.pc&&!this.up){pc.close();this.pc=null}throw e.k?e:fel('natet')}finally{r.close()}}
 async ringIgen(){if(this.ringer)return;this.ringer=true;for(let n=0;!this.stangd&&!this.slut&&!this.up&&n<60;n++){await this.paus(Math.min(15000,1000*2**n));if(this.stangd||this.slut||this.up)break;try{await this.ring()}catch(e){if(e.k=='version')this.on({t:'olik'})}}this.ringer=false}
 // ---- själva kopplingen ----
 ny(nej=''){if(this.pc)this.pc.close();const pc=this.pc=new RTCPeerConnection(ICE),mot=this.mot,c=this.c;this.ko=[];
  pc.onicecandidate=e=>{if(e.candidate&&pc===this.pc)this.r.send({type:'CANDIDATE',dst:mot,payload:{candidate:e.candidate.toJSON(),type:'data',connectionId:c}})};
  // två rör: ett säkert för händelser och ett snabbt för lägen, där ett tappat paket inte får bromsa nästa
  const s=pc.createDataChannel('s',{negotiated:true,id:0}),l=pc.createDataChannel('l',{negotiated:true,id:1,ordered:false,maxRetransmits:0});
  const in_=e=>{if(pc!==this.pc||typeof e.data!=='string'||e.data.length>60000)return;this.miss=0;let m;try{m=JSON.parse(e.data)}catch{return}if(!m||typeof m!=='object'||['hb','hello','peers','bye','olik'].includes(m.t))return;if(m.t=='ja'){if(this.id==2)uppe();return}if(m.t=='nej'){this.nekad&&this.nekad('version');return}if(!this.up)return;if(m.t=='slut'){this.slut=true;this.ner();return}
   if(m.t=='s'){if(!(m.q>this.inn))return;this.inn=m.q}m.from=3-this.id;try{this.on(m)}catch(x){console.warn('direkt',x)}};
  s.onmessage=l.onmessage=in_;// den som skapade spelet svarar ja eller nej, och först då räknas skärmarna som ihopkopplade
  s.onopen=()=>{if(pc!==this.pc||this.id==2)return;s.send(JSON.stringify({t:nej?'nej':'ja'}));if(nej){this.on({t:'olik'});setTimeout(()=>{if(pc===this.pc)this.pc=null;pc.close()},1500)}else uppe()};
  const uppe=()=>{if(pc!==this.pc||this.up)return;this.s=s;this.l=l;this.up=true;this.slut=false;this.miss=0;this.ut=0;this.inn=-1;this.peers=[1,2];this.uppe&&this.uppe();this.on({t:'peers',ids:[1,2]})};
  s.onclose=()=>{if(pc===this.pc)this.ner()};pc.onconnectionstatechange=()=>{if(pc===this.pc&&pc.connectionState=='failed')this.ner()};return pc}
 kand(k){const pc=this.pc;if(!pc||!k)return;if(pc.remoteDescription)pc.addIceCandidate(k).catch(()=>{});else if(this.ko.length<40)this.ko.push(k)}
 tomKand(){for(const k of this.ko.splice(0))this.pc.addIceCandidate(k).catch(()=>{})}
 ner(){if(!this.up)return;this.up=false;const pc=this.pc;this.pc=null;pc&&pc.close();this.peers=[this.id];this.on({t:'peers',ids:[this.id]});if(this.id==2&&!this.slut)this.ringIgen()}
 skicka(m){try{const f=m.t=='s'&&this.l.readyState=='open';if(f){if(this.l.bufferedAmount>30000)return;m.q=this.ut++}else if(m.t=='s')return;(f?this.l:this.s).send(JSON.stringify(m))}catch{}}
 send(m){if(this.up)this.skicka(m)}
 close(){if(this.stangd)return;this.stangd=true;if(this.up)this.skicka({t:'slut'});this.up=false;clearInterval(this.tick);document.removeEventListener('visibilitychange',this.vis);this.r&&this.r.close();this.vack&&this.vack();const pc=this.pc;this.pc=null;pc&&setTimeout(()=>pc.close(),300)}}
