"""Bygger testsiden i site/ med en mappe pr. slags indhold:

  site/tur/   3DVista-turen (pilot «DJH CO2 – Maskinrum»)
  site/2D/    2D-modellerne og rørdiagrammet
  site/3D/    3D-modellerne og lærervejledningen
  site/qr/    korte QR-adresser (qr/<kode>/) og udskriftsarket (qr/index.html)

Alle henvisninger styres af tabellerne i links/ (se «links/LÆS MIG.txt»).

Kør:  python -I byg_test.py                 bygger fra kopien af turen i kilder/tur (kræver ikke 3DVista)
      python -I byg_test.py "<mappe>"      bruger en ny 3DVista-eksport og gemmer den som ny kopi i kilder/tur
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace')
import csv, html, json, math, os, pathlib, re, shutil, subprocess, sys, urllib.parse, datetime

HER = pathlib.Path(__file__).resolve().parent
ROD = HER.parent / '360-ture'
MODELLER = ROD / 'co2-rack' / 'modeller'
LINKS = HER / 'links'
SITE = HER / 'site'
KILDER = HER / 'kilder'
STD_TUR = pathlib.Path(os.environ.get('APPDATA', '')) / 'tdv.show' / 'Local Store' / '1F1FF2F0-16B9-C2B4-41B1-5EFEDFF073C0' / 'export'

def laes_csv(f):
    """UTF-8 (også «CSV UTF-8» fra Excel). Gemmer Excel som almindelig «CSV (semikolonsepareret)», er filen i Windows-tegnsæt."""
    b = f.read_bytes()
    try: return b.decode('utf-8-sig')
    except UnicodeDecodeError: return b.decode('cp1252')

def tabel(navn, oversaet=True):
    f = LINKS / navn
    rows = list(csv.DictReader(laes_csv(f).splitlines(), delimiter=';')) if f.exists() else []
    if oversaet and navn in OVERSAET:
        for r in rows:
            oversaet_raekke(r, *OVERSAET[navn])
    return rows

# ── navnetabellen (links/panoramaer.csv): test-turens panoramanavne -> den ægte turs navne ──
# Alle tabeller skriver test-turens navne. Når den ægte tur kommer, udfyldes kolonnen «aegte» (og evt. «drej»,
# hvis billedet er drejet: ny yaw = gammel yaw + drej). Så passer alle steder uden at rette i de andre tabeller.
OVERSAET = {                                   # tabel: (panorama-kolonner, yaw-kolonne, kort-retning-kolonne)
    'qr-koder.csv':    (('panorama',), 'yaw', None),
    'plantegning.csv': (('panorama',), None, 'retning'),
    'opgaver.csv':     (('panorama',), 'yaw', None),
    'gaa-pile.csv':    (('fra', 'til'), 'yaw', None),
}
_NAVNE = None
def navne():
    global _NAVNE
    if _NAVNE is None:
        _NAVNE = {}
        for r in tabel('panoramaer.csv', oversaet=False):
            t = (r.get('test') or '').strip()
            if t:
                _NAVNE[t] = ((r.get('aegte') or '').strip() or t, float((r.get('drej') or '0').strip().replace(',', '.') or 0))
    return _NAVNE

def oversaet_raekke(r, kolonner, yawk, retk):
    n = navne()
    if not n: return
    foer = (r.get(kolonner[0]) or '').strip()
    for k in kolonner:
        v = (r.get(k) or '').strip()
        if v in n: r[k] = n[v][0]
    drej = n.get(foer, (None, 0))[1]
    if drej:
        if yawk and (r.get(yawk) or '').strip():
            r[yawk] = f"{(float(r[yawk].replace(',', '.')) + drej + 180) % 360 - 180:g}"
        if retk and (r.get(retk) or '').strip():
            r[retk] = f"{(float(r[retk].replace(',', '.')) - drej) % 360:g}"

def titel(f):
    m = re.search(r'<title>(.*?)</title>', f.read_text(encoding='utf8', errors='ignore'), re.S)
    return html.unescape(m.group(1).strip()) if m else f.stem

def ny(mappe):
    d = SITE / mappe
    if d.exists():
        shutil.rmtree(d)
    d.mkdir(parents=True)
    return d

def omdiriger(til, tekst):
    return (f'<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
            f'<title>{html.escape(tekst)}</title><meta http-equiv="refresh" content="0; url={html.escape(til)}">'
            f'<script>location.replace({json.dumps(til)}+location.search+location.hash);</script></head>'
            f'<body style="font:16px system-ui,sans-serif;padding:24px">Åbner … <a href="{html.escape(til)}">{html.escape(tekst)}</a></body></html>\n')

def fart_3d(d3):
    """3D-siderne har hver deres kopi af three.js (ca. 630 KB). På hjemmesiden deles én kopi (3D/lib/), så browseren kun henter den én gang.
    Kildefilerne i modeller/ forbliver selvstændige (de virker også uden server)."""
    import hashlib
    lib = d3 / 'lib'
    for p in d3.glob('*.html'):
        t = p.read_text(encoding='utf8')
        def ud(m):
            navn, kode = m.group(1), m.group(2)
            fil = f'{pathlib.Path(navn).stem}-{hashlib.sha1(kode.encode("utf8")).hexdigest()[:8]}.js'   # versionen står i navnet
            lib.mkdir(exist_ok=True)
            if not (lib / fil).exists(): (lib / fil).write_text(kode, encoding='utf8')
            return f'<script src="lib/{fil}" data-vendor="{navn}"></script>'
        t2 = re.sub(r'<script data-vendor="([^"]+)">(.*?)</script>', ud, t, flags=re.S)
        if t2 != t: p.write_text(t2, encoding='utf8')


def main():
    # turen: kilder/tur er kopien, der bygges fra. En ny eksport (mappe som argument) erstatter kopien.
    kopi = KILDER / 'tur'
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    ny_tur = pathlib.Path(args[0]) if args else (None if (kopi / 'index.htm').exists() else STD_TUR)
    if ny_tur is not None:
        if not (ny_tur / 'index.htm').exists():
            sys.exit(f'Fandt ingen 3DVista-tur (index.htm) i {ny_tur}')
        if ny_tur.resolve() != kopi.resolve():
            if kopi.exists(): shutil.rmtree(kopi)
            shutil.copytree(ny_tur, kopi)
            print(f'  tur: gemte ny kopi i kilder/tur (fra {ny_tur})')
    tur = kopi
    subprocess.run([sys.executable, '-I', str(ROD / '_scripts' / 'byg_modeller.py')], check=True, stdout=subprocess.DEVNULL)
    SITE.mkdir(exist_ok=True)
    for gammel in ('co2-rack', 'q'):                      # mapper fra den første udgave
        if (SITE / gammel).exists(): shutil.rmtree(SITE / gammel)
    if (SITE / 'qr.html').exists(): (SITE / 'qr.html').unlink()

    # ── 2D og 3D ──
    d2, d3 = ny('2D'), ny('3D')
    filer = [p for p in MODELLER.iterdir() if p.suffix.lower() in ('.html', '.jpg', '.png')]
    er3d = lambda p: p.name.endswith('-3d.html') or p.name.endswith('-laerer.html')
    for p in filer:
        shutil.copy2(p, (d3 if er3d(p) else d2) / p.name)
    if (MODELLER / 'fotos').is_dir():                      # nærbilleder til fotos.html
        shutil.copytree(MODELLER / 'fotos', d2 / 'fotos')
    navne2d = {p.name for p in d2.iterdir()}
    navne3d = {p.name for p in d3.iterdir()}
    # 3D-sidernes links til 2D-sider peger nu ind i 2D-mappen
    for p in d3.glob('*.html'):
        t = p.read_text(encoding='utf8')
        t = re.sub(r'href="([\w\-]+\.html)"', lambda m: f'href="../2D/{m.group(1)}"' if m.group(1) in navne2d else m.group(0), t)
        p.write_text(t, encoding='utf8')
    fart_3d(d3)
    # ── grafik/: tillæg, der forbedrer billedet af 6CTEU-50LK i kompressor-3d.html (kilden i modeller/ røres ikke) ──
    gfx, k3 = HER / 'grafik' / 'kompressor-grafik.js', d3 / 'kompressor-3d.html'
    if gfx.exists() and k3.exists():
        (d3 / 'lib').mkdir(exist_ok=True)
        shutil.copy2(gfx, d3 / 'lib' / gfx.name); shutil.copy2(HER / 'grafik' / 'gods6.js', d3 / 'lib' / 'gods6.js'); shutil.copy2(HER / 'grafik' / 'lys6.js', d3 / 'lib' / 'lys6.js')     # støbegodset og dets bagte lys (bygges med grafik/gods6.py og lys6.py)
        import importlib.util
        sp = importlib.util.spec_from_file_location('ret_model', HER / 'grafik' / 'ret_model.py'); rm = importlib.util.module_from_spec(sp); sp.loader.exec_module(rm)
        rm.ret(k3)                                     # faglige rettelser inde i animationen
        t, m = k3.read_text(encoding='utf8'), '<script id="djh-skal-js">'
        if t.count(m) == 1 and gfx.name not in t:
            k3.write_text(t.replace(m, f'<script src="lib/{gfx.name}"></script>\n{m}'), encoding='utf8')
        elif gfx.name not in t:
            print('  OBS: grafik-tillægget blev ikke sat ind (fandt ikke djh-skal-js i kompressor-3d.html)')
        # kontrolpanelet (grafik/kompressor-panel.js) og de tilhørende ord i lærervejledningen
        pnl, t = HER / 'grafik' / 'kompressor-panel.js', k3.read_text(encoding='utf8')
        if pnl.exists():
            shutil.copy2(pnl, d3 / 'lib' / pnl.name); g = f'<script src="lib/{gfx.name}"></script>'
            if pnl.name not in t and t.count(g) == 1: k3.write_text(t.replace(g, g + f'\n<script src="lib/{pnl.name}"></script>'), encoding='utf8')
            if (d3 / 'kompressor-laerer.html').exists(): rm.ret_laerer(d3 / 'kompressor-laerer.html')
    # ── spil/: prototypen «Maskinrummet» (3D, gå rundt) bruger det fælles three.js fra 3D/lib ──
    ds = SITE / 'spil'
    if ds.exists(): shutil.rmtree(ds)
    three = sorted((d3 / 'lib').glob('three.min-*.js'))
    if (HER / 'spil').exists() and three:
        ds.mkdir()
        if (HER / 'spil' / 'tekstur').exists(): shutil.copytree(HER / 'spil' / 'tekstur', ds / 'tekstur')
        foto = spil_fotos(tur, ds / 'foto')
        for p in (HER / 'spil').glob('*.html'):
            (ds / p.name).write_text(p.read_text(encoding='utf8').replace('__THREE__', '../3D/lib/' + three[0].name)
                                     .replace('__FOTO__', json.dumps(foto, ensure_ascii=False)), encoding='utf8')
    # 2D-siderne får en knap til deres 3D-model (links/2d-3d.csv)
    n3 = 0
    for r in tabel('2d-3d.csv'):
        f2, f3 = d2 / r['2d-side'].strip(), r['3d-model'].strip()
        if not f2.exists() or f3 not in navne3d:
            print(f'  2d-3d: springer over {r}'); continue
        t = f2.read_text(encoding='utf8')
        knap = f'<a class="tred" href="../3D/{f3}" style="display:inline-flex;align-items:center;min-height:40px;padding:6px 12px;border-radius:8px;background:#E58A00;color:#14202B;font-weight:700;text-decoration:none">{html.escape(r.get("knaptekst") or "Åbn i 3D")} →</a>'
        t2 = re.sub(r'(<div class="tools">\s*<a class="back"[^>]*>[^<]*</a>)', lambda m: m.group(1) + '\n    ' + knap, t, count=1)
        if t2 == t:
            print(f'  2d-3d: fandt ingen knaplinje i {f2.name}'); continue
        f2.write_text(t2, encoding='utf8'); n3 += 1

    # ── QR-koder ──
    dq = ny('qr')
    koder = []
    hashes = {}                                            # kode -> '#media-name=…' (bruges af plantegningen i turen)
    for r in tabel('qr-koder.csv'):
        kode = (r.get('kode') or '').strip()
        if not re.fullmatch(r'[a-z0-9\-]+', kode):
            print(f'  qr: ugyldig kode {kode!r}'); continue
        dele = ['media-name=' + urllib.parse.quote(r['panorama'].strip())]
        for k in ('yaw', 'pitch', 'fov'):
            if (r.get(k) or '').strip():
                dele.append(f'{k}={float(r[k].replace(",", ".")):g}')
        if (r.get('hotspot') or '').strip():
            dele.append('trigger-overlay-name=' + urllib.parse.quote(r['hotspot'].strip()))
        hashes[kode] = '#' + '&'.join(d for d in dele if not d.startswith('trigger-overlay-name='))
        (dq / kode).mkdir()
        (dq / kode / 'index.html').write_text(omdiriger('../../tur/index.htm#' + '&'.join(dele), r.get('titel', kode)), encoding='utf8')
        koder.append({'kode': kode, 'titel': (r.get('titel') or kode).strip()})
    (dq / 'index.html').write_text(QR_ARK.replace('__KODER__', json.dumps(koder, ensure_ascii=False)), encoding='utf8')

    # ── rørdiagrammet: «Se i 360-turen»-knap pr. komponent (links/rordiagram-til-tur.csv) ──
    gyldige = {k['kode'] for k in koder}
    tur_map = {r['komponent'].strip(): r['qr-kode'].strip() for r in tabel('rordiagram-til-tur.csv') if r.get('qr-kode', '').strip() in gyldige}
    rd = d2 / 'roerdiagram.html'
    if rd.exists():
        t = rd.read_text(encoding='utf8')
        a = "(c.k?'<a class=\"open\" href=\"'+MODEL[c.k][1]+'\">Åbn '+MODEL[c.k][0].toLowerCase()+' →</a>':'');"
        if a in t:
            t = t.replace(a, a[:-1] + "+(TURLINK[c.id]?'<a class=\"open\" target=\"_top\" href=\"../qr/'+TURLINK[c.id]+'/\">Se den i 360-turen →</a>':'');")
            t = t.replace('var MODEL={', 'var TURLINK=' + json.dumps(tur_map, ensure_ascii=False) + ';   /* fra links/rordiagram-til-tur.csv */\nvar MODEL={', 1)
            t = t.replace('</body>', PLAN_RD + '</body>', 1) if '</body>' in t else t + PLAN_RD
            rd.write_text(t, encoding='utf8')
        else:
            print('  rørdiagram: fandt ikke stedet til tur-knappen')

    # ── turen: dens egne kopier af 2D-siderne erstattes af henvisninger til 2D-mappen (så turen altid viser nyeste udgave) ──
    dt = SITE / 'tur'
    if dt.exists(): shutil.rmtree(dt)
    # VR-controllernes 3D-modeller (ca. 13 MB) bruges kun med VR-briller. Computer først: udelades, medmindre --med-vr
    shutil.copytree(tur, dt, ignore=None if '--med-vr' in sys.argv else shutil.ignore_patterns('webxr-input-profiles'))
    npl = plantegning(tur, d2, tabel('qr-koder.csv'))
    ix = dt / 'index.htm'
    ti = ix.read_text(encoding='utf8')
    titler = {r['kode'].strip(): (r.get('titel') or r['kode']).strip() for r in tabel('qr-koder.csv') if r.get('kode', '').strip() in hashes}
    shutil.copy2(HER / 'lag' / 'djh-bro.js', dt / 'djh-bro.js')     # broen til 3DVista: indlæses før kort, opgaver og login
    ti = ti.replace('</body>', '<script src="djh-bro.js"></script>\n</body>', 1)
    ti = ti.replace('</body>', PLAN_TUR.replace('__HASH__', json.dumps(hashes, ensure_ascii=False)).replace('__TITLER__', json.dumps(titler, ensure_ascii=False)) + '</body>', 1)
    ti = ti.replace('</body>', qr_raekke(d2, tur_map, hashes) + '</body>', 1)   # «Nyt stå-sted» i ret-tilstand (?ret=1)
    pile, opg = gaa_pile(), opgaver()
    opgjson = json.dumps({o['id']: {'titel': o['titel'], 'trin': len(o['trin'])} for o in opg}, ensure_ascii=False)
    # lærersiden får også spørgsmålene (til oversigten over forkerte svar)
    laerjson = json.dumps({o['id']: {'titel': o['titel'], 'trin': len(o['trin']), 'maerke': o['maerke'],
                                     'spm': [{'i': i, 'h': s['h'], 'q': s['spm'], 'svar': s['svar'], 'forkerte': s['forkerte']} for i, s in enumerate(o['trin']) if s.get('h')]}
                           for o in opg}, ensure_ascii=False)
    mf = d2 / 'mit-forloeb.html'                          # «Mit forløb» får opgavernes titler og antal trin
    if mf.exists():
        mf.write_text(mf.read_text(encoding='utf8').replace('/*OPGAVER*/{}', opgjson), encoding='utf8')
    # ── login med skolekonto (azure/ og firebase/): login-script og lærerside. Uden Azure eller Firebase gør konto.js ingenting ──
    AZ, FB = HER / 'azure', HER / 'firebase'
    shutil.copy2(AZ / 'staticwebapp.config.json', SITE / 'staticwebapp.config.json')
    shutil.copy2(AZ / 'konto.js', SITE / 'konto.js')
    fbcfg = FB / 'config.json'                            # Firebase-projektets web-opsætning (ikke hemmelig). Findes den, bruges Firebase
    if fbcfg.exists():
        cfg = json.loads(fbcfg.read_text(encoding='utf8'))
        (SITE / 'konto-firebase.js').write_text((FB / 'konto-firebase.js').read_text(encoding='utf8').replace('__FIREBASE_CONFIG__', json.dumps(cfg, ensure_ascii=False)), encoding='utf8')
    elif (SITE / 'konto-firebase.js').exists():
        (SITE / 'konto-firebase.js').unlink()
    def konto_scripts(op):                                # relative stier, så det virker både på GitHub Pages og Azure
        return (f'<script src="{op}konto-firebase.js" defer></script>\n' if fbcfg.exists() else '') + f'<script src="{op}konto.js" defer></script>\n'
    (SITE / 'laerer').mkdir(exist_ok=True)
    (SITE / 'laerer' / 'index.html').write_text((AZ / 'laerer.html').read_text(encoding='utf8').replace('/*OPGAVER*/{}', laerjson).replace('<!--KONTO-->', konto_scripts('../')), encoding='utf8')
    for side in ('mit-forloeb.html', 'fotoquiz.html', 'mission.html'):
        f = d2 / side
        if f.exists() and 'konto.js" defer' not in (s := f.read_text(encoding='utf8')):
            f.write_text(s.replace('</body>', konto_scripts('../') + '</body>', 1), encoding='utf8')
    pilbillede = find_pilbillede(tur)
    ti = ti.replace('</body>', LAG_TUR.replace('__PILE__', json.dumps(pile, ensure_ascii=False)).replace('__OPG__', json.dumps(opg, ensure_ascii=False)).replace('__PILBILLEDE__', json.dumps(pilbillede, ensure_ascii=False)) + '</body>', 1)
    ti = ti.replace('</body>', konto_scripts('../') + '</body>', 1)
    ix.write_text(ti, encoding='utf8')
    nstub = 0
    for p in dt.glob('*.html'):
        if p.name in navne2d:
            p.write_text(omdiriger('../2D/' + p.name, titel(d2 / p.name)), encoding='utf8'); nstub += 1
    # 2D-sider, som turen henviser til, men som 3DVista ikke kopierede med (fx info-NN.html): også henvisninger
    lok = ' '.join(f.read_text(encoding='utf8', errors='ignore') for f in (dt / 'locale').glob('*.txt'))
    for navn in sorted(set(re.findall(r'([A-Za-z0-9_-]+\.html)', lok))):
        if navn in navne2d and not (dt / navn).exists():
            (dt / navn).write_text(omdiriger('../2D/' + navn, titel(d2 / navn)), encoding='utf8'); nstub += 1
    # billeder i turens rod, som kun turens gamle 2D-kopier brugte (fx roerdiagram.jpg): fjernes
    tekst = ' '.join(f.read_text(encoding='utf8', errors='ignore') for f in list(dt.glob('*.htm*')) + list(dt.glob('*.js')) + list((dt / 'locale').glob('*.txt')))
    for f in list(dt.glob('*.jpg')) + list(dt.glob('*.png')):
        if f.name not in tekst: f.unlink()

    # ── H2 køl: selvstændig del af test-turen (kilde i h2-koel/, samme designtokens og 3D-teknik) ──
    if (HER / 'h2-koel').is_dir():
        dh = SITE / 'h2-koel'
        if dh.exists(): shutil.rmtree(dh)
        shutil.copytree(HER / 'h2-koel', dh, ignore=shutil.ignore_patterns('README.md'))

    # ── forside ──
    def liste(mappe, ps):
        return ''.join(f'<li><a href="{mappe}/{p.name}">{html.escape(titel(p))}</a></li>' for p in sorted(ps) if p.suffix == '.html')
    (SITE / 'index.html').write_text(f'''<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DJH 360-tur og modeller</title>
<style>body{{margin:0;font:16px/1.5 "Segoe UI",system-ui,sans-serif;color:#14202B;background:#f4f7f9}} main{{max-width:860px;margin:0 auto;padding:24px 16px 40px}}
h1{{font-size:26px;margin:0 0 4px}} h2{{font-size:19px;margin:24px 0 4px}} ul{{margin:0;padding-left:20px}} a{{color:#1F5FA8}} .stor{{font-size:18px;font-weight:600}} .kilde{{font-size:13px;color:#5C6E7E;margin-top:28px}}</style></head>
<body><main><h1>DJH 360-tur og modeller</h1><p>Test af maskinstuen ved køleracket.</p>
<p class="stor"><a href="tur/index.htm">▶ Start 360-turen</a> · <a href="2D/roerdiagram.html">Rørdiagrammet</a> · <a href="qr/">QR-koder til udskrift</a></p>
<p class="stor"><a href="h2-koel/">❄ H2 køl – rundtur i køleanlægget (station 4)</a></p>
<p><a href="spil/maskinrum.html">🎮 Maskinrummet – gå rundt og find fejlen</a> (prototype)</p>
<h2>3D-modeller</h2><ul>{liste("3D", d3.iterdir())}</ul>
<h2>2D-modeller</h2><ul>{liste("2D", d2.iterdir())}</ul>
<p class="kilde">Bygget {datetime.date.today().strftime("%d-%m-%Y")}.</p></main></body></html>
''', encoding='utf8')

    # ── AI-mærket på alle sider (links/ai-maerke.csv). Til sidst, så forsiden, turen, spillet og H2 køl også er med ──
    am = subprocess.run([sys.executable, '-I', str(HER / 'ai_maerke.py')], capture_output=True, text=True, encoding='utf-8', errors='replace')
    print((am.stdout or am.stderr).strip())

    mb = sum(f.stat().st_size for f in SITE.rglob('*') if f.is_file()) / 1e6
    print(f'2D: {len(navne2d)} filer ({n3} med 3D-knap) · 3D: {len(navne3d)} filer · QR: {len(koder)} koder · rørdiagram til tur: {len(tur_map)} komponenter')
    print(f'tur: {sum(1 for _ in dt.rglob("*") if _.is_file())} filer, {nstub} 2D-sider henviser til 2D-mappen')
    print(f'plantegning: {npl} punkter (links/plantegning.csv) · gå-pile: {len(pile)} (links/gaa-pile.csv) · opgaver: {len(opg)} (links/opgaver.csv)')
    if (SITE / 'spil' / 'foto').exists(): print(f"spil: {len(list((SITE / 'spil' / 'foto').iterdir()))} rigtige fotos i maskinrummet")
    print(f'site i alt: {mb:.0f} MB -> {SITE}')
    # flyttetjek til sidst: bygget lykkes også med fejl i tabellerne, men så virker noget ikke i turen
    tj = subprocess.run([sys.executable, '-I', str(HER / 'flyttetjek.py'), str(tur)], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if tj.returncode:
        print('  OBS: flyttetjek fandt fejl (' + (tj.stdout.strip().splitlines() or ['?'])[-1] + '). Kør:  python -I flyttetjek.py')

# ── plantegningen: videncentrets kort (kilder/plantegning-videncenter.jpg) med turens panoramaer som punkter ──
# Punkternes placering står i links/plantegning.csv. Findes den ikke, regnes den ud fra turens egne afstande og
# retninger mellem panoramaerne (3DVista «adjacentPanoramas»), forankret ved p01 = videncentrets maskinrumspunkt.
PLAN_ANKER = (882 * 2048 / 3000, 293 * 2048 / 3000)   # anlaeg01a på videncentrets kort, omregnet til billedets 2048 px
PLAN_PX_PR_M = 19                                      # skønnet: maskinrummet er ca. 8 m på kortet

def beregn_punkter(tur):
    s = (tur / 'script_general.js').read_text(encoding='utf8', errors='ignore')
    pan = {}
    for m in re.finditer(r'"adjacentPanoramas":(\[.*?\]),"data":\{"label":"([^"]+)"\}', s):
        pid = re.findall(r'"id":"(panorama_[A-F0-9_]+)"', s[max(0, m.start() - 4000):m.start()])[-1]
        pan[pid] = {'navn': m.group(2), 'adj': [(a['panorama'].replace('this.', ''), a['yaw'], a['backwardYaw'], a['distance']) for a in json.loads(m.group(1))]}
    if not pan:
        return []
    start = min(pan, key=lambda k: pan[k]['navn'])
    th, P = {start: 0.0}, {start: (0.0, 0.0)}
    for _ in range(6):                                   # retning (nord) for hvert panorama
        est = {}
        for a in list(th):
            for b, y, bk, d in pan[a]['adj']:
                est.setdefault(b, []).append(th[a] + y - bk - 180)
        for b, l in est.items():
            if b != start:
                th[b] = math.degrees(math.atan2(sum(math.sin(math.radians(v)) for v in l), sum(math.cos(math.radians(v)) for v in l)))
    for _ in range(60):                                  # placering: gennemsnit af naboernes bud
        for b in pan:
            if b == start: continue
            bud = [(P[a][0] + d * math.sin(math.radians(th[a] + y)), P[a][1] + d * math.cos(math.radians(th[a] + y)))
                   for a in list(P) for bb, y, bk, d in pan[a]['adj'] if bb == b and a in th]
            if bud: P[b] = (sum(x for x, _ in bud) / len(bud), sum(y for _, y in bud) / len(bud))
    ud = []
    for k in sorted(pan, key=lambda k: pan[k]['navn']):
        x, y = P.get(k, (0, 0))
        ud.append({'panorama': pan[k]['navn'], 'x': round(PLAN_ANKER[0] + x * PLAN_PX_PR_M, 1), 'y': round(PLAN_ANKER[1] - y * PLAN_PX_PR_M, 1),
                   'retning': round(th.get(k, 0) % 360, 1)})
    return ud

def plantegning(tur, d2, qr):
    billede = KILDER / 'plantegning-videncenter.jpg'
    if not billede.exists():
        print('  plantegning: mangler kilder/plantegning-videncenter.jpg'); return 0
    csvf = LINKS / 'plantegning.csv'
    if not csvf.exists():
        rows = beregn_punkter(tur)
        pnavne = {r['panorama']: f'Punkt {i + 1}' for i, r in enumerate(rows)}
        with open(csvf, 'w', encoding='utf-8-sig', newline='') as fh:
            w = csv.writer(fh, delimiter=';')
            w.writerow(['panorama', 'navn', 'x', 'y', 'retning'])
            for r in rows:
                w.writerow([r['panorama'], pnavne[r['panorama']], str(r['x']).replace('.', ','), str(r['y']).replace('.', ','), str(r['retning']).replace('.', ',')])
        print(f'  plantegning: skrev {csvf.name} ud fra turens afstande (skønnet placering – ret gerne)')
    tal = lambda v: float((v or '0').replace(',', '.'))
    punkter, steder = [], []
    koder = {q['kode'].strip() for q in qr}
    raa = tabel('plantegning.csv', oversaet=False)      # som filen står (test-navne) – ret-tilstanden (?ret=1) skriver den tilbage
    for i, r in enumerate(tabel('plantegning.csv')):
        pn = r['panorama'].strip()
        kode = (r.get('kode') or '').strip()
        if kode:                                          # «stå ved»-punkt: går til en QR-kode (panorama + retning)
            if kode not in koder:
                print(f'  plantegning: ukendt kode {kode!r} (står ikke i qr-koder.csv)'); continue
            steder.append({'i': i, 'k': kode, 'p': pn, 'navn': r['navn'].strip(), 'x': tal(r['x']), 'y': tal(r['y']), 't': (r.get('tryk') or '').strip()})
            continue
        ser = [q['titel'].strip() for q in qr if q['panorama'].strip() == pn and not (q.get('hotspot') or '').strip()]
        punkter.append({'i': i, 'p': pn, 'navn': r['navn'].strip(), 'x': tal(r['x']), 'y': tal(r['y']), 'r': tal(r['retning']), 'ser': ser,
                        'dj': navne().get(raa[i]['panorama'].strip(), (None, 0))[1]})
    shutil.copy2(billede, d2 / 'plantegning.jpg')
    (d2 / 'plantegning.html').write_text(PLAN_SIDE.replace('__PUNKTER__', json.dumps(punkter, ensure_ascii=False))
                                         .replace('__STEDER__', json.dumps(steder, ensure_ascii=False))
                                         .replace('__RAA__', json.dumps({'kol': list(raa[0].keys()) if raa else [], 'rk': raa}, ensure_ascii=False)), encoding='utf8')
    return len(punkter) + len(steder)

PLAN_SIDE = r"""<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Plantegning – maskinrummet</title>
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#fff;font:14px/1.35 "Segoe UI",system-ui,sans-serif;color:#14202B}
svg{display:block;width:100vw;height:100vh;cursor:grab;touch-action:none;user-select:none} svg.flyt{cursor:grabbing}
.pkt{cursor:pointer} .pkt circle.ring{fill:#fff;stroke:#14202B;stroke-width:2.5} .pkt text{font-weight:700;font-size:13px;fill:#14202B;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.pkt:hover circle.ring,.pkt:focus circle.ring{fill:#FCE7F3;stroke:#C8287A} .pkt.her circle.ring{fill:#C8287A;stroke:#fff} .pkt.her text{fill:#fff}
#kegle{fill:#C8287A;opacity:.35;pointer-events:none}
.sted{cursor:pointer} .sted path{stroke:#fff} .sted:hover path,.sted:focus path{stroke:#C8287A} .sted.naer path{stroke:#C8287A}
#rum{fill:none;stroke:#C8287A;stroke-width:3;stroke-dasharray:7 5;pointer-events:none}
.tip{position:fixed;display:none;pointer-events:none;max-width:260px;background:#0f172ae8;color:#f8fafc;padding:7px 10px;border-radius:7px;font-size:12.5px;box-shadow:0 6px 18px #0006}
.tip b{color:#FCD34D} .tip .k{color:#F9A8D4;font-weight:600;margin-top:3px}
.knap{position:fixed;right:10px;top:10px;display:flex;gap:6px} .knap button{font:inherit;font-size:16px;min-width:36px;height:36px;border:1px solid #14202B;background:#fff;border-radius:4px;cursor:pointer}
.kilde{position:fixed;left:8px;bottom:6px;font-size:11.5px;color:#5C6E7E;background:#fffc;padding:2px 6px;border-radius:3px}
html.mini .knap,html.mini .kilde,html.mini .tip{display:none!important}
/* ret-tilstand (?ret=1): træk punkterne og drej synskeglen, få rækkerne til links/plantegning.csv */
#ret{display:none;position:fixed;left:8px;top:8px;width:310px;max-height:calc(100vh - 16px);overflow:auto;box-sizing:border-box;background:#fffffff5;border:2px solid #C8287A;border-radius:6px;padding:8px 10px;font-size:13px;box-shadow:0 6px 18px #0003}
html.ret #ret{display:block} html.ret .kilde{display:none} html.ret .pkt,html.ret .sted{cursor:move}
#ret b{color:#C8287A} #ret p{margin:4px 0 6px} #ret button{font:inherit;font-size:13px;padding:4px 8px;margin:2px 2px 2px 0;border:1px solid #14202B;background:#fff;border-radius:4px;cursor:pointer}
#ret input{width:70px;font:inherit} #ret textarea{width:100%;box-sizing:border-box;font:11px/1.3 Consolas,monospace;height:90px;margin-top:4px} #ret .st{color:#5C6E7E}
.pkt.valgt circle.ring{stroke:#C8287A;stroke-width:4px!important} #retlinje{stroke:#C8287A;stroke-dasharray:4 3;pointer-events:none} #haand{fill:#C8287A;stroke:#fff;cursor:crosshair}
</style></head><body>
<svg id="s" role="img" aria-label="Plantegning med turens punkter i maskinrummet"><image href="plantegning.jpg" x="0" y="0" width="2048" height="953"/>
<rect id="rum" x="525" y="108" width="111" height="118" rx="4"/><g id="g"></g><g id="gs"></g><path id="kegle" d=""/><line id="retlinje"/><circle id="haand" r="0"/></svg>
<div class="knap"><button id="ind" title="Zoom ind">+</button><button id="ud" title="Zoom ud">−</button><button id="alt" title="Maskinrummet / hele kortet">⤢</button></div>
<div class="kilde">● sted i turen · ◆ stå ved en komponent (farve = trykniveau) · Kort: videncentrets 360-tur (DJHOversigt). Placeringerne er skønnet.</div>
<div class="tip" id="tip"></div>
<div id="ret" role="region" aria-label="Ret kortet"><b>Ret kortet</b>
  <p>1) Træk ● og ◆ på plads. 2) Klik på et ● og træk det lyserøde håndtag, så synskeglen peger rigtigt.
  I turen: stå ved punktet, kig på noget, og klik på kortet dér, hvor det er. 3) Hent filen og læg den i <code>links/</code>.</p>
  <div>Valgt: <span id="retNavn">–</span><br>Retning <input id="retR" type="number" step="1" disabled> °</div>
  <div><button id="retKop" type="button">Kopiér rækkerne</button><button id="retHent" type="button">Hent plantegning.csv</button><button id="retNul" type="button">Fortryd alt</button></div>
  <div class="st" id="retSt">Ingen ændringer.</div><textarea id="retTxt" readonly aria-label="Rækkerne til plantegning.csv"></textarea></div>
<script>
var PUNKTER=__PUNKTER__;
var STEDER=__STEDER__;   /* «stå ved»-punkter: rækker med kode i links/plantegning.csv */
var TRYK={hoj:"#D62828",rec:"#E58A00",mt:"#1F5FA8",lt:"#16A6C9"};
var Q=new URLSearchParams(location.search); if(Q.get('mini')==='1') document.documentElement.classList.add('mini');
var svg=document.getElementById('s'), g=document.getElementById('g'), tip=document.getElementById('tip'), kegle=document.getElementById('kegle'), NS='http://www.w3.org/2000/svg';
/* visning: start i maskinrummet, «hele kortet» viser alt */
var RUM={x:480,y:80,w:210,h:170}, LOFT={x:0,y:10,w:690,h:590}, ALT={x:0,y:0,w:2048,h:953}, VB=null;
var K=1, R=11, sidstePos=null;
function setVB(v){ VB={x:v.x,y:v.y,w:v.w,h:v.h}; svg.setAttribute('viewBox',[VB.x,VB.y,VB.w,VB.h].join(' ')); skaler(); }
/* punkterne holder samme størrelse på skærmen, uanset zoom */
function skaler(){ var r=svg.getBoundingClientRect(); K=Math.max(VB.w/(r.width||1),VB.h/(r.height||1));
  /* på hele kortet er punkterne tæt: de gøres mindre, så de ikke overlapper; meget små punkter får intet tal */
  R=Math.min(11,0.45*28/K); var rr=Math.max(R,2.5);
  Array.prototype.forEach.call(svg.querySelectorAll('.pkt'),function(a){ a.querySelector('circle').setAttribute('r',(rr*K).toFixed(2)); a.querySelector('circle').style.strokeWidth=(Math.min(2.5,rr/3)*K)+'px';
    var t=a.querySelector('text'); t.style.fontSize=(rr*1.18*K)+'px'; t.style.display=R<5.5?'none':''; });
  Array.prototype.forEach.call(svg.querySelectorAll('.sted'),function(a){ var x=+a.dataset.x, y=+a.dataset.y, d=Math.max(R*0.7,2.8)*K, p=a.querySelector('path');
    p.setAttribute('d','M'+x+','+(y-d)+' L'+(x+d)+','+y+' L'+x+','+(y+d)+' L'+(x-d)+','+y+' Z'); p.style.strokeWidth=(Math.min(2,Math.max(R*0.8,3)/3)*K)+'px'; });
  document.getElementById('rum').style.strokeWidth=(3*K)+'px'; document.getElementById('rum').style.strokeDasharray=(7*K)+' '+(5*K); if(sidstePos) tegnPos(sidstePos); }
function zoom(f,cx,cy){ var nw=Math.max(80,Math.min(2400,VB.w*f)), k=nw/VB.w; setVB({x:cx-(cx-VB.x)*k,y:cy-(cy-VB.y)*k,w:nw,h:VB.h*k}); }
function pt(e){ var r=svg.getBoundingClientRect(), s=Math.max(VB.w/r.width,VB.h/r.height), ox=(r.width*s-VB.w)/2, oy=(r.height*s-VB.h)/2; return [VB.x-ox+(e.clientX-r.left)*s, VB.y-oy+(e.clientY-r.top)*s]; }
window.fitAll=function(){ setVB(ALT); };   /* hele plantegningen; ⤢ zoomer ind på maskinrummet */
fitAll();
document.getElementById('ind').onclick=function(){ zoom(1/1.4,VB.x+VB.w/2,VB.y+VB.h/2); };
document.getElementById('ud').onclick=function(){ zoom(1.4,VB.x+VB.w/2,VB.y+VB.h/2); };
document.getElementById('alt').onclick=function(){ setVB(VB.w<1000?ALT:RUM); };
svg.addEventListener('wheel',function(e){ e.preventDefault(); var p=pt(e); zoom(e.deltaY>0?1.18:1/1.18,p[0],p[1]); },{passive:false});
var drag=null;
svg.addEventListener('pointerdown',function(e){ if(e.button!==0) return; drag={x:e.clientX,y:e.clientY,vx:VB.x,vy:VB.y,moved:false}; });
window.addEventListener('pointermove',function(e){ if(!drag) return; var r=svg.getBoundingClientRect(), s=Math.max(VB.w/r.width,VB.h/r.height), dx=e.clientX-drag.x, dy=e.clientY-drag.y;
  if(Math.abs(dx)+Math.abs(dy)>4){ drag.moved=true; svg.classList.add('flyt'); tip.style.display='none'; } if(drag.moved) setVB({x:drag.vx-dx*s,y:drag.vy-dy*s,w:VB.w,h:VB.h}); });
window.addEventListener('pointerup',function(){ setTimeout(function(){ drag=null; svg.classList.remove('flyt'); },0); });
/* punkterne */
var EL={};
PUNKTER.forEach(function(p,i){
  var a=document.createElementNS(NS,'g'); a.setAttribute('class','pkt'); a.setAttribute('tabindex','0'); a.setAttribute('role','button');
  a.setAttribute('aria-label',p.navn+(p.ser.length?': '+p.ser.join(', '):''));
  a.innerHTML='<circle class="ring" cx="'+p.x+'" cy="'+p.y+'" r="8"/><text x="'+p.x+'" y="'+p.y+'">'+(i+1)+'</text>';
  function gaa(){ if((drag&&drag.moved)||retTrukket()) return; vaelg(p); if(parent!==window) parent.postMessage({djhPano:p.p},'*'); }
  a.addEventListener('click',gaa); a.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); gaa(); } });
  a.addEventListener('pointermove',function(e){ if(drag&&drag.moved) return;
    tip.innerHTML='<b>'+p.navn+'</b>'+(p.ser.length?'<div>Her ser du: '+p.ser.join(', ')+'</div>':'')+'<div class="k">Klik: gå hertil i 360-turen</div>';
    tip.style.display='block'; var x=e.clientX+14, y=e.clientY+12; if(x+tip.offsetWidth>innerWidth-4) x=e.clientX-tip.offsetWidth-12; if(y+tip.offsetHeight>innerHeight-4) y=e.clientY-tip.offsetHeight-10;
    tip.style.left=x+'px'; tip.style.top=y+'px'; });
  a.addEventListener('pointerleave',function(){ tip.style.display='none'; });
  g.appendChild(a); EL[p.p]=[a,p];
});
/* «stå ved»-punkterne: klik = gå til komponenten i turen (panorama + retning fra qr-koder.csv) */
var gs=document.getElementById('gs'), STED_EL=[];
STEDER.forEach(function(s){
  var a=document.createElementNS(NS,'g'); a.setAttribute('class','sted'); a.setAttribute('tabindex','0'); a.setAttribute('role','button');
  a.setAttribute('aria-label','Stå ved '+s.navn); a.dataset.x=s.x; a.dataset.y=s.y;
  a.innerHTML='<path fill="'+(TRYK[s.t]||'#14202B')+'" d=""/>';
  function gaa(){ if((drag&&drag.moved)||retTrukket()) return; if(parent!==window) parent.postMessage({djhTur:s.k},'*'); }
  a.addEventListener('click',gaa); a.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); gaa(); } });
  a.addEventListener('pointermove',function(e){ if(drag&&drag.moved) return;
    tip.innerHTML='<b>Stå ved: '+s.navn+'</b><div class="k">Klik: gå derhen i 360-turen</div>';
    tip.style.display='block'; var x=e.clientX+14, y=e.clientY+12; if(x+tip.offsetWidth>innerWidth-4) x=e.clientX-tip.offsetWidth-12; if(y+tip.offsetHeight>innerHeight-4) y=e.clientY-tip.offsetHeight-10;
    tip.style.left=x+'px'; tip.style.top=y+'px'; });
  a.addEventListener('pointerleave',function(){ tip.style.display='none'; });
  gs.appendChild(a); STED_EL.push([a,s]);
});
skaler(); window.addEventListener('resize',skaler);
/* turen melder, hvor man står og hvilken vej man kigger: punktet lyser, og en kegle viser synsretningen */
window.addEventListener('message',function(e){ var m=e.data; if(!m || !m.djhPos) return; sidstePos=m.djhPos; tegnPos(m.djhPos); });
function tegnPos(pos){ var m={djhPos:pos};
  Object.keys(EL).forEach(function(k){ EL[k][0].classList.toggle('her',k===m.djhPos.pano); });
  STED_EL.forEach(function(v){ v[0].classList.toggle('naer',v[1].p===m.djhPos.pano); });
  var h=EL[m.djhPos.pano]; if(!h){ kegle.setAttribute('d',''); return; }
  var p=h[1], a=(p.r+(m.djhPos.yaw||0))*Math.PI/180, b=35*Math.PI/180, L=(Math.max(R,2.5)*3+14)*K;
  function q(v){ return (p.x+L*Math.sin(v)).toFixed(1)+','+(p.y-L*Math.cos(v)).toFixed(1); }
  kegle.setAttribute('d','M'+p.x+','+p.y+' L'+q(a-b)+' A'+L+','+L+' 0 0 1 '+q(a+b)+' Z');
}
/* ── ret-tilstand (?ret=1) ── */
var RAA=__RAA__, RET=Q.get('ret')==='1', valgt=null, ed=null, trukket=0, LS='djhPlanRet';
function retTrukket(){ return Date.now()-trukket<300; }
function vaelg(p){ if(!RET) return; valgt=p; Object.keys(EL).forEach(function(k){ EL[k][0].classList.toggle('valgt',EL[k][1]===p); });
  document.getElementById('retNavn').textContent=p.navn; var i=document.getElementById('retR'); i.disabled=false; i.value=Math.round(p.r); tegnHaand(); }
function liveYaw(p){ return sidstePos && sidstePos.pano===p.p && sidstePos.yaw!=null ? sidstePos.yaw : 0; }
function tegnHaand(){ var l=document.getElementById('retlinje'), h=document.getElementById('haand');
  if(!RET||!valgt){ h.setAttribute('r',0); l.setAttribute('x1',0); l.setAttribute('x2',0); l.setAttribute('y1',0); l.setAttribute('y2',0); return; }
  var a=(valgt.r+liveYaw(valgt))*Math.PI/180, L=(Math.max(R,2.5)*3+14)*K*1.7, x=valgt.x+L*Math.sin(a), y=valgt.y-L*Math.cos(a);
  l.setAttribute('x1',valgt.x); l.setAttribute('y1',valgt.y); l.setAttribute('x2',x); l.setAttribute('y2',y); l.style.strokeWidth=(2*K)+'px';
  h.setAttribute('cx',x); h.setAttribute('cy',y); h.setAttribute('r',6*K); h.style.strokeWidth=(2*K)+'px'; }
function peg(xy){ /* retning, så keglen (med turens nuværende yaw) peger på xy */
  var b=Math.atan2(xy[0]-valgt.x,-(xy[1]-valgt.y))*180/Math.PI; valgt.r=Math.round(((b-liveYaw(valgt))%360+360)%360*10)/10;
  document.getElementById('retR').value=Math.round(valgt.r); opdater(); }
function tegnEl(o){ var e=o[0], v=o[1];
  if(e.classList.contains('pkt')){ var c=e.querySelector('circle'), t=e.querySelector('text'); c.setAttribute('cx',v.x); c.setAttribute('cy',v.y); t.setAttribute('x',v.x); t.setAttribute('y',v.y); }
  else { e.dataset.x=v.x; e.dataset.y=v.y; } }
function alle(){ return Object.keys(EL).map(function(k){ return EL[k]; }).concat(STED_EL); }
var ORG={}; alle().forEach(function(o){ ORG[o[1].i]={x:o[1].x,y:o[1].y,r:o[1].r}; });
function tal(v){ v=Math.round(v*10)/10; return String(v).replace('.',','); }
function csvTekst(){ var rk=RAA.rk.map(function(r){ var n={}; RAA.kol.forEach(function(k){ n[k]=r[k]==null?'':r[k]; }); return n; });
  alle().forEach(function(o){ var v=o[1], r=rk[v.i], g=ORG[v.i]; if(!r) return;
    if(v.x!==g.x||v.y!==g.y){ r.x=tal(v.x); r.y=tal(v.y); }
    if(v.r!=null && v.r!==g.r) r.retning=tal(((v.r+(v.dj||0))%360+360)%360); });
  function f(x){ x=String(x); return /[;"\n]/.test(x) ? '"'+x.replace(/"/g,'""')+'"' : x; }
  return [RAA.kol.map(f).join(';')].concat(rk.map(function(r){ return RAA.kol.map(function(k){ return f(r[k]); }).join(';'); })).join('\n')+'\n'; }
function opdater(gem){ var n=0, gemt={};
  alle().forEach(function(o){ var v=o[1], g=ORG[v.i]; if(v.x!==g.x||v.y!==g.y||v.r!==g.r){ n++; gemt[v.i]={p:v.p,k:v.k||'',x:v.x,y:v.y,r:v.r}; } });
  document.getElementById('retSt').textContent=n ? n+' punkt'+(n>1?'er':'')+' ændret (gemt i denne browser, indtil du henter filen).' : 'Ingen ændringer.';
  document.getElementById('retTxt').value=csvTekst(); tegnHaand(); if(sidstePos) tegnPos(sidstePos);
  if(gem!==false) try{ localStorage.setItem(LS,JSON.stringify(gemt)); }catch(e){} }
if(RET){
  document.documentElement.classList.add('ret'); document.documentElement.classList.remove('mini');
  try{ var gl=JSON.parse(localStorage.getItem(LS)||'{}'); alle().forEach(function(o){ var v=o[1], g=gl[v.i];
    if(g && g.p===v.p && g.k===(v.k||'')){ v.x=g.x; v.y=g.y; if(g.r!=null) v.r=g.r; tegnEl(o); } }); }catch(e){}
  skaler(); opdater(false);
  alle().forEach(function(o){ o[0].addEventListener('pointerdown',function(e){ if(e.button!==0) return; e.stopPropagation(); ed={o:o,x:e.clientX,y:e.clientY,moved:false}; }); });
  document.getElementById('haand').addEventListener('pointerdown',function(e){ if(e.button!==0) return; e.stopPropagation(); ed={haand:true}; });
  window.addEventListener('pointermove',function(e){ if(!ed) return;
    if(ed.haand){ peg(pt(e)); return; }
    if(!ed.moved && Math.abs(e.clientX-ed.x)+Math.abs(e.clientY-ed.y)<4) return; ed.moved=true; tip.style.display='none';
    var v=ed.o[1], xy=pt(e); v.x=Math.round(xy[0]*10)/10; v.y=Math.round(xy[1]*10)/10; tegnEl(ed.o); skaler(); tegnHaand(); });
  window.addEventListener('pointerup',function(){ if(!ed) return; if(ed.haand||ed.moved){ trukket=Date.now(); opdater(); } ed=null; });
  /* klik på kortet: står man i turen ved det valgte punkt, drejes keglen hen mod det, man klikkede på */
  svg.addEventListener('click',function(e){ if(!valgt || (drag&&drag.moved) || retTrukket()) return; if(e.target.closest && e.target.closest('.pkt,.sted,#haand')) return;
    if(!(sidstePos && sidstePos.pano===valgt.p)){ document.getElementById('retSt').textContent='Gå til punktet i turen først (klik på det), eller træk i håndtaget.'; return; }
    peg(pt(e)); });
  document.getElementById('retR').addEventListener('input',function(){ if(!valgt||this.value==='') return; valgt.r=((+this.value%360)+360)%360; opdater(); });
  document.getElementById('retKop').onclick=function(){ var t=document.getElementById('retTxt'), v=t.value;
    function ok(){ document.getElementById('retSt').textContent='Kopieret – sæt ind i links/plantegning.csv (erstat alt).'; }
    function gammel(){ t.focus(); t.select(); try{ document.execCommand('copy'); ok(); }catch(e){} }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(v).then(ok,gammel); else gammel(); };
  document.getElementById('retHent').onclick=function(){ var a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff'+csvTekst()],{type:'text/csv;charset=utf-8'})); a.download='plantegning.csv'; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); },500); };
  document.getElementById('retNul').onclick=function(){ if(!confirm('Fortryd alle ændringer på kortet?')) return;
    alle().forEach(function(o){ var g=ORG[o[1].i]; o[1].x=g.x; o[1].y=g.y; o[1].r=g.r; tegnEl(o); }); skaler(); opdater(); };
  window.addEventListener('message',function(e){ if(e.data && e.data.djhPos) tegnHaand(); });
  var oSk=skaler; skaler=function(){ oSk(); tegnHaand(); }; window.addEventListener('resize',tegnHaand);
}
</script></body></html>
"""

# ── «Nyt stå-sted» (kun i ret-tilstand, tur/index.htm?ret=1): stå og kig på en komponent, og få rækkerne til tabellerne ──
def qr_raekke(d2, tur_map, hashes):
    rd = d2 / 'roerdiagram.html'
    t = rd.read_text(encoding='utf8') if rd.exists() else ''
    ids = list(dict.fromkeys(re.findall(r'\{"id":"([^"]+)","t":"', t)))
    i = t.find('DESC={'); j = t.find('};', i)
    desc = dict(re.findall(r"'([^']+)':'((?:[^'\\]|\\.)*)'", t[i:j])) if i >= 0 else {}
    komp = [{'id': c, 'd': desc.get(c, ''), 'har': c in tur_map} for c in ids]
    pkt = {}
    for r in tabel('plantegning.csv'):
        if not (r.get('kode') or '').strip():
            f = lambda v: float((v or '0').replace(',', '.'))
            pkt[r['panorama'].strip()] = [f(r['x']), f(r['y']), f(r['retning'])]
    tilbage = {a: [t_, d] for t_, (a, d) in navne().items()}    # ægte navn -> (test-navn, drej): rækkerne skrives med test-navne
    return (QR_RAEKKE.replace('__KOMP__', json.dumps(komp, ensure_ascii=False)).replace('__PKT__', json.dumps(pkt, ensure_ascii=False))
            .replace('__NAVNE__', json.dumps(tilbage, ensure_ascii=False)).replace('__KODER__', json.dumps(sorted(hashes), ensure_ascii=False)))

QR_RAEKKE = r"""<style id="djh-qr-css">
#djhQr{position:fixed;left:12px;top:12px;z-index:41;width:370px;max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;background:#fff;border:2px solid #C8287A;border-radius:6px;
  font:13px/1.35 "Segoe UI",system-ui,sans-serif;color:#14202B;box-shadow:0 6px 18px #0004}
#djhQr .hd{display:flex;align-items:center;gap:6px;padding:6px 8px;background:#C8287A;color:#fff;font-weight:700}
#djhQr .hd span{flex:1} #djhQr .hd button{appearance:none;border:0;background:transparent;color:#fff;font-size:16px;cursor:pointer;min-width:28px}
#djhQr .bd{padding:8px 10px} #djhQr.lukket .bd{display:none}
#djhQr label{display:block;margin:5px 0 1px;font-weight:600} #djhQr input,#djhQr select{width:100%;box-sizing:border-box;font:inherit;padding:3px 5px;border:1px solid #C9D6E0;border-radius:4px}
#djhQr .her{background:#FCE7F3;padding:5px 7px;border-radius:4px} #djhQr .adv{color:#B42318;font-weight:600;margin-top:4px}
#djhQr textarea{width:100%;box-sizing:border-box;height:118px;font:11px/1.3 Consolas,monospace;margin-top:6px}
#djhQr .kn button{font:inherit;font-size:12.5px;padding:3px 7px;margin:3px 3px 0 0;border:1px solid #14202B;background:#fff;border-radius:4px;cursor:pointer}
#djhQr .st{color:#5C6E7E;margin-top:4px;min-height:1.3em}
body.djhVindue #djhQr{display:none}
</style>
<div id="djhQr" hidden role="region" aria-label="Nyt stå-sted"><div class="hd"><span>📍 Nyt stå-sted (QR-række)</span><button type="button" class="luk" title="Fold sammen / ud">−</button></div>
<div class="bd">
  <div class="her" id="djhQrHer">Venter på turen …</div>
  <label for="djhQrKomp">Komponent i rørdiagrammet (valgfri)</label><input id="djhQrKomp" list="djhQrListe" placeholder="fx B-661 – skriv eller vælg">
  <datalist id="djhQrListe"></datalist>
  <label for="djhQrTitel">Titel</label><input id="djhQrTitel" placeholder="fx Olieudskilleren">
  <label for="djhQrKode">Kode (bruges i QR-adressen)</label><input id="djhQrKode" placeholder="fx olieudskiller">
  <label for="djhQrTryk">Trykniveau (farven på ◆)</label><select id="djhQrTryk"><option value="">(ingen)</option><option value="hoj">højtryk (rød)</option><option value="rec">receiver (orange)</option><option value="mt">MT (blå)</option><option value="lt">LT (lyseblå)</option></select>
  <div id="djhQrAdv" class="adv"></div>
  <textarea id="djhQrTxt" readonly aria-label="Rækkerne til tabellerne"></textarea>
  <div class="kn"><button type="button" data-k="qr">Kopiér qr-række</button><button type="button" data-k="kort">Kopiér kort-række</button><button type="button" data-k="rd">Kopiér rørdiagram-række</button><button type="button" data-k="alle">Kopiér alle</button></div>
  <div class="st" id="djhQrSt">Kig på komponenten, så den står midt i billedet. Rækkerne følger med, når du drejer.</div>
</div></div>
<script id="djh-qr-js">
(function(){
  if(!/[?&]ret=1/.test(location.search)) return;   /* kun i ret-tilstand */
  var B=window.DJHBro, KOMP=__KOMP__, PKT=__PKT__, NAVNE=__NAVNE__, KODER=__KODER__;
  var box=document.getElementById('djhQr'); box.hidden=false;
  function $(i){ return document.getElementById(i); }
  var liste=$('djhQrListe');
  KOMP.forEach(function(c){ var o=document.createElement('option'); o.value=c.id; o.label=(c.har?'✓ ':'')+(kortTitel(c.d)||c.id); liste.appendChild(o); });
  box.querySelector('.luk').onclick=function(){ box.classList.toggle('lukket'); this.textContent=box.classList.contains('lukket')?'+':'−'; };
  function kortTitel(d){ d=String(d||''); var m=d.split(/\.\s|\s—\s|\.$/)[0]; return m.trim(); }
  function slug(t){ return String(t).toLowerCase().replace(/æ/g,'ae').replace(/ø/g,'oe').replace(/å/g,'aa').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''); }
  var autoTitel=true, autoKode=true;
  $('djhQrTitel').addEventListener('input',function(){ autoTitel=!this.value; if(autoKode) $('djhQrKode').value=slug(this.value); tegn(); });
  $('djhQrKode').addEventListener('input',function(){ autoKode=!this.value; tegn(); });
  $('djhQrTryk').addEventListener('change',tegn);
  $('djhQrKomp').addEventListener('input',function(){ var c=komp(); if(c && autoTitel){ $('djhQrTitel').value=kortTitel(c.d)||c.id; if(autoKode) $('djhQrKode').value=slug($('djhQrTitel').value); } tegn(); });
  function komp(){ var v=$('djhQrKomp').value.trim(); for(var i=0;i<KOMP.length;i++) if(KOMP[i].id===v) return KOMP[i]; return null; }
  function n2(v){ return (Math.round(v*100)/100).toString(); }
  function norm(a){ return ((a+180)%360+360)%360-180; }
  var R={};
  function tegn(){
    var s=B.sted(), adv=[];
    if(!s || !s.panorama){ $('djhQrHer').textContent='Gå til et 360-billede i turen.'; return; }
    var t=NAVNE[s.pano]||[s.pano,0], pano=t[0], yaw=norm(s.yaw-(t[1]||0)), pitch=s.pitch;
    $('djhQrHer').innerHTML=''; $('djhQrHer').appendChild(document.createTextNode('Du står i '+pano+' og kigger yaw '+n2(yaw)+' · pitch '+n2(pitch)));
    var titel=$('djhQrTitel').value.trim(), kode=$('djhQrKode').value.trim(), tryk=$('djhQrTryk').value, c=komp(), kv=$('djhQrKomp').value.trim();
    if(!titel) adv.push('Skriv en titel.'); if(!kode) adv.push('Skriv en kode.');
    if(kode && KODER.indexOf(kode)>=0) adv.push('Koden «'+kode+'» findes allerede i qr-koder.csv – vælg en anden.');
    if(kv && !c) adv.push('«'+kv+'» findes ikke i rørdiagrammet.');
    if(c && c.har) adv.push(c.id+' har allerede et sted i turen (✓). Den nye række erstatter det.');
    var f=function(v){ return String(v).replace(/;/g,','); };
    R.qr=[f(kode),f(titel),pano,n2(yaw),n2(pitch),'',''].join(';');
    var p=PKT[s.pano];
    if(p){ var a=(p[2]+s.yaw)*Math.PI/180; R.kort=[pano,f(titel),Math.round(p[0]+34*Math.sin(a)),Math.round(p[1]-34*Math.cos(a)),'',f(kode),tryk].join(';'); }
    else { R.kort=''; adv.push('Panoramaet har intet punkt på kortet, så der kommer ingen ◆.'); }
    R.rd=c ? [c.id,f(kode),f(titel)+' (skønnet sted)'].join(';') : '';
    $('djhQrAdv').textContent=adv.join(' ');
    $('djhQrTxt').value='# qr-koder.csv\n'+R.qr+'\n# plantegning.csv (◆ på kortet)\n'+(R.kort||'(ingen)')+'\n# rordiagram-til-tur.csv\n'+(R.rd||'(vælg en komponent)')+'\n';
  }
  function kopier(tekst,hvad){ var st=$('djhQrSt');
    function ok(){ st.textContent=hvad+' kopieret – sæt den ind nederst i tabellen i links/ og byg igen.'; }
    function gammel(){ var t=$('djhQrTxt'); t.focus(); t.select(); try{ document.execCommand('copy'); st.textContent='Markeret og kopieret (alle rækker).'; }catch(e){} }
    if(!tekst){ st.textContent='Der er ingen række at kopiere.'; return; }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tekst).then(ok,gammel); else gammel(); }
  Array.prototype.forEach.call(box.querySelectorAll('.kn button'),function(b){ b.onclick=function(){ tegn(); var k=b.dataset.k;
    if(k==='alle') kopier($('djhQrTxt').value,'Alle rækker'); else kopier(R[k],{qr:'qr-rækken',kort:'Kort-rækken',rd:'Rørdiagram-rækken'}[k]); }; });
  setInterval(tegn,250);
})();
</script>
"""

# ── egne gå-pile og opgaveboks oven på turen (links/gaa-pile.csv og links/opgaver.csv) ──
def _tal(v, std=None):
    v = (v or '').strip().replace(',', '.')
    return float(v) if v else std

def find_pilbillede(tur):
    """3DVistas eget gå-pil-billede (det, som turens «Gå til …»-hotspots bruger) og dets størrelse i grader."""
    s = (tur / 'script_general.js').read_text(encoding='utf8', errors='ignore')
    for m in re.finditer(r'"hasPanoramaAction":true,"label":"[^"]*"\},"areas":\[[^\]]*\],"class":"HotspotPanoramaOverlay","items":\[\{(.*?)\}\]', s):
        it = m.group(1)
        img = re.search(r'"image":"this\.(res_[0-9A-F_]+)"', it); hf = re.search(r'"hfov":([\d.]+)', it); vf = re.search(r'"vfov":([\d.]+)', it)
        if not img: continue
        j = s.find('"id":"' + img.group(1) + '"'); url = re.search(r'"url":"([^"]+)"', s[j:j + 600])
        if url:
            return {'url': url.group(1), 'hfov': float(hf.group(1)) if hf else 9, 'vfov': float(vf.group(1)) if vf else 9}
    return None

def gaa_pile():
    ud = []
    for r in tabel('gaa-pile.csv'):
        if not (r.get('fra') or '').strip() or not (r.get('til') or '').strip(): continue
        ud.append({'fra': r['fra'].strip(), 'til': r['til'].strip(), 'yaw': _tal(r.get('yaw'), 0), 'pitch': _tal(r.get('pitch'), -30), 'tekst': (r.get('tekst') or '').strip()})
    return ud

TYPER = {'mission': 'Mission', 'find-og-forklar': 'Find og forklar', 'følg-kølemidlet': 'Følg kølemidlet', 'aflæs-og-vurder': 'Aflæs og vurder',
         'fejlsøgningscase': 'Fejlsøgning', 'sikkerhedsrunde': 'Sikkerhedsrunde'}   # opgavetyperne fra konceptet «Anlægsrunden 360»

SPIL_STEDER = ('p01_anlaeg01a', 'p02_anlaeg02a', 'p03_anlaeg03a', 'p04_anlaeg04a', 'p05_anlaeg05')   # maskinrummets standpladser (test-navne)

def spil_fotos(tur, ud):
    """Spillets «rigtige foto»: de seks terningeflader (1024 px) for maskinrummets standpladser, sat sammen af turens fliser.
    Panoramaerne findes via navnetabellen, så det også virker med den ægte tur. Kræver Pillow; ellers springes fotoene over."""
    try:
        from PIL import Image
    except ImportError:
        print('  spil: Pillow mangler (pip install pillow) – spillet laves uden de rigtige fotos')
        return []
    lok = (tur / 'locale' / 'da.txt').read_text(encoding='utf8', errors='ignore') if (tur / 'locale' / 'da.txt').exists() else ''
    pid = {m.group(2).strip(): m.group(1) for m in re.finditer(r'^(panorama_[0-9A-F_]+)\.label = (.*)$', lok, re.M)}
    plan = {(r.get('panorama') or '').strip(): r for r in tabel('plantegning.csv') if not (r.get('kode') or '').strip()}
    n, res = navne(), []
    for test in SPIL_STEDER:
        aegte = n.get(test, (test, 0))[0]
        mappe = tur / 'media' / f'{pid.get(aegte, "")}_0'
        r = plan.get(aegte)
        if aegte not in pid or not mappe.exists() or not r or not (r.get('retning') or '').strip():
            continue
        # det fliseniveau, hvis flader er tættest på 1024 px
        niveauer = []
        for lv in sorted(p for p in (mappe / 'f').iterdir() if p.is_dir()):
            fl = list(lv.glob('*_*.webp'))
            if not fl: continue
            ts = Image.open(lv / '0_0.webp').size[0]
            rk = max(int(p.stem.split('_')[0]) for p in fl) + 1
            niveauer.append((abs(rk * ts - 1024) + (0 if rk * ts >= 1024 else 5000), lv.name, ts, rk))
        if not niveauer: continue
        _, lv, ts, rk = min(niveauer)
        (ud / test[:3]).mkdir(parents=True, exist_ok=True)
        for face in 'fblrud':
            im = Image.new('RGB', (rk * ts, rk * ts))
            for p in (mappe / face / lv).glob('*_*.webp'):
                rr, cc = (int(x) for x in p.stem.split('_'))
                im.paste(Image.open(p).convert('RGB'), (cc * ts, rr * ts))
            im.resize((1024, 1024)).save(ud / test[:3] / f'{face}.jpg', quality=80)
        res.append({'id': test[:3], 'retning': float(r['retning'].replace(',', '.')), 'navn': (r.get('navn') or test).strip()})
    return res

def spm_id(s):
    """Kort fingeraftryk af et spørgsmål (spørgsmål + svar + forkerte svar). Ændres spørgsmålet, starter statistikken forfra."""
    import hashlib
    return hashlib.sha1('|'.join([s['spm'], s['svar']] + s['forkerte']).encode('utf8')).hexdigest()[:6]


def opgaver(kladder=False):
    """Opgaverne fra links/opgaver.csv. Et trin peger helst på et sted via «kode» (fra qr-koder.csv), ellers panorama/yaw/pitch.
    Opgaver med status «kladde» vises ikke i turen (kladder=True tager dem med, fx til flyttetjek)."""
    qr = {q['kode'].strip(): q for q in tabel('qr-koder.csv')}
    ud, skjult = {}, set()
    for r in tabel('opgaver.csv'):
        oid = (r.get('opgave') or '').strip()
        if not oid: continue
        if oid not in ud and oid not in skjult and (r.get('status') or '').strip().lower() == 'kladde' and not kladder:
            skjult.add(oid)
        if oid in skjult: continue
        o = ud.setdefault(oid, {'id': oid, 'titel': (r.get('titel') or oid).strip(), 'niveau': (r.get('niveau') or '').strip().lower(),
                                'type': (r.get('type') or '').strip().lower(), 'trin': []})
        kode = (r.get('kode') or '').strip()
        if kode:
            if kode not in qr:
                print(f'  opgaver: {oid} – koden {kode!r} står ikke i qr-koder.csv'); continue
            q = qr[kode]; pano, yaw, pitch = q['panorama'].strip(), _tal(q.get('yaw')), _tal(q.get('pitch'), 0)
        else:
            pano, yaw, pitch = (r.get('panorama') or '').strip(), _tal(r.get('yaw')), _tal(r.get('pitch'), 0)
        o['trin'].append({'tekst': r['tekst'].strip(), 'p': pano, 'yaw': yaw, 'pitch': pitch,
                          'margin': _tal(r.get('margin'), 25), 'efter': (r.get('efter') or '').strip(),
                          'spm': (r.get('spm') or '').strip(), 'svar': (r.get('svar') or '').strip(),
                          'forkerte': [x.strip() for x in (r.get('forkerte') or '').split('|') if x.strip()]})
        s = o['trin'][-1]
        if s['spm'] and s['svar']: s['h'] = spm_id(s)   # spørgsmålets fingeraftryk: lærersiden tæller kun svar på den nuværende udgave
    for o in ud.values():
        o['maerke'] = ' · '.join(x for x in ({'basis': 'Basis', 'ekspert': 'Ekspert'}.get(o['niveau'], ''), TYPER.get(o['type'], '')) if x)
    return [o for o in ud.values() if o['trin']]

LAG_TUR = """
<style id="djh-lag">
#djhPile{position:fixed;inset:0;pointer-events:none;z-index:30;overflow:hidden}
.djhPil{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:auto;cursor:pointer;display:block;-webkit-user-drag:none;user-select:none}
.djhPil[hidden]{display:none}
.djhPilT{position:absolute;transform:translate(-50%,0);pointer-events:none;font:13px/1.3 "Segoe UI",system-ui,sans-serif;color:#fff;background:#14202BE0;padding:4px 9px;border-radius:4px;white-space:nowrap;display:none}
body.djhVindue #djhPile,body.djhVindue #djhOpg,body.djhVindue #djhPlan{display:none!important}
#djhOpg{position:fixed;right:12px;top:12px;z-index:41;width:310px;max-width:calc(100vw - 24px);background:#fff;border:2px solid #C8287A;border-radius:6px;
  box-shadow:0 6px 20px #0005;font:14px/1.4 "Segoe UI",system-ui,sans-serif;color:#14202B;overflow:hidden}
#djhOpg .hd{display:flex;align-items:center;gap:6px;background:#C8287A;color:#fff;padding:0 4px 0 10px;height:36px}
#djhOpg .hd b{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#djhOpg button{appearance:none;border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;border-radius:4px}
#djhOpg .hd button{font-size:18px;min-width:34px;height:34px;color:#fff} #djhOpg .hd button:hover{background:#ffffff33}
#djhOpg .bd{padding:10px 12px 12px}
#djhOpg .trin{font-size:12.5px;color:#5C6E7E;margin-bottom:2px}
#djhOpg .opg{font-size:16px;font-weight:700;margin:0 0 8px}
#djhOpg .spm{margin:6px 0}
#djhOpg .svarliste{display:flex;flex-direction:column;gap:5px;margin:0 0 8px}
#djhOpg .svarliste .svar{text-align:left;border:1.5px solid #C9D6E0;padding:6px 9px;font-size:13.5px;background:#fff}
#djhOpg .svarliste .svar:hover{border-color:#C8287A}
#djhOpg .svarliste .svar.forkert{border-color:#D62828;color:#D62828;cursor:default}
#djhOpg .efter{background:#FCE7F3;border-left:3px solid #C8287A;padding:6px 9px;margin:0 0 8px;font-size:13.5px}
#djhOpg .rk{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
#djhOpg .rk button,#djhOpg .rk a{font-size:13px;font-weight:600;padding:6px 11px;border:1px solid #14202B;background:#fff;color:#14202B;text-decoration:none}
#djhOpg .rk button.prim{background:#C8287A;border-color:#C8287A;color:#fff}
#djhOpg .rk button:hover,#djhOpg .rk a:hover{background:#14202B;color:#fff}
#djhOpg .bar{height:5px;background:#F3D3E4;border-radius:3px;margin:0 0 8px;overflow:hidden} #djhOpg .bar i{display:block;height:100%;background:#C8287A;transition:width .3s}
#djhOpg.lille{width:auto} #djhOpg.lille .bd{display:none}
#djhOpg .ok{color:#12A67C;font-weight:700}
#djhOpg .rk small.mk{display:block;font-size:11.5px;font-weight:400;color:#5C6E7E} #djhOpg .rk button:hover small.mk{color:#fff}
/* tastatur: tydelig fokusring (computer først) */
#djhOpg :focus-visible,.djhPil:focus-visible{outline:3px solid #E58A00;outline-offset:2px}
#djhOpg .rk button:focus-visible{background:#14202B;color:#fff} #djhOpg .rk button:focus-visible small.mk{color:#fff}
/* store skærme: større opgaveboks og tekst */
@media (min-width:1700px){ #djhOpg{width:380px;font-size:16px} #djhOpg .opg{font-size:18px} #djhOpg .trin{font-size:14px}
  #djhOpg .svarliste .svar,#djhOpg .efter,#djhOpg .rk button,#djhOpg .rk a{font-size:15px} #djhOpg .rk small.mk{font-size:13px} }
</style>
<div id="djhPile" aria-label="Gå-pile"></div>
<div id="djhOpg" role="region" aria-label="Opgave" hidden>
  <div class="hd"><b>Opgave</b><button type="button" class="min" title="Mindre / større" aria-label="Gør opgaveboksen mindre eller større">&#x2212;</button></div>
  <div class="bd"></div>
</div>
<script id="djh-lag-js">
(function(){
  var PILE=__PILE__, OPG=__OPG__;   /* fra links/gaa-pile.csv og links/opgaver.csv */
  var B=window.DJHBro;   /* broen til 3DVista (tur/djh-bro.js) */
  function kamera(){ var s=B.sted(); return s && s.panorama ? s : null; }
  function gaaTil(pano){ B.gaa(pano); }
  var R=Math.PI/180;
  function retning(yaw,pitch){ return [Math.cos(pitch*R)*Math.sin(yaw*R), Math.sin(pitch*R), Math.cos(pitch*R)*Math.cos(yaw*R)]; }

  /* ── gå-pile: samme billede og størrelse som 3DVistas egne pile; ligger fladt på kuglen og projiceres som i 3DVista ── */
  var PB=__PILBILLEDE__||{url:null,hfov:9,vfov:9}, PS=256;
  var lag=document.getElementById('djhPile'), tip=document.createElement('div'); tip.className='djhPilT'; lag.appendChild(tip);
  var PEL=PILE.map(function(p){
    var b=document.createElement(PB.url?'img':'div'); b.className='djhPil'; b.hidden=true; b.setAttribute('role','button'); b.setAttribute('tabindex','0');
    b.setAttribute('aria-label',p.tekst||('Gå til '+p.til)); b.draggable=false;
    if(PB.url){ b.src=PB.url; b.alt=''; } else { b.style.cssText='width:'+PS+'px;height:'+PS+'px;border-radius:50%;border:24px solid #fff;box-sizing:border-box'; }
    b.width=PS; b.height=PS; b.style.width=PS+'px'; b.style.height=PS+'px';
    b.onclick=function(){ tip.style.display='none'; gaaTil(p.til); };
    b.onkeydown=function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); gaaTil(p.til); } };
    b.onmouseenter=function(){ if(p.tekst){ tip.textContent=p.tekst; tip.style.display='block'; b.__tip=true; } };
    b.onmouseleave=function(){ tip.style.display='none'; b.__tip=false; };
    lag.appendChild(b); return b; });
  /* homografi: kvadratet 0..PS afbildes på fire projicerede hjørner (matrix3d) */
  function loes(A,bv){ var n=8,i,j,k; for(i=0;i<n;i++){ var m=i; for(k=i+1;k<n;k++) if(Math.abs(A[k][i])>Math.abs(A[m][i])) m=k;
      var tA=A[i];A[i]=A[m];A[m]=tA; var tb=bv[i];bv[i]=bv[m];bv[m]=tb; if(Math.abs(A[i][i])<1e-12) return null;
      for(k=i+1;k<n;k++){ var f=A[k][i]/A[i][i]; for(j=i;j<n;j++) A[k][j]-=f*A[i][j]; bv[k]-=f*bv[i]; } }
    var x=new Array(n); for(i=n-1;i>=0;i--){ var s=bv[i]; for(j=i+1;j<n;j++) s-=A[i][j]*x[j]; x[i]=s/A[i][i]; } return x; }
  function matrix(d){ var s=[[0,0],[PS,0],[PS,PS],[0,PS]], A=[], bv=[];
    for(var i=0;i<4;i++){ var X=s[i][0],Y=s[i][1],u=d[i][0],v=d[i][1];
      A.push([X,Y,1,0,0,0,-u*X,-u*Y]); bv.push(u); A.push([0,0,0,X,Y,1,-v*X,-v*Y]); bv.push(v); }
    var h=loes(A,bv); if(!h) return null;
    return 'matrix3d('+[h[0],h[3],0,h[6], h[1],h[4],0,h[7], 0,0,1,0, h[2],h[5],0,1].join(',')+')'; }
  function lærred(){ return B.billede(); }
  function tegnPile(k){
    var vr=lærred(), W=vr.width, Hh=vr.height, fo=(W/2)/Math.tan((k?k.hfov:90)*R/2);
    var cy=k?Math.cos(k.yaw*R):1, sy=k?Math.sin(k.yaw*R):0, cp=k?Math.cos(k.pitch*R):1, sp=k?Math.sin(k.pitch*R):0;
    function proj(v){ var x1=v[0]*cy-v[2]*sy, z1=v[0]*sy+v[2]*cy, y2=v[1]*cp-z1*sp, z2=v[1]*sp+z1*cp;
      return z2<0.05?null:[vr.left+W/2+fo*x1/z2, vr.top+Hh/2-fo*y2/z2]; }
    PILE.forEach(function(p,i){ var b=PEL[i]; if(!k || p.fra!==k.pano){ b.hidden=true; if(b.__tip) tip.style.display='none'; return; }
      var a=p.yaw*R, e=p.pitch*R, c=retning(p.yaw,p.pitch), r=[Math.cos(a),0,-Math.sin(a)], u=[-Math.sin(e)*Math.sin(a),Math.cos(e),-Math.sin(e)*Math.cos(a)];
      var hw=Math.tan(PB.hfov*R/2), hh=Math.tan(PB.vfov*R/2), hj=[[-1,1],[1,1],[1,-1],[-1,-1]].map(function(q){
        return proj([c[0]+q[0]*hw*r[0]+q[1]*hh*u[0], c[1]+q[0]*hw*r[1]+q[1]*hh*u[1], c[2]+q[0]*hw*r[2]+q[1]*hh*u[2]]); });
      if(hj.some(function(q){ return !q; })){ b.hidden=true; return; }
      var mx=Math.min.apply(null,hj.map(function(q){return q[0];})), Mx=Math.max.apply(null,hj.map(function(q){return q[0];})), My=Math.max.apply(null,hj.map(function(q){return q[1];}));
      if(Mx<vr.left-20||mx>vr.left+W+20){ b.hidden=true; return; }
      var m=matrix(hj); if(!m){ b.hidden=true; return; }
      b.hidden=false; b.style.transform=m;
      if(b.__tip){ tip.style.left=((mx+Mx)/2)+'px'; tip.style.top=(My+6)+'px'; } });
  }
  /* når turen viser et vindue (2D-model, info m.m.), skjules pile, opgaveboks og kort */
  var vinduT=0;
  function vindue(){ var nu=Date.now(); if(nu-vinduT<400) return; vinduT=nu; document.body.classList.toggle('djhVindue',B.vindueAabent()); }

  /* ── opgaveboks: et trin ad gangen; trinnet er løst, når man står det rigtige sted og kigger den rigtige vej ── */
  var boks=document.getElementById('djhOpg'), bd=boks.querySelector('.bd'), NOGLE='djh360:co2-rack', opg=null, trin=0, fundet=false;
  function laes(){ try{ return JSON.parse(localStorage.getItem(NOGLE)||'{}')||{}; }catch(e){ return {}; } }
  function gem(d){ try{ localStorage.setItem(NOGLE,JSON.stringify(d)); }catch(e){} }
  function status(){ var d=laes(); return (d.opgaveTrin||{}); }
  function gemTrin(){ var d=laes(); d.opgaveTrin=d.opgaveTrin||{}; d.opgaveTrin[opg.id]=trin; gem(d); }
  function loest(){ var d=laes(); d.missioner=d.missioner||{}; d.missioner[opg.id]=new Date().toISOString().slice(0,10); gem(d); }
  function esc(s){ var e=document.createElement('span'); e.textContent=s; return e.innerHTML; }
  /* tastatur: når boksen tegnes om, flyttes fokus til den næste knap, så man ikke mister sin plads */
  function vis(){ var f=boks.contains(document.activeElement); tegnOpg();
    if(f){ var b=bd.querySelector('.svar:not([disabled]),.videre,.igen,.hjaelp,button,a'); if(b) try{ b.focus(); }catch(e){} } }
  function tegnOpg(){
    if(guide){ visGuide(); return; }
    if(!opg){ bd.innerHTML='<p style="margin:0 0 8px">Vælg en opgave:</p><div class="rk">'+OPG.map(function(o,i){ return '<button type="button" data-i="'+i+'">'+esc(o.titel)+(o.maerke?'<small class="mk">'+esc(o.maerke)+'</small>':'')+'</button>'; }).join('')+'</div>'+
        '<p class="trin" style="margin:10px 0 4px">Eller se den som guidet rundtur med oplæsning:</p><div class="rk">'+OPG.map(function(o,i){ return '<button type="button" data-g="'+i+'">&#x25B6; '+esc(o.titel)+'</button>'; }).join('')+'</div>'+
        '<p class="trin" style="margin:10px 0 0"><a href="../2D/mit-forloeb.html" target="_blank" rel="noopener">Se mit forløb og mine resultater</a> · <a href="../2D/fotos.html" target="_blank" rel="noopener">Nærbilleder</a> · <a href="../2D/fotoquiz.html" target="_blank" rel="noopener">Fotoquiz</a> · <a href="../2D/ordliste.html" target="_blank" rel="noopener">Ordliste</a></p>';
      Array.prototype.forEach.call(bd.querySelectorAll('[data-i]'),function(b){ b.onclick=function(){ start(OPG[+b.dataset.i]); }; });
      Array.prototype.forEach.call(bd.querySelectorAll('[data-g]'),function(b){ b.onclick=function(){ startGuide(OPG[+b.dataset.g]); }; }); boks.querySelector('.hd b').textContent='Opgave'; return; }
    boks.querySelector('.hd b').textContent=opg.titel;
    var n=opg.trin.length;
    if(trin>=n){ bd.innerHTML='<div class="bar"><i style="width:100%"></i></div><p class="ok">✓ Opgaven er løst!</p><p style="margin:0 0 8px">Godt gået. Tal med din makker om svarene på spørgsmålene undervejs.</p>'+
      (function(){ var q=(laes().quiz||{})[opg.id]; return q&&q.forsoeg?'<p class="trin" style="margin:0 0 8px">Quiz: '+q.rigtige+' rigtige ud af '+q.forsoeg+' svar.</p>':''; })()+
      '<div class="rk"><button type="button" class="igen">Start forfra</button><button type="button" class="andre">Andre opgaver</button></div>';
      bd.querySelector('.igen').onclick=function(){ trin=0; fundet=false; quizOk={}; var d=laes(); if(d.quiz) delete d.quiz[opg.id]; gem(d); gemTrin(); vis(); }; bd.querySelector('.andre').onclick=function(){ opg=null; vis(); }; return; }
    var s=opg.trin[trin];
    bd.innerHTML='<div class="bar"><i style="width:'+Math.round(100*trin/n)+'%"></i></div><div class="trin">Trin '+(trin+1)+' af '+n+'</div><p class="opg">'+esc(s.tekst)+'</p>'+
      (fundet?'<p class="ok">✓ Fundet!</p>'+(quizMangler(s)?quizHtml(s):(s.efter?'<p class="efter">'+esc(s.efter)+'</p>':'')):'<p class="trin" style="margin:0 0 8px">Brug pilene, plantegningen eller rørdiagrammet nederst til venstre.</p>')+
      '<div class="rk">'+(fundet?(quizMangler(s)?'':'<button type="button" class="prim videre">Næste trin →</button>'):'<button type="button" class="hjaelp">Vis vej</button>')+'<button type="button" class="andre">Andre opgaver</button></div>';
    Array.prototype.forEach.call(bd.querySelectorAll('.svar'),function(b){ b.onclick=function(){
      if(b.dataset.r==='1'){ quizOk[opg.id+':'+trin]=true; gemPoint(true,s); vis(); }
      else { b.classList.add('forkert'); b.disabled=true; b.textContent='✗ '+b.textContent; b.setAttribute('aria-label','Forkert: '+b.textContent.slice(2)); gemPoint(false,s,b.dataset.f);
        var n=bd.querySelector('.svar:not([disabled])'); if(n) n.focus(); } }; });
    var v=bd.querySelector('.videre'); if(v) v.onclick=function(){ trin++; fundet=false; gemTrin(); if(trin>=opg.trin.length) loest(); vis(); };
    var h=bd.querySelector('.hjaelp'); if(h) h.onclick=function(){ B.gaa(s.p,s.yaw,s.pitch); };
    bd.querySelector('.andre').onclick=function(){ opg=null; vis(); };
  }
  /* quiz: et spørgsmål efter «Fundet!»; rigtigt svar låser «Næste trin» op */
  var quizOk={};
  function quizMangler(s){ return s.spm && s.svar && !quizOk[opg.id+':'+trin]; }
  function bland(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)), x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
  function quizHtml(s){ return '<p class="spm"><b>Spørgsmål:</b> '+esc(s.spm)+'</p><div class="svarliste">'+
      bland([{t:s.svar,r:1,f:''}].concat(s.forkerte.map(function(f,i){ return {t:f,r:0,f:i}; }))).map(function(o){ return '<button type="button" class="svar" data-r="'+o.r+'" data-f="'+o.f+'">'+esc(o.t)+'</button>'; }).join('')+'</div>'; }
  function gemPoint(rigtig,s,f){ var d=laes(); d.quiz=d.quiz||{}; var q=d.quiz[opg.id]=d.quiz[opg.id]||{rigtige:0,forsoeg:0}; q.forsoeg++; if(rigtig) q.rigtige++;
    /* pr. spørgsmål (til lærersiden): første gang eleven møder spørgsmålet. f = antal klik, v = valgte forkerte svar, r = 1 når løst. Låses, når det er løst. */
    if(s && s.h){ d.spm=d.spm||{}; var k=opg.id+':'+trin, x=d.spm[k];
      if(!x || x.h!==s.h) x=d.spm[k]={h:s.h,f:0,r:0,v:{}};
      if(!x.r){ x.f++; if(rigtig) x.r=1; else x.v[f]=(x.v[f]||0)+1; } }
    gem(d); }
  /* guidet rundtur: turen flytter sig selv fra trin til trin og læser teksten op (browserens danske stemme) */
  var guide=null, SS=window.speechSynthesis;
  function stemme(){ if(!SS) return null; var v=SS.getVoices().filter(function(x){ return /^da/i.test(x.lang); }); return v[0]||null; }
  function startGuide(o){ guide={o:o,i:0,pause:false,t:null}; boks.querySelector('.hd b').textContent='Guidet rundtur'; guideTrin(); }
  function stopGuide(){ if(SS) SS.cancel(); if(guide) clearTimeout(guide.t); guide=null; opg=null; vis(); }
  function guideTrin(){ var g=guide; if(!g) return; if(SS) SS.cancel(); clearTimeout(g.t);
    if(g.i>=g.o.trin.length){ visGuide(true); return; }
    var s=g.o.trin[g.i]; B.gaa(s.p,s.yaw,s.pitch);
    visGuide(); var tale=s.tekst.replace(/[.]$/,'')+'. '+(s.efter||'');
    if(SS && window.SpeechSynthesisUtterance){ var u=new SpeechSynthesisUtterance(tale); u.lang='da-DK'; var v=stemme(); if(v) u.voice=v; u.rate=0.95;
      u.onend=function(){ if(guide===g && !g.pause) g.t=setTimeout(function(){ g.i++; guideTrin(); },1800); }; setTimeout(function(){ if(guide===g) SS.speak(u); },900); }
    else g.t=setTimeout(function(){ g.i++; guideTrin(); },9000); }
  function visGuide(slut){ var g=guide; if(!g) return; var n=g.o.trin.length;
    if(slut){ bd.innerHTML='<div class="bar"><i style="width:100%"></i></div><p class="ok">Rundturen er slut.</p><div class="rk"><button type="button" class="prim gopg">Løs den som opgave</button><button type="button" class="gstop">Luk</button></div>';
      bd.querySelector('.gopg').onclick=function(){ var o=g.o; guide=null; start(o); }; bd.querySelector('.gstop').onclick=stopGuide; return; }
    var s=g.o.trin[g.i];
    bd.innerHTML='<div class="bar"><i style="width:'+Math.round(100*g.i/n)+'%"></i></div><div class="trin">'+esc(g.o.titel)+' · '+(g.i+1)+' af '+n+'</div><p class="opg">'+esc(s.tekst)+'</p>'+(s.efter?'<p class="efter">'+esc(s.efter)+'</p>':'')+
      '<div class="rk"><button type="button" class="gfor" '+(g.i?'':'disabled')+'>&#x23EE;</button><button type="button" class="prim gpause">'+(g.pause?'&#x25B6; Fortsæt':'&#x23F8; Pause')+'</button><button type="button" class="gnaeste">&#x23ED;</button><button type="button" class="gstop">Stop</button></div>';
    bd.querySelector('.gfor').onclick=function(){ g.i=Math.max(0,g.i-1); g.pause=false; guideTrin(); };
    bd.querySelector('.gnaeste').onclick=function(){ g.i++; g.pause=false; guideTrin(); };
    bd.querySelector('.gstop').onclick=stopGuide;
    bd.querySelector('.gpause').onclick=function(){ g.pause=!g.pause; if(g.pause){ if(SS) SS.cancel(); clearTimeout(g.t); visGuide(); } else { g.i++; guideTrin(); } }; }
  function start(o){ opg=o; trin=Math.min(status()[o.id]||0,o.trin.length); fundet=false; vis(); }
  function tjek(k){ if(guide || !opg || fundet || trin>=opg.trin.length || !k) return; var s=opg.trin[trin]; if(k.pano!==s.p) return;
    if(s.yaw!=null){ var a=retning(k.yaw,k.pitch), b=retning(s.yaw,s.pitch), c=Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])); if(Math.acos(c)/R>s.margin) return; }
    fundet=true; vis(); }
  boks.querySelector('.min').onclick=function(){ var l=boks.classList.toggle('lille'); this.innerHTML=l?'&#x25A2;':'&#x2212;'; };

  /* én løkke til begge: læser kameraet hver skærmopdatering */
  function loop(){ vindue(); var k=kamera(); tegnPile(k); tjek(k); requestAnimationFrame(loop); }
  window.addEventListener('load',function(){ setTimeout(function(){ if(OPG.length){ boks.hidden=false; if(OPG.length===1) start(OPG[0]); else vis(); } requestAnimationFrame(loop); },1500); });
})();
</script>
"""

# ── rørdiagrammet som plantegning: ?plan=1 viser kun diagrammet; klik på en komponent med sted i turen sender koden til turen ──
PLAN_RD = """
<style id="plan-css">
html.plan,html.plan body{overflow:hidden;height:100%;background:#fff}
html.plan body *{visibility:hidden}
html.plan #pidwrap,html.plan #pidwrap *{visibility:visible}
html.plan #pidwrap{position:fixed;inset:0;border:0;border-radius:0;z-index:50}
html.plan #pid{height:100vh}
html.plan.mini .ptip{display:none!important}
html.plan #pid .c.tur > :not(.hit):not(text){filter:drop-shadow(0 0 2.5px #C8287A)}
html.plan #pid .c.her > :not(.hit):not(text){filter:drop-shadow(0 0 4px #C8287A) drop-shadow(0 0 2px #C8287A)}
.ptip .tur{color:#F9A8D4;font-weight:600;margin-top:3px}
</style>
<script id="plan-js">
(function(){
  var Q=new URLSearchParams(location.search); if(Q.get('plan')!=='1' || typeof svg==='undefined') return;
  var H=document.documentElement; H.classList.add('plan'); if(Q.get('mini')==='1') H.classList.add('mini');
  function grupper(){ return Array.prototype.filter.call(svg.querySelectorAll('g'),function(g){ return g.__c; }); }
  grupper().forEach(function(g){ if(TURLINK[g.__c.id]) g.classList.add('tur'); });
  /* tooltip: «Klik: gå hertil i turen» */
  svg.addEventListener('pointermove',function(e){ var c=compOf(e.target), tip=document.getElementById('tip');
    if(c && TURLINK[c.id] && tip && tip.style.display==='block' && !tip.querySelector('.tur')){
      var d=document.createElement('div'); d.className='tur'; d.textContent='Klik: gå hertil i 360-turen'; tip.appendChild(d); } });
  /* klik: send koden til turen (før rørdiagrammets eget klik) */
  svg.addEventListener('click',function(e){ if(window.drag&&window.drag.moved) return; var c=compOf(e.target);
    if(c && TURLINK[c.id] && parent!==window){ e.stopImmediatePropagation(); parent.postMessage({djhTur:TURLINK[c.id],komp:c.id},'*'); } },true);
  /* turen fortæller, hvor man står: komponenterne dér lyser */
  window.addEventListener('message',function(e){ var m=e.data; if(!m || !m.djhHer) return;
    grupper().forEach(function(g){ g.classList.toggle('her', m.djhHer.indexOf(TURLINK[g.__c.id])>=0 && (!m.komp || m.komp===g.__c.id || TURLINK[m.komp]===TURLINK[g.__c.id])); }); });
  window.addEventListener('resize',function(){ if(typeof fitAll==='function') fitAll(); });
})();
</script>
"""

# ── plantegningen i turen: lille kort nederst til venstre, klik for stort; klik på komponent = gå dertil i turen ──
PLAN_TUR = """
<style id="djh-plan">
#djhPlan{position:fixed;left:12px;bottom:12px;z-index:40;width:380px;height:250px;background:#fff;border:2px solid #14202B;border-radius:6px;
  box-shadow:0 6px 20px #0005;overflow:hidden;font:14px/1.3 "Segoe UI",system-ui,sans-serif;color:#14202B;transition:all .25s ease}
#djhPlan .hd{position:absolute;left:0;right:0;top:0;height:36px;display:flex;align-items:center;gap:4px;padding:0 4px 0 4px;background:#14202BE6;color:#fff;z-index:2}
#djhPlan .faner{display:flex;gap:2px;flex:1;min-width:0;overflow-x:auto;scrollbar-width:none}#djhPlan .faner::-webkit-scrollbar{display:none}
#djhPlan .faner button{font-size:13.5px;font-weight:600;padding:0 10px;color:#A9BBCB;border-radius:4px 4px 0 0;white-space:nowrap}
#djhPlan .faner button[aria-selected="true"]{color:#14202B;background:#fff}
#djhPlan .hd small{color:#A9BBCB;font-size:12.5px;display:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:40vw}
#djhPlan button{appearance:none;border:0;background:transparent;color:#fff;font:inherit;font-size:18px;min-width:34px;height:34px;cursor:pointer;border-radius:4px}
#djhPlan .hd > button:hover,#djhPlan .hd > button:focus-visible,#djhPlan .faner button:not([aria-selected="true"]):hover{background:#ffffff26;outline:none}
#djhPlan iframe{position:absolute;left:0;top:36px;width:100%;height:calc(100% - 36px);border:0;background:#fff}
#djhPlan iframe[hidden]{display:none}
#djhPlan .fang{position:absolute;left:0;right:0;top:36px;bottom:0;cursor:zoom-in;z-index:1}
#djhPlan.stor{left:4vw;bottom:5vh;width:92vw;height:86vh}
#djhPlan.stor .fang{display:none} #djhPlan.stor .hd small{display:inline}
#djhPlan.skjult{width:380px;height:36px} #djhPlan.skjult iframe,#djhPlan.skjult .fang,#djhPlan.skjult .stoer{display:none}
#djhPlan .find{position:absolute;left:0;top:36px;right:0;bottom:0;overflow:auto;padding:8px 10px;background:#fff}
#djhPlan .find[hidden]{display:none}
#djhPlan .find input{width:100%;font:inherit;font-size:14px;padding:6px 8px;border:1px solid #C9D6E0;border-radius:4px}
#djhPlan .find ul{list-style:none;margin:6px 0 0;padding:0}
#djhPlan .find li button{display:block;width:100%;text-align:left;color:#14202B;font-size:14px;height:auto;padding:5px 6px;border-radius:4px}
#djhPlan .find li button:hover,#djhPlan .find li button:focus-visible{background:#E9EEF3;outline:none}
#djhPlan .find li small{color:#5C6E7E}
#djhPlan .faner button{padding:0 8px;flex:none}
#djhDelt{position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:60;background:#14202B;color:#fff;font:14px "Segoe UI",system-ui,sans-serif;padding:8px 14px;border-radius:6px;display:none}
#djhPlanBag{position:fixed;inset:0;background:#0007;z-index:39;display:none} #djhPlan.stor + #djhPlanBag{display:block}
#djhPlan.ret,#djhPlan.ret.stor{left:auto;right:12px;top:12px;bottom:12px;width:min(50vw,900px);height:auto} #djhPlan.ret .fang,#djhPlan.ret + #djhPlanBag{display:none!important} #djhPlan.ret.skjult{top:auto;height:36px}
#djhPlan :focus-visible{outline:3px solid #E58A00!important;outline-offset:-3px}
@media (min-width:1700px){ #djhPlan{font-size:16px} #djhPlan:not(.stor):not(.ret):not(.skjult){width:480px;height:320px} #djhPlan.skjult{width:480px}
  #djhPlan .faner button{font-size:15px} #djhPlan .find input,#djhPlan .find li button{font-size:16px} }
@media (max-width:640px){ #djhPlan:not(.stor){width:calc(100vw - 24px)} #djhPlan:not(.stor):not(.skjult){height:170px} #djhPlan .del,#djhPlan:not(.stor) .stoer{display:none} #djhPlan.stor{left:2vw;width:96vw;bottom:2vh;height:90vh} }
</style>
<div id="djhPlan" class="skjult" role="region" aria-label="Plantegning og rørdiagram">
  <div class="hd"><div class="faner" role="tablist">
      <button type="button" role="tab" data-fane="plan" aria-selected="true">Plantegning</button>
      <button type="button" role="tab" data-fane="rd" aria-selected="false">Rørdiagram</button>
      <button type="button" role="tab" data-fane="drift" aria-selected="false">Drift</button>
      <button type="button" role="tab" data-fane="find" aria-selected="false">Find</button></div>
    <small></small>
    <button type="button" class="del" title="Kopiér et link til det, du ser nu" aria-label="Del dette sted">&#x1F517;</button>
    <button type="button" class="stoer" title="Større / mindre" aria-label="Større eller mindre">&#x2922;</button>
    <button type="button" class="vis" title="Skjul / vis" aria-label="Skjul eller vis kortet">&#x2212;</button></div>
  <div class="fang" title="Klik for at åbne"></div>
</div>
<div id="djhPlanBag"></div><div id="djhDelt" role="status"></div>
<script id="djh-plan-js">
(function(){
  var B=window.DJHBro;   /* broen til 3DVista (tur/djh-bro.js) */
  var HASH=__HASH__;   /* fra links/qr-koder.csv */
  var TITLER=__TITLER__;   /* fra links/qr-koder.csv */
  var RET=/[?&]ret=1/.test(location.search);   /* ret-tilstand: tur/index.htm?ret=1 – kortet står ved siden af billedet, og punkterne kan flyttes */
  var SRC={plan:'../2D/plantegning.html?'+(RET?'ret=1':'mini=1'), rd:'../2D/roerdiagram.html?plan=1&mini=1', drift:'../2D/driftsbillede.html?mini=1'};
  var HJ={plan:'Klik på et punkt for at gå derhen', rd:'Klik på en komponent for at gå derhen', drift:'Træk i udetemperaturen og se trykkene ændre sig', find:'Skriv et navn, fx «receiver»'};
  var p=document.getElementById('djhPlan'), bag=document.getElementById('djhPlanBag'), FR={}, fane='plan', komp=null, pos={pano:null,yaw:null};
  try{ if(localStorage.getItem('djhPlanFane')==='rd') fane='rd'; }catch(e){}
  function medie(h){ return decodeURIComponent((h.match(/media-name=([^&]*)/)||[])[1]||''); }
  function findPanel(){ var d=document.createElement('div'); d.className='find';
    d.innerHTML='<input type="search" placeholder="Søg komponent eller sted" aria-label="Søg komponent eller sted"><ul></ul>';
    var inp=d.querySelector('input'), ul=d.querySelector('ul');
    function liste(){ var q=inp.value.trim().toLowerCase(); ul.innerHTML='';
      Object.keys(TITLER).filter(function(k){ return !q || (TITLER[k]+' '+k).toLowerCase().indexOf(q)>=0; }).forEach(function(k){
        var li=document.createElement('li'), b=document.createElement('button'); b.type='button';
        b.innerHTML=''; b.appendChild(document.createTextNode(TITLER[k]+' ')); var s=document.createElement('small'); s.textContent=medie(HASH[k]).replace(/^p[0-9]+_/,''); b.appendChild(s);
        b.onclick=function(){ komp=null; gaa(HASH[k]); }; li.appendChild(b); ul.appendChild(li); }); }
    inp.addEventListener('input',liste); liste(); p.appendChild(d); setTimeout(function(){ try{ inp.focus(); }catch(e){} },50); return d; }
  function ramme(f){ if(FR[f]) return FR[f]; if(f==='find') return FR[f]=findPanel(); var r=document.createElement('iframe'); r.title=f==='plan'?'Plantegning':'Rørdiagram'; r.src=SRC[f];
    r.onload=function(){ mini(f,!p.classList.contains('stor')); meld(true); }; p.appendChild(r); return FR[f]=r; }
  function meld(alt){ var her=Object.keys(HASH).filter(function(k){ return medie(HASH[k])===pos.pano; });
    if(FR.rd && FR.rd.contentWindow) FR.rd.contentWindow.postMessage({djhHer:her,komp:komp},'*');
    if(FR.plan && FR.plan.contentWindow) FR.plan.contentWindow.postMessage({djhPos:pos},'*'); }
  function mini(f,m){ if(RET) m=false; var r=FR[f]; if(r) try{ r.contentWindow.document.documentElement.classList.toggle('mini',m); r.contentWindow.fitAll(); }catch(e){} }
  function visFane(f){ fane=f; try{ localStorage.setItem('djhPlanFane',f); }catch(e){}
    ramme(f); Object.keys(FR).forEach(function(k){ FR[k].hidden=k!==f; });
    Array.prototype.forEach.call(p.querySelectorAll('.faner button'),function(b){ b.setAttribute('aria-selected',String(b.dataset.fane===f)); });
    p.querySelector('.hd small').textContent=HJ[f]; }
  function stor(ja){ p.classList.toggle('stor',ja); p.classList.remove('skjult'); visFane(fane); Object.keys(FR).forEach(function(k){ mini(k,!ja); });
    p.querySelector('.vis').innerHTML=ja?'&#x2715;':'&#x2212;'; }
  function skjul(){ p.classList.remove('stor'); p.classList.add('skjult'); p.querySelector('.vis').innerHTML='&#x25A2;'; }
  Array.prototype.forEach.call(p.querySelectorAll('.faner button'),function(b){ b.onclick=function(){ visFane(b.dataset.fane); if(p.classList.contains('skjult')) stor(false); }; });
  p.querySelector('.fang').onclick=function(){ stor(true); };
  /* del dette sted: link med panorama og kigge-retning */
  p.querySelector('.del').onclick=function(){ var u=location.href.split('#')[0], h=B.hash(B.sted());
    var t=document.getElementById('djhDelt'), link=u+h;
    function vis(s){ t.textContent=s; t.style.display='block'; clearTimeout(t.__t); t.__t=setTimeout(function(){ t.style.display='none'; },2500); }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(link).then(function(){ vis('Link kopieret – send det til en makker'); },function(){ prompt('Kopiér linket:',link); });
    else prompt('Kopiér linket:',link); };
  p.querySelector('.stoer').onclick=function(){ stor(!p.classList.contains('stor')); };
  p.querySelector('.vis').onclick=function(){ if(p.classList.contains('stor')) stor(false); else if(p.classList.contains('skjult')) stor(false); else skjul(); };
  bag.onclick=function(){ stor(false); };
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && p.classList.contains('stor')) stor(false); });
  function gaa(h){ B.gaaHash(h); if(!RET) stor(false); }
  window.addEventListener('message',function(e){ var m=e.data; if(!m) return;
    if(m.djhTur && HASH[m.djhTur]){ komp=m.komp; gaa(HASH[m.djhTur]); }
    else if(m.djhPano){ komp=null; gaa('#media-name='+encodeURIComponent(m.djhPano)); } });
  /* hvor står man, og hvilken vej kigger man? (spørger turen fire gange i sekundet) */
  setInterval(function(){ try{ var s=B.sted(); if(!s) return;
    var n={pano:s.pano, yaw:s.yaw!=null?Math.round(s.yaw):null};
    if(n.pano!==pos.pano){ if(pos.pano!==null) komp=null; pos=n; meld(); } else if(n.yaw!==pos.yaw){ pos=n; if(FR.plan&&FR.plan.contentWindow) FR.plan.contentWindow.postMessage({djhPos:pos},'*'); } }catch(e){} },250);
  /* vis kortet, når turen er indlæst (skjult på små skærme, indtil man åbner det) */
  if(RET){ p.classList.add('ret'); fane='plan'; }
  window.addEventListener('load',function(){ setTimeout(function(){ if(RET) stor(true); else if(innerWidth>640) stor(false); else skjul(); },1500); });
})();
</script>
"""

QR_ARK = r'''<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>QR-koder til 360-turen</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"></script>
<style>
body{margin:0;font:15px/1.4 "Segoe UI",system-ui,sans-serif;color:#14202B;background:#fff}
main{max-width:960px;margin:0 auto;padding:20px 16px}
h1{font-size:22px;margin:0 0 4px} .hjaelp{color:#5C6E7E;margin:0 0 16px}
.ark{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:14px}
.kort{border:1px dashed #b8c4cf;border-radius:8px;padding:12px;text-align:center;break-inside:avoid}
.kort svg{width:160px;height:160px} .kort b{display:block;margin-top:6px} .kort small{color:#5C6E7E;word-break:break-all}
@media print{ .hjaelp{display:none} main{padding:0} .kort{border-color:#999} }
</style></head><body><main>
<h1>QR-koder til 360-turen</h1>
<p class="hjaelp">Scan en kode for at starte turen ved komponenten. Udskriv med Ctrl+P. Koderne laves ud fra adressen, siden er åbnet fra – åbn den fra den rigtige adresse før udskrift.</p>
<div class="ark" id="ark"></div>
</main><script>
var KODER=__KODER__;
var ark=document.getElementById('ark');
KODER.forEach(function(k){
  var url=location.href.replace(/[^\/]*([?#].*)?$/,'')+k.kode+'/', d=document.createElement('div'), svg='';
  d.className='kort';
  try{ var q=qrcode(0,'M'); q.addData(url); q.make(); svg=q.createSvgTag({cellSize:4,margin:2,scalable:true}); }catch(e){ svg='<p>QR-biblioteket kunne ikke indlæses.</p>'; }
  d.innerHTML=svg+'<b></b><small></small>'; d.querySelector('b').textContent=k.titel; d.querySelector('small').textContent=url; ark.appendChild(d);
});
</script></body></html>
'''

if __name__ == '__main__':
    main()
