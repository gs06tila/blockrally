// Noterna till äventyret. Två teman bär hela berättelsen: vännernas (VAN) och Kung Gelés (KUNG).
// De kommer tillbaka i nya kläder: fest, ensamhet, vandring, kupp, strid och seger. Den som spelar dem är js/musik.js.
/* En låt är {bpm, lager, takt(n, T)}: takt() skriver takt nummer n. T.n(stämma, slag, ton, längd, styrka) skriver en ton och
   T.t(trumma, slag, styrka) ett trumslag. Stämmorna står i STAMMOR. T.lage är det som händer i spelet just nu, till exempel hur farligt det är. */

// ---------- temana: per takt [slag, ton, längd] ----------
// Kroken: so-do-mi, tre toner för tre vänner. Den hörs också ensam, varje gång någon blir fri
const VAN_A=[[[0,67,.5],[.5,72,.5],[1,76,1.5],[2.5,74,.5],[3,72,.5],[3.5,74,.5]],[[0,76,1],[1,72,1],[2,69,2]],[[0,69,.5],[.5,72,.5],[1,77,1.5],[2.5,76,.5],[3,74,.5],[3.5,72,.5]],[[0,74,1],[1,71,1],[2,67,2]],
 [[0,67,.5],[.5,72,.5],[1,76,1.5],[2.5,74,.5],[3,72,.5],[3.5,74,.5]],[[0,76,.5],[.5,79,1],[1.5,76,.5],[2,72,2]],[[0,69,.5],[.5,72,.5],[1,77,1],[2,74,1],[3,71,1]],[[0,72,2.5]]];
const VAN_AC=['C','Am','F','G','C','Am','F:G','C'];
const VAN_B=[[[0,72,1],[1,77,1],[2,81,1.5],[3.5,79,.5]],[[0,79,1],[1,76,1],[2,72,2]],[[0,72,1],[1,77,1],[2,81,1],[3,84,1]],[[0,83,1.5],[1.5,81,.5],[2,79,2]],
 [[0,76,1],[1,81,1],[2,84,1.5],[3.5,83,.5]],[[0,81,1],[1,77,1],[2,72,2]],[[0,74,.5],[.5,77,.5],[1,81,1],[2,79,1],[3,77,1]],[[0,74,2.5]]];
const VAN_BC=['F','C','F','G','Am','F','Dm:G','G'];
// vandringen: samma tre toner uppochner, i en ljus och nyfiken skala
const VAG=[[[0,76,1.5],[1.5,74,.5],[2,72,1],[3,67,1]],[[0,72,1],[1,74,.5],[1.5,76,1.5]],[[0,77,1.5],[1.5,76,.5],[2,74,1],[3,70,1]],[[0,69,1],[1,72,.5],[1.5,77,2]],
 [[0,79,1.5],[1.5,77,.5],[2,76,1],[3,72,1]],[[0,69,1],[1,72,.5],[1.5,76,1.5]],[[0,77,1],[1,76,.5],[1.5,74,.5],[2,69,2]],[[0,71,1],[1,72,1],[2,74,2]]];
const VAGC=['C','C','Bb','F','C','Am','Dm','G'],VAGG=['C','F','Bb','F'];
// Kung Gelé: pompös, lite för tung för sina egna fötter, och trillar nerför trappan i takt 4
const KUNG=[[[0,48,1],[1,55,.5],[1.5,55,.5],[2,56,1],[3,55,1]],[[0,54,.5],[.5,55,.5],[1,51,1],[2,48,1.5]],[[0,48,1],[1,55,.5],[1.5,55,.5],[2,56,1],[3,58,1]],[[0,60,.5],[.5,59,.5],[1,58,.5],[1.5,57,.5],[2,56,.5],[2.5,55,.5]],
 [[0,53,1],[1,60,.5],[1.5,60,.5],[2,61,1],[3,60,1]],[[0,55,1],[1,51,1],[2,48,1.5]],[[0,47,.5],[.5,50,.5],[1,53,1],[2,50,.5],[2.5,47,.5],[3,43,1]],[[0,60,.5],[.5,55,.5],[1,51,.5],[1.5,55,.5],[2,48,1]]];
const KUNGC=['Cm','Cm','Cm','Ab:G','Fm','Cm','G','Cm'];
// ---------- ackord ----------
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11},AK={};
const ackord=s=>AK[s]||(AK[s]=(()=>{const m=/^([A-G])(b|#)?(m)?(7)?$/.exec(s),r=(PC[m[1]]+(m[2]=='b'?11:m[2]?1:0))%12;return{r,t:[r,(r+(m[3]?3:4))%12,(r+7)%12],m:!!m[3],s}})());
const vid=(l,n,b=0)=>{const q=l[n%l.length].split(':');return ackord(q[b>=2&&q[1]?1:0])};
// moll: samma tema när vännerna är borta
const MOLL={C:'Cm',Am:'Ab',F:'Fm',G:'G',Dm:'Fm',Bb:'Bb'},moll=(m,a)=>{const p=m%12;return a.s=='G'?m-(p==4||p==9?1:0):m-(p==4||p==9||p==11?1:0)};
// ackordtonen närmast under (minst d halvtoner ner): den andra rösten
const under=(m,a,d=3)=>{for(let i=m-d;i>m-13;i--)if(a.t.includes((i%12+12)%12))return i;return m-12};
// ackordets toner från och med lo och uppåt
const lagg=(a,lo,n=3)=>{const u=[];for(let i=lo;u.length<n;i++)if(a.t.includes(i%12))u.push(i);return u};
const inom=(m,lo,hi)=>{while(m<lo)m+=12;while(m>hi)m-=12;return m};

// ---------- vännernas instrument ----------
// figurens nummer i CAST: [instrument, oktav, styrka]. Man hör vilka som är hemma
export const VANSPEL={0:['trumpet',0,.88],1:['klar',0,.85],2:['fiol',0,.85],3:['flojt',12,.85],4:['trombon',-12,.95],5:['visslare',12,1.05],6:['dragspel',0,1.1],7:['horn',-12,1],8:['steel',0,1.15]};
export const ALLA=[2,3,4,8,1,5,6,7,0];
const vanton=(T,c,s,m,l,v=1,hog)=>{const[i,o,g]=VANSPEL[c]||VANSPEL[3];T.n('van',s,m+(hog?Math.min(0,o):o),l,v*g,i)};/* hog: temat ligger redan högt, så inga oktaver upp */

// ---------- stämmorna: [instrument, styrka, plats i sidled, lager] ----------
export const STAMMOR={
 van:['flojt',.62,0,'mel'],van2:['klar',.42,.25,'mel'],spel:['spel',.60,-.1,'mel'],eko:['celesta',.26,.35,'mel'],klock:['klock',.24,.3,'mel'],
 uke:['uke',.34,-.3,'grund'],bas:['bas',.72,0,'grund'],strak:['strak',.24,.15,'grund'],marimba:['marimba',.40,.3,'grund'],pizz:['pizz',.42,-.2,'grund'],harpa:['harpa',.42,-.35,'grund'],kor:['kor',.26,0,'grund'],
 darr:['darr',.44,-.1,'fara'],hot:['pizz',.50,.1,'fara'],puka:['puka',.55,0,'fara'],jakt:['pizz',.42,.2,'jakt'],jaktbrass:['brass',.34,-.1,'jakt'],
 glad:['klock',.34,.3,'glad'],glad2:['visslare',.50,-.15,'glad'],fagott:['fagott',.66,.2,'kung'],tuba:['tuba',.55,0,'kung'],
 brass:['brass',.46,.1,'kung'],trombon:['trombon',.46,-.25,'kung'],horn:['horn',.42,.3,'grund'],trumpet:['trumpet',.36,.2,'kung']};
export const TRUMMOR={kick:[.60,0],virvel:[.42,.05],kant:[.36,.15],klapp:[.40,-.1],hatt:[.18,.3],oppen:[.18,.3],tamb:[.24,-.3],skaka:[.22,.4],triangel:[.16,-.4],block:[.30,.35],block2:[.30,-.35],tom1:[.55,.3],tom2:[.60,0],tom3:[.70,-.3],cymbal:[.38,.1],conga:[.38,.3],conga2:[.42,.15]};
const RYTM={};const slag=(T,d,m,v=1,lager)=>{const l=RYTM[m]||(RYTM[m]=[...m].flatMap((c,i)=>c=='.'?[]:[[i/4,c=='x'?1:c=='o'?.62:.34]]));for(const[b,s]of l)T.t(d,b,v*s,lager)};
const fyll=(T,k)=>{if(k%2)for(let i=0;i<4;i++)T.t(['tom1','tom1','tom2','tom3'][i],3+i/4,.55+.12*i);else[2.5,3,3.25,3.5,3.75].forEach((b,i)=>T.t('virvel',b,.4+.12*i))};

// ---------- hem och fest: startön. Ju fler vänner som är hemma, desto mer musik ----------
// 0 vänner: en ensam speldosa i moll. 1: moll blir dur och vännens eget instrument spelar. Alla: fest
const HEMBPM=[74,88,96,102,106,110,112,112,112,112];
function hem(n,T){const L=T.lage,van=L.van||[],e=L.fest?6:van.length,varv=n/32|0,k=n%32,del=k>>3,tk=k%8,B=del==2,M=B?VAN_B:VAN_A,tr=e>4&&varv%2?2:0,sl=e?0:1,mel=M[tk];T.ton=tr;T.bpm=L.fest?112:HEMBPM[Math.min(9,e)];
 const A=b=>{const q=vid(B?VAN_BC:VAN_AC,tk,b);return sl?ackord(MOLL[q.s]||q.s):q},tva=(B?VAN_BC:VAN_AC)[tk].includes(':');
 if(!e){// ensam: speldosan, en lång klang och vinden. Varannan gång svarar ingen
  if(del!=1||tk>3)for(const[b,m,l]of mel)T.n('spel',b,moll(m,A(b))+(del==3?12:0),l,.8);if(del==1&&tk<4)T.n('eko',0,moll(M[tk][0][1],A(0))+12,2,.6);
  for(const h of tva?[0,2]:[0])for(const m of lagg(A(h),del==2?55:48,3))T.n('strak',h,m,tva?2:4,.55);T.n('harpa',0,A(0).r+48,2,.5);T.n('harpa',2,lagg(A(2),55,2)[1],2,.35);return}
 const solo=van.length?van:ALLA,v1=solo[(varv*4+del)%solo.length],v2=solo[(varv*4+del+1)%solo.length],tutti=e>4&&del==3;
 for(const[b,m,l]of mel){vanton(T,v1,b,m,l*.94,1,B);const a=A(b);if(solo.length>1&&(del%2||tutti)&&l>=.5){const[i,o,g]=VANSPEL[v2];T.n('van2',b,under(m,a)+(B?Math.min(0,o):o),l*.92,g,i)}if(tutti||e==1&&del==3)T.n('klock',b,m+12,l,.8)}
 if(e<3)for(let i=0;i<8;i++){const q=lagg(A(i/2),60,4);T.n('spel',i/2,q[[0,2,1,3,2,3,1,2][i]],.5,i%4?.34:.45)}
 for(const m of lagg(A(0),55,3))T.n(e>4&&tutti?'kor':'strak',0,m,tva?2:4,.8);if(tva)for(const m of lagg(A(2),55,3))T.n(e>4&&tutti?'kor':'strak',2,m,2,.8);
 // ukulele: ner, ner-upp, upp-ner-upp
 for(const[b,s]of e>2?[[0,1],[1,.8],[1.5,.55],[2.5,.6],[3,.85],[3.5,.55]]:[[0,.9],[1.5,.5],[2,.8],[3.5,.45]])lagg(A(b),60,4).forEach((m,i)=>T.n('uke',b+i*.018,m,.6,s*.8));
 if(e>1){const r=inom(A(0).r+36,31,45),r2=inom(A(2).r+36,31,45);T.n('bas',0,r,.9,1);T.n('bas',2,tva?r2:inom(r+7,31,47),.9,.85);if(e>2){T.n('bas',1.5,r,.4,.6);T.n('bas',3.5,inom(A(3).r+38,31,47),.4,.6)}T.n('bas',3,tva?r2:r,.4,.7)}
 if(e>1)slag(T,'skaka','x-o-x-o-x-o-x-o-',.8);if(e>2){slag(T,'kick',e>4?'x...x...x...x...':'x.....o.x.......',.8);slag(T,e>4?'klapp':'kant','....x.......x...',.85)}
 if(e>3)slag(T,'tamb','..o...o...o...oo',.8);if(e>4){slag(T,'hatt','..x...x...x...x.',.8);slag(T,'conga','x..o..x.o..x..o.',.5);if(B)for(const m of[0,1,2,3])T.n('marimba',m+.5,lagg(A(m),67,3)[m%3],.4,.7)}
 if(e>2&&tk==7){fyll(T,del);if(e>4&&del>1)T.t('cymbal',3.999,.5)}}

// ---------- vandringen genom skogen ----------
// lager: grund (alltid), mel, ror (när man springer), fara (monster nära), kung (nära slottet)
function skog(n,T){const L=T.lage,varv=n/28|0,k=n%28,del=k<8?0:k<12?1:k<20?2:k<24?3:4,tk=del==0?k:del==1?k-8:del==2?k-12:del==3?k-20:k-24,van=L.van||[],kung=L.kung>.5,far=L.fara>.5||kung;T.bpm=104+(far?6:0);
 const C=del==2?VAN_AC:del==0?VAGC:VAGG,A=b=>{const q=vid(C,tk,b);if(kung&&tk%4<2)return ackord('Cm');return far&&q.s!='G'&&q.s!='Bb'?ackord(MOLL[q.s]||q.s):q},mo=(m,a)=>far?moll(m,a):m,a0=A(0);
 if(del==0)VAG[tk].forEach(([b,m,l])=>{if(van.length&&varv%2)vanton(T,van[varv%van.length],b,mo(m,A(b)),l*.92,.9);else T.n('van',b,mo(m,A(b))+12,l*.92,.8,'flojt')});
 // vännernas tema, lugnt och utan att ta plats: de som är med spelar, annars en speldosa långt borta
 if(del==2)VAN_A[tk].forEach(([b,m,l])=>{m=mo(m,A(b));if(!van.length)T.n('spel',b,m+12,l,.45);else{vanton(T,van[tk>3?van.length-1:0],b,m,l*.92,.8);if(van.length>1&&l>=.5){const[i,o,g]=VANSPEL[van[tk>3?0:1]];T.n('van2',b,under(m,A(b))+o,l*.9,g*.8,i)}}});
 // rasterna: kroken som ett rop från ena sidan till den andra
 if((del==1||del==3)&&tk%2){const u=mo(67,a0),h=lagg(a0,u,3);h.forEach((m,i)=>T.n(del==1?'klock':'eko',i*.5+(tk>2?2:0),m+12,1,.8))}
 // grunden: marimba som småspringer, harpa och bas
 for(let i=0;i<8;i++){const q=lagg(A(i/2),55,4),f=[0,2,1,3,2,1,3,2][(i+varv)%8];if((i!=3||del!=1)&&(del!=3||i%2==0))T.n('marimba',i/2,q[f],.4,(i%4?.55:.8))}
 T.n('harpa',0,a0.r+48,2,.6);if(del!=1)T.n('harpa',.12,lagg(a0,60,3)[1],2,.4);const hv=C[tk%C.length].includes(':')?[0,2]:[0];for(const h of hv)for(const m of lagg(A(h),52,3))T.n('strak',h,m,4/hv.length,del==2?.8:.5);
 const r=inom(a0.r+36,31,45);T.n('bas',0,r,1.2,.9);T.n('bas',2.5,inom(r+7,31,47),.5,.6);if(tk%2)T.n('bas',3.5,inom(r+10,31,47),.4,.5);
 slag(T,'skaka','x-o-x-o-x-o-x-o-',.75,'ror');slag(T,'kick','x.........o.....',.55,'ror');slag(T,'conga','....o..x....o.x.',.7,'ror');slag(T,'conga2','......x.......o.',.7,'ror');if(del==2||varv%2)slag(T,'block',tk%2?'..x.....x.......':'..x...x.........',.45,'ror');
 // faran: korta mörka stråkar, puka och darr. Hörs bara när något är vaket i närheten
 const h=inom(a0.r+36,41,52);for(let i=0;i<16;i++)if(i%4!=3)T.n('hot',i/4,h+(i%16==14?1:i%8==6?7:0),.2,i%4?.5:.9);T.n('darr',0,h+12,4,.8);T.n('darr',0,h+12+(a0.m?3:4),4,.55);T.n('puka',0,inom(h,38,49),1,.7);T.n('puka',2.75,inom(h,38,49),.5,.45);
 slag(T,'tom3','x.....x...x.....',.5,'fara');slag(T,'virvel','....x..-....x--o',.5,'fara');slag(T,'hatt','x-x-x-x-x-x-x-x-',.8,'fara');
 // kungen: hans motiv tassar i bakgrunden
 if(!kung)return;if(tk%4<2)KUNG[tk%4].forEach(([b,m,l])=>T.n('fagott',b,m,l*.6,.8));else T.n('tuba',0,inom(a0.r+24,29,40),.6,.5)}

// ---------- vinterkvällen: vännernas tema som en vaggvisa i tretakt ----------
// Den börjar med en ensam speldosa i moll i mörkret. Den första lyktan gör den till dur, och sedan kommer fler med (T.lage.ljus), tills hela byn spelar
function vinter(n,T){const L=T.lage,j=L.ljus||0,k=n%32,del=k>>3,tk=k%8,B=del==2,M=B?VAN_B:VAN_A,C=B?VAN_BC:VAN_AC,far=L.fara>.5,van=L.van||[],moll_=far||j<.05;T.bpm=88+j*14+(far?8:0);
 const A=b=>{const q=vid(C,tk,b);return moll_?ackord(MOLL[q.s]||q.s):q},mo=(m,a)=>moll_?moll(m,a):m,a0=A(0),tva=C[tk].includes(':');
 if(j>.05||del%2==0)for(const[b,m,l]of M[tk]){T.n('spel',b,mo(m,A(b))+12,l,j>.3?.5:.7);T.n('spel',b,mo(m,A(b)),l,.42)}/* en oktav ner också: varmare */
 if(j>.3&&del!=1){const c=van[0]??3;for(const[b,m,l]of M[tk])if(van.length)vanton(T,c,b,mo(m,A(b)),l*.92,.7,B);else T.n('van',b,mo(m,A(b))+(B?0:12),l*.92,.55,'flojt')}
 for(const h of tva?[0,2]:[0])for(const m of lagg(A(h),52,3))T.n('strak',h,m,tva?2:4,.5+.45*j);for(const h of tva?[0,2]:[0]){const l=tva?2:4;T.n('strak',h,inom(A(h).r+36,43,54),l,.75+.35*j)/* cellon */;if(j>.12)T.n('horn',h,inom(A(h).t[1]+48,55,66),l*.96,.42+.35*j)}
 // små klanger som faller som snö när en fras tar slut
 if(tk%4==3)lagg(A(2),76,3).reverse().forEach((m,i)=>T.n('eko',2+i*.5,m,1.4,1.1-.2*i));
 T.n('harpa',0,a0.r+48,2,.55);T.n('harpa',1,lagg(a0,55,3)[1],1.5,.35);T.n('harpa',2,lagg(A(2),55,3)[2],1.5,.4);T.n('harpa',3,lagg(A(2),55,3)[1],1,.3);
 if(j>.18){const r=inom(a0.r+36,31,45);T.n('bas',0,r,1.5,.7);T.n('bas',2,tva?inom(A(2).r+36,31,45):inom(r+7,31,47),1.4,.55)}
 // bjällror när man springer, och fler ju ljusare det är
 slag(T,'triangel','x...x...x...x...',.45,'ror');if(j>.2)slag(T,'tamb','x.o.x.o.x.o.x.oo',.5,'ror');if(j>.4){slag(T,'kick','x.......o.......',.5,'ror');slag(T,'kant','....x.......x...',.45,'ror')}if(j>.5&&tk%2)lagg(a0,72,3).forEach((m,i)=>T.n('klock',i*.5+2,m,1,.6));if(j>.7&&del==3)for(const m of lagg(a0,55,3))T.n('kor',0,m,4,.8);
 const h=inom(a0.r+36,41,52);for(let i=0;i<8;i++)if(i%4!=3)T.n('hot',i/2,h+(i==6?7:0),.2,i%2?.7:1.15);for(const q of[12,19])T.n('darr',0,h+q,4,.8);T.n('puka',0,inom(h,38,49),1,.95);T.n('puka',2.5,inom(h,38,49),.5,.65);
 if(L.kung>.5&&tk%4<2)KUNG[tk%4].forEach(([b,m,l])=>T.n('fagott',b,m,l*.6,.95))}
// ---------- vulkanön: kungens fest som ingen kommer till ----------
// Hans pompösa tema i dur. Så låter det i hans huvud när han tänker på festen. Bara trappan ner i takt 4 är sig lik
const DUR={8:9,3:4,10:11,1:2},KDUR=KUNG.map((t,i)=>i==3?t:t.map(([b,m,l])=>[b,m+((DUR[m%12]??m%12)-m%12),l])),KDURC=['C','C','C','F:G','F','C','G','C'];
// basen och trummorna gungar 3-3-2, och de tre delarna är vännernas tema, kungens fest och en rast. Lager: jakt är lavan som kommer efter
function vulkan(n,T){const L=T.lage,varv=n/20|0,k=n%20,del=k<8?0:k<16?1:2,tk=k%8,far=L.fara>.5||L.jakt>.5,van=L.van||[],C=del==1?(far?KUNGC:KDURC):del?VAGG:VAN_AC;T.bpm=112+(L.jakt>.5?24:L.fara>.5?6:0);
 const A=b=>{const q=vid(C,tk,b);return far&&del!=1?ackord(MOLL[q.s]||q.s):q},mo=(m,a)=>far?moll(m,a):m,a0=A(0),tva=C[tk%C.length].includes(':');
 if(!del)for(const[b,m,l]of VAN_A[tk]){if(van.length)vanton(T,van[varv%van.length],b,mo(m,A(b)),l*.9,.85);else T.n('van',b,mo(m,A(b)),l*.9,.95,'steel');if(l>=.5)T.n('van2',b,under(mo(m,A(b)),A(b)),l*.85,.6,'marimba')}
 // hans fest: dragspelet är lite för ivrigt, och ingen svarar
 if(del==1)for(const[b,m,l]of(far?KUNG:KDUR)[tk]){T.n('van',b,m+24,l*.8,.8,'dragspel');T.n('spel',b,m+24,l*.8,.5);if(tk>3)T.n('fagott',b,m,l*.6,.7)}
 if(del==2)lagg(a0,67,4).forEach((m,i)=>T.n(tk%2?'eko':'klock',i*.5+(tk%2?2:0),m,1,.7));
 for(let i=0;i<8;i++){const q=lagg(A(i/2),55,4);if(i!=2&&i!=5)T.n('marimba',i/2,q[[0,2,1,3,2,1,3,2][(i+varv)%8]],.35,i%3?.5:.75)}
 for(const b of[.5,1.5,2.5,3.5])lagg(A(b),60,3).forEach((m,i)=>T.n('uke',b+i*.015,m,.35,.6));for(const h of tva?[0,2]:[0])for(const m of lagg(A(h),52,3))T.n('strak',h,m,tva?2:4,.55);
 const r=inom(a0.r+36,31,45),r2=inom(A(3).r+36,31,45);T.n('bas',0,r,1.2,.95);T.n('bas',1.5,inom(r+7,31,47),1.1,.75);T.n('bas',3,r2,.8,.85);
 slag(T,'conga','x..o..x...o.x.o.',.8,'ror');slag(T,'conga2','...o......x...o.',.7,'ror');slag(T,'skaka','x-o-x-o-x-o-x-o-',.75,'ror');slag(T,'kick','x.....o.....x...',.6,'ror');slag(T,'klapp','....x.......x...',.45,'ror');if(del==1)slag(T,'tamb','..x...x...x...x.',.5,'ror');if(tk==7||k==19)slag(T,'block','........x.xx.x..',.6,'ror');
 const h=inom(a0.r+36,41,52);for(let i=0;i<16;i++)if(i%4!=3)T.n('hot',i/4,h+(i%8==6?7:0),.2,i%4?.5:.9);T.n('darr',0,h+12,4,.8);T.n('puka',0,inom(h,38,49),1,.7);
 // jakten: allt springer uppåt, och tar sats på nytt varje takt
 for(let i=0;i<16;i++)T.n('jakt',i/4,h+12+[0,3,7,12][i%4]+(i>>2)*2,.2,.6+.025*i);for(const b of[0,.75,1.5,2,2.75,3.5])T.t('tom3',b,.62,'jakt');slag(T,'virvel','..x...x...x.oxxx',.55,'jakt');slag(T,'hatt','x-x-x-x-x-x-x-x-',.8,'jakt');T.n('jaktbrass',0,h+12,.5,.9);T.n('jaktbrass',2.5,h+13,.5,.8);
 if(L.kung>.5&&del!=1&&tk%4<2)KUNG[tk%4].forEach(([b,m,l])=>T.n('fagott',b,m,l*.6,.9))}
/* Hela havet stormar: en glad polka som bara spelar när man ska springa. Varje runda går lite fortare. Den ska vara lätt att höra att den är borta,
   så den har trummor och klapp på varje slag och slutar mitt i */
function stormar(n,T){const k=n%16,tk=k%8,kung=k>7,C=kung?KDURC:VAN_AC,A=b=>vid(C,tk,b),o=Math.min(4,(T.lage.runda||1)-1);T.bpm=134+o*8;T.ton=o%2?2:0;
 for(const[b,m,l]of(kung?KDUR:VAN_A)[tk]){const u=kung?m+24:m;T.n('van',b,u,l*.75,1.05,'dragspel');T.n('van2',b,u+(u<74?12:0),l*.7,.9,kung?'visslare':'klar');if(kung)T.n('tuba',b,inom(m-12,36,50),l*.6,.5)}
 for(let b=0;b<4;b++){const r=inom(A(b).r+36,33,45);T.n('bas',b,b%2?inom(r+7,33,48):r,.45,1);T.n('puka',b,b%2?43:36+(A(b).r==7?7:0),.3,.35);lagg(A(b),60,3).forEach(m=>T.n('uke',b+.5,m,.25,1));T.n('pizz',b+.5,lagg(A(b),64,1)[0],.25,.8)}
 slag(T,'kick','x...x...x...x...',.95);slag(T,'klapp','..x...x...x...x.',.9);slag(T,'hatt','x.x.x.x.x.x.x.x.',.7);slag(T,'tamb','..x...x...x..xx.',.8);if(tk%4==3)fyll(T,tk>>2);if(!tk)T.t('cymbal',0,.8)}
// han sitter fast: bara klapp och trummor, som publiken på en match. Musiken väntar tills lavan har sjunkit
function heja(n,T){T.bpm=126;slag(T,'klapp','x...x...x.x.x...',1.25);slag(T,'tom2','x...x...x.x.x...',.9);slag(T,'kick','x...x...x...x...',.8);T.n('hot',0,43,.3,.9);T.n('hot',1,43,.3,.9);[2,2.5,3].forEach((b,i)=>T.n('hot',b,[43,46,48][i],.3,1))}
// någon kom! Nu är festen på riktigt, och hans tema får spela klart i dur
function kalas(n,T){const tk=n%8,A=b=>vid(KDURC,tk,b);T.bpm=104;for(const[b,m,l]of KDUR[tk]){T.n('spel',b,m+24,l,.95);T.n('van',b,m+24,l*.85,n?.75:.5,n?'dragspel':'klar');if(n>1)T.n('klock',b,m+24,l,.7)}
 for(const h of KDURC[tk].includes(':')?[0,2]:[0])for(const m of lagg(A(h),55,3))T.n('strak',h,m,KDURC[tk].includes(':')?2:4,.8);for(let b=0;b<4;b++){const r=inom(A(b).r+36,33,45);T.n('bas',b,b%2?inom(r+7,33,48):r,.5,.75);if(n)lagg(A(b),60,3).forEach(m=>T.n('uke',b+.5,m,.3,.8))}
 slag(T,'triangel','x...x...x...x...',.5);if(n){slag(T,'tamb','..x...x...x...x.',.6);slag(T,'klapp','....x.......x...',.6)}}
// ---------- röda kanjonen ----------
// Öknens eget tema: en visslare som ropar över kanjonen, och ekot som svarar från andra sidan
const KANJ=[[[0,69,.5],[.5,76,.5],[1,76,2],[3,74,.5],[3.5,72,.5]],[[0,74,2.5]],[[0,69,.5],[.5,76,.5],[1,76,1.5],[2.5,77,.5],[3,76,.5],[3.5,74,.5]],[[0,72,2.5]],
 [[0,72,.5],[.5,77,.5],[1,81,1.5],[2.5,79,.5],[3,77,1]],[[0,79,1],[1,76,1],[2,72,2]],[[0,74,.5],[.5,77,.5],[1,76,.5],[1.5,74,.5],[2,71,1],[3,74,1]],[[0,69,2.5]]],KANJC=['Am','G','Am','C','F','C','Dm:G','Am'];
// vandringen genom kanjonen: hovar mot sten, en gungande gitarrhand och visslaren. Rasten är två hopp, det ena högre än det andra, precis som man måste hoppa
function kanjon(n,T){const L=T.lage,varv=n/20|0,k=n%20,del=k<8?0:k<16?1:2,tk=k%8,far=L.fara>.5,kung=L.kung>.5,van=L.van||[],C=del==0?KANJC:del==1?VAN_AC:['F','G','F','G'];T.bpm=110+(far?6:0);
 const A=b=>{const q=vid(C,tk,b);if(kung&&del==2&&tk<2)return ackord('Cm');return far&&del?ackord(MOLL[q.s]||q.s):q},mo=(m,a)=>far&&del?moll(m,a):m,a0=A(0),tva=C[tk].includes(':');
 if(!del){for(const[b,m,l]of KANJ[tk])T.n('van',b,m,l*.95,1,'visslare');/* ekot */if(tk%4==1||tk%4==3){const e=KANJ[tk][0][1];[[2.5,0],[3,-5],[3.5,0]].forEach(([b,d],i)=>T.n('eko',b,e+d+12,1,1.1-.2*i))}if(varv%2)for(const[b,m,l]of KANJ[tk])if(l>=.5)T.n('van2',b,under(m,A(b)),l*.9,.8)}
 if(del==1)for(const[b,m,l]of VAN_A[tk]){if(van.length)vanton(T,van[varv%van.length],b,mo(m,A(b)),l*.92,.85);else T.n('van',b,mo(m,A(b)),l*.9,.85,'klar');if(l>=.5)T.n('marimba',b,mo(m,A(b))+12,l*.6,.5)}
 if(del==2){const r=a0.r+60;for(const[b,d]of tk%2?[[0,7],[.5,12],[2,7],[2.5,12]]:[[0,0],[.5,7]]){T.n('pizz',b,r+d,.25,1.1);T.n('spel',b,r+d+12,.4,.6)}T.n('eko',tk%2?3.5:1.5,r+(tk%2?24:19),1.2,1)}
 // gitarrhanden: basen går, ackordet svarar med ett ner-upp
 for(const b of[1,3]){const q=lagg(A(b),57,4);q.forEach((m,i)=>T.n('uke',b+i*.016,m,.4,.85));q.slice(1).reverse().forEach((m,i)=>T.n('uke',b+.5+i*.014,m,.3,.5))}
 const r=inom(a0.r+36,31,45),r2=tva?inom(A(2).r+36,31,45):inom(r+7,31,47);T.n('bas',0,r,.9,.95);T.n('bas',2,r2,.8,.8);if(tk%2)T.n('bas',3.5,inom(r2+2,31,47),.4,.5);
 for(const h of tva?[0,2]:[0])for(const m of lagg(A(h),52,3))T.n('strak',h,m,tva?2:4,del==2?.75:.5);T.n('harpa',0,a0.r+48,2,.5);
 slag(T,'block','x...o...x...o...',.55,'ror');slag(T,'block2','..x...o...x...oo',.5,'ror');slag(T,'skaka','x-o-x-o-x-o-x-o-',.6,'ror');slag(T,'kick','x.......x.......',.55,'ror');slag(T,'conga','....x..o....x.o.',.6,'ror');if(del==1)slag(T,'tamb','....x.......x...',.6,'ror');if(k==7||k==15)slag(T,'conga2','........x.xxx.x.',.7,'ror');
 const h=inom(a0.r+36,41,52);for(let i=0;i<16;i++)if(i%4!=1)T.n('hot',i/4,h+(i%8==6?7:0),.2,i%4?.5:.9);T.n('darr',0,h+12,4,.8);T.n('puka',0,inom(h,38,49),1,.7);
 if(kung&&(del==2&&tk<2||!del&&tk%4==0))KUNG[tk%4].forEach(([b,m,l])=>T.n('fagott',b,m+(del?0:-3),l*.6,.85))}
/* Biljakten. Allt den behöver veta är läget, aldrig var på vägen man är: L.start = bilarna väntar (trummor som laddar), L.akt 0–2 = hur långt jakten har gått,
   och lagret jakt = han gasar eller är nära. Varje akt går fortare och en ton högre */
function biljakt(n,T){const L=T.lage,akt=Math.min(2,L.akt||0),ga=(R,v)=>{slag(T,'virvel',R,v)};T.bpm=[146,152,158][akt];
 if(L.start){T.bpm=146;T.ton=0;L.n0=n+1;const u=Math.min(3,n%4);for(let i=0;i<8;i++)T.n('bas',i/2,i%4==3?43:36,.35,i%2?.5:.8);ga('x-oxx-oxx-oxx-ox',.30+.07*u);slag(T,'kick','x...x...x...x...',.8);for(let i=0;i<8;i++)if(i%4!=1)T.n('hot',i/2,48+(i%4==3?7:0),.2,.5);slag(T,'klapp','....x.......x...',.5);for(let b=0;b<4;b++)for(const m of lagg(ackord(n%4==3?'G':'C'),60,3)){T.n('uke',b+.5,m,.2,.8);T.n('uke',b+.75,m,.2,.5)}if(n%4==3)lagg(ackord('G'),55,4).forEach((m,i)=>T.n('uke',2+i*.25,m,.4,1));return}
 const k=(n-(L.n0||0))%24,del=k>>3,tk=k%8,C=del==1?KUNGC:del?KANJC:VAN_AC,A=b=>vid(C,tk,b),a0=A(0),tva=C[tk].includes(':'),c=(L.van||[])[0]??6;T.ton=[0,2,4][akt];
 // ni: vännernas tema, och den som sitter bak i bilen spelar det
 if(!del)for(const[b,m,l]of VAN_A[tk]){vanton(T,c,b,m,l*.9,1);if(l>=.5)T.n('horn',b,inom(under(m,A(b)),52,69),l*.85,.75)}
 // han: retsam och på språng
 if(del==1){KUNG[tk].forEach(([b,m,l])=>{T.n('tuba',b,inom(m-12,36,53),l*.6,.9);T.n('fagott',b,m,l*.6,.9);T.n('hot',b,m+24,.2,.55);if(akt)T.n('brass',b,m+12,l*.6,.6)});if(tk%4==3)[[3,72],[3.25,71],[3.5,70],[3.75,69]].forEach(([b,m])=>T.n('pizz',b,m,.2,.9))}
 // vidderna: visslaren högt över allt
 if(del==2){for(const[b,m,l]of KANJ[tk]){T.n('van',b,m,l*.95,1.15,'visslare');T.n('van2',b,m-12,l*.9,1.1,'trumpet')}if(tk%2)T.n('trumpet',2.5,lagg(A(3),67,1)[0],1.2,.7)}
 // galoppen
 for(let b=0;b<4;b++){const q=lagg(A(b),57,3),r=inom(A(b).r+36,31,43);T.n('bas',b,r,.35,1);T.n('bas',b+.5,r+(b%2?7:12),.2,.6);T.n('bas',b+.75,r,.2,.65);for(const x of[.5,.75])for(const m of q)T.n('uke',b+x,m,.2,x<.6?.8:.55)}
 for(const h of tva?[0,2]:[0])for(const m of lagg(A(h),52,3))T.n('strak',h,m,tva?2:4,.55);
 slag(T,'kick','x...x...x...x...',.95);ga('..ox..ox..ox..ox',.55);slag(T,'klapp','....x.......x...',.7);slag(T,'block','x.ooo.ooo.ooo.oo',.5);if(akt)slag(T,'tamb','..x...x...x...x.',.8);if(akt>1)slag(T,'tom2','..x..x....x..x..',.5);if(tk==7)fyll(T,del);if(!tk)T.t('cymbal',0,.75);
 const h=inom(a0.r+36,41,52)+12;for(let i=0;i<16;i++)T.n('jakt',i/4,h+[0,3+(a0.m?0:1),7,12][i%4]+(i>>2)*2,.2,.6+.025*i);T.n('jaktbrass',0,h,.5,.9);T.n('jaktbrass',1.5,h,.3,.7);T.n('jaktbrass',2,h+(a0.m?3:4),.5,.9);slag(T,'hatt','x-x-x-x-x-x-x-x-',.8,'jakt');for(const b of[0,.75,1.5,2,2.75,3.5])T.t('tom3',b,.5,'jakt')}
/* Hoppa rep: repet slår i marken på varje slag och barnen räknar. Kungen stampar sitt tema och barnen svarar med en ramsa. Lagret fara är den höga ringen på väg,
   och glad är när han sitter yr och man får in sina träffar */
const RAMSA=[[[0,79],[.5,79],[1,76],[1.5,81],[2,79],[3,76]],[[0,79],[.5,79],[1,76],[1.5,81],[2,79],[3,76]],[[0,77],[.5,77],[1,74],[1.5,79],[2,77],[3,74]],[[0,76],[1,79],[2,84]]],RAMSAC=['C','C','G','C'];
function hopprep(n,T){const L=T.lage,f=Math.min(2,L.fas||0),k=n%16,tk=k%4,del=k>>2,kung=!(del%2),kt=tk+(del==2?4:0),van=L.van||[],A=b=>kung?vid(KUNGC,kt,b):del==1?vid(RAMSAC,tk,b):vid(VAN_AC,tk,b);T.bpm=[122,132,142][f]+(L.radd?6:0);T.ton=f==2?2:0;
 if(kung)KUNG[kt].forEach(([b,m,l])=>{if(L.radd){T.n('hot',b,m+24,.25,1);T.n('fagott',b,m,.25,.8);return}T.n('tuba',b,inom(m-12,36,53),l*.65,1);T.n('fagott',b,m,l*.65,.9);if(f)T.n('brass',b,m+12,l*.65,.65);if(f>1)T.n('trombon',b,m,l*.6,.7)});
 if(del==1)RAMSA[tk].forEach(([b,m])=>{T.n('van',b,m,.4,1,'flojt');T.n('van2',b,m-12,.4,1,'klar');T.n('spel',b,m,.5,.6);if(van.length)vanton(T,van[0],b,m-12,.4,.6)});
 if(del==3)for(const[b,m,l]of VAN_A[tk]){vanton(T,van[0]??6,b,m,l*.9,1.05);if(l>=.5)T.n('horn',b,inom(under(m,A(b)),52,69),l*.85,.75);if(f)T.n('klock',b,m+12,l,.7)}
 for(let b=0;b<4;b++){const r=inom(A(b).r+36,33,45);T.n('bas',b,r,.35,1);T.n('bas',b+.5,r+12,.3,.7);for(const m of lagg(A(b),60,3))T.n('uke',b+.5,m,.25,.9);T.n('marimba',b,lagg(A(b),60,1)[0],.3,.7)}
 slag(T,'kick','x...x...x...x...',.95);slag(T,'skaka','x.-.x.-.x.-.x.-.',1.1);slag(T,'klapp','....x.......x...',.9);if(!kung)slag(T,'klapp','x.x...x.....x.x.',.55);if(f)slag(T,'tamb','..x...x...x...x.',.85);if(f>1)slag(T,'hatt','xoxoxoxoxoxoxoxo',.7);if(tk==3)fyll(T,del);if(!k)T.t('cymbal',0,.8);
 const h=44+(k%4);for(let i=0;i<16;i++)T.n('hot',i/4,h+(i>>2)+(i%4==2?7:0),.2,.6+.03*i);T.n('darr',0,h+12,4,1);T.n('darr',0,h+18,4,.7);for(let b=0;b<4;b++)T.n('puka',b,38+b,.5,.8);
 [0,1,2,3].forEach(b=>{const q=lagg(A(b),72,4);for(let i=0;i<4;i++)T.n('glad',b+i/4,q[(i+b)%4]+(i==3?12:0),.5,.7)});for(const[b,d]of[[0,2],[1.5,1],[2,2],[3.5,3]])T.n('glad2',b,lagg(A(b),69,4)[d],.45,.9);slag(T,'tamb','x.x.x.x.x.x.x.x.',.8,'glad')}
// han åker till månen: hans tema i dur, ensamt och långsamt som i hans dröm, och vännernas tre toner svarar nerifrån. Den slutar öppet
function manen(n,T){const k=n%8;T.bpm=66;const pad=(a,v=.65)=>{for(const m of lagg(ackord(a),52,3))T.n('strak',0,m,4.1,v);T.n('strak',0,inom(ackord(a).r+36,43,54),4.1,v)};
 if(k%2==0){const q=KDUR[[0,4,2,6][k>>1]],c=['C','F','C','G'][k>>1];pad(c);for(const[b,m,l]of q)T.n('spel',b,m+24,l*1.3,.85);T.n('harpa',0,ackord(c).r+48,3,.55)}
 else{pad(['Am','F','F','C'][k>>1],.55);[[0,67],[.5,72],[1,76]].forEach(([b,m],i)=>{T.n('eko',b,m+12,2.4,1.5);T.n('harpa',b,m,2,.5+.05*i)});T.n('klock',2.5,91,1.5,.35);if(n>2)for(const m of k==3||k==5?[60,65,69]:[60,64,67])T.n('kor',0,m,4,.5)}}

// vid kungens egen lykta: hans pompösa tema som vaggvisa på speldosan. Så låter han när ingen ser på
function ensam(n,T){const tk=n%8,A=b=>vid(KUNGC,tk,b),tva=KUNGC[tk].includes(':');T.bpm=72;for(const[b,m,l]of KUNG[tk]){T.n('spel',b,m+24,l,.85);T.n('spel',b,m+12,l,.35)}
 for(const h of tva?[0,2]:[0]){const l=tva?2:4;for(const m of lagg(A(h),52,3))T.n('strak',h,m,l,.7);T.n('strak',h,inom(A(h).r+36,43,54),l,.9)}T.n('harpa',0,A(0).r+48,2,.6);T.n('harpa',2,lagg(A(2),55,3)[1],2,.45);if(tk%4==3)T.n('eko',3,lagg(A(3),76,1)[0],2,.9)}

// ---------- skuggan före kuppen: ett hjärta som slår och något som närmar sig ----------
function skugga(n,T){T.bpm=84+Math.min(40,n*8);const h=[48,49,50,51][n%4];T.n('darr',0,h,4,.7+.05*Math.min(6,n));T.n('darr',0,h+6,4,.5);T.n('puka',0,38,.5,.9);T.n('puka',.5,38,.5,.6);T.n('puka',2,38,.5,.9);T.n('puka',2.5,38,.5,.6);if(n%2)T.n('fagott',2,h-12,.5,.8),T.n('fagott',3,h-11,.5,.8);T.n('eko',1.5,h+42,1,.6);T.n('eko',3.5,h+41,1,.5)}

// ---------- Kung Gelés tema i olika styrka ----------
function kungen(n,T,{tung=0,fas=0,tr=0}){const tk=n%8,A=b=>vid(KUNGC,tk,b);T.ton=tr;
 KUNG[tk].forEach(([b,m,l])=>{T.n('tuba',b,inom(m-12,36,53),l*.7,1);T.n('fagott',b,m,l*.7,.8);if(tung||fas)T.n('brass',b,m+12,l*.8,.85);if(fas>1)T.n('trumpet',b,m+24,l*.7,.8)});
 for(const b of tung?[1,3]:[.5,1.5,2.5,3.5])for(const m of lagg(A(b),60,3))T.n(tung?'horn':'pizz',b,m,.3,.7);
 return A}
// kuppen: han är nöjd med sig själv. Långsamt, brett och lite löjligt
function kupp(n,T){T.bpm=100;kungen(n,T,{tung:1});slag(T,'kick','x.......x.......',1);slag(T,'virvel','....x..-....x-oo',.6);if(n%8==0)T.t('cymbal',0,.8);if(n%4==3)T.n('trombon',2,55,.5,.8),T.n('trombon',2.5,54,.5,.8),T.n('trombon',3,53,1,.9);T.n('puka',0,38,1,.8)}
// striden: tre steg, och vännernas tema slår igenom mitt i
function boss(n,T){const L=T.lage,f=Math.min(2,L.fas||0),k=n%24,tk=k%8,del=k>>3,van=L.van||[];T.bpm=[126,136,148][f]+(L.radd?8:0);
 let A;if(del==2){// vännerna svarar: deras tema i dur över kungens rytm
  T.ton=0;A=b=>vid(VAN_AC,tk,b);VAN_A[tk].forEach(([b,m,l])=>{const c=van.length?van[(tk>>1)%van.length]:0;vanton(T,c,b,m,l*.9,1.1);T.n('horn',b,inom(under(m,A(b)),50,69),l*.85,.7);if(f)T.n('klock',b,m+12,l,.8)});for(const b of[.5,1.5,2.5,3.5])for(const m of lagg(A(b),60,3))T.n('uke',b,m,.3,.8)}
 else if(L.radd){A=b=>vid(KUNGC,tk,b);KUNG[tk].forEach(([b,m,l])=>{T.n('hot',b,m+12,.3,1);T.n('fagott',b,m,.25,.8)})}// på slutet är han rädd och temat piper
 else A=kungen(n,T,{fas:f,tr:0});
 const r=inom(A(0).r+36,31,43),r2=inom(A(2).r+36,31,43);for(let i=0;i<8;i++)T.n('bas',i/2,(i>3?r2:r)+(i%2&&del!=2?12:0),.4,i%2?.6:.9);
 slag(T,'kick',f>1?'x...x...x...x.o.':'x.....x.x.......',.95);slag(T,'virvel','....x.......x..o',.8);slag(T,'hatt',f?'xoxoxoxoxoxoxoxo':'x.o.x.o.x.o.x.o.',.8);if(f)slag(T,'tom2','..x..x....x..x..',.5);if(f>1)slag(T,'tamb','..x...x...x...x.',.9);
 for(const h of[0,2])for(const m of lagg(A(h),48,2))T.n('darr',h,m,2,.7);if(tk==7)fyll(T,del);if(!tk)T.t('cymbal',0,.8);T.n('puka',0,inom(A(0).r+36,38,49),.8,.8)}
// segern: en fanfar på kroken och sedan festen med dem som är med
function seger(n,T){if(n<3){T.bpm=112;const K=[[[0,67],[.5,72],[1,76],[2,79],[3,76]],[[0,69],[.5,72],[1,77],[2,81],[3,84]],[[0,83],[1,79],[2,84]]][n],a=[['C','C'],['F','F'],['G','C']][n].map(ackord);K.forEach(([b,m],i)=>{const l=n==2&&b==2?2:(K[i+1]?.[0]??4)-b;T.n('trumpet',b,m,l*.9,1);T.n('brass',b,under(m,a[b>=2?1:0]),l*.9,1);T.n('klock',b,m+12,1,.9);T.n('horn',b,inom(under(m,a[b>=2?1:0],8),45,66),l*.9,.9)});for(const b of[0,2])T.n('puka',b,inom(a[b/2].r+36,38,49),1,1),T.n('bas',b,inom(a[b/2].r+36,31,45),1.6,1);T.t('cymbal',n==2?2:0,1);slag(T,'virvel',n==1?'o---o---x-x-xxxx':'x...x-x-x...x-x-',.6);slag(T,'kick','x...x...x...x...',.7);return}
 const f=T.lage.fest;T.lage.fest=true;hem(n-3,T);T.lage.fest=f}

export const LATAR={hem:{styrka:1.15,takt:hem},fest:{takt(n,T){T.lage.fest=true;hem(n,T)}},skog:{styrka:1.5,takt:skog,lager:{fara:0,kung:0,ror:0}},vinter:{styrka:1.45,takt:vinter,lager:{fara:0,kung:0,ror:0}},vulkan:{styrka:1.4,takt:vulkan,lager:{fara:0,kung:0,ror:0,jakt:0}},kanjon:{styrka:1.45,takt:kanjon,lager:{fara:0,kung:0,ror:0}},biljakt:{styrka:1.1,takt:biljakt,lager:{jakt:0}},hopprep:{styrka:1.2,takt:hopprep,lager:{fara:0,glad:0,mel:1,grund:1,trum:1,kung:1}},manen:{styrka:1.7,takt:manen},stormar:{styrka:1.35,takt:stormar},heja:{styrka:1.2,takt:heja},kalas:{styrka:1.4,takt:kalas},ensam:{styrka:1.6,takt:ensam},skugga:{styrka:1.3,takt:skugga},kupp:{styrka:1.2,takt:kupp},boss:{styrka:1.1,takt:boss},seger:{takt:seger}};

// ---------- korta stycken till ögonblicken. De läggs på nästa slag och musiken går undan så länge ----------
/* s(T, o): skriver tonerna och svarar hur många slag det varar. bpm: egen takt, annars låtens. nu: börja direkt */
export const STICK={
 // en vän är fri: kroken på vännens eget instrument
 fri:{bpm:120,nu:1,s(T,{char=3}){[[0,67],[.5,72],[1,76]].forEach(([b,m])=>vanton(T,char,b,m,.5,1.1));vanton(T,char,1.5,79,2,1.2);[60,64,67,72].forEach((m,i)=>T.n('harpa',1.5+i*.06,m,2,1));for(const m of[60,64,67])T.n('strak',1.5,m,2.2,1.4);[84,88,91].forEach((m,i)=>T.n('klock',1.5+i*.25,m,1,.9));T.n('bas',1.5,36,2,1);T.t('cymbal',1.5,.7);return 3.5}},
 // en lykta tänds: tre toner uppåt, och varje lykta börjar lite högre än den förra
 lykta:{bpm:120,nu:1,under:.5,s(T,{n=1}){const S=[0,2,4,7,9],t=i=>72+S[(n+i)%5]+12*Math.floor(((n%5)+i)/5);[0,1,2].forEach(i=>{T.n('klock',i*.2,t(i),1.2,.55);T.n('spel',i*.2,t(i)-12,1.2,1);T.n('harpa',i*.2,t(i)-24,1.2,.9)});for(const m of[55,60,64])T.n('horn',.2,m,1.3,.5);return 1.6}},
 // en vän flyttar hem
 hemma:{bpm:112,s(T,{char=3}){vanton(T,char,0,67,.5);vanton(T,char,.5,72,.5);vanton(T,char,1,76,1.4,1.1);[72,76,79,84].forEach((m,i)=>T.n('spel',1+i*.125,m+12,1,.7));return 2.5}},
 // kungen slår ner
 landar:{bpm:100,nu:1,s(T){for(const m of[36,43,48,51,54])T.n('brass',0,m+12,1.6,1.2);T.n('tuba',0,29,1.8,1.3);T.n('puka',0,38,1.5,1.3);T.t('kick',0,1.2);T.t('tom3',0,1);T.t('cymbal',0,1);[60,59,58,57,56,55].forEach((m,i)=>T.n('trombon',1.9+i*.17,m-5,.2,.9));T.n('tuba',3,31,.7,1);return 3.8}},
 // han kikar fram på vägen: hans motiv, i smyg
 tittut:{bpm:120,nu:1,s(T){[[0,48],[1,55],[1.5,55],[2,56],[3,54]].forEach(([b,m])=>{T.n('tuba',b,m-12,.4,.9);T.n('fagott',b,m,.4,1.1)});T.n('hot',.5,63,.3,.8);T.n('hot',2.5,63,.3,.8);return 3.6}},
 // han smiter: springande tår
 flyr:{bpm:150,nu:1,s(T){[60,63,62,65,64,67,66,69,68,71,70,73,72,75,74,77].forEach((m,i)=>T.n('hot',i/4,m,.2,.7+.03*i));T.n('tuba',0,36,.3,.8);T.n('tuba',1,36,.3,.8);T.n('tuba',2,36,.3,.8);T.n('klock',4,84,1,.9);T.t('block',4,.9);return 4.6}},
 // han faller: snopet
 faller:{bpm:92,nu:1,s(T){[[0,60],[.75,59],[1.5,58]].forEach(([b,m])=>T.n('trombon',b,m,.6,1.1));for(let i=0;i<8;i++)T.n('trombon',2.25+i*.2,57+(i%2?-.35:.15),.22,1.1-.07*i);T.n('tuba',2.25,33,1.4,1);return 4}},
 // han ville bara vara med: vännernas krok, i moll på en ensam speldosa, och den slutar öppet
 ledsen:{bpm:66,nu:1,s(T){[[0,67],[.5,72],[1,75],[2,74],[2.5,70],[3,67]].forEach(([b,m])=>T.n('spel',b,m+12,1.2,.9));for(const m of[55,60,63])T.n('strak',0,m,2,.7);for(const m of[55,58,62])T.n('strak',2,m,2,.6);return 4}},
 // inte ledsen längre: kroken i dur igen, först ensam och sedan med stråkar och en liten trumvirvel
 modig:{bpm:120,nu:1,s(T){[[0,67],[.5,72],[1,76],[1.5,79]].forEach(([b,m])=>T.n('horn',b,m-12,b<1.5?.5:1.2,1));[[.5,60],[1,64],[1.5,67]].forEach(([b,m])=>T.n('strak',b,m,1.6,.8));for(let i=0;i<6;i++)T.t('virvel',i*.25,.25+.09*i);T.t('cymbal',1.5,.4);return 2.6}},
 // man flyger på en varm pust: harpan springer uppåt och landar mjukt
 flyg:{bpm:120,nu:1,under:.6,s(T){[48,52,55,60,64,67,72,76,79,84].forEach((m,i)=>T.n('harpa',i*.12,m,1.2,.7+.03*i));[[1.3,79],[1.9,76],[2.4,72]].forEach(([b,m])=>T.n('eko',b,m+12,1,1.3));return 2.8}},
 // genom loopen i jakten: harpan går upp, över toppen och ner igen, och landar på slaget
 loop:{bpm:150,nu:1,under:.55,s(T,{ton=0}){T.ton=ton;const S=[48,52,55,60,64,67,72,76,79,84,88,84,79,76,72,67,64,60,55,52];S.forEach((m,i)=>{T.n('harpa',i*.27,m,1,.75+.03*Math.min(i,20-i));if(i%2==0)T.n('spel',i*.27,m+(m<60?12:0),.6,.5)});for(const m of[60,64,67])T.n('strak',0,m,2.6,.9);for(const m of[60,65,69])T.n('strak',2.7,m,2.5,.9);T.t('cymbal',2.7,.4);for(const m of[48,55,60,64])T.n('horn',5.4,m,.9,.9);T.t('cymbal',5.4,.7);T.t('kick',5.4,1);return 6.2}},
 // jojon smäller tillbaka på kungen: ta-da
 fulltraff:{bpm:150,nu:1,under:.5,s(T,{ton=0}){T.ton=ton;[[0,67],[.25,67],[.5,67],[1,72],[1.5,76]].forEach(([b,m])=>{T.n('trumpet',b,m,b<1?.2:b<1.5?.4:1.4,1.2);T.n('horn',b,m-12,b<1?.2:b<1.5?.4:1.4,1)});for(const m of[60,64,67])T.n('strak',1.5,m,1.5,1);T.n('klock',1.5,88,1,.9);T.t('cymbal',1.5,.8);T.t('kick',1.5,1);return 3}},
 // lavan sjunker: på sina platser, färdiga
 taupp:{bpm:134,nu:1,s(T){[[0,67],[.5,67],[1,69],[1.5,71],[2,72]].forEach(([b,m])=>{T.n('van',b,m,.4,1,'dragspel');T.n('klock',b,m+12,.5,.8)});for(let i=0;i<8;i++)T.t('virvel',1+i*.125,.3+.07*i);return 2.4}},
 // porten till en värld öppnas, eller är låst
 port:{bpm:110,nu:1,s(T){for(let i=0;i<14;i++)T.n('harpa',i*.09,48+[0,2,4,7,9][i%5]+12*(i/5|0),1.5,.6+.03*i);for(const m of[48,55,60,64])T.n('horn',1.3,m,2,.9);for(const m of[64,67,72])T.n('kor',1.3,m,2.2,1.4);T.n('puka',1.3,48,1,.9);T.t('cymbal',1.3,.6);T.n('klock',1.3,88,1,.8);return 3.4}},
 last:{bpm:130,nu:1,s(T){T.n('marimba',0,55,.3,1.2);T.n('marimba',.5,50,.4,1.2);T.t('block2',0,.8);T.t('block2',.5,.8);return 1}},
 // en gömd guldkrona
 krona:{bpm:140,nu:1,s(T){[72,76,79,83,86,91].forEach((m,i)=>{T.n('eko',i*.25,m,1,1.4);T.n('klock',i*.25,m,1,.6)});for(const m of[60,64,67,71])T.n('strak',1.5,m,2,1.1);T.t('triangel',1.5,1);return 3.4}},
 nyckel:{bpm:140,nu:1,s(T){[79,84,88].forEach((m,i)=>T.n('klock',i*.25,m,1,1));T.t('triangel',.75,.9);return 1.6}},
 // spelets namn
 titel:{bpm:116,nu:1,s(T){[[0,67,.5],[.5,72,.5],[1,76,1],[2,79,2.5]].forEach(([b,m,l])=>{T.n('trumpet',b,m,l,1.1);T.n('brass',b,m-12+(b==2?-3:0),l,.9);T.n('klock',b,m+12,1,.9)});for(const m of[60,64,67,72])T.n('kor',2,m,2.5,1.4);T.n('puka',0,43,.5,.9);T.n('puka',2,48,1.5,1);T.n('bas',2,36,2,1);T.t('cymbal',2,1);T.t('kick',2,1);[[3.25,48],[3.5,55],[3.75,51],[4,48]].forEach(([b,m])=>T.n('tuba',b,m-12,.25,.8));return 4.8}}};
