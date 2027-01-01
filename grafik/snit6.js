/* ── snitflader i delenes eget materiale (6CTEU-50LK) ──
   Støbegodset er gult og ventildelene stålgrå (se «snitflader» øverst). Her får resten også en massiv snitflade: kobber i viklingerne, plast i følere og kabler,
   stål i skruer og propper og bronze i lejer. Uden den bliver delene tomme skaller, når snittet går igennem dem.
   Lagene tegnes efter det gule: tællebittene er nulstillet, så hvert materiale kan tælle forfra (+1 for bagsider, −1 for forsider bag planet). */
var SN6=null, SN6M=null;
function sn6Lag(){ if(SN6) return;
  function tx(w,fold,tegn){ var c=document.createElement('canvas'); c.width=c.height=64; tegn(c.getContext('2d')); var t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(4/w,4/w); t.anisotropy=8; t.encoding=THREE.sRGBEncoding; return t; }
  function streger(bund,str,kryds){ return function(x){ x.fillStyle=bund; x.fillRect(0,0,64,64); x.strokeStyle=str; x.lineWidth=4; [-64,0,64].forEach(function(o){ x.beginPath(); x.moveTo(o,64); x.lineTo(o+64,0); x.stroke(); if(kryds){ x.beginPath(); x.moveTo(o,0); x.lineTo(o+64,64); x.stroke(); } }); }; }
  /* kobbertråde set fra enden: runde ender med lak imellem */
  function traade(x){ x.fillStyle='#5b2c12'; x.fillRect(0,0,64,64); [[0,0],[32,0],[64,0],[16,27.7],[48,27.7],[-16,27.7],[80,27.7],[0,55.4],[32,55.4],[64,55.4]].forEach(function(p){ [[14.5,'#b9683a'],[11,'#e39a66']].forEach(function(k){ x.fillStyle=k[1]; x.beginPath(); x.arc(p[0],p[1]*64/55.4,k[0],0,Math.PI*2); x.fill(); }); }); }
  SN6={}; [['kobber',traade,0.0026,'#ffffff',.45,.35],['plast',streger('#ffffff','rgba(255,255,255,0)'),0.006,'#3b4249',.75,0],['staal',streger('#ffffff','rgba(40,55,70,.42)',1),0.0045,'#b7c2cc',.4,.5],['bronze',streger('#ffffff','rgba(90,55,10,.45)'),0.0045,'#d2a45c',.45,.4]].forEach(function(k,i){
    var l=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshStandardMaterial({color:k[3],roughness:k[4],metalness:k[5],map:tx(k[2],0,k[1]),envMapIntensity:.8,stencilWrite:true,stencilRef:0,stencilFuncMask:0x0F,stencilFunc:THREE.NotEqualStencilFunc,stencilFail:THREE.KeepStencilOp,stencilZFail:THREE.ReplaceStencilOp,stencilZPass:THREE.ReplaceStencilOp}));
    l.renderOrder=2.03+i*0.02; l.frustumCulled=false; l.visible=false; l.raycast=function(){}; S.add(l); SN6[k[0]]={lag:l,orden:2.02+i*0.02,n:0}; }); }
/* stykke af en ring (torus) med lukkede ender */
function lukTorus6(R,r,rs,ts,arc,fra){ var g=new THREE.TorusGeometry(R,r,rs,ts,arc), A=[].slice.call(g.attributes.position.array), Q=[].slice.call(g.attributes.normal.array), U=[].slice.call(g.attributes.uv.array), I=[].slice.call(g.index.array);
  [[0,-1],[arc,1]].forEach(function(e){ var c=Math.cos(e[0]), s=Math.sin(e[0]), n=A.length/3; function v(x,z,u,w){ A.push(x*c,x*s,z); Q.push(-s*e[1],c*e[1],0); U.push(u,w); } v(R,0,.5,.5);
    for(var j=0;j<rs;j++){ var a=j/rs*2*Math.PI; v(R+r*Math.cos(a),r*Math.sin(a),.5+.5*Math.cos(a),.5+.5*Math.sin(a)); } for(j=0;j<rs;j++){ var p=n+1+j, q=n+1+(j+1)%rs; e[1]>0?I.push(n,q,p):I.push(n,p,q); } });
  var h=new THREE.BufferGeometry(); h.setAttribute('position',new THREE.Float32BufferAttribute(A,3)); h.setAttribute('normal',new THREE.Float32BufferAttribute(Q,3)); h.setAttribute('uv',new THREE.Float32BufferAttribute(U,2)); h.setIndex(I); return h.rotateZ(-(fra||0)).rotateY(Math.PI/2); }
function sn6Gruppe(m,del){ if(/^(vikling|motorledning)$/.test(del)) return 'kobber'; if(m===M.gron||m.userData.gods) return 'gul'; var h=parseInt(m.color.getHexString(),16), r=h>>16, g=h>>8&255, b=h&255;
  return (r+g+b)/3<74?'plast':(r-b>60?'bronze':'staal'); }
function sn6Byg(){ SN6M=null; var S6=komp.userData.T.cyl===6; if(S6) sn6Lag();
  /* indre vægge når helt frem til planet. Snitfladen får forrang (og ligger 0,3 mm foran, se sn6Opd), ellers ses de som tynde streger i godset */
  [snitLaag,statorLaag,pladeLaag].concat(SN6?Object.keys(SN6).map(function(k){ return SN6[k].lag; }):[]).forEach(function(l){ l.material.polygonOffset=S6; l.material.polygonOffsetFactor=-1; l.material.polygonOffsetUnits=-4; });
  if(!S6) return; SN6M=[]; var nye=[]; for(var k in SN6) SN6[k].n=0;
  komp.traverse(function(o){ var m=o.material, g=o.geometry; if(!o.isMesh||o.isInstancedMesh||!m.isMeshStandardMaterial||!m.clippingPlanes||m.clippingPlanes[0]!==clip||m.colorWrite===false||m.side===THREE.BackSide||(m.transparent&&m.opacity<0.99)||o.userData.indv||o.userData.snit6) return;
    if(o.children.some(function(c){ return c.isMesh&&c.material.stencilWrite&&c.material.colorWrite===false; })) return; nye.push(o); });
  /* modvægtene på rotoren: et massivt udsnit med flade sider (var åbent, så man kunne se igennem det) */
  komp.traverse(function(o){ if(!o.isMesh||o.userData.del!=='balancevaegt'||o.geometry.type!=='CylinderGeometry') return; var p=o.geometry.parameters, f=0.0008, ri=skil6Hul()+f, sh=new THREE.Shape(); sh.absarc(0,0,p.radiusTop-f,p.thetaStart,p.thetaStart+p.thetaLength,false); sh.absarc(0,0,ri,p.thetaStart+p.thetaLength,p.thetaStart,true); sh.closePath();   /* med plads til akslen */
    o.geometry.dispose(); o.geometry=new THREE.ExtrudeGeometry(sh,{depth:p.height-2*f,bevelEnabled:true,bevelThickness:f,bevelSize:f,bevelSegments:2,curveSegments:48}).rotateY(-Math.PI/2).translate(p.height/2-f,0,0); });
  nye.forEach(function(o){ var g=o.geometry, p=g.parameters||{}, del=o.userData.del||'', form=g, t=g.type, luk=null;
    if(t==='TorusGeometry'&&p.arc<6.2){ if(del!=='vikling') return; var hel=Math.PI/6, ekstra=(hel-p.arc)/2;      /* spolegrupperne når helt sammen, som i et snøret viklingshoved */
      form=lukTorus6(p.radius,p.tube,p.radialSegments,p.tubularSegments,hel,ekstra); form.userData.fin=function(a,b){ return lukTorus6(p.radius,p.tube,a,b,hel,ekstra); }; g.dispose(); o.geometry=form; }
    else if(t==='TubeGeometry'){ if(p.closed||p.radius<0.0015) return; form=luk6(g); luk=luk6; }
    else if(t==='LatheGeometry'){ var a=p.points[0], b=p.points[p.points.length-1]; if(p.phiLength<6.2||!((a.x<1e-6&&b.x<1e-6)||a.distanceTo(b)<1e-6)) return; }
    else if(!/^(Cylinder|Cone|Box|Sphere|Extrude|Torus)Geometry$/.test(t)||p.openEnded||(p.thetaLength&&p.thetaLength<3.1)) return;
    if(!form.boundingBox) form.computeBoundingBox(); var s=form.boundingBox.getSize(new THREE.Vector3()); if(Math.min(s.x,s.y,s.z)<(del==='pakning'?0.0006:0.0018)) return;      /* tynde blade og skiver ses kun som en streg */
    var gr=del==='pakning'?'plast':sn6Gruppe(o.material,del);      /* pakninger er mørke og uden skravering, som man tegner tynde dele i et snit */ if(gr==='gul'){ stencil(o,form,'+'); return; }
    var st=stencil(o,form,'+'); st.forEach(function(q){ q.renderOrder=SN6[gr].orden; if(del==='crii') q.userData.crii6=1; }); SN6[gr].n++; if(luk) o.userData.luk6={f:luk,st:st}; });
  snitObj.forEach(function(o){ if(o.material.stencilWrite&&o.material.colorWrite===false) SN6M.push(o); }); }
/* lagene følger snitplanet. En form, som planet slet ikke skærer, tæller altid nul og springes over: det sparer mange tegnekald */
var sn6K=new THREE.Sphere();
function sn6Opd(pos,q,paa){ if(!SN6) return; var med=paa&&!!SN6M&&komp.userData.T.cyl===6; for(var k in SN6){ var l=SN6[k].lag; l.visible=med&&SN6[k].n>0; if(l.visible){ l.position.copy(pos); l.quaternion.copy(q); } }
  if(!med) return; [snitLaag,statorLaag,pladeLaag].concat(Object.keys(SN6).map(function(k){ return SN6[k].lag; })).forEach(function(l){ l.position.addScaledVector(clip.normal,-0.0003); });
  for(var i=0;i<SN6M.length;i++){ var o=SN6M[i], g=o.geometry; if(!o.parent) continue; if(!g.boundingSphere) g.computeBoundingSphere(); sn6K.copy(g.boundingSphere).applyMatrix4(o.matrixWorld);
    o.layers.mask=Math.abs(clip.distanceToPoint(sn6K.center))<=sn6K.radius+0.004&&!(o.userData.crii6&&cr6.paa)?1:0; } }
