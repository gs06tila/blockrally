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
 lurig:{m_le:.7,m_sned:.9,o_arg:.7,b_arg:.55,b_upp_H:.5,pupill:-.1},
 elak:{m_flin:1,m_le:.4,o_arg:.95,blink:.16,b_arg:1.05,b_upp_H:.5,pupill:-.35,stirrar:1},
 elakskratt:{m_skratt:.95,o_arg:1,blink:.24,b_arg:1.15,b_upp_H:.25,pupill:-.4,stirrar:1},
 pys:{m_trut:1,o_knip:.6,b_ledsen:.7,b_upp:.4,pupill:-.3,stirrar:1,fart:30},
 sover:{blink:1,m_o:.22},
 yr:{m_grat:.5,m_o:.3,blinkV:.25,o_vid:.4,b_upp_V:.8,pupill:-.5},
 ont:{m_tander:.8,m_grat:.3,blink:1,b_arg:.9,stirrar:1,fart:40}};
const s=Math.sin,ab=Math.abs;
/* Rörelserna. k: kanalerna (figur.js) som kurvor [tid,värde, ...] eller som funktioner av tiden. m: minen, eller minerna [[från tid,min], ...].
   slinga: börjar om. sen: vad som kommer efter. mjuk: hur lång tid det tar att glida in i den */
// kungens armar i vila: hänger lite framåt, som på någon som är ledsen men inte vill visa det
const HANG={VU:-.12,HU:-.12,VL:.1,HL:.1,VX:.15,HX:.15};
export const KLIPP={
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
  // på festen, utanför portarna: tittar längtansfullt, trampar, höjer handen för att vinka men ångrar sig, och suckar
  langta:{slinga:1,T:8,mjuk:.4,m:[[0,'orolig'],[1.2,'ler'],[2.9,'orolig'],[4.6,'ledsen'],[7,'orolig']],k:{q:[0,0,.4,-.05,.8,.01,1.2,-.05,1.6,.04,3.3,0,4.2,.02,4.9,.12,5.9,-.13,7.2,-.06,8,0],boj:[0,0,.4,.13,.9,-.13,1.4,.10,2,0,4.8,0,6,.06,7.2,.05,8,0],rz:[0,0,.4,.05,.9,-.05,1.4,.04,2,0],huv:[0,.08,1.6,.16,3,.14,3.5,-.05,6,.1,8,.08],nick:[0,0,1.6,-.12,3,-.10,3.6,.10,4.9,-.03,5.9,.2,7.2,.14,8,0],hals:[0,0,1.6,-.1,3,0],HU:[0,-.2,1.7,-.2,2.3,.45,2.8,.5,3.4,-.2],HL:[0,.2,1.7,.2,2.3,.55,2.8,.5,3.4,.2],HB:[0,.1,1.7,.1,2.25,.7,2.45,.4,2.65,.8,2.85,.45,3.4,.05],VU:-.3,VL:.3,VX:.5,HX:.3,by:[0,.15,1.6,.35,3,.3,3.5,-.4,4.8,.3,5.8,-.6,7.4,-.4,8,.15],bx:[0,-.1,.8,.15,1.6,0,3.4,.3,4.8,0,6,-.2,8,-.1]}},
 },
 alla:{vila:{slinga:1,T:4,m:'vila',k:{q:(t,f)=>.018*s(f*2.2),boj:(t,f)=>.05*s(f*.9),huv:(t,f)=>.05*s(f*.63)}},
  luft:{slinga:1,T:1,m:'glad',k:{}},
  jubla:{slinga:1,T:.9,m:'jublar',k:{q:[0,-.2,.12,-.26,.26,.2,.5,.02,.76,.12,.82,-.22,.9,-.2],y:[0,0,.16,0,.5,.62,.8,0,.9,0],boj:t=>.18*s(t*3.5),ta:[0,0,.2,-.5,.5,.3,.8,0,.9,0]}}},
};
