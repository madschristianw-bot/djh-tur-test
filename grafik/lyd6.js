/* ── lyd og røntgen på 6CTEU-50LK ──
   Lyden bygges af maskinens egne trykstød: tre banker på −55°, 0° og 55° med to cylindre hver (krumtappene er 180° forskudt) ved 1450 min⁻¹ (Bitzers omdrejningstal ved 50 Hz).
   Hver bank har sin egen lydkilde. Derfor høres det med det samme, når CRII kobler en bank fra. Lyden er efterlignet, ikke optaget */
var LY6={rpm:1450,vinkel:[-55,0,55],omdr:48,af:0.10,g:null,sidst:''};
/* ét trykstød: dybt slag i huset, gas ud gennem trykventilerne og et lille klik, når de lukker. Gassens del gør, at det også kan høres i en telefon. Det helt lyse er holdt nede, så hvæset fra en utæt ventil ikke drukner */
function ly6Bank(ctx,b){ var sr=ctx.sampleRate, T=60/LY6.rpm, n=Math.round(LY6.omdr*T*sr), buf=ctx.createBuffer(1,n,sr), d=buf.getChannelData(0), M=Math.round(0.040*sr), k, c, i;
  for(k=0;k<LY6.omdr;k++) for(c=0;c<2;c++){ var t0=Math.round((k+(LY6.vinkel[b]+c*180+55)/360)*T*sr), a=(1+0.08*Math.sin(b*2.1+c*3.7))*(0.93+Math.random()*0.14), lp=0, l2=0, hp=0;
    for(i=0;i<M;i++){ var t=i/sr, w=Math.random()*2-1, op=Math.min(1,t/0.0008), tk=t-0.0050; lp+=0.085*(w-lp); l2+=0.085*(lp-l2); hp=w-lp;
      d[(t0+i)%n]+=a*op*(0.52*Math.exp(-t/0.011)*Math.sin(6.2832*112*t)+0.30*Math.exp(-t/0.007)*Math.sin(6.2832*335*t)+0.12*Math.exp(-t/0.004)*Math.sin(6.2832*690*t)+2.1*Math.exp(-t/0.0050)*l2+(tk>0?0.022*Math.exp(-tk/0.0011)*hp:0)); } }
  return buf; }
function ly6(type,ud,ctx,gain,kilde,filt){ lyd.seks=vk6Seks(); LY6.g=null; if(!lyd.seks) return false; if(!lyd.b6) lyd.b6=[0,1,2].map(function(b){ return ly6Bank(ctx,b); });
  /* huset: to svage egentoner, og gassens jævne sus */
  var h1=filt('peaking',330,1.2), h2=filt('peaking',700,1.0), t=ctx.currentTime+0.05; h1.gain.value=4; h2.gain.value=3; var ned=gain(0.5); h1.connect(h2); h2.connect(ned); ned.connect(ud);
  LY6.g=lyd.b6.map(function(b,i){ var s=ctx.createBufferSource(), g=gain(ly6Af(i)?LY6.af:1); s.buffer=b; s.loop=true; s.connect(g); g.connect(h1); s.start(t); lyd.noder.push(s); g.ud6=ly6Af(i); return g; });
  var su=kilde(), sf=filt('bandpass',650,0.6), sg=gain(0.06); su.connect(sf); sf.connect(sg); sg.connect(ned); return true; }
function ly6Af(b){ return !!(typeof anim!=='undefined'&&anim.bankAf&&anim.bankAf[b]); }
/* CRII kobler en bank fra og til, mens lyden kører */
setInterval(function(){ if(!LY6.g||!lyd.type||!lyd.seks) return; var t=lyd.ctx.currentTime; LY6.g.forEach(function(g,b){ var af=ly6Af(b); if(g.ud6===af) return; g.ud6=af; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(af?LY6.af:1,t,0.012); }); },40);
/* siden er skjult (anden fane, slukket telefon): lyden holder pause */
document.addEventListener('visibilitychange',function(){ if(typeof lyd==='undefined'||!lyd||!lyd.ctx) return; if(document.hidden) lyd.ctx.suspend(); else if(lyd.type) lyd.ctx.resume(); });
function ly6Tip(){ if(typeof lyd==='undefined'||!lyd||!lyd.loebende) return ''; return lyd.type==='stop'?'Kompressoren står stille, så der er ingen lyd. Tryk på «Afspil».'
  :'Hver omdrejning giver seks trykstød, og maskinen drejer cirka 24 gange i sekundet. Lad lyden køre, og gå til «Gassen» og «Kapacitet»: Så hører du, når CRII kobler en bank fra. Lyden er lavet af computeren, ikke optaget på anlægget.'; }

/* ── røntgen: alt det ydre er gennemsigtigt ──
   Klemkasse, propper, typeskilt og kabler sidder uden på huset og dækkede for det, man vil se. Klemmerne og modulet inde i kassen kan nu ses */
var SY6={glas:null};
function sy6Glas(o,d){ if(!vk6Seks()||o.isInstancedMesh) return false; if(/^(klemkasse|laag|kabelindgang|loefteoeje|typeskilt)$/.test(d)||/^tilsl:\d/.test(d||'')) return true;
  return o.geometry.type==='TubeGeometry'&&/^(kabel|oliesensor|olievagt16|crii|varmer|trykgasfoeler)$/.test(d)&&o.geometry.parameters.radius>=0.0025; }
function sy6Mat(){ return SY6.glas||(SY6.glas=lavGhost('#39434c',0.62)); }
