"""CMU hareket kaydı (BVH) okuma ve futbolcu iskeletine aktarma (yazan: Claude)"""
import numpy as np, subprocess
from scipy.spatial.transform import Rotation as R
SRC='/home/claude/arac/cmu'
MAP={'Hips':('Hips','Spine'),'Spine':('LowerBack','Spine1'),'Chest':('Spine1','Neck1'),'Neck':('Neck1','Head'),'Head':('Head',None)}
for s,l in (('L','Left'),('R','Right')):
    MAP.update({s+'Clav':(l+'Shoulder',l+'Arm'),s+'Arm':(l+'Arm',l+'ForeArm'),s+'Fore':(l+'ForeArm',l+'Hand'),s+'Hand':(l+'Hand',l+'HandIndex1'),s+'Leg':(l+'UpLeg',l+'Leg'),s+'Shin':(l+'Leg',l+'Foot'),s+'Foot':(l+'Foot',l+'ToeBase'),s+'Toe':(l+'ToeBase',None)})
def oku(ad):
    p='data/%03d/%s.bvh'%(int(ad.split('_')[0]),ad); t=subprocess.check_output(['git','-C',SRC,'show','HEAD:'+p]).decode().split('\n')
    J=[];st=[];i=0;end=False
    while not t[i].startswith('MOTION'):
        w=t[i].split(); i+=1
        if not w: continue
        if w[0] in('ROOT','JOINT'): J.append(dict(ad=w[1],p=st[-1] if st else -1,o=None,k=[])); cur=len(J)-1
        elif w[0]=='End': end=True
        elif w[0]=='{': st.append(cur if not end else -9)
        elif w[0]=='}': 
            st.pop(); end=False
        elif w[0]=='OFFSET' and not end: J[cur]['o']=np.array([float(x) for x in w[1:]])
        elif w[0]=='CHANNELS': J[cur]['k']=w[2:]
    n=int(t[i+1].split()[1]); ft=float(t[i+2].split()[2]); D=np.array([[float(x) for x in l.split()] for l in t[i+3:i+3+n] if l.strip()])
    ix={j['ad']:a for a,j in enumerate(J)}; G=[None]*len(J); P=[None]*len(J); c=0
    for a,j in enumerate(J):
        k=j['k']; pos=np.zeros((len(D),3))+j['o']; e=[];o=''
        for q in k:
            if q.endswith('position'): pos[:,'XYZ'.index(q[0])]=D[:,c]+(0)
            else: o+=q[0]; e.append(D[:,c])
            c+=1
        L=R.from_euler(o,np.array(e).T,degrees=True) if e else R.identity(len(D))
        if j['p']<0: G[a]=L;P[a]=pos
        else: G[a]=G[j['p']]*L; P[a]=P[j['p']]+G[j['p']].apply(j['o'] if len(k)<6 else pos)
    rest=[None]*len(J)
    for a,j in enumerate(J): rest[a]=j['o']*(0 if j['p']<0 else 1)+(rest[j['p']] if j['p']>=0 else 0)
    return dict(ix=ix,G=G,P=P,rest=rest,fps=1/ft,n=len(D))
def hizala(a,b):
    a=a/np.linalg.norm(a);b=b/np.linalg.norm(b);v=np.cross(a,b);c=a@b
    return R.identity() if np.linalg.norm(v)<1e-8 else R.from_rotvec(v/np.linalg.norm(v)*np.arccos(np.clip(c,-1,1)))
class Hedef:
    def __init__(s,m): 
        s.ad=m['ad'];s.ust=m['ust'];s.JP=m['JP'];s.k={a:i for i,a in enumerate(s.ad)};s.son=m['son']
        s.cocuk={'Hips':'Spine','Spine':'Chest','Chest':'Neck','Neck':'Head'}
        for t in 'LR': s.cocuk.update({t+'Clav':t+'Arm',t+'Arm':t+'Fore',t+'Fore':t+'Hand',t+'Leg':t+'Shin',t+'Shin':t+'Foot',t+'Foot':t+'Toe'})
        s.bacak=np.linalg.norm(s.JP[s.k['LLeg']]-s.JP[s.k['LShin']])+np.linalg.norm(s.JP[s.k['LShin']]-s.JP[s.k['LFoot']])
    def aktar(s,b,a=0,z=None,fps=30):
        """dönüş: Q (kare,kemik) genel dönüş [Rotation dizisi], kök konumu (m)"""
        z=z or b['n']; f=np.arange(a,z,b['fps']/fps); f0=np.clip(np.round(f).astype(int),0,b['n']-1); ix=b['ix']
        kr=b['rest']; olc=s.bacak/(np.linalg.norm(kr[ix['LeftUpLeg']]-kr[ix['LeftLeg']])+np.linalg.norm(kr[ix['LeftLeg']]-kr[ix['LeftFoot']]))
        Q=[]
        for x in s.ad:
            j,c=MAP[x]; A=R.identity()
            if x in s.cocuk and x not in('Hips','Spine','Chest','Neck','LFoot','RFoot') and c in ix: A=hizala(s.JP[s.k[s.cocuk[x]]]-s.JP[s.k[x]],kr[ix[c]]-kr[ix[j]])
            if x[1:]=='Hand': A=hizala(s.son[x[0]]-s.JP[s.k[x]],np.array([1. if x[0]=='L' else -1.,0,0]))
            Q.append((b['G'][ix[j]][f0]*A))
        kok=b['P'][ix['Hips']][f0]*olc
        return Q,kok
    def ileri(s,Q,kok):
        """genel eklem konumları (kare,kemik,3)"""
        n=len(kok);P=np.zeros((n,len(s.ad),3)); P[:,0]=kok
        for i in range(1,len(s.ad)): p=s.ust[i]; P[:,i]=P[:,p]+Q[p].apply(s.JP[i]-s.JP[p])
        return P
    def yerel(s,Q): return [Q[i] if s.ust[i]<0 else Q[s.ust[i]].inv()*Q[i] for i in range(len(s.ad))]
