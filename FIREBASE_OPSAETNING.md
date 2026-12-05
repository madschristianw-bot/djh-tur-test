# Login med skolekonto via Firebase (koncept) – sådan sættes det op

Firebase er en gratis måde at vise konceptet på, uden et Azure-abonnement. Turen bliver på GitHub Pages. Eleverne logger ind med deres Microsoft-konto, forløbet gemmes i Firestore (Googles database), og læreren ser holdet på `laerer/`.

Azure-løsningen ([AZURE_OPSAETNING.md](AZURE_OPSAETNING.md)) er bevaret. Login-boksen, fletningen, Hold, «Mit forløb» og lærersiden er de samme. Kun serverdelen skiftes:
- Findes `firebase/config.json`, bruger `byg_test.py` Firebase (`site/konto-firebase.js`).
- Findes den ikke, bruges Azure, hvis turen ligger på Azure. Ellers er der intet login.

## Det skal oprettes (ca. 20 minutter, gratis, intet kort)

Du klarer selv konti, login og nøgler. Claude guider.

1. **Firebase-projekt:** [console.firebase.google.com](https://console.firebase.google.com) → *Create a project* → navn fx `djh-360`. Google Analytics: slå fra.
2. **Firestore:** *Build → Firestore Database → Create database*.
   - Location: **eur3 (Europe)** eller europe-west3 (Frankfurt).
   - Start in **production mode**.
   - Derefter *Rules* → indsæt indholdet af `firebase/firestore.rules` → *Publish*.
3. **App-registrering i Microsoft Entra** (gratis, kræver ikke et aktivt Azure-abonnement): portal.azure.com → *Microsoft Entra ID → App registrations → New registration*.
   - Name: `DJH 360 login`.
   - Supported account types: *Accounts in any organizational directory and personal Microsoft accounts*.
   - Redirect URI: platform **Web**, adresse `https://<projekt-id>.firebaseapp.com/__/auth/handler` (står også i Firebase i trin 4).
   - Kopiér **Application (client) ID**.
   - *Certificates & secrets → New client secret* → kopiér **Value** (vises kun én gang). Brug ikke *Secret ID*: så melder login «AADSTS7000215 Invalid client secret». Den er hemmelig og skal kun ind i Firebase. Den udløber (fx efter 6 måneder) og skal så laves igen.
4. **Microsoft-login i Firebase:** *Build → Authentication → Get started → Sign-in method → Microsoft* → slå til. Indsæt Application ID og secret fra trin 3 → *Save*.
5. **Godkendte domæner:** *Authentication → Settings → Authorized domains → Add domain* → `madschristianw-bot.github.io`.
6. **Web-app:** *Project settings (tandhjulet) → Your apps → </> (Web)* → navn `DJH 360` → *Register app*. Kopiér `apiKey`, `authDomain`, `projectId` og `appId`, og læg dem i `firebase/config.json`:
   ```json
   { "apiKey": "…", "authDomain": "djh-360.firebaseapp.com", "projectId": "djh-360", "appId": "…" }
   ```
   Web-opsætningen er ikke hemmelig. Den står alligevel i turens kode, og adgangen styres af reglerne fra trin 2.
7. **Lærere:** *Firestore → Data → Start collection* `laerere` → Document ID = lærerens e-mail med små bogstaver (den, der vises efter login) → et felt, fx `navn` = lærerens navn → *Save*.
8. Kør `python -I byg_test.py`, commit og push. Prøv turen på GitHub Pages: «Log ind med skolekonto» åbner Microsofts login i et lille vindue.

## Holdkoder (runde 5)

Læreren opretter et hold på lærersiden og får en kode, fx `K1-7QX4`. Eleven skriver koden under «Mit forløb». Reglerne tillader kun koder, der findes, så holdlisten ikke fyldes med stavefejl, og en elev ikke kan lægge sig i et fremmed hold under et falsk navn.

1. Åbn *Firestore Database → Rules* i Firebase-konsollen.
2. Erstat alt med indholdet af `firebase/firestore.rules`, og tryk *Publish*.
3. Åbn lærersiden og opret et hold. Kommer der «Holdkoder er ikke slået til endnu», er reglerne ikke publiceret.

Før reglerne er publiceret, virker alt som før: koden gemmes som skrevet. Bagefter fjernes en ukendt kode, når forløbet gemmes, og eleven får besked.

## Påmindelse: client secret
`"secretUdloeber": "2027-06-01"` i `firebase/config.json` er den dato, hvor client secret «Firebase 2» i Entra udløber (skønnet: oprettet primo december 2026 med 6 måneders levetid – ret datoen til den præcise i Entra under *Certificates & secrets*). Lærersiden viser en påmindelse 45 dage før. Ny secret: trin 3 (lav en ny, kopiér **Value**) og trin 4 (sæt den ind i Firebase). Ret derefter datoen og byg igen.

## Til rigtige elever

- **Kun skolekonti** (slås først til, når DJH har godkendt Google som databehandler). Alt er forberedt; tre ting skal rettes:
  1. `firebase/firestore.rules`: byt de to `skole()`-linjer om (den udkommenterede med `@djh[.]dk`), og ret domænet til elevernes rigtige domæne. Publicér reglerne.
  2. `firebase/config.json`: tilføj `"microsoftTenant": "<DJH's tenant-id>"` (så viser Microsoft kun DJH-login) eller `"organizations"` (alle skole-/arbejdskonti). Byg igen.
  3. Entra: app-registreringen ligger i din private tenant. Når DJH-konti skal logge ind, kan DJH's IT skulle godkende appen (*admin consent*), eller appen skal flyttes til DJH's tenant. Spørg IT.
  - Afprøv bagefter med en DJH-konto (virker) og hotmail-kontoen (skal afvises: «Ikke gemt: Ingen adgang»).
- **Persondata:** Google bliver databehandler. DJH skal godkende det (databehandleraftale, oplysning til eleverne), før det bruges med rigtige elever. Til at vise konceptet med egne testkonti er det fint.
- **Gratis grænser (Spark-planen):** 50.000 læsninger og 20.000 skrivninger om dagen og 1 GB data. Et forløb gemmes højst hvert 5. sekund, når der sker noget, så det rækker til mange hold.
