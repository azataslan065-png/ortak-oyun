"""Animasyon kütüphanesi: gerçek kayıtlardan döngüler + vuruşlar + elle kurulan kaleci/kayma pozları -> futbolcu.glb (yazan: Claude)"""
import sys, json, struct
from bvh import *
D='/home/claude/arac/cikti/'; m=np.load(D+'model.npy',allow_pickle=True).item(); h=Hedef(m); K=h.k; NB=len(h.ad); FPS=30
SF=[K['LFoot'],K['RFoot']]; ST=[K['LToe'],K['RToe']]
# --- kare dizisi: q (n,kemik,4) yerel, y kök
def yer(q,k):
    Q=genel(q); P=h.ileri(Q,k); return np.minimum((P[:,SF,1]-.074).min(1),(P[:,ST,1]-.031).min(1)),P
def genel(q):
    Q=[]
    for i in range(NB): L=R.from_quat(q[:,i]); Q.append(L if h.ust[i]<0 else Q[h.ust[i]]*L)
    return Q
def al(ad,a=1,z=None,yonsuz=True,yon=None,fps=FPS):
    b=oku(ad); Q,k=h.aktar(b,int(a*b['fps']/fps),int(z*b['fps']/fps) if z else None,fps)
    f=Q[0].apply([0,0,1]); 
    if yon is None: 
        d=k[-1]-k[0]; ang=np.arctan2(d[0],d[2]) if np.hypot(d[0],d[2])>.8 else np.arctan2(f[:,0].mean(),f[:,2].mean())
    else: ang=np.arctan2(f[yon,0],f[yon,2])
    T=R.from_euler('y',-ang); Q=[T*x for x in Q]; k=T.apply(k); k[:,[0,2]]-=k[0,[0,2]]
    q=np.stack([x.as_quat() for x in h.yerel(Q)],1); return duz(q),k
def duz(q):
    q=q.copy()
    for i in range(1,len(q)): s=(q[i]*q[i-1]).sum(-1)<0; q[i][s]*=-1
    return q
def slerp(a,b,t):
    s=np.sign((a*b).sum(-1,keepdims=True)); s[s==0]=1; b=b*s; r=a*(1-t)+b*t; return r/np.linalg.norm(r,axis=-1,keepdims=True)
def ornek(q,k,t):
    t=np.clip(t,0,len(q)-1); a=np.floor(t).astype(int); b=np.minimum(a+1,len(q)-1); f=(t-a); return slerp(q[a],q[b],f[:,None,None]),k[a]*(1-f[:,None])+k[b]*f[:,None]
def dongu(q,k,mn,mx,N=30,bas=2):
    """en iyi tekrarı bulur; dönüş: N karelik kapalı döngü, hız, süre"""
    en=(9e9,);G=np.stack([x.as_matrix()[:,:, :2].reshape(len(q),-1) for x in genel(q)],1)
    for a in range(bas,len(q)-mn-1):
        for T in range(mn,min(mx,len(q)-a-1)): 
            e=((G[a]-G[a+T])**2).sum()+((G[a+1]-G[a+T+1])**2).sum() if a+T+1<len(q) else 9e9
            if e<en[0]: en=(e,a,T)
    e,a,T=en; hz=np.linalg.norm((k[a+T]-k[a])[[0,2]])/T*FPS; t=a+np.arange(N)/N*T; Q,P=ornek(q,k,t); w=np.arange(N)/N
    Qs,Ps=ornek(q,k,np.maximum(t-T,0)); 
    d=q[a+T]; fark=R.from_quat(q[a].reshape(-1,4))*R.from_quat(d.reshape(-1,4)).inv(); rv=fark.as_rotvec().reshape(NB,3)
    for i in range(N): Q[i]=(R.from_rotvec(rv*(w[i]-.0))*R.from_quat(Q[i])).as_quat()
    P[:,1]+=(k[a,1]-k[a+T,1])*w; lin=np.linspace(0,1,N,endpoint=False)[:,None]*(k[a+T]-k[a])[[0,2]]; xz=P[:,[0,2]]-P[0,[0,2]]-lin; P[:,[0,2]]=xz-xz.mean(0)
    # faz: sol ayak en önde -> 0
    _,X=yer(Q,P); s=int(np.argmax(X[:,K['LFoot'],2])); Q=np.roll(Q,-s,0);P=np.roll(P,-s,0); Q=duz(Q); y,_=yer(Q,P); P[:,1]-=np.percentile(y,8); print('  döngü hata %.2f a=%d T=%d hız %.2f'%(e,a,T,hz)); return Q,P,hz,T/FPS
def aynala(q,k):
    q=q.copy();r=q.copy()
    for i,a in enumerate(h.ad):
        j=K[('R' if a[0]=='L' else 'L')+a[1:]] if a[0] in 'LR' and a[1:] in('Clav','Arm','Fore','Hand','Leg','Shin','Foot','Toe') else i; r[:,i]=q[:,j]*[1,-1,-1,1]
    return r,k*[-1,1,1]
KL={}
def koy(ad,q,k,dongu_=False,**e): KL[ad]=dict(q=duz(q),k=k,d=dongu_,**e)
E3=lambda x,y,z:R.from_euler('XYZ',[x,y,z],degrees=True).as_quat()
def dondur(q,ad,e,once=True):
    """yerel eklem dönüşüne derece ekler"""
    q=q.copy(); d=R.from_euler('XYZ',e,degrees=True); q[:,K[ad]]=(d*R.from_quat(q[:,K[ad]]) if once else R.from_quat(q[:,K[ad]])*d).as_quat(); return q
bilgi={}
for ad,kl,a,z,mn,mx in (('yuru','35_01',3,None,28,40),('jog','16_35',5,None,18,26),('kos','16_45',4,None,16,24)):
    print(ad); q,k=al(kl,a,z); Q,P,v,T=dongu(q,k,mn,mx); koy(ad,Q,P,True,hiz=v,adim=v*T); bilgi[ad]=[v,v*T]
# depar: koşu kaydının genliği büyütülür (ortalama poza göre)
q,k=KL['kos']['q'].copy(),KL['kos']['k'].copy(); 
for i in range(NB):
    r=R.from_quat(q[:,i]); o=r.mean(); g={'Leg':1.24,'Shin':1.16,'Arm':1.25,'Foot':1.1}.get(h.ad[i][1:],1.0); q[:,i]=(o*R.from_rotvec((o.inv()*r).as_rotvec()*g)).as_quat()
q=dondur(q,'Hips',[7,0,0]); k[:,1]*=1.0; k[:,1]=k[:,1].mean()+(k[:,1]-k[:,1].mean())*1.15; q=duz(q); y,X=yer(q,k); k[:,1]-=np.percentile(y,8); adim=bilgi['kos'][1]*1.27; koy('depar',q,k,True); bilgi['depar']=[7.6,adim]
# geri ve yan koşu
for ad,a,z,mn,mx in (('geri',0,0,0,0),):
    q,k=KL['jog']['q'][::-1].copy(),KL['jog']['k'][::-1].copy(); q=dondur(q,'Hips',[-9,0,0]); _,X=yer(q,k); s=int(np.argmax(X[:,K['LFoot'],2])); koy('geri',np.roll(q,-s,0),np.roll(k,-s,0),True); bilgi['geri']=[2.6,bilgi['jog'][1]*.8]
def yan(isaret):
    N=30;q0,k0=bekleq.copy(),beklek.copy(); q=np.repeat(q0[:1],N,0);k=np.repeat(k0[:1],N,0); t=np.arange(N)/N*2*np.pi; 
    ac=np.sin(t)*13
    for i in range(N):
        a=9+7*np.sin(t[i]); kl=lambda f:max(0,np.sin(t[i]+f))*22
        for s,sg,f in (('L',1,0),('R',-1,np.pi)): q[i:i+1]=dondur(dondur(q[i:i+1],s+'Leg',[-kl(f)*.8-8,0,sg*a]),s+'Shin',[kl(f)*1.6+14,0,0])
    y,_=yer(q,k); k[:,1]-=y; k[:,1]=k[:,1]*.6+k[:,1].mean()*.4; return q,k
# bekleme: duruş kaydının sonu + nefes
q,k=al('16_57',56,67); N=60; o=q[-3:-2]; bekleq=np.repeat(o,N,0); beklek=np.repeat(k[-3:-2],N,0)*[0,1,0]; t=np.arange(N)/N*2*np.pi
for i in range(N):
    n=np.sin(t[i]); b=bekleq[i:i+1]; b=dondur(b,'Hips',[3,1.5*np.sin(t[i]),1.2*n]); b=dondur(b,'Chest',[1.6*n,0,-.8*n]); b=dondur(b,'Head',[-1.2*n,4*np.sin(t[i]+1),0])
    for s,sg in (('L',1),('R',-1)): b=dondur(dondur(dondur(b,s+'Leg',[-11-1.5*n,0,3*sg]),s+'Shin',[19+2*n,0,0]),s+'Fore',[-14-4*n,0,0])
    bekleq[i:i+1]=b
y,_=yer(bekleq,beklek); beklek[:,1]-=y; koy('bekle',bekleq,beklek,True)
q,k=yan(1); koy('yan',q,k,True); bilgi['yan']=[2.4,1.5]
# kaleci bekleyişi: çökük, kollar açık
q=bekleq.copy();k=beklek.copy()
for s,sg in (('L',1),('R',-1)): q=dondur(dondur(dondur(q,s+'Leg',[-26,0,9*sg]),s+'Shin',[34,0,0]),s+'Foot',[-8,0,0]); q=dondur(q,s+'Arm',[-22,0,26*sg]); q=dondur(q,s+'Fore',[-38,0,0])
q=dondur(q,'Hips',[14,0,0]); q=dondur(q,'Head',[-14,0,0]); y,_=yer(q,k); k[:,1]-=y; koy('kl_bekle',q,k,True)
# vuruşlar: temas anı = vuran ayağın en hızlı olduğu an
def vurus(ad,kl,a,z,once,sonra,ayak='R'):
    q,k=al(kl,a,z); _,X=yer(q,k); f=X[:,K[ayak+'Toe']]-X[:,0]*0; v=np.linalg.norm(np.diff(f,axis=0),axis=1); c=int(np.argmax(v)); s0=max(0,c-once); s1=min(len(q),c+sonra)
    d=X[min(c+3,len(X)-1),K[ayak+'Toe']]-X[c-3,K[ayak+'Toe']]; T=R.from_euler('y',-np.arctan2(d[0],d[2])); q=q[s0:s1].copy();k=T.apply(k[s0:s1]); q[:,0]=(T*R.from_quat(q[:,0])).as_quat()
    y,X=yer(q,k); k[:,1]-=np.percentile(y,10); t=c-s0; k[:,[0,2]]-=k[t,[0,2]]; k[:,[0,2]]*=.35; _,X=yer(q,k); print('  ',ad,kl,'temas',t,'/',len(q),'ayak',X[t,K[ayak+'Toe']].round(2),'hız %.1f'%(v[c]*30)); koy(ad,q,k,False,temas=t/FPS); bilgi[ad]=[t/FPS,len(q)/FPS]
    q2,k2=aynala(q,k); koy(ad+'_sol',q2,k2,False)
for a in ('10_01','10_02','10_03','10_05','10_06','11_01'):
    q,k=al(a); _,X=yer(q,k); v=np.linalg.norm(np.diff(X[:,K['RToe']],axis=0),axis=1)*30; vl=np.linalg.norm(np.diff(X[:,K['LToe']],axis=0),axis=1)*30; print(a,'sağ tepe %.1f @%d sol %.1f @%d'%(v.max(),v.argmax(),vl.max(),vl.argmax()))
vurus('sut','11_01',1,None,11,15); vurus('pas','10_03',1,None,8,11); vurus('orta','10_06',1,None,11,14)
# sıçrama / kafa
q,k=al('16_03',1); c=int(np.argmax(k[:,1])); s0=c-11;s1=c+13; q=q[s0:s1];k=k[s0:s1]*[0,1,0]; y,_=yer(q,k); g=min(y[0],y[-1]); k[:,1]-=g
w=np.exp(-((np.arange(len(q))-11)/3.)**2)
for i in range(len(q)): q[i:i+1]=dondur(dondur(q[i:i+1],'Chest',[-14+34*w[i] if i>6 else -6,0,0]),'Neck',[22*w[i],0,0])
koy('kafa',q,k); bilgi['kafa']=[11/FPS,len(q)/FPS]
# elle kurulan pozlar arası geçişler
def poz(taban,ek,y0=None,kok=(0,0,0)):
    q=taban[:1].copy()
    for a,e in ek.items(): q=dondur(q,a,e)
    return q
def dizi(ad,kareler,temas=None):
    Q=[];Kk=[]
    for (n,qa,ka),(m_,qb,kb) in zip(kareler[:-1],kareler[1:]):
        for i in range(m_-n): t=i/(m_-n); t=t*t*(3-2*t); Q.append(slerp(qa,qb,t)[0]); Kk.append(np.array(ka)*(1-t)+np.array(kb)*t)
    Q.append(kareler[-1][1][0]); Kk.append(np.array(kareler[-1][2],float)); koy(ad,np.array(Q),np.array(Kk)); bilgi[ad]=[temas/FPS if temas else 0,len(Q)/FPS]
B=bekleq[:1];KB=KL['kl_bekle']['q'][:1];yb=beklek[0,1];yk=KL['kl_bekle']['k'][0,1]
kay=poz(B,{'Hips':[-52,0,-14],'Spine':[24,0,6],'Chest':[16,0,0],'Head':[24,0,0],'RLeg':[-34,0,-6],'RShin':[-6,0,0],'LLeg':[-46,0,24],'LShin':[92,0,0],'LArm':[38,0,34],'LFore':[-10,0,0],'RArm':[-20,0,-52]})
dizi('kayma',[(0,B,(0,yb,0)),(6,kay,(0,.26,.1)),(19,kay,(0,.24,.1)),(27,poz(B,{'Hips':[18,0,0],'LLeg':[-70,0,0],'LShin':[86,0,0],'RShin':[62,0,0],'LArm':[20,0,10]}),(0,.62,0)),(34,B,(0,yb,0))],8)
# plonjon (sola = +x); sağ aynalanır
hz=poz(KB,{'Hips':[0,0,-20],'LLeg':[-18,0,0],'LShin':[26,0,0],'LArm':[-30,0,30],'RArm':[-40,0,0]})
uc=poz(B,{'Hips':[0,0,-78],'Chest':[-6,0,-8],'LArm':[-24,10,104],'RArm':[-50,-20,-86],'LFore':[8,0,0],'RFore':[6,0,0],'LLeg':[4,0,-4],'LShin':[-6,0,0],'RLeg':[-34,0,-14],'RShin':[46,0,0],'Head':[0,0,16]})
yt=poz(uc,{'Hips':[0,0,-8],'RLeg':[-20,0,0],'LArm':[-20,0,-10]})
dizi('plonjon',[(0,KB,(0,yk,0)),(4,hz,(.12,yk-.12,.05)),(11,uc,(1.15,.92,.05)),(17,yt,(1.75,.24,.05)),(30,yt,(1.95,.2,.05)),(42,poz(KB,{'Hips':[10,0,-25],'RLeg':[-30,0,0],'RShin':[50,0,0]}),(1.95,.55,0)),(50,KB,(1.95,yk,0))],10)
q2,k2=aynala(KL['plonjon']['q'],KL['plonjon']['k']); koy('plonjon_sag',q2,k2)
tt=poz(KB,{'LArm':[-72,-18,-22],'RArm':[-72,18,22],'LFore':[-30,0,0],'RFore':[-30,0,0]}); sar=poz(B,{'LArm':[-34,-30,-14],'RArm':[-34,30,14],'LFore':[-92,-34,0],'RFore':[-92,34,0]})
dizi('tut',[(0,KB,(0,yk,0)),(5,tt,(0,yk-.03,0)),(9,tt,(0,yk-.05,0)),(17,sar,(0,yb,0)),(24,sar,(0,yb,0))],5)
bs=poz(B,{'Chest':[-16,0,0],'LArm':[-150,0,-34],'RArm':[-150,0,34],'LFore':[-62,0,0],'RFore':[-62,0,0]}); at=poz(B,{'Hips':[8,0,0],'Chest':[22,0,0],'LArm':[-108,0,-30],'RArm':[-108,0,30],'LFore':[-12,0,0],'RFore':[-12,0,0]})
dizi('tac',[(0,B,(0,yb,0)),(12,bs,(0,yb,0)),(20,bs,(0,yb,0)),(26,at,(0,yb,.08)),(38,B,(0,yb,0))],25)
dizi('dusme',[(0,B,(0,yb,0)),(8,poz(B,{'Hips':[46,0,10],'LArm':[-70,0,10],'RArm':[-80,0,-10],'LShin':[60,0,0],'RShin':[40,0,0]}),(0,.55,.3)),(14,poz(B,{'Hips':[84,0,8],'Chest':[-14,0,0],'LArm':[-118,0,14],'RArm':[-124,0,-10],'LFore':[-34,0,0],'RFore':[-30,0,0],'LShin':[24,0,0],'Head':[-16,0,0]}),(0,.17,.5)),(36,poz(B,{'Hips':[84,0,4],'Chest':[-16,0,0],'LArm':[-110,0,14],'RArm':[-120,0,-10],'LFore':[-50,0,0],'RFore':[-40,0,0],'LShin':[34,0,0]}),(0,.17,.5)),(50,poz(B,{'Hips':[24,0,0],'LLeg':[-76,0,0],'LShin':[90,0,0],'RShin':[70,0,0]}),(0,.6,.3)),(60,B,(0,yb,.3))])
# sevinç: koşarken kollar açık + yerinde yumruk
q=KL['jog']['q'].copy()
for s,sg in (('L',1),('R',-1)):
    i=K[s+'Arm']; G=genel(q); hed=R.from_euler('XYZ',[0,0,(38)*sg],degrees=True); q[:,i]=(G[h.ust[i]].inv()*hed).as_quat(); q[:,K[s+'Fore']]=R.from_euler('XYZ',[-10,0,14*sg],degrees=True).as_quat()
koy('sevinc_kos',dondur(q,'Head',[-12,0,0]),KL['jog']['k'],True)
q,k=al('13_39',1); c=int(np.argmax(k[:,1])); q,k=q[c-14:c+15],k[c-14:c+15]*[0,1,0]; y,_=yer(q,k); k[:,1]-=min(y[0],y[-1]); koy('sevinc',q,k)
json.dump(bilgi,open(D+'hareket.json','w'),indent=1); print(json.dumps(bilgi))
np.save(D+'klip.npy',KL,allow_pickle=True)
# ---------------- GLB
buf=bytearray(); BV=[];AC=[]
def acc(a,tip,ct,hd=None,mm=False):
    a=np.ascontiguousarray(a); 
    while len(buf)%4: buf.append(0)
    BV.append(dict(buffer=0,byteOffset=len(buf),byteLength=a.nbytes,**({'target':hd} if hd else {}))); buf.extend(a.tobytes()); d=dict(bufferView=len(BV)-1,componentType=ct,count=len(a),type=tip)
    if mm: x=a.reshape(len(a),-1); d['min']=x.min(0).tolist(); d['max']=x.max(0).tolist()
    AC.append(d); return len(AC)-1
nodes=[{'name':'Futbolcu','children':[]}]; 
for i,a in enumerate(h.ad): p=h.ust[i]; nodes.append({'name':a,'translation':(h.JP[i]-(h.JP[p] if p>=0 else 0)).tolist(),'children':[]})
for i in range(NB): (nodes[1+h.ust[i]] if h.ust[i]>=0 else nodes[0])['children'].append(1+i)
for n in nodes:
    if not n['children']: del n['children']
ibm=np.tile(np.eye(4,dtype=np.float32),(NB,1,1)); ibm[:,3,:3]=-h.JP; skin={'joints':list(range(1,NB+1)),'inverseBindMatrices':acc(ibm.reshape(NB,16),'MAT4',5126),'skeleton':1}
mats=[{'name':n,'doubleSided':n in('forma',),'pbrMetallicRoughness':{'baseColorFactor':[.8,.8,.8,1],'metallicFactor':0,'roughnessFactor':.8}} for n in('ten','forma','goz','sac')]; meshes=[]
def prim(ps,mt):
    P=np.vstack([p['P'] for p in ps]).astype(np.float32);N=np.vstack([p['N'] for p in ps]).astype(np.float32);U=np.vstack([p['UV'] for p in ps]).astype(np.float32).copy(); C=np.vstack([p['M'] for p in ps]).astype(np.float32); W=np.vstack([p['W'] for p in ps]); T=[];o=0
    if mt==0: U[:,1]=1-U[:,1]
    for p in ps: T.append(p['T']+o); o+=len(p['P'])
    T=np.vstack(T).astype(np.uint32); ix=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,ix,1); w=(w/w.sum(1,keepdims=True)).astype(np.float32); C[:,3]=1
    return dict(attributes=dict(POSITION=acc(P,'VEC3',5126,34962,True),NORMAL=acc(N,'VEC3',5126,34962),TEXCOORD_0=acc(U,'VEC2',5126,34962),COLOR_0=acc(C,'VEC4',5126,34962),JOINTS_0=acc(ix.astype(np.uint8),'VEC4',5121,34962),WEIGHTS_0=acc(w,'VEC4',5126,34962)),indices=acc(T.ravel(),'SCALAR',5125,34963),material=mt)
pp={}; 
for p in m['parca']: pp.setdefault(p['ad'],[]).append(p)
for ad,pr in (('govde',[prim(pp['ten'],0),prim(pp['forma']+pp['sort']+pp['tozluk']+pp['krampon'],1),prim(pp['goz'],2)]),('sac0',[prim(pp['sac0'],3)]),('sac1',[prim(pp['sac1'],3)]),('sac2',[prim(pp['sac2'],3)])):
    meshes.append({'name':ad,'primitives':pr}); nodes.append({'name':ad,'mesh':len(meshes)-1,'skin':0}); nodes[0]['children'].append(len(nodes)-1)
an=[]
for ad,c in KL.items():
    q,k=c['q'],c['k']
    if c['d']: q=np.vstack([q,q[:1]*np.sign((q[:1]*q[-1:]).sum(-1,keepdims=True))]);k=np.vstack([k,k[:1]])
    L=(len(q)-1)/FPS if not(c['d'] and ad!='bekle' and ad!='kl_bekle') else 1.0
    t=acc(np.linspace(0,L,len(q),dtype=np.float32),'SCALAR',5126,None,True); S=[];Ch=[]
    for i in range(NB): S.append({'input':t,'output':acc(q[:,i].astype(np.float32),'VEC4',5126)}); Ch.append({'sampler':len(S)-1,'target':{'node':1+i,'path':'rotation'}})
    S.append({'input':t,'output':acc(k.astype(np.float32),'VEC3',5126)}); Ch.append({'sampler':len(S)-1,'target':{'node':1,'path':'translation'}}); an.append({'name':ad+('-loop' if c['d'] else ''),'samplers':S,'channels':Ch})
js=json.dumps(dict(asset={'version':'2.0'},scene=0,scenes=[{'nodes':[0]}],nodes=nodes,meshes=meshes,skins=[skin],materials=mats,animations=an,accessors=AC,bufferViews=BV,buffers=[{'byteLength':len(buf)}])).encode(); js+=b' '*(-len(js)%4); buf+=b'\0'*(-len(buf)%4)
open(D+'futbolcu.glb','wb').write(struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+bytes(buf)); print('GLB',len(js)+len(buf))
