"""Bagt lys til støbegodset på 6CTEU-50LK: hvor meget af omgivelserne hvert punkt på godset ikke kan se (samlinger, hjørner, under klemkassen).
Kør:  python grafik/lys6.py <mappe med lys_P.bin, lys_I.bin og lys_ud.json> grafik/lys6.js      Kræver numpy og embreex (kun ved bygning)
Udtrækket er modellens egne flader i samlet stand (komp-koordinater). To tal pr. punkt: a = skygge fra delen selv, b = skygge fra nabodelene (slås fra, når delene flyttes)."""
import sys, json, base64, re, pathlib
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
F=np.float32; NS=256; R=0.26; RI=0.055; RH=0.17
YDER=['kappe','motor','ende','kappeL','hoved']; INDE=['kappeI','motorI','endeI']

def gods():
    t=(pathlib.Path(__file__).parent/'gods6.js').read_text('utf8'); D=json.loads(t[t.index('=')+1:].strip().rstrip(';')); ud={}
    for k,d in D.items():
        p=np.frombuffer(base64.b64decode(d['p']),np.int16).reshape(-1,3)*d['s']+np.array(d['o']); p[:,0]-=0 if k in('hoved','plejl','stempel') else 0.376
        nn=np.frombuffer(base64.b64decode(d['d']),np.int8).reshape(-1,3)/127.
        i=np.frombuffer(base64.b64decode(d['i']),np.uint32 if d['b']==4 else np.uint16).reshape(-1,3)
        ud[k]=(p,nn/np.maximum(np.linalg.norm(nn,axis=1)[:,None],1e-6),i)
    return ud
def scene(P,T):
    s=rs.EmbreeScene(); TriangleMesh(s,P[T].astype(F)); return s
def kast(arg):                                  # skygge set fra punkterne: vægtet efter afstand, og andelen af stråler helt uden træf
    (P,T),p,n,r,fro=arg; s=scene(P,T); rg=np.random.default_rng(fro); m=len(p); a=np.zeros(m); fri=np.zeros(m)
    t=np.where(np.abs(n[:,:1])<.9,[[1.,0,0]],[[0,1.,0]]); u=np.cross(n,t); u/=np.linalg.norm(u,axis=1)[:,None]; v=np.cross(n,u); k=16
    for j in range(NS):
        r1=((j%k)+rg.random(m))/k; r2=((j//k)+rg.random(m))/k; q=np.sqrt(r1); f=2*np.pi*r2
        d=u*(q*np.cos(f))[:,None]+v*(q*np.sin(f))[:,None]+n*np.sqrt(1-r1)[:,None]
        h=s.run((p+n*4e-4).astype(F),d.astype(F),query='DISTANCE'); h=np.where((h<0)|(h>1.5),9.,h); fri+=h>1.5; a+=np.clip(1-h/r,0,1)
    return a/NS,fri/NS
def glat(a,i,n):                                # en runde udjævning over nabopunkterne fjerner kornet
    e=np.concatenate([i[:,[0,1]],i[:,[1,2]],i[:,[2,0]]]); s=np.zeros(n); c=np.zeros(n)
    np.add.at(s,e[:,0],a[e[:,1]]); np.add.at(c,e[:,0],1); np.add.at(s,e[:,1],a[e[:,0]]); np.add.at(c,e[:,1],1); return np.where(c>0,(a+s/np.maximum(c,1))/2,a)
if __name__=='__main__':
    M=pathlib.Path(sys.argv[1]); P=np.fromfile(M/'lys_P.bin',F).reshape(-1,3); T=np.fromfile(M/'lys_I.bin',np.uint32).reshape(-1,3); ud=json.loads((M/'lys_ud.json').read_text())['ud']; G=gods(); job=[]; hv=[]
    flyt=lambda p,m:p@np.array(m).reshape(4,4)[:3,:3]+np.array(m).reshape(4,4)[3,:3]
    ind=np.concatenate([T[u['t0']:u['t1']] for u in ud if u['n'] in INDE])
    for k in YDER+INDE:
        p,n,i=G[k]; ms=[]
        for u in ud:
            if u['n'].rstrip('+')==k and not any(np.allclose(u['M'],q) for q in ms): ms.append(u['M'])
        for m in ms:
            w=flyt(p,m); wn=n@np.array(m).reshape(4,4)[:3,:3]
            if k in INDE: job.append(((P,ind),w,wn,RH,1)); hv.append((k,'inde'))
            else:
                job.append(((P,T),w,wn,R,1)); hv.append((k,'alt')); job.append(((w,i.astype(np.int64)),w,wn,R,1)); hv.append((k,'selv')); job.append(((w,i.astype(np.int64)),w,wn,RI,2)); hv.append((k,'taet'))
    with ProcessPoolExecutor(4) as ex: res=list(ex.map(kast,job))
    ud={}
    for k in YDER+INDE:
        i=G[k][2]; n=len(G[k][0]); r={}
        for (kk,s),v in zip(hv,res):
            if kk==k: r.setdefault(s,[]).append(v)
        if k in INDE: a=np.mean([q[0] for q in r['inde']],0); print(k,np.percentile(a,[5,20,50,80,95]).round(2)); a=0.85*np.clip((a-0.18)/0.50,0,1); b=np.zeros(n)      # hulrummet er lukket hele vejen rundt: kun det, der er mere end midt på en væg, tæller
        else:
            alt=np.mean([q[0] for q in r['alt']],0); fri=np.mean([q[1] for q in r['alt']],0); a=np.mean([q[0] for q in r['selv']],0); t=np.mean([q[0] for q in r['taet']],0)
            lk=np.clip((fri-0.02)/0.06,0,1); b=np.clip(alt-a,0,1)*lk; sf=np.mean([q[1] for q in r['selv']],0); ls=np.clip((sf-0.02)/0.06,0,1); a=a*ls+t*(1-ls)      # lukkede kamre ses kun, når de er skåret op: dér tæller kun de nære hjørner
        a,b=[np.round(np.clip(glat(glat(q,i,n),i,n),0,1)*255).astype(np.uint8) for q in(a,b)]
        print(k,n,'selv',a.mean().round(1),a.max(),'naboer',b.mean().round(1),b.max()); ud[k]=base64.b64encode(np.stack([a,b],1).tobytes()).decode()
    pathlib.Path(sys.argv[2]).write_text('/* 6CTEU-50LK: bagt lys til støbegodset (skygge i samlinger og hjørner). Lavet af grafik/lys6.py – ret ikke her */\nwindow.LYS6='+json.dumps(ud,separators=(',',':'))+';\n','utf8')
