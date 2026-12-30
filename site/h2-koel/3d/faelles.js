/* H2 køl · fælles 3D-motor.
   Samme opsætning som DJH 360-test-turens 3D-modeller (three.js r14x, OrbitControls, snitplan, klikbare dele).
   Brug: var V = H2D.start({ dele: {...}, kamera:[x,y,z], maal:[x,y,z], snitAkse:'z' }); */
(function(){
var H2D = window.H2D = {};

H2D.start = function(o){
  var cv = document.getElementById('c3d'), host = document.getElementById('scene');
  THREE.ColorManagement.legacyMode = false;
  var R = new THREE.WebGLRenderer({canvas:cv, antialias:true});
  R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.9;
  R.setPixelRatio(Math.min(window.devicePixelRatio||1, 2)); R.localClippingEnabled = true;
  R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  var S = new THREE.Scene();
  // baggrund og omgivelser (lyst rum, som i CO₂-modellerne)
  (function(){ var c=document.createElement('canvas'); c.width=4; c.height=256; var x=c.getContext('2d'), g=x.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#f6f9fb'); g.addColorStop(.6,'#e3eaf0'); g.addColorStop(1,'#cfd9e1'); x.fillStyle=g; x.fillRect(0,0,4,256);
    var t=new THREE.CanvasTexture(c); t.encoding=THREE.sRGBEncoding; S.background=t; })();
  (function(){ var es=new THREE.Scene();
    var rum=new THREE.Mesh(new THREE.BoxGeometry(12,7,12), new THREE.MeshBasicMaterial({color:'#3a4147', side:THREE.BackSide})); rum.position.y=3; es.add(rum);
    function boks(w,h,p,st){ var m=new THREE.Mesh(new THREE.PlaneGeometry(w,h), new THREE.MeshBasicMaterial({color:new THREE.Color(1,1,1).multiplyScalar(st), side:THREE.DoubleSide})); m.position.copy(p); m.lookAt(0,.4,0); es.add(m); }
    boks(5,3,new THREE.Vector3(0,5.9,0),2.4); boks(3,2.5,new THREE.Vector3(5.8,2.2,2),1.8); boks(2,3,new THREE.Vector3(-5.8,2.5,-1.5),.7);
    var pm=new THREE.PMREMGenerator(R); S.environment=pm.fromScene(es,.035).texture; pm.dispose(); })();

  var cam = new THREE.PerspectiveCamera(38,1,.01,40);
  cam.position.fromArray(o.kamera||[1.2,.9,1.6]);
  var ctl = new THREE.OrbitControls(cam, cv); ctl.enableDamping=true; ctl.dampingFactor=.08; ctl.minDistance=.15; ctl.maxDistance=5; ctl.maxPolarAngle=Math.PI*.52;
  ctl.target.fromArray(o.maal||[0,.35,0]);
  S.add(new THREE.HemisphereLight('#ffffff','#7d8994',.25));
  var sol=new THREE.DirectionalLight('#fff4e6',1.6); sol.position.set(1.6,3,2); sol.castShadow=true; sol.shadow.mapSize.set(2048,2048); sol.shadow.bias=-.0004;
  sol.shadow.camera.left=-1.2; sol.shadow.camera.right=1.2; sol.shadow.camera.top=1.5; sol.shadow.camera.bottom=-.5; S.add(sol);
  var kant=new THREE.DirectionalLight('#dce9ff',.5); kant.position.set(-2,1.5,-1.8); S.add(kant);
  var gulv=new THREE.Mesh(new THREE.PlaneGeometry(30,30), new THREE.MeshStandardMaterial({color:'#eef2f5', roughness:.95})); gulv.rotation.x=-Math.PI/2; gulv.receiveShadow=true; S.add(gulv);
  var grid=new THREE.GridHelper(4,40,'#b4c2cd','#d6dee5'); grid.material.transparent=true; grid.material.opacity=.7; grid.position.y=.001; S.add(grid);

  // snitplan: skærer kapper og beholdere igennem (skyderen «Snit»)
  var clip = new THREE.Plane(new THREE.Vector3(0,0,-1), 5);
  function mat(c, x){ x=x||{};
    var m=new THREE.MeshStandardMaterial({color:c, roughness:x.r!=null?x.r:.5, metalness:x.m||.1, transparent:!!x.t, opacity:x.t||1, envMapIntensity:(x.m||0)>.5?.95:.55});
    if(x.e){ m.emissive=new THREE.Color(x.e); m.emissiveIntensity=x.ei||0; }
    if(x.klip){ m.clippingPlanes=[clip]; m.clipShadows=true; m.side=THREE.DoubleSide; }
    return m; }

  var V = {S:S, cam:cam, ctl:ctl, R:R, clip:clip, mat:mat, dele:o.dele||{}, ting:[], tid:0, fart:1, spiller:true, navne:false, opd:[]};

  // del(): registrér et objekt som en klikbar del med forklaring
  V.del = function(obj, noegle, navnPos){
    obj.traverse(function(c){ if(c.isMesh){ c.userData.del=noegle; c.castShadow=true; c.receiveShadow=true; } });
    if(navnPos){ var l=document.createElement('div'); l.className='lbl'; l.textContent=(V.dele[noegle]||[noegle])[0].split(' (')[0]; l.style.display='none'; host.appendChild(l);
      V.ting.push({el:l, p:new THREE.Vector3().fromArray(navnPos)}); }
    return obj; };
  V.mesh = function(geo, m, pos, rot){ var me=new THREE.Mesh(geo,m); if(pos) me.position.fromArray(pos); if(rot) me.rotation.set(rot[0],rot[1],rot[2]); me.castShadow=true; me.receiveShadow=true; return me; };
  V.roer = function(punkter, r, m){ var c=new THREE.CatmullRomCurve3(punkter.map(function(p){return new THREE.Vector3().fromArray(p);}), false, 'catmullrom', .05);
    var me=new THREE.Mesh(new THREE.TubeGeometry(c, 80, r, 12, false), m); me.castShadow=true; me.userData.kurve=c; return me; };

  // strøm(): partikler (gas, væske, olie), der løber langs en kurve
  V.stroem = function(kurve, farve, antal, str, hastighed){
    var g=new THREE.SphereGeometry(str, 8, 6), m=new THREE.MeshStandardMaterial({color:farve, roughness:.4, emissive:farve, emissiveIntensity:.25});
    var im=new THREE.InstancedMesh(g, m, antal); im.frustumCulled=false; S.add(im);
    var s={mesh:im, kurve:kurve, n:antal, v:hastighed||.15, aktiv:1, synlig:true, d:new THREE.Object3D(), fase:[]};
    for(var i=0;i<antal;i++) s.fase.push(Math.random());
    s.opdater=function(dt){ var vis=s.synlig && s.aktiv>0.001; im.visible=vis; if(!vis) return;
      for(var i=0;i<s.n;i++){ s.fase[i]=(s.fase[i]+dt*s.v*s.aktiv/kurve.getLength())%1;
        var p=kurve.getPointAt(s.fase[i]); s.d.position.copy(p); var k=i<s.n*s.aktiv?1:0; s.d.scale.setScalar(k); s.d.updateMatrix(); im.setMatrixAt(i, s.d.matrix); }
      im.instanceMatrix.needsUpdate=true; };
    V.opd.push(s.opdater); return s; };

  // klik: forklaring i panelet #del
  var ray=new THREE.Raycaster(), mus=new THREE.Vector2(), ned=null;
  cv.addEventListener('pointerdown', function(e){ ned=[e.clientX,e.clientY]; });
  cv.addEventListener('pointerup', function(e){ if(!ned || Math.hypot(e.clientX-ned[0], e.clientY-ned[1])>6) return;
    var r=cv.getBoundingClientRect(); mus.set((e.clientX-r.left)/r.width*2-1, -(e.clientY-r.top)/r.height*2+1); ray.setFromCamera(mus, cam);
    var hit=ray.intersectObjects(S.children, true).filter(function(h){ return h.object.userData.del && h.object.visible && (!h.object.material.clippingPlanes || clip.distanceToPoint(h.point)>=-1e-4); })[0];
    if(hit){ V.vis(hit.object.userData.del); V.marker(hit.object.userData.del); } });
  V.vis = function(k){ var d=V.dele[k]; if(!d) return; var el=document.getElementById('del');
    el.innerHTML='<h3>'+d[0]+'</h3><p class="tekst">'+d[1]+'</p>'+(d[2]?'<p class="tekst"><a href="'+d[2]+'">'+(d[3]||'Se mere')+' →</a></p>':''); };

  // betjening (fælles knapper og skydere, hvis de findes på siden)
  function $(id){ return document.getElementById(id); }
  if($('snit')) $('snit').oninput=function(){ var v=+this.value/100; clip.constant = v<=0 ? 5 : (o.snitMaks||.3)*(1-2*v); };
  if($('play')) $('play').onclick=function(){ V.spiller=!V.spiller; this.textContent=V.spiller?'Pause':'Afspil'; this.setAttribute('aria-pressed', V.spiller); };
  if($('navnBtn')) $('navnBtn').onclick=function(){ V.navne=!V.navne; this.setAttribute('aria-pressed', V.navne); };
  if($('fart')) $('fart').oninput=function(){ V.fart=+this.value/100; };
  if($('flowBtn')) $('flowBtn').onclick=function(){ var p=this.getAttribute('aria-pressed')!=='true'; this.setAttribute('aria-pressed',p); V.visFlow=p; };
  V.visFlow=true;

  function stoerrelse(){ var w=host.clientWidth, h=host.clientHeight; R.setSize(w,h,false); cam.aspect=w/h; cam.updateProjectionMatrix(); }
  addEventListener('resize', stoerrelse); stoerrelse();
  var sidst=performance.now(), v3=new THREE.Vector3();
  V.loop = function(fn){
    (function tik(nu){ var dt=Math.max(0,Math.min(.05,(nu-sidst)/1000)); sidst=nu; if(!V.spiller) dt=0; dt*=V.fart; V.tid+=dt;
      if(fn) fn(dt, V.tid);
      V.opd.forEach(function(f){ f(dt); });
      ctl.update(); R.render(S, cam);
      var w=host.clientWidth, h=host.clientHeight;
      V.ting.forEach(function(t){ if(!V.navne){ t.el.style.display='none'; return; } v3.copy(t.p).project(cam);
        t.el.style.display = v3.z<1 ? 'block':'none'; t.el.style.left=((v3.x+1)/2*w)+'px'; t.el.style.top=((1-v3.y)/2*h)+'px'; });
      requestAnimationFrame(tik); })(sidst);
  };
  // marker(): blå kasse om en del (vises, når man trykker på den)
  var mrk=null, mrkT=0;
  V.marker = function(k){ if(mrk){ S.remove(mrk); mrk=null; } if(!k) return;
    var b=new THREE.Box3(), fundet=false; S.updateMatrixWorld(true);
    S.traverse(function(c){ if(c.isMesh && c.userData.del===k && c.visible){ b.expandByObject(c); fundet=true; } });
    if(!fundet) return; b.expandByScalar(.012);
    mrk=new THREE.Box3Helper(b, new THREE.Color('#215E99')); mrk.material.transparent=true; mrk.material.depthTest=false; mrk.renderOrder=9; S.add(mrk); mrkT=0; };
  V.opd.push(function(){ if(mrk){ mrkT=performance.now()/1000; mrk.material.opacity=.45+.45*Math.sin(mrkT*5); } });
  // flyv(): kør kameraet blødt hen til en ny position
  var fly=null;
  V.flyv = function(pos, maal, sek){ fly={a:cam.position.clone(), b:new THREE.Vector3().fromArray(pos), ta:ctl.target.clone(), tb:new THREE.Vector3().fromArray(maal), t0:performance.now(), d:(sek||1.2)*1000}; };
  ctl.addEventListener('start', function(){ fly=null; });
  V.opd.push(function(){ if(!fly) return; var u=Math.min(1,(performance.now()-fly.t0)/fly.d); var e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
    cam.position.lerpVectors(fly.a, fly.b, e); ctl.target.lerpVectors(fly.ta, fly.tb, e); if(u>=1) fly=null; });
  V.status = function(tekst, alarm){ var el=$('status'); if(!el) return; el.textContent=tekst; el.classList.toggle('alarm', !!alarm); };
  return V;
};
})();
