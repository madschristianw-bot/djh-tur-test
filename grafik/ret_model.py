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
DEKA = """  if(T.cyl===6){ (function(){ var qy=ay-SG.y*Rk, qx=x0+SG.x*Lc, zF=Rk*SG.z, dz=0.036,
      alu=mat('#8f959b',{m:.6,r:.45,klip:1}), sort=mat('#17191c',{r:.62,klip:1}), staal=mat('#c8d0d6',{m:.85,r:.25,klip:1}), KAB=mat('#1b1e21',{r:.55,klip:1}), D='oliesensor';
    function cyl(r,h,n,m,x,y,z){ return add(komp,new THREE.CylinderGeometry(r,r,h,n).rotateX(Math.PI/2),m,D,V(qx+x,qy+y,zF+z)); }
    function slange(q,r,m){ add(komp,new THREE.TubeGeometry(new THREE.CatmullRomCurve3(q.map(function(a){ return a.isVector3?a:V(qx+a[0],qy+a[1],zF+a[2]); })),48,r,10,false),m,D); if(r<0.003) komp.userData.kab6.push(parts[parts.length-1]); }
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
    slange([[-0.043,-0.012,0.050],[-0.056,-0.020,0.050],[-0.056,-0.062,0.048],[-0.030,-0.078,0.046],[0.012,-0.072,0.050],[0.040,-0.045,0.045],V(xm+0.045,ay-Rk*0.1,Rk*1.05),V(0.108,ay+0.080,0.158),V(0.113,ay+0.118,0.163)].concat(kabelInd(0.44)),0.0026,KAB);
    slange([[-0.043,-0.034,0.050],[-0.050,-0.042,0.050],[-0.040,-0.070,0.050],[-0.010,-0.080,0.052],[0.018,-0.070,0.055],[0.043,-0.040,0.049],V(xm+0.050,ay-Rk*0.1,Rk*1.07),V(0.114,ay+0.080,0.161),V(0.120,ay+0.118,0.166)].concat(kabelInd(0.44)),0.0026,KAB);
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

# ── 6CTEU-50LK efter BITZERs måltegning (KP-130-11 s. 14). Formerne ligger i model6.js; her kobles de på modellen. De andre typer (S6 = falsk) regnes præcis som før. ──
M6 = ''.join((pathlib.Path(__file__).parent / f).read_text('utf8').rstrip('\n') + '\n' for f in ('model6.js', 'skil6.js', 'vaerk6.js', 'lyd6.js', 'snit6.js', 'olie6.js', 'tryk6.js', 'sag6.js', 'crii6.js', 'motor6.js', 'start6.js', 'klem6.js', 'koel6.js', 'gas6.js', 'kammer6.js', 'strom6.js', 'pv6.js', 'drift6.js', 'graense6.js', 'oh6.js', 'kap6.js', 'skift6.js', 'sti6.js'))
S6 = [
 # AI-mærkningen: velkomsten siger det fra første øjekast. Emnet «Kilder og AI» ligger i kompressor-panel.js
 ("Modellen og læringsopgaverne afprøves med elever og lærere hos DJH.", "Modellen, teksterne og opgaverne er <b>lavet med AI</b> og afprøves med elever og lærere hos DJH."),
 # et tryk må kun ramme det, man kan se. En usynlig flade i olien fangede ellers tryk på hele modellen
 ("    if(!h.object.userData.del) return false;", "    if(!h.object.userData.del) return false; for(var sy=h.object;sy;sy=sy.parent) if(!sy.visible) return false; if(h.object.userData.del==='gasvolumen'&&h.object.material.opacity<.15) return false;"),
 ("function byg(navn){", M6 + "function byg(navn){"),
 ("var L=T.L/1000, B=T.B/1000, H=T.H/1000;", "var L=T.L/1000, B=T.B/1000, H=T.H/1000, S6=T.cyl===6; SG=S6?{x:0.4676,y:0.603,z:1}:{x:0.33,y:0.55,z:0.925};"),
 ("var Rk=B*0.40, ay=H*0.42;", "var Rk=S6?0.1488:B*0.40, ay=S6?0.145:H*0.42;"),
 ("var x0=-L/2, Lc=L*0.40, Lm=L*0.50, xm=x0+Lc;", "var x0=S6?-0.3615:-L/2, Lc=S6?0.3255:L*0.40, Lm=S6?0.373:L*0.50, xm=x0+Lc;"),
 ("var mRk=Rk*0.96; ", "var mRk=S6?Rk:Rk*0.96; "),
 ("  var kh=add(komp,octAaben(Rk,Lc),", "  var kR=Rk-vt; if(S6) hus6(T,{x0:x0,xm:xm,ay:ay,Lc:Lc,vt:vt,spr:spr}); else {\n  var kh=add(komp,octAaben(Rk,Lc),"),
 ("  /* fødder */", "  }\n  /* fødder */"),
 ("var fx=[x0+Lc*0.35, x0+Lc*0.35+T.fodL/1000]", "var fx=S6?[-0.2805,-0.2805+T.fodL/1000]:[x0+Lc*0.35, x0+Lc*0.35+T.fodL/1000]"),
 ("  fx.forEach(function(x){ [-fz,fz].forEach(function(z){\r\n    add(komp,rboks(0.072", "  (S6?[]:fx).forEach(function(x){ [-fz,fz].forEach(function(z){\n    add(komp,rboks(0.072"),
 ("komp.add(fodBase);", "if(!S6) komp.add(fodBase);"),
 ("    [-0.035,0.035].forEach(function(dy){ var b=new THREE.Mesh(new THREE.CylinderGeometry(yd,yd,0.012,24,1,true),TM);", "    if(komp.userData.T.cyl===6){ var tp=tape6(farve,nr==='SL'?yd:yd-0.0006,nr==='SL'?0.043:0.052,ind); tp.position.copy(lige).add(V(0,nr==='SL'?0.0265:-0.006,0)); tp.rotation.y=Math.PI/2; tp.userData.del='tilsl:'+nr; par.add(tp); parts.push(tp); }\n    else [-0.035,0.035].forEach(function(dy){ var b=new THREE.Mesh(new THREE.CylinderGeometry(yd,yd,0.012,24,1,true),TM);"),
 ("    var pil=new THREE.Mesh(new THREE.ConeGeometry(0.009,0.022,3),TM); pil.position.copy(lige).add(roerUd(nr).clone().multiplyScalar(yd+0.002)); if(ind) pil.rotation.z=Math.PI; pil.userData.del='tilsl:'+nr; par.add(pil); parts.push(pil);", "    if(komp.userData.T.cyl!==6){ var pil=new THREE.Mesh(new THREE.ConeGeometry(0.009,0.022,3),TM); pil.position.copy(lige).add(roerUd(nr).clone().multiplyScalar(yd+0.002)); if(ind) pil.rotation.z=Math.PI; pil.userData.del='tilsl:'+nr; par.add(pil); parts.push(pil); }"),
 ("S.remove(komp); komp.traverse(function(o){ if(o.geometry) o.geometry.dispose(); });", "S.remove(komp); komp.traverse(function(o){ if(o.geometry) o.geometry.dispose(); [].concat(o.material||[]).forEach(function(m){ ['map','bumpMap','alphaMap','normalMap','roughnessMap','metalnessMap','emissiveMap'].forEach(function(k){ if(m[k]) m[k].dispose(); }); }); });"),   # billeder på den gamle kompressor frigives også (et billede, der bruges igen, sendes bare til skærmen på ny)
 ("||d==='vikling'||d==='statorkerne') return 'motor';", "||/^(vikling|statorkerne|rotor|kortslutningsring|magnet|ptcfoler|motorledning)$/.test(d)) return 'motor';"),   # rotor og ledninger ligger i den kolde sugegas ligesom viklingerne
 ("  afspaerring(spr.ende,slP,V(1,0,0),V(-1,0,0),sl,'SL',V(0,1,0),lavKode);", "  var nV6=parts.length; afspaerring(spr.ende,slP,V(1,0,0),V(-1,0,0),sl,'SL',V(0,1,0),lavKode); if(S6) slSnit6(spr.ende,slP,parts.slice(nV6),sl);"),
 ("if(paa&&(GHOST_DELE[d]||", "if(paa&&(GHOST_DELE[d]||o.userData.pakning||"),
 ("bygKoel(T,f); if(rontgen) saetRontgen(true);", "bygKoel(T,f); skil6Byg(); sn6Byg(); if(rontgen) saetRontgen(true);"),
 ("m.position.copy(pos); m.quaternion.copy(q); }); }", "m.position.copy(pos); m.quaternion.copy(q); }); sn6Opd(pos,q,paa); }"),
 # modvægtene sidder på rotorens ringe og ikke frit i luften ud for dem (pladsen er stadig skønnet)
 ("vg.position.x=mx+s*(Ls/2+0.03);", "vg.position.x=mx+s*(Ls/2+(S6?0.0212:0.03));"),
 # «Skil delene ad» (skil6.js): huset er ét støbegods, så maskinen deles kun, hvor den har samlinger
 ("s.motor.position.set(e*0.16,0,0); s.ende.position.set(e*0.12,0,0); s.klem.position.set(0,e*0.14,0);", "if(komp.userData.T.cyl===6) skil6Saet(e); else { s.motor.position.set(e*0.16,0,0); s.ende.position.set(e*0.12,0,0); s.klem.position.set(0,e*0.14,0); }"),
 ("(komp.userData.broData||[]).forEach(function(b){ var offB=", "if(komp.userData.T.cyl!==6) (komp.userData.broData||[]).forEach(function(b){ var offB="),
 ("document.getElementById('spr').oninput=saetSpr;", "document.getElementById('spr').oninput=function(){ var a=skil6.e; saetSpr(); if(komp&&komp.userData.T.cyl===6) { skil6Kamera(a,skil6.e); skil6Skil(a); } };"),
 ("termo.gasVar=visGas; if(visGas)", "skil6Termo(true); termo.gasVar=visGas; if(visGas)"),
 ("  if(termo.gasVar&&!visGas) document.getElementById('gasBtn').click();", "  skil6Termo(false); if(termo.gasVar&&!visGas) document.getElementById('gasBtn').click();"),
 ("document.getElementById('maalBtn').onclick=function(){ visMaal=!visMaal;", "document.getElementById('maalBtn').onclick=function(){ visMaal=!visMaal; if(visMaal){ skil6Samlet(); vk6Kun('maal'); }"),
 ("else { manoPaa(); manoKig(); } };", "else { skil6Samlet(); manoPaa(); manoKig(); } };"),
 ("if(cylGas) cylGas.pts.visible=visGas; this.setAttribute('aria-pressed',String(visGas)); };", "if(cylGas) cylGas.pts.visible=visGas; if(skil6.e>0) saetSpr(); this.setAttribute('aria-pressed',String(visGas)); };"),
 ("mm(new THREE.CylinderGeometry(Rr,Rr,Ls,40).rotateZ(Math.PI/2),mat('#77818a'", "mm(S6?rotor6(Rr,Ls,rJ*0.92-0.0003):new THREE.CylinderGeometry(Rr,Rr,Ls,40).rotateZ(Math.PI/2),mat('#77818a'"),
 ("if(tilsl) placerLabels(tilsl.lbl);", "if(tilsl&&komp.userData.T.cyl!==6) placerLabels(tilsl.lbl);"),   # på den 6-cylindrede placerer skil6Navne() også numrene
 ("  if(nb>2){ H.forEach(function(h,i){ if(i!==bi)", "  if(nb>2){ skil6Klem(true); H.forEach(function(h,i){ if(i!==bi)"),
 ("if(komp&&fokusBank===null){ komp.userData.spr.hoveder.forEach(", "if(komp&&fokusBank===null){ skil6Klem(false); komp.userData.spr.hoveder.forEach("),
 ("  if(fokusBank===null){ s.hoveder.forEach(", "  if(fokusBank===null){ skil6Klem(false); s.hoveder.forEach("),   # klemkassen er væk, mens man ser på ventilpladen
 # værktøjerne på den 6-cylindrede (vaerk6.js)
 ("window.__menneske.visible=visMaal; maal.lbl.forEach(function(l){ l.el.hidden=!visMaal; });", "window.__menneske.visible=visMaal; maal.lbl.forEach(function(l){ l.el.hidden=!visMaal; }); vk6MaalKlik();"),
 ("  var d=komp.userData.dim, g=new THREE.Group(), lm=new THREE.LineBasicMaterial({color:'#14202B'}), lbl=[];", "  if(T.cyl===6){ vk6Maal(T); return; }\n  var d=komp.userData.dim, g=new THREE.Group(), lm=new THREE.LineBasicMaterial({color:'#14202B'}), lbl=[];"),
 ("uniform float tA,tB,tMin,tMax; uniform vec3 pA,pB;", "uniform float tA,tB,tMin,tMax,tC,tD; uniform vec4 q6; uniform vec3 pA,pB;"),
 ("float t=mix(tA,tB,k);',", "float t=mix(tA,tB,k); if(q6.w>0.) t=mix(t,mix(tC,tD,clamp((vW.x-q6.z)/q6.w,0.,1.)),smoothstep(q6.x,q6.y,vW.x));',"),
 ("{uniforms:{tA:{value:20},tB:{value:20},", "{uniforms:{tA:{value:20},tB:{value:20},tC:{value:20},tD:{value:20},q6:{value:new THREE.Vector4(0,0,0,0)},"),
 ("function termoNoegle(o){ var d=o.userData.del||'', p=o;", "function termoNoegle(o){ var d=o.userData.del||'', p=o, t6=vk6Noegle(o,d); if(t6) return t6;"),
 ("  document.getElementById('termoMin').textContent=", "  vk6Varme(T); document.getElementById('termoMin').textContent="),
 ("t=u.tA.value+(u.tB.value-u.tA.value)*k;", "t=vk6Felt(u,h.point,u.tA.value+(u.tB.value-u.tA.value)*k);"),
 ("if(!h){ kors.hidden=true;", "if(!h){ vk6Chip(''); kors.hidden=true;"),
 ("pk.innerHTML='<strong>'+fortegn(t,0)+' °C</strong>'+(navn?'<br>'+navn:''); }", "pk.innerHTML='<strong>'+fortegn(t,0)+' °C</strong>'+(navn?'<br>'+navn:''); vk6Chip(fortegn(t,0)+' °C',navn,h.object); }"),
 ("  if(!termo||termo.paa) return; termo.paa=true;", "  if(!termo||termo.paa) return; vk6Kun('termo'); termo.paa=true;"),
 ("  if(!mano.paa||!komp||!komp.userData.port) return;", "  if(!mano.paa||!komp||!komp.userData.port) return; if(komp.userData.T.cyl===6){ vk6Mano(tving); return; } vk6Krog(false);"),
 ("function manoPaa(){ if(mano.paa) return;", "function manoPaa(){ if(mano.paa) return; vk6Kun('mano');"),
 ("b.textContent='Fjern manometersæt'; }", "b.textContent='Fjern manometersæt'; vk6Tip(); }"),
 ("b.textContent='Manometersæt'; }", "b.textContent='Manometersæt'; vk6Tip(); vk6Tilbage(); }"),
 ("function manoKig(){ if(!mano.g) return;", "function manoKig(){ if(!mano.g) return; if(komp.userData.T.cyl===6){ vk6Kig(); return; }"),
 ("filter(function(x){ return x.object.visible&&x.object.material&&x.object.material.uniforms&&", "filter(function(x){ return vk6Syn(x.object)&&x.object.material&&x.object.material.uniforms&&"),
 ("document.getElementById('termoBtn').onclick=function(){ if(termo.paa) termoAf(); else termoPaa(); };", "document.getElementById('termoBtn').onclick=function(e){ if(termo.paa){ termoAf(); if(e.isTrusted) vk6Snit(); } else termoPaa(); };"),
 # lyd og røntgen på den 6-cylindrede (lyd6.js)
 ("setInterval(function(){ if(lyd.loebende&&lydType()!==lyd.type) lydSpil(lydType(),0); },800);", "setInterval(function(){ if(lyd.loebende&&(lydType()!==lyd.type||!!lyd.seks!==vk6Seks()&&lyd.type!=='stop')) lydSpil(lydType(),0); },800);"),
 ("function visChip(t){ document.getElementById('lydTxt').textContent=t; document.getElementById('lydChip').hidden=false; }", "function visChip(t){ document.getElementById('lydTxt').textContent=t; document.getElementById('lydChip').hidden=false; vk6Tip(); }"),
 ("b.textContent='🔊 Lyd'; }", "b.textContent='🔊 Lyd'; vk6Tip(); }"),
 ("o.material===M.gron||o.material===M.gronMork)&&!o.userData.orgM){", "o.material===M.gron||o.material===M.gronMork||sy6Glas(o,d))&&!o.userData.orgM){"),
 ("o.material=d==='statorkerne'||d==='ventilplade'?GHOSTL:GHOST;", "o.material=sy6Glas(o,d)?sy6Mat():d==='statorkerne'||d==='ventilplade'?GHOSTL:GHOST;"),
 ("document.getElementById('rontBtn').onclick=function(){ saetRontgen(!rontgen);", "document.getElementById('rontBtn').onclick=function(e){ if(!rontgen) vk6Husk(); saetRontgen(!rontgen); if(!rontgen&&e.isTrusted) vk6Snit();"),
 ("var sh=koelle(tzb,h*0.055,TPZ,h*0.07); sh.holes.push(cirk(0,tzb,0.0022));", "var sh=koelle(tzb,h*0.055,TPZ,h*0.07); if(S6){ var fh=new THREE.Path(); fh.absarc(0,-tzb,0.0022,0,Math.PI*2,false); sh.holes.push(fh); } else sh.holes.push(cirk(0,tzb,0.0022));"),
 ("var l2=ctx.createOscillator(); l2.frequency.value=24.2;", "var l2=ctx.createOscillator(); l2.frequency.value=seks6?LY6.rpm/60:24.2;"),
 ("bank(naeste,4200,0.35,0.025); naeste+=1/24.2; }", "bank(naeste,4200,0.35,0.025); naeste+=seks6?60/LY6.rpm:1/24.2; }"),
 ("hp=filt('bandpass',5200,0.7), hg=gain(0.0); hv.connect(hp); hp.connect(hg); hg.connect(ud);", "hp=filt('bandpass',5200,0.7), hg=gain(0.0), hk=gain(seks6?2:1); hv.connect(hp); hp.connect(hg); hg.connect(hk); hk.connect(ud);"),
 ("fp=filt('bandpass',1400,0.5), fg=gain(0.05);", "fp=filt('bandpass',1400,0.5), fg=gain(seks6?0.16:0.05);"),
 ("g.gain.setValueAtTime(styrke,t);", "g.gain.setValueAtTime(styrke*(seks6?4:1),t);"),
 ("g.gain.setValueAtTime(0.05,t);", "g.gain.setValueAtTime(seks6?0.22:0.05,t);"),
 ("T.cyl===6?[-55,0,55]", "T.cyl===6?[-60,0,60]"),
 ("var vpl=Rk+0.046; ", "var vpl=S6?0.156:Rk+0.046; "),
 ("dx=Lc*0.36, nb=banker.length;", "dx=S6?0.096:Lc*0.36, nb=banker.length;"),
 ("cxs.push(x0+Lc*0.32+(j-0.5)*dx);", "cxs.push((S6?-0.159:x0+Lc*0.32)+(j-0.5)*dx);"),
 ("var a=deg*Math.PI/180, u=V(0,Math.cos(a),Math.sin(a)), xoff=(bi-(nb-1)/2)*0.02;", "var a=deg*Math.PI/180, u=V(0,Math.cos(a),Math.sin(a)), xoff=S6?XO6[bi]:(bi-(nb-1)/2)*0.02, fl=S6?FL6[bi]:1, ry=fl<0?Math.PI:0;"),
 ("add(hg,rboks(dx*2.05,0.06,HB*1.55,0.009),M.gron,'topstykke');", "add(hg,S6?hoved6():rboks(dx*2.05,0.06,HB*1.55,0.009),M.gron,'topstykke');"),
 ("top.rotation.x=a; fast(top);", "top.rotation.set(a,ry,0); fast(top); if(S6){ soejler6(top); hovedbolte6(hg,iBank(cxs[0]+dx/2+xoff,vpl),a,ry); }"),
 ("var tw=dx*2.05-0.024, td=HB*1.55-0.024, th=0.048,", "var tw=S6?0.152:dx*2.05-0.024, td=S6?0.080:HB*1.55-0.024, th=S6?0.034:0.048,"),
 ("V(0,-0.006,VAEG/2+kd/2)", "V(0,S6?-0.013:-0.006,VAEG/2+kd/2)"),
 ("V(0,-0.006,-VAEG/2-kd/2)", "V(0,S6?-0.013:-0.006,-VAEG/2-kd/2)"),
 ("xoff+dx*0.55,vpl+0.068)", "xoff+dx*0.55,vpl+(S6?0.0595:0.068))"),
 ("var cx2=dx*0.55,", "var cx2=dx*0.55*fl,"),
 ("var kvx=-tw/2+0.012,", "var kvx=fl*(-tw/2+0.012),"),
 ("var blkH=vpl-Rk*0.78, blk=fast(add(komp,rboks(dx*2.0,blkH,HB*1.5,0.012),", "var rB0=S6?0.125:Rk*0.78, blkH=vpl-rB0, blk=fast(add(komp,S6?blok6(blkH):rboks(dx*2.0,blkH,HB*1.5,0.012),"),
 ("(vpl+Rk*0.78)/2-0.0014)); blk.rotation.x=a;", "(vpl+rB0)/2-0.0014)); blk.rotation.set(a,ry,0);"),
 ("-(vpl+Rk*0.78)/2+0.0014;", "-(vpl+rB0)/2+0.0014;"),
 ("sh.lineTo(-w/2,d/2); sh.lineTo(-w/2,-d/2);", "sh.lineTo(-w/2,d/2); sh.lineTo(-w/2,-d/2); if(S6) sh=omr6(0.0005);"),
 ("for(var rb=0;rb<4;rb++){ var rib=fast(", "for(var rb=0;rb<(S6?0:4);rb++){ var rib=fast("),
 ("for(var b2=0;b2<4;b2++)", "for(var b2=0;b2<(S6?0:4);b2++)"),
 ("var side=V(0,-Math.sin(a),Math.cos(a));", "var side=V(0,-Math.sin(a),Math.cos(a)).multiplyScalar(fl);"),
 ("var vps=rrekt(pw,pd,pd*0.3);", "var vps=S6?omr6(0):rrekt(pw,pd,pd*0.3);"),
 ("var BH=[]; for(var b3=0;b3<4;b3++)", "var BH=S6?BOLT6:[]; for(var b3=0;b3<(S6?0:4);b3++)"),
 ("function boltHuller(sh){ BH.forEach(function(q){", "function boltHuller(sh,kant){ BH.forEach(function(q){ if(kant&&S6&&!q[0]) return;"),
 ("ventil.rotation.x=a;", "ventil.rotation.set(a,ry,0);"),
 ("var pu=boltHuller(rrekt(pw,pd,pd*0.3));", "var pu=boltHuller(S6?omr6(0):rrekt(pw,pd,pd*0.3));"),
 ("var ramme=boltHuller(rrekt(pw,pd,pd*0.3)), iw=pw-0.014, idd=Math.min(", "var ramme=boltHuller(S6?omr6(0):rrekt(pw,pd,pd*0.3),1), iw=S6?0.152:pw-0.014, idd=S6?0.080:Math.min("),
 ("cf.rotation.x=a; vg.add(cf);", "cf.rotation.set(a,ry,0); vg.add(cf);"),
 ("st.rotation.x=a; komp.add(st);", "st.rotation.set(a,ry,0); komp.add(st);"),
 ("gas:gasC,bank:bi,ci:ci}", "gas:gasC,bank:bi,ci:ci,fl:fl}"),
 ("sk=new THREE.Mesh(new THREE.BoxGeometry(tw*0.97,0.044,kz)", "sk=new THREE.Mesh(new THREE.BoxGeometry(tw*0.97,S6?0.031:0.044,kz)"),
 ("tk=new THREE.Mesh(new THREE.BoxGeometry(tw*0.97,0.044,kz)", "tk=new THREE.Mesh(new THREE.BoxGeometry(tw*0.97,S6?0.031:0.044,kz)"),
 ("vpl+0.032)).addScaledVector(side,VAEG/2+kd/2)", "vpl+(S6?0.0255:0.032))).addScaledVector(side,VAEG/2+kd/2)"),
 ("vpl+0.032)).addScaledVector(side,-VAEG/2-kd/2)", "vpl+(S6?0.0255:0.032))).addScaledVector(side,-VAEG/2-kd/2)"),
 ("bl=Math.max(0.006,Math.min(0.014,xE0-x0-0.003));", "bl=Math.max(0.006,Math.min(S6?0.075:0.014,xE0-x0-0.003));"),
 ("Lm*0.98,24).rotateZ(Math.PI/2),aksel,'aksel',rot).position.x=xm+Lm*0.46;", "Lm*(S6?0.90:0.98),24).rotateZ(Math.PI/2),aksel,'aksel',rot).position.x=xm+Lm*(S6?0.42:0.46);"),
 ("var kx=xm+Lm*0.55, ky=Rk*0.93;", "var kx=S6?0.119:xm+Lm*0.55, ky=S6?0.180:Rk*0.93;"),
 ("new THREE.CatmullRomCurve3([a0,V(a0.x+0.02,Rw+0.03,lz),V(kx,ky-0.01,lz*1.6),V(kx,ky+0.004,lz*1.6)]);", "new THREE.CatmullRomCurve3(S6?[a0,V(a0.x-0.030,Rw+0.021,lz),V(kx+0.040,0.1195,lz*1.2),V(kx+0.012,0.128,lz*1.4),V(kx,0.150,lz*1.5),V(kx,ky+0.004,lz*1.6)]:[a0,V(a0.x+0.02,Rw+0.03,lz),V(kx,ky-0.01,lz*1.6),V(kx,ky+0.004,lz*1.6)]);"),
 ("var kk=bygKlemkasse(spr.klem,", "var kk=S6?bygKlemkasse(spr.klem,0.119,ay+KAS6.y0,KAS6.w,KAS6.h,KAS6.d,T):bygKlemkasse(spr.klem,"),
 ("var e=V(xm+Lm*xi,ay+mRk*0.985+0.016,B*0.275+0.006);", "var e=S6?V(xm+Lm*xi,ay+0.190,0.1575):V(xm+Lm*xi,ay+mRk*0.985+0.016,B*0.275+0.006);"),
 ("vx=x0+0.33*Lc+0.4*pwV, vyb=ay-0.73*Rk-0.012, vz=Rk*0.925,", "vx=S6?-0.1514:x0+0.33*Lc+0.4*pwV, vyb=(S6?ay-0.118:ay-0.73*Rk)-0.012, vz=Rk*SG.z,"),
 ("var vx=x0+0.33*Lc+0.4*(0.15*Rk/(0.353*0.4)), vlen=Rk*0.95;", "var vx=T.cyl===6?-0.1514:x0+0.33*Lc+0.4*(0.15*Rk/(0.353*0.4)), vlen=Rk*0.95;"),
 ("lomme.position.set(vx,ay-0.73*Rk,Rk*0.925-vlen/2);", "lomme.position.set(vx,T.cyl===6?ay-0.118:ay-0.73*Rk,Rk*SG.z-vlen/2);"),
 ("var yb=ay-Rk*0.84, h0=Rk*0.54,", "var yb=ay-Rk*0.84, h0=Rk*(T.cyl===6?0.38:0.54),"),
 ("ph.position.set(x0-0.012,ay,0);", "ph.position.set(x0+0.0135,ay,0);"),
 ("th.position.set(x0-0.012,ay+o[0],o[1]);", "th.position.set(x0+0.0135,ay+o[0],o[1]);"),
 ("zF=Rk*0.925, sgY=ay-0.55*Rk, sgX=x0+0.33*Lc, sgZ=zF+0.0043,", "zF=Rk*SG.z, sgY=ay-SG.y*Rk, sgX=x0+SG.x*Lc, sgZ=zF+0.0043,"),
 ("lomme.userData.del='kappe'; lomme.castShadow=lomme.receiveShadow=true; g.add(lomme); parts.push(lomme); stencil(lomme,lomme.geometry,'+');", "lomme.userData.del='kappe'; lomme.castShadow=lomme.receiveShadow=true; if(T.cyl!==6){ g.add(lomme); parts.push(lomme); stencil(lomme,lomme.geometry,'+'); }   /* 6CTEU: lommen er en del af huset (model6) */"),
 ("var slS=V(xm+Lm+0.03,ay+Rk*0.5,0);", "var slS=S6?V(0.347,ay+0.010,0):V(xm+Lm+0.03,ay+Rk*0.5,0); if(!S6){"),
 ("  var slP=slS.clone().add(V(0.085,0,0));", "  } var slP=S6?V(0.4155,ay+0.010,0):slS.clone().add(V(0.085,0,0));"),
 ("  flangeBolte(spr.ende,slS.clone()", "  if(!S6) flangeBolte(spr.ende,slS.clone()"),
 ("var VHUS=new THREE.MeshPhysicalMaterial(", "var VHUS=S6?M.gron:new THREE.MeshPhysicalMaterial("),
 ("var xH=cxs[0]-dx*0.3, topBank=banker.indexOf(0),", "var xH=S6?-0.2892:cxs[0]-dx*0.3, topBank=S6?-1:banker.indexOf(0),"),
 ("  else { hubC=V(xH,ay+Rk*0.93+0.04,0);", "  else if(S6){ hubC=V(xH,ay+0.165,0); hubTop=V(xH,ay+0.191,0); dl6(xH,ay,dl); }\n  else { hubC=V(xH,ay+Rk*0.93+0.04,0);"),
 ("  var dlB=hubTop.clone();", "  var dlB=hubTop.clone(); if(!S6){"),
 ("  var dlP=dlB.clone().add(V(0,0.06,0));\r\n  afspaerring(", "  } var dlP=S6?V(xH,ay+0.2305,0.041):dlB.clone().add(V(0,0.06,0));\n  if(!S6) afspaerring("),
 ("  flangeBolte(dlg,dlB.clone()", "  if(!S6) flangeBolte(dlg,dlB.clone()"),
 ("banker.forEach(function(deg,bi){ if(deg===0) return;", "banker.forEach(function(deg,bi){ if(S6) return kanal6(bi,deg*Math.PI/180,xH,ay,vpl,broer,broData,glas(lak('#b5392c',{r:.6}))); if(deg===0) return;"),
 ("var side=V(0,-Math.sin(P0.a),Math.cos(P0.a)), hs=side", "var side=V(0,-Math.sin(P0.a),Math.cos(P0.a)).multiplyScalar(P0.fl), hs=side"),
 ("e2v=V(0,-Math.sin(P0.a),Math.cos(P0.a));", "e2v=V(0,-Math.sin(P0.a),Math.cos(P0.a)).multiplyScalar(P0.fl);"),
 ("var rim=new THREE.Mesh(rund(d.Rk*0.97,d.Lm*0.45),rimM); rim.position.set(d.xm+d.Lm*0.78,d.ay,0);", "var rim=new THREE.Mesh(T.cyl===6?okt6(1.012,0.995,d.Lm*0.45):rund(d.Rk*0.97,d.Lm*0.45),rimM); rim.position.set(d.xm+d.Lm*0.78,d.ay,0);"),
 ("  /* returnerer [punkt, normal] i kompressorens koordinater */", "  /* returnerer [punkt, normal] i kompressorens koordinater */\n  if(komp.userData.T.cyl===6) return til6(a[0],d.ay);"),
 ("    else if(a[0]==='22'){", "    else if(a[0]==='16'&&T.cyl===6){ /* føleren er modelleret i model6 */ }\n    else if(a[0]==='22'&&T.cyl===6){   /* sikkerhedsventilen sidder inde i et støbt øje og lukkes af en stor sekskant (KP-130-11) */\n      del3(new THREE.CylinderGeometry(0.0175,0.0185,0.062,40),M.gron,-0.031); del3(new THREE.CylinderGeometry(0.0173,0.0173,0.0056,6),PST,0.0028); del3(new THREE.CylinderGeometry(0.0145,0.0173,0.0014,6),PST,0.0063); }\n    else if(T.cyl===6&&PROP[a[4]]){   /* KP-130-11: propperne har høj sekskant og sidder i et støbt øje */\n      var r6=PROP[a[4]], h6=a[0]==='6'?0.0064:0.0115; if(a[0]!=='6') del3(new THREE.CylinderGeometry(r6*1.4,r6*1.55,0.006,32),M.gron,0.001);\n      del3(new THREE.CylinderGeometry(r6,r6,h6,6),PST,0.004+h6/2); del3(new THREE.CylinderGeometry(r6*0.82,r6,0.0015,6),PST,0.0047+h6); }\n    else if(a[0]==='22'){"),
 ("ke=V(d.xm+d.Lm*0.62,d.ay+d.Rk*0.96*0.985+0.016,d.B*0.275+0.01);", "ke=T.cyl===6?V(0.085,d.ay+0.196,-0.1515):V(d.xm+d.Lm*0.62,d.ay+d.Rk*0.96*0.985+0.016,d.B*0.275+0.01);"),
 ("var kc2=new THREE.CatmullRomCurve3([ks,", "var kc2=new THREE.CatmullRomCurve3(T.cyl===6?[ks,V(-0.275,d.ay+0.168,-0.096),V(-0.225,d.ay+0.168,-0.106),V(-0.09,d.ay+0.173,-0.108),V(0.030,d.ay+0.186,-0.122),V(0.072,d.ay+0.196,-0.164),ke]:[ks,"),
 ("  if(ud.x<0){ ", "  if(ud.x<0||ud.z>0){ "),
 ("top=Pc.y+0.17,", "top=Pc.y+(ud.z>0?0.25:0.17),"),
 ("function roerUd(n){ return n==='SL'?V(1,0,0):V(-1,0,0); }", "function roerUd(n){ return n==='SL'?V(1,0,0):(komp.userData.T.cyl===6?V(0,0,1):V(-1,0,0)); }"),
 ("    return {m:m,ende:e}; }\r\n", "    if(nr==='DL'&&roerUd(nr).z>0){   /* unionen mellem kobberrøret og manifoldens stålrør (360-billederne) */\n      var US=mat('#cfd6db',{m:.85,r:.25}), up=pts[pts.lige]; [[0.0245,0.014,6,0.052],[0.0205,0.022,32,0.069],[0.0245,0.016,6,0.086]].forEach(function(q){ var n=new THREE.Mesh(new THREE.CylinderGeometry(q[0],q[0],q[1],q[2]),US); n.position.copy(up).add(V(0,q[3]-0.012,0)); n.castShadow=true; n.userData.del='tilsl:DL'; par.add(n); parts.push(n); }); }\n    return {m:m,ende:e}; }\n"),
 ("side=V(0,-Math.sin(a),Math.cos(a)), xoff=(bi-(d.banker.length-1)/2)*0.02;", "S6=komp.userData.T.cyl===6, side=V(0,-Math.sin(a),Math.cos(a)).multiplyScalar(S6?FL6[bi]:1), xoff=S6?XO6[bi]:(bi-(d.banker.length-1)/2)*0.02;"),
 ("V(cx+d.dx*0.9,d.ay,0).addScaledVector(u,d.Rk*0.5).add(hs),", "V(cx+d.dx*(S6?0.7:0.9),d.ay,0).addScaledVector(u,d.Rk*0.5).add(hs),"),
 ("V(cx+d.dx*0.9,d.ay,0).addScaledVector(u,g.vpl+0.03).add(hs),", "V(cx+d.dx*(S6?0.7:0.9),d.ay,0).addScaledVector(u,g.vpl+(S6?0.024:0.03)).add(hs),"),
 ("    if(bro) tv=tv.concat(", "    if(S6){ var ts6=side.clone().multiplyScalar(-0.022); tv=[V(cx+d.dx*0.5,d.ay,0).addScaledVector(u,g.vpl+0.025).add(ts6),V(cx-d.dx*0.5,d.ay,0).addScaledVector(u,g.vpl+0.025).add(ts6)]; }\n    if(bro) tv=tv.concat("),
 ("    e2.set(0,-Math.sin(p.a),Math.cos(p.a));", "    e2.set(0,-Math.sin(p.a),Math.cos(p.a)).multiplyScalar(p.fl);"),
 ("var k=d.L/0.653, xoff=(bi-(nb-1)/2)*0.02,", "var k=d.L/0.653, xoff=nb>2?XO6[bi]:(bi-(nb-1)/2)*0.02,"),
 ("new THREE.Vector3(d.x0+0.33*d.Lc,d.ay-0.55*d.Rk+ly,d.Rk*0.93);", "new THREE.Vector3(d.x0+SG.x*d.Lc,d.ay-SG.y*d.Rk+ly,d.Rk*(SG.z+0.005));"),
 ("  oliepumpe:['Oliepumpe',", "  olievagt16:['Differenstrykvagt til olien (nr. 16)','Vagten er skruet ind i dækslet ved oliepumpen og måler forskellen på trykket før og efter pumpen. Er forskellen for lille, får lejerne for lidt olie, og kompressormodulet stopper kompressoren. Den ses på 360-billederne som en sort føler med kabel i «TOP»-lommen. Typen er vurderet: BITZER monterer vagten DP som standard på 6CTEU med modulet CM-RC-01 (AT-170-6). Kanalen op til vagten er skønnet.'],\n  loefteoeje:['Løfteøje','Øjebolten, som kompressoren løftes i. Den sidder mellem det øverste topstykke og klemkassen (KP-130-11).'],\n  oliepumpe:['Oliepumpe',"),
 ("6CTEU har oliepumpe (usikkert, se ETAPE1_STATUS)", "6CTEU har oliepumpe: måltegningen i KP-130-11 viser olietryk + (11) og − (12) på pumpedækslet"),
]
S6 += [
 ('<script src="lib/OrbitControls-3e8b32db.js" data-vendor="OrbitControls.js"></script>', '<script src="lib/OrbitControls-3e8b32db.js" data-vendor="OrbitControls.js"></script>\n<script src="lib/gods6.js"></script>\n<script src="lib/lys6.js"></script>'),
 ("  var sug=gas.veje[2*b].slice(); sug.push(", "  var sug=gas.veje[2*b].slice(); if(komp.userData.T.cyl===6) [7,6,5].forEach(function(q){ var w=sug.length-q; sug[w]=sug[w].clone(); sug[w].y=d.ay+d.Rk*0.448; });   /* luftspalten mellem rotor og stator */\n  sug.push("),
 # «Følg pakken»: stationerne følger de rigtige steder (alle typer); på 6CTEU går pakken gennem den lodrette bank og ud i trykkammeret
 ("  pakke.stS=[cs[3],cs[6],cs[10],cs[cs.length-1]];              /* SL, motoren, krumtaphuset, sugekammeret */", "  var nS=cs.length; pakke.stS=[0,cs[nS-8],(cs[nS-5]+cs[nS-4])/2,cs[nS-1]];   /* SL, motorens ende, inde i krumtaphuset, sugekammeret – talt bagfra, for rørets antal punkter skifter */"),
 ("  var P0=anim.pistons[pi], b=P0.bank,", "  if(komp.userData.T.cyl===6) for(i=0;i<anim.pistons.length;i++) if(anim.pistons[i].bank===1&&!(anim.bankAf&&anim.bankAf[1])){ pi=i; break; }\n  var P0=anim.pistons[pi], b=P0.bank,"),
 ("ud.unshift(V(P0.cx,d.ay,0).addScaledVector(P0.u,g.vpl+0.03));", "ud.unshift(V(P0.cx,d.ay,0).addScaledVector(P0.u,g.vpl+(komp.userData.T.cyl===6?0.025:0.03)).add(komp.userData.T.cyl===6?side.clone().multiplyScalar(-0.022):V(0,0,0)));"),
 ("port2=base.clone().addScaledVector(P0.u,g.vpl+0.004);", "port2=base.clone().addScaledVector(P0.u,g.vpl+0.004); if(komp.userData.T.cyl===6) port2.addScaledVector(e2v,-0.016);"),
 # klemkassens indmad efter foto af en BITZER-klemkasse
 ("new THREE.BoxGeometry(w*0.62,0.01,d*0.5),mork); pl.position.set(cx-w*0.08,by,0);", "new THREE.BoxGeometry(w*0.62,0.01,T.cyl===6?0.096:d*0.5),mork), zc=T.cyl===6?-0.055:0; pl.position.set(cx-w*0.08,by,zc);"),
 ("sz=d*0.13, navne=", "sz=T.cyl===6?0.0215:d*0.13, navne="),
 ("z=(ri?1:-1)*sz;", "z=zc+(ri?1:-1)*sz;"),
 ("  [['U','#7a4a24'],['V','#1d1d1d'],['W','#8e959b']].forEach(function(c,i){", "  [['U','#7a4a24'],['V','#1d1d1d'],['W','#8e959b']].forEach(function(c,i){ if(T.cyl===6) return;"),
 ("pz=sz2*sz*0.45;", "pz=zc+sz2*sz*0.45;"),
 ("okab.userData.del='ptc'; g.add(okab); parts.push(okab);", "okab.userData.del='ptc'; if(T.cyl===6) indmad6(g,cx,y0,by,pos,messing,ptcP); else { g.add(okab); parts.push(okab); }"),
 ("  kabel:['Forsyningskabel',", "  pe:['Jordklemme (PE)','Den gul/grønne beskyttelsesleder er skruet fast med kabelsko på sin egen klemme. Den forbinder kompressorhuset med jord, så en isolationsfejl får beskyttelsen til at koble ud.'],\n  kabelindgang:['Kabelindgang','Kraftkablet går ind gennem en stor forskruning i en metalplade i kassens korte ende. De huller, der ikke bruges, er lukket med blindpropper, så kassen forbliver tæt. Antal og placering er skønnet efter et foto af en anden BITZER-klemkasse.'],\n  kabel:['Forsyningskabel',"),
 ("V(xm+Lm*0.3,ay+Rk*0.2,Rk*1.04),V(xm+Lm*0.36,ay+Rk*0.75,Rk*0.86)", "S6?V(0.092,ay+0.040,0.156):V(xm+Lm*0.3,ay+Rk*0.2,Rk*1.04),S6?V(0.104,ay+0.112,0.160):V(xm+Lm*0.36,ay+Rk*0.75,Rk*0.86)"),
 ("cam.position.set(d.xm+d.Lm*0.55+0.25,d.H+0.45+ly,0.42); ctl.update(); } };", "cam.position.set(d.xm+d.Lm*0.55+0.25,d.H+0.45+ly,0.42); if(komp.userData.T.cyl===6){ ctl.target.set(0.119,d.H-0.02+ly,-0.015); cam.position.set(0.30,d.H+0.50+ly,0.36); } ctl.update(); } };"),
 ("  /* rødt kabel fra krumtaphusvarmeren", "  if(S6){ ind6(spr.klem,[-0.0625,0.0300],ay,'x'); ind6(spr.klem,[-0.1106,0.0300],ay,'x'); ind6(spr.klem,[-0.0625,0.0569],ay,'x'); ind6(spr.klem,[0.0515,0.0569],ay,'x'); }   /* olieføler, trykgasføler og de to CRII-spoler går ind i pumpeenden */\n  /* rødt kabel fra krumtaphusvarmeren"),
 # klemkassen som én høj kasse (KP-130-11 side 14) og serviceventil 11/12 i flugt med studsen
 ("  function kabelInd(xi){ ", "  var ind6nr=0; function kabelInd(xi){ if(S6) return ind6(spr.klem,[[0.0754,0.0431],[0.1033,0.0431],[0.0893,0.0632]][ind6nr++],ay,'z');\n    "),
 (",kabelInd(0.36)]);", "].concat(kabelInd(0.36)));"),
 ("    var m=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],b[2]),hv); m.position.set(cx+b[3]", "    if(T.cyl===6) return; var m=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],b[2]),hv); m.position.set(cx+b[3]"),
 ("var pk=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],b[2]),pakM);", "if(T.cyl===6) return; var pk=new THREE.Mesh(new THREE.BoxGeometry(b[0],b[1],b[2]),pakM);"),
 ("  var laag=new THREE.Mesh(rboks(w+0.01,0.012,d+0.01,0.005),hv);", "  var laag=T.cyl===6?kasse6(g,hinge,cx,y0,hv):new THREE.Mesh(rboks(w+0.01,0.012,d+0.01,0.005),hv);"),
 ("logo.userData.del='modul'; hinge.add(logo); parts.push(logo);", "logo.userData.del='modul'; if(T.cyl!==6){ hinge.add(logo); parts.push(logo); }"),
 ("mod.castShadow=true; hinge.add(mod); parts.push(mod);", "mod.castShadow=true; if(T.cyl!==6){ hinge.add(mod); parts.push(mod); }"),
 ("for(var gi=0;gi<7;gi++)", "for(var gi=0;T.cyl!==6&&gi<7;gi++)"),
 ("for(var gj=0;gj<4;gj++)", "for(var gj=0;T.cyl!==6&&gj<4;gj++)"),
 ("led.userData.del='modul'; hinge.add(led); parts.push(led);", "led.userData.del='modul'; if(T.cyl!==6){ hinge.add(led); parts.push(led); }"),
 ("(klemkasse|laag|modul|", "(klemkasse|laag|modul|modul6|pe|kabelindgang|"),
 ("  modul:['Kompressormodul CM-RC-01 (IQ)',", "  modul6:['Kompressormodul CM-RC-01 (IQ)','Modulet er vist i bunden af klemkassen, i den ende der vender væk fra kraftkablerne. Pladsen er skønnet efter et foto af en anden BITZER-klemkasse, for måltegningen (KP-130-11) viser kun den lukkede kasse. Det overvåger motor- og trykgastemperatur, højtrykspressostat og olietryk eller oliestand, styrer oliebehandlingsvarmeren og kapacitetsreguleringen og har en status-LED. Data kan læses via Modbus eller med BEST-softwaren via Bluetooth.'],\n  modul:['Kompressormodul CM-RC-01 (IQ)',"),
 ("    else if(/7\\/16-20 UNF/.test(a[4])){", "    else if(T.cyl===6&&(a[0]==='11'||a[0]==='12')) port6(del3,messing,PST);\n    else if(/7\\/16-20 UNF/.test(a[4])){"),
 ("ke=T.cyl===6?V(0.085,d.ay+0.196,-0.1515):", "ke=T.cyl===6?V(0.020,d.ay+0.207,-0.1106):"),
 ("V(-0.09,d.ay+0.173,-0.108),V(0.030,d.ay+0.186,-0.122),V(0.072,d.ay+0.196,-0.164),ke]", "V(-0.09,d.ay+0.173,-0.108),V(-0.035,d.ay+0.190,-0.1100),V(-0.005,d.ay+0.205,-0.1106),ke]"),
 # dæmperne ligger mellem ramme og fod og ikke halvt inde i begge
 ("  komp.position.y=RH;", "  komp.position.y=RH;\n  if(S6){ komp.position.y=RH+0.0208; parts.forEach(function(o){ if(o.userData.del==='ramme') o.position.y-=0.0208; else if(o.geometry===gummiG||o.geometry===skiveG) o.position.y-=0.0090; }); }"),
 ("  if(d==='motorhus'||d==='typeskilt'||", "  if(d==='loefteoeje'||d==='tilsl:3'||d==='tilsl:23'||d==='motorhus'||(d==='typeskilt'&&komp.userData.T.cyl!==6)||"),
 ("add(komp,new THREE.TubeGeometry(kc,48,0.0032,8,false),KAB,'varmer');", "add(komp,new THREE.TubeGeometry(kc,48,0.0032,8,false),KAB,'varmer'); if(S6) komp.userData.kab6.push(parts[parts.length-1]);"),
 ("tilsl.kabler.visible=e<0.02;", "tilsl.kabler.visible=e<0.02; (komp.userData.kab6||[]).forEach(function(k){ k.visible=e<0.02; }); (komp.userData.kant6||[]).forEach(function(k){ k.visible=e>0.001; });"),
 ('''  if(d==='fod'||d==='ramme'||''', '''  if(d==='fod'&&komp.userData.T.cyl===6) return o.parent===komp?'kappe':'motor';\n  if(d==='fod'||d==='ramme'||'''),
 ("  hu=stencil(me,me.geometry,'h5');", "  if(komp.userData.T.cyl===6){ me.userData.hul=stencil(me,luk6(me.geometry),'h5'); var ivM=me.userData.ivM||(me.userData.ivM=new THREE.MeshStandardMaterial({color:'#c0392b',roughness:.72,metalness:.04,side:THREE.BackSide,clippingPlanes:[clip].concat((me.material.clippingPlanes||[]).slice(1,2).map(function(q){ return new THREE.Plane(q.normal,q.constant+0.0026); })),envMapIntensity:.38})), iv=new THREE.Mesh(me.geometry,ivM); iv.userData.indv=1; iv.userData.del='trykkanal'; iv.raycast=function(){}; me.add(iv); snitObj.push(iv); me.userData.hul.push(iv); return; }\n  hu=stencil(me,me.geometry,'h5');"),
]
S6 += [
 # cylinderblokkens overside lå som et låg over boringerne (set, når topstykke og ventilplade er løftet)
 ("blk.userData.bank=bi;", "blk.userData.bank=bi; if(S6) blk.geometry=blok6vis(blkH,dx,hulD/2+0.0012);"),
 # indmaden som støbt net: de gamle klodser udelades på den 6-cylindrede
 ("var hv=new THREE.Mesh(hg2,", "if(S6) return; var hv=new THREE.Mesh(hg2,"),
 ("  function lavStempel(){\r\n", "  function net6(g,navn,m,d){ var me=new THREE.Mesh(gods6(navn).alle,m); me.userData.del=d; g.add(me); stencil(me,me.geometry,'h4').forEach(function(o){ o.renderOrder=1.92; }); return me; }\n  function lavStempel(){\n"),
 ("    dh(new THREE.Mesh(new THREE.LatheGeometry(prof,48),MK.alu),'stempel');", "    if(S6) net6(g,'stempel',MK.alu,'stempel'); else {\n    dh(new THREE.Mesh(new THREE.LatheGeometry(prof,48),MK.alu),'stempel');"),
 ("    dh(new THREE.Mesh(tg,MK.alu),'stempel');", "    dh(new THREE.Mesh(tg,MK.alu),'stempel'); }"),
 ("    [-1,1].forEach(function(sx){ roer(pr,rn,nl,MK.alu,", "    if(!S6) [-1,1].forEach(function(sx){ roer(pr,rn,nl,MK.alu,"),
 ("    ring(Re+0.0002,ro,0); ring(pr+0.0002,so,lr);", "    if(S6) net6(g,'plejl',AL,D); else {\n    ring(Re+0.0002,ro,0); ring(pr+0.0002,so,lr);"),
 ("    kant.holes.push(hp); dh(new THREE.Mesh(plade(kant,w*0.86),AL));", "    kant.holes.push(hp); dh(new THREE.Mesh(plade(kant,w*0.86),AL)); }"),
 ("var oh=del(g,new THREE.Mesh(new THREE.CylinderGeometry(0.0012", "if(!S6) var oh=del(g,new THREE.Mesh(new THREE.CylinderGeometry(0.0012"),
 ("mat('#2a2f34',{r:.7,klip:1})),D); oh.position.y=lr+so+0.0001;", "mat('#2a2f34',{r:.7,klip:1})),D); if(oh) oh.position.y=lr+so+0.0001;"),
 # tilslutning 3 og 23 sidder på motorhuset og følger det, når delene trækkes fra hinanden
 ("m.castShadow=true; g.add(m); parts.push(m); });\r\n    var o=new THREE.Object3D(); o.position.copy(p).addScaledVector(n,0.03); g.add(o);", "m.castShadow=true; (T.cyl===6&&/^(3|23)$/.test(a[0])?spr.motor:g).add(m); parts.push(m); });\n    var o=new THREE.Object3D(); o.position.copy(p).addScaledVector(n,0.03); (T.cyl===6&&/^(3|23)$/.test(a[0])?spr.motor:g).add(o);"),
 ("Væggen er kun ribber, så sugegassen kan strømme fra motoren ind i krumtaphuset mellem dem.'", "Væggen er kun ribber, så sugegassen kan strømme fra motoren ind i krumtaphuset mellem dem. Ribbernes form er skønnet: BITZERs måltegning viser kun ydersiden.'"),
 # olien når ud til husets skrå sider (var en smal kasse)
 ("function saetOlieNiveau(){\r\n  if(!olie) return;", "function saetOlieNiveau(){\n  if(!olie) return; if(komp.userData.T.cyl===6){ var h6=function(y){ return 0.0479+(y+0.1263)*1.254; }, y6=olie.yb-olie.ay, b6=h6(y6), t6=h6(y6+olie.h0*Math.max(0.05,olieNiveau)), p6=olie.sump.geometry.attributes.position;\n    for(var i6=0;i6<p6.count;i6++) p6.setZ(i6,(p6.getZ(i6)<0?-1:1)*(p6.getY(i6)>olie.h0/2?t6:b6)); p6.needsUpdate=true; olie.sump.geometry.computeVertexNormals(); olie.sump.geometry.computeBoundingSphere(); olie.sump.userData.halv=[b6,t6]; olie.ov.scale.z=t6*2/(olie.bred*0.985); }"),
 # excenterakslen får affasede kanter
 ("  function akseldel(r,xa,xb,del){ var me=new THREE.Mesh(new THREE.CylinderGeometry(r,r,xb-xa,36).rotateZ(Math.PI/2),AK);", "  function drej6(r,l,n){ var f=Math.min(0.0009,l*0.3), a=l/2; return new THREE.LatheGeometry([[0,-a],[r-f,-a],[r-f,-a],[r,-a+f],[r,-a+f],[r,a-f],[r,a-f],[r-f,a],[r-f,a],[0,a]].map(function(q){ return new THREE.Vector2(q[0],q[1]); }),n).rotateZ(-Math.PI/2); }\n  function akseldel(r,xa,xb,del){ var me=new THREE.Mesh(S6?drej6(r,xb-xa,72):new THREE.CylinderGeometry(r,r,xb-xa,36).rotateZ(Math.PI/2),AK);"),
 ("var tap=new THREE.Mesh(new THREE.CylinderGeometry(Re,Re,bred,56).rotateZ(Math.PI/2),AK);", "var tap=new THREE.Mesh(S6?drej6(Re,bred,96):new THREE.CylinderGeometry(Re,Re,bred,56).rotateZ(Math.PI/2),AK);"),
 ("    fast(add(komp,new THREE.LatheGeometry(hp,36)", "    if(!S6) fast(add(komp,new THREE.LatheGeometry(hp,36)"),
 ("    var boss=add(komp,new THREE.LatheGeometry(bp,40).rotateZ(Math.PI/2),HV,'lejevaeg',V(lx,ay,0)); fast(boss);", "    if(!S6) fast(add(komp,new THREE.LatheGeometry(bp,40).rotateZ(Math.PI/2),HV,'lejevaeg',V(lx,ay,0)));"),
 ("    [0,2*Math.PI/3,-2*Math.PI/3].forEach(function(ra){ var rib=", "    if(!S6) [0,2*Math.PI/3,-2*Math.PI/3].forEach(function(ra){ var rib="),
 # omløbsretning: lyset i viklingerne løb baglæns, fordi fasens fortegn blev regnet med to gange (spolegrupperne ligger allerede i rækkefølgen U+ W− V+ U− W+ V−). Fælles fejl, rettet for alle typer
 ("Math.max(0,Math.cos(2*(fv-sp.vinkel))*sp.tegn); });", "Math.max(0,Math.cos(2*(fv-sp.vinkel))); });"),
 # oliepumpens hjul følger akslen
 ("th.m.rotation.x+=dt*(spiller?12:0)*th.s; });", "if(komp.userData.T.cyl===6) th.m.rotation.x=theta*th.s; else th.m.rotation.x+=dt*(spiller?12:0)*th.s; });"),
 # rotorstave og ribber tegnes udjævnet, når de flytter sig så langt pr. billede, at øjet ellers ser dem løbe baglæns (vognhjulseffekt)
 ("stav.rotation.x=ba; }", "stav.rotation.x=ba; if(S6) (rot.userData.stave=rot.userData.stave||[]).push(stav); }\n  if(S6){ var slor=new THREE.Mesh(new THREE.CylinderGeometry(Rr+0.0008,Rr+0.0008,Ls+0.004,64,1,true).rotateZ(Math.PI/2),mat('#a1a9b0',{m:.65,r:.38})); slor.position.x=mx; slor.visible=false; slor.userData.del='rotor'; rot.add(slor); parts.push(slor); rot.userData.slor=slor; }"),
 ("fin.rotation.x=fa; }", "fin.rotation.x=fa; if(S6) (rot.userData.finner=rot.userData.finner||[]).push(fin); }"),
 ("  if(anim.rotor) anim.rotor.rotation.x=theta;", "  if(anim.rotor){ anim.rotor.rotation.x=theta; skil6Frame(); var ru=anim.rotor.userData;\n    if(ru.slor){ var skr=spiller?dt*(+document.getElementById('fart').value/100):0; ru.skr=spiller?(ru.skr||0)*0.9+skr*0.1:0;   /* omgange pr. billede */\n      var bS=ru.skr*28>(ru.bS?0.36:0.42), bF=ru.skr*10>(ru.bF?0.36:0.42);\n      if(bS!==!!ru.bS){ ru.bS=bS; ru.slor.visible=bS; ru.stave.forEach(function(o){ o.visible=!bS; }); }\n      if(bF!==!!ru.bF){ ru.bF=bF; ru.finner.forEach(function(o){ o.visible=!bF; }); } } }"),
 ("Ved olieskift renses oliefilter og magnetpropper.'],", "Ved olieskift renses oliefilter og magnetpropper. Ifølge BITZER kan både kompressor og oliepumpe køre begge veje rundt; den retning, modellen viser, er derfor kun et valg.'],"),
 ("(se «Sugegaskøling af motoren»)", "(se emnet om køling)"),
]
# oliesystemet: pumpen sidder på akslen, sien og kanalerne hænger sammen, og oliens vej kan ses (olie6.js)
S6 += [
 ("akseldel(rP,x0+0.001,xE0); hul(x0+bl*0.5,rP,rP+0.0002);", "if(S6){ akseldel(0.0060,x0+0.0030,x0+0.0286); komp.userData.aks6={rP:rP,rJ:rJ,xf:x0+0.0510,xm1:lxL-0.006,xm2:lxL+0.008}; } akseldel(rP,x0+(S6?0.0286:0.001),xE0); hul(S6?x0+0.0510:x0+bl*0.5,rP,rP+0.0002);"),
 ("var bp2=[[rI2,0],[rI2+0.002,0],[rI2+0.002,bl],[rI2,bl],[rI2,0]]", "var b0=S6?0.0276:0, bp2=[[rI2,b0],[rI2+0.002,b0],[rI2+0.002,bl],[rI2,bl],[rI2,b0]]"),
 ("var si=pumpe&&new THREE.Mesh(", "var si=pumpe&&T.cyl!==6&&new THREE.Mesh("),
 ("var roerC=pumpe? new THREE.CatmullRomCurve3(", "var roerC=T.cyl===6? sugevej6(x0,ay) : pumpe? new THREE.CatmullRomCurve3("),
 ("new THREE.TubeGeometry(roerC,32,pumpe?0.005:0.0035,10,false)", "new THREE.TubeGeometry(roerC,pumpe?60:32,pumpe?0.0044:0.0035,10,false)"),
 ("xEnd=cxs[cxs.length-1];", "xEnd=T.cyl===6?komp.userData.aks6.xm2+0.0021:cxs[cxs.length-1];"),
 ("new THREE.CylinderGeometry(0.0034,0.0034,xEnd-x0+0.01,10,1,true)", "new THREE.CylinderGeometry(0.0034,0.0034,xEnd-x0+(pumpe?-0.0035:0.01),10,1,true)"),
 ("aks.position.set((x0+xEnd)/2-0.005,0,0);", "aks.position.set((x0+xEnd)/2+(pumpe?0.00175:-0.005),0,0);"),
 ("""  if(pumpe){\r
    var ph=new THREE.Mesh(new THREE.CylinderGeometry(0.034,0.034,0.03,24).rotateZ(Math.PI/2),mat('#2f6f61',{klip:1})); ph.position.set(x0+0.0135,ay,0); ph.userData.del='oliepumpe'; g.add(ph); parts.push(ph);\r
    [[0.012,0],[-0.012,0]].forEach(function(o,i){ var th=new THREE.Mesh(new THREE.CylinderGeometry(0.011,0.011,0.012,10).rotateZ(Math.PI/2),mat('#c9a43a',{m:.7,r:.3,klip:1}));\r
      th.position.set(x0+0.0135,ay+o[0],o[1]); th.userData.del='oliepumpe'; g.add(th); parts.push(th); tandhjul.push({m:th,s:i?-1:1}); });\r
  }""", "  if(pumpe) pumpe6(g,x0,ay,tandhjul,boreM,krumG);"),
 # olieovervågningen efter BITZERs AT-170-6: 6CTEU med CM-RC-01 har differenstrykvagten DP som standard, de 4-cylindrede transkritiske har optisk føler (OLC-D1-K)
 ("'16':['Olieovervågning','Her sidder den opto-elektroniske olieovervågning OLC-K1 eller differenstrykspressostaten Delta-PII. Stopper kompressoren ved for lidt olie.']", "'16':['Olieovervågning','På kompressorer med oliepumpe (6CTEU) sidder her en differenstrykvagt, som måler trykket før og efter pumpen. På dem uden pumpe ser en optisk føler, om der er olie nok. Begge kan stoppe kompressoren.']"),
 ("BITZERs egen mulighed: ':'')+'tilslutning 16: optoelektronisk OLC-K1 eller differenstrykvagt Delta-PII'", "Differenstrykvagten DP i tilslutning 16 måler oliepumpens tryk (standard med modulet CM-RC-01, AT-170-6). Er det under ca. 0,65 bar, advarer modulet efter 5 sekunder og låser kompressoren efter 90 mere (KT-230-4)':'tilslutning 16: optisk olievagt af typen OLC')"),
 ("Den suger olien gennem sien og trykker den ud i akslen.", "Den suger olien gennem sien og trykker den ud i akslen. Akslen trækker det ene tandhjul, og det trækker det andet med rundt. En overtryksventil begrænser trykket (ikke vist). Tandhjulenes form og kanalernes forløb er skønnet."),
 # CRII: 6CTEU har dem på den ene sidebanke og på den midterste (KT-101-3 fig. 15 og 360-billederne); topstykkerne ligger i crii6.js
 ("6-cyl: bank 0 og 2 har CRII-topstykker", "6-cyl: bank 0 (siden modsat skueglasset) og bank 1 (midten) har CRII-topstykker (KT-101-3, fig. 15)"),
 ("var top=add(hg,S6?hoved6():rboks", "var top=add(hg,S6?hovedSyn6().g:rboks"),
 ("top.rotation.set(a,ry,0); fast(top);", "top.rotation.set(a,ry,0); if(S6) stencil(top,hoved6(),'+'); else fast(top);"),
 ("CRII afkobler en cylinderbank ved at blokere sugegassen med et styrestempel.", "CRII kobler en cylinderbank fra ved at lade dens gas løbe tilbage til sugesiden."),
 ("cxs:cxs,dx:dx,hulD:hulD};", "cxs:cxs,dx:dx,hulD:hulD}; ms6Byg(); ko6Byg(); ga6Byg();"),
 ("  if(spiller) theta+=dt*Math.PI*2*(+document.getElementById('fart').value/100);", "  if(spiller) theta+=dt*Math.PI*2*(+document.getElementById('fart').value/100)*(ms6.paa?ST6.n*ST6.k:1);"),
 # klemkassen: mål motoren igennem (klem6.js)
 ("pos:pos,d:d};", "pos:pos,d:d,ptc:ptcP,pe:V(cx+0.058,y0+0.0295,-0.030)};"),
 ("klemLbl.push({el:el,o:o}); });", "klemLbl.push({el:el,o:o}); }); if(T.cyl===6) km6Byg();"),
 ("  klemT+=(klemMaal-klemT)*Math.min(1,dt*5);", "  klemT+=(klemMaal-klemT)*Math.min(1,dt*5); km6Frame(dt);"),
 ("visMotor(); visCriiPanel(); visOlieData(); }", "visMotor(); visCriiPanel(); visOlieData(); km6Panel(komp.userData.T.cyl===6); }"),
 # to ekstra sager på 6-cyl (sag6.js)
 ("var DIAGNOSER=[", "fs6Sager(SAGER);\nvar DIAGNOSER=["),
 ("['olieT','Oliens temperatur under skueglasset'],", "['olieT','Oliens temperatur under skueglasset'],['oliep','To manometre på oliepumpen (11 og 12)',6],"),
 ("['strom','Tangamperemeter på forsyningen'],", "['strom','Tangamperemeter på forsyningen'],['volt','Spændingstester på forsyningen',6],['vikl','Viklingerne i klemkassen (milliohmmeter)',6],['iso','Isolationen til huset (isolationstester)',6],"),
 ("VAERKTOJ.forEach(function(v){ h+=", "h+=fs6Vaerk(); if(!harCRII()) VAERKTOJ.forEach(function(v){ if(v[2]) return; h+="),
 ("    case 'pe': return {t:dk(pe-1,1)", "    case 'oliep': return fs6Oliep(s,pe); case 'volt': return fs6Volt(s); case 'vikl': case 'iso': return fs6Motor(v,s);\n    case 'pe': return {t:dk(pe-1,1)"),
 ("    case 'strom': return {", "    case 'strom': if(harCRII()) return fs6Strom(s,bankAf); return {"),
 ("    case 'lyt': return {t:s==='lavoh'?", "    case 'lyt': return {t:fs6Staar(s)?'brummer et par sekunder ved start, men går ikke i gang':s==='lavoh'?"),
 ("  laerNormal(); laer.sag=valg;", "  fs6Luk(); laerNormal(); laer.sag=valg;"),
 ("byg(n); kamera(); visKob(); };", "byg(n); kamera(); visKob(); fs6Type(); };"),
 ("  if(q.type&&TYPER[q.type]){ var tb=", "  if(q.type&&TYPER[q.type]&&q.type!==typeNavn){ var tb="),   # modellen blev bygget to gange, og det nulstillede opgaven fra linket
 ("SAGER[valg].saet();", "SAGER[valg].saet(); if(fs6Staar(valg)){ if(spiller) $('play').click(); visSag(); return; }"),
 ("if(!harCRII()) diag=diag.filter(function(d){ return d[0]!=='crii'; });", "if(!harCRII()) diag=diag.filter(function(d){ return d[0]!=='crii'; }); else diag=diag.concat(FS6.diag.filter(function(d){ return d[0]!=='fast'||laer.niveau!=='begynder'; }));"),
 ("blandet(HANDLINGER)", "blandet(harCRII()?HANDLINGER.filter(function(d){ return d[0]!=='h_skift'; }).concat(FS6.hand):HANDLINGER)"),
 # den tredje: viklingsfejl i motoren, som måles i klemkassen
 ("<h4>1 · Mål</h4><div class=\"rk lvaerk\">'", "<h4>1 · Mål</h4><div class=\"rk lvaerk'+(harCRII()?' g6':'')+'\">'"),
 ("DIAGNOSER.filter(function(d){ return d[0]!=='motor'&&d[0]!=='hojtryk'; })", "DIAGNOSER.filter(function(d){ return (d[0]!=='motor'||harCRII())&&d[0]!=='hojtryk'; })"),
 ("var v=b.dataset.v; if(v==='ir')", "var v=b.dataset.v; if(v!=='vikl'&&v!=='iso') fs6KlemLuk(); if(v==='ir')"),
 ("  laer.mode=m; termoAf(); fejlRyd();", "  fs6KlemLuk(); laer.mode=m; termoAf(); fejlRyd();"),
 ("$('lSeFejlT').textContent=seFejl(laer.sag);", "fs6KlemLuk(); $('lSeFejlT').textContent=seFejl(laer.sag); fs6Tegning($('lSeFejlT'),laer.sag);"),
 ("Målinger tages udefra; der åbnes ikke noget i denne opgave.</p>", "'+(harCRII()?'Målinger tages udefra. Kun klemkassen må åbnes, og først når strømmen er afbrudt og låst.':'Målinger tages udefra; der åbnes ikke noget i denne opgave.')+'</p>"),
 ("if(v==='lyt') lydSpil(lydType(),8);", "if(v==='lyt'&&!fs6Start()) lydSpil(lydType(),8);"),
 ("  if(v==='pe'||v==='pc'){ manoPaa(); manoKig(); return; }", "  fs6Ryd(); if(v==='pe'||v==='pc'){ manoPaa(); manoKig(); return; } if(v==='oliep'){ fs6Kig(); return; } if(v==='vikl'||v==='iso'){ fs6Klem(v); return; }"),
 ("else if(v==='strom'||v==='iq') mål=", "else if(v==='strom'||v==='iq'||v==='volt') mål="),
 ("  if(sag==='lavoh'){", "  if(sag==='si'||fs6Staar(sag)) return fs6Se(sag);\n  if(sag==='lavoh'){"),
 ("document.getElementById('play').onclick=function(){ ", "document.getElementById('play').onclick=function(){ if(fs6Start()||km6Start()) return; "),
 ("  var ch=kilde(), lp=filt('lowpass',380,0.8), am=gain(0.0); ch.connect(lp); lp.connect(am); am.connect(ud);", "  if(type==='brum'){ fs6Brum(ud,ctx,gain,sek); return; }\n  var seks6=ly6(type,ud,ctx,gain,kilde,filt), ch=kilde(), lp=filt('lowpass',380,0.8), am=gain(0.0); ch.connect(lp); lp.connect(am); if(!seks6) am.connect(ud);"),
 ("if(olieFejl && !olieStop){ olieNiveau=", "ot6Frame(dt); if(olieFejl && !olieStop){ olieNiveau="),
 ("if(olieAlarm>2.5){ olieStop=true;", "if(olieAlarm>2.5&&!ot6Fri()){ olieStop=true;"),
 ("var andel=Math.max(0,Math.min(1,(olieNiveau-0.3)/0.5)), koer=", "var andel=Math.max(0,Math.min(1,(olieNiveau-0.3)/0.5))*(OT.si?0.25:1), koer="),
 ("function visOlieStatus(){", "function visOlieStatus(){ if(ot6Vis()) return;"),
 ("document.getElementById('olieFejlBtn').onclick=function(){ ", "document.getElementById('olieFejlBtn').onclick=function(){ if(ot6Vaelg('lav')) return; "),
 ("document.getElementById('olieFyldBtn').onclick=function(){ ", "document.getElementById('olieFyldBtn').onclick=function(){ if(ot6Vaelg('')) return; "),
 ("document.getElementById('olieKoldBtn').onclick=function(){ ", "document.getElementById('olieKoldBtn').onclick=function(){ if(ot6Vaelg('kold')) return; "),
 ("document.getElementById('olieStatus').scrollIntoView({block:'nearest'})", "(OT.el&&!OT.el.hidden?OT.el:document.getElementById('olieStatus')).scrollIntoView({block:'nearest'})"),
 # modulets alarm hedder «Oil supply» (KT-230-4 og KT-231-2), både med olievagt og differenstrykvagt
 ("': «Olieniveau.» Kompressoren", "': «Olieforsyning.» Kompressoren"),
 ("a.push('STOP: for lidt olie (olieniveau)'); else if(s==='olielav') a.push('advarsel: olieniveau lavt');", "a.push('STOP: olieforsyning'); else if(s==='olielav'||s==='si') a.push('advarsel: olieforsyning'); if(fs6Staar(s)) a.push('ingen alarmer fra modulet');"),
 ("  var maal=koelFejl==='hoj'?hojMaal():(koelFejl==='lav'?lavMaal():koel.tdl);", "  var maal=KO.paa?koTal(KO.oh,KO.v).T:koelFejl==='hoj'?hojMaal():(koelFejl==='lav'?lavMaal():koel.tdl);"),
 ("Math.min(1,dt*(koelFejl==='hoj'?0.12:0.6)); }", "Math.min(1,dt*(KO.paa?0.9:koelFejl==='hoj'?0.12:0.6)); }"),
 ("Bitzers data gælder ved 10 K overhedning ved SL.';", "Bitzers data gælder ved 10 K overhedning ved SL.'; koVis(el,tx);"),
 ("document.getElementById('koelLavBtn').onclick=function(){ ", "document.getElementById('koelLavBtn').onclick=function(){ if(koSaet(2,KO.v)) return; "),
 ("document.getElementById('koelHojBtn').onclick=function(){ ", "document.getElementById('koelHojBtn').onclick=function(){ if(koSaet(30,4)) return; "),
 ("document.getElementById('koelNormBtn').onclick=function(){ koelFejl='';", "document.getElementById('koelNormBtn').onclick=function(){ koNul(); koelFejl='';"),
 ("  olieFejl=false; olieStop=false; olieAlarm=0;", "  koNul(); ot6Nul(); olieFejl=false; olieStop=false; olieAlarm=0;"),
 ("  klemT+=(klemMaal-klemT)*Math.min(1,dt*5);", "  ms6Frame(dt); ko6Frame(dt); ga6Frame(dt);\n  klemT+=(klemMaal-klemT)*Math.min(1,dt*5);"),
 ("document.getElementById('feltBtn').onclick=function(){ ", "document.getElementById('feltBtn').onclick=function(){ if(!drejefelt&&!ms6.paa&&ms6Vis()) return; "),
 ("document.getElementById('motorBtn').onclick=function(){", "document.getElementById('motorBtn').onclick=function(){ if(ms6Vis()) return;"),
 ("V(cx,d.ay,0).addScaledVector(u,g.vpl+0.03).add(hs)])); farve.push(0);", "V(cx,d.ay,0).addScaledVector(u,g.vpl+0.03).add(hs)].slice(0,S6&&CRII[typeNavn].banker.indexOf(bi)>=0?-1:99).concat(S6&&CRII[typeNavn].banker.indexOf(bi)>=0?[V(cx+0.036,d.ay,0).addScaledVector(u,g.vpl+0.019).add(hs),V(cx-0.040,d.ay,0).addScaledVector(u,g.vpl+0.0135).add(hs)]:[]))); farve.push(0);"),   # under CRII-ventilen, ikke igennem den
 ("if(i===0) visMaaler(mm,k);", "if(i===(ga6.paa?ga6.i:0)) visMaaler(mm,k);"),
 ("if(i===0){ var tk=document.getElementById('takt'); if(tk && tk.textContent!==takt) tk.textContent='Cylinder 1: '+takt; }", "if(i===(ga6.paa?ga6.i:0)){ var tk=document.getElementById('takt'), tt=(ga6.paa?'Cylinderen i snittet: ':'Cylinder 1: ')+takt; if(tk && tk.textContent!==tt) tk.textContent=tt; }"),
 # stjernediagrammet: L2 går til V og L3 til W (som i teksten og klemkassen); teksterne står fri af stregerne
 ('<text x="128" y="104" class="lille">stjernepunkt</text>', '<text x="129" y="90" class="lille">stjernepunkt</text>'),
 ('<text x="180" y="122" class="lille">V–Y</text><text x="20" y="122" class="lille">W–Z</text>', '<text x="180" y="122" class="lille">W–Z</text><text x="58" y="104" class="lille">V–Y</text>'),
 # op/ned følger krumtappens vinkel, ikke forskellen siden sidste billede: før sprang en cylinder fra sugning til kompression, når man trykkede Pause
 ("op=p.dPrev===undefined?true:d>=p.dPrev; p.dPrev=d;", "op=Math.sin(theta+p.fase-p.a)<0;"),
 ("  opdCylGas(spiller?dt:0, cS, cT);", "  opdCylGas(spiller||PV.tr>0?dt:0, cS, cT);"),
 # trykket i cylinderen følger p·v^n med n af modellens egne tryk og tætheder (passer med CO2-data inden for 0,1 bar; før op til 2 bar for højt undervejs)
 ("r:r,c:c}:{t:0.82", "r:r,c:c,P:PTRYK[U.fn][1]/PTRYK[U.fn][0],n:Math.log(PTRYK[U.fn][1]/PTRYK[U.fn][0])/Math.log(r)}:{t:0.82"),
 ("k=vt.r?((1+vt.c)/(1-s+vt.c)-1)/(vt.r-1):", "k=vt.r?pvK(vt,s,true):"),
 ("k=vt.r?Math.max(0,(vt.r*vt.c/(vt.c+1-s)-1)/(vt.r-1)):", "k=vt.r?pvK(vt,s,false):"),
 ("a[i*3]=tmp.x; a[i*3+1]=tmp.y; a[i*3+2]=tmp.z; var cc=tryk?", "a[i*3]=tmp.x; a[i*3+1]=ga6For(tmp)?-50:tmp.y; a[i*3+2]=tmp.z; var cc=tryk?"),
 # en utæt ventil i cylinderen i snittet: tryk, ventiler og masse hentes fra den beregnede fejlkurve
 ("    if(afkoblet){ k=0; sAaben=!op&&s<0.97;", "    var fe=!afkoblet&&ga6.paa&&i===ga6.i?pvFejlNu(theta+p.fase-p.a):null; if(fe){ k=fe.k; sAaben=fe.a===1; tAaben=fe.a===2; takt=fe.t; }\n    if(afkoblet){ k=0; sAaben=!op&&s<0.97;"),
 ("    p.m=mm;", "    if(fe) mm=fe.m; p.m=mm;"),
 # gassen i cylinderen tegnes ikke oven på ventilpladens metal i cylindersnittet
 ("S.pos[o+2]=vC.z; saet(vC.x,vC.y,vC.z,tmpC);", "S.pos[o+2]=vC.z; if(S.pl) S.pl[gi]=S.age[gi]<.45?0:Math.max(.0004,p.op?h*gap:(1-h)*gap); saet(vC.x,ga6Over(vC,base,p,gap)?-50:vC.y,vC.z,tmpC);"),
 (".lerp(ut,t4); saet(vC.x,vC.y,vC.z,cT); }", ".lerp(ut,t4); saet(vC.x,ga6Over(vC,base,p,gap)?-50:vC.y,vC.z,cT); }"),
 # skydere for sugegas og trykgas (drift6.js). Normal drift for MT følger Bitzers software: 100 °C (4CTEU-30LK: 99 °C)
 ("   og trykgas ved afgangstrykket efter kompression med isentropisk virkningsgrad 0,7 */", "   og trykgas ved afgangstrykket. MT: trykgassen er 100 °C efter BITZER Software v7.2.1.6 ved 26,5/80,5 bar(a) og 10 K (6CTEU-50LK 100,2 °C, 4CTEU-30LK 99,0 °C). IT og LT: kompression med isentropisk virkningsgrad 0,7 */"),
 ("TAETHED={MT:{sl:65,sug:60,tryk:130,tdl:119}", "TAETHED={MT:{sl:65,sug:60,tryk:142,tdl:100}"),
 ("var TDL={MT:119,IT:91,LT:57};          /* trykgastemperatur i normal drift: beregnet med CoolProp (ηis 0,7) – eksempel */", "var TDL={MT:100,IT:91,LT:57};          /* trykgastemperatur i normal drift: MT efter BITZER Software, IT og LT beregnet med CoolProp (ηis 0,7) – eksempel */"),
 ("var T=komp.userData.T, pr=PTRYK[T.fn], f=FN[T.fn], p=pr[0]+k*(pr[1]-pr[0]), farve", "var T=komp.userData.T, pr=drPr(T.fn), f=FN[T.fn], p=pr[0]+k*(pr[1]-pr[0]), farve"),
 ("var NC=44, NI=8, NO=10, nP", "var S6g=komp.userData.T.cyl===6, NC=S6g?92:44, NI=S6g?20:8, NO=S6g?24:10, nP"),   # plads til tættere sugegas, og på 6-cyl flere streger gennem ventilerne (gassen er tegnet som streger, se kompressor-grafik.js)
 ("var ph=P.ph[i], fq=tryk?9:6, am=tryk?0.0028:0.0022;", "var ph=P.ph[i], fq=tryk?9:6, am=(tryk?0.0028:0.0022)*(komp.userData.T.cyl===6?.2:1);"),   # stregerne skal pege med strømmen, så gassen dirrer mindre
 ("'Derfor sidder trykgassens molekyler tættere og bevæger sig langsommere frem, mens de dirrer mere, fordi gassen er varmere. Der kommer lige så mange molekyler ud, som der suges ind. <span", "(komp.userData.T.cyl===6?'Derfor er trykgassen tættere og løber langsommere gennem røret. Der kommer lige så meget gas ud, som der suges ind. ':'Derfor sidder trykgassens molekyler tættere og bevæger sig langsommere frem, mens de dirrer mere, fordi gassen er varmere. Der kommer lige så mange molekyler ud, som der suges ind. ')+'<span"),
 ("gange tættere. Se, hvordan molekylerne pakkes tættere i trykkammeret.'", "gange tættere. Se, hvordan '+(komp.userData.T.cyl===6?'gassen bliver tættere og rødere, når stemplet presser den sammen.':'molekylerne pakkes tættere i trykkammeret.')"),
 ("var d=komp.userData.dim, N=760,", "var d=komp.userData.dim, N=T.cyl===6?1080:760,"),
 # er banken koblet fra, har gassen ud af cylinderen kun sugetryk. Den fik altid trykgassens farve
 (".lerp(ut,t4); saet(vC.x,ga6Over(vC,base,p,gap)?-50:vC.y,vC.z,cT); }", ".lerp(ut,t4); saet(vC.x,ga6Over(vC,base,p,gap)?-50:vC.y,vC.z,tmpC); }"),
 ("addScaledVector(e2,-g.hulD*0.2+Math.sin(ph3)*rr3); saet(vC.x,vC.y,vC.z,cT); }", "addScaledVector(e2,-g.hulD*0.2+Math.sin(ph3)*rr3); saet(vC.x,vC.y,vC.z,tmpC); }"),
 ("var n=Math.round(cylGas.NC*p.m), S=cylGas;", "var n=Math.round((komp.userData.T.cyl===6?68:44)*p.m*DR.ro), S=cylGas; if(komp.userData.T.cyl===6){ if(!S.pl){ S.pl=new Float32Array(A.length/3); S.pts.geometry.setAttribute('plads',new THREE.BufferAttribute(S.pl,1)); } S.pts.geometry.attributes.plads.needsUpdate=true; }"),   # plads: så lang må en streg højst være. Halen skal stoppe ved stemplet eller ventilpladen
 # fejlen «For høj overhedning» på MT: 30 K giver kun ca. 130 °C ved 80,5 bar(a). Den når 150 °C på en varm dag: 24,9/100 bar(a), 30 K → BITZER Software 155,1 °C (6CTEU-50LK) og 153,8 °C (4CTEU-30LK)
 ("/* trykgastemperatur ved fejl: MT (trykforhold ca. 3) når stopgrænsen 150 °C ved høj overhedning.", "/* trykgastemperatur ved fejl: MT når stopgrænsen 150 °C ved 30 K overhedning på en varm dag: 24,9/100 bar(a) giver 155 °C (BITZER Software v7.2.1.6)."),
 ("function hojMaal(){ return koel.fn==='MT'?156:", "function hojMaal(){ return koel.fn==='MT'?155:"),
 ("function koelOH(){ return koelFejl==='lav'?2:(koelFejl==='hoj'?30:10); }      /* overhedning ved SL i K */", "function koelOH(){ return KO.paa?KO.oh:fs6Sag('fase')||fs6Sag('motor')?22:koelFejl==='lav'?2:(koelFejl==='hoj'?30:10); }      /* overhedning ved SL i K */\nvar HOJP=[24.9,100];   /* MT: sugetryk og afgangstryk i bar(a), når overhedningen er for høj på en varm dag */\nfunction hojSag(s){ return fnNu()==='MT'&&(s==='hojoh'||(!s&&koelFejl==='hoj'&&!KO.paa)); }\nfunction koelT0(){ return hojSag()?tsatFraP(HOJP[0]):koel.t0; }"),
 ("var oh=koelOH(), tSL=koel.t0+oh,", "var oh=koelOH(), varm=hojSag(), tSL=koelT0()+oh,"),
 ("<span>advarsel 140 · stop 150 °C</span></div>';", "<span>advarsel 140 · stop 150 °C</span></div>'+(varm?'<div class=\"mr lille\"><span>varm sommerdag</span><span>sugegas 24,9 · trykgas 100 bar(a)</span></div>':'');"),
 ("Den varme sugegas kunne ikke køle motoren nok, og kompressionen starter fra en højere temperatur. Find årsagen:", "Den varme sugegas kunne ikke køle motoren nok, og kompressionen starter fra en højere temperatur.'+(varm?' Det er også en varm dag, så gassen skal presses helt op til 100 bar(a). Med normal overhedning kan kompressoren godt klare det tryk (ca. 127 °C).':'')+' Find årsagen:"),
 ("så den køler motoren dårligere, og trykgastemperaturen stiger. Bitzers", "så den køler motoren dårligere, og trykgastemperaturen stiger.'+(varm?' Her er det også en varm sommerdag, hvor trykgassen er på 100 bar(a). Med begge dele når den over 150 °C. Ved 80,5 bar(a) ville den kun blive ca. 130 °C (Bitzers software).':'')+' Bitzers"),
 ("«Høj trykgastemperatur på '+anlaegsNr()+'.» Kølerummene er lidt for varme.'; },", "«Høj trykgastemperatur på '+anlaegsNr()+'.» '+(fnNu()==='MT'?'Det er en varm sommerdag, og kølerummene':'Kølerummene')+' er lidt for varme.'; },"),
 ("' – helt op mod 150 °C, hvor IQ-modulet stopper kompressoren (advarsel ved 140 °C)'", "': over 150 °C, hvor IQ-modulet stopper kompressoren (advarsel ved 140 °C). Det er en varm sommerdag, så trykgassens tryk er ca. 100 bar(a). Det er normalt i varmt vejr og er ikke fejlen, for med 10 K overhedning ville trykgassen kun være ca. 127 °C'"),
 ("pc=PTRYK[fn][1], te=tsatFraP(pe), oh=koelOH(),", "pc=hojSag(s)?HOJP[1]:PTRYK[fn][1], te=tsatFraP(pe), oh=koelOH(),"),
 ("s==='hojoh'?0.9:s==='ventil'", "s==='hojoh'?(hojSag(s)?1.23:0.9):s==='ventil'"),   # Bitzer: 85,7 A og 50,3 A
 ("case 'pc': return {t:dk(pc-1,1)+' bar(g)'};", "case 'pc': return {t:dk(pc-1,1)+' bar(g)'+(hojSag(s)?' (normalt på en varm sommerdag)':'')};"),
 ("s==='lavoh'?0.3:0), te=tsatFraP(pe), ss=te+koelOH(),", "s==='lavoh'?0.3:hojSag(s)?-1.6:0), te=tsatFraP(pe), ss=te+koelOH(),"),
 ("s==='lavoh'?0.3:0), pc=PTRYK[fn][1];", "s==='lavoh'?0.3:hojSag(s)?-1.6:0), pc=hojSag(s)?HOJP[1]:PTRYK[fn][1];"),
 ("f:'Varm sugegas køler motoren dårligere, og komprimeringen starter fra en højere temperatur. Trykgassen bliver varmere – IQ-modulet advarer ved 140 °C og stopper ved 150 °C.'});", "f:'Varm sugegas køler motoren dårligere, og komprimeringen starter fra en højere temperatur. Trykgassen bliver varmere – IQ-modulet advarer ved 140 °C og stopper ved 150 °C.'+(fn==='MT'?' Ved 80,5 bar(a) stiger den fra ca. 100 til ca. 127 °C. På en varm sommerdag med 100 bar(a) når den op omkring 150 °C.':'')});"),
 ("if(spiller&&!koelStop){ trykT+=", "if(koelStop&&spiller) koelStop=false;   /* startet igen: trykgassen bliver varm forfra */\n  if(spiller&&!koelStop){ trykT+="),
  # skift af ventilpladen (skift6.js). Pladen og den nederste pakning får de to huller, hvor sugegassen går op og trykgassen ned: samme sted som gassens veje og trykkanalen (pladsen er skønnet)
 ("    boltHuller(vps);", "    boltHuller(vps); function gennem6(sh){ if(S6){ sh.holes.push(cirk(-0.0705*fl,-0.0330,0.0065)); sh.holes.push(cirk(0.0690*fl,0.0325,0.0070)); } } gennem6(vps);"),
 ("pu.holes.push(cirk(lx,0,hulD/2+0.0015)); });", "pu.holes.push(cirk(lx,0,hulD/2+0.0015)); }); gennem6(pu);"),
 ("ga6Byg();", "ga6Byg(); sk6Byg(); gk6Byg();"),
 ("ga6Frame(dt);", "ga6Frame(dt); sk6Frame(dt); gk6Frame(dt);"),
 ("  fbBoks($('lFeedback'),lE);", "  if(laer.sag==='ventil'&&sk6.klar){ var sb=document.createElement('button'); sb.type='button'; sb.id='lSkift'; sb.textContent='Se, hvordan ventilpladen skiftes'; sb.onclick=function(){ sk6Fra(0); }; sf.appendChild(sb); }\n  fbBoks($('lFeedback'),lE);"),
 ("  if(q.cyl==='1') visVentilplade();", "  if(q.cyl==='1') visVentilplade();\n  if(q.skift) sk6Link(+q.skift);"),
 ("l.el.hidden=!koelVis;", "l.el.hidden=!koelVis||ko6.paa;"),
 ("document.getElementById('koelBtn').onclick=function(){ ", "document.getElementById('koelBtn').onclick=function(){ if(ko6.g){ if(ko6.paa) ko6Slut(); else ko6Vis(); return; } "),
 ("  fejlRyd(); termoAf(); if(fokusBank!==null) fokus(false);", "  fejlRyd(); termoAf(); if(fokusBank!==null) fokus(false); ol6Slut(); cr6Slut(); ms6Slut(); ko6Slut(); ga6Slut();"),
 ("termoAf(); if(fokusBank!==null) fokus(false); ol6Slut(); cr6Slut(); ms6Slut(); ko6Slut(); ga6Slut();", "termoAf(); if(fokusBank!==null) fokus(false); ol6Slut(); cr6Slut(); ms6Slut(); ko6Slut(); ga6Slut(); sk6Slut();"),
 ("  if(sag==='lavoh'){", "  if(sag==='lavoh'&&ko6.g){ koelFejl='lav'; ko6Vis(); return 'De hvide prikker er væskedråber, der følger med sugegassen ind gennem motoren. De koger og køler motoren ned, så der dannes rim.'; }\n  if(sag==='lavoh'){"),
 ("var CRII={'6CTEU-50LK':{banker:[0,2],min:33}};", "var CRII={'6CTEU-50LK':{banker:[0,1],min:33}};"),
 ("if(S6){ soejler6(top); hovedbolte6(hg,iBank(cxs[0]+dx/2+xoff,vpl),a,ry); }", "var c6=S6&&CRII[typeNavn]&&CRII[typeNavn].banker.indexOf(bi)>=0; if(S6){ hovedBund6(top,c6); var c6S=soejler6(top,c6); hovedbolte6(hg,iBank(cxs[0]+dx/2+xoff,vpl),a,ry,c6); }"),
 ("    hulrum(top,new THREE.BoxGeometry(tw,th,kd),new THREE.BoxGeometry(tw,th,kd),['#c9ced2'", "    if(!c6) hulrum(top,new THREE.BoxGeometry(tw,th,kd),new THREE.BoxGeometry(tw,th,kd),['#c9ced2'"),
 ("if(cr && cr.banker.indexOf(bi)>=0){", "if(c6){ anim.crii=anim.crii||{}; crii6(bi,top,cr,c6S); }\n    else if(cr && cr.banker.indexOf(bi)>=0){"),
 ("c.spm.emissiveIntensity=a?0.95:0;", "if(c.pt) return; c.spm.emissiveIntensity=a?0.95:0;"),
 ("  if(st){ function tilst(d){", "  opdCrii6(dt);\n  if(st&&anim.crii[0]&&anim.crii[0].pt){ kpVis(st,C,d1,d2,P,criiTid,3-Object.keys(anim.bankAf).filter(function(b){ return anim.bankAf[b]; }).length); return; }\n  if(st){ function tilst(d){"),
 ("  var C=Math.max(cr.min,kapacitet), d1=0,", "  var C=Math.max(cr.min,kapacitet); if(C>=66&&C<66.67) C=66.67;       /* trinnet «66 %»: én bank er koblet helt fra */\n  var d1=0,"),
 ("document.getElementById('criiBtn').onclick=function(){", "document.getElementById('criiBtn').onclick=function(){ if(cr6Vis(typeof laer!=='undefined'&&laer.mode==='fejl'?1:2)) return;"),
 ("styrestempel:['CRII-styrestempel','Stempel i skillevæggen under magnetspolen. Ved fuld last dækker det bypassportene. Når spolen får strøm, løfter det sig, og portene mellem trykkammer og sugekammer åbnes – banken arbejder så i tomgang.'],", "styrestempel:['CRII-styrestempel','Stemplet sidder under magnetspolen og hviler på et hult sæde. Ved fuld last holder det lukket. Når spolen får strøm, løfter det sig, og gassen løber fra trykkammeret ned gennem sædet til sugekammeret. Så arbejder banken i tomgang (KT-101-3). Målene er skønnet.'],"),
 ("O.boreMs.forEach(function(m){ m.opacity=0.25+0.7*flow; });", "O.boreMs.forEach(function(m){ m.opacity=0.25+0.7*flow; }); opdPumpe6(dt,flow,ff); os6Frame(dt,flow,ff,koer,andel); ol6Frame();"),
 ("x0:x0,Lc:Lc,ay:ay,Rk:Rk,cxs:cxs,rc:rc,tid:0};", "x0:x0,Lc:Lc,ay:ay,Rk:Rk,cxs:cxs,rc:rc,tid:0}; ol6Byg(x0,ay); os6Byg(x0,ay); cr6Byg();"),
 ("    if(sd.p[i*3+1]<top||sd.liv[i]>2.5){", "    if(os6&&sd.p[i*3+1]<top) os6Dryp(sd.p[i*3],sd.p[i*3+2]); if(sd.p[i*3+1]<top||sd.liv[i]>2.5){"),   # dråben laver ringe i olien
 ("vis=visGas&&!pakke.aktiv, O=olie;", "vis=(visGas||ol6.paa)&&!pakke.aktiv, O=olie;"),
 ("R.render(S,cam); placerLabels(labels);", "R.render(S,cam); if(komp.userData.T.cyl===6) skil6Navne(); else placerLabels(labels); if(ol6.lbl.length) placerLabels(ol6.lbl); cr6Maerk();"),
 ("document.getElementById('olieBtn').onclick=function(){", "document.getElementById('olieBtn').onclick=function(){ if(ol6Vis(0)) return;"),
]
for y in ('0.0175', '0.0222', '0.027', '0.0305'): S6.append((f"'daemper',V(x,{y},z))", f"'daemper',V(x,{y}+(S6?0.0039:0),z))"))
RET += [('6CTEU ' + a.strip()[:46].replace('\r\n', ' '), a, ny) for a, ny in S6]

def ret(fil):
    b = pathlib.Path(fil).read_bytes(); n = 0; sprunget = []
    for navn, a, ny in RET:
        a, ny = a.encode('utf8'), ny.replace('\n', '\r\n').encode('utf8')   # filen har Windows-linjeskift
        if ny in b:
            if a in b.replace(ny, b''): sprunget.append((navn, a.decode()[:60]))
            continue
        if b.count(a) != 1: print(f'  OBS: rettelsen «{navn}» blev ikke lavet (fandt {b.count(a)} steder i {pathlib.Path(fil).name})'); continue
        b = b.replace(a, ny); n += 1
    if n: pathlib.Path(fil).write_bytes(b)
    # den nye tekst må ikke stå i filen i forvejen (fx i et modul, der er sat ind først), for så bliver rettelsen ikke lavet
    for navn, a in sprunget if n else []: print(f'  OBS: rettelsen «{navn}» blev sprunget over, fordi den nye tekst allerede stod i filen: {a}')
    return n

# lærervejledningen beskriver det nye panel (grafik/kompressor-panel.js)
LAERER = [
 ("Ingen olie i skueglasset, alarm for olieniveau, stop.", "Ingen olie i skueglasset, alarm for olieforsyning, stop."),
 ("Panelet <b>«Lær med kompressoren»</b> øverst til højre har fem faner: Udforsk, Fejlfinding, Mål og beregn, Forudsig og Logbog.", "Under <b>«Opgaver»</b> ligger Fejlfinding, Mål og beregn, Forudsig og Logbog. De andre emner (Se ind, Gassen, Olien, Motoren og Data) viser kompressoren og forklarer den. De emner, der kan afsløre svaret, er skjult, mens eleven løser en opgave."),
 ("Trykgassen er ca. 2,2 gange tættere end sugegassen (MT: ca. 60 → 130 kg/m³).", "Trykgassen er ca. 2,4 gange tættere end sugegassen (MT: ca. 60 → 142 kg/m³)."),
 ("Ss ca. 30 K over te, lidt lavt Pe, trykgas stiger mod 140/150 °C, IQ-alarm.", "Ss ca. 30 K over te, lidt lavt Pe, trykgas stiger mod 140/150 °C, IQ-alarm. På MT er det en varm sommerdag med ca. 100 bar(a) trykgas. Det tryk er normalt i varmt vejr og er ikke fejlen."),
 ("bruger snit og sprængskitse og trykker på delene. Brug «Følg pakken» til gasvejen.", "bruger «Snit» og «Skil delene ad» og trykker på delene. Brug «Følg pakken» under «Gassen» til gasvejen."),
 ("De emner, der kan afsløre svaret, er skjult, mens eleven løser en opgave.", "De emner, der kan afsløre svaret, er skjult, mens eleven løser en opgave. På 6CTEU-50LK ligger der også <b>«Skift ventilplade»</b> under «Opgaver»."),
 ("<td>Skift ventilpladen, og undersøg, om væskeslag var årsagen.</td>", "<td>Skift ventilpladen, og undersøg, om væskeslag var årsagen. På 6CTEU-50LK kan eleven se arbejdet trin for trin bagefter.</td>"),
 ("<h2>Gode spørgsmål til samtalen</h2>", """<h2>Olien: olietryk og olievagt</h2>
<p>På 6CTEU-50LK viser «Olien» nu trykket før og efter oliepumpen. Eleven kan prøve tre fejl og se, hvornår IQ-modulet stopper kompressoren. Mærkerne i snittet følger med, når man trækker i «Snit».</p>
<div class="kort">
  <a class="knap" href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=olie">Åbn «Olien»</a>
</div>
<ul>
  <li><b>Spørg først:</b> Et manometer efter pumpen viser 26,6 bar. Er det nok? (Det kan man ikke vide. Der er 26,5 bar i krumtaphuset, så her er olietrykket kun 0,1 bar.)</li>
  <li><b>Sammenlign «For lidt olie» og «Tilstoppet si»:</b> Olietrykket er for lavt i begge. Hvad afslører forskellen? (Skueglasset, og trykket før pumpen, som falder, når sien er stoppet.)</li>
  <li><b>«Kold olie ved start»:</b> Trykket er under Bitzers krav på 1,4 bar, men over modulets grænse på 0,65 bar. Hvorfor er det farligt, at modulet ikke stopper kompressoren?</li>
  <li><b>Tiderne:</b> Modulet advarer efter 5 sekunder og låser efter 90 mere. Modellen tæller 10 gange hurtigere.</li>
  <li><b>Kilder:</b> Trykkene er eksempler. Kravet er fra KB-130-9, tiderne fra KT-230-4 og vagtens grænse fra KT-170-7. Typen af olievagt på E-111 er ikke bekræftet endnu (spørgsmål A6).</li>
</ul>

<h2>Køling: skru på overhedningen</h2>
<p>På 6CTEU-50LK kan eleven under «Motoren» → «Køling» trække i overhedningen fra 2 til 30 K, vælge vejret ude og aflæse trykgastemperatur, kølemiddel og effekt.</p>
<div class="kort">
  <a class="knap" href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=koel">Åbn «Køling»</a>
</div>
<ul>
  <li><b>Prøv ved 30 °C ude:</b> Gå fra 10 til 30 K. Trykgassen stiger fra 100 til 127 °C. Kompressoren flytter 13 % mindre kølemiddel, men bruger lige så meget effekt.</li>
  <li><b>Prøv ved 40 °C ude:</b> Ved 10 K er trykgassen 128 °C. Ved hvilken overhedning advarer IQ-modulet (140 °C), og hvornår stopper kompressoren (150 °C)?</li>
  <li><b>Prøv 5 K ved 10 °C ude:</b> Trykgassen er kun 51 °C. Den skal være mindst 55 °C, for CO₂ kondenserer ved 15 °C, og Bitzer kræver 40 grader mere.</li>
  <li><b>Prøv under 5 K:</b> Der kommer væske med ind, og motorenden rimer til. Hvad sker der med olien?</li>
  <li><b>Spørg eleverne:</b> Hvorfor falder mængden af kølemiddel, når gassen er varmere? (Varm gas fylder mere, så hvert stempelslag tager mindre med.) Hvad ville du kontrollere på anlægget?</li>
  <li><b>Kilder:</b> Tallene er fra Bitzers software (foreløbige) ved 26,5 bar(a) sugegas og fuld last. Under 5 K er temperaturen skønnet. Mindst 10 K ved parallel drift, og trykgas på mindst 50 °C og mindst 40 grader over kondenseringen: KB-130-9.</li>
</ul>

<h2>Klemkassen: mål motoren igennem</h2>
<p>På 6CTEU-50LK kan eleven måle motoren igennem under «Motoren» → «Klemkasse». Kompressoren stopper, når klemkassen åbnes, for den må aldrig køre med åben klemkasse.</p>
<div class="kort">
  <a class="knap" href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=klem">Åbn «Klemkasse»</a>
</div>
<ul>
  <li><b>Gå frem i rækkefølge:</b> Spænding (0 V), viklinger (samme tal i alle tre), isolation (mindst 50 MΩ til huset) og temperaturføler (typisk 150–650 Ω).</li>
  <li><b>Prøv «Afbrudt vikling»:</b> U–V og V–W viser ∞. Lad eleven ræsonnere sig frem til, at fejlen er i vikling V–Y.</li>
  <li><b>Prøv «Forbindelse til huset»:</b> Alle tre målinger er dårlige, fordi stjernelasken forbinder viklingerne. Tag lasken af, og mål igen. Så er det kun W.</li>
  <li><b>Prøv «For varm motor»:</b> Føleren viser 6000 Ω, og modulet har låst. Viklingerne er stadig ens, men tallene er højere, fordi kobberet er varmt.</li>
  <li><b>Spørg eleverne:</b> Hvorfor må isolationstesteren aldrig bruges på føleren eller under vakuum? Hvorfor er et almindeligt multimeter for upræcist til viklingerne?</li>
  <li><b>Kilder:</b> BITZER KB-130-9 §5.5.2 (åben klemkasse, magneterne), §5.11 (højst 1000 V AC) og §6.4 (vakuum), KT-230-4 (modulet) og Bitzers servicemanual fra USA §6.6 (ens viklinger, 50 MΩ, 150–650 Ω). Viklingernes modstand og tallene ved fejl er skønnet.</li>
</ul>

<h2>Elmotoren: start, strøm og en manglende fase</h2>
<p>På 6CTEU-50LK kan eleven starte motoren under «Motoren» → «Elmotor» og se feltet, rotoren og strømmen i de tre faser. Starten er vist meget langsomt.</p>
<div class="kort">
  <a class="knap" href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=motor">Åbn «Elmotor»</a>
</div>
<ul>
  <li><b>Prøv «Start»:</b> Feltet drejer straks, buret trækker rotoren op i fart, og magneterne holder den i takt. Strømmen falder fra 329 A til 74 A ved 30 °C ude.</li>
  <li><b>Prøv «En fase mangler»:</b> Rotoren står stille, og L1 og L2 viser 285 A, mens L3 viser 0 A. Lad eleven forklare, hvorfor man altid måler alle tre faser.</li>
  <li><b>Prøv vejret ude:</b> Strømmen stiger fra 51 A ved 10 °C til 91 A ved 40 °C. Hvor tæt er det på de højst 99,5 A?</li>
  <li><b>Spørg eleverne:</b> Hvorfor må kompressoren højst starte 6 gange i timen? Hvorfor kan der være spænding på klemmerne, selv om strømmen er slået fra? (Magneterne laver spænding, når rotoren drejes rundt.)</li>
  <li><b>Kilder:</b> BITZER KP-130-11 (329 A og 99,5 A), KT-102-1 §6.1 (direkte start i stjerne) og KB-130-9 §5.8 og §5.10.4 (starter, driftstid og værn). Strømmen i drift er fra Bitzers software. De 285 A er beregnet, og strømmen undervejs i starten er tegnet i princippet.</li>
</ul>

<h2>Kapacitet: hvad koster det at skrue ned?</h2>
<p>På 6CTEU-50LK viser «Gassen» → «Kapacitet» de tre cylinderbanker over tid. CRII kobler én eller to af dem fra. Tryk på linjen «Effekt … % · trykgas … °C»: Så kan eleven sammenligne med fuld last og vælge vejret ude.</p>
<div class="kort">
  <a class="knap" href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=crii">Åbn «Kapacitet»</a>
</div>
<ul>
  <li><b>Prøv:</b> Vælg 100, 66 og 33 %, og skriv kølemiddel, effekt, strøm og trykgastemperatur ned. Ved 33 % og 30 °C ude flytter kompressoren 32 % af kølemidlet, men bruger 41 % af effekten og 55 % af strømmen.</li>
  <li><b>Spørg eleverne:</b> Hvorfor bruger den mere end en tredjedel af effekten? (Motoren trækker stadig alle seks stempler, og gassen pumpes rundt.) Hvorfor bliver trykgassen varmere? Hvad sker der ved 33 % på en dag med 40 °C? (144 °C: IQ-modulet advarer ved 140 °C.)</li>
  <li><b>Kilder:</b> Styringen er fra BITZER KT-102-1. Tallene er fra Bitzers software (foreløbige og omtrentlige) ved 26,5 bar(a) sugegas og 10 K overhedning. Trykket ved hver udetemperatur er beregnet med anlæggets model.</li>
</ul>

<h2>Bitzers grænser og vejret ude</h2>
<p>På 6CTEU-50LK kan eleven skrue på trykkene under «Gassen» eller vælge, hvor varmt det er ude. Vælg «Bitzers grænser» på kurvekortet for at se, om kompressoren må køre der. Punktet kan trækkes rundt i diagrammet.</p>
<div class="kort">
  <a class="knap" href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=gas">Åbn «Gassen»</a>
</div>
<ul>
  <li><b>Prøv:</b> Vælg 10, 20, 30, 35 og 40 °C, og skriv trykgassens tryk og temperatur ned hver gang. Ved 40 °C er der kun 0,7 bar op til grænsen.</li>
  <li><b>Spørg eleverne:</b> Hvorfor stiger trykket, når det er varmt ude? Hvorfor falder grænsen, når sugetrykket er lavt? (Trykgassen bliver for varm: Grænsen følger næsten linjen for 140 °C.) Hvad bør man tjekke på gaskøleren før en varm dag?</li>
  <li><b>Kilder:</b> Grænserne er fra BITZER KP-130-11, og temperaturerne er fra Bitzers software ved 10 K overhedning (foreløbige data). Trykket ved hver udetemperatur er beregnet med anlæggets model i rørdiagrammet, så det er et eksempel.</li>
</ul>

<h2>Skift af ventilpladen – trin for trin</h2>
<p>På 6CTEU-50LK viser modellen hele arbejdet i 12 trin: kølemidlet pumpes ned til receiveren, strømmen låses, trykket tages af, topstykket og pladen løftes af, og det hele samles, spændes og prøves igen. Eleven kommer dertil fra facit på «Utæt trykventil» eller fra «Opgaver» → «Skift ventilplade».</p>
<div class="kort">
  <a class="knap" href="kompressor-3d.html#type=6CTEU-50LK&amp;skift=1">Åbn skift af ventilpladen</a>
  <a class="knap lys" href="kompressor-3d.html#type=6CTEU-50LK&amp;skift=6">Trin 6: den knækkede ventil</a>
  <a class="knap lys" href="kompressor-3d.html#type=6CTEU-50LK&amp;skift=10">Trin 10: spænd over kryds</a>
</div>
<ul>
  <li><b>Moment for M10-skruerne i topstykket:</b> 70 Nm fra serienummer 1602514314 og 80 Nm for lavere numre. Først halvt moment på alle 16, så fuldt. Lad eleverne finde serienummeret på det rigtige typeskilt.</li>
  <li><b>Spørg eleverne:</b> Hvorfor skal kølemidlet ned i receiveren først? Hvorfor spænder man over kryds? Hvorfor må kompressoren ikke få strøm, mens der er vakuum? Hvorfor er arbejdet ikke færdigt, før årsagen er fundet?</li>
  <li><b>Kilder:</b> BITZER Service Guide §6.5, KT-101-3 §7.2, KW-234-2, AW-100-7 og KB-130-9. Brug altid den nyeste udgave ved rigtigt arbejde.</li>
</ul>
<p class="skoen">Skruernes nummerorden er et eksempel, for Bitzer skriver kun «over kryds». Skruernes længder og pladsen til de to gashuller i pladen er skønnet.</p>

<h2>Øvelse: pump-down på rørdiagrammet</h2>
<p>Før indgrebet skal kølemidlet ligge i receiveren. På rørdiagrammet vælger eleven selv, hvilke ventiler der skal lukkes, og får svar på hver enkelt. Øvelsen har fire dele: luk for kølemidlet, pump ned, spær receiveren af, og spær E-111 af.</p>
<div class="kort">
  <a class="knap" href="../2D/roerdiagram.html#pumpdown">Åbn øvelsen i pump-down</a>
</div>
<ul>
  <li><b>Spørg eleverne:</b> Hvorfor må man ikke suge helt ned til 0 bar(g)? Hvorfor skiftes der til sikkerhedsventilen på 80 bar? Hvad sker der med trykket i receiveren, hvis maskinrummet bliver 25 °C varmt?</li>
  <li><b>Kilder:</b> Advansors manual til CO₂ Booster-anlæg §2.D og Booster Startup Guide (Hillphoenix). V-625B, V-638E og V-818 er læst ud af rørdiagrammet. Tryk og væskestand er eksempler.</li>
</ul>

<h2>Gode spørgsmål til samtalen</h2>"""),
 # to nye opgaver på 6CTEU-50LK (sag6.js)
 ("de seks fejl og svarene", "de ni fejl og svarene"),
 ("Fejlen «CRII» findes kun på 6CTEU-50LK (E-111), som har CRII.", "De fire sidste fejl findes kun på 6CTEU-50LK (E-111). Her kan eleven også måle olietrykket, spændingen, viklingerne og isolationen."),
 ('sag=crii">åbn</a> (skifter til 6CTEU-50LK)</td></tr>', 'sag=crii">åbn</a> (skifter til 6CTEU-50LK)</td></tr><tr><td><b>Tilstoppet si foran oliepumpen</b></td><td>Skueglasset er normalt, men olietrykket (11 minus 12) er kun 0,4 bar. Kravet er 1,4–3,5 bar. IQ-modulet melder «Olieforsyning» og låser.</td><td>Gør kompressoren trykløs, rens sien, og skift olien. Spørg: Hvorfor hjalp det ikke at fylde olie på?</td><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;laer=fejl&amp;sag=si">åbn</a></td></tr><tr><td><b>En fase mangler</b></td><td>Motoren brummer, men går ikke i gang. L1 og L2 trækker 285 A og L3 0 A. Der er 400 V mellem L1 og L2, men 0 V til L3.</td><td>Afbryd og lås forsyningen, og find den manglende fase. Nye startforsøg skader rotorens magneter.</td><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;laer=fejl&amp;sag=fase">åbn</a></td></tr><tr><td><b>Viklingsfejl i motoren</b></td><td>Motoren brummer, men går ikke i gang. L1 og L3 trækker 285 A og L2 0 A, men der er 400 V på alle tre faser. I klemkassen viser U–V og V–W ∞. Isolationen er i orden.</td><td>Skift kompressoren, og tag en syretest af olien. Lad eleverne løse «En fase mangler» først, og spørg: Hvilken måling skiller de to fejl ad?</td><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;laer=fejl&amp;sag=motor">åbn</a></td></tr>'),
 ("«Viklingsfejl i motoren» og «For højt højtryk».", "«For højt højtryk», på 6CTEU-50LK også «Krumtappen sidder fast» og på de andre typer «Viklingsfejl i motoren»."),
 ("«Hæv højtrykket», «Skift kompressoren».", "«Hæv højtrykket», på 6CTEU-50LK også «Nulstil alarmen, og prøv at starte igen» og på de andre typer «Skift kompressoren»."),
 ("strøm ca. 70 % af max. driftsstrøm)", "strøm ca. 70 % af max. driftsstrøm; på 6CTEU-50LK 74,4 A fra BITZER Software)"),
 # læringsstien (sti6.js)
 ("""  <a class="knap" href="kompressor-3d.html#laer=forudsig">Start med Forudsig</a>""", """  <a class="knap" href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti">Åbn guiden (6CTEU-50LK)</a>
  <a class="knap" href="kompressor-3d.html#laer=forudsig">Start med Forudsig</a>"""),
 ("""<h2>Forslag til forløb</h2>""", """<h2>Læringsstien: ni trin fra rundtur til reparation</h2>
<p>Når eleven åbner 6CTEU-50LK, kan eleven vælge «Bliv guidet» eller «Udforsk selv». Guiden er en vej gennem emnerne i menuen. Trinnene bygger på hinanden, men eleven kan springe frit, stoppe når som helst og fortsætte senere under «Guide». Du kan også linke direkte til et trin. Fremgangen gemmes kun i elevens egen browser. Hvert klaret trin står i logbogen.</p>
<div class="tabel"><table>
  <tr><th>Trin</th><th>Eleven kan bagefter</th><th>Misforståelse, som gættet fanger</th><th>På det rigtige anlæg</th></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=dele"><b>1 Delene</b></a></td><td>finde de vigtigste dele</td><td>Motoren sidder uden på eller i den sorte kasse</td><td>Finde klemkasse, skueglas og de tre topstykker på E-111</td></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=ventil"><b>2 Gassen</b></a></td><td>forklare, hvad der åbner ventilerne</td><td>Ventilerne styres af en knastaksel eller en spole</td><td>Sammenligne afgangstrykket på en kold og en varm dag</td></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=olie"><b>3 Olietrykket</b></a></td><td>måle og vurdere olietrykket</td><td>Ét manometer er nok, for 26,6 bar er et højt tryk</td><td>Finde skueglasset og målested 11 og 12</td></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=koel"><b>4 Overhedningen</b></a></td><td>forudse trykgastemperaturen</td><td>10 graders højere overhedning giver 10 graders varmere trykgas</td><td>Regne overhedningen ud fra sugetryk og sugegastemperatur</td></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=kap"><b>5 Kapaciteten</b></a></td><td>forklare, hvad det koster at skrue ned</td><td>33 % kapacitet bruger 33 % effekt</td><td>Se, hvornår de to CRII-ventiler skifter</td></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=motor"><b>6 Elmotoren</b></a></td><td>genkende en manglende fase</td><td>Med to faser kører motoren bare langsommere</td><td>Finde det sted, hvor forsyningen afbrydes og låses</td></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=klem"><b>7 Motormålingen</b></a></td><td>finde den vikling, der har fejl</td><td>Én fejl giver én dårlig måling</td><td>Se klemkassen udefra. Den åbnes kun, når strømmen er låst, og du er med</td></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=fejl"><b>8 Fejlfinding</b></a></td><td>finde en fejl med få målinger</td><td>Mange målinger er grundigt arbejde</td><td>Spørge en tekniker om den seneste fejl</td></tr>
  <tr><td><a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=sti&amp;trin=skift"><b>9 Reparationen</b></a></td><td>forklare rækkefølgen i et skift</td><td>Skruerne kan løsnes lidt, så trykket slipper ud</td><td>Finde afspærringsventilerne på rørdiagrammet og på anlægget</td></tr>
</table></div>
<h3>Sådan er et trin bygget</h3>
<ul>
  <li><b>Gæt:</b> Eleven låser et svar og får ikke at vide, om det passer. Emnets tekst er skjult imens.</li>
  <li><b>Prøv:</b> Eleven løser en opgave i modellen. Modellen ser selv, når den er løst.</li>
  <li><b>Forklar:</b> Eleven siger sin egen forklaring højt til makkeren og sammenligner den med modellens.</li>
  <li><b>Tjek:</b> Et nyt spørgsmål om det samme. Et forkert svar giver et hint, og eleven prøver igen. Det koster ikke noget.</li>
  <li><b>Genopfrisk:</b> Efter to trin kan eleven få op til tre spørgsmål igen. Dem, der drillede, kommer først. Brug det som start på næste lektion.</li>
</ul>
<h3>Hjælpen falder undervejs</h3>
<ul>
  <li><b>Trin 1 og 2, lær den at kende:</b> Teksten siger præcis, hvad eleven skal gøre.</li>
  <li><b>Trin 3 til 6, forstå, hvad der sker:</b> Teksten siger målet. «Vis mig hvor» peger på knappen, hvis eleven går i stå.</li>
  <li><b>Trin 7 til 9, arbejd som tekniker:</b> Kun målet. Eleven finder selv vejen.</li>
</ul>
<h3>Din rolle</h3>
<ul>
  <li><b>Lad eleverne sidde to og to.</b> Forklaringen til makkeren er det vigtigste i hvert trin, og den kan modellen ikke høre.</li>
  <li><b>Saml op på gættene, ikke på pointene.</b> Spørg: Hvem gættede noget andet? Hvad fik dig til at skifte mening?</li>
  <li><b>Gå ud til E-111 efter hver etape.</b> Brug opgaverne i højre kolonne. Eleven ser dem også, når et trin er klaret.</li>
</ul>
<h3>Mål i uddannelsen</h3>
<p>Koblingen er et forslag. Den bygger på kompetencemålene i § 4 i bekendtgørelsen om erhvervsuddannelsen til køletekniker (nr. 358 af 8. april 2024).</p>
<ul>
  <li><b>Trin 1, 3, 5 og 6:</b> grundlaget for mål 10 og 15 om fejlfinding og reparation.</li>
  <li><b>Trin 2 og 4:</b> mål 12 om enkle køletekniske beregninger og kredsprocesser og mål 18 om at analysere kredsprocesser.</li>
  <li><b>Trin 7, 8 og 9:</b> mål 15 om fejlfinding og reparation på kommercielle køleanlæg og mål 8 om sikkerhed.</li>
</ul>
<p class="muted">Kilder: <a href="https://www.retsinformation.dk/eli/lta/2024/358">Bekendtgørelse nr. 358 af 8. april 2024</a>. Gæt før forsøg: <a href="https://works.swarthmore.edu/fac-physics/203">Crouch m.fl. 2004</a>, hvor studerende, der gættede først, forstod demonstrationen bedre end dem, der kun så på. Spørgsmål igen senere: <a href="https://pubmed.ncbi.nlm.nih.gov/16507066/">Roediger og Karpicke 2006</a>, hvor de, der blev testet, huskede mere efter en uge end de, der læste igen. Stien er ikke afprøvet på et hold endnu, så skriv gerne ned, hvor eleverne går i stå, og hvor lang tid trinnene tager.</p>

<h2>Forslag til forløb</h2>
<p>Forløbet her passer til alle fire kompressorer. Bruger I 6CTEU-50LK, kan læringsstien erstatte de to første punkter.</p>"""),
 ("""fejlfinding, mål og beregn, forudsig</span>""", """fejlfinding, mål og beregn, forudsig · <a href="#ai" style="color:inherit">lavet med AI</a></span>"""),
 # AI i materialet (AI-forordningens artikel 50). Skal stå efter læringsstien, for den bruger samme overskrift som anker
 ("""<h2>Forslag til forløb</h2>""", """<h2 id="ai" style="scroll-margin-top:90px">AI i materialet</h2>
<p>3D-modellen, teksterne, opgaverne, lydene og denne vejledning er lavet med AI-værktøjet Claude. En underviser på DJH har styret arbejdet. «Lavet med AI» står øverst i modellen hele tiden. Et tryk på mærket viser, hvad der er lavet med AI, og hvor modellen er skønnet. Der kører ingen AI, mens eleverne bruger modellen, og «Lyt» er en computerstemme.</p>
<h3>Øvelse: tjek AI’en</h3>
<ol>
  <li>Eleverne åbner <a href="kompressor-3d.html#type=6CTEU-50LK&amp;emne=ai">«Kilder og AI» på 6CTEU-50LK</a> og vælger ét af de seks skøn.</li>
  <li>To og to aftaler de, hvordan de ville tjekke det på et rigtigt anlæg.</li>
  <li>De trykker på skønnet, ser stedet på modellen og sammenligner med forslaget.</li>
  <li>Ved anlægget læser de mærkningen på olieniveauregulatoren ved E-111. Har modellen ret?</li>
</ol>
<p>Pointen er, at AI kan lyde sikker, også når den gætter. En tekniker stoler mest på anlægget, mærkepladen og producentens egne papirer.</p>
<h3>Hvad siger reglerne?</h3>
<p>EU’s AI-forordning har gennemsigtighedskrav i artikel 50. De gælder fra den 2. august 2026. Den, der offentliggør indholdet, skal oplyse klart og synligt om to ting: deepfakes, altså billeder, lyd og video, der fejlagtigt ser ægte ud, og AI-tekster, der skal informere offentligheden om spørgsmål af offentlig interesse. Teksterne er undtaget, hvis et menneske har gennemgået dem, og nogen har det redaktionelle ansvar.</p>
<p>En tydelig 3D-model til undervisning er efter vores vurdering ikke en deepfake. Mærket er derfor sat på, fordi eleverne skal vide det, og ikke kun på grund af kravet. Vurderingen er ikke juridisk rådgivning.</p>
<p class="kilde">Kilder: <a href="https://eur-lex.europa.eu/eli/reg/2024/1689/oj/dan">AI-forordningen (EU) 2024/1689</a>, artikel 3, nr. 60, og artikel 50, og <a href="https://eur-lex.europa.eu/eli/reg/2026/1744/oj/dan">ændringen (EU) 2026/1744</a>.</p>

<h2>Forslag til forløb</h2>"""),
]
def ret_laerer(fil):
    t = pathlib.Path(fil).read_bytes(); n = 0
    for a, ny in LAERER:
        a, ny = a.encode('utf8'), ny.encode('utf8').replace(b'\n', b'\r\n')      # filen har CRLF
        if ny in t: continue
        if t.count(a) != 1: print('  OBS: lærervejledningen blev ikke rettet:', a.decode()[:50]); continue
        t = t.replace(a, ny); n += 1
    if n: pathlib.Path(fil).write_bytes(t)
    return n

if __name__ == '__main__': print(ret(sys.argv[1]), 'rettelser')
