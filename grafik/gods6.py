"""Støbegodset på 6CTEU-50LK som én samlet form med støbte afrundinger (afstandsfunktion -> tæt trekantsnet).
Mål i mm efter BITZERs måltegning KP-130-11 s. 14: X = 0 ved boltehovederne i pumpeenden, y og z regnes fra akslen.
Kør:  python grafik/gods6.py grafik/gods6.js 1.6   (tager ca. 45 s)      Kræver numpy, scikit-image, manifold3d (kun ved bygning; siden bruger kun den færdige fil)"""
import sys, json, base64, time
import numpy as np
from skimage import measure
import manifold3d as m3
F=np.float32

# ── byggeklodser ──
def ind(P,r):                                  # polygon trukket r ind (gering), mod uret eller med uret
    P=np.array(P,float); n=len(P); A=np.roll(P,1,0); B=np.roll(P,-1,0); e=P-A; f=B-P
    e/=np.linalg.norm(e,axis=1)[:,None]; f/=np.linalg.norm(f,axis=1)[:,None]
    ar=np.sum(P[:,0]*B[:,1]-B[:,0]*P[:,1]); s=1 if ar>0 else -1
    n1=np.c_[-e[:,1],e[:,0]]*s; n2=np.c_[-f[:,1],f[:,0]]*s; k=1+np.sum(n1*n2,1)
    return P+(n1+n2)*(r/k)[:,None]
def poly(a,b,P,r=0.,ud=0.):                    # afstand til polygon i planen (a,b); r = hjørneradius, ud = større hele vejen rundt
    P=ind(P,r-ud) if r-ud else np.array(P,float); d=np.full(a.shape,1e9,F); s=np.ones(a.shape,F); n=len(P)
    for i in range(n):
        p=P[i]; q=P[i-1]; ex,ey=(q-p).astype(F); wx=a-F(p[0]); wy=b-F(p[1]); t=np.clip((wx*ex+wy*ey)/(ex*ex+ey*ey),0,1)
        d=np.minimum(d,(wx-ex*t)**2+(wy-ey*t)**2)
        c1=b>=p[1]; c2=b<q[1]; c3=ex*wy>ey*wx; s=np.where((c1&c2&c3)|(~c1&~c2&~c3),-s,s)
    return s*np.sqrt(d)-F(r)
def traek(d2,u,a,b,r):                          # d2 trukket fra a til b langs u, med kantradius r
    w=np.abs(u-F((a+b)/2))-F((b-a)/2); p=d2+F(r); q=w+F(r)
    return np.minimum(np.maximum(p,q),0)+np.hypot(np.maximum(p,0),np.maximum(q,0))-F(r)
def su(a,b,r):                                  # sammensmeltning med hulkehl r (r må variere)
    return np.maximum(r,np.minimum(a,b))-np.hypot(np.maximum(r-a,0),np.maximum(r-b,0))
def ss(a,b,r): return -su(-a,b,r)               # a minus b
def si(a,b,r): return -su(-a,-b,r)              # fællesmængde
def spejl(P): return P+[(-z,y) for z,y in reversed(P)]

# ── mål ──
OKT=spejl([(54.5,137.5),(137.5,68.),(137.5,-68.),(50.5,-137.5)])           # (z, y)
OMR=[(-77,-58),(77,-58),(96,-39),(96,39),(77,58),(37.6,58),(37.6,68),(30,76.5),(-30,76.5),(-37.6,68),(-37.6,58),(-77,58),(-96,39),(-96,-39)]
BANK=[(-60,199.,-1),(0,235.,-1),(60,217.,1)]
XM,XS,XE,XF=340.,628.,713.,14.5; VPL=156.; PADTOP=154.4
FOD=[(101.5,37.5,-86.,26.),(553.,33.,-62.,23.)]

def hus(X,Y,Z):
    az=np.abs(Z); s=1-F(.02)*np.clip((X-XS)/(XE-XS),0,1)
    d=traek(poly(Z/s,Y/s,OKT,19),X,XF,XE,3.)
    # hævet dæk under topstykkerne
    dk=spejl([(80,146.5),(100,131),(136.5,79),(118,70)]); dk=traek(poly(Z,Y,dk,6),X,70,430,8)
    d=su(d,dk,F(7))
    # skulderen om motoren: skrå flade fra dækket ud til siden, glider ud i husets side forneden
    sk=spejl([(80,155.8),(95,150),(112,130),(137.4,90),(137.4,58),(100,58)]); sk=traek(poly(Z,Y,sk,7),X,330,569,7)
    A,B,C=np.array([341,146.,82]),np.array([397,66.,137.5]),np.array([408,152.,92]); n=np.cross(B-A,C-A); n/=np.linalg.norm(n); n=n if n[0]<0 else -n
    pl=lambda z:(X-F(A[0]))*F(n[0])+(Y-F(A[1]))*F(n[1])+(z-F(A[2]))*F(n[2])
    sk=si(sk,pl(az),F(9)); rr=np.clip((Y-F(72))/F(28),F(.04),1)*F(10); d=su(d,sk,rr)
    # soklen under klemkassen
    d=su(d,traek(poly(X,Z,[(408,-88),(594,-88),(594,88),(408,88)],12),Y,110,155.8,4),F(8))
    # øje til løfteøjet, boss om tilslutning 23 og 3
    d=su(d,traek(np.hypot(X-F(377.5),Z)-F(20),Y,120,152,2),F(5))
    b=np.minimum(np.hypot(X-F(451.5),Y-F(125.6)),np.hypot(X-F(451.5),np.maximum(np.abs(Y-F(114)),0)))-F(23); d=su(d,traek(b,Z,60,115.6,3),F(5))
    # lav forhøjning på motorhusets nederste halvdel
    top=F(-21)-np.maximum(F(402)-X,0)*F(.175); q=si(poly(az,Y,[(125,0),(145.5,0),(145.5,-108),(120,-133.5),(90,-133.5),(90,-30)],8),Y-top,F(8)); d=su(d,traek(q,X,343,567,9),F(5))
    # pumpeendens lomme om skueglas og varmer (kun z+)
    d=su(d,traek(poly(Z,Y,[(110,-57),(148.8,-57),(148.8,-136),(60,-136),(60,-100)],4),X,117.5,245.5,9),F(5))
    # soklen under DL og øjet til tilslutning 22
    d=su(d,traek(poly(X,Z,[(46.65,-40.15),(126.95,-40.15),(126.95,40.15),(46.65,40.15)],11),Y,100,193,1),F(6))
    d=su(d,traek(np.hypot(X-F(127.9),Z-F(69))-F(17.4),Y,100,193,1),F(6))
    # cylinderbankerne vokser ud af huset
    for g,xc,fl in BANK:
        a=np.deg2rad(g); h=Y*F(np.cos(a))+Z*F(np.sin(a)); t=(Z*F(np.cos(a))-Y*F(np.sin(a)))*fl; x=(X-F(xc))*fl
        d=su(d,traek(poly(x,t,OMR,3,4.35)-np.maximum(F(PADTOP)-h,0)*F(.035),h,70,175,1),F(5 if g==0 else 10))
    # bankernes plane tætningsflade med frigang i godset rundt om topstykket
    for g,xc,fl in BANK:
        a=np.deg2rad(g); h=Y*F(np.cos(a))+Z*F(np.sin(a)); t=(Z*F(np.cos(a))-Y*F(np.sin(a)))*fl; x=(X-F(xc))*fl
        d=ss(d,traek(poly(x,t,OMR,6,10)-np.maximum(h-F(PADTOP),0)*F(.35),h,PADTOP,300,3.),F(2.2))
    # fødder: plade, svøb og lomme om fodbolten
    for fx,hb,yt,lb in FOD:
        pl=traek(poly(X,az,[(fx-hb,20),(fx+hb,20),(fx+hb,161.2),(fx-hb,161.2)],10),Y,-144.5,-124.5,3)
        sv=traek(poly(X,az,[(fx-hb,20),(fx+hb,20),(fx+hb,164),(fx-hb,164)],8),Y,-140,yt,8)
        a=np.arctan2(17.,yt+126.); sv=si(sv,(az-F(141))*F(np.cos(a))+(Y-F(yt))*F(np.sin(a)),F(6))
        sv=ss(sv,traek(poly(X,az,[(fx-lb,117),(fx+lb,117),(fx+lb,200),(fx-lb,200)],9),Y,-160,yt-9,8),F(4))
        d=su(su(d,sv,F(7)),pl,F(4))
    # flange til sugeventilen
    d=su(d,traek(np.hypot(Y-F(10),Z)-F(54),X,690,727,1)+np.maximum(X-XE,0)*F(.2),F(3.5))
    return d

def hoved(X,Y,Z):                               # Y = højde over ventilpladens underside - 38,4
    base=poly(X,Z,OMR,5)+(Y+30)*F(.03)
    lav=traek(base,Y,-38,11.1,3.)
    ax=np.abs(X); lo=poly(X,Z,[(-25,1.5),(25,1.5),(41.5,29),(41.5,120),(-41.5,120),(-41.5,29)],6)
    hj=poly(ax,Z,[(56,-13.5),(140,-13.5),(140,-90),(9.6,-90)],3)
    top=ss(ss(base,lo-(Y-11)*F(.22),F(5)),hj-(Y-11)*F(.22),F(5))
    return su(lav,traek(top,Y,0,21.1,2.6),F(3)*np.clip((Y-F(9.5))/F(2.5),F(.01),1))

# ── net ──
def net(f,lo,hi,h):
    lo=np.array(lo,float); n=np.ceil((np.array(hi)-lo)/h).astype(int)+1; V=np.full(n,99.,F); B=32
    for i in range(0,n[0],B):
        for j in range(0,n[1],B):
            for k in range(0,n[2],B):
                a=[lo[q]+h*np.arange(o,min(o+B,n[q])) for q,o in enumerate((i,j,k))]
                c=[np.array([v[len(v)//2]],F) for v in a]; g=np.meshgrid(*[np.array([v[0],v[len(v)//2],v[-1]],F) for v in a],indexing='ij'); e=f(*g)
                if np.abs(e).min()>h*B*.62: V[i:i+B,j:j+B,k:k+B]=e[1,1,1]; continue
                V[i:i+B,j:j+B,k:k+B]=f(*np.meshgrid(*[v.astype(F) for v in a],indexing='ij'))
    v,t,_,_=measure.marching_cubes(V,0.,gradient_direction='descent'); return v*h+lo,t
def grad(f,v,e=.12):
    v=v.astype(np.float64); g=[]
    for q in range(3):
        d=np.zeros(3); d[q]=e; g.append(f(*(v+d).T.astype(F))-f(*(v-d).T.astype(F)))
    g=np.array(g).T; return g/np.maximum(np.linalg.norm(g,axis=1),1e-9)[:,None]
def paa(f,v,n=3):                               # flyt hjørnerne helt ind på fladen
    for _ in range(n): v=v-grad(f,v)*f(*v.T.astype(F))[:,None]*.9
    return v
def lav(f,lo,hi,h,maal):
    t0=time.time(); v,t=net(f,lo,hi,h); v=paa(f,v,2); a=len(t)
    M=m3.Manifold(m3.Mesh(v.astype(F),t.astype(np.uint32))); assert M.status()==m3.Error.NoError,M.status(); M=M.simplify(maal)
    q=M.to_mesh(); v=q.vert_properties[:,:3]; t=q.tri_verts; f0=np.abs(f(*v[t].mean(1).T.astype(F)))
    print(f'{a} -> {len(t)} trekanter, {time.time()-t0:.0f} s, afvigelse midt på trekanter: 99 % under {np.percentile(f0,99):.2f}, største {f0.max():.2f} mm'); return M
def kasse(a,b): return m3.Manifold.cube([b[i]-a[i] for i in range(3)]).translate(a)

def pak(M,f,skjul,grupper=None,bund=None):                # kun de synlige flader tegnes; hele den lukkede form bruges til snittet
    q=M.to_mesh(); v=np.array(q.vert_properties[:,:3],float); t=np.array(q.tri_verts); c=v[t].mean(1); e=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]); ar=np.linalg.norm(e,axis=1); e/=np.maximum(ar,1e-12)[:,None]
    sk=skjul(c,e); n=grad(f,v)
    m=np.zeros_like(v); w=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])*(~(skjul(c,e)|(bund(c,e) if bund else False)))[:,None]; [np.add.at(m,t[:,k],w) for k in range(3)]; m/=np.maximum(np.linalg.norm(m,axis=1),1e-12)[:,None]; d=(np.sum(m*n,1)<.8)&(np.abs(m).sum(1)>.5); n[d]=m[d]      # i knæk er nettets egen retning den sikreste
    G=grupper(c) if grupper else np.zeros(len(t),int); ud=[t[(~sk)&(G==g)] for g in range(G.max()+1)]
    if bund:                                    # plan bund: egne hjørner med egen retning, så siderne ikke får forkert lys
        B=bund(c,e); i,k=np.unique(t[B],return_inverse=True); tb=k.reshape(-1,3)+len(v); v=np.r_[v,v[i]]; n=np.r_[n,np.tile([0.,-1,0],(len(i),1))]; ud=[np.r_[t[~B],tb]]
    return v,n,ud+[t[sk]]
def b64(a): return base64.b64encode(a.tobytes()).decode()
def koed(v,n,D,skala,skub):
    p=np.round((v-np.array(skub))/skala).astype(int); assert np.abs(p).max()<32767
    I=np.concatenate(D); return dict(n=len(v),p=b64(p.astype('<i2')),d=b64(np.round(n*127).astype(np.int8)),i=b64(I.reshape(-1).astype('<u2' if len(v)<65536 else '<u4')),b=4 if len(v)>=65536 else 2,g=[int(len(x)*3) for x in D],s=skala/1000,o=[float(x)/1000 for x in skub])

if __name__=='__main__':
    h=float(sys.argv[2]) if len(sys.argv)>2 else 1.5
    H=lav(hus,(8,-150,-215),(733,205,215),h,.05)
    for g,xc,fl in BANK:                        # hul til cylinderblokkens egen overside (1 mm større end topstykket)
        a=np.deg2rad(g); R=np.array([[1,0,0],[0,np.cos(a),-np.sin(a)],[0,np.sin(a),np.cos(a)]]); Q=ind(OMR,-.95)*[fl,fl]      # (x, t) -> X, h, z i bankens ramme
        c=m3.CrossSection([Q]).extrude(60).rotate([90,0,0]).translate([xc,60+PADTOP-.25,0])
        c=c.transform(np.c_[R,np.zeros(3)]); H=H-c
    H=H-kasse((40,190.9,-60),(160,230,100))
    dele={}
    def flad(c,e,pl):
        s=np.zeros(len(c),bool)
        for n,d in pl: s|=(e@np.array(n)>.999)&(np.abs(c@np.array(n)-d)<.05)
        return s
    pads=[((0,np.cos(np.deg2rad(g)),np.sin(np.deg2rad(g))),PADTOP-.25) for g,_,_ in BANK]+[((0,1,0),190.9)]
    def gr(c): return np.where((c[:,1]<-60)&(np.abs(c[:,2])>100)&((np.abs(c[:,0]-101.5)<40)|(np.abs(c[:,0]-553)<36))&((np.abs(c[:,2])>139)|(c[:,1]<-122)|(c[:,1]<-60)&(np.abs(c[:,0]-101.5)<16)),1,np.where((c[:,1]>150)&(np.abs(c[:,0]-86.8)<41)&(np.abs(c[:,2])<41),2,0))
    for navn,a,b,pl in (('kappe',0,XM,[((1,0,0),XM)]),('motor',XM,XS,[((-1,0,0),-XM),((1,0,0),XS)]),('ende',XS,723.5,[((-1,0,0),-XS)])):
        M=H^kasse((a,-200,-200),(b,250,200))
        if navn=='ende': M=M-m3.Manifold.cylinder(60,17.4,17.4,48).rotate([0,90,0]).translate([680,10,0])
        P=pl+pads; hul=(lambda c,e:np.hypot(c[:,1]-10,c[:,2])<17.6) if navn=='ende' else None
        v,n,D=pak(M,hus,lambda c,e:flad(c,e,P)|(hul(c,e) if hul else False),gr); dele[navn]=koed(v,n,D,.012,(370,0,0))
        # støbekanten, som ses, når delene trækkes fra hinanden (godset uden om hulrummet)
        ki=1-11.16/137.5; pr=m3.CrossSection([ind(OKT,0)*ki]).extrude(800).rotate([90,0,90]).translate([0,0,0]); K=M-pr
        q=K.to_mesh(); kv=np.array(q.vert_properties[:,:3],float); kt=np.array(q.tri_verts); c=kv[kt].mean(1); e=np.cross(kv[kt[:,1]]-kv[kt[:,0]],kv[kt[:,2]]-kv[kt[:,0]]); e/=np.maximum(np.linalg.norm(e,axis=1),1e-12)[:,None]
        kt=kt[flad(c,e,pl)]; br,iv=np.unique(kt,return_inverse=True); kv=kv[br]; kt=iv.reshape(-1,3); kn=np.zeros_like(kv); kn[:,0]=np.sign(kv[:,0]-(a+b)/2); dele[navn+'K']=koed(kv-kn*.3-grad(hus,kv)*[0,1,1]*(np.abs(hus(*kv.T.astype(F)))<.3)[:,None]*.6,kn,[kt],.012,(370,0,0)); print(len(kt),'kantflader',navn,len(v),[len(x) for x in D],M.volume()/1e6,'dm3')
    # smal strimmel lige under lakken ved delingen, så samlingen er tæt
    v,n,D=pak(H^kasse((XM-.8,-200,-200),(XM+.8,250,200)),hus,lambda c,e:np.abs(e[:,0])>.999); br,iv=np.unique(D[0],return_inverse=True); dele['kappeL']=koed(v[br]-n[br]*.06,n[br],[iv.reshape(-1,3)],.012,(370,0,0))
    T=lav(hoved,(-104,-42,-66),(104,26,84),min(h,1.),.04)^kasse((-120,-30,-90),(120,40,90))
    v,n,D=pak(T,hoved,lambda c,e:np.zeros(len(c),bool),None,lambda c,e:(e[:,1]<-.999)&(c[:,1]<-29.9)); dele['hoved']=koed(v,n,D,.004,(0,0,0)); print('hoved',len(v),[len(x) for x in D])
    s='/* 6CTEU-50LK: støbegodset som færdigt net. Lavet af grafik/gods6.py efter KP-130-11 s. 14 – ret ikke her */\nwindow.GODS6='+json.dumps(dele,separators=(',',':'))+';\n'
    open(sys.argv[1],'w').write(s); print(len(s)//1024,'kB')
