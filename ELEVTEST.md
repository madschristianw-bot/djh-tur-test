# Elevtest med en kollega (runde 5)

**Formål:** se, at login, gemning, holdkode og lærerside virker for en rigtig elev, der ikke er dig.
**Kræver:** en kollega med Microsoft-konto (privat eller arbejde), en computer og ca. 20 minutter. De nye Firestore-regler skal være publiceret (FIREBASE_OPSAETNING.md, «Holdkoder»).

## Før (Mads, 5 min)
1. Åbn lærersiden: https://madschristianw-bot.github.io/djh-tur-test/laerer/ og log ind med hotmail-kontoen.
2. Opret et hold, fx «Elevtest», og skriv koden ned.

## Kollegaen (10 min, på sin egen computer)
1. Åbn https://madschristianw-bot.github.io/djh-tur-test/tur/index.htm
2. «Log ind med skolekonto» øverst til venstre → log ind. Der skal stå navnet og «Gemt i skyen ✓».
3. Løs to trin i «Find vej i maskinrummet» og ét spørgsmål i «Aflæs og vurder (Basis)».
4. Åbn «Se mit forløb» (link i opgaveboksen). Skriv holdkoden. Der skal stå ✓ og holdets navn.
5. Skriv en forkert kode, fx `ABC-1234`: der skal stå «Ukendt holdkode». Skriv den rigtige igen.
6. Luk browseren. Åbn turen i en anden browser (eller privat vindue), log ind: fremskridtet skal være der.
7. «Log ud». Siden skal være tom bagefter (fælles computer).

## Efter (Mads, 5 min)
1. Lærersiden → «Opdatér». Kollegaen står under holdet med de løste trin og quiz-svar.
   Nederst under «Spørgsmål, eleverne falder over» står de spørgsmål, kollegaen har svaret på, med «Rigtigt i 1. forsøg» og de forkerte svar, der blev valgt. (Bed gerne kollegaen svare forkert én gang med vilje.)
2. Vælg holdet i filteret, og hent CSV. Åbn i Excel.
3. Kollegaen tæller i kolonnen «Elever» ud for holdkoden.
4. Prøv at åbne lærersiden med kollegaens konto: der skal stå «Kun for lærere».

## Skriv ned
- Hvad var svært for kollegaen? (Hvor blev der tøvet?)
- Fejlbeskeder, ordret.
- Hvilken browser og computer.
Notér resultatet i `360-ture/ETAPE1_STATUS.md` under «Runde 5».
