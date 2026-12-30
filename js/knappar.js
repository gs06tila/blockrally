// Tangenterna på dator, och bilderna av dem i spelet och i guiden.
// Tanken: händerna ska ligga still. Ensam i Kung Gelé: vänster hand på WASD med tummen på mellanslag, höger hand på musen. Pilarna och F fungerar också.
// I rallyt och för två: en hand på pilarna eller WASD, den andra på hoppa och skjut.
// Grannarna till skjuttangenten skjuter också, så att det gör inget om ett litet finger hamnar bredvid. Samma tangent hoppar och skjuter i båda spelen.
// Skift visas aldrig: trycker man den fem gånger lägger Windows upp en fråga mitt i spelet. Ctrl används inte alls, för Ctrl och W stänger fönstret.
export const SK={KeyW:[0,'u'],KeyS:[0,'d'],KeyA:[0,'l'],KeyD:[0,'r'],Space:[0,'j'],ShiftLeft:[0,'j'],ArrowUp:[1,'u'],ArrowDown:[1,'d'],ArrowLeft:[1,'l'],ArrowRight:[1,'r'],Enter:[1,'j'],ShiftRight:[1,'j']};
for(const c of['KeyF','KeyE','KeyQ','KeyR','KeyG'])SK[c]=[0,'f'];for(const c of['KeyL','KeyK','KeyO','KeyP','Semicolon','Quote','Comma','Period','Slash'])SK[c]=[1,'f'];

const S=(d,b=48)=>`<svg viewBox="0 0 ${b} 48" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`,
 P={u:S('<path d="M24 38V11M12 22l12-12 12 12"/>'),d:S('<path d="M24 10v27M12 26l12 12 12-12"/>'),l:S('<path d="M38 24H11M22 12 10 24l12 12"/>'),r:S('<path d="M10 24h27M26 12l12 12-12 12"/>')},
 HOPP=S('<path d="M8 36c6-22 26-22 32 0M32 34l8 3 2-9"/>');
export const MUS='<svg class="mus" viewBox="0 0 48 60" aria-hidden="true"><path d="M24 4C12 4 6 12 6 24v14c0 12 8 18 18 18s18-6 18-18V24C42 12 36 4 24 4z" fill="#fff"/><path d="M22 4C11 5 6 13 6 24v2h16z" fill="#ffc21a"/><path d="M24 4C12 4 6 12 6 24v14c0 12 8 18 18 18s18-6 18-18V24C42 12 36 4 24 4zM6 26h36M24 4v22" fill="none" stroke="#1d3b57" stroke-width="3.4"/></svg>';
const kbd=(t,c='',k='')=>`<kbd class="${c}"${k?` data-k="${k}"`:''}>${t}</kbd>`,grupp=(n,k,t,x)=>`<div class="tg" data-g="${n}">${k}<i>${x}${t}</i></div>`;
const kryss=v=>'<span class="kryss">'+(v?['W','A','S','D']:[P.u,P.l,P.d,P.r]).map((t,i)=>kbd(t,'uldr'[i])).join('')+'</span>';
// p: -1 ensam, 0 vänster, 1 höger. boll: bilden på det man skjuter
export const tangGele=(p,boll,mus=p<0)=>{const g=grupp('g',kryss(p<1),'Gå',''),j=grupp('j',p==1?kbd('Enter','lang'):kbd('Mellanslag','bred'),'Hoppa',HOPP),f=grupp('f',mus?MUS:kbd(p==1?'L':'F'),'Skjut',`<img alt="" src="${boll}">`);/* i samma ordning som de ligger under händerna */return p<1?g+j+f:f+j+g};
export const tangRally=(p,latt,pryl,boll)=>grupp('g','<span class="par">'+kbd(p==0?'A':P.l)+kbd(p==0?'D':P.r)+'</span>','Styr','')+grupp('f',kbd(p==1?'L':'F'),'Pryl',`<img alt="" src="${pryl}">`)+grupp('b',kbd(p==0?'S':P.d),'Bromsa','')+grupp('k','<span class="el">'+kbd(p==0?'S':P.d)+'<b>+</b>'+kbd(p==1?'L':'F')+'</span>','Skjut bakåt',`<span class="bk"><img alt="" src="${boll}"></span>`)+(latt?'':grupp('j',p==1?kbd('Enter','lang'):kbd('Mellanslag','bred'),'Hoppa, drifta',HOPP));

// ---------- guiden ----------
// två hopp i rad: marken, första bågen, andra bågen högre upp med en volt på toppen
const DUBBEL=`<div class="dub"><svg viewBox="0 0 230 96" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 88h214" stroke="#ffffff59" stroke-width="5"/><path d="M26 80C36 44 58 34 84 46" stroke="#fff" stroke-width="6" stroke-dasharray="1 12"/><path d="M96 42C112 4 172 0 200 74" stroke="#ffc21a" stroke-width="6" stroke-dasharray="1 12"/><path d="M190 64l11 13 7-15" stroke="#ffc21a" stroke-width="6"/><path d="M158 34a13 13 0 1 1-6-13M154 12l-1 10-10-1" stroke="#fff" stroke-width="5"/><g fill="#ffc21a"><circle cx="26" cy="80" r="13"/><circle cx="90" cy="46" r="13"/></g><g fill="#3a2200" font-size="18" text-anchor="middle"><text x="26" y="86">1</text><text x="90" y="52">2</text></g></svg><span>Tryck hoppa en gång till i luften, så slår du en volt och kommer högre.</span></div>`;
const DRIFT=`<h3>Drifta och få boost</h3><div class="drift"><div><b style="--c:#3a9bff"></b>Lätt: håll svängen genom hela kurvan, så sladdar bilen själv. Släpp när du vill ha farten. Blå gnistor: liten boost.</div><div><b style="--c:#ff8a1c"></b>Svår: hoppa, sväng in i kurvan och håll kvar hoppknappen. Styr inåt så laddar det snabbare. Orange gnistor: mer boost.</div><div><b style="--c:#a53cff"></b>Lila gnistor: störst boost. Ju längre du driftar, desto mer fart får du.</div><div><b style="--c:#ffc21a"></b>Svår: tryck hopp i luften efter rampen för en snurr och en boost när du landar.</div></div>`;
// två skärmar: samma i båda spelen
const SKARMAR=`<h3>Spela på två skärmar</h3><p>Öppna spelet på båda och välj 2 skärmar. En trycker på Skapa spel och får fyra bilder. Den andra trycker på Gå med och väljer samma bilder i samma ordning. Det går med datorer, iPads och mobiler, men internet behövs.</p>`;
const del=(h,b,c='')=>`<section><h3>${h}</h3><div class="tangr ${c}">${b}</div></section>`,lista=(l)=>'<div class="items">'+l.map(([b,n,t])=>`<div>${b}<b>${n}</b><span>${t}</span></div>`).join('')+'</div>',bilder=l=>'<div class="steg">'+l.map(([f,n],i)=>`<figure><img alt="" src="assets/${f}.webp"><figcaption><b>${i+1}</b>${n}</figcaption></figure>`).join('')+'</div>';
const pek=(...k)=>'<div class="pekr">'+k.map(([b,t])=>`<div><span class="pk ${b[1]||''}">${b[0]}</span><i>${t}</i></div>`).join('')+'</div>',SPAK='<em></em>';
export function guide(spel,{icons,prylar,info,gele}){const im=n=>`<img alt="" src="${icons[n]}">`;
 const val=gele?`<div class="gval" role="tablist">${[['gele','Kung Gelé'],['rally','Rally']].map(([k,n])=>`<button role="tab" data-g="${k}" class="${k==spel?'sel':''}" aria-selected="${k==spel}"><img alt="" src="assets/spel_${k}.webp"><span>${n}</span></button>`).join('')}</div>`:'';
 if(spel=='gele')return val+`<div class="hk">${del('En spelare',tangGele(-1,icons.snowball),'mus1')}${del('Två spelare: vänster',tangGele(0,icons.snowball),'vanster')}${del('Två spelare: höger',tangGele(1,icons.snowball),'hoger')}</div>
 <p>Klicka med musen dit du vill skjuta, även bakåt. Håll inne för att skjuta hela tiden. Utan mus: gå med pilarna och skjut med F. Handkontroll: spaken går, A hoppar och X skjuter.</p>
 ${DUBBEL}
 ${SKARMAR}
 <h3>Så gör du</h3>${bilder([['guide1','Följ stigen och skjut gelémonstren'],['guide2','Skjut sönder buren så blir vännen fri'],['guide3','Öppna paketen, där finns supervapen'],['guide4','Besegra Kung Gelé vid slottet']])}
 <h3>I paketen</h3>${lista([['pie','Tårtor','Stora smällar som landar uppifrån'],['bubbles','Bubblor','Fångar monstren i såpbubblor'],['fireworks','Raketer','Tre åt gången, åt varsitt håll'],['giant','Jättestor','Trampa på allt en stund'],['shield','Sköld','Inget kan träffa dig'],['chicken','Hönsattack','Hönsen jagar monstren'],['horn','Megatuta','Blåser bort alla nära dig']].map(([k,n,t])=>[im(k),n,t]))}
 <h3>På pekskärm</h3>${pek([[SPAK,'spak'],'Dra med vänster tumme för att gå'],[[im('snowball')],'Tryck: skjut framåt'],[[im('snowball'),'ned'],'Håll in och dra neråt: skjut bakåt'],[[HOPP],'Hoppa. En gång till i luften ger en volt'])}`;
 return val+`<div class="hk">${del('En spelare',tangRally(-1,false,icons.rocket,icons.snowball))}${del('Två spelare: vänster',tangRally(0,false,icons.rocket,icons.snowball))}${del('Två spelare: höger',tangRally(1,false,icons.rocket,icons.snowball))}</div>
 <p>Gasen sköter sig själv. Pil upp, eller W, använder också prylen. Håll ner bromsen och tryck på skjutknappen, så går skottet bakåt. Det går med snöboll, tårta, bubblor, fyrverkeri och virvelvind. Gelékuben och hönsen hamnar alltid bakom dig. Handkontroll: styr med spaken, X för pryl och A för att hoppa och drifta. Tangenten M stänger av musiken.</p>
 ${DRIFT}
 ${SKARMAR}
 <h3>Prylar i paketen</h3>${lista(prylar.map(n=>[im(n),...info[n]]))}
 <h3>På pekskärm</h3>${pek([[SPAK,'spak'],'Dra med vänster tumme för att styra'],[[im('rocket')],'Tryck: använd prylen'],[[im('rocket'),'ned'],'Håll in och dra neråt: skjut bakåt'],[[HOPP],'Hoppa och drifta (Svår)'])}`}
