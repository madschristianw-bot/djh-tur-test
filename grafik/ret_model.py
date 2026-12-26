"""Faglige rettelser til kompressor-3d.html, som ikke kan ligge i grafik-tillægget (de sidder inde i modellens animation).
Bruges af byg_test.py. Hver rettelse skal passe præcis ét sted; ellers springes den over med en besked.
Er rettelserne først ført over i kildefilen i modeller/, melder scriptet bare, at de allerede er der."""
import pathlib, sys

TS = "(komp.userData.vt=(function(){ var U=komp.userData.T, r=TAETHED[U.fn].tryk/TAETHED[U.fn].sug, c=1.5/U.slag; return U.cyl===6?{t:1-((1+c)/r-c),s:1-c*(r-1),r:r,c:c}:{t:0.82,s:0.72}; })())"
RET = [
 # Ventilernes tidspunkter på den 6-cylindrede regnes af modellens egne tætheder (TAETHED) og det skadelige rum (1,5 mm af slaget).
 ("ventiltider", "    var k, takt, tAaben=false, sAaben=false;",
  "    var k, takt, tAaben=false, sAaben=false, vt=komp.userData.vt||" + TS + ";   /* t: trykventilen åbner, s: sugeventilen åbner (andel af slaget) */"),
 ("kompression", "if(s<0.82){ k=Math.pow(s/0.82,2.2);",
  "if(s<vt.t){ k=vt.r?((1+vt.c)/(1-s+vt.c)-1)/(vt.r-1):Math.pow(s/0.82,2.2);"),
 ("tilbageekspansion", "if(s>0.72){ k=Math.pow((s-0.72)/0.28,2.2);",
  "if(s>vt.s){ k=vt.r?Math.max(0,(vt.r*vt.c/(vt.c+1-s)-1)/(vt.r-1)):Math.pow((s-0.72)/0.28,2.2);"),
 ("masse op", "mm = s<0.82 ? 1 : 1-(1-MRES)*Math.min(1,(s-0.82)/0.18);", "mm = s<vt.t ? 1 : 1-(1-MRES)*Math.min(1,(s-vt.t)/(1-vt.t));"),
 ("masse ned", "mm = s>0.72 ? MRES : MRES+(1-MRES)*(1-s/0.72);", "mm = s>vt.s ? MRES : MRES+(1-MRES)*(1-s/vt.s);"),
 ("følg kølemidlet", "(0.72-P0.s)/0.72", "((komp.userData.vt?komp.userData.vt.s:0.72)-P0.s)/(komp.userData.vt?komp.userData.vt.s:0.72)"),
 # BITZER KT-230: mindste ydelse med CRII er ca. 33 % for 6 cylindre og ca. 10 % for 4 cylindre (skyderen brugte allerede 33 %)
 ("CRII-tekst", "næsten trinløst fra 100 % ned til ca. 10 % (KT-101, KP-130-11)", "næsten trinløst fra 100 % ned til ca. 33 % på 6-cylindrede og ca. 10 % på 4-cylindrede kompressorer (KT-101, KT-230, KP-130-11)"),
]

def ret(fil):
    b = pathlib.Path(fil).read_bytes(); n = 0
    for navn, a, ny in RET:
        a, ny = a.encode('utf8'), ny.encode('utf8')
        if ny in b: continue
        if b.count(a) != 1: print(f'  OBS: rettelsen «{navn}» blev ikke lavet (fandt {b.count(a)} steder i {pathlib.Path(fil).name})'); continue
        b = b.replace(a, ny); n += 1
    if n: pathlib.Path(fil).write_bytes(b)
    return n

if __name__ == '__main__': print(ret(sys.argv[1]), 'rettelser')
