"""Futbolcu gövdesi: MakeHuman (CC0) taban ağı -> forma, şort, tozluk, krampon, saç, göz -> model.npz (yazan: Claude)"""
import json, sys, numpy as np, scipy.sparse as sp, scipy.spatial as ss, cv2
MH=sys.argv[1]+'/makehuman/data/'; OUT=sys.argv[2]
V=[];VT=[];F={};g=None
for l in open(MH+'3dobjs/base.obj'):
    p=l.split()
    if not p: continue
    if p[0]=='v': V.append([float(x) for x in p[1:4]])
    elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
    elif p[0]=='g': g=p[1]
    elif p[0]=='f':
        q=[tuple(int(k)-1 for k in x.split('/')[:2]) for x in p[1:]]
        F.setdefault(g,[]).append(q)
V=np.array(V);VT=np.array(VT)
def hedef(ad,w):
    for l in open(MH+'targets/macrodetails/'+ad+'.target'):
        if l[0]=='#': continue
        p=l.split()
        if len(p)==4: V[int(p[0])]+=w*np.array([float(x) for x in p[1:]])
hedef('caucasian-male-young',1.0); hedef('universal-male-young-averagemuscle-averageweight',.45); hedef('universal-male-young-maxmuscle-averageweight',.55)
body=np.unique([v for q in F['body'] for v,_ in q])
V[:,1]-=V[body,1].min(); V*=1.80/V[body,1].max()
sk=json.load(open(MH+'rigs/default.mhskel')); W=json.load(open(MH+'rigs/default_weights.mhw'))['weights']
J={k:V[v].mean(0) for k,v in sk['joints'].items()}
bas=lambda b:J[sk['bones'][b]['head']]; son=lambda b:J[sk['bones'][b]['tail']]
KM=[('Hips',None,'root'),('Spine','Hips','spine04'),('Chest','Spine','spine02'),('Neck','Chest','neck01'),('Head','Neck','head')]
for s,t in (('L','.L'),('R','.R')):
    KM+=[(s+'Clav','Chest','clavicle'+t),(s+'Arm',s+'Clav','upperarm01'+t),(s+'Fore',s+'Arm','lowerarm01'+t),(s+'Hand',s+'Fore','wrist'+t),
         (s+'Leg','Hips','upperleg01'+t),(s+'Shin',s+'Leg','lowerleg01'+t),(s+'Foot',s+'Shin','foot'+t),(s+'Toe',s+'Foot','toe1-1'+t)]
ad=[k[0] for k in KM]; kid={a:i for i,a in enumerate(ad)}; src={k[2]:kid[k[0]] for k in KM}; src['spine05']=0; src['spine03']=1; src['spine01']=2
def kemik(b):
    while b not in src: b=sk['bones'][b]['parent']
    return src[b]
WT=np.zeros((len(V),len(ad)))
for b,l in W.items():
    for i,w in l: WT[i,kemik(b)]+=w
WT/=np.maximum(WT.sum(1,keepdims=True),1e-9)
JP=np.array([bas(k[2]) for k in KM]); JP[0]=(bas('upperleg01.L')+bas('upperleg01.R'))/2; JP[0][1]+=.03; JP[0][0]=0
for s in 'LR':
    t=[V[v].mean(0) for k,v in sk['joints'].items() if k.startswith('toe2-1.'+s) and k.endswith('head')][0]; JP[kid[s+'Toe']]=t
kafaTepe=V[body,1].max()
# ---- yardımcılar
def altag(yuz): # [(v,vt)] dörtgen -> üçgen, benzersiz (v,vt)
    m={};vs=[];ts=[];T=[]
    for q in yuz:
        ix=[]
        for k in q:
            if k not in m: m[k]=len(vs); vs.append(k[0]); ts.append(k[1])
            ix.append(m[k])
        T.append([ix[0],ix[1],ix[2]])
        if len(ix)==4: T.append([ix[0],ix[2],ix[3]])
    return np.array(vs),np.array(ts),np.array(T)
def normal(P,T):
    n=np.zeros_like(P); a=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
    for i in range(3): np.add.at(n,T[:,i],a)
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def komsu(n,T):
    e=np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]); A=sp.coo_matrix((np.ones(len(e)*2),(np.r_[e[:,0],e[:,1]],np.r_[e[:,1],e[:,0]])),shape=(n,n)).tocsr(); A.data[:]=1; return A
def yumusat(P,A,k,m=None,l=.5):
    d=np.asarray(A.sum(1)).ravel()[:,None]; P=P.copy()
    for _ in range(k):
        Q=P+l*(A@P/np.maximum(d,1)-P); P=Q if m is None else np.where(m[:,None],Q,P)
    return P
def kenar(T):
    e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),axis=1); u,c=np.unique(e,axis=0,return_counts=True); return np.unique(u[c==1])
parca=[]
def ekle(ad_,P,T,UV,WW,maske,N=None): parca.append(dict(ad=ad_,P=P,T=T,UV=UV,W=WW,M=np.broadcast_to(maske,(len(P),4)).astype(float).copy(),N=normal(P,T) if N is None else N))
kol_t={s:(JP[kid[s+'Arm']],JP[kid[s+'Fore']]) for s in 'LR'}
def kolT(P,s): a,b=kol_t[s]; d=b-a; return ((P-a)@d)/(d@d)
diz=JP[kid['LShin']][1]; bilek=JP[kid['LFoot']][1]; kasik=JP[kid['LLeg']][1]
kolW=lambda s:sum(WT[:,kid[s+k]] for k in ('Arm','Fore','Hand'))
bacW=lambda s:sum(WT[:,kid[s+k]] for k in ('Leg','Shin','Foot','Toe'))
ustkol={s:kolW(s) for s in 'LR'}
# ---- ten: kafa, boyun, kollar, dizler (forma altı atılır)
def tenmi(q):
    v=[k[0] for k in q]; p=V[v].mean(0); s='L' if p[0]>0 else 'R'
    if ustkol[s][v].mean()>.5: return kolT(p[None],s)[0]>.50
    if p[1]>JP[kid['Neck']][1]-.035: return True
    return bilek+.30<p[1]<diz+.16
yz=[q for q in F['body'] if tenmi(q)]
vs,ts,T=altag(yz); u,inv=np.unique(vs,return_inverse=True)
N=normal(V[u],inv[T])[inv]; ekle('ten',V[vs],T,VT[ts],WT[vs],[0,0,0,0],N)
# ---- forma: tights yardımcısı kabartılır
def bol(sec,miktar,ad_,duz=6,sabit=None):
    yz=[[(v,0) for v,_ in q] for q in F['helper-tights'] if sec(V[[k[0] for k in q]].mean(0),[k[0] for k in q])]
    vs,_,T=altag(yz); P=V[vs].copy(); A=komsu(len(P),T); 
    return vs,P,T,A,kenar(T)
def kolmu(vs): p=V[vs].mean(0); s='L' if p[0]>0 else 'R'; return s,ustkol[s][vs].mean()
hem=kasik-.045; bel=kasik+.10; KOLB=.62; sortalt=diz+.10
def fsec(p,v):
    s,w=kolmu(v)
    if w>.5: return kolT(p[None],s)[0]<KOLB
    return p[1]>hem and p[1]<JP[kid['Neck']][1]+.012
vs,P,T,A,K=bol(fsec,0,'forma'); n=normal(P,T); w=np.maximum(ustkol['L'],ustkol['R'])[vs]
y=P[:,1]; alt=np.clip((JP[kid['Chest']][1]+.05-y)/.35,0,1); mk=.011+.016*alt*(1-w)+.012*w
P=P+n*mk[:,None]; ic=np.ones(len(P),bool); ic[K]=False; P=yumusat(P,A,14,ic,.5); P=P+normal(P,T)*.005
for i in K:                                                       # etek ve kol ağzı düz kesilir
    s='L' if P[i,0]>0 else 'R'
    if w[i]>.5: a,b=kol_t[s]; d=b-a; P[i]+=(KOLB-kolT(P[i:i+1],s)[0])*d
    elif P[i,1]<kasik+.1: P[i,1]=hem
def drape(P,g): P[:,2]+=.0035*np.sin(P[:,0]*55+P[:,1]*18)*g; P[:,0]+=.002*np.sin(P[:,2]*60+P[:,1]*30)*g
drape(P,alt*(1-w))
bx=np.abs(P[:,0]).max(); arka=(normal(P,T)[:,2]<0)
UV=np.c_[P[:,0],P[:,1]]
fw=WT[vs].copy()                                                  # etek, bacakla birlikte savrulmasın: kalçaya ağırlık
for s in 'LR': k=fw[:,kid[s+'Leg']]*.55; fw[:,kid[s+'Leg']]-=k; fw[:,0]+=k
MF=np.zeros((len(P),4)); MF[:,0]=1; MF[:,1]=w                     # R=1 forma, G=kol
ekle('forma',P,T,UV,fw,[0,0,0,0]); parca[-1]['M']=MF
# yaka bandı: boyun kenarını kalınlaştır
def ssec(p,v):
    s,w=kolmu(v); return w<.5 and sortalt<p[1]<bel
vs,P,T,A,K=bol(ssec,0,'sort'); n=normal(P,T); y=P[:,1]; t=np.clip((bel-y)/(bel-sortalt),0,1)
n[:,1]*=.2; n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
P=P+n*(.006+.030*t**.8)[:,None]; ic=np.ones(len(P),bool); ic[K]=False; P=yumusat(P,A,10,ic,.5)
ort=np.abs(P[:,0])<.012; P[:,0]=np.where((y<kasik-.06)&(np.abs(P[:,0])<.008),np.sign(V[vs][:,0]+1e-9)*.008,P[:,0])
for i in K:
    P[i,1]=sortalt if P[i,1]<kasik else bel
drape(P,t); MF=np.zeros((len(P),4)); MF[:,0]=.5; ekle('sort',P,T,np.c_[P[:,0],P[:,1]],WT[vs],[0,0,0,0]); parca[-1]['M']=MF
def tsec(p,v): return kolmu(v)[1]<.5 and bilek-.01<p[1]<diz-.055
vs,P,T,A,K=bol(tsec,0,'tozluk'); P=P+normal(P,T)*.006
for i in K:
    if P[i,1]>bilek+.1: P[i,1]=diz-.055
MF=np.zeros((len(P),4)); MF[:,0]=.25; ekle('tozluk',P,T,np.c_[P[:,0],P[:,1]],WT[vs],[0,0,0,0]); parca[-1]['M']=MF
# ---- krampon: ayağın dilim zarfından pürüzsüz ayakkabı
for s in 'LR':
    sg=1 if s=='L' else -1; ay=body[(V[body,1]<bilek+.035)&(V[body,0]*sg>0)&(bacW(s)[body]>.5)]; Q=V[ay]
    z0,z1=Q[:,2].min()-.006,Q[:,2].max()+.010; dil=22; seg=18; P=[];U=[]
    for i in range(dil+1):
        f=i/dil; z=z0+(z1-z0)*f; b=np.abs(Q[:,2]-np.clip(z,z0+.02,z1-.022))<.018; q=Q[b]
        xm,xM=q[:,0].min(),q[:,0].max(); ym=min(q[:,1].max(),bilek+.03); uc=np.sqrt(max(0,1-max(0,(f-.86)/.14)**2)); tp=np.sqrt(max(0,1-max(0,(.10-f)/.10)**2)); k=max(.05,min(uc,tp) if i not in (0,dil) else .05)
        cx=(xm+xM)/2; hx=(xM-xm)/2+.0055; ust=ym+.006
        for j in range(seg):
            a=2*np.pi*j/seg; c_,s_=np.cos(a),np.sin(a); e=.62; x=cx+hx*k*np.sign(c_)*abs(c_)**e; yy=(ust/2)*(1+np.sign(s_)*abs(s_)**(.62 if s_<0 else .85)*(1 if s_<0 else 1)); yy=yy if s_<0 else ust/2+(ust/2)*abs(s_)**.85*(.35+.65*k)
            P.append([x,max(.0,yy)*(1 if s_>=0 else 1),z]); U.append([f,j/seg])
    P=np.array(P); P[:,1]=np.maximum(P[:,1],.004); T=[]
    for i in range(dil):
        for j in range(seg): a=i*seg+j;b=i*seg+(j+1)%seg;c=a+seg;d=b+seg; T+=[[a,c,b],[b,c,d]] 
    for e_,r in ((0,1),(dil,-1)):
        m=len(P); P=np.vstack([P,P[e_*seg:(e_+1)*seg].mean(0)]); U.append([e_/dil,0])
        for j in range(seg): a=e_*seg+j;b=e_*seg+(j+1)%seg; T.append([m,a,b][::r])
    T=np.array(T); R=P.reshape(-1,3)
    cen=P.mean(0); 
    if ((P-cen)*normal(P,T)).sum()<0: T=T[:,::-1]
    ring=P[:-2].reshape(dil+1,seg,3); 
    for _ in range(3): ring[1:-1]=.25*ring[:-2]+.5*ring[1:-1]+.25*ring[2:]
    P[:-2]=ring.reshape(-1,3); wt=np.zeros((len(P),len(ad))); tz=JP[kid[s+'Toe']][2]; q=np.clip((P[:,2]-tz+.02)/.05,0,1); wt[:,kid[s+'Toe']]=q; wt[:,kid[s+'Foot']]=1-q
    MF=np.zeros((len(P),4)); MF[:,0]=.02; MF[:,1]=(P[:,1]<.016); ekle('krampon',P,T,np.array(U),wt,[0,0,0,0]); parca[-1]['M']=MF
# ---- göz
eg=lambda k:np.unique([v for q in F['helper-'+k+'-eye'] for v,_ in q])
gozC=[]
for k in 'lr':
    e=V[eg(k)]; c=(e.max(0)+e.min(0))/2; r=(e.max(0)-e.min(0)).max()/2*.985; gozC.append((c,r)); P=[];U=[];T=[];h,m=7,14
    for i in range(h+1):
        a=i/h*1.45
        for j in range(m): b=2*np.pi*j/m; d=np.array([np.sin(a)*np.cos(b),np.sin(a)*np.sin(b),np.cos(a)]); P.append(c+r*d); U.append([.5+.5*a/1.45*np.cos(b),.5+.5*a/1.45*np.sin(b)])
    for i in range(h):
        for j in range(m): x=i*m+j;y_=i*m+(j+1)%m; T+=[[x,x+m,y_],[y_,x+m,y_+m]]
    wt=np.zeros((len(P),len(ad))); wt[:,kid['Head']]=1; P=np.array(P); ekle('goz',P,np.array(T),np.array(U),wt,[0,0,0,0],(P-c)/r)
gz=np.mean([c for c,_ in gozC],0)
# ---- saç: kafa derisinden üç biçim
kb=JP[kid['Head']]; tepe=kafaTepe
def deri(p,pay=0): # saç çizgisi
    x,y,z=p; on=gz[2]; yan=abs(x)
    cizgi=gz[1]+.058+.012*np.cos(x*40) if z>gz[2]-.055 else (gz[1]+.012 if z>gz[2]-.085 else (gz[1]-.012 if z>gz[2]-.105 else gz[1]-.055-.01*min(1,(gz[2]-.105-z)/.04)))
    return y>cizgi+pay
gv=[q for q in F['body'] if WT[[k[0] for k in q],kid['Head']].mean()>.6]
kulak=lambda p:abs(p[0])>.0705 and gz[2]-.115<p[2]<gz[2]-.055 and p[1]<gz[1]+.03
sacyuz=[q for q in gv if deri(V[[k[0] for k in q]].mean(0)) and not kulak(V[[k[0] for k in q]].mean(0))]
vs,ts,T=altag([[(v,0) for v,_ in q] for q in sacyuz]); P0=V[vs]; A=komsu(len(P0),T); K=kenar(T); N0=normal(P0,T)
uz=np.full(len(P0),9.); uz[K]=0
for _ in range(12):
    m=uz.copy(); c=A.tocoo(); np.minimum.at(m,c.row,uz[c.col]+1); uz=m
rs=np.random.RandomState(3)
def sac(ad_,kal,ust,dag,on):
    t=np.clip(uz/3,0,1); y=np.clip((P0[:,1]-(gz[1]+.05))/(tepe-gz[1]-.05),0,1); o=np.clip((P0[:,2]-gz[2]+.07)/.06,0,1)
    q=np.sin(P0[:,0]*230+np.sin(P0[:,2]*90)*2)*np.cos(P0[:,2]*120+P0[:,0]*60)
    k=(kal+ust*y+on*o*y)*t+dag*q*t*y; P=P0+N0*k[:,None]; P[:,1]+=on*.5*o*y*t; P[K]=P0[K]-N0[K]*.001
    wt=np.zeros((len(P),len(ad))); wt[:,kid['Head']]=1; ekle(ad_,P,T,np.c_[np.arctan2(P0[:,0],P0[:,2])/6.283+.5,P0[:,1]*4],wt,[0,0,0,0])
sac('sac0',.004,.002,.0008,0); sac('sac1',.006,.012,.003,.008); sac('sac2',.009,.022,.006,.004)
# ---- ten dokusu: UV uzayında konuma göre boyanır
S=1024; vs,ts,T=altag(yz); img=np.zeros((S,S,3),np.float32); dol=np.zeros((S,S),np.uint8); pos=np.zeros((S,S,3),np.float32)
uvp=np.c_[VT[ts][:,0]*S,(1-VT[ts][:,1])*S]
for t in T:
    a,b,c=uvp[t]; x0,y0=np.floor(np.min(uvp[t],0)).astype(int)-1; x1,y1=np.ceil(np.max(uvp[t],0)).astype(int)+1
    xs,ys=np.meshgrid(np.arange(max(0,x0),min(S,x1+1)),np.arange(max(0,y0),min(S,y1+1))); d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
    if abs(d)<1e-9: continue
    px,py=xs+.5,ys+.5; w0=((b[1]-c[1])*(px-c[0])+(c[0]-b[0])*(py-c[1]))/d; w1=((c[1]-a[1])*(px-c[0])+(a[0]-c[0])*(py-c[1]))/d; w2=1-w0-w1; m=(w0>-.08)&(w1>-.08)&(w2>-.08)
    pos[ys[m],xs[m]]=(w0[m][:,None]*V[vs[t[0]]]+w1[m][:,None]*V[vs[t[1]]]+w2[m][:,None]*V[vs[t[2]]]); dol[ys[m],xs[m]]=1
X,Y,Z=pos[...,0],pos[...,1],pos[...,2]; ax=np.abs(X); rn=lambda s,b:cv2.GaussianBlur(np.random.RandomState(s).randn(S,S).astype(np.float32),(0,0),b)*b*3.5
c=np.ones((S,S,3),np.float32)*np.array([.86,.66,.54]); c*=(1+.022*rn(1,1.2)+.03*rn(2,7))[...,None]
leke=lambda m,r,k:c.__imul__(1-(np.clip(m,0,1)*k)[...,None]*(1-np.array(r,np.float32)))
G=lambda dx,dy,sx,sy:np.exp(-(dx/sx)**2-(dy/sy)**2)
yuz=(Z>gz[2]-.075)&(Y>gz[1]-.14)
agiz=[v for v in body if abs(V[v,0])<.004 and gz[1]-.095<V[v,1]<gz[1]-.045 and V[v,2]>gz[2]]
bur=V[body][(np.abs(V[body,0])<.004)&(V[body,1]>gz[1]-.06)&(V[body,1]<gz[1])]; by=bur[bur[:,2].argmax()][1]
oj=J['oris05____tail'] if 'oris05____tail' in J else None; ust=son('oris05')[1]; al=son('oris01')[1]; ay=(ust+al)/2
leke(yuz*G(X,Y-ay,.0235,.0085)*1.25,[.80,.50,.50],.85); leke(yuz*G(X,Y-ay,.022,.0014),[.45,.25,.25],.8)
leke(yuz*G(ax-.045,Y-(gz[1]-.042),.02,.017),[1,.80,.78],.55); leke(yuz*G(X,Y-by,.017,.012),[1,.80,.78],.45)
ex=abs(gozC[0][0][0]); leke(yuz*G(ax-ex,Y-gz[1]+.004,.021,.012),[.72,.58,.56],.6)
ky=gz[1]+.0215+.004*np.cos((ax-ex)*75); kas=np.clip(1.6*np.exp(-((Y-ky)/.0042)**4)*(ax>ex-.021)*(ax<ex+.024)*np.clip((ex+.026-ax)/.02,.25,1),0,1)*yuz*(.75+.25*np.sign(rn(5,.8)))
leke(kas,[.22,.17,.14],.88)
sak=yuz*(Y<gz[1]-.03)*np.clip((gz[1]-.035-Y)/.03,0,1)*(1-G(X,Y-ay,.026,.012))*(Z>gz[2]-.07); sak*=np.clip((ax*.9+np.abs(Y-ay)*1.2-.012)/.02,.25,1); leke(sak*(.85+.3*rn(8,.8)),[.60,.58,.58],.38)
sacb=np.zeros((S,S)); mm=(dol>0)&(Y>gz[1]-.09); iy,ix=np.where(mm); 
for a,b in zip(iy,ix):
    if deri(pos[a,b],-.004) and not kulak(pos[a,b]): sacb[a,b]=1
sacb=cv2.GaussianBlur(sacb.astype(np.float32),(0,0),2.2); leke(sacb,[.25,.20,.17],.85)
bos=1-dol; c8=(np.clip(c,0,1)*255).astype(np.uint8); c8=cv2.inpaint(c8,cv2.dilate(bos,np.ones((3,3),np.uint8))*bos,3,cv2.INPAINT_TELEA) if False else np.where(dol[...,None]>0,c8,np.uint8([219,168,138]))
cv2.imwrite(OUT+'/ten.png',c8[...,::-1])
e=128; yy,xx=np.mgrid[0:e,0:e]; r=np.hypot(xx-63.5,yy-63.5)/64; go=np.ones((e,e,3))*[.93,.91,.90]; go*=(1-.25*np.clip(r-.55,0,1))[...,None]; ir=np.clip((.335-r)/.02,0,1)[...,None]; an=np.arctan2(yy-63.5,xx-63.5); irc=np.array([.34,.20,.10])*(.8+.35*np.sin(an*23)*np.cos(an*9))[...,None]*np.clip(1.2-1.2*np.abs(r/.335-.6),.35,1.2)[...,None]; go=go*(1-ir)+irc*ir; pu=np.clip((.145-r)/.02,0,1)[...,None]; go*=1-pu*.97; pa=np.clip((.045-np.hypot(xx-54,yy-52)/64)/.02,0,1)[...,None]; go=go*(1-pa)+pa
cv2.imwrite(OUT+'/goz.png',(np.clip(go,0,1)*255).astype(np.uint8)[...,::-1])
np.save(OUT+'/model.npy',dict(ad=ad,ust=[kid[k[1]] if k[1] else -1 for k in KM],JP=JP,parca=parca,son={s:son('wrist.'+s) for s in 'LR'}),allow_pickle=True)
print({p['ad']:(len(p['P']),len(p['T'])) for p in parca}); print('eklem',{a:JP[i].round(3).tolist() for i,a in enumerate(ad)}); print('göz',gz.round(3))
