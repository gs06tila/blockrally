// Vad som är släppt för barnen. En rad per ö, i resans ordning:
//   0  inte byggd än
//   1  byggs: syns bara på en skärm som visar allt
//   2  helt klar, från början till slut
// En ö räknas bara om alla före den också är klara. Ändra till 2 när ön är färdig och provad.
export const OARNA=[
 ['Skogssjön',2],
 ['Vinterkvällen',2],
 ['Vulkanön',2],
 ['Röda kanjonen',0],
 ['Månbasen',0]];
// Kung Gelé visas för alla först när det här är sant. Det bestämmer föräldern, ingen annan, och minst två öar ska vara klara
export const SLAPPT=false,MINST=2;
const rad=n=>{const i=OARNA.findIndex(o=>o[1]<n);return i<0?OARNA.length:i};
/* lage: vad skärmen är inställd på, se versionsnumret i menyn. 0 som barnen har det nu, 1 allt som går att spela, 2 som barnen får det vid släppet, med egna framsteg.
   Svarar med hur många öar som är öppna, och 0 när Kung Gelé inte syns alls */
export const antalOar=(lage,ute=SLAPPT)=>lage===1?rad(1):lage===2||ute&&rad(2)>=MINST?rad(2):0;
