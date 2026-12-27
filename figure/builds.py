# The three bodies, all from the scan. strong: its own muscles, each made thicker along the form it has. slim and heavy: the scan with what sets a lean and a fat man apart from a trained one, taken from the free shapes of MakeHuman (rider/body.mjs, builds ref, slim, heavy: same points, same joints) and laid on softly. Same points for all.
# blender ... -P builds.py -- <folder with body_ref, body_slim, body_heavy .json/.bin>    WORK/rest_body.npz -> WORK/body_<build>.npz (P T Wg)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json
from mathutils.kdtree import KDTree
SRC=f.args()[0]
def lib(n):
    h=json.load(open(f'{SRC}/{n}.json'));b=open(f'{SRC}/{n}.bin','rb').read();t={'f32':np.float32,'u32':np.uint32,'u8':np.uint8};return {k:np.frombuffer(b[v['off']:v['off']+v['len']],t[v['type']]) for k,v in h.items() if k!='meta'}
S=f.load('rest_body');P=S['P1'];q=S['L1'];T=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);W=S['Wg'];r=f.Around(len(P),T,False);R=lib('body_ref');RP=R['P'].reshape(-1,3).astype(float);RT=R['T'].reshape(-1,3).astype(int);bi=R['bi'].reshape(-1,4)
# limbs hear only limbs: 0 trunk and head, 1 left arm, 2 right arm, 3 left leg, 4 right leg
def part(n):return (1 if n.endswith('_l') else 2) if any(s in n for s in('arm','hand','index','middle','ring','pinky','thumb')) else (3 if n.endswith('_l') else 4) if any(s in n for s in('thigh','calf','foot','ball')) else 0
bp=np.array([part(n) for n in f.BONES]);rp=bp[bi[:,0]];share=np.stack([W[:,bp==k].sum(1) for k in range(5)],1)
sm=lambda A,k:r.smooth(A,k)
sst=f.sst;NM=f.BONES;has=lambda *q:W[:,[i for i,n in enumerate(NM) if any(x in n for x in q)]].sum(1)
hand,foot,skull=has('hand','index','middle','ring','pinky','thumb'),has('foot','ball'),W[:,f.bone('head')];z0=P[:,2];still=np.clip(hand+foot+skull,0,1)
# ---------- the long way down a limb (0 at its first joint, 1 at the second, 2 at the third) and the middle line it is thickened about
LIMB=[]
for s,x in(('_l',1),('_r',-1)):
    for a,b_,c,keys in(('upperarm','lowerarm','hand',('arm','hand','index','middle','ring','pinky','thumb')),('thigh','calf','foot',('thigh','calf','foot','ball'))):
        A,B_,C=(f.JOINT[n+s] for n in(a,b_,c));u=B_-A;v=C-B_;own=W[:,[i for i,n in enumerate(NM) if n.endswith(s) and any(q in n for q in keys)]].sum(1);t1=((P-A)@u)/(u@u);t2=((P-B_)@v)/(v@v);k=sst(-.3,.3,(t1-1)*.5+t2*.5);t=(1-k)*np.minimum(t1,1.3)+k*(1+np.maximum(t2,-.3));tt=np.linspace(-.3,2.1,72);mid=np.zeros((72,3))
        for i,q in enumerate(tt):w=np.exp(-((t-q)/.05)**2)*np.clip(own*2-1,0,1)+1e-12;mid[i]=(P*w[:,None]).sum(0)/w.sum()
        # above the joint the limb has no ring of its own: the line runs on straight there
        i0=np.searchsorted(tt,.30 if a=='upperarm' else .35);d=mid[i0+6]-mid[i0];mid[:i0]=mid[i0]+(tt[:i0]-tt[i0])[:,None]*d/(tt[i0+6]-tt[i0])
        for _ in range(8):mid[1:-1]=(mid[:-2]+2*mid[1:-1]+mid[2:])/4
        LIMB.append((a,own,t,tt,mid))
def thick(X,limb,at,by):                                            # by: how many times as thick, at these places down the limb
    D=np.zeros_like(X)
    for a,own,t,tt,mid in LIMB:
        if a!=limb:continue
        w=own>1e-4;m=[np.interp(t,tt,mid[:,k]) for k in range(3)];g=np.stack([np.interp(t,tt,np.gradient(mid[:,k],tt)) for k in range(3)],1);C=np.stack(m,1);u=f.unit(g);R=P-C;R-=u*(R*u).sum(1)[:,None];q=np.interp(t,at,by)-1;D+=R*(q*own)[:,None]*w[:,None]
    return X+sm(D,14)
def trunk(X,z,wide=None,front=None,back=None):                      # the trunk, by height: how many times as wide, as deep in front of its middle and behind it
    w=share[:,0]*(1-skull);D=np.zeros_like(X);yc=np.interp(z0,[.93,1.15,1.35,1.49],[-.028,-.035,-.030,-.018]);dy=P[:,1]-yc
    if wide:D[:,0]=P[:,0]*(np.interp(z0,z,wide)-1)
    if front:D[:,1]+=np.where(dy<0,dy*(np.interp(z0,z,front)-1),0)
    if back:D[:,1]+=np.where(dy>0,dy*(np.interp(z0,z,back)-1),0)
    return X+sm(D*w[:,None],16)
arms=share[:,1]+share[:,2];legs=share[:,3]+share[:,4]
def lump(X,at,r3,way):                                              # something soft under the skin, both sides
    D=np.zeros_like(X)
    for x in(1,-1):q=(P-np.array(at)*[x,1,1])/np.array(r3);g=np.exp(-(q**2).sum(1));D+=g[:,None]*np.array(way)*[x,1,1]
    return X+sm(D*(1-arms)[:,None],10)
def forms(X,k,n=60):                                                # ups and downs of the scan itself, k times as strong (below 0: weaker). what is long stays
    N=f.normals(P,T);h=((P-sm(P,n))*N).sum(1);return X+sm(N*((h-sm(h,200))*k*(1-still))[:,None],2)
def fat(b,k):                                                       # what a fat or lean man has more or less, k: how much of it, for each point
    B=lib('body_'+b)['P'].reshape(-1,3).astype(float);Dl=B-RP;D=np.zeros_like(P);wt=np.zeros(len(P))
    for q in range(5):
        i=np.where(rp==q)[0];kd=KDTree(len(i));[kd.insert(RP[j],n) for n,j in enumerate(i)];kd.balance()
        for v in np.where(share[:,q]>.02)[0]:
            l=kd.find_n(P[v],24);g=np.array([x[2] for x in l]);s=max(g[5],.018);w=np.exp(-(g/s)**2/2)+1e-9;D[v]+=share[v,q]*(w[:,None]*Dl[i[[x[1] for x in l]]]).sum(0)/w.sum();wt[v]+=share[v,q]
    return sm(D/np.maximum(wt,1e-6)[:,None]*np.asarray(k)[:,None],30)
for b in('strong','slim','heavy'):
    X=P.copy()
    if b=='strong':
        X=forms(X,.15+.22*np.clip(arms,0,1));X=thick(X,'upperarm',[-.3,.05,.22,.38,.56,.80,1,1.14,1.32,1.62,1.85,2.1],[1.10,1.20,1.22,1.18,1.22,1.10,1.04,1.15,1.19,1.08,1,1]);X=thick(X,'thigh',[-.3,.2,.5,.85,1,1.3,1.7,2],[.98,1.0,1.02,1.01,1,1.04,1.01,1])
        X=trunk(X,[.93,1.02,1.12,1.20,1.28,1.37,1.43,1.50,1.58],[.97,.95,.97,1.05,1.09,1.07,1.05,1.12,1.10],[.97,.93,.95,1.01,1.05,1.05,1.02,1.06,1.03],[.96,.95,1.0,1.06,1.09,1.09,1.06,1.10,1.10])
        X=lump(X,(.085,.030,1.435),(.05,.05,.035),(0,.002,.010))    # the muscle from neck to shoulder
    elif b=='slim':
        X=X+fat('slim',np.full(len(P),.9));X=forms(X,-.15);X=thick(X,'upperarm',[-.3,.1,.55,1,1.3,1.8,2.1],[.90,.86,.84,.92,.88,.97,1]);X=thick(X,'thigh',[-.3,.2,.6,1,1.3,2],[.93,.94,.95,.98,.95,1]);X=trunk(X,[.93,1.05,1.20,1.30,1.40,1.46,1.52,1.58],[.94,1.0,.97,.95,.93,.92,.92,.95],[1,1,.96,.94,.95,.94,.94,.96],[1,1,.96,.95,.95,.95,.95,.97])
    else:
        k=share[:,0]*np.interp(z0,[.93,1.05,1.18,1.30,1.40,1.50,1.60],[.66,.68,.62,.36,.12,.45,.7])+arms*.56+legs*.45;X=X+fat('heavy',k)
        g=sst(.86,.97,z0)*sst(1.34,1.10,z0)*sst(.02,-.09,P[:,1])*share[:,0];D=np.zeros_like(P);D[:,1]-=.050*sm(g,40);D[:,2]-=.016*sm(g*sst(1.10,.95,z0),40);X=X+D   # the belly hangs forward over the waistband
        X=thick(X,'upperarm',[-.3,.0,.14,.35,.6,.85,1,1.2,1.5,1.8,2.1],[.98,1.06,1.13,1.12,1.10,1.10,1.12,1.18,1.14,1.05,1]);X=trunk(X,[.88,.96,1.04,1.12,1.20,1.30,1.40],[1.0,1.05,1.14,1.12,1.03,.97,.96]);X=forms(X,-.88);X=lump(X,(.088,-.150,1.250),(.062,.08,.042),(.004,-.030,-.014));X=lump(X,(.165,.010,1.030),(.07,.09,.042),(.020,.006,-.004));X=lump(X,(.075,.10,1.24),(.07,.06,.06),(.003,.011,-.002));X=lump(X,(.085,.10,.900),(.075,.08,.075),(.004,.030,-.004))   # chest, hips above the belt, below the shoulder blades, seat
        w=sm(arms*(1-hand),6)[:,None];Y=sm(X,16);N=f.normals(X,T);X=X*(1-w)+(Y+N*np.clip(((sm(X,60)-sm(Y,60))*N).sum(1),0,.004)[:,None])*w      # round arms, without lumps
        w=sm((sst(1.38,1.43,z0)*sst(1.62,1.56,z0))[:,None],8);X=X*(1-w)+sm(X,14)*w;w=sm((share[:,0]*sst(1.44,1.36,z0))[:,None],8);X=X*(1-w)+sm(X,6)*w      # no strings on a fat neck
    f.save('body_'+b,P=X,T=T,Wg=W);c=np.cross(X[T[:,1]],X[T[:,2]]);kg=(X[T[:,0]]*c).sum()/6*1010
    def ring(a,q,w=.05):l=[l for l in LIMB if l[0]==a][0];m=(np.abs(l[2]-q)<w)&(l[1]>.6);C=X[m].mean(0);u=np.linalg.svd(X[m]-C)[2];i=[int(np.interp(q,l[3],range(72)))];d=f.unit(l[4][i[0]+1]-l[4][i[0]-1]);R=X[m]-C;R-=np.outer(R@d,d);return np.linalg.norm(R,axis=1).mean()*2*np.pi*100
    def tube(z,w=.012):m=(np.abs(X[:,2]-z)<w)&(share[:,0]>.5);return X[m]
    print(b,f'{kg:.1f} kg. round, cm: upper arm {ring("upperarm",.55):.0f}, forearm {ring("upperarm",1.28):.0f}, thigh {ring("thigh",.4):.0f}, calf {ring("thigh",1.3):.0f}. shoulders {np.ptp(X[(z0>1.30)&(z0<1.42)&(arms+share[:,0]>.9)&(np.abs(P[:,0])<.29)][:,0])*100:.0f} wide. trunk, wide x deep:',' '.join(f'{z:.2f}: {np.ptp(tube(z)[:,0])*100:.0f}x{np.ptp(tube(z)[:,1])*100:.0f}' for z in(.95,1.05,1.15,1.25,1.35)))
