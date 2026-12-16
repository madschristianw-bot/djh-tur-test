# H2 køl

En interaktiv rundtur i køleanlægget H2 (station 4), bygget på billeder af selve anlægget og rørdiagrammet "H2 anlæg 2017".

H2 køl er en **selvstændig del af DJH 360-test-turen**. Kilden ligger i `h2-koel/`. `byg_test.py` kopierer den til `site/h2-koel/`, og forsiden linker til den. Online: `<pages-adresse>/h2-koel/`.

Test lokalt fra repoets rod med `python -m http.server 8820` og åbn http://127.0.0.1:8820/h2-koel/. Siden skal hentes via en webserver, fordi den læser `data/tour.json`.

## Indhold

| Område | Hvad |
|---|---|
| Overblik | Anlægget set forfra |
| Kølerum | Rum 1 og rum 2: luftkølere, afrimning, følere og KP 77-termostater |
| El-tavler | Regulatortavle (AK-PC 551 og 2 × AK-CC 550A), VLT og krafttavle |
| Maskinrum | Kompressor 1 (VLT), kompressor 2 og 3 (SC15), olieudskiller, oliereservoir, receiver, manometre, transmittere og pressostater |
| Rørdiagram | Alle R-numre, forklaret ved at trykke på dem |
| Modeller | Skårne undervisningsmodeller (kompressor, olieudskiller, sugeakkumulator) |
| `3d/` | 3D-modeller (three.js): kompressor, olieudskiller med oliereturnering og sugeakkumulator |
| `tavle5/` | Den interaktive styring af tavle 5 (el-diagrammer, løsning 1 og 2) |

## Sådan tilføjes eller rettes indhold

Alt indhold ligger i `data/tour.json`:

- **scener**: ét billede pr. scene med `hotspots`. `x` og `y` er procent af billedets bredde og højde.
  - `"type": "scene"` er en pil til en anden scene (`maal`).
  - `"type": "info"` åbner en komponent (`komponent`) og kan have en `note` om netop dette anlæg.
  - `"panorama": true` gør billedet til et 360-panorama, som man kan trække rundt i.
- **komponenter**: navn, betegnelse, forklaring og tjekliste.

Find koordinater ved at åbne siden med `?rediger` og klikke i billedet.

## Etaper

1. **Etape 1 (denne):** fotorundtur med hotspots, rørdiagram og komponentbeskrivelser.
2. **Etape 2 (første udgave er lavet):** 3D-animationer af kompressor, olieudskiller og sugeakkumulator ud fra tværsnitsbillederne, med snit, strømning, navne, tempo og fejlsituationer.
3. **Etape 3 (forslag):** at koble rundturen sammen med tavle 5-simuleringen, så man kan udløse fejl og se, hvor de sidder på anlægget, og en quiz pr. område.

## Sådan lærer de to projekter af hinanden

| Fra CO₂-test-turen til H2 | Fra H2 til CO₂-test-turen (forslag) |
|---|---|
| Designtokens (`--ui-*`, mørk ramme, blå accent) | Hotspots direkte i fotos: et let alternativ til 3DVista, når der ikke er 360-optagelser |
| 3D-teknikken: three.js, snitplan, klikbare dele, navne, tempo og fejlknapper (`3d/faelles.js` er bygget efter `olieudskiller-3d.html`) | Tjeklister pr. komponent ("Tjek") og typeskiltdata, der kan føres over i 2D-siderne |
| Rørfarver efter trykniveau: rød = højtryk, blå = sug, orange = væske, brun = olie | Fejlsituationer i 3D, der passer til et rigtigt anlæg på værkstedet (fx "–R31 åbner ikke") |
| Krydslink: "Sammenlign: … (CO₂-anlægget)" på komponenter, der findes i begge anlæg | QR-koder (`links/qr-koder.csv`) og opgaver (`links/opgaver.csv`) kan udvides til H2-scenerne |

Krydslinkene står i `data/tour.json` under `komponenter.<navn>.co2` og `model3d`. Stierne er relative til `site/h2-koel/` (`../3D/…` er CO₂-modellerne).
