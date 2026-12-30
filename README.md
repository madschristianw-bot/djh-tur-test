# 3DVista tour test – maskinstuen ved køleracket

Test af hele konceptet: **QR-kode eller rørdiagram → 360-turen ved komponenten → hotspot → 2D-model → knap → 3D-model.**

## Mapper
```
3Dvista tour test/
├─ links/                 ← ALLE HENVISNINGER (tabeller, åbnes i Excel) – se «LÆS MIG.txt»
│   ├─ qr-koder.csv           QR-kode → sted i turen
│   ├─ 2d-3d.csv              2D-side → knap til 3D-model
│   ├─ rordiagram-til-tur.csv komponent i rørdiagrammet → sted i turen
│   ├─ plantegning.csv        punkterne på plantegningen (navn og placering)
│   ├─ gaa-pile.csv           egne gå-pile i turen (fra punkt → til punkt, retning)
│   ├─ opgaver.csv            opgaveboksen: én linje pr. trin
│   └─ ai-maerke.csv          mærket «Lavet med AI»: hvad der er AI, og hvad der er ægte, side for side
├─ kilder/                ← det, siden bygges af, og som ikke laves her
│   ├─ tur/                   kopi af 3DVista-turen (bygges fra – kræver ikke 3DVista)
│   └─ plantegning-videncenter.jpg  plantegningen fra videncentrets tur
├─ site/                  ← det, der lægges online (bygges – ret ikke her)
│   ├─ tur/                   3DVista-turen
│   ├─ 2D/                    2D-modellerne og rørdiagrammet
│   ├─ 3D/                    3D-modellerne og lærervejledningen
│   ├─ qr/                    QR-adresser (qr/<kode>/) og udskriftsark (qr/index.html)
│   └─ index.html             forside
├─ byg_test.py            ← bygger site/ ud fra modellerne, turen og links/
├─ ai_maerke.py           ← sætter AI-mærket på siderne (byg_test.py kører den til sidst)
├─ azure/                ← login med skolekonto via Azure: konto.js, lærerside, opsætning, mock-server
├─ api/                  ← API til Azure (Python): gemmer forløb, lærerens holdoversigt
├─ AZURE_OPSAETNING.md   ← sådan sættes login op i Azure
└─ .github/workflows/     ← udrulning til GitHub Pages (pages.yml)
```

## Sådan bruges det
1. Ret en tabel i `links/` (eller modellerne i `360-ture/…/kilde/`).
2. Kør `python -I byg_test.py`. Den bygger fra kopien af turen i `kilder/tur` og kræver ikke 3DVista.
   Har du lavet en ny tur i 3DVista, så kør `python -I byg_test.py "<mappe med eksporteret tur>"`. Så bliver den ny kopi.
3. Test lokalt: `cd site` og `python -m http.server 8820`, åbn http://127.0.0.1:8820/
4. Læg op: commit og push til `main` – GitHub Pages opdateres efter et par minutter.

## Testet lokalt (02-12-2026)
- QR `qr/mt-kompressor/` åbner p05 og kigger ned på MT-kompressorerne. `qr/receiver/` åbner p03 med receiveren centreret.
- QR `qr/mt-kompressor-model/` åbner hotspottet. Turen viser den **nyeste** 2D-side (fra `2D/`) med en orange knap «Åbn kompressoren i 3D →», og 3D-modellen åbner i turen med en knap tilbage til 2D.
- I rørdiagrammet giver B-612A knappen «Se den i 360-turen →», der åbner turen ved receiveren.
- `qr/index.html` laver alle 10 QR-koder.
- **Plantegning og rørdiagram i turen** (02-12-2026): nederst til venstre i turen ligger et lille kort med to faner, «Plantegning» og «Rørdiagram». På plantegningen er turens fem punkter i maskinrummet. Klik på et punkt, så flytter turen dig derhen. Punktet, hvor du står, er lyserødt, og en kegle viser, hvilken vej du kigger. I rørdiagrammet ligger rørdiagrammet. Klik på kortet, så bliver det stort. Klik på en komponent, så flytter turen dig derhen uden at genindlæse. Testet: E-121 åbner MT-kompressorerne (p05), og B-612A åbner receiveren (p03). Komponenter med et sted i turen lyser lyserødt, og de komponenter, du står ved, lyser kraftigere. «−» gør kortet til en lille knap. Hvilke komponenter der fører hvorhen, står i `links/rordiagram-til-tur.csv`, og stederne står i `links/qr-koder.csv`.

## Kendte begrænsninger
- Turen er fra 3DVistas **prøveversion** (vandmærke).
- QR-koderne laves ud fra den adresse, arket åbnes fra. Lokalt peger de på 127.0.0.1 og kan ikke scannes fra telefon. Udskriv dem fra det rigtige domæne.
- Højtryksventilen er ikke koblet til rørdiagrammet endnu: dens navn i rørdiagrammet er ikke sikkert. Tilføj en linje i `links/rordiagram-til-tur.csv`, når det er afklaret. Bypass-ventilen er koblet til V-630 og bør tjekkes.
- **Plantegningen** kommer fra videncentrets 360-tur: kortet «DJHOversigt» på videnscenterhaandvaerk.dk/djhco2. Det er gemt i `kilder/plantegning-videncenter.jpg`. Her er maskinrumspunktet = anlaeg01a = testturens p01. De andre punkters placering er skønnet ud fra turens egne afstande og retninger mellem panoramaerne. Ret dem i `links/plantegning.csv`. Slet filen, så regnes de ud igen.
- **Egne gå-pile** (`links/gaa-pile.csv`): en linje pr. pil: fra-panorama, til-panorama, yaw (vandret retning, -180…180) og pitch (lodret, negativ = ned mod gulvet) samt en tekst, der vises, når man peger på pilen. Pilene bruger 3DVistas eget pil-billede og den samme størrelse (9°). Pilen ligger fladt på kuglen og vises i perspektiv ligesom 3DVistas, og den er testet oven på h004. Når turen åbner et vindue (2D-model m.m.), skjules pile, opgaveboks og kort. Pilotturen har allerede 3DVista-pile mellem alle fem punkter, så der er kun én demo-pil (indgang → kompressorerne). Find yaw/pitch ved at stille dig, så det sted er midt i billedet, og tryk «u» i turen. Så kopierer 3DVista adressen med yaw og pitch.
- **Opgaveboks** (`links/opgaver.csv`): magenta boks øverst til højre. Hvert trin er løst, når man står i det rigtige panorama og kigger mod stedet (inden for «margin» grader, standard 25). Står yaw tom, er det nok at stå i panoramaet. Efter hvert trin vises teksten fra «efter» (spørgsmål eller fakta). «Vis vej» flytter én derhen. En løst opgave gemmes i browseren under samme nøgle som «Dagens runde» (`djh360:co2-rack`). Første opgave: m01 «Find vej i maskinrummet» (5 trin).
