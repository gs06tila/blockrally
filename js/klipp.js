// Alla filmklipp, bild för bild. En bild är:
//  T       hur länge den varar, i sekunder
//  vid     rollen som kamerans mått räknas från (mot: vänd så att man ser mot en annan roll)
//  fran, till   var kameran står i början och slutet: [åt sidan, uppåt, framför ansiktet], i meter
//  se, se2 vart den tittar (blick: tittpunkten följer rollen, folj: hela kameran gör det)
//  fov, fov2    brännvidd: liten = närbild. hand: lite handhållet. lut: sned bild i grader
//  gor     [när i bilden, verb, ...]. Verben finns i film.js, och varje äventyr kan ha egna
// alltid: visas även för den som redan har klarat ön
export const KLIPP={
 // festen kvällen före finalen, och kuppen
 kuppen:{alltid:1,bilder:[
  {T:2.9,vid:'pokal',fran:[-7.5,3.9,-10],till:[-3.2,2.5,-8.6],se:[0,1.6,0],fov:46,gor:[[2.85,'utanfor'],[0,'samla'],[.1,'text','I morgon är det final!'],[1.9,'ljud','cheer',{g:.8}],[1.9,'hurra'],[0,'miljo',{sorl:1,vind:.1,syrsor:.2}],[.15,'svar','glad',2,.3],[2.0,'svar','glad',3,.5]]},
  // någon står utanför och ser på. Han är liten, och ingen ser honom
  {T:1.9,vid:'kung',mot:'pokal',fran:[-.5,3.0,-5.7],till:[-.6,2.7,-5.1],se:[-1.0,.5,3],fov:54,gor:[[0,'spela','kung','langta',{mjuk:.01}],[.1,'text','Men någon står utanför.'],/* festen går vidare, men han hör den bara utifrån */[0,'dov',1],[0,'miljo',{sorl:.8,vind:.4,syrsor:.5}]]},
  {T:2.0,vid:'kung',mot:'pokal',fran:[-1.1,1.6,5.6],till:[-.7,1.45,4.6],se:[0,.95,0],fov:42,gor:[[0,'spela','kung','langta',{mjuk:.01,t:2.4}],[0,'musik',null,{vid:'nu',ton:.5}],[0,'dov',2],[0,'miljo',{sorl:.6,vind:.5,syrsor:.6}],[.2,'stick','ledsen'],[1.1,'av','k_suck',{g:.8}]]},
  // då blir han arg, suger i sig gelé och blir stor. Hela vägen i en bild, så att man ser att det är samma kung
  {T:3.1,vid:'kung',mot:'pokal',fran:[-.7,1.45,4.6],till:[-2.2,1.6,11.5],se:[0,.95,0],se2:[0,2.6,0],fov:42,fov2:48,gor:[[.1,'svall'],[0,'text',''],[.2,'ljus',.55,1.4],[.15,'dov',0],[.2,'musik','skugga',{vid:'nu'}],[.2,'miljo',{sorl:.25,vind:.7}],[2.2,'skaka',.6],[2.5,'av','morker'],[2.55,'upp'],[2.55,'av','uppfart'],[2.55,'ljus',.34,.9]]},
  {T:1.7,vid:'van',mot:'pokal',fran:[-2.4,1.2,5.8],till:[-1.9,1.1,4.9],se:[-.5,2.1,0],fov:50,gor:[[0,'skugga'],[0,'miljo',{vind:.9}],[.9,'svar','aj',2,.35],[.1,'titta'],[.3,'bubbla','van',['utrop'],.9,1.1],[.3,'prata','van','aj',{g:.7}]]},
  {T:1.7,vid:'pokal',fran:[-6,.8,-7],till:[-5.4,.9,-6.4],se:[0,8,3],se2:[0,2.6,3],fov:58,gor:[[0,'text',''],[.0,'av','fallljud'],[.05,'fall'],[.7,'landa'],[.7,'av','landning'],[.7,'musik',null,{vid:'nu',ton:.1}],[.7,'stick','landar'],[.7,'skaka',1.6],[.7,'ljus',.3,.35],[1.05,'av','resa']]},
  // de ryggar ihop, håller andan och ser upp på honom
  {T:1.6,vid:'van',mot:'kung',fran:[1.5,2.6,5.4],till:[1.0,2.3,4.4],se:[-.4,1.3,0],fov:44,hand:1,gor:[[0,'skaka',.5],[.35,'svar','aj',2,.3],[.5,'musik','skugga',{vid:'nu'}]]},
  {T:2.5,vid:'kung',mot:'jag',fran:[4.6,.8,8.9],till:[3.7,.9,8.2],se:[0,3.3,0],fov:52,lut:-5,hand:1,gor:[[.1,'stall','kung','skratt'],[.14,'av','k_elak'],[1.5,'av','k_hej'],[.75,'svar','aj',2,.3],[1.4,'musik','kupp',{vid:'nu'}],[.3,'bubbla','kung',['haha'],1.3,1.7],[1.0,'text','Kung Gelé!']]},
  {T:3.0,vid:'kung',mot:'jag',fran:[-6.5,2.4,7.6],till:[-5.9,3,9.4],se:[0,2.8,0],se2:[0,4.4,0],fov:52,gor:[[.2,'ta'],[.3,'svar','aj',3,.45],[.2,'ljud','boing'],[1.0,'ljud','lap'],[1.2,'av','k_min'],[1.0,'text','Han tar guldpokalen!']]},
  {T:2.6,vid:'kung',mot:'jag',fran:[4.2,3.0,11.5],till:[-2.6,4.0,12],se:[0,3.8,0],fov:56,gor:[[0,'ljus',.55,.8],[.1,'sug'],[.1,'av','sug',{g:.7}],[.2,'text','Och alla vännerna!'],[.2,'ljud','bubble',{g:.6}],[.9,'ljud','bubble',{r:1.2,g:.6}],[1.5,'ljud','bubble',{r:.8,g:.6}],[2.2,'plums','kung',7]]},
  {T:1.35,vid:'jag',mot:'kung',fran:[.9,1.35,3.6],till:[.7,1.3,3.3],se:[0,1.75,0],fov:44,gor:[[0,'text',''],[0,'nej'],[.2,'prata','jag','aj'],[.3,'bubbla','jag',['utrop'],1.0,1.1]]},
  {T:2.4,vid:'pokal',fran:[-6,2,-12],till:[-7,3.4,-14],se:[0,4,8],se2:[5,13,30],fov:56,gor:[[.1,'ivag'],[.1,'ljud','boing',{r:.7}],[.1,'musik',null,{vid:'nu',ton:.4}],[.1,'stick','flyr'],[.3,'miljo',{vind:1,syrsor:.3}],[.2,'av','k_skratt1',{g:.8}],[1.2,'grat'],[1.2,'av','gratt'],[1.4,'text','']]},
  // först ledsen. Sedan inte ledsen längre
  {T:2.3,vid:'jag',fran:[.8,1.3,3.5],till:[.5,1.35,3.0],se:[0,1.6,0],fov:42,gor:[[0,'modig'],[1.0,'stick','modig'],[1.1,'ljus',.62,1]]},
  {T:2.4,vid:'port',fran:[3.4,1.5,12],till:[.6,2.2,8.4],se:[0,1.8,0],se2:[0,2.7,0],fov:48,gor:[[.2,'ljus',.86,1.4],[.4,'skaka',.7],[.5,'tand'],[.5,'stick','port'],[.5,'av','port'],[.7,'text','Rädda vännerna!']]}]},
 // räddade vänner flyttar hem, och färgen med dem
 hemkomst:{alltid:1,bilder:(w,r)=>[...r.nya.map((g,i)=>({T:i?1.9:2.4,vid:'n'+i,mot:'pokal',fran:[2.6,2.2,7.8],till:[1.2,2,6.6],se:[0,1.6,0],fov:46,gor:[[i?.05:.4,'hem',i],[i?.9:1.25,'plask',i],[i?1.0:1.35,'bubbla','n'+i,['hjarta'],.8,1.1]]})),{T:2.3,vid:'pokal',fran:[0,8,-17],till:[0,10,-20],se:[0,1,2],fov:54,gor:[[.2,'ljud','cheer'],[.2,'hurra'],[.2,'text',w.gaster.every(g=>g.lage=='hemma'||r.nya.includes(g))?'Alla är hemma! Eller saknas det någon?':'Välkomna hem!'],[2.2,'text','']]},
  // efter kanjonen: pokalen svävar hem och landar på sin pall. Men bredvid den står en tom plats, och vännen vet vems den är
  ...(w.pokNy?[{T:2.9,vid:'pokal',fran:[-4.2,1.0,-8.4],till:[-3.0,1.3,-6.6],se:[0,3.4,0],se2:[-.6,.9,0],fov:50,gor:[[0,'pokhem'],[.2,'text','Pokalen är hemma!'],[1.6,'skaka',.5]]},
   {T:3.2,vid:'kudde',fran:[1.6,2.0,5.6],till:[1.0,1.7,4.3],se:[-.3,.7,0],fov:46,gor:[[0,'text',''],[.3,'text','Men en plats är tom.'],[.5,'stick','ledsen'],[.9,'bubbla','kudde',['kung','hjarta'],2.2,1.2],[3.1,'text','']]}]:[])]},
 // alla öppna öar är klara: nästa port skakar, och kungen kikar ut. Han är inte färdig med oss än
 snart:{alltid:1,bilder:[
  {T:2.1,vid:'port',fran:[3.0,1.7,11.5],till:[1.6,1.9,8.8],se:[0,2.5,0],fov:46,gor:[[.35,'glod'],[.35,'skaka',.7],[.35,'ljud','thud',.6],[1.1,'skaka',1],[1.1,'ljud','thud',.9]]},
  {T:3.0,vid:'port',behall:'kung',fran:[-1.7,1.8,7.0],till:[-1.1,1.6,5.8],se:[0,1.65,0],fov:42,gor:[[.2,'kika'],[.75,'av','k_fniss'],[.8,'bubbla','kung',['haha'],1.5,1.2],[2.4,'dyk']]},
  {T:3.2,vid:'port',fran:[.8,1.9,8.2],till:[0,2.7,11.5],se:[0,3.4,0],fov:50,gor:[[.25,'snart'],[.25,'ljud','lap'],[.3,'text','Fortsättning följer …'],[3.1,'text','']]}]},
 // en vän blir fri
 fri:{bilder:[
  {T:1.15,vid:'van',mot:'jag',fran:[1.8,1.0,5.6],till:[1.2,1.2,4.6],se:[0,2,0],blick:1,fov:46,gor:[[.35,'bubbla','van',['hjarta'],.9,1.1]]},
  {T:1.15,vid:'jag',mot:'van',fran:[2.0,1.7,3.7],till:[1.6,1.6,3.1],se:[0,1.3,0],blick:1,fov:42,gor:[[.05,'prata','jag','vinst'],[.05,'jubla']]}]},
 /* paketet på vulkanön: sidorna faller utåt, och där står gästen. Kameran står utanför så långt som sidorna når */
 urpaketet:{bilder:[
  {T:2.3,vid:'van',mot:'jag',fran:[3.4,3.3,9.6],till:[2.4,2.3,7.2],se:[0,1.9,0],se2:[0,1.6,0],fov:50,gor:[[1.2,'bubbla','van',['hjarta'],1.0,1.1],[1.1,'prata','van','glad']]},
  {T:1.15,vid:'jag',mot:'van',fran:[2.0,1.7,3.7],till:[1.6,1.6,3.1],se:[0,1.3,0],blick:1,fov:42,gor:[[.05,'prata','jag','vinst'],[.05,'jubla']]}]},
 // vinterön börjar: byn lyser, men ingen har tänt för kungen. Då blåser han ut allt och fryser in katterna. En gnista blir kvar
 slacker:{bilder:(w,r)=>[
  {T:5.2,vid:'torg',fran:[-3.5,7.4,31],till:[-2,5.2,21],se:[0,2.8,0],fov:50,gor:[[0,'musik','vinter',{vid:'nu',lage:{ljus:1}}],[0,'miljo',{vind:.25}],[1.3,'text','I byn lyser det i alla fönster.']]},
  {T:2.4,vid:'par',fran:[1.7,1.7,7.2],till:[.6,1.6,6.2],se:[0,1.8,0],fov:46,gor:[[.2,'prata','missan','glad',{g:.6}],[.5,'bubbla','opsis',['lykta','hjarta'],1.5,1.1],[.9,'prata','opsis','glad',{g:.6}]]},
  // bakom hans rygg, och där inne är det varmt
  {T:3.6,vid:'kung',mot:'fonster',fran:[4.6,1.5,-4.2],till:[3.6,1.35,-3.0],se:[.1,1.0,1.0],fov:46,gor:[[.1,'text','Men ingen har tänt för honom.'],[0,'dov',1],[0,'miljo',{vind:.6}]]},
  {T:2.4,vid:'kung',mot:'fonster',fran:[2.9,1.05,1.0],till:[2.35,1.0,.95],se:[.1,1.0,.1],fov:50,gor:[[0,'musik',null,{vid:'nu',ton:.5}],[.1,'stick','ledsen'],[.8,'bort'],[1.2,'av','k_suck',{g:.8}]]},
  {T:3.7,vid:'kung',mot:'torg',fran:[-.8,1.4,4.8],till:[-2.4,1.7,11.8],se:[0,.95,0],se2:[0,2.6,0],fov:42,fov2:48,gor:[[0,'vand'],[0,'dov',0],[.1,'svall'],[.2,'musik','skugga',{vid:'nu'}],[.4,'text','Får inte jag vara med …'],[2.3,'skaka',.6]]},
  {T:1.5,vid:'par',mot:'kung',fran:[-2.2,1.6,6.2],till:[-1.8,1.5,5.4],se:[0,1.4,0],fov:46,gor:[[0,'radda'],[.1,'fram'],[.2,'prata','opsis','aj',{g:.6}],[.3,'bubbla','missan',['utrop'],.9,1.1]]},
  // han säger det först, och sedan blåser han
  {T:5.2,vid:'torg',fran:[13,8.4,27],till:[8,10.5,31],se:[0,2.2,2],fov:54,gor:[[.1,'text','… ska ingen ha ljus!'],[2.35,'blas'],[2.35,'skaka',.9],[2.5,'ljus',.78,1.6],[2.5,'miljo',{vind:1}]]},
  {T:2.5,vid:'par',mot:'kung',fran:[1.9,1.5,6.8],till:[1.3,1.6,7.8],se:[0,1.5,0],fov:48,gor:[[0,'text',''],[.35,'frys',0],[1.05,'frys',1],[1.9,'av','k_elak',{g:.8}]]},
  {T:2.3,vid:'torg',fran:[-1.5,3.2,25],till:[-1.5,4.6,27],se:[0,2.6,8],se2:[0,9,-6],fov:52,gor:[[.1,'ta'],[.25,'ivag'],[.25,'stick','flyr'],[.4,'av','k_skratt1',{g:.8}]]},
  // mörkt och tyst. Men något glimmar i snön
  {T:4.7,vid:'start',fran:[2.2,1.5,9.5],till:[1.4,1.9,9.5],se:[.4,.7,-3],se2:[0,1.7,1.5],fov:46,gor:[[0,'dagen'],[0,'miljo',{vind:.4}],[0,'musik','vinter',{vid:'nu',lage:{ljus:0}}],[.1,'ljus',1,1.2],[.5,'gnista'],[.7,'stick','modig'],[.9,'text','En liten gnista finns kvar.'],[4.6,'text','']]}]},
 // hans egen lykta. Någon har tänt den, och han vet inte vad han ska göra
 inteden:{alltid:1,bilder:(w,r)=>[
  {T:2.6,vid:'lykta',fran:[-1.6,1.9,-6.4],till:[-1.0,1.9,-5.2],se:[.2,1.5,0],fov:44,gor:[[0,'stallJag'],[0,'miljo',{vind:.3}],[0,'musik','ensam',{vid:'nu',ton:.8}],[.2,'text','Vems lykta är det här?'],[.5,'bubbla','jag',['lykta','kung'],1.8,1.1]]},
  {T:3.0,vid:'lykta',fran:[-3.4,1.7,6.6],till:[-3.0,1.8,5.6],se:[-1.3,1.9,-2.4],fov:50,gor:[[0,'text',''],[.05,'kika'],[.2,'stick','ledsen'],[1.3,'av','k_suck',{g:.7}]]},
  {T:2.0,vid:'kung',mot:'lykta',fran:[-.9,2.7,6.0],till:[-.5,2.8,5.2],se:[0,2.9,0],fov:40},
  // han säger det först, och blåser sedan
  {T:4.5,vid:'kung',mot:'jag',fran:[2.6,1.9,9.4],till:[2.0,2.0,8.6],se:[0,2.6,0],fov:48,lut:-4,hand:1,gor:[[.05,'bubbla','kung',['utrop'],.8,1.5],[.5,'text','Jag behöver inget ljus!'],[3.2,'slack'],[3.2,'skaka',.7],[3.2,'ljus',.8,.5]]},
  {T:2.6,vid:'lykta',fran:[-2.4,2.6,8],till:[-2.0,3.6,9.5],se:[0,1.8,-6],se2:[0,9,-40],fov:54,gor:[[0,'text',''],[.1,'ivag'],[.1,'stick','flyr'],[.4,'miljo',{vind:.8}]]},
  // barnet tänder den igen, ifall han kommer tillbaka
  {T:3.0,vid:'lykta',fran:[1.5,1.7,-5.6],till:[.9,1.7,-4.6],se:[-.5,1.4,0],fov:42,gor:[[.7,'tand'],[.8,'miljo',{vind:.3}],[1.4,'musik','vinter',{vid:'nu',ton:.8,lage:{ljus:.1}}],[.7,'ljus',1,1],[1.5,'bubbla','jag',['hjarta'],1.2,1.1]]},
  // och de tar den med sig
  {T:2.6,vid:'van',mot:'lykta',fran:[1.5,1.6,5.2],till:[1.1,1.5,4.2],se:[0,1.3,0],fov:44,gor:[[0,'taLykta'],[.2,'text','Vi tar med den till honom.'],[.2,'bubbla','van',['lykta','pil','kung'],2.2,1.1]]},
  {T:4.1,vid:'van',mot:'sjo',fran:[3.6,1.5,3.4],till:[3.0,1.6,2.9],se:[0,1.4,0],fov:44,gor:[[.2,'mjau'],[.9,'text','Hör du? Någon jamar där borta.'],[.9,'bubbla','van',w.annan!=null?[w.annan,'jam']:['utrop'],2,1.2]]},
  {T:3.0,vid:'lykta',fran:[0,4.2,10],till:[0,6.5,7],se:[0,3,-10],se2:[0,7,-60],fov:52,gor:[[0,'text',''],[.3,'mjau'],[.3,'stick','modig']]}]},
 // den andra katten blir fri, och de två hittar varandra igen
 aterse:{alltid:1,bilder:[
  {T:1.3,vid:'van',mot:'jag',fran:[1.8,1.0,5.6],till:[1.2,1.2,4.6],se:[0,2,0],blick:1,fov:46,gor:[[.35,'bubbla','van',['utrop'],.8,1.1],[1.29,'motas']]},
  {T:2.8,vid:'van',mot:'kompis',fran:[-6.2,1.7,1.0],till:[-5.2,1.5,.9],se:[0,1.25,.85],fov:44,gor:[[.25,'prata','van','vinst'],[.7,'prata','kompis','glad'],[.5,'bubbla','van',['hjarta'],1.9,1.1],[.6,'stick','modig'],[.9,'hoppa2']]},
  {T:3.5,vid:'kompis',mot:'van',fran:[2.6,1.5,-2.2],till:[2.2,1.4,-1.7],se:[0,1.1,.3],fov:46,gor:[[0,'vand2'],[.2,'bubbla','kompis',['lykta','pil','kung'],3,1.1],[.2,'text','Kom, nu går vi till kungen!']]},
  {T:1.1,vid:'jag',mot:'van',fran:[2.0,1.7,3.7],till:[1.6,1.6,3.1],se:[0,1.3,0],blick:1,fov:42,gor:[[0,'text',''],[.05,'prata','jag','vinst'],[.05,'jubla']]}]},
 /* Slutet på vinterön. Isen är borta och han är liten igen, i mörkret, precis som utanför fönstret. Då kommer någon med ett ljus, och det är hans.
    Allt ska gå att förstå utan ord: mörkt, ett ljus som närmar sig, hans ansikte, och så hela himlen */
 tillmig:{alltid:1,bilder:(w,r)=>[
  {T:4.75,vid:'smit',mot:'jag',fran:[8.2,2.0,6.6],till:[3.4,1.25,4.4],se:[0,3.2,0],se2:[0,1.1,0],fov:50,fov2:46,hand:1,gor:[[1.65,'skaka',1.4],[2.4,'morker'],[2.4,'ljus',.55,1.8],[2.6,'miljo',{vind:.5}]]},
  {T:3.2,vid:'smit',mot:'jag',fran:[-3.6,1.6,4.4],till:[-4.6,2.6,6.8],se:[0,.9,0],se2:[0,1.4,-1],fov:46,gor:[[0,'musik','ensam',{vid:'nu',ton:1.2}],[.6,'bubbla','kung',['ledsen'],1.6,1.1],[1.4,'av','k_suck',{g:.8}]]},
  // vännen har burit den hela vägen
  {T:2.7,vid:'van',mot:'smit',fran:[-2.2,1.5,4.3],till:[-1.7,1.4,3.5],se:[-.5,1.15,0],fov:46,gor:[[.3,'bubbla','van',['lykta','pil','kung'],1.9,1.05],[.4,'prata','van','hej',{g:.5}],[2.0,'ge']]},
  // bakom hans rygg: ett ljus som kommer närmare
  {T:3.2,vid:'smit',mot:'jag',fran:[2.7,1.9,-3.4],till:[2.2,1.7,-2.6],se:[.1,.9,2.6],fov:48,gor:[[.9,'spela','kung','upptackt'],[1.6,'spela','kung','langta']]},
  {T:4.9,vid:'smit',mot:'jag',fran:[2.0,1.3,3.7],till:[1.7,1.2,3.2],se:[.25,1.0,.1],fov:40,gor:[[0,'spela','kung','langta',{mjuk:.01,t:.6}],[.3,'text','Den där … är den till mig?'],[2.2,'bubbla','kung',['lykta','pil','ledsen'],2.4,.9]]},
  {T:2.2,vid:'jag',mot:'smit',fran:[-1.7,1.5,2.3],till:[-1.4,1.4,1.9],se:[0,1.2,0],fov:46,gor:[[0,'text',''],[.2,'bubbla','jag',['hjarta'],1.7,1.0],[.3,'prata','jag','glad',{g:.7}]]},
  // han tar den, och då händer det något med himlen
  {T:4.2,vid:'smit',mot:'jag',fran:[1.7,1.2,3.7],till:[2.2,.9,5.0],se:[.42,1.05,.2],se2:[.2,2.4,-1],fov:42,fov2:56,gor:[[.15,'far'],[.8,'ljus',1,2.4],[1.0,'norrsken',1.1],[1.1,'varm'],[1.2,'musik','vinter',{vid:'nu',ton:.8,lage:{ljus:1}}],[2.4,'bubbla','kung',['hjarta'],1.4,1.0]]},
  // alla ser på honom. Så glad får ingen se honom, så han smiter. Men lyktan tar han med sig
  {T:1.5,vid:'smit',mot:'jag',fran:[1.5,1.3,4.3],till:[1.3,1.3,3.9],se:[.32,1.1,0],fov:42,hand:1,gor:[[.1,'spela','kung','hallervid'],[.15,'bubbla','kung',['utrop'],.8,1.0],[.2,'av','k_va',{g:.8}]]},
  {T:4.6,vid:'smit',mot:'jag',fran:[-1.7,1.6,8.0],till:[-2.1,1.0,10],se:[0,1.4,0],se2:[0,0,0],blick:1,fov:52,fov2:58,gor:[[.1,'flyg'],[.15,'av','k_fniss',{g:.9}],[.4,'norrsken',2.0],[1.6,'svar','glad',2,.5]]}]},
 // kungen står i vägen med pokalen, skrattar och smiter
 flyr:{bilder:[
  {T:1.6,vid:'kung',mot:'jag',fran:[2.4,1.1,11.8],till:[1.4,1.4,10.4],se:[0,3.2,0],fov:46,lut:-5,hand:1},
  {T:1.5,vid:'kung',mot:'jag',fran:[-5,2.6,9],till:[-5.4,3,10],se:[0,2.6,0],blick:1,fov:50}]},
 // kratern: han har väntat på någon att leka med
 stormar:{bilder:[
  {T:1.6,vid:'gard',mot:'jag',fran:[5,1.0,11],till:[4,1.2,9.5],se:[0,9,0],se2:[0,3.4,0],blick:1,fov:62},
  {T:5.0,vid:'kung',mot:'jag',fran:[1.6,1.6,11.5],till:[.6,2.0,10.2],se:[0,3.1,0],se2:[0,3.0,0],fov:46,lut:5,hand:1,gor:[[0,'skaka',1.3],[.2,'ljud','mega',{r:.6}],[.3,'bubbla','kung',['haha'],1.2,1.7],[.6,'text','Nu leker vi Hela havet stormar!'],[2.2,'bubbla','kung',['sten','kung'],1.7,1.7],[4.8,'text','']]}]},
 /* Slutet på Vulkanön. Festen blev aldrig av, och han är liten igen. Barnet har samlat breven och ger honom ett. Någon kom.
    Han blir så glad att han bjuder på tårta. Då får vännen syn på guldpokalen, och allt går sönder igen. Ska förstås utan ord: brev, glädje, tårta, pokal, besvikelse */
 nikom:{alltid:1,bilder:[
  {T:4.75,vid:'smit',mot:'jag',fran:[1.8,2.0,9.6],till:[.9,1.25,5.8],se:[0,3.2,0],se2:[0,1.15,0],folj:.2,fov:50,fov2:46,hand:1,gor:[[1.65,'skaka',1.4],[2.4,'ljus',.86,1.6],/* sist i bilden, så att nästa bild räknas från där han hamnar */[9,'stallfest']]},
  {T:5.4,vid:'smit',mot:'gard',fran:[1.0,1.5,4.4],till:[.7,2.5,5.6],se:[0,1.1,0],se2:[0,1.4,-1],fov:52,gor:[[0,'musik','ensam',{vid:'nu',ton:.8}],[.2,'spela','kung','ledsen'],[.6,'text','Ingen kom till min fest …'],[4.15,'av','k_suck',{g:.8}]]},
  // de har kommit, och de har hans brev
  {T:3.0,vid:'jag',mot:'smit',fran:[-2.4,1.8,5.4],till:[-2.0,1.8,4.9],se:[.2,2.0,0],fov:50,gor:[[0,'text',''],[.3,'bubbla','jag',['kuvert','pil','kung'],2.2,1.05],[.4,'prata','jag','hej',{g:.6}],[1.8,'gar']]},
  // bakom hans rygg: någon kommer
  {T:3.2,vid:'smit',mot:'jag',fran:[4.6,1.7,2.2],till:[4.0,1.5,1.9],se:[0,1.0,2.0],se2:[0,.95,1.3],fov:50,gor:[[.5,'spela','kung','upptackt'],[1.5,'racker'],[2.3,'ge']]},
  {T:5.4,vid:'smit',mot:'jag',fran:[2.0,1.9,5.0],till:[1.6,1.75,4.4],se:[0,1.2,.1],fov:46,gor:[[.6,'text','Ni … ni kom?'],[3.3,'bubbla','hjarta',['hjarta'],2.0,.9],[3.1,'ljus',1,1.2],[3.1,'musik','kalas',{vid:'nu',ton:.8}],[5.3,'text','']]},
  {T:4.2,vid:'smit',mot:'jag',fran:[-2.3,1.7,4.6],till:[-1.9,1.55,4.0],se:[0,1.05,.2],fov:44,gor:[[0,'tarta'],[.4,'text','Vill ni ha tårta?'],[3.2,'svar','glad',2,.4]]},
  // vännen menar inget illa
  {T:4.3,vid:'pokal',fran:[-6.4,2.3,3.4],till:[-5.8,2.2,3.0],se:[0,2.3,1.5],se2:[0,2.2,1.3],fov:52,gor:[[0,'text',''],[.05,'ser'],[.3,'bubbla','van',['pokal','utrop'],3.6,1.1],[.5,'text','Titta! Guldpokalen!'],[1.2,'hoppa3'],[2.4,'hoppa3']]},
  {T:1.75,vid:'smit',mot:'jag',fran:[1.3,1.8,4.8],till:[1.0,1.7,4.3],se:[0,1.15,.1],fov:44,gor:[[0,'text',''],[.05,'besviken'],[0,'musik',null,{vid:'nu',ton:.6}],[1.2,'stick','ledsen']]},
  // tårtbiten faller och går sönder
  {T:1.3,vid:'smit',mot:'jag',fran:[1.7,1.15,5.2],till:[1.8,1.05,4.9],se:[.35,.55,1.0],fov:46,gor:[[.05,'tappa'],[.3,'ljus',.85,1]]},
  {T:3.9,vid:'smit',mot:'jag',fran:[1.2,1.6,4.9],till:[.7,1.5,4.0],se:[0,.92,.2],fov:44,gor:[[0,'spela','kung','ledsen'],[0,'musik','ensam',{vid:'nu',ton:.5}],[.2,'text','Jaha. Ni kom bara för pokalen.']]},
  {T:3.1,vid:'smit',mot:'jag',fran:[-3.3,1.6,4.5],till:[-2.9,1.5,4.0],se:[0,1.15,0],fov:44,lut:-5,hand:1,gor:[[0,'text',''],[.05,'blirarg'],[.65,'skaka',1],[.5,'text','Då får ni ingen fest!'],[.6,'musik','kupp',{vid:'nu'}],/* när bilden är slut, så att han sitter i bilen från första rutan */[9,'ibilen']]},
  // iväg över kanten, med lyktan där bak och brevet på stolpen
  {T:1.9,vid:'bil',fran:[5.4,2.0,3.6],till:[5.0,2.5,4.4],se:[0,1.7,0],blick:1,fov:54,gor:[[0,'text',''],[.1,'stick','flyr'],[.1,'ljus',1,1],/* först när bilden är slut */[9,'sjunker']]},
  {T:4.3,vid:'bil',fran:[-9,5,4],till:[-10,8,9],se:[0,1.4,0],blick:1,fov:50,fov2:40,gor:[[0,'av','bilbort',{g:.9}],[.1,'text','Han kör mot Röda kanjonen!'],[4.2,'text','']]},
  {T:3.6,vid:'jag',mot:'smit',fran:[-1.2,1.8,-5.4],till:[-1.0,1.9,-6.4],se:[.6,1.9,0],fov:50,gor:[[0,'dystra'],[.2,'bubbla','jag',['kung','ledsen'],3,1.05],[2.9,'stick','modig']]}]},
 // slottsgården: kungen hoppar ner från tronen
 moter:{bilder:[
  {T:1.6/* han landar vid 1,5: nästa bild mäts från marken */,vid:'gard',mot:'jag',fran:[5,1.0,11],till:[4,1.2,9.5],se:[0,9,0],se2:[0,3.4,0],blick:1,fov:62},
  {T:3.5,vid:'kung',mot:'jag',fran:[1.6,1.6,11.5],till:[.6,2.0,10.2],se:[0,3.1,0],se2:[0,3.0,0],fov:46,lut:5,hand:1,gor:[[0,'skaka',1.3],[.2,'ljud','mega',{r:.6}],[.8,'text','Ni bjöd mig aldrig på festen!'],[.2,'bubbla','kung',['haha'],1.3,1.7]]}]},
 // kungen sväller, spricker, tappar kronan och smiter
 faller:{alltid:1,bilder:[
  // ett enda svep: stor, för stor, luften går ur, kronan faller ner över ögonen, och där står den lilla från festen
  {T:4.75,vid:'kung',mot:'jag',fran:[1.8,2.0,9.6],till:[.9,1.25,5.8],se:[0,3.2,0],se2:[0,1.15,0],fov:50,fov2:46,hand:1,gor:[[1.65,'skaka',1.4]]},
  {T:4.2,vid:'smit',mot:'jag',fran:[1.9,1.2,6.6],till:[1.2,1.15,5.6],se:[-.25,1.1,0],fov:44,fov2:42,gor:[[.1,'stick','ledsen'],[.3,'bubbla','smit',['ledsen'],1.1,1.3],[1.4,'text','Jag ville ju bara vara med!']]},
  {T:3.4,vid:'smit',mot:'jag',fran:[1.3,1.2,5.8],till:[2.8,1.8,14],se:[0,1.35,0],se2:[0,3.2,0],fov:46,fov2:52,gor:[[0,'text',''],[2.4,'av','k_fniss']]}]},
 // Röda kanjonen. Han sitter på sin gelé under bågen, dricker upp den och hoppar ner mitt på planen. Första ringen rullar ut, och alla hoppar över den
 // Pirat-L är fri: kungen retas nere på vägen, och där står de egna bilarna
 bilarna:{bilder:[
  {T:2.3,vid:'kbil',fran:[4.6,2.6,8.6],till:[3.6,2.3,6.9],se:[0,2.3,0],fov:48,hand:1,gor:[[.2,'tutar'],[.3,'skaka',.4]]},
  {T:1.9,vid:'mack',fran:[-4.6,1.5,6.4],till:[-3.4,1.2,5.0],se:[0,.7,0],fov:50,gor:[[.25,'vaknar'],[1.0,'vaknar'],[1.8,'uppvid']]},
  {T:3.5,vid:'klump',fran:[-3.4,3.4,-11],till:[-2.4,3.9,-10],se:[.4,1.2,0],se2:[.2,1.0,4],fov:54,gor:[[.15,'vaxer'],[.1,'prata','van','glad']]}]},
 hopparep:{bilder:[
  {T:3.1,vid:'kung',mot:'gard',fran:[3.4,-1.5,12],till:[2.4,-1.0,10],se:[0,2.4,0],se2:[0,1.6,0],blick:1,fov:50,hand:1,gor:[[.15,'dricker'],[.3,'bubbla','kung',['pokal','utrop'],2.2,1.7],[.5,'text','Pokalen är min! Ni får den aldrig!'],[.2,'ljud','mega',{r:.6}]]},
  {T:2.5,vid:'gard',mot:'jag',fran:[7,1.4,13],till:[6,1.8,11.5],se:[0,7,-6],se2:[0,3.0,0],fov:60,gor:[[0,'text',''],[0,'kliv'],[1.3,'skaka',1.3]]},
  {T:2.5,vid:'jag',mot:'gard',fran:[-4.6,1.9,-3.6],till:[-4.2,2.1,-4.2],se:[0,1.2,2.2],fov:56,gor:[[0,'overringen'],[.1,'text','Hoppa över ringarna!']]}]},
 // slutet: han räcker fram pokalen, ingen tar den, och han åker till månen
 tadenda:{alltid:1,bilder:[
  {T:4.75,vid:'kung',mot:'jag',fran:[1.8,2.0,9.6],till:[.9,1.25,5.8],se:[0,3.2,0],se2:[0,1.15,0],fov:50,fov2:46,hand:1,gor:[[0,'stada'],[1.65,'skaka',1.4],/* sist i bilden, så att nästa bild räknas från där alla står */[9,'stallupp']]},
  {T:3.4,vid:'smit',mot:'jag',fran:[1.7,1.2,5.6],till:[1.2,1.15,4.8],se:[-.2,1.0,0],fov:44,gor:[[0,'musik','ensam',{vid:'nu',ton:.7}],[.1,'spela','kung','ledsen'],[.3,'bubbla','smit',['ledsen'],1.3,1.3],[.9,'av','k_suck',{g:.8}]]},
  // han räcker fram den utan att titta upp
  {T:4.4,vid:'smit',mot:'jag',fran:[-1.9,1.0,4.6],till:[-1.5,.9,4.0],se:[0,.8,.7],fov:44,gor:[[.2,'racker'],[.5,'text','Ta den då. Det var ju den ni ville ha.']]},
  // vännen, som älskar skatter mer än någon annan, går fram till pokalen
  {T:1.9,vid:'smit',mot:'jag',behall:'van',fran:[-3.6,1.3,5.0],till:[-3.2,1.1,4.6],se:[.3,.9,1.6],fov:48,gor:[[0,'text',''],[.1,'fram'],[.2,'prata','van','hej',{g:.6}]]},
  // och föser undan den. Kungen tittar upp
  {T:3.6,vid:'smit',mot:'jag',behall:'van',fran:[2.7,.85,4.6],till:[3.0,.95,4.8],se:[.6,.8,1.4],se2:[.9,.85,1.3],fov:48,gor:[[.35,'puttar'],[.8,'spela','kung','upptackt'],[.9,'text','Vi vill inte ha pokalen. Vi vill ha med dig!'],[1.0,'bubbla','van',['kung','hjarta'],2.4,1.05]]},
  {T:3.2,vid:'smit',mot:'jag',fran:[1.1,1.4,4.2],till:[.7,1.3,3.6],se:[0,1.0,.1],fov:42,gor:[[0,'text',''],[.1,'spela','kung','besviken'],[.5,'text','Det säger ni bara.'],[.6,'musik',null,{vid:'nu',ton:.6}]]},
  // han vänder och springer till raketen bakom bågen
  {T:3.3,vid:'gard',fran:[9,3.2,9],till:[10,4.2,6],se:[0,1.2,-8],se2:[6,2.5,-28],fov:56,gor:[[0,'text',''],[.05,'springer'],[.1,'stick','flyr']]},
  {T:3.4,vid:'raket',h:0,fran:[-9,1.2,-9],till:[-8,1.0,-8],se:[0,4.5,0],se2:[0,6,0],blick:1,fov:58,hand:1,gor:[[0,'lyfter'],[.9,'skaka',1.6]]},
  {T:5.3,vid:'gard',fran:[3,1.2,-33],till:[2.4,1.2,-32],fov:62,sikta:(w,k)=>{const r=w.rep.rk,m=w.rep.mane.position,n=.3+.62*k,x=r.t<0?m.x:r.x,y=r.t<0?m.y:r.y,z=r.t<0?m.z:r.z;return[x+(m.x-x)*n,y+(m.y-y)*n,z+(m.z-z)*n]},gor:[[0,'musik','manen',{vid:'nu'}],[.2,'text','Han åker till månen!'],[0,'tittarupp']]},
  // pokalen står kvar i sanden, och ingen tittar på den
  {T:5.6,vid:'pokal',h:Math.PI,fran:[0,.7,3.0],till:[0,.95,3.7],se:[0,1.25,-3],se2:[0,1.5,-3],fov:50,gor:[[0,'text',''],[0,'runtpokalen'],[.6,'bubbla','jag',['kung','mane'],3.2,1.05],[1.0,'text','Då åker vi efter. Och den här gången bjuder vi honom på riktigt!'],[4.2,'stick','modig'],[5.5,'text','']]}]}};
