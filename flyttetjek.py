"""Flyttetjek: passer tabellerne i links/ til en 3DVista-eksport?

Kør:  python -I flyttetjek.py                  tjekker kopien af turen i kilder/tur
      python -I flyttetjek.py "<eksportmappe>"   tjekker en ny eksport (fx den ægte tur i januar)
      python -I flyttetjek.py "<mappe>" --liste  skriver også alle panoramaer og hotspots i turen
      python -I flyttetjek.py --uden-sted          lister rørdiagrammets komponenter, der endnu ikke har et sted i turen

Tabellerne slås op gennem navnetabellen links/panoramaer.csv (test-navn -> ægte navn), præcis som byg_test.py gør.
Fejl  = noget, der ikke virker i turen (fx et panorama, der ikke findes).
Advarsel = noget, der bør ses på (fx et panorama uden punkt på kortet).
Afslutter med kode 1, hvis der er fejl.
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace')
import json, pathlib, re, sys

HER = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HER))
import byg_test as B   # samme tabel-læsning og navnetabel som byggeriet


def objekter(s):
    """Gennemgår 3DVistas script_general.js og giver hvert {…}-objekt med dets egne felter class, id, label og overlays."""
    stak, i, n = [], 0, len(s)
    while i < n:
        c = s[i]
        if c == '"':
            j = i + 1
            while j < n and s[j] != '"':
                j += 2 if s[j] == '\\' else 1
            noegle = s[i + 1:j]
            i = j + 1
            k = i
            while k < n and s[k] in ' \t\r\n': k += 1
            if k < n and s[k] == ':' and stak and stak[-1]['t'] == '{':
                f = stak[-1]
                if noegle in ('class', 'id'):
                    m = re.compile(r'\s*"((?:[^"\\]|\\.)*)"').match(s, k + 1)
                    if m: f[noegle] = json.loads('"' + m.group(1) + '"')
                elif noegle == 'data':
                    m = re.compile(r'\s*\{\s*"label"\s*:\s*"((?:[^"\\]|\\.)*)"').match(s, k + 1)
                    if m: f['label'] = json.loads('"' + m.group(1) + '"')
                elif noegle == 'overlays':
                    m = re.compile(r'\s*\[([^\]]*)\]').match(s, k + 1)
                    if m: f['overlays'] = re.findall(r'"this\.([^"]+)"', m.group(1))
            continue
        if c in '{[':
            stak.append({'t': c})
        elif c in '}]':
            if stak:
                f = stak.pop()
                if f['t'] == '{': yield f
        i += 1


def laes_tur(mappe):
    sg = mappe / 'script_general.js'
    if not sg.exists():
        sys.exit(f'Fandt ingen 3DVista-eksport (script_general.js) i {mappe}')
    s = sg.read_text(encoding='utf8', errors='ignore')
    panoramaer, overlay_navn, pano_overlays = [], {}, {}
    for f in objekter(s):
        kl = f.get('class', '')
        if kl in ('Panorama', 'HDRPanorama', 'LivePanorama') and f.get('label'):
            panoramaer.append(f['label'])
            pano_overlays[f['label']] = f.get('overlays', [])
        elif kl.endswith('Overlay') and f.get('id') and f.get('label'):
            overlay_navn[f['id']] = f['label']
    hotspots = {p: sorted({overlay_navn[o] for o in ov if o in overlay_navn}) for p, ov in pano_overlays.items()}
    # Web-vinduer (popup) med absolutte stier virker ikke på en server (se 3DVISTA_NOTER.md)
    urls = set(re.findall(r'"url"\s*:\s*"([^"]+\.html?[^"]*)"', s))
    lok = ' '.join(p.read_text(encoding='utf8', errors='ignore') for p in (mappe / 'locale').glob('*.txt')) if (mappe / 'locale').exists() else ''
    urls |= set(re.findall(r'=\s*(\S+\.html?\S*)', lok))
    absolutte = sorted(u for u in urls if re.match(r'(?i)^(file:|[a-z]:[\\/]|\\\\)', u))
    return panoramaer, hotspots, absolutte


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    mappe = pathlib.Path(args[0]) if args else B.KILDER / 'tur'
    panoramaer, hotspots, absolutte = laes_tur(mappe)
    P = set(panoramaer)
    fejl, adv = [], []

    print(f'Tur: {mappe}')
    print(f'  {len(panoramaer)} panoramaer, {sum(len(v) for v in hotspots.values())} hotspots med navn')
    if '--liste' in sys.argv:
        for p in panoramaer:
            print(f'    {p}: ' + (', '.join(hotspots.get(p, [])) or '(ingen hotspots med navn)'))

    # navnetabellen
    navne = B.navne()
    for t, (a, d) in navne.items():
        if a not in P:
            fejl.append(f'panoramaer.csv: «{t}» peger på «{a}», som ikke findes i turen' + ('' if a != t else ' (udfyld kolonnen «aegte»)'))
    oversat_til = {a for a, _ in navne.values()}
    for p in panoramaer:
        if navne and p not in oversat_til:
            adv.append(f'panoramaer.csv: turens panorama «{p}» bruges ikke af nogen række (nyt panorama?)')

    # qr-koder
    qr = B.tabel('qr-koder.csv')
    koder = set()
    for r in qr:
        k, p, h = (r.get('kode') or '').strip(), (r.get('panorama') or '').strip(), (r.get('hotspot') or '').strip()
        koder.add(k)
        if p not in P: fejl.append(f'qr-koder.csv «{k}»: panoramaet «{p}» findes ikke')
        elif h and h not in hotspots.get(p, []): fejl.append(f'qr-koder.csv «{k}»: hotspottet «{h}» findes ikke i {p}')

    # plantegning
    paa_kortet = set()
    for r in B.tabel('plantegning.csv'):
        p, k = (r.get('panorama') or '').strip(), (r.get('kode') or '').strip()
        if p not in P: fejl.append(f'plantegning.csv «{r.get("navn", "").strip()}»: panoramaet «{p}» findes ikke')
        if k and k not in koder: fejl.append(f'plantegning.csv «{r.get("navn", "").strip()}»: koden «{k}» står ikke i qr-koder.csv')
        if not k: paa_kortet.add(p)
    for p in panoramaer:
        if p not in paa_kortet: adv.append(f'plantegning.csv: panoramaet «{p}» har intet punkt på kortet')

    # opgaver
    kladder = {}
    for r in B.tabel('opgaver.csv'):
        o, p, k = (r.get('opgave') or '').strip(), (r.get('panorama') or '').strip(), (r.get('kode') or '').strip()
        kladde = (r.get('status') or '').strip().lower() == 'kladde'
        if p and p not in P: fejl.append(f'opgaver.csv «{o}»: panoramaet «{p}» findes ikke')
        if k and k not in koder: fejl.append(f'opgaver.csv «{o}»: koden «{k}» står ikke i qr-koder.csv')
        if not k and not p:
            if kladde: kladder[o] = kladder.get(o, 0) + 1
            else: fejl.append(f'opgaver.csv «{o}»: et trin har hverken kode eller panorama')
    for o, n in kladder.items(): print(f'  info: opgaven «{o}» er en kladde (vises ikke) – {n} trin mangler et sted')

    # gå-pile (normalt tom: pile laves i 3DVista)
    for r in B.tabel('gaa-pile.csv'):
        for kol in ('fra', 'til'):
            p = (r.get(kol) or '').strip()
            if p and p not in P: fejl.append(f'gaa-pile.csv: «{p}» ({kol}) findes ikke')

    # rørdiagram -> tur
    rd = B.SITE / '2D' / 'roerdiagram.html'
    rd_ids = set(re.findall(r'\{"id":"([^"]+)","t":"', rd.read_text(encoding='utf8'))) if rd.exists() else set()
    for r in B.tabel('rordiagram-til-tur.csv'):
        c, k = (r.get('komponent') or '').strip(), (r.get('qr-kode') or '').strip()
        if k not in koder: fejl.append(f'rordiagram-til-tur.csv «{c}»: koden «{k}» står ikke i qr-koder.csv')
        if rd_ids and c not in rd_ids: fejl.append(f'rordiagram-til-tur.csv: komponenten «{c}» findes ikke i rørdiagrammet')

    if '--uden-sted' in sys.argv and rd_ids:
        t = rd.read_text(encoding='utf8'); i = t.find('DESC={'); j = t.find('};', i)
        desc = dict(re.findall(r"'([^']+)':'((?:[^'\\]|\\.)*)'", t[i:j])) if i >= 0 else {}
        har = {(r.get('komponent') or '').strip() for r in B.tabel('rordiagram-til-tur.csv')}
        mangler = [c for c in dict.fromkeys(re.findall(r'\{"id":"([^"]+)","t":"', t)) if c not in har]
        print(f'\n  {len(mangler)} komponenter i rørdiagrammet har intet sted i turen (lav dem med «Nyt stå-sted» i tur/index.htm?ret=1):')
        for c in mangler:
            print(f'    {c:9} {desc.get(c, "")[:90]}')

    # web-vinduer og broen
    for u in absolutte: fejl.append(f'turen: web-vindue med absolut sti «{u}» (skal være relativ, fx kompressor.html)')
    if not (mappe / 'index.htm').exists(): fejl.append('turen: index.htm mangler')
    if not (HER / 'lag' / 'djh-bro.js').exists(): fejl.append('lag/djh-bro.js (broen til 3DVista) mangler')

    # Mangler navnetabellen nye navne, giver det følgefejl i alle tabeller. Vis så kun det, der skal udfyldes.
    mangler = [t for t, (a, _) in navne.items() if a not in P]
    if mangler:
        savnet = {navne[t][0] for t in mangler}
        foelge = [x for x in fejl if not x.startswith('panoramaer.csv') and any(f'«{a}» findes ikke' in x for a in savnet)]
        andre = [x for x in fejl if x not in foelge and not x.startswith('panoramaer.csv')]
        nye = sorted((p for p in panoramaer if p not in oversat_til), key=lambda p: [int(x) if x.isdigit() else x.lower() for x in re.split(r"(\d+)", p)])
        print(f'\n  Navnetabellen links/panoramaer.csv mangler {len(mangler)} af {len(navne)} navne. Udfyld kolonnen «aegte» (trin 5):')
        for t in mangler: print(f'    {t:24} -> ?')
        if nye:
            print('\n  Panoramaer i den nye tur, som endnu ikke står i tabellen (kopiér navnene præcist):')
            for p in nye: print(f'    {p}')
        if foelge: print(f'\n  ({len(foelge)} følgefejl i qr-koder, kort og opgaver er skjult. De forsvinder, når navnetabellen er udfyldt.)')
        for x in andre: print('  FEJL:     ' + x)
        print(f'\n{len(mangler) + len(andre)} fejl. Udfyld navnetabellen, og kør flyttetjek igen.')
        sys.exit(1)

    print()
    for a in adv: print('  advarsel: ' + a)
    for f in fejl: print('  FEJL:     ' + f)
    print(f'\n{len(fejl)} fejl, {len(adv)} advarsler.' + ('  Klar til byg_test.py.' if not fejl else ''))
    sys.exit(1 if fejl else 0)


if __name__ == '__main__':
    main()
