// Minerna och rörelserna. Varje rörelse säger vad figuren känner, inte bara vart den ska.
// Miner: vikter på formnycklarna från Blender. Samma namn för alla figurer.
export const MINER={
 vila:{m_le:.55},
 glad:{m_glad:.95,o_knip:.5,b_upp:.35,pupill:.35},
 ler:{m_le:1,o_knip:.3,b_upp:.15,pupill:.2},
 jublar:{m_skratt:1,o_knip:.95,b_upp:.75,pupill:.3},
 skratt:{m_skratt:1,o_skratt:1,b_upp:.6,stirrar:1},
 forvanad:{m_o:1,o_vid:1,b_upp:1,pupill:-.35,stirrar:1,fart:28},
 radd:{m_skrik:.8,o_vid:1,b_ledsen:.95,b_upp:.55,pupill:-.65,stirrar:1,fart:24,dar:.4},
 orolig:{m_grat:.35,m_sur:.4,o_vid:.4,b_ledsen:1,b_upp:.25,pupill:-.1},
 ledsen:{m_sur:.95,o_ledsen:1,b_ledsen:1,pupill:.75,blink:.10,tar:.45,dar:.5,fart:7},
 grater:{m_grat:.9,m_sur:.2,o_ledsen:1,b_ledsen:1.1,pupill:.9,blink:.16,tar:1,dar:1,fart:7},
 arg:{m_tander:1,o_arg:1,b_arg:1.1,pupill:-.35,stirrar:1,fart:20},
 bestamd:{m_sur:.45,o_arg:.75,b_arg:.9,pupill:.05,stirrar:1},
 fokus:{m_le:.95,o_arg:.42,b_arg:.55,pupill:.05,stirrar:1},
 lurig:{m_le:.7,m_sned:.9,o_arg:.7,b_arg:.55,b_upp_H:.5,pupill:-.1},
 elak:{m_flin:1,m_le:.4,o_arg:.95,blink:.16,b_arg:1.05,b_upp_H:.5,pupill:-.35,stirrar:1},
 elakskratt:{m_skratt:.95,o_arg:1,blink:.24,b_arg:1.15,b_upp_H:.25,pupill:-.4,stirrar:1},
 pys:{m_trut:1,o_knip:.6,b_ledsen:.7,b_upp:.4,pupill:-.3,stirrar:1,fart:30},
 sover:{blink:1,m_o:.22},
 yr:{m_grat:.5,m_o:.3,blinkV:.25,o_vid:.4,b_upp_V:.8,pupill:-.5},
 yrvaken:{blinkV:1,blinkH:.35,m_o:.3,b_upp_H:1,stirrar:1,fart:30},
 ont:{m_tander:.8,m_grat:.3,blink:1,b_arg:.9,stirrar:1,fart:40}};
// Öronen (och drakens fenor) för varje min: 1 rakt upp, -1 bakåt och ner
export const ORON={glad:.5,ler:.3,jublar:.7,skratt:-.25,forvanad:1,radd:-1,orolig:-.6,ledsen:-.85,grater:-1,arg:-.75,bestamd:.35,fokus:.4,lurig:.2,sover:-.35,yr:-.4,ont:-.9};
const s=Math.sin,ab=Math.abs;
/* Rörelserna. k: kanalerna (figur.js) som kurvor [tid,värde, ...] eller som funktioner av tiden. m: minen, eller minerna [[från tid,min], ...].
   slinga: börjar om. sen: vad som kommer efter. mjuk: hur lång tid det tar att glida in i den */
// kungens armar i vila: hänger lite framåt, som på någon som är ledsen men inte vill visa det
// lyktarmen: så högt lyfter kungen den, och så mycket lutar han sig åt andra hållet, för att lyktan ska gå fri
const LYFT=1.10,BORT=.13;
const HANG={VU:-.12,HU:-.12,VL:.1,HL:.1,VX:.15,HX:.15};
// så långt ner flyttas en vän med ben för att rumpan ska vila på dynan
const AKY=-.36;
export const KLIPP={
 /* Monstren. Hoppen, trycket mot marken och lutningen kommer från monster.js, här bor känslan: ansiktet, armarna och hur kroppen vrider sig */
 monster:{
  vila:{slinga:1,T:5,m:[[0,'ler'],[2.6,'orolig'],[3.6,'ler']],k:{boj:(t,f)=>.09*s(f*1.7),huv:(t,f)=>.08*s(f*1.7-.8),vrid:[0,0,.6,.35,2,.35,2.5,-.4,4,-.4,5,0],VU:(t,f)=>-.1+.1*s(f*2.4),HU:(t,f)=>-.1+.1*s(f*2.4+1)}},
  vakt:{slinga:1,T:5,m:[[0,'bestamd'],[2.6,'lurig'],[3.6,'bestamd']],k:{boj:(t,f)=>.05*s(f*1.7),vrid:[0,0,.6,.4,2,.4,2.5,-.45,4,-.45,5,0],VU:-.35,HU:-.35,VL:.5,HL:.5}},
  sov:{slinga:1,T:6,m:'sover',k:{boj:(t,f)=>.16+.05*s(f*1.05),nick:(t,f)=>.12+.05*s(f*2.1),huv:.18,VU:-.5,HU:-.5}},
  gomd:{slinga:1,T:2,m:'sover',k:{}},
  // ett öga öppnas, sedan båda: någon är här! Hela kroppen far upp, och först därefter blir det argt
  vakna:{T:.9,mjuk:.05,sen:'ga',m:[[0,'yrvaken'],[.16,'forvanad'],[.62,'arg']],k:{huv:[0,.2,.16,.1,.3,0,.9,0],nick:[0,.12,.18,.16,.34,-.2,.6,-.1,.75,.16,.9,.05],VU:[0,-.5,.18,-.5,.34,1.3,.6,.9,.75,-.2,.9,-.1],HU:[0,-.5,.18,-.5,.34,1.3,.6,.9,.75,-.2,.9,-.1],vrid:[0,-.25,.2,-.2,.34,0,.9,0]}},
  // skjuten i sömnen: trycks ihop, far upp med armarna i vädret, landar, knyter nävarna och skakar av ilska
  vackt:{T:1.2,mjuk:.03,sen:'ga',m:[[0,'ont'],[.12,'forvanad'],[.56,'arg']],k:{nick:[0,.3,.12,.1,.3,-.24,.54,-.05,.64,.26,.85,.14,1.2,.07],huv:[0,.2,.2,-.1,.5,0,1.2,0],vrid:[0,0,.62,0,.72,.22,.82,-.22,.92,.18,1.02,-.12,1.2,0],VU:[0,-.4,.12,.2,.26,1.35,.50,1.15,.62,-.35,1.0,-.45,1.2,-.1],HU:[0,-.4,.12,.2,.26,1.35,.50,1.15,.62,-.35,1.0,-.45,1.2,-.1],VL:[0,0,.5,-.2,.64,.6,1.2,.25],HL:[0,0,.5,-.2,.64,.6,1.2,.25]}},
  ga:{slinga:1,T:3,m:[[0,'bestamd'],[1.7,'lurig'],[2.4,'bestamd']],k:{nick:.07,boj:(t,f)=>.07*s(f*5),VU:(t,f)=>.15+.35*s(f*7),HU:(t,f)=>.15+.35*s(f*7+.6),VL:.25,HL:.25}},
  gafeg:{slinga:1,T:2,m:[[0,'jublar'],[1.2,'forvanad'],[1.6,'jublar']],k:{vrid:[0,0,.3,.9,.8,.9,1.1,0,2,0],VU:(t,f)=>.6+.5*s(f*16),HU:(t,f)=>.6+.5*s(f*16+2)}},
  galedsen:{slinga:1,T:3,m:'orolig',k:{nick:.14,boj:(t,f)=>.10*s(f*4),VU:-.4,HU:-.4,VL:.6,HL:.6}},
  // träffen: blundar, viker sig runt stället där det gjorde ont, och armarna far ut
  traff:{T:.34,mjuk:.03,sen:'ga',m:'ont',k:{nick:[0,.34,.12,.2,.34,0],huv:[0,.3,.1,-.22,.22,.12,.34,0],VU:[0,1.2,.16,.7,.34,0],HU:[0,1.2,.16,.7,.34,0],VL:[0,-.4,.34,.2],HL:[0,-.4,.34,.2]}},
  // ett hjärta kvar: stelnar med blicken på den som sköt, flyr med armarna i luften och ser sig om över axeln
  radd:{slinga:1,T:1.8,mjuk:.05,m:'radd',k:{ry:[0,3.1,.42,3.1,.62,0,1.8,0],vrid:[0,0,.70,0,.92,2.9,1.32,2.9,1.52,0,1.8,0],nick:[0,-.14,.45,-.10,.7,.12,1.8,.12],VU:t=>1.05+.3*s(t*31),HU:t=>1.05+.3*s(t*31+2),VL:.2,HL:.2,dar:1}},
  // tar sats med hela kroppen bakåt och morrar, och slungar sig fram
  sats:{T:.6,mjuk:.08,m:'arg',k:{nick:[0,0,.35,-.24,.6,-.28],VU:[0,0,.35,.75,.6,.85],HU:[0,0,.35,.75,.6,.85],VL:[0,0,.35,-.6,.6,-.7],HL:[0,0,.35,-.6,.6,-.7]}},
  attack:{slinga:1,T:1,mjuk:.05,m:'elakskratt',k:{nick:.22,VL:.6,HL:.6,VU:.5,HU:.5}},
  kast:{T:.5,mjuk:.03,sen:'ga',m:[[0,'arg'],[.2,'lurig']],k:{nick:[0,-.25,.12,.3,.5,0],vrid:[0,-.4,.12,.4,.5,0],HU:[0,1.3,.12,.4,.5,0],HL:[0,-.5,.12,1.2,.5,.2]}},
  yr:{slinga:1,T:4,m:'yr',k:{boj:t=>.22*s(t*5-.8),huv:t=>.28*s(t*5-1.5),VU:t=>.1+.5*s(t*5),HU:t=>.1-.5*s(t*5)}},
  // i bubblan: trycker sig mot väggen, tittar ut och ner
  bubbla:{slinga:1,T:2.6,m:[[0,'forvanad'],[1.1,'orolig'],[1.8,'forvanad']],k:{VL:t=>.55+.2*s(t*9),HL:t=>.55-.2*s(t*9),VU:.4,HU:.4,by:[0,0,1.1,-.7,1.8,-.7,2.6,0],vrid:t=>.4*s(t*2.4)}},
  // tårta i ansiktet: stelnar, fäktar med armarna och skakar av tårtbotten. Torkar sig sedan med båda händerna, som vindrutetorkare, tittar fram och blir arg
  kladd:{T:3.6,mjuk:.03,m:[[0,'ont'],[1.95,'yrvaken'],[2.3,'forvanad'],[2.75,'arg']],k:{nick:[0,-.42,.16,-.20,.45,-.05,.8,.20,1.15,.05,1.9,.12,2.1,-.16,2.6,-.05,3.0,.16,3.6,.05],huv:[0,0,.5,.08,.62,.36,.76,-.38,.90,.34,1.04,-.24,1.2,0,3.6,0],vrid:[0,0,.5,0,.62,-.42,.76,.44,.90,-.36,1.04,.2,1.2,0,2.3,0,2.45,.3,2.7,-.3,2.95,0,3.6,0],
    VU:[0,1.1,.3,.7,.5,1.0,1.1,.9,1.25,.95,1.45,.45,1.65,.95,1.9,.50,2.1,.5,2.5,.1,3.6,0],HU:[0,1.1,.3,1.0,.5,.7,1.1,.9,1.25,.45,1.45,.95,1.65,.45,1.9,.50,2.1,.5,2.5,.1,3.6,0],VL:[0,-.3,.5,.1,1.1,.4,1.25,1.05,1.45,1.2,1.65,1.05,1.9,.95,2.15,.2,3.6,0],HL:[0,-.3,.5,.1,1.1,.4,1.25,1.2,1.45,1.05,1.65,1.2,1.9,.95,2.15,.2,3.6,0],AL:[0,.15,.5,.1,1.1,.1,1.25,.70,1.9,.70,2.15,.05,3.6,0]}},
  dod:{T:.5,mjuk:.03,m:'forvanad',k:{VU:1.2,HU:1.2}}},
 kung:{
  // står och väntar, redo: studsar lätt och har näven klar
  vila:{slinga:1,T:4,m:'bestamd',k:{...HANG,q:(t,f)=>.045*s(f*5),boj:(t,f)=>.07*s(f*2.5),rx:.06,VX:.5,HX:.5,VB:(t,f)=>.35+.12*s(f*5),HB:(t,f)=>.35+.12*s(f*5+1)}},
  // på tronen: uttråkad, trummar och suckar, får syn på dem där nere och småskrattar för sig själv
  tron:{slinga:1,T:7,m:[[0,'bestamd'],[1.6,'orolig'],[3,'lurig'],[4.3,'elak'],[6.2,'bestamd']],k:{q:[0,0,1.1,.02,1.7,.13,2.5,-.12,3.1,0,4.4,-.03,4.6,.06,4.8,-.03,5,.06,5.2,-.03,5.4,.05,5.7,0,7,0],boj:[0,-.1,1.6,-.14,2.6,-.05,3.4,.12,5.8,.1,7,-.1],nick:[0,0,1.7,-.08,2.5,.16,3.1,.10,4.4,-.04,7,0],huv:[0,-.08,2.5,-.12,3.3,.14,5.8,.1,7,-.08],VL:[0,.5,1.7,.3,2.5,.2,3.2,.7,6,.7,7,.5],HL:t=>.55+.12*Math.max(0,s(t*13))*(t%7<1.6?1:0),VX:.6,HX:.6,VU:-.2,HU:-.2,by:[0,-.1,1.7,.4,2.5,-.5,3.2,-.35,6,-.3,7,-.1]}},
  // hela kroppen skrattar: tar sats bakåt, håller sig för magen och guppar, viker sig och börjar om
  skratt:{slinga:1,T:3.2,mjuk:.14,m:[[0,'elakskratt'],[2.15,'elak']],k:{
    // MOAHAHA: huvudet bakåt och blicken ner på de små, tre tunga stötar i taget. Sedan lutar han sig fram, tyst, och bara stirrar och gnuggar händerna
    q:t=>{const u=t%3.2;return u<2.05?.10*Math.max(0,s(u*15.5))+.05:-.05+.02*s(u*9)},rx:[0,-.05,.25,-.26,1.9,-.22,2.3,.20,2.95,.22,3.2,-.05],nick:[0,0,.25,-.24,1.9,-.20,2.3,.16,2.95,.14,3.2,0],boj:t=>.07*s(t*3.93),huv:[0,0,2.2,0,2.5,.14,2.9,.14,3.2,0],bred:t=>{const u=t%3.2;return u<2.05?.04*Math.max(0,-s(u*15.5)):.03},
    VU:[0,.1,.3,.8,1.8,.7,2.25,-.35,3,-.35,3.2,.1],HU:[0,.1,.3,.8,1.8,.7,2.25,-.35,3,-.35,3.2,.1],VL:[0,.3,.3,.2,1.9,.3,2.3,1,3,1,3.2,.3],HL:[0,.3,.3,.2,1.9,.3,2.3,1,3,1,3.2,.3],VX:[0,.3,.3,.1,1.9,.2,2.3,.95,3,.95,3.2,.3],HX:[0,.3,.3,.1,1.9,.2,2.3,.95,3,.95,3.2,.3],VB:t=>{const u=t%3.2;return u>2.2?.28*s(u*20):.45},HB:t=>{const u=t%3.2;return u>2.2?-.28*s(u*20):.45},by:[0,-.5,1.9,-.75,2.3,-.35,3.2,-.35]}},
  // blir arg: krymper ihop och skakar, och så exploderar det med nävarna i luften
  arg:{T:1.25,sen:'vila',mjuk:.08,m:[[0,'bestamd'],[.18,'arg']],k:{q:[0,0,.25,-.22,.55,-.30,.72,.26,.9,.12,1.1,.05,1.25,0],x:t=>(t<.62?.035:.015)*s(t*66),rx:[0,0,.3,.20,.55,.26,.72,-.12,1,.10,1.25,.05],bred:[0,0,.5,.10,.7,-.02,1.25,0],y:[0,0,.6,0,.78,.35,.98,0],VU:[0,-.1,.4,-.45,.55,-.5,.72,1.25,1,1.1,1.25,-.1],HU:[0,-.1,.4,-.45,.55,-.5,.72,1.25,1,1.1,1.25,-.1],VB:[0,0,.4,.9,.6,1,.8,.35,1,.6,1.25,.3],HB:[0,0,.4,.9,.6,1,.8,.35,1,.6,1.25,.3],VL:[0,0,.4,.5,.7,.1,1.25,.1],HL:[0,0,.4,.5,.7,.1,1.25,.1]}},
  /* Kastet. Han vrider sig bort och trycker ihop sig med armen långt bakom sig, och ser lurig ut. Sedan svingar hela kroppen runt,
     gelearmen sträcks ut som en piska och släpper (vid SLAPP i kung.js), och han följer kastet med blicken och skrattar */
  kast:{T:1.05,mjuk:.07,sen:'vila',m:[[0,'lurig'],[.34,'bestamd'],[.5,'elakskratt']],k:{q:[0,0,.3,-.2,.44,-.24,.56,.24,.72,.06,.9,-.04,1.05,0],rx:[0,0,.3,-.26,.44,-.3,.56,.34,.75,.2,1.05,.04],nick:[0,0,.3,-.2,.44,-.24,.56,.3,.8,.14,1.05,0],vrid:[0,0,.3,-.7,.44,-.8,.56,.6,.78,.3,1.05,0],rz:[0,0,.3,-.1,.44,-.12,.56,.1,1.05,0],
    HU:[0,-.1,.3,1.2,.44,1.35,.56,.25,.8,.1,1.05,-.1],HL:[0,.1,.3,-.7,.44,-.9,.56,1.5,.72,1.25,1.05,.2],HB:[0,.3,.3,1.1,.44,1.2,.54,0,.8,.1,1.05,.3],AL:[0,0,.44,0,.56,.75,.7,.3,.9,0],VL:[0,.1,.3,.8,.44,.9,.56,-.3,.8,0,1.05,.1],VU:[0,-.1,.3,.5,.44,.55,.56,.9,.8,.3,1.05,-.1],VB:.3,by:[0,-.3,.44,-.2,.56,-.6,1.05,-.4],bred:[0,0,.44,.06,.56,-.03,1.05,0]}},
  // smiter: benlös men fort. Armarna släpar efter i luften (kung.js lägger till farten)
  fly:{slinga:1,T:.6,mjuk:.1,m:'elak',k:{rx:.16,VU:.25,HU:.25,VL:-.2,HL:-.2,VB:t=>.3*s(t*21),HB:t=>.3*s(t*21+2)}},
  hopp:{slinga:1,T:.6,mjuk:.1,m:'bestamd',k:{rx:.08,VU:.35,HU:.35,VB:.3,HB:.3}},
  yr:{slinga:1,T:4,m:'yr',k:{q:t=>-.08+.05*s(t*6),rz:t=>.17*s(t*4),rx:t=>.10*Math.cos(t*4),boj:t=>.25*s(t*4-.7),huv:t=>.3*s(t*4-1.3),VU:t=>.15+.5*s(t*4),HU:t=>.15-.5*s(t*4),VB:t=>.3*s(t*4-1),HB:t=>-.3*s(t*4-1)}},
  // rädd: gör sig liten, håller upp händerna framför sig och skakar
  radd:{slinga:1,T:2,m:'radd',k:{q:-.13,x:t=>.03*s(t*54),rx:-.17,nick:-.08,hals:.12,VL:.75,HL:.75,VX:.7,HX:.7,VB:t=>.75+.1*s(t*37),HB:t=>.75+.1*s(t*41),VU:.05,HU:.05}},
  traff:{T:.35,mjuk:.04,sen:'vila',m:'ont',k:{q:[0,-.2,.12,-.1,.35,0],nick:[0,.3,.35,0],VU:[0,.5,.35,-.1],HU:[0,.5,.35,-.1]}},
  // full av känslor: sväller upp, blir rädd för sig själv och spricker
  dod:{T:1.2,mjuk:.08,m:[[0,'forvanad'],[.3,'radd']],k:{q:t=>s(t*30)*.07*(1+t),bred:[0,0,.3,.04,.85,.26],x:t=>.04*(1+t)*s(t*70),nick:[0,.1,.4,-.12,.85,-.2],VU:[0,-.1,.3,.5,.85,.95],HU:[0,-.1,.3,.5,.85,.95],VB:t=>.3*s(t*31),HB:t=>.3*s(t*29+1),by:[0,-.8,.35,-.5,.6,.1]}},
  borta:{T:1,m:'radd',k:{}},
  // i menyn: takten kommer från main.js
  dans:{slinga:1,T:8,m:[[0,'elak'],[4,'elakskratt'],[6,'elak']],k:{}},
  // luften går ur honom: han fladdrar som en ballong
  pyser:{slinga:1,T:1,mjuk:.05,m:[[0,'forvanad'],[.35,'pys']],k:{q:t=>.10*s(t*43),boj:t=>.35*s(t*24),huv:t=>.3*s(t*29),VU:t=>.7+.6*s(t*37),HU:t=>.7+.6*s(t*34+2),VB:t=>.5*s(t*41),HB:t=>.5*s(t*39),by:.5}},
  // kronan ramlar ner över ögonen: han famlar, skjuter upp den med båda händerna och kikar fram
  kronan:{T:2,mjuk:.05,m:[[0,'ont'],[.45,'orolig'],[1.15,'radd'],[1.7,'orolig']],k:{q:[0,-.22,.12,-.26,.3,.05,.45,0,.95,-.10,1.2,.10,1.5,0,2,-.03],nick:[0,.18,.4,0,.9,.10,1.2,-.14,1.6,-.04,2,.02],huv:[0,0,.35,.14,.6,-.14,.9,0,2,0],VL:[0,.2,.35,.6,.95,.9,1.25,.9,1.6,.3,2,.2],HL:[0,.2,.35,.6,.95,.9,1.25,.9,1.6,.3,2,.2],VU:[0,.4,.35,.2,.5,.5,.95,.55,1.25,1.15,1.6,-.1,2,-.35],HU:[0,.4,.35,.5,.5,.2,.95,.55,1.25,1.15,1.6,-.1,2,-.35],VB:[0,0,.9,.9,1.25,.8,1.7,0],HB:[0,0,.9,.9,1.25,.8,1.7,0],by:[0,0,1.2,.3,2,.2]}},
  // Ingen ser honom. Då blir han arg i stället för ledsen, och suger i sig gelé i tre klunkar tills han är stor
  svaller:{T:2.2,mjuk:.18,sen:'vila',m:[[0,'ledsen'],[.12,'bestamd'],[.45,'arg'],[1.55,'elak']],k:{q:t=>{const u=(t/2.2*3)%1;return t>2.2?0:u<.35?-.16*s(u/.35*Math.PI/2):-.16+.30*Math.min(1,(u-.35)/.3)-.14*Math.max(0,(u-.65)/.35)},nick:t=>{const u=(t/2.2*3)%1;return t>2.1?.1:u<.35?.16:-.16},VU:t=>{const u=(t/2.2*3)%1;return u<.35?.9:-.2+.5*u},HU:t=>{const u=(t/2.2*3)%1;return u<.35?.9:-.2+.5*u},VL:t=>{const u=(t/2.2*3)%1;return u<.35?.1:.9*(1-u)},HL:t=>{const u=(t/2.2*3)%1;return u<.35?.1:.9*(1-u)},VX:.4,HX:.4,VB:.3,HB:.3,x:t=>.015*s(t*70)}},
  // landar från himlen: plattas ut, reser sig som en fjäder och slår ut med armarna. Här är jag!
  landa:{T:1.75,mjuk:.03,sen:'skratt',m:[[0,'ont'],[.14,'bestamd'],[.45,'elak']],k:{
    // SPLATT. Först bara en pöl med två onda ögon, sedan reser han sig långsamt tills han tornar upp sig över alla
    q:[0,-.55,.08,-.60,.2,-.44,.32,-.50,.55,-.46,1.15,.20,1.3,.14,1.5,.17,1.75,.10],bred:[0,.34,.1,.36,.55,.26,1.15,-.05,1.4,0],nick:[0,.1,.5,.02,1.0,-.12,1.2,.20,1.75,.18],rx:[0,0,1,-.05,1.3,.14,1.75,.12],VU:[0,.5,.1,.35,.55,.1,1.05,1.15,1.3,1.0,1.75,.9],HU:[0,.5,.1,.35,.55,.1,1.05,1.15,1.3,1.0,1.75,.9],VB:[0,-.2,.5,0,1.1,.7,1.75,.5],HB:[0,-.2,.5,0,1.1,.7,1.75,.5],VL:[0,0,.6,0,1.2,.5,1.75,.5],HL:[0,0,.6,0,1.2,.5,1.75,.5],by:[0,.3,.5,.3,1.1,-.3,1.75,-.45]}},
  // får syn på pokalen, sträcker sig, fångar den och trycker ner den på huvudet
  ta:{T:1.7,mjuk:.12,sen:'skratt',m:[[0,'forvanad'],[.3,'elak'],[1.1,'elakskratt']],k:{q:[0,0,.25,-.16,.5,.22,.8,.18,1,-.22,1.2,.08,1.4,0],nick:[0,0,.3,.1,.5,-.18,.8,-.25,1,.08,1.3,-.05],VL:[0,.1,.3,.2,.5,.9,.8,.5,1.1,.2,1.7,.3],HL:[0,.1,.3,.2,.5,.9,.8,.5,1.1,.2,1.7,.3],VU:[0,-.1,.3,-.3,.6,1.0,.85,1.35,1.05,1.2,1.4,.8,1.7,.4],HU:[0,-.1,.3,-.3,.6,1.0,.85,1.35,1.05,1.2,1.4,.8,1.7,.4],VB:[0,0,.6,.3,.9,.75,1.1,.6,1.7,.2],HB:[0,0,.6,.3,.9,.75,1.1,.6,1.7,.2],by:[0,.3,.5,.9,1,1,1.3,0]}},
  // retas: vinkar med ena handen och vickar på hela sig, och tar sedan sats
  retas:{T:1.5,mjuk:.12,sen:'sats',m:[[0,'elak'],[.55,'elakskratt']],k:{boj:t=>.2*s(t*8.4),rz:t=>.07*s(t*8.4),q:t=>.05*s(t*16.8),HU:[0,0,.2,.95,1.5,.9],HB:t=>.45+.5*s(t*17),VU:-.25,VL:.4,VX:.8,huv:t=>.14*s(t*8.4+1)}},
  sats:{T:.4,mjuk:.1,m:'elak',k:{q:[0,0,.25,-.38,.4,-.42],bred:[0,0,.3,.12],nick:[0,0,.3,.2],VU:-.5,HU:-.5,VL:-.4,HL:-.4}},
  // får syn på spelaren mitt i skrattet: rycker till med hela kroppen
  upptackt:{T:.7,mjuk:.05,sen:'radd',m:'forvanad',k:{q:[0,-.1,.09,-.16,.2,.30,.38,-.05,.55,.04],y:[0,0,.09,0,.24,.35,.42,0],rx:[0,0,.2,-.16,.7,-.1],VU:[0,0,.2,1,.7,.5],HU:[0,0,.2,1,.7,.5],VB:.4,HB:.4}},
  // Jag ville ju bara vara med. Ser upp på dem som vann, vågar inte, tittar ner och drar in luft så att det darrar
  ledsen:{T:4.2,mjuk:.5,m:[[0,'radd'],[.5,'orolig'],[1.1,'ledsen'],[2.5,'grater']],k:{q:[0,0,.6,-.02,1.3,-.10,1.9,-.12,2.1,-.06,2.2,-.09,2.35,-.04,2.45,-.08,2.7,-.02,3.2,-.14,4.2,-.13],nick:[0,-.05,.7,.02,1.3,.20,1.8,.22,2.5,.02,3,.05,3.6,.24,4.2,.22],huv:[0,0,1.3,.10,2.4,-.12,3.4,-.08,4.2,.06],boj:[0,0,1.4,.06,2.6,-.05,4.2,.03],VU:[0,.1,.8,-.35,4.2,-.4],HU:[0,.1,.8,-.35,2.3,-.3,2.8,.05,3.3,-.38],HL:[0,.2,1.2,.3,2.2,.4,2.8,.75,3.4,.3],HX:[0,.2,2.2,.4,2.8,1.1,3.4,.4],HB:[0,0,2.2,.1,2.8,.75,3.3,.1],VL:.35,VX:.7,by:[0,.25,1,.1,1.4,-.7,2.1,-.65,2.5,.5,3.1,.4,3.5,-.6],bx:[0,0,1.4,.25,2.1,.2,2.5,0,3.4,-.25]}},
  // håller sin egen lykta framför sig, tittar på den, tittar upp och ler
  haller:{slinga:1,T:5,mjuk:.35,m:[[0,'forvanad'],[.7,'ler'],[1.6,'glad'],[3.6,'ler']],k:{q:t=>.02+.03*s(t*3.2),VL:.35,VU:t=>.10+.06*s(t*2.1),VX:.3,VB:.1,HL:.25,HU:t=>LYFT+.04*s(t*3.2),HB:-.75,HX:.1,AL:.62,nick:[0,.10,1.2,.08,1.9,-.08,3.2,-.06,4,.08,5,.10],vrid:[0,.22,1.5,.25,2.1,-.08,3.3,-.05,3.9,.22,5,.22],bx:[0,.5,1.5,.55,2.1,-.1,3.3,0,3.9,.5,5,.5],boj:t=>BORT+.03*s(t*1.7),huv:[0,.06,1.5,-.06,3,.08,5,.06]}},
  // någon såg honom vara glad: han rycker till men släpper inte lyktan
  // läser brevet han får: håller det framför magen med båda händerna, tittar ner, tittar upp och vågar nästan inte tro det. Sedan ler han
  laser:{slinga:1,T:6,mjuk:.3,m:[[0,'forvanad'],[2.0,'orolig'],[3.0,'glad'],[5.2,'ler']],k:{q:t=>.02+.03*s(t*3.2),VL:1,HL:1,VX:.8,HX:.8,AL:.85,nick:[0,-.04,.9,.0,1.5,.22,2.3,.22,2.9,-.08,4.6,-.08,5.2,.16,6,-.04],huv:[0,0,1.6,.10,3,.12,4,0,6,0],boj:t=>.05*s(t*1.7)}},
  // räcker fram tårtbiten och guppar av iver
  /* Röda kanjonen: han skjuter fram pokalen över marken utan att titta upp */racker:{slinga:1,T:3,mjuk:.35,m:[[0,'ledsen']],k:{q:-.08,nick:t=>.26+.02*s(t*2.1),VL:1,HL:1,VX:.8,HX:.8,AL:.85,VU:-.12,HU:-.12,huv:t=>.05*s(t*1.6)}},
  bjuder:{slinga:1,T:2.4,mjuk:.2,m:[[0,'jublar'],[1.2,'ler']],k:{q:t=>.06*Math.abs(s(t*5.2)),rx:.10,VL:t=>1+.05*s(t*5.2),HL:t=>1+.05*s(t*5.2),VX:.8,HX:.8,AL:.85,nick:t=>-.08+.05*s(t*5.2),huv:t=>.10*s(t*2.6),boj:t=>.06*s(t*2.6)}},
  // tittar bort mot pokalen, tillbaka på dem och förstår (tror han). Hela han sjunker ihop
  besviken:{T:3.4,mjuk:.15,m:[[0,'ler'],[.5,'forvanad'],[1.3,'orolig'],[2.0,'ledsen'],[2.8,'bestamd']],k:{q:[0,.02,1.2,0,2,-.12,2.7,-.14,3.4,-.02],vrid:[0,0,.45,-.16,1.1,-.16,1.5,0,3.4,0],bx:[0,0,.35,-1,1.1,-1,1.5,0,3.4,0],nick:[0,0,.45,.08,1.1,.08,1.6,-.10,2.3,.20,2.8,.16,3.4,.02],huv:[0,0,1.6,.08,2.4,-.08,3.4,0],VL:[0,1,1.4,.9,2.1,.2,3.4,.2],HL:[0,1,1.4,.9,2.1,.2,3.4,.2],AL:[0,.85,1.4,.85,2.1,0,3.4,0],VX:[0,.8,1.4,.8,2.1,.1,3.4,.1],HX:[0,.8,1.4,.8,2.1,.1,3.4,.1],VU:[0,0,1.4,0,2.2,-.4,3.4,-.35],HU:[0,0,1.4,0,2.2,-.4,3.4,-.35],VB:[0,0,2.1,.1,3.4,.5],HB:[0,0,2.1,.1,3.4,.5]}},
  // vid ratten: båda händerna framåt, framåtlutad och sur
  korbil:{slinga:1,T:2,mjuk:.1,m:[[0,'arg'],[1.2,'ledsen'],[1.7,'arg']],k:{q:t=>-.05+.03*s(t*22),rx:.08,VL:.8,HL:.8,VX:.55,HX:.55,VU:.05,HU:.05,VB:.25,HB:.25,boj:t=>.05*s(t*6)}},
  hallervid:{T:.7,mjuk:.06,sen:'haller',m:'forvanad',k:{q:[0,.02,.09,-.08,.2,.16,.38,0,.7,.02],y:[0,0,.09,0,.24,.22,.42,0],VL:.2,VU:[0,.1,.2,.9,.7,.5],VB:.3,HL:.25,HU:[0,LYFT,.2,LYFT+.12,.7,LYFT],HB:-.75,HX:.1,AL:.62,boj:BORT,vrid:.10}},
  // på festen, utanför portarna: tittar längtansfullt, trampar, höjer handen för att vinka men ångrar sig, och suckar
  langta:{slinga:1,T:8,mjuk:.4,m:[[0,'orolig'],[1.2,'ler'],[2.9,'orolig'],[4.6,'ledsen'],[7,'orolig']],k:{q:[0,0,.4,-.05,.8,.01,1.2,-.05,1.6,.04,3.3,0,4.2,.02,4.9,.12,5.9,-.13,7.2,-.06,8,0],boj:[0,0,.4,.13,.9,-.13,1.4,.10,2,0,4.8,0,6,.06,7.2,.05,8,0],rz:[0,0,.4,.05,.9,-.05,1.4,.04,2,0],huv:[0,.08,1.6,.16,3,.14,3.5,-.05,6,.1,8,.08],nick:[0,0,1.6,-.12,3,-.10,3.6,.10,4.9,-.03,5.9,.2,7.2,.14,8,0],hals:[0,0,1.6,-.1,3,0],HU:[0,-.2,1.7,-.2,2.3,.45,2.8,.5,3.4,-.2],HL:[0,.2,1.7,.2,2.3,.55,2.8,.5,3.4,.2],HB:[0,.1,1.7,.1,2.25,.7,2.45,.4,2.65,.8,2.85,.45,3.4,.05],VU:-.3,VL:.3,VX:.5,HX:.3,by:[0,.15,1.6,.35,3,.3,3.5,-.4,4.8,.3,5.8,-.6,7.4,-.4,8,.15],bx:[0,-.1,.8,.15,1.6,0,3.4,.3,4.8,0,6,-.2,8,-.1]}},
 },
 // L:en har inga armar, så hela kroppen får tala: böjer sig, sträcker på sig och skakar
 louisel:{
  // volten i dubbelhoppet: rullar ihop sig till en boll
  volt:{slinga:1,T:1,mjuk:.07,m:'jublar',k:{q:-.20,nick:.55,hals:.15,rx:.05,ta:-.5}},
  // i släden. L har inga armar, så hela kroppen åker med: guppar, lutar sig bakåt och hoppar till av glädje
  aka:{slinga:1,T:4,mjuk:.2,m:[[0,'glad'],[2.4,'jublar'],[3.4,'glad']],k:{rx:(t,f)=>-.08+.03*s(f*7),q:(t,f)=>-.04+.03*s(f*14),boj:(t,f)=>.08*s(f*1.7),huv:(t,f)=>.08*s(f*1.7-.6),ta:(t,f)=>.2+.12*s(f*9)}},
  aka2:{slinga:1,T:4,mjuk:.2,m:[[0,'jublar'],[1.6,'glad'],[3.2,'jublar']],k:{rx:(t,f)=>-.03+.03*s(f*7+1),q:(t,f)=>-.02+.03*s(f*14+2),boj:(t,f)=>.24*s(f*1.57),huv:(t,f)=>.14*s(f*1.57-.5),ta:(t,f)=>.2+.12*s(f*9)}},
  akajubel2:{slinga:1,T:1,mjuk:.16,m:'jublar',k:{y:t=>.16*ab(s(t*6.283+.9)),q:t=>.08*s(t*12.566+.6),rx:-.16,nick:-.05,huv:t=>.14*s(t*6.283+.9),ta:t=>.35*s(t*12.566+1)}},
  akajubel:{slinga:1,T:1,mjuk:.16,m:'jublar',k:{y:t=>.16*ab(s(t*6.283)),q:t=>.08*s(t*12.566-1.2),rx:-.12,nick:-.08,huv:t=>.12*s(t*6.283),ta:t=>.35*s(t*12.566)}},
  flyger:{slinga:1,T:2,mjuk:.18,m:[[0,'forvanad'],[.45,'jublar']],k:{rx:t=>.5+.06*s(t*6.28),nick:-.4,rz:t=>.22*s(t*6.28),boj:t=>.2*s(t*6.28+1),q:t=>.05*s(t*12.57),ta:t=>.5*s(t*18.85)}},
  balans:{slinga:1,T:2,mjuk:.1,m:[[0,'forvanad'],[.5,'radd']],k:{rx:t=>.08+.16*s(t*9.42),rz:t=>.16*s(t*6.28),q:t=>.06*s(t*18.85),nick:t=>.1-.1*s(t*9.42),ta:t=>.6*s(t*18.85)}},
  dansa:{slinga:1,T:2,mjuk:.2,m:[[0,'glad'],[1,'jublar']],k:{y:t=>.16*ab(s(t*6.283)),q:t=>.10*s(t*12.566-1.2),boj:t=>.42*s(t*6.283),huv:t=>.2*s(t*6.283-.7),x:t=>.10*s(t*6.283),ta:t=>.4*Math.max(0,s(t*12.566))}},
  dansa2:{slinga:1,T:2,mjuk:.2,m:[[0,'ler'],[1,'skratt']],k:{q:t=>.12*s(t*12.566),vrid:t=>.55*s(t*6.283),boj:t=>.2*s(t*6.283+1.5),nick:t=>.14*s(t*12.566+.6),rz:t=>.07*s(t*6.283),ta:t=>.35*s(t*12.566)}},
  tittaupp:{slinga:1,T:4,mjuk:.16,m:'forvanad',k:{q:[0,.16,.2,.09],nick:-.16,hals:-.06,by:.9}},
  rygga:{T:1.15,mjuk:.06,sen:'radd',m:'radd',k:{q:[0,.18,.14,.22,.3,-.12,.5,.05,.7,-.08,1.15,-.15],y:[0,0,.12,.25,.26,0,.42,.12,.56,0,.72,.1,.86,0],z:[0,0,.26,-.4,.56,-.75,.86,-1,1.15,-1.05],rx:[0,-.1,.14,-.3,.6,-.14,1.15,-.06],nick:[0,-.2,.4,-.1,1.15,.2],ta:[0,-.5,1.15,.1]}},
  radd:{slinga:1,T:2,mjuk:.18,m:'radd',k:{z:-1.05,q:-.15,x:t=>.016*s(t*52),nick:.2,hals:-.14,rx:-.06,boj:t=>.05*s(t*47),ta:.1}},
  sprattla:{slinga:1,T:2,mjuk:.2,m:[[0,'radd'],[1.2,'orolig']],k:{rz:t=>.3*s(t*3.14),rx:t=>.25*s(t*3.14+1.2),boj:t=>.6*s(t*12.57),huv:t=>-.3*s(t*12.57-.8),q:t=>.08*s(t*25),ta:t=>.6*s(t*18.85)}},
  studs:{T:1.1,mjuk:.05,m:[[0,'forvanad'],[.22,'jublar']],k:{q:[0,.3,.25,.2,.6,.06,.9,-.06,1.1,-.12],rx:[0,-.18,.3,.1,.6,.32,.95,.1,1.1,0],nick:[0,-.3,.4,-.1,.8,.2,1.1,.25],boj:t=>.14*s(t*11),huv:t=>.12*s(t*11-1),ta:[0,.6,.4,-.3,.9,.4,1.1,.5]}},
  vingla:{T:.7,mjuk:.04,m:[[0,'forvanad'],[.4,'glad']],k:{q:[0,-.2,.12,.12,.3,-.06,.5,.04,.7,0],rx:[0,.3,.16,-.2,.34,.16,.52,-.06,.7,0],rz:[0,0,.12,.2,.3,-.16,.48,.08,.7,0],nick:[0,.2,.2,-.14,.45,.06,.7,0],ta:t=>.5*s(t*20)}},
  stracka:{T:1.6,mjuk:.18,m:[[0,'radd'],[1.2,'orolig']],k:{z:[0,0,.5,.25],rx:[0,0,.5,.2,1.6,.16],nick:[0,.1,.5,-.18],hals:-.15,q:[0,-.12,.3,-.16,.55,.24,.8,.16,1.05,.25,1.6,.14],by:.7,ta:-.4}},
  bestamd:{T:2.4,mjuk:.2,m:[[0,'ledsen'],[.85,'orolig'],[1.25,'bestamd']],k:{q:[0,-.1,.9,-.12,1.3,.13,1.7,.06],nick:[0,.35,.9,.36,1.3,-.10,2.4,-.04],hals:[0,.15,.9,.15,1.3,0],by:[0,-.6,.9,-.5,1.25,.25],ta:[0,0,1.6,0,1.75,.5,1.9,0,2.05,.5,2.2,0]}},
  bur:{slinga:1,T:5,mjuk:.25,m:[[0,'orolig'],[2.2,'forvanad'],[2.6,'glad'],[4.5,'orolig']],k:{vrid:[0,0,.7,.45,1.5,-.45,2.2,0],y:t=>{const u=t%5;return u>2.6&&u<4.4?.22*ab(s(u*7)):0},boj:t=>{const u=t%5;return u>2.6&&u<4.4?.3*s(u*7):0},nick:.06,z:.15}},
  skratta:{slinga:1,T:2.4,m:'skratt',k:{nick:[0,.1,.4,.4,1.4,.35,1.8,-.25,2.4,.1],q:t=>.06*s(t*24)}},
  ledsen:{slinga:1,T:4,mjuk:.4,m:[[0,'ledsen'],[2,'orolig'],[3,'ledsen']],k:{nick:[0,.35,1.6,.4,2.1,.05,2.9,.08,4,.35],hals:.12,q:-.08,by:[0,-.6,1.8,-.5,2.2,.4,2.9,.3,4,-.6]}},
 },
 // Vännerna. VL/HL lyfter armen framåt, VU/HU ut åt sidan och upp, VB/HB böjer armbågen framåt, VX/HX underarmen utåt
 djur:{
  vila:{slinga:1,T:4,m:'vila',k:{q:(t,f)=>.012*s(f*2.4),boj:(t,f)=>.045*s(f*.9),huv:(t,f)=>.07*s(f*.63),VU:(t,f)=>.16+.03*s(f*2.4),HU:(t,f)=>.16+.03*s(f*2.4+.4),VB:.22,HB:.22,huk:(t,f)=>.10+.05*s(f*2.4),VG:.06,HG:.06,sv:.22}},
  spring:{slinga:1,T:1,mjuk:.1,m:'bestamd',k:{VU:.14,HU:.14,VB:1.1,HB:1.1,sv:.1}},
  luft:{slinga:1,T:1,mjuk:.1,m:'glad',k:{VU:t=>1.35+.18*s(t*22),HU:t=>1.35-.18*s(t*22),VX:.3,HX:.3,VF:.75,HF:-.25,VK:.9,HK:.7,VG:.12,HG:.12,los:1,nick:-.08}},
  // volten i dubbelhoppet: knäna upp mot magen och hakan mot bröstet
  volt:{slinga:1,T:1,mjuk:.07,m:'jublar',k:{huk:.55,VF:1.55,HF:1.55,VK:1.25,HK:1.25,VG:.10,HG:.10,los:1,nick:.42,hals:.12,rx:.06,HL:1.05,HB:1.0,HU:.15,VU:.10,sv:.3}},
  // hukar sig, skjuter ifrån och kastar upp armarna så högt det går
  jubla:{slinga:1,T:.9,m:'jublar',k:{huk:[0,.55,.10,.75,.26,.0,.5,.10,.74,0,.82,.6,.9,.55],y:[0,0,.18,0,.48,.42,.76,0,.9,0],q:[0,-.05,.12,-.09,.28,.08,.5,.02,.76,.05,.84,-.09,.9,-.05],VU:[0,1.3,.12,.9,.34,2.25,.7,2.1,.9,1.3],HU:[0,1.3,.12,.9,.34,2.25,.7,2.1,.9,1.3],VB:.2,HB:.2,VX:t=>.1+.25*s(t*21),HX:t=>.1-.25*s(t*21),VG:[0,.06,.45,.3,.8,.06],HG:[0,.06,.45,.3,.8,.06],nick:[0,.1,.12,.18,.4,-.22,.9,.1],los:[0,0,.25,.4,.45,1,.72,0],sv:1.2}},
  // i menyn: main.js och models.js styr kanalerna efter musiken
  tom:{slinga:1,T:1,m:'glad',k:{VG:.08,HG:.08}},
  // två danser till festen: vevar med armarna, och vickar på rumpan
  // på kanten till lavan: armarna går runt som kvarnvingar och kroppen svajar fram och tillbaka
  // flyger på en varm pust: ligger på luften med armarna utsträckta, vaggar och njuter
  flyger:{slinga:1,T:2,mjuk:.18,m:[[0,'forvanad'],[.45,'jublar']],k:{rx:t=>.75+.06*s(t*6.28),nick:-.55,hals:-.1,rz:t=>.20*s(t*6.28),VU:t=>1.45+.16*s(t*12.57),HU:t=>1.45-.16*s(t*12.57),VL:.1,HL:.1,VB:.05,HB:.05,VF:t=>-.35+.22*s(t*18.85),HF:t=>-.35-.22*s(t*18.85),VK:.35,HK:.35,los:1,sv:.9}},
  studs:{T:1.1,mjuk:.05,m:[[0,'forvanad'],[.22,'jublar']],k:{q:[0,.24,.25,.14,.6,.04,.9,-.04,1.1,-.08],rx:[0,-.14,.3,.14,.6,.36,.95,.08,1.1,0],nick:[0,-.25,.4,-.12,.8,.12,1.1,.2],VU:[0,2.3,.25,2.2,.55,1.5,.9,1.3,1.1,1.0],HU:[0,2.3,.25,2.2,.55,1.5,.9,1.3,1.1,1.0],VB:[0,0,.6,.1,1.1,.4],HB:[0,0,.6,.1,1.1,.4],VF:[0,-.1,.3,-.5,.6,-.4,.9,.5,1.1,.7],HF:[0,-.1,.3,-.25,.6,-.55,.9,.4,1.1,.7],VK:[0,.1,.3,.5,.6,.9,.9,.5,1.1,.3],HK:[0,.1,.3,.9,.6,.5,.9,.5,1.1,.3],VG:.14,HG:.14,los:1,sv:1.1}},
  vingla:{T:.7,mjuk:.04,m:[[0,'forvanad'],[.4,'glad']],k:{huk:[0,.6,.14,.2,.3,.34,.5,.1,.7,0],q:[0,-.1,.14,.05,.7,0],rx:[0,.3,.16,-.2,.34,.16,.52,-.06,.7,0],rz:[0,0,.12,.16,.3,-.13,.48,.06,.7,0],nick:[0,.2,.2,-.14,.45,.06,.7,0],VU:t=>1.2+.8*s(t*19)*Math.max(0,1-t/.7),HU:t=>1.2+.8*s(t*19+1.6)*Math.max(0,1-t/.7),VL:t=>.6*Math.cos(t*19)*Math.max(0,1-t/.7),HL:t=>.6*Math.cos(t*19+1.6)*Math.max(0,1-t/.7),VB:.15,HB:.15,sv:.9}},
  balans:{slinga:1,T:2,mjuk:.1,m:[[0,'forvanad'],[.5,'radd']],k:{rx:t=>.10+.16*s(t*9.42),huk:t=>.28+.10*s(t*9.42+1),nick:t=>.14-.12*s(t*9.42),VU:t=>1.25+.75*s(t*18.85),HU:t=>1.25+.75*s(t*18.85+1.6),VL:t=>.7*Math.cos(t*18.85),HL:t=>.7*Math.cos(t*18.85+1.6),VB:.15,HB:.15,rz:t=>.07*s(t*6.28),sv:.8}},
  dansa:{slinga:1,T:2,mjuk:.2,m:[[0,'glad'],[1,'ler']],k:{huk:t=>.22+.2*s(t*12.566),boj:t=>.24*s(t*6.283),rz:t=>.05*s(t*6.283),huv:t=>.18*s(t*6.283-.6),vrid:t=>.3*s(t*6.283),VU:t=>1.5+.9*s(t*6.283),HU:t=>1.5-.9*s(t*6.283),VX:t=>.5+.4*s(t*6.283-.8),HX:t=>.5-.4*s(t*6.283-.8),VF:t=>.5*Math.max(0,s(t*6.283)),VK:t=>.9*Math.max(0,s(t*6.283)),HF:t=>.5*Math.max(0,-s(t*6.283)),HK:t=>.9*Math.max(0,-s(t*6.283)),VG:.12,HG:.12,sv:.9}},
  dansa2:{slinga:1,T:2,mjuk:.2,m:[[0,'jublar'],[1,'skratt']],k:{huk:t=>.4+.18*s(t*12.566),nick:t=>.16+.08*s(t*12.566+.5),hals:-.12,vrid:t=>.42*s(t*6.283),boj:t=>.12*s(t*6.283+1),VL:t=>1.0+.7*s(t*6.283),HL:t=>1.0-.7*s(t*6.283),VU:.35,HU:.35,VB:1.1,HB:1.1,VG:.24,HG:.24,x:t=>.05*s(t*6.283),sv:1.3}},
  // något kommer uppifrån: stelnar till, följer det med blicken
  tittaupp:{slinga:1,T:4,mjuk:.16,m:'forvanad',k:{q:[0,.05,.2,.02],nick:-.12,hals:-.06,VU:.4,HU:.4,VB:.7,HB:.7,huk:.05,by:.9,sv:.05}},
  // kastar upp händerna, snubblar tre steg bakåt och kryper ihop
  rygga:{T:1.15,mjuk:.06,sen:'radd',m:'radd',k:{y:[0,0,.1,.12,.22,0],z:[0,0,.25,-.25,.6,-.55,1.15,-.8],rx:[0,-.05,.15,-.25,.7,-.16,1.15,-.06],nick:[0,-.1,.4,.05,1.15,.2],VL:[0,.6,.14,1.5,1.15,1.35],HL:[0,.6,.14,1.5,1.15,1.35],VU:[0,.3,.14,.7,1.15,.3],HU:[0,.3,.14,.7,1.15,.3],VB:[0,.3,.2,.6,1.15,1.1],HB:[0,.3,.2,.6,1.15,1.1],VF:[0,0,.12,.4,.3,-.5,.55,-.2,.75,.1,.95,-.5,1.15,0],VK:[0,0,.12,.8,.3,.4,.75,.5,1.15,0],HF:[0,0,.3,.3,.42,.5,.6,-.5,.95,0,1.15,0],HK:[0,0,.42,.9,.6,.4,1.15,0],huk:[0,.1,.5,.15,1.15,.45],sv:0}},
  radd:{slinga:1,T:2,mjuk:.18,z0:1,m:'radd',k:{z:-.8,huk:.5,nick:.22,hals:-.12,x:t=>.012*s(t*52),VL:t=>1.35+.05*s(t*47),HL:t=>1.35+.05*s(t*43),VU:.15,HU:.15,VB:1.35,HB:1.35,VX:-.25,HX:-.25,VG:.06,HG:.06,sv:0}},
  // fast i en bubbla utan golv: sparkar och famlar efter något att hålla i
  sprattla:{slinga:1,T:2,mjuk:.2,m:[[0,'radd'],[1.2,'orolig']],k:{rz:t=>.22*s(t*3.14),rx:t=>.18*s(t*3.14+1.2),VF:t=>.5+.75*s(t*12.57),HF:t=>.5-.75*s(t*12.57),VK:t=>.8+.6*s(t*12.57-1),HK:t=>.8-.6*s(t*12.57-1),VL:t=>1.1+.5*s(t*9.42),HL:t=>1.1-.5*s(t*9.42),VU:.9,HU:.9,VB:t=>.4+.3*s(t*15.7),HB:t=>.4-.3*s(t*15.7),huv:t=>.2*s(t*6.28),nick:-.1,los:1,sv:.5}},
  // Nej, vänta! Sträcker sig efter den som försvinner, så långt det går
  stracka:{T:1.6,mjuk:.18,m:[[0,'radd'],[1.2,'orolig']],k:{z:[0,0,.5,.25],rx:[0,0,.5,.16,1.6,.12],nick:[0,0,.5,-.2,1.6,-.12],hals:-.15,VL:[0,.6,.45,2.35,.7,2.2,.95,2.4,1.6,2.1],VU:.12,VB:[0,.8,.45,.05],HL:[0,.2,.5,-.35],HU:.35,HB:.3,VF:[0,0,.5,-.55],VK:.15,HF:[0,0,.5,.55],HK:[0,0,.5,.6],by:.7,los:.2,sv:0}},
  // räds först, sväljer, och bestämmer sig: knyter nävarna och reser på sig
  bestamd:{T:2.4,mjuk:.2,m:[[0,'ledsen'],[.85,'orolig'],[1.25,'bestamd']],k:{huk:[0,.4,.9,.45,1.35,.05,2.4,.08],nick:[0,.3,.9,.32,1.3,-.08,2.4,-.03],hals:[0,.15,.9,.15,1.3,0],q:[0,-.02,1.0,-.05,1.35,.05,1.7,.01],VU:[0,.12,1,.1,1.4,.42,2.4,.38],HU:[0,.12,1,.1,1.4,.42,2.4,.38],VB:[0,.2,1,.3,1.35,1.25,2.4,1.15],HB:[0,.2,1,.3,1.35,1.25,2.4,1.15],VG:[0,.03,1.3,.16],HG:[0,.03,1.3,.16],by:[0,-.6,.9,-.5,1.25,.25],sv:0}},
  // i buren: håller i gallret, spanar, och vinkar när någon kommer
  bur:{slinga:1,T:5,mjuk:.25,m:[[0,'orolig'],[2.2,'forvanad'],[2.6,'glad'],[4.5,'orolig']],k:{VL:1.35,VU:.25,VB:.25,HL:[0,1.35,2.2,1.35,2.6,.3,4.4,.3,4.8,1.35],HU:[0,.25,2.2,.25,2.6,2.45,4.4,2.45,4.8,.25],HB:.25,HX:t=>{const u=t%5;return u>2.4&&u<4.5?.45*s(u*17):0},vrid:[0,0,.7,.3,1.5,-.3,2.2,0],bx:[0,0,.7,.7,1.5,-.7,2.2,0],y:t=>{const u=t%5;return u>2.6&&u<4.4?.09*ab(s(u*7)):0},huk:.12,nick:.05,VG:.08,HG:.08,sv:[0,0,2.4,0,2.8,1,4.4,1,5,0]}},
  vinka:{slinga:1,T:2,m:'glad',k:{HU:2.45,HB:.2,HX:t=>.5*s(t*15.7),VU:.2,VB:.3,boj:t=>.08*s(t*6.28),huv:.12,huk:.1,sv:.9}},
  skratta:{slinga:1,T:2.4,m:'skratt',k:{nick:[0,.1,.4,.45,1.4,.4,1.8,-.2,2.2,-.1,2.4,.1],q:t=>.03*s(t*24),VL:.75,HL:.75,VB:1.5,HB:1.5,VX:-.5,HX:-.5,huk:[0,.2,.6,.4,1.6,.25,2.4,.2],sv:.7}},
  ledsen:{slinga:1,T:4,mjuk:.4,m:[[0,'ledsen'],[2,'orolig'],[3,'ledsen']],k:{nick:[0,.3,1.6,.34,2.1,.05,2.9,.08,4,.3],hals:.12,huk:.2,VU:.05,HU:.05,VB:.1,HB:.1,by:[0,-.6,1.8,-.5,2.2,.4,2.9,.3,4,-.6],q:t=>-.02+.012*s(t*3.1),sv:0}},
  sitta:{slinga:1,T:4,m:'glad',k:{y:-.43,VF:1.5,HF:1.5,VK:(t,f)=>.5+.35*s(f*5),HK:(t,f)=>.5-.35*s(f*5),VG:.12,HG:.12,VU:.3,HU:.3,VL:-.25,HL:-.25,rx:-.05,huv:(t,f)=>.12*s(f*1.7),los:.7,sv:.4}},
  // vid ratten och på motorcykeln: game.js och models.js lägger till styrningen
  // i släden: gruppens nollpunkt är dynans ovansida. aka håller i repet, aka2 sitter bakom och håller i den som sitter framför, akajubel och akajubel2 släpper taget och jublar
  aka:{slinga:1,T:4,mjuk:.2,m:[[0,'glad'],[2.4,'jublar'],[3.4,'glad']],k:{y:AKY,VF:1.40,HF:1.40,VK:.22,HK:.22,VG:.16,HG:.16,los:.35,VL:(t,f)=>.78+.05*s(f*9),HL:(t,f)=>.78+.05*s(f*9+1),VB:.34,HB:.34,VX:-.14,HX:-.14,rx:(t,f)=>-.07+.02*s(f*7),huv:(t,f)=>.06*s(f*1.7),q:(t,f)=>.012*s(f*14),sv:.3}},
  aka2:{slinga:1,T:4,mjuk:.2,m:[[0,'jublar'],[1.6,'glad'],[3.2,'jublar']],k:{y:AKY,VF:1.30,HF:1.30,VK:.30,HK:.30,VG:.42,HG:.42,los:.35,VL:1.22,HL:1.22,VB:.10,HB:.10,VU:.14,HU:.14,VX:-.18,HX:-.18,rx:(t,f)=>-.13+.02*s(f*7+1),boj:(t,f)=>.10*s(f*1.57),huv:(t,f)=>.16*s(f*1.57),q:(t,f)=>.012*s(f*14+2),sv:.4}},
  akajubel:{slinga:1,T:1,mjuk:.16,m:'jublar',k:{y:t=>AKY+.05*ab(s(t*6.283)),VF:1.40,HF:1.40,VK:.22,HK:.22,VG:.20,HG:.20,los:.5,VU:t=>2.45+.2*s(t*12.57),HU:t=>2.45-.2*s(t*12.57),VX:.2,HX:.2,nick:-.10,rx:-.10,sv:.8}},
  akajubel2:{slinga:1,T:1,mjuk:.16,m:'jublar',k:{y:t=>AKY+.05*ab(s(t*6.283+.9)),VF:1.30,HF:1.30,VK:.30,HK:.30,VG:.42,HG:.42,los:.5,VU:t=>2.45+.2*s(t*12.57+2),HU:t=>2.45-.2*s(t*12.57+2),VX:.2,HX:.2,nick:-.06,rx:-.17,huv:t=>.14*s(t*6.283),sv:.8}},
  kor:{slinga:1,T:4,m:'fokus',k:{VF:1.42,HF:1.42,VK:.35,HK:.35,VG:.16,HG:.16,los:.3,VL:1.18,HL:1.18,VB:.30,HB:.30,VU:.06,HU:.06,VX:-.12,HX:-.12,rx:-.06,sv:0}},
  korjubel:{slinga:1,T:1,mjuk:.3,m:'jublar',k:{VF:1.42,HF:1.42,VK:.35,HK:.35,VG:.16,HG:.16,los:.3,VU:t=>2.5+.2*s(t*12.57),HU:t=>2.5-.2*s(t*12.57),VX:.2,HX:.2,nick:-.1,sv:0}},
  mc:{slinga:1,T:4,m:'fokus',k:{VF:1.15,HF:1.15,VK:1.35,HK:1.35,VG:.34,HG:.34,los:0,nick:.34,hals:-.24,rx:.12,VL:1.55,HL:1.55,VB:.10,HB:.10,VU:.1,HU:.1,sv:0}},
 },
 alla:{vila:{slinga:1,T:4,m:'vila',k:{q:(t,f)=>.018*s(f*2.2),boj:(t,f)=>.05*s(f*.9),huv:(t,f)=>.05*s(f*.63)}},
  luft:{slinga:1,T:1,m:'glad',k:{}},
  jubla:{slinga:1,T:.9,m:'jublar',k:{q:[0,-.2,.12,-.26,.26,.2,.5,.02,.76,.12,.82,-.22,.9,-.2],y:[0,0,.16,0,.5,.62,.8,0,.9,0],boj:t=>.18*s(t*3.5),ta:[0,0,.2,-.5,.5,.3,.8,0,.9,0]}}},
};
