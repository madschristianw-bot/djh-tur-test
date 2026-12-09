# Flytning til den ægte 3DVista-tur (januar 2027)

Laget oven på turen bliver ved med at virke, når test-turen udskiftes med den ægte. Det gælder kort, rørdiagram, opgaver, QR-koder, login og lærerside. Turen bygges i 3DVista, og laget lægges ovenpå med `byg_test.py`.

**Du skal bruge:**
- de originale 360-filer
- 3DVista Pro-licensen
- denne mappe (`3Dvista tour test`)
- Python

**Det tager ca.:** 1 time oven i selve arbejdet i 3DVista. Generalprøven 5. december 2026 (en kunstig eksport med 14 nye navne) gik sådan:

| Trin | Tid | Bemærkning |
|---|---|---|
| 4. flyttetjek | 1 min | viser præcis, hvilke navne der mangler |
| 5. navnetabel | ca. 10 min | 14 navne skrives ind i Excel |
| 7. byg | 1 min | |
| 6. + 8. retninger og afprøvning | 20–30 min | kortet, rørdiagrammet, QR og opgaver virkede med de nye navne. Er billederne nye, skal hvert sted ses efter |
| 9. kortet | 0–15 min | kun hvis standpladserne er flyttet |

Det, generalprøven ikke kunne afprøve, er nye billeder. Er de taget fra andre steder eller drejet, er det trin 6 og 9, der tager tiden.

## Sådan hænger det sammen

| Del | Hvor | Rettes ved flytning? |
|---|---|---|
| Steder i turen (panorama + retning) | `links/qr-koder.csv`, `plantegning.csv`, `opgaver.csv` | Nej. De skriver test-turens navne |
| Oversættelse test → ægte | `links/panoramaer.csv` | **Ja**, kolonnen `aegte` (og evt. `drej`) |
| Alle kald til 3DVistas JavaScript | `lag/djh-bro.js` | Kun hvis 3DVista har ændret sig (se trin 8) |
| Tjek af det hele | `flyttetjek.py` | Køres, indtil der er 0 fejl |

## Trin for trin

**1. Byg turen i 3DVista (Mads)**
- Én panorama pr. standplads.
- Giv panoramaerne gode navne, fx `p05_anlaeg05` eller «Maskinrum 5».
- Gå-pile og klik-knapper laves i 3DVista.
- Web-vinduer (2D/3D-modeller) skal have **relative** adresser, fx `kompressor.html`, ikke `C:\…`. Se `3Dvista/test/3DVISTA_NOTER.md`.
- Brug gerne samme opdeling som test-turen: maskinrum (5), tag (3), loft (3) og butik (3).
- 2D/3D-siderne (fx `kompressor.html`) behøver ikke at ligge i eksporten. Byggeriet laver selv henvisninger til den nyeste udgave i `2D/`. De skal kun kopieres med, hvis du vil se dem i 3DVistas egen forhåndsvisning.

**2. Hotspots med navn (valgfrit)**
- QR-koder kan åbne et hotspot med det samme (kolonnen `hotspot` i `qr-koder.csv`). Det kræver, at hotspottet har præcis samme navn i den ægte tur.
- Bruger vi de datadrevne hotspots igen: kør `360-ture/_scripts/byg_hotspots.py` på den nye `.vtp` og tjek med `valider_vtp.py`.

**3. Eksportér turen**
- Brug 3DVistas *Publish* til en mappe, fx `C:\DJH\co2-tur-export`. Mappen skal indeholde `index.htm` og `script_general.js`.

**4. Se, hvad der mangler**
```powershell
python -I flyttetjek.py "C:\DJH\co2-tur-export" --liste
```
`--liste` viser alle panoramaer og hotspots i den nye tur.
Første gang mangler navnetabellen de nye navne. Så viser flyttetjek kun to lister: test-navnene, der skal oversættes, og den nye turs panoramaer (sorteret). Alle følgefejl i qr-koder, kort og opgaver er skjult, indtil tabellen er udfyldt.

**5. Udfyld navnetabellen `links/panoramaer.csv`** (åbn i Excel)
- `test`: test-turens navn (står der allerede).
- `aegte`: navnet i den ægte tur. Tom = samme navn.
- `drej`: kun hvis billedet er drejet i forhold til test-turen. Ny yaw = gammel yaw + drej. Find den ved at kigge på samme komponent i begge ture og trække den ene yaw fra den anden.
- Navnene skal staves præcis som i 3DVista: store/små bogstaver, mellemrum og æøå tæller. Kopiér dem fra listen i trin 4.
- Excel må gemme som «CSV UTF-8» eller som almindelig «CSV (semikolonsepareret)». Begge kan læses. Decimaler i `drej` må skrives med komma.
- Kør `flyttetjek.py` igen, indtil der er 0 fejl.

**6. Tjek retningerne**
- Byg (trin 7) og klik på hvert ◆ på kortet og hver komponent i rørdiagrammet. Kigger turen ikke på komponenten, rettes `yaw`/`pitch` i `qr-koder.csv`.
- Opgavernes trin peger på koderne i `qr-koder.csv` (kolonnen `kode`). De retter sig derfor selv, når QR-rækken er rettet.
- «Del dette sted» (🔗 på kortet) kopierer et link med det panorama og den retning, du står i lige nu. Tallene kan sættes direkte ind.
- Nemmere: åbn turen med `?ret=1`, og brug boksen «📍 Nyt stå-sted». Den giver hele rækken til `qr-koder.csv` (og til kortet og rørdiagrammet) med test-navnet, og `drej` er regnet med. Ret yaw/pitch i den eksisterende række, eller erstat rækken.

**7. Byg**
```powershell
python -I byg_test.py "C:\DJH\co2-tur-export"
```
- Eksporten gemmes som ny kopi i `kilder/tur`, og test-turen overskrives. Den ligger stadig i git, hvis den skal bruges igen. Derefter er `python -I byg_test.py` uden mappe nok.
- Byggeriet kører selv flyttetjek til sidst. Står der «OBS: flyttetjek fandt fejl», virker noget ikke i turen: kør `flyttetjek.py` og ret det.
- VR-controllernes 3D-modeller (`lib/webxr-input-profiles`, ca. 13 MB) kommer ikke med på hjemmesiden, fordi turen bruges på computer. Skal turen bruges med VR-briller, så byg med `python -I byg_test.py --med-vr`.

**8. Afprøv lokalt** (på en computer)
```powershell
cd site; python -I -m http.server 8765
```
- Åbn `http://localhost:8765/tur/index.htm` og tjek:
  - Kortet følger med, når du går rundt (punktet lyser, keglen drejer). Peger keglen forkert, rettes det i trin 9.
  - Klik på ● og ◆ på kortet og på komponenter i rørdiagrammet.
  - En opgave kan løses, «Vis vej» virker, og en QR-adresse åbner det rigtige sted.
  - Login og lærerside (Firebase skal kende `localhost`, det gør den).
- **Virker kortet slet ikke?** Åbn browserens konsol (F12) og skriv `DJHBro.sted()`.
  - Giver det `null`, mens turen vises, har 3DVista ændret sit JavaScript. Ret i `lag/djh-bro.js` (kun den fil).

**9. Kortet (ret-tilstand)**
- Åbn `http://localhost:8765/tur/index.htm?ret=1`. Kortet står til højre for billedet og kan rettes:
  - Træk ● og ◆ hen, hvor standpladserne og komponenterne er.
  - Klik på et ● (turen går derhen). Kig på noget, du kan finde på kortet, fx en dør eller gaskøleren, og klik dér på kortet. Så peger synskeglen rigtigt. Du kan også trække i det lyserøde håndtag eller skrive retningen.
- Tryk «Hent plantegning.csv», og læg filen i `links/` i stedet for den gamle. Byg igen (trin 7).
- Filen skrives med test-navnene, og `drej` fra trin 5 er regnet med. Navnetabellen virker derfor stadig.
- Ændringerne gemmes i browseren, indtil du henter filen. «Fortryd alt» starter forfra.

**10. Udgiv**
- Commit og push → GitHub Pages som test.
- Til DJH: IT lægger mappen `site/` på skolens server. Tilføj den nye adresse i Firebase under *Authentication → Settings → Authorized domains*.

## Hvis noget går galt
- **Kun advarsler fra flyttetjek:** fx et nyt panorama uden punkt på kortet. Turen virker, men tilføj gerne punktet i `plantegning.csv`.
- **«panoramaet findes ikke»:** stavefejl eller manglende række i `panoramaer.csv`. Store/små bogstaver og mellemrum tæller.
- **«web-vindue med absolut sti»:** ret adressen i 3DVista til et relativt filnavn, og eksportér igen.
- **QR-koderne er trykt:** adresserne (`…/qr/<kode>/`) ændrer sig ikke. De går bare til det nye sted, så trykte ark kan genbruges.
