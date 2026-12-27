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
 hemkomst:{alltid:1,bilder:(w,r)=>[...r.nya.map((g,i)=>({T:i?1.9:2.4,vid:'n'+i,mot:'pokal',fran:[2.6,2.2,7.8],till:[1.2,2,6.6],se:[0,1.6,0],fov:46,gor:[[i?.05:.4,'hem',i],[i?.9:1.25,'plask',i],[i?1.0:1.35,'bubbla','n'+i,['hjarta'],.8,1.1]]})),{T:2.3,vid:'pokal',fran:[0,8,-17],till:[0,10,-20],se:[0,1,2],fov:54,gor:[[.2,'ljud','cheer'],[.2,'hurra'],[.2,'text',w.gaster.every(g=>g.lage=='hemma'||r.nya.includes(g))?'Alla är hemma! Eller saknas det någon?':'Välkomna hem!'],[2.2,'text','']]}]},
 // filmen om kuppen var ett minne. Nu är det i dag igen
 minnet:{alltid:1,bilder:(w,r)=>[
  {T:2.0,vid:'jag',mot:'pokal',fran:[1.2,1.5,3.9],till:[.8,1.45,3.3],se:[0,1.5,0],fov:44,gor:[[0,'text',''],[0,'dov',0],[.05,'ljus',r.ljus,1.1],[.4,'bubbla','jag',['kung','pokal'],1.5,1.2]]},
  {T:2.6,vid:'pokal',fran:[-6.8,4.4,-8.4],till:[-5.6,3.8,-7.6],se:[0,1.4,.5],fov:50,gor:[[.1,'ljud','cheer',{g:.7}],[.1,'hurra'],[.2,'svar','glad',3,.5],...r.alla.slice(0,1).map(()=>[.2,'text','Välkomna hem!']),[2.5,'text','']]}]},
 // en vän blir fri
 fri:{bilder:[
  {T:1.15,vid:'van',mot:'jag',fran:[1.8,1.0,5.6],till:[1.2,1.2,4.6],se:[0,2,0],blick:1,fov:46,gor:[[.35,'bubbla','van',['hjarta'],.9,1.1]]},
  {T:1.15,vid:'jag',mot:'van',fran:[2.0,1.7,3.7],till:[1.6,1.6,3.1],se:[0,1.3,0],blick:1,fov:42,gor:[[.05,'prata','jag','vinst'],[.05,'jubla']]}]},
 // kungen står i vägen med pokalen, skrattar och smiter
 flyr:{bilder:[
  {T:1.6,vid:'kung',mot:'jag',fran:[2.4,1.1,11.8],till:[1.4,1.4,10.4],se:[0,3.2,0],fov:46,lut:-5,hand:1},
  {T:1.5,vid:'kung',mot:'jag',fran:[-5,2.6,9],till:[-5.4,3,10],se:[0,2.6,0],blick:1,fov:50}]},
 // slottsgården: kungen hoppar ner från tronen
 moter:{bilder:[
  {T:1.6/* han landar vid 1,5: nästa bild mäts från marken */,vid:'gard',mot:'jag',fran:[5,1.0,11],till:[4,1.2,9.5],se:[0,9,0],se2:[0,3.4,0],blick:1,fov:62},
  {T:3.5,vid:'kung',mot:'jag',fran:[1.6,1.6,11.5],till:[.6,2.0,10.2],se:[0,3.1,0],se2:[0,3.0,0],fov:46,lut:5,hand:1,gor:[[0,'skaka',1.3],[.2,'ljud','mega',{r:.6}],[.8,'text','Ni bjöd mig aldrig på festen!'],[.2,'bubbla','kung',['haha'],1.3,1.7]]}]},
 // kungen sväller, spricker, tappar kronan och smiter
 faller:{alltid:1,bilder:[
  // ett enda svep: stor, för stor, luften går ur, kronan faller ner över ögonen, och där står den lilla från festen
  {T:4.75,vid:'kung',mot:'jag',fran:[1.8,2.0,9.6],till:[.9,1.25,5.8],se:[0,3.2,0],se2:[0,1.15,0],fov:50,fov2:46,hand:1,gor:[[1.65,'skaka',1.4]]},
  {T:4.2,vid:'smit',mot:'jag',fran:[1.9,1.2,6.6],till:[1.2,1.15,5.6],se:[-.25,1.1,0],fov:44,fov2:42,gor:[[.1,'stick','ledsen'],[.3,'bubbla','smit',['ledsen'],1.1,1.3],[1.4,'text','Jag ville ju bara vara med!']]},
  {T:3.4,vid:'smit',mot:'jag',fran:[1.3,1.2,5.8],till:[2.8,1.8,14],se:[0,1.35,0],se2:[0,3.2,0],fov:46,fov2:52,gor:[[0,'text',''],[2.4,'av','k_fniss']]}]}};
