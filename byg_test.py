"""Bygger testsiden: 3DVista-turen + modellerne + QR-adresser + udskriftsark i én mappe (site/).

Kør:  python -I byg_test.py  [sti til publiceret 3DVista-tur]

Uden sti bruges 3DVista's seneste preview-eksport af pilot-turen «DJH CO2 - Maskinrum (pilot)».
Når turen publiceres rigtigt fra 3DVista (Publish -> Web), så angiv den mappe i stedet.
"""
import importlib.util, os, pathlib, shutil, sys

HER = pathlib.Path(__file__).resolve().parent
ROD = HER.parent / '360-ture'
STD_TUR = pathlib.Path(os.environ.get('APPDATA', '')) / 'tdv.show' / 'Local Store' / '1F1FF2F0-16B9-C2B4-41B1-5EFEDFF073C0' / 'export'

spec = importlib.util.spec_from_file_location('byg_site', ROD / '_scripts' / 'byg_site.py')
bs = importlib.util.module_from_spec(spec); spec.loader.exec_module(bs)

def main():
    tur = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else STD_TUR
    if not (tur / 'index.htm').exists():
        sys.exit(f'Fandt ingen 3DVista-tur (index.htm) i {tur}')
    site = HER / 'site'
    bs.SITE = site
    bs.main.__globals__['SITE'] = site
    cfg = site / 'staticwebapp.config.json'
    gem = cfg.read_text(encoding='utf8') if cfg.exists() else None
    bs.main()                                   # modeller, forside (og QR fra anlæggenes egne tabeller)
    bs.qr_sider([HER / 'qr-koder.csv'])         # testens QR-tabel (overskriver q/ og qr.html)
    if gem: cfg.write_text(gem, encoding='utf8')
    ud = site / 'tur'
    if ud.exists():
        shutil.rmtree(ud)
    shutil.copytree(tur, ud)
    # forsiden får et link til turen og QR-arket øverst
    idx = site / 'index.html'
    t = idx.read_text(encoding='utf8')
    t = t.replace('<h1>DJH 3D-modeller</h1>', '<h1>DJH 3D-modeller</h1><p><b><a href="tur/index.htm">▶ Start 360-turen</a></b> · <a href="qr.html">QR-koder til udskrift</a></p>', 1)
    idx.write_text(t, encoding='utf8')
    n = sum(1 for _ in ud.rglob('*') if _.is_file())
    mb = sum(f.stat().st_size for f in site.rglob('*') if f.is_file()) / 1e6
    print(f'tur: {n} filer fra {tur}')
    print(f'site i alt: {mb:.0f} MB -> {site}')

if __name__ == '__main__':
    main()
