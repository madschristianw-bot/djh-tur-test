/* ── 6CTEU-50LK: læringsstien – ni trin fra den første rundtur til en reparation ──
   Hvert trin har fire faser: gæt (låses uden facit), prøv i modellen (modellen ser selv, når det er gjort), forklar (eleven først, så teksten) og tjek (nyt spørgsmål om det samme).
   Støtten falder undervejs: etape 1 siger, hvad man skal trykke på, etape 2 siger målet og kan vise hvor, etape 3 siger kun målet.
   Panelet (kompressor-panel.js) viser stien. Her ligger indholdet og svaret på «er det gjort?». Tallene er dem, emnerne selv viser.
   e: emnet, g: gæt, p: prøv (hvor: knappen, der blinker ved «Vis mig hvor»), h: elevens egen forklaring, f: vores forklaring, t: tjek (n: hjælp ved forkert svar), a: på det rigtige anlæg */
var STI={et:['Lær den at kende','Forstå, hvad der sker','Arbejd som tekniker'],log0:0,trin:[
 {id:'dele',e:'ind',et:0,navn:'Delene',maal:'finde de vigtigste dele i kompressoren',
  g:{q:'Hvor sidder elmotoren?',o:['Uden på, med en kobling imellem','I den sorte kasse ovenpå','Inde i kompressoren, på samme aksel som stemplerne'],r:2},
  p:{t:'Træk i <b>«Snit»</b> for at se ind i kompressoren. Find så de fire dele, og tryk på dem. Zoom ind, hvis en del er svær at ramme.',hvor:'#snit',dele:[['Et stempel','^Stempel$'],['Elmotoren','^(Stator|Rotor|Kortslutning|Magnet)'],['Olien i bunden','^Oliesump'],['Et topstykke','^Topstykke']]},
  h:'Hvad er fordelen ved, at motoren sidder inde i kompressoren?',
  f:'Motoren og stemplerne deler aksel, og den kolde sugegas løber hen over motoren og køler den. Der er heller ingen akseltætning, som kan blive utæt. Den sorte kasse er klemkassen, hvor kablerne kommer ind.',
  t:{q:'Kompressoren er semihermetisk. Hvad betyder det?',o:['Huset er svejset sammen og kan ikke åbnes','Motor og stempler er i samme hus, men det kan skilles ad','Motoren kan tages af, mens anlægget kører'],r:1,n:'Tænk på skruerne i topstykkerne. Hvad kan man med dem?'},
  a:'Find klemkassen, skueglasset og de tre topstykker på E-111.'},
 {id:'ventil',e:'gas',et:0,navn:'Gassen',maal:'forklare, hvad der åbner ventilerne',
  g:{q:'Hvad får trykventilen til at åbne?',o:['Trykket i cylinderen bliver højere end trykket over ventilen','En knastaksel, ligesom i en bilmotor','En elektrisk spole'],r:0},
  p:{t:'Tryk på <b>40 °C</b> under «Vælg vejret ude». Følg så prikken på kurven: Hvornår åbner trykventilen nu?',hvor:'button[data-p="105"]'},
  h:'Hvorfor åbner trykventilen senere, når det er varmt ude?',
  f:'Ventilen har ingen styring. Den åbner først, når trykket i cylinderen er højere end trykket på den anden side. Er det varmt ude, er trykket dér højere, så stemplet skal længere op, før det sker.',
  t:{q:'Afgangstrykket stiger fra 80 til 105 bar(a). Hvad sker der med det kølemiddel, der suges ind i hvert slag?',o:['Der kommer mere ind','Der kommer lige så meget ind','Der kommer lidt mindre ind'],r:2,n:'Lidt gas bliver altid tilbage i toppen af cylinderen. Hvad gør den, når stemplet går ned igen?'},
  a:'Aflæs afgangstrykket på en kold dag og på en varm dag, og sammenlign.'},
 {id:'olie',e:'olie',et:1,navn:'Olietrykket',maal:'måle og vurdere olietrykket',
  g:{q:'Et manometer efter oliepumpen viser 26,6 bar(a). Er olietrykket højt nok?',o:['Ja, det er rigeligt','Nej, det er for lavt','Det kan man ikke vide ud fra ét manometer'],r:2},
  p:{t:'Find den fejl, hvor der er <b>olie nok i skueglasset</b>, men olietrykket alligevel er for lavt.',hvor:'#olieSiBtn'},
  h:'Trykket efter pumpen er over 26 bar. Hvorfor er det ikke nok?',
  f:'Olietrykket er forskellen på trykket efter og før pumpen. Her er der 26,6 bar efter og 26,2 bar før. Det giver kun 0,4 bar, og Bitzer kræver 1,4–3,5 bar. Sien er stoppet, så pumpen kan ikke suge olie op.',
  t:{q:'Du måler 29,5 bar(a) efter pumpen og 28,4 bar(a) før den. Hvad siger du?',o:['1,1 bar. Det er for lavt, selv om modulet ikke stopper kompressoren','1,1 bar. Det er fint, for modulet stopper ikke kompressoren','29,5 bar. Det er rigeligt'],r:0,n:'Træk de to tal fra hinanden, og sammenlign med Bitzers krav på 1,4–3,5 bar. Modulet griber først ind under 0,65 bar.'},
  a:'Find skueglasset og de to målesteder på oliepumpen (11 og 12).'},
 {id:'koel',e:'koel',et:1,navn:'Overhedningen',maal:'forudse trykgastemperaturen ud fra overhedningen',
  g:{q:'Overhedningen stiger 10 grader. Hvor meget stiger trykgastemperaturen?',o:['Slet ikke, for trykket er det samme','10 grader','Mere end 10 grader'],r:2},
  p:{t:'Det er <b>40 °C ude</b>. Skru overhedningen op, til IQ-modulet lige begynder at advare ved 140 °C. Hold øje med trykgassen undervejs.',hvor:'#koVj button[data-i="4"],#koS'},
  h:'Hvorfor er høj overhedning farligst på en varm dag?',
  f:'Ved 40 °C ude går trykgassen fra 128 °C ved 10 K til 143 °C ved 20 K. Det er 15 grader mere, for kompressionen forstørrer forskellen. På en varm dag er trykgassen i forvejen tæt på grænsen, så der er ikke meget at give af.',
  t:{q:'Motorenden rimer til, mens kompressoren kører. Hvad er der galt?',o:['Der kommer væske med sugegassen','Motoren får for meget strøm','Ikke noget. Kold sugegas er altid godt'],r:0,n:'Rim betyder meget koldt. Hvad køler mest: gas eller væske, der koger?'},
  a:'Aflæs sugetryk og sugegastemperatur, og regn overhedningen ud.'},
 {id:'kap',e:'crii',et:1,navn:'Kapaciteten',maal:'forklare, hvad det koster at skrue ned',
  g:{q:'Kompressoren skrues ned til 33 %. Hvor meget effekt bruger den så?',o:['Ca. 33 % af fuld effekt','Ca. 40 % af fuld effekt','Det samme som før, for motoren kører videre'],r:1},
  p:{t:'Skru ned til <b>33 %</b>. Åbn så linjen «Effekt … % · trykgas … °C», og sammenlign med fuld last.',hvor:'.kpk button[data-v="33"],#kp6 summary'},
  h:'Effekten falder mindre end kølemidlet. Hvor bliver energien af?',
  f:'Kølemidlet falder til 32 %, men effekten kun til 41 %. Stemplerne i de frakoblede banker skal stadig trækkes rundt. Trykgassen bliver også varmere, 115 °C i stedet for 100 °C, for der er mindre kold gas til at køle motoren.',
  t:{q:'Hvad laver stemplerne i en bank, som CRII har koblet fra?',o:['De står stille','De kører med, men gassen løber tilbage til sugesiden','De pumper olie rundt'],r:1,n:'Alle stempler sidder på den samme aksel. Kan ét af dem så stå stille?'},
  a:'Find de to CRII-ventiler, og læg mærke til, hvornår de skifter.'},
 {id:'motor',e:'motor',et:1,navn:'Elmotoren',maal:'genkende en manglende fase',
  g:{q:'Fase L3 mangler. Hvad sker der, når kompressoren får strøm?',o:['Den starter, men kører langsommere','Den brummer og bliver stående','Den kører baglæns'],r:1},
  p:{t:'Start motoren med <b>en fase, der mangler</b>. Se på feltet, og aflæs strømmen i L1, L2 og L3.',hvor:'#stFase'},
  h:'To faser har strøm. Hvorfor drejer motoren så ikke?',
  f:'Med to faser skifter feltet frem og tilbage i stedet for at dreje rundt. Rotoren får ikke noget at følge efter. Den bliver stående, mens L1 og L2 trækker 285 A.',
  t:{q:'Du måler 285 A på L1, 285 A på L2 og 0 A på L3. Hvad gør du?',o:['Prøver at starte igen','Skifter kompressoren','Slår fra og finder ud af, hvor fasen mangler'],r:2,n:'Et startforsøg mere giver den samme store strøm. Hvad gør den ved motoren?'},
  a:'Find ud af, hvor forsyningen til E-111 bliver afbrudt og låst.'},
 {id:'klem',e:'klem',et:2,navn:'Motormålingen',maal:'måle en motor igennem og finde den vikling, der har fejl',
  g:{q:'Én vikling har forbindelse til huset. Du måler fra U, V og W til huset. Hvor mange målinger er dårlige?',o:['Kun én','To','Alle tre'],r:2},
  p:{t:'Motoren har fejlen <b>«Forbindelse til huset»</b>. Find ud af, hvilken vikling der er skyld i den.'},
  h:'Hvorfor skulle stjernelasken af, før du kunne finde viklingen?',
  f:'Lasken forbinder de tre viklinger, så én fejl kan måles fra alle tre klemmer. Når lasken er af, er hver vikling for sig, og kun W er dårlig.',
  t:{q:'Motorværnet har slået fra, og du har åbnet en klemkasse. Hvad gør du først?',o:['Måler, at der er 0 V på klemmerne','Måler, om viklingerne er ens','Nulstiller motorværnet'],r:0,n:'Hvad skal du være helt sikker på, før du rører ved klemmerne?'},
  a:'Se kun på klemkassen udefra. Den må først åbnes, når strømmen er slået fra og låst, og din lærer er med.'},
 {id:'fejl',e:'laer',et:2,navn:'Fejlfinding',maal:'finde en fejl med få, velvalgte målinger',
  g:{q:'En butik ringer om en alarm. Hvor mange målinger regner du med at bruge, før du kender fejlen?',o:['En eller to','Tre til seks','Så mange som muligt'],r:1},
  p:{t:'Løs en opgave i <b>«Fejlfinding»</b>. Både diagnose og handling skal være rigtige.'},
  h:'Hvilken måling overbeviste dig? Og hvilken kunne du have undværet?',
  f:'Hver måling skal svare på et spørgsmål. Start med det, der udelukker mest: tryk, temperatur, olie og strøm. Modellen trækker point fra, når du bruger mere end seks.',
  t:{q:'Trykventilen var knækket, og du har skiftet pladen. Kompressoren kører. Hvad mangler du?',o:['Ikke noget, fejlen er væk','At fylde mere kølemiddel på','At finde ud af, hvorfor ventilen knækkede'],r:2,n:'Du har fjernet symptomet. Hvad hindrer, at det sker igen?'},
  a:'Spørg en tekniker om den seneste fejl: Hvad så de, og hvad målte de først?'},
 {id:'skift',e:'skift',et:2,navn:'Reparationen',maal:'forklare rækkefølgen, når en ventilplade skal skiftes',
  g:{q:'Topstykket skal af. Hvad kommer først?',o:['Kølemidlet skal væk fra kompressoren','Skruerne løsnes lidt, så trykket kan slippe ud','Olien skal tappes af'],r:0},
  p:{t:'Følg skiftet fra trin 1 til trin 12.'},
  h:'Hvad skal være i orden, før du løsner den første skrue?',
  f:'Kølemidlet er pumpet ned til receiveren, strømmen er slået fra og låst, ventilerne er lukket, og begge manometre viser 0 bar(g). Først da må du løsne skruerne.',
  t:{q:'Hvorfor spænder man skruerne over kryds og i to omgange?',o:['Så skruerne ikke ruster fast','Så pakningen bliver presset jævnt sammen','Så man ikke glemmer en skrue'],r:1,n:'Tænk på, hvad der ligger mellem topstykket og ventilpladen.'},
  a:'Find de ventiler, der lukker kompressoren af, først på rørdiagrammet og så på anlægget.'}],
 start:function(id){ if(id==='fejl') STI.log0=laer.log.length; },
 /* er opgaven i «prøv» løst? Delene i det første trin holder panelet selv øje med */
 klar:function(id){ if(!komp||komp.userData.T.cyl!==6) return false; var d;
  switch(id){
   case 'ventil': return ga6.paa&&DR.pd>=100;
   case 'olie': return OT.si&&OT.dp<.65;
   case 'koel': d=koTal(KO.oh,KO.v).T; return KO.paa&&KO.v===4&&d>=140&&d<150&&!koelStop;
   case 'kap': d=KP6.el&&KP6.el.querySelector('details'); return kapacitet<=34&&!!d&&d.open;
   case 'motor': return ST6.til==='fra'||ST6.til==='fase'&&ST6.t>3;
   case 'klem': return KM.fejl==='stel'&&KM.inst==='iso'&&!KM.lask&&KM.n>=3;
   case 'fejl': return laer.log.slice(STI.log0).some(function(q){ return q.type==='Fejlfinding'&&q.ok; });
   case 'skift': return sk6.paa&&sk6.trin>=SKT.length||sk6.faerdig; }
  return false; },
 log:function(e){ return logTilfoej(e); },hent:lsHent,gem:lsGem};
window.DJHSTI=STI;
