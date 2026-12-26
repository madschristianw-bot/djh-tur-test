"""Faglige rettelser til kompressor-3d.html, som ikke kan ligge i grafik-tillægget (de sidder inde i modellens animation).
Bruges af byg_test.py. Ny tekst står med almindelige linjeskift her og bliver til filens. Hver rettelse skal passe præcis ét sted; ellers springes den over med en besked.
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

# Olieregulatoren på den 6-cylindrede: DEKA COM2-230 tegnet efter IMG_1019/1020 (mål skønnet). Skueglasset med oliestanden flyttes ud i dens front.
DEKA = """  if(T.cyl===6){ (function(){ var qy=ay-0.55*Rk, qx=x0+0.33*Lc, zF=Rk*0.925, dz=0.036,
      alu=mat('#8f959b',{m:.6,r:.45,klip:1}), sort=mat('#17191c',{r:.62,klip:1}), staal=mat('#c8d0d6',{m:.85,r:.25,klip:1}), KAB=mat('#1b1e21',{r:.55,klip:1}), D='oliesensor';
    function cyl(r,h,n,m,x,y,z){ return add(komp,new THREE.CylinderGeometry(r,r,h,n).rotateX(Math.PI/2),m,D,V(qx+x,qy+y,zF+z)); }
    function slange(q,r,m){ add(komp,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map(function(a){ return a.isVector3?a:V(qx+a[0],qy+a[1],zF+a[2]); })),48,r,10,false),m,D); }
    /* skueglassets glas, oliestand og streger følger med ud i regulatorens front */
    olie.g.children.forEach(function(o){ var q=o.position; if(o.isMesh&&Math.abs(q.x-qx)<0.02&&Math.abs(q.y-qy)<0.02&&q.z>zF-0.001&&q.z<zF+0.02) q.z+=dz; });
    cyl(0.0175,0.012,32,staal,0,0,0.005);                                               /* indskruningen i skueglassets hul */
    add(komp,rboks(0.066,0.092,0.027,0.005),alu,D,V(qx-0.011,qy-0.020,zF+0.0235));        /* huset */
    var fl=[[0.0133,0.0065],[0.0133,0.0085],[0.0278,0.0085],[0.029,0.0073],[0.029,-0.007]].map(function(q){ return new THREE.Vector2(q[0],q[1]); }).reverse();
    alu.side=THREE.DoubleSide; add(komp,new THREE.LatheGeometry(fl,56).rotateX(Math.PI/2),alu,D,V(qx,qy,zF+dz));   /* rund flange om glasset */
    [115,-5,-125].forEach(function(g){ var a=g*Math.PI/180, x=Math.cos(a)*0.0212, y=Math.sin(a)*0.0212; cyl(0.0042,0.005,20,staal,x,y,dz+0.011); cyl(0.0021,0.0008,6,sort,x,y,dz+0.0136); });
    /* tre stik og magnetventilens spole */
    add(komp,rboks(0.022,0.062,0.004,0.0015),sort,D,V(qx-0.031,qy-0.032,zF+0.0385));
    [-0.012,-0.034].forEach(function(y){ add(komp,rboks(0.020,0.019,0.021,0.002),sort,D,V(qx-0.033,qy+y,zF+0.050)); cyl(0.0021,0.001,16,staal,-0.030,y,0.061); });
    add(komp,rboks(0.032,0.021,0.030,0.002),sort,D,V(qx+0.007,qy-0.045,zF+0.050)); cyl(0.0062,0.004,6,staal,0.012,-0.045,0.067); cyl(0.0034,0.007,16,staal,0.012,-0.045,0.069);
    add(komp,rboks(0.030,0.018,0.024,0.002),sort,D,V(qx-0.016,qy-0.060,zF+0.056)); cyl(0.0021,0.001,16,staal,-0.020,-0.060,0.0685);
    /* mærkningen på oversiden */
    var mk=tekstPlan([{t:'COM2-230',y:.2,s:.24},{t:'DEKA',y:.52,s:.40,b:1},{t:'controls · PS 130 bar',y:.85,s:.2}],0.044,0.015,{klip:1}); mk.rotation.x=-Math.PI/2; mk.position.set(qx-0.014,qy+0.0264,zF+0.0218); mk.userData.del=D; komp.add(mk); parts.push(mk);
    /* ledninger: samlet bundt op til klemkassen */
    slange([[-0.043,-0.012,0.050],[-0.056,-0.020,0.050],[-0.056,-0.062,0.048],[-0.030,-0.078,0.046],[0.012,-0.072,0.050],[0.040,-0.045,0.045],V(xm+0.045,ay-Rk*0.1,Rk*1.05),V(xm+Lm*0.37,ay+Rk*0.55,Rk*1.0),V(xm+Lm*0.44,ay+Rk*0.78,Rk*0.84),kabelInd(0.44)],0.0026,KAB);
    slange([[-0.043,-0.034,0.050],[-0.050,-0.042,0.050],[-0.040,-0.070,0.050],[-0.010,-0.080,0.052],[0.018,-0.070,0.055],[0.043,-0.040,0.049],V(xm+0.050,ay-Rk*0.1,Rk*1.07),V(xm+Lm*0.38,ay+Rk*0.55,Rk*1.02),V(xm+Lm*0.45,ay+Rk*0.78,Rk*0.86),kabelInd(0.44)],0.0026,KAB);
    /* olietilgang på siden: vinkel og slange fra den fælles oliemanifold (V-114); slangen er vist afbrudt */
    add(komp,new THREE.CylinderGeometry(0.0075,0.0075,0.010,6).rotateZ(Math.PI/2),staal,D,V(qx+0.027,qy-0.020,zF+0.018));
    slange([[0.030,-0.020,0.018],[0.046,-0.019,0.020],[0.060,-0.010,0.024]],0.0048,staal);
    slange([[0.058,-0.012,0.0235],[0.085,0.012,0.030],[0.135,0.046,0.032],[0.163,0.090,0.031],[0.169,0.170,0.026]],0.0058,KAB); add(komp,new THREE.CylinderGeometry(0.0066,0.0066,0.010,16),staal,D,V(qx+0.169,qy+0.172,zF+0.026));
  })(); }
  else if(/TEU/.test(navn)){"""
RET += [
 ("DEKA-regulator", "  if(/TEU/.test(navn)){ var sgY=", DEKA + " var sgY="),
 ("DEKA-tekst", "'Aluminiumshuset med sort kabel ved skueglasset (ses på racket ved E-111). En optoelektronisk olieniveauovervågning, der sidder i skueglassets position. Med IQ-modulet hedder den OLM-IQ (KP-130). Den melder for lav oliestand, og kompressoren stoppes. Den præcise type bekræftes med Advansors el-diagram.'",
  "'På racket sidder en DEKA COM2-230 på kompressoren (fotos IMG_1019 og 1020; at den også sidder på E-111, er vurderet ud fra 360-billederne). Den er skruet i skueglassets hul, og man aflæser stadig oliestanden i glasset foran. En magnetsvømmer og en Hall-føler måler niveauet. Er der for lidt olie, åbner regulatorens magnetventil og fylder olie på fra den fælles oliemanifold (V-114 ved E-111). Bliver niveauet ved med at være for lavt, giver den alarm. Forsyning 230 V, højst 130 bar. Kilder: mærkningen på regulatoren, DEKAs manual til COM1/2 og rørdiagrammet. Målene i modellen er skønnet.'"),
 ("DEKA-navn", "oliesensor:['Olieniveausensor',", "oliesensor:['Olieniveauregulator',"),
 ("DEKA-data", "'olieniveau optisk i skueglassets position (OLM-IQ med IQ-modulet) – '", "'DEKA COM2-230 i skueglassets hul måler niveauet og fylder selv olie på (vurderet ud fra fotos og 360-billeder). BITZERs egen mulighed: '"),
 ("OLM i fejlsagen", "olieovervågningen (OLM-IQ) stopper", "olieovervågningen stopper"),
 ("OLM i alarmen", "for lidt olie (OLM-IQ)", "for lidt olie (olieniveau)"),
]

def ret(fil):
    b = pathlib.Path(fil).read_bytes(); n = 0
    for navn, a, ny in RET:
        a, ny = a.encode('utf8'), ny.replace('\n', '\r\n').encode('utf8')   # filen har Windows-linjeskift
        if ny in b: continue
        if b.count(a) != 1: print(f'  OBS: rettelsen «{navn}» blev ikke lavet (fandt {b.count(a)} steder i {pathlib.Path(fil).name})'); continue
        b = b.replace(a, ny); n += 1
    if n: pathlib.Path(fil).write_bytes(b)
    return n

if __name__ == '__main__': print(ret(sys.argv[1]), 'rettelser')
