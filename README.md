# 3DVista tour test – 360-tur, modeller og QR-koder

Test af hele konceptet i maskinstuen ved køleracket: QR-kode → (login) → 360-turen åbner ved den rigtige komponent → hotspot åbner modellen.

## Indhold
- `site/` – det, der lægges online (Azure Static Web Apps). Bygges med `byg_test.py`.
  - `site/tur/` – den publicerede 3DVista-tur (pilot «DJH CO2 – Maskinrum»).
  - `site/co2-rack/` – modellerne (kopieres fra `360-ture/co2-rack/modeller`).
  - `site/q/<kode>/` – korte QR-adresser, der sender videre til et sted i turen.
  - `site/qr.html` – udskriftsark med QR-koderne (Ctrl+P).
  - `site/staticwebapp.config.json` – Azure-opsætning (rammer tilladt, kort cache på HTML).
- `qr-koder.csv` – én række pr. QR-kode: `kode;titel;panorama;yaw;pitch;fov;hotspot`.
  - `panorama`: panoramaets navn i 3DVista (fx `p05_anlaeg05`).
  - `yaw`/`pitch`: hvilken vej kameraet skal se (grader). Tom = panoramaets start.
  - `hotspot`: hotspottets label i 3DVista (fx `djh:h025 MT-kompressorer`). Åbner hotspottet direkte.
- `byg_test.py` – bygger `site/`.
- `.github/workflows/` – udrulning til Azure (main = live, beta = test).

## Byg og test lokalt
```
python -I byg_test.py                         # bruger 3DVista's seneste preview af pilot-turen
python -I byg_test.py "<mappe med publiceret tur>"   # efter Publish -> Web i 3DVista
cd site && python -m http.server 8820
```
Åbn http://127.0.0.1:8820/ (forside), /qr.html (QR-ark) eller fx /q/mt-kompressor/.

## Testet lokalt (02-12-2026)
- `/q/mt-kompressor/` åbner panorama p05 og kigger ned på MT-kompressorerne.
- `/q/receiver/` åbner p03 med receiveren i midten.
- `/q/mt-kompressor-model/` åbner hotspottet, og kompressor-modellen vises i turen.
- `qr.html` laver alle 10 QR-koder.

## Kendte begrænsninger
- Turen er lavet med **prøveversionen** af 3DVista (vandmærke «Created with 3DVista Virtual Tour Suite»). En licens fjerner det.
- Hotspots i turen åbner de **gamle** modelfiler, der ligger i turens egen mappe. I den rigtige tur skal linkene pege på `../co2-rack/…`, så der kun er én udgave af hver model.
- QR-koderne laves ud fra den adresse, `qr.html` åbnes fra. Lokalt peger de på 127.0.0.1 og virker ikke fra en telefon. Udskriv dem først, når siden ligger på det rigtige domæne.
