# Login med skolekonto via Azure – sådan sættes det op

Turen kan køre på **Azure Static Web Apps** i stedet for (eller ved siden af) GitHub Pages. Så kan eleverne logge ind med deres Microsoft-skolekonto, forløbet gemmes hos skolen, og læreren kan se holdets resultater på `/laerer/`.

Alt er bygget klar i repoet. Uden Azure virker turen præcis som i dag: login-knappen vises ikke, og alt gemmes kun i browseren.

## Hvad er bygget

| Del | Fil | Hvad den gør |
|---|---|---|
| Login-boks | `azure/konto.js` → `site/konto.js` | Viser «Log ind med skolekonto» / navn og «Log ud». Fletter forløbet i browseren med skyens, gemmer ændringer hvert 5. sekund og ved luk. |
| API | `api/function_app.py`, `api/kerne.py` | `GET/PUT/DELETE /api/forloeb` (elevens eget forløb) og `GET /api/hold` (kun lærere). Gemmer i Azure Table Storage. |
| Lærerside | `azure/laerer.html` → `site/laerer/` | Tabel over holdets elever: opgaver, trin, quiz, sidst aktiv. Filter på hold, søgning, CSV til Excel. |
| Opsætning | `azure/staticwebapp.config.json` → `site/` | Kræver login til `/api/*` og `/laerer/*`. Kun Microsoft-login (GitHub- og X-login er slået fra). |
| Lokal test | `azure/mock_server.py`, `api/test_kerne.py` | Efterligner Azure-login og API'et på egen computer. |

`byg_test.py` kopierer filerne ind i `site/` og sætter `konto.js` på turen, «Mit forløb», fotoquizzen og missionssiden.

**Fælles computere:** forløbet i browseren er knyttet til kontoen. Logger en anden elev ind, startes der fra den elevs egne data. «Log ud» gemmer og rydder browseren. Arbejde lavet *før* login går med ind på den konto, der logger ind.

## Opsætning (ca. 30 minutter, kræver adgang til et Azure-abonnement)

Det skal du eller DJH's IT gøre. Claude opretter ingen konti og taster ingen koder.

1. **Azure-abonnement.** Brug DJH's, hvis I har et, ellers et nyt. Static Web Apps i planen *Free* koster intet. Table Storage koster typisk få kroner om måneden ved et par hold.
2. **Storage-konto** (portal.azure.com → *Storage accounts* → *Create*):
   - Region: **West Europe** (data bliver i EU).
   - Performance *Standard*, redundans *LRS*.
   - Når den er oprettet: *Security + networking → Access keys* → kopiér **Connection string**.
   - Tabellen `forloeb` opretter API'et selv.
3. **Static Web App** (*Static Web Apps* → *Create*):
   - Plan: **Free**. Region: **West Europe**.
   - Kilde: **GitHub**, repo `djh-tur-test`, branch `main`.
   - Build presets: **Custom**. App location: `site`. Api location: `api`. Output location: tom.
   - Azure lægger en workflow-fil i `.github/workflows/` og committer den. Hent den med `git pull`, før du arbejder videre.
4. **Indstillinger** (Static Web App → *Settings → Environment variables*):

   | Navn | Værdi |
   |---|---|
   | `STORAGE_CONNECTION_STRING` | connection string fra punkt 2 |
   | `ALLOWED_DOMAINS` | skolens e-maildomæne(r), fx `djh.dk` (komma for flere). Kun de konti må gemme. Tom = alle Microsoft-konti |
   | `LAERERE` | lærernes e-mails, adskilt med komma |

5. **Lærere** kan også få rollen `laerer` via *Settings → Role management → Invite*. På Free-planen kan op til 25 brugere have roller. `LAERERE` har ingen grænse.
6. **Test:** åbn adressen (`https://<navn>.azurestaticapps.net/`), log ind, lav et trin i en opgave, og se det under «Mit forløb» på en anden computer. Log ind som lærer, og åbn `/laerer/`.

GitHub Pages kører videre, som det er. Det kan slås fra senere (Settings → Pages), når Azure-udgaven er i brug.

## Lås login til DJH's egne konti (valgfrit)

På Free-planen accepterer Microsoft-login alle Microsoft-konti. `ALLOWED_DOMAINS` sørger for, at kun skolekonti kan gemme og se noget, men andre kan stadig logge ind og se den offentlige tur. Skal selve login låses til DJH:

- Skift til planen **Standard** (ca. 9 USD om måneden).
- Lav en app-registrering i **Microsoft Entra ID** (DJH's tenant) med redirect-adressen `https://<navn>.azurestaticapps.net/.auth/login/aad/callback`.
- Tilføj et `auth`-afsnit i `azure/staticwebapp.config.json` med `openIdIssuer` = `https://login.microsoftonline.com/<tenant-id>/v2.0` og `clientIdSettingName`/`clientSecretSettingName`, og læg id og secret i indstillingerne.

## Persondata

- **Hvad der gemmes:** konto-id, e-mail, navn og hold (som eleven selv skriver), opgavetrin, løste opgaver med dato, quizpoint og egne svar fra missionssiden.
- **Hvor:** i skolens Storage-konto i West Europe.
- **Sletning:** eleven kan slette sit forløb under «Mit forløb» («Slet mit forløb» sletter både i browseren og i skyen). Hele holdet slettes ved at tømme tabellen `forloeb`.
- DJH bør tjekke, at det passer med skolens databehandleraftale med Microsoft, og fortælle eleverne, hvad der gemmes.

## Test på egen computer

```powershell
python -I api/test_kerne.py
```

```powershell
python -I azure/mock_server.py
```

Åbn http://127.0.0.1:8766/ efter at have kørt `byg_test.py`. «Log ind med skolekonto» viser en liste med opdigtede testbrugere (to elever, en lærer og en fremmed konto). Data ligger kun i hukommelsen.
