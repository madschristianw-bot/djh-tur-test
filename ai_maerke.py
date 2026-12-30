"""Sætter AI-mærket på siderne i site/ ud fra tabellen links/ai-maerke.csv.

Kør:  python -I ai_maerke.py          (byg_test.py kører den selv til sidst)
Første række, der passer på siden, gælder. * kan bruges i kolonnen «side». Kan køres igen, så tit man vil.
Siger til (OBS), hvis en side hverken har en række eller står i UDEN."""
import csv, fnmatch, html, json, pathlib, re, shutil, sys

HER = pathlib.Path(__file__).resolve().parent
SITE = HER / 'site'
# sider uden mærket: kompressoren i 3D og dens vejledning har deres eget, QR-siderne er kun koder og henvisninger.
# Tavle 5 er en færdig fil, som en underviser har leveret: den mærkes først, når det er oplyst, om der er brugt AI.
UDEN = ('3D/kompressor-3d.html', '3D/kompressor-laerer.html', 'qr/*', 'tur/lib/*', 'h2-koel/tavle5/*')
GL = re.compile(r'<script src="[^"]*ai-maerke\.js"[^>]*></script>\n?')

def raekker():
    b = (HER / 'links' / 'ai-maerke.csv').read_bytes()
    try: t = b.decode('utf-8-sig')
    except UnicodeDecodeError: t = b.decode('cp1252')
    return list(csv.DictReader(t.splitlines(), delimiter=';'))

def main():
    R, n, obs, brugt = raekker(), 0, [], set()
    for p in sorted([*SITE.rglob('*.html'), *SITE.glob('tur/index.htm')]):
        rel = p.relative_to(SITE).as_posix()
        b = p.read_bytes(); t = b.decode('utf8')
        if any(fnmatch.fnmatch(rel, u) for u in UDEN) or 'http-equiv="refresh"' in t[:1500]: continue
        i = next((i for i, r in enumerate(R) if fnmatch.fnmatch(rel, r['side'])), None)
        if i is None or t.count('</body>') != 1: obs.append(rel); continue
        brugt.add(i)
        d = {k: v.strip() for k, v in R[i].items() if k and k != 'side' and v and v.strip()}
        tag = f'<script src="{"../" * rel.count("/") }ai-maerke.js" data-ai="{html.escape(json.dumps(d, ensure_ascii=False))}"></script>\n'
        ny = GL.sub('', t).replace('</body>', tag + '</body>')
        if ny != t: p.write_bytes(ny.encode('utf8'))
        n += 1
    shutil.copy2(HER / 'lag' / 'ai-maerke.js', SITE / 'ai-maerke.js')
    print(f'AI-mærke: {n} sider (links/ai-maerke.csv)')
    for r in obs: print(f'  OBS: {r} mangler en række i links/ai-maerke.csv')
    for i, r in enumerate(R):
        if i not in brugt: print(f'  OBS: rækken «{r["side"]}» passer ikke på nogen side')
    return 1 if obs else 0

if __name__ == '__main__':
    sys.exit(main())
