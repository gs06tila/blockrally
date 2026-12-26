// Nätverk: varje skärm styr sina egna fordon och skickar lägen via den lilla servern (server.mjs)
export class Net{constructor(on){this.on=on;this.id=null;this.peers=[];this.miss=0}
 static async available(){try{const r=await fetch('info',{cache:'no-store'});if(!r.ok)return null;const j=await r.json();return j.blockrally?j:null}catch{return null}}
 connect(){return new Promise((ok,no)=>{const u=new URL('ws',location.href);u.protocol=u.protocol=='https:'?'wss:':'ws:';const w=this.ws=new WebSocket(u);const to=setTimeout(()=>{no(new Error('tid'));w.close()},6000);w.onerror=()=>no(new Error('ws'));w.onclose=()=>{clearTimeout(to);no(new Error('ws'));this.lost()};
  w.onmessage=e=>{this.miss=0;let m;try{m=JSON.parse(e.data)}catch{return}if(m.t=='hb')return;if(m.t=='hello'){this.id=m.id;clearTimeout(to);ok()}if(m.t=='peers')this.peers=m.ids;this.on(m)};
  // servern hörs var fjärde sekund. Blir det tyst länge har datorn eller wifi:t försvunnit
  this.tick=setInterval(()=>{if(++this.miss>7)this.lost()},2000);this.vis=()=>{if(!document.hidden)this.miss=Math.max(this.miss,4)};document.addEventListener('visibilitychange',this.vis)})}
 lost(){this.stop();if(this.id!=null){this.id=null;const w=this.ws;this.ws=null;w&&w.close();this.on({t:'bye'})}}
 stop(){clearInterval(this.tick);document.removeEventListener('visibilitychange',this.vis)}
 get host(){return this.peers.length&&this.id===Math.min(...this.peers)}
 send(m){if(this.ws&&this.ws.readyState==1)this.ws.send(JSON.stringify(m))}
 close(){this.stop();this.id=null;this.ws&&this.ws.close();this.ws=null}}
