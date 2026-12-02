"""Bygger testsiden i site/ med en mappe pr. slags indhold:

  site/tur/   3DVista-turen (pilot «DJH CO2 – Maskinrum»)
  site/2D/    2D-modellerne og rørdiagrammet
  site/3D/    3D-modellerne og lærervejledningen
  site/qr/    korte QR-adresser (qr/<kode>/) og udskriftsarket (qr/index.html)

Alle henvisninger styres af tabellerne i links/ (se «links/LÆS MIG.txt»).

Kør:  python -I byg_test.py  [mappe med publiceret 3DVista-tur]
Uden mappe bruges 3DVista's seneste preview-eksport af pilot-turen.
"""
import sys as _s; _s.stdout.reconfigure(encoding='utf-8', errors='replace')
import csv, html, json, os, pathlib, re, shutil, subprocess, sys, urllib.parse, datetime

HER = pathlib.Path(__file__).resolve().parent
ROD = HER.parent / '360-ture'
MODELLER = ROD / 'co2-rack' / 'modeller'
LINKS = HER / 'links'
SITE = HER / 'site'
STD_TUR = pathlib.Path(os.environ.get('APPDATA', '')) / 'tdv.show' / 'Local Store' / '1F1FF2F0-16B9-C2B4-41B1-5EFEDFF073C0' / 'export'

def tabel(navn):
    f = LINKS / navn
    return list(csv.DictReader(f.read_text(encoding='utf-8-sig').splitlines(), delimiter=';')) if f.exists() else []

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

def main():
    tur = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else STD_TUR
    if not (tur / 'index.htm').exists():
        sys.exit(f'Fandt ingen 3DVista-tur (index.htm) i {tur}')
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
    navne2d = {p.name for p in d2.iterdir()}
    navne3d = {p.name for p in d3.iterdir()}
    # 3D-sidernes links til 2D-sider peger nu ind i 2D-mappen
    for p in d3.glob('*.html'):
        t = p.read_text(encoding='utf8')
        t = re.sub(r'href="([\w\-]+\.html)"', lambda m: f'href="../2D/{m.group(1)}"' if m.group(1) in navne2d else m.group(0), t)
        p.write_text(t, encoding='utf8')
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
    shutil.copytree(tur, dt)
    ix = dt / 'index.htm'
    ti = ix.read_text(encoding='utf8')
    ti = ti.replace('</body>', PLAN_TUR.replace('__HASH__', json.dumps(hashes, ensure_ascii=False)) + '</body>', 1)
    ix.write_text(ti, encoding='utf8')
    nstub = 0
    for p in dt.glob('*.html'):
        if p.name in navne2d:
            p.write_text(omdiriger('../2D/' + p.name, titel(d2 / p.name)), encoding='utf8'); nstub += 1

    # ── forside ──
    def liste(mappe, ps):
        return ''.join(f'<li><a href="{mappe}/{p.name}">{html.escape(titel(p))}</a></li>' for p in sorted(ps) if p.suffix == '.html')
    (SITE / 'index.html').write_text(f'''<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>DJH 360-tur og modeller</title>
<style>body{{margin:0;font:16px/1.5 "Segoe UI",system-ui,sans-serif;color:#14202B;background:#f4f7f9}} main{{max-width:860px;margin:0 auto;padding:24px 16px 40px}}
h1{{font-size:26px;margin:0 0 4px}} h2{{font-size:19px;margin:24px 0 4px}} ul{{margin:0;padding-left:20px}} a{{color:#1F5FA8}} .stor{{font-size:18px;font-weight:600}} .kilde{{font-size:13px;color:#5C6E7E;margin-top:28px}}</style></head>
<body><main><h1>DJH 360-tur og modeller</h1><p>Test af maskinstuen ved køleracket.</p>
<p class="stor"><a href="tur/index.htm">▶ Start 360-turen</a> · <a href="2D/roerdiagram.html">Rørdiagrammet</a> · <a href="qr/">QR-koder til udskrift</a></p>
<h2>3D-modeller</h2><ul>{liste("3D", d3.iterdir())}</ul>
<h2>2D-modeller</h2><ul>{liste("2D", d2.iterdir())}</ul>
<p class="kilde">Bygget {datetime.date.today().strftime("%d-%m-%Y")}.</p></main></body></html>
''', encoding='utf8')

    mb = sum(f.stat().st_size for f in SITE.rglob('*') if f.is_file()) / 1e6
    print(f'2D: {len(navne2d)} filer ({n3} med 3D-knap) · 3D: {len(navne3d)} filer · QR: {len(koder)} koder · rørdiagram til tur: {len(tur_map)} komponenter')
    print(f'tur: {sum(1 for _ in dt.rglob("*") if _.is_file())} filer, {nstub} 2D-sider henviser til 2D-mappen')
    print(f'site i alt: {mb:.0f} MB -> {SITE}')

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
#djhPlan{position:fixed;left:12px;bottom:12px;z-index:40;width:280px;height:200px;background:#fff;border:2px solid #14202B;border-radius:6px;
  box-shadow:0 6px 20px #0005;overflow:hidden;font:14px/1.3 "Segoe UI",system-ui,sans-serif;color:#14202B;transition:all .25s ease}
#djhPlan .hd{position:absolute;left:0;right:0;top:0;height:34px;display:flex;align-items:center;gap:6px;padding:0 4px 0 10px;background:#14202BE6;color:#fff;z-index:2}
#djhPlan .hd b{flex:1;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#djhPlan .hd small{color:#A9BBCB;font-size:12.5px;display:none}
#djhPlan button{appearance:none;border:0;background:transparent;color:#fff;font:inherit;font-size:18px;min-width:34px;height:34px;cursor:pointer;border-radius:4px}
#djhPlan button:hover,#djhPlan button:focus-visible{background:#ffffff26;outline:none}
#djhPlan iframe{position:absolute;left:0;top:34px;width:100%;height:calc(100% - 34px);border:0;background:#fff}
#djhPlan .fang{position:absolute;left:0;right:0;top:34px;bottom:0;cursor:zoom-in;z-index:1}
#djhPlan.stor{left:4vw;bottom:5vh;width:92vw;height:86vh}
#djhPlan.stor .fang{display:none} #djhPlan.stor .hd small{display:inline}
#djhPlan.skjult{width:170px;height:34px;cursor:pointer} #djhPlan.skjult iframe,#djhPlan.skjult .fang,#djhPlan.skjult .stoer{display:none}
#djhPlanBag{position:fixed;inset:0;background:#0007;z-index:39;display:none} #djhPlan.stor + #djhPlanBag{display:block}
@media (max-width:640px){ #djhPlan:not(.stor):not(.skjult){width:170px;height:120px} #djhPlan.stor{left:2vw;width:96vw;bottom:2vh;height:90vh} }
</style>
<div id="djhPlan" class="skjult" role="region" aria-label="Rørdiagram som plantegning">
  <div class="hd"><b>Rørdiagram</b><small>Klik på en komponent for at gå derhen</small>
    <button type="button" class="stoer" title="Større / mindre" aria-label="Større eller mindre">&#x2922;</button>
    <button type="button" class="vis" title="Skjul / vis" aria-label="Skjul eller vis rørdiagrammet">&#x2212;</button></div>
  <div class="fang" title="Klik for at åbne rørdiagrammet"></div>
</div>
<div id="djhPlanBag"></div>
<script id="djh-plan-js">
(function(){
  var HASH=__HASH__;   /* fra links/qr-koder.csv */
  var p=document.getElementById('djhPlan'), bag=document.getElementById('djhPlanBag'), fr=null, her=[], komp=null;
  function ramme(){ if(fr) return; fr=document.createElement('iframe'); fr.title='Rørdiagram'; fr.src='../2D/roerdiagram.html?plan=1&mini=1';
    fr.onload=function(){ meld(); }; p.appendChild(fr); }
  function meld(){ if(fr && fr.contentWindow) fr.contentWindow.postMessage({djhHer:her,komp:komp},'*'); }
  function mini(m){ if(fr) try{ fr.contentWindow.document.documentElement.classList.toggle('mini',m); fr.contentWindow.fitAll(); }catch(e){} }
  function stor(ja){ p.classList.toggle('stor',ja); p.classList.remove('skjult'); ramme(); mini(!ja); p.querySelector('.vis').innerHTML=ja?'&#x2715;':'&#x2212;'; }
  function skjul(){ p.classList.remove('stor'); p.classList.add('skjult'); p.querySelector('.vis').innerHTML='&#x25A2;'; }
  p.querySelector('.fang').onclick=function(){ stor(true); };
  p.querySelector('.stoer').onclick=function(){ stor(!p.classList.contains('stor')); };
  p.querySelector('.vis').onclick=function(){ if(p.classList.contains('stor')) stor(false); else if(p.classList.contains('skjult')){ stor(false); } else skjul(); };
  bag.onclick=function(){ stor(false); };
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && p.classList.contains('stor')) stor(false); });
  window.addEventListener('message',function(e){ var m=e.data; if(!m || !m.djhTur || !HASH[m.djhTur]) return;
    var mn=(HASH[m.djhTur].match(/media-name=([^&]*)/)||[])[1];
    her=Object.keys(HASH).filter(function(k){ return (HASH[k].match(/media-name=([^&]*)/)||[])[1]===mn; }); komp=m.komp;
    location.hash=HASH[m.djhTur].slice(1)+'&n='+Date.now();   /* turen skifter sted ved hashchange; n gør hver adresse ny */
    stor(false); meld(); });
  /* vis kortet, når turen er indlæst (skjult på små skærme, indtil man åbner det) */
  window.addEventListener('load',function(){ setTimeout(function(){ if(innerWidth>640) stor(false); else skjul(); },1500); });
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
