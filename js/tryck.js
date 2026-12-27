// Tryck på knappar med fingret. Webbläsaren gör bara ett klick om fingret ligger nästan stilla, om bara ett finger rör skärmen
// och om ingen har stoppat touchmove, vilket spelet gör för att sidan inte ska glida. Små barns fingrar glider alltid lite, så då kom inget klick alls.
// Här räknas trycket i stället av spelet: knappen visar direkt att den är nere (klassen ner), och klickar när fingret släpper, även om det har glidit en bit.
// Webbläsarens eget klick stoppas, så att inget räknas två gånger. Styrningen i loppet (#touch) sköter sig själv.
const GLID=44,ner=new Map();let sist=null,vila=()=>0;
const lika=b=>b.tagName+'|'+b.id+'|'+JSON.stringify(b.dataset)+'|'+(b.getAttribute('aria-label')||b.textContent);
const inne=(r,x,y,m)=>x>r.left-m&&x<r.right+m&&y>r.top-m&&y<r.bottom+m;
// trycket räknas från när fingret kom ner, inte från när spelet hann svara
export const trycksparr=f=>{vila=f};
function borja(e){for(const t of e.changedTouches){const b=t.target.closest?.('button');if(!b||b.disabled||b.closest('#touch'))continue;
  const mal=t.target,q={b,id:t.identifier,x:t.clientX,y:t.clientY,t:e.timeStamp,r:b.getBoundingClientRect(),namn:lika(b),rulla:!!b.closest('#s-help'),ute:false};ner.set(t.identifier,q);b.classList.add('ner');
  // lyssnar på själva målet: byts knappen ut medan fingret ligger kvar når händelserna annars aldrig fram
  const min=v=>[...v.changedTouches].find(k=>k.identifier===q.id),bort=()=>{mal.removeEventListener('touchmove',ror);mal.removeEventListener('touchend',slut);mal.removeEventListener('touchcancel',av);ner.delete(q.id);b.classList.remove('ner')},
   ror=v=>{const k=min(v);if(!k)return;if(q.rulla&&Math.abs(k.clientY-q.y)>10)q.ute=true;b.classList.toggle('ner',!q.ute&&inne(q.r,k.clientX,k.clientY,GLID))},
   av=v=>{if(min(v))bort()},
   slut=v=>{const k=min(v);if(!k)return;bort();if(v.cancelable)v.preventDefault();if(!q.ute&&inne(q.r,k.clientX,k.clientY,GLID))klick(q)};
  mal.addEventListener('touchmove',ror,{passive:true});mal.addEventListener('touchend',slut,{passive:false});mal.addEventListener('touchcancel',av)}}
function klick(q){let b=q.b;
 if(!b.isConnected){/* sidan ritades om under fingret: samma knapp finns kanske på samma ställe */b=document.elementFromPoint(q.x,q.y)?.closest('button');if(!b||lika(b)!==q.namn)return}
 // ett dubbeltryck ska inte råka välja något på sidan som just kom fram
 const sida=document.body.dataset.s+'|'+(document.body.dataset.f||'');if(sist&&q.t-sist.t<350&&sist.sida!==sida&&Math.hypot(q.x-sist.x,q.y-sist.y)<70)return;
 if(vila(q.t))return;
 sist={t:q.t,x:q.x,y:q.y,sida};b.click()}
document.addEventListener('touchstart',borja,{passive:true,capture:true});
