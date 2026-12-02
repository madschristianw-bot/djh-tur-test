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
    # turen: kilder/tur er kopien, der bygges fra. En ny eksport (mappe som argument) erstatter kopien.
    kopi = KILDER / 'tur'
    ny_tur = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else (None if (kopi / 'index.htm').exists() else STD_TUR)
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
    npl = plantegning(tur, d2, tabel('qr-koder.csv'))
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
    print(f'plantegning: {npl} punkter (links/plantegning.csv)')
    print(f'site i alt: {mb:.0f} MB -> {SITE}')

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
        navne = {r['panorama']: f'Punkt {i + 1}' for i, r in enumerate(rows)}
        with open(csvf, 'w', encoding='utf-8-sig', newline='') as fh:
            w = csv.writer(fh, delimiter=';')
            w.writerow(['panorama', 'navn', 'x', 'y', 'retning'])
            for r in rows:
                w.writerow([r['panorama'], navne[r['panorama']], str(r['x']).replace('.', ','), str(r['y']).replace('.', ','), str(r['retning']).replace('.', ',')])
        print(f'  plantegning: skrev {csvf.name} ud fra turens afstande (skønnet placering – ret gerne)')
    tal = lambda v: float((v or '0').replace(',', '.'))
    punkter = []
    for r in tabel('plantegning.csv'):
        pn = r['panorama'].strip()
        ser = [q['titel'].strip() for q in qr if q['panorama'].strip() == pn and not (q.get('hotspot') or '').strip()]
        punkter.append({'p': pn, 'navn': r['navn'].strip(), 'x': tal(r['x']), 'y': tal(r['y']), 'r': tal(r['retning']), 'ser': ser})
    shutil.copy2(billede, d2 / 'plantegning.jpg')
    (d2 / 'plantegning.html').write_text(PLAN_SIDE.replace('__PUNKTER__', json.dumps(punkter, ensure_ascii=False)), encoding='utf8')
    return len(punkter)

PLAN_SIDE = r"""<!doctype html><html lang="da"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Plantegning – maskinrummet</title>
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#fff;font:14px/1.35 "Segoe UI",system-ui,sans-serif;color:#14202B}
svg{display:block;width:100vw;height:100vh;cursor:grab;touch-action:none;user-select:none} svg.flyt{cursor:grabbing}
.pkt{cursor:pointer} .pkt circle.ring{fill:#fff;stroke:#14202B;stroke-width:2.5} .pkt text{font-weight:700;font-size:13px;fill:#14202B;text-anchor:middle;dominant-baseline:central;pointer-events:none}
.pkt:hover circle.ring,.pkt:focus circle.ring{fill:#FCE7F3;stroke:#C8287A} .pkt.her circle.ring{fill:#C8287A;stroke:#fff} .pkt.her text{fill:#fff}
#kegle{fill:#C8287A;opacity:.35;pointer-events:none}
#rum{fill:none;stroke:#C8287A;stroke-width:3;stroke-dasharray:7 5;pointer-events:none}
.tip{position:fixed;display:none;pointer-events:none;max-width:260px;background:#0f172ae8;color:#f8fafc;padding:7px 10px;border-radius:7px;font-size:12.5px;box-shadow:0 6px 18px #0006}
.tip b{color:#FCD34D} .tip .k{color:#F9A8D4;font-weight:600;margin-top:3px}
.knap{position:fixed;right:10px;top:10px;display:flex;gap:6px} .knap button{font:inherit;font-size:16px;min-width:36px;height:36px;border:1px solid #14202B;background:#fff;border-radius:4px;cursor:pointer}
.kilde{position:fixed;left:8px;bottom:6px;font-size:11.5px;color:#5C6E7E;background:#fffc;padding:2px 6px;border-radius:3px}
html.mini .knap,html.mini .kilde,html.mini .tip{display:none!important}
</style></head><body>
<svg id="s" role="img" aria-label="Plantegning med turens punkter i maskinrummet"><image href="plantegning.jpg" x="0" y="0" width="2048" height="953"/>
<rect id="rum" x="525" y="108" width="111" height="118" rx="4"/><g id="g"></g><path id="kegle" d=""/></svg>
<div class="knap"><button id="ind" title="Zoom ind">+</button><button id="ud" title="Zoom ud">−</button><button id="alt" title="Maskinrummet / hele kortet">⤢</button></div>
<div class="kilde">Kort: videncentrets 360-tur (DJHOversigt). Punkternes placering er skønnet ud fra turen.</div>
<div class="tip" id="tip"></div>
<script>
var PUNKTER=__PUNKTER__;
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
  function gaa(){ if(drag&&drag.moved) return; if(parent!==window) parent.postMessage({djhPano:p.p},'*'); }
  a.addEventListener('click',gaa); a.addEventListener('keydown',function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); gaa(); } });
  a.addEventListener('pointermove',function(e){ if(drag&&drag.moved) return;
    tip.innerHTML='<b>'+p.navn+'</b>'+(p.ser.length?'<div>Her ser du: '+p.ser.join(', ')+'</div>':'')+'<div class="k">Klik: gå hertil i 360-turen</div>';
    tip.style.display='block'; var x=e.clientX+14, y=e.clientY+12; if(x+tip.offsetWidth>innerWidth-4) x=e.clientX-tip.offsetWidth-12; if(y+tip.offsetHeight>innerHeight-4) y=e.clientY-tip.offsetHeight-10;
    tip.style.left=x+'px'; tip.style.top=y+'px'; });
  a.addEventListener('pointerleave',function(){ tip.style.display='none'; });
  g.appendChild(a); EL[p.p]=[a,p];
});
skaler(); window.addEventListener('resize',skaler);
/* turen melder, hvor man står og hvilken vej man kigger: punktet lyser, og en kegle viser synsretningen */
window.addEventListener('message',function(e){ var m=e.data; if(!m || !m.djhPos) return; sidstePos=m.djhPos; tegnPos(m.djhPos); });
function tegnPos(pos){ var m={djhPos:pos};
  Object.keys(EL).forEach(function(k){ EL[k][0].classList.toggle('her',k===m.djhPos.pano); });
  var h=EL[m.djhPos.pano]; if(!h){ kegle.setAttribute('d',''); return; }
  var p=h[1], a=(p.r+(m.djhPos.yaw||0))*Math.PI/180, b=35*Math.PI/180, L=(Math.max(R,2.5)*3+14)*K;
  function q(v){ return (p.x+L*Math.sin(v)).toFixed(1)+','+(p.y-L*Math.cos(v)).toFixed(1); }
  kegle.setAttribute('d','M'+p.x+','+p.y+' L'+q(a-b)+' A'+L+','+L+' 0 0 1 '+q(a+b)+' Z');
}
</script></body></html>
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
#djhPlan{position:fixed;left:12px;bottom:12px;z-index:40;width:300px;height:220px;background:#fff;border:2px solid #14202B;border-radius:6px;
  box-shadow:0 6px 20px #0005;overflow:hidden;font:14px/1.3 "Segoe UI",system-ui,sans-serif;color:#14202B;transition:all .25s ease}
#djhPlan .hd{position:absolute;left:0;right:0;top:0;height:36px;display:flex;align-items:center;gap:4px;padding:0 4px 0 4px;background:#14202BE6;color:#fff;z-index:2}
#djhPlan .faner{display:flex;gap:2px;flex:1;min-width:0}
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
#djhPlan.skjult{width:250px;height:36px} #djhPlan.skjult iframe,#djhPlan.skjult .fang,#djhPlan.skjult .stoer{display:none}
#djhPlanBag{position:fixed;inset:0;background:#0007;z-index:39;display:none} #djhPlan.stor + #djhPlanBag{display:block}
@media (max-width:640px){ #djhPlan:not(.stor):not(.skjult){width:200px;height:140px} #djhPlan.stor{left:2vw;width:96vw;bottom:2vh;height:90vh} }
</style>
<div id="djhPlan" class="skjult" role="region" aria-label="Plantegning og rørdiagram">
  <div class="hd"><div class="faner" role="tablist">
      <button type="button" role="tab" data-fane="plan" aria-selected="true">Plantegning</button>
      <button type="button" role="tab" data-fane="rd" aria-selected="false">Rørdiagram</button></div>
    <small></small>
    <button type="button" class="stoer" title="Større / mindre" aria-label="Større eller mindre">&#x2922;</button>
    <button type="button" class="vis" title="Skjul / vis" aria-label="Skjul eller vis kortet">&#x2212;</button></div>
  <div class="fang" title="Klik for at åbne"></div>
</div>
<div id="djhPlanBag"></div>
<script id="djh-plan-js">
(function(){
  var HASH=__HASH__;   /* fra links/qr-koder.csv */
  var SRC={plan:'../2D/plantegning.html?mini=1', rd:'../2D/roerdiagram.html?plan=1&mini=1'};
  var HJ={plan:'Klik på et punkt for at gå derhen', rd:'Klik på en komponent for at gå derhen'};
  var p=document.getElementById('djhPlan'), bag=document.getElementById('djhPlanBag'), FR={}, fane='plan', komp=null, pos={pano:null,yaw:null};
  try{ if(localStorage.getItem('djhPlanFane')==='rd') fane='rd'; }catch(e){}
  function medie(h){ return decodeURIComponent((h.match(/media-name=([^&]*)/)||[])[1]||''); }
  function ramme(f){ if(FR[f]) return FR[f]; var r=document.createElement('iframe'); r.title=f==='plan'?'Plantegning':'Rørdiagram'; r.src=SRC[f];
    r.onload=function(){ mini(f,!p.classList.contains('stor')); meld(true); }; p.appendChild(r); return FR[f]=r; }
  function meld(alt){ var her=Object.keys(HASH).filter(function(k){ return medie(HASH[k])===pos.pano; });
    if(FR.rd && FR.rd.contentWindow) FR.rd.contentWindow.postMessage({djhHer:her,komp:komp},'*');
    if(FR.plan && FR.plan.contentWindow) FR.plan.contentWindow.postMessage({djhPos:pos},'*'); }
  function mini(f,m){ var r=FR[f]; if(r) try{ r.contentWindow.document.documentElement.classList.toggle('mini',m); r.contentWindow.fitAll(); }catch(e){} }
  function visFane(f){ fane=f; try{ localStorage.setItem('djhPlanFane',f); }catch(e){}
    ramme(f); Object.keys(FR).forEach(function(k){ FR[k].hidden=k!==f; });
    Array.prototype.forEach.call(p.querySelectorAll('.faner button'),function(b){ b.setAttribute('aria-selected',String(b.dataset.fane===f)); });
    p.querySelector('.hd small').textContent=HJ[f]; }
  function stor(ja){ p.classList.toggle('stor',ja); p.classList.remove('skjult'); visFane(fane); Object.keys(FR).forEach(function(k){ mini(k,!ja); });
    p.querySelector('.vis').innerHTML=ja?'&#x2715;':'&#x2212;'; }
  function skjul(){ p.classList.remove('stor'); p.classList.add('skjult'); p.querySelector('.vis').innerHTML='&#x25A2;'; }
  Array.prototype.forEach.call(p.querySelectorAll('.faner button'),function(b){ b.onclick=function(){ visFane(b.dataset.fane); if(p.classList.contains('skjult')) stor(false); }; });
  p.querySelector('.fang').onclick=function(){ stor(true); };
  p.querySelector('.stoer').onclick=function(){ stor(!p.classList.contains('stor')); };
  p.querySelector('.vis').onclick=function(){ if(p.classList.contains('stor')) stor(false); else if(p.classList.contains('skjult')) stor(false); else skjul(); };
  bag.onclick=function(){ stor(false); };
  document.addEventListener('keydown',function(e){ if(e.key==='Escape' && p.classList.contains('stor')) stor(false); });
  function gaa(h){ location.hash=h.replace(/^#/,'')+'&n='+Date.now(); stor(false); }   /* turen skifter sted ved hashchange; n gør hver adresse ny */
  window.addEventListener('message',function(e){ var m=e.data; if(!m) return;
    if(m.djhTur && HASH[m.djhTur]){ komp=m.komp; gaa(HASH[m.djhTur]); }
    else if(m.djhPano){ komp=null; gaa('#media-name='+encodeURIComponent(m.djhPano)); } });
  /* hvor står man, og hvilken vej kigger man? (spørger turen fire gange i sekundet) */
  setInterval(function(){ try{ var f=window.tour&&tour._getRootPlayer(); if(!f) return; var v=f.getMainViewer(), md=f.getActiveMediaWithViewer(v), pl=f.getActivePlayerWithViewer(v);
    var n={pano:md&&md.get('data')?md.get('data').label:null, yaw:pl&&pl.get('class')==='PanoramaPlayer'?Math.round(pl.get('yaw')):null};
    if(n.pano!==pos.pano){ if(pos.pano!==null) komp=null; pos=n; meld(); } else if(n.yaw!==pos.yaw){ pos=n; if(FR.plan&&FR.plan.contentWindow) FR.plan.contentWindow.postMessage({djhPos:pos},'*'); } }catch(e){} },250);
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
