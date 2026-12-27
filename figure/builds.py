# The three bodies: strong is the scan as it is. slim and heavy are the scan with what sets a lean and a fat man apart from a trained one, taken from the free shapes of MakeHuman (rider/body.mjs, builds ref, slim, heavy: same points, same joints) and laid on softly. Same points for all.
# blender ... -P builds.py -- <folder with body_ref, body_slim, body_heavy .json/.bin>    WORK/rest_body.npz -> WORK/body_<build>.npz (P T Wg)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json
from mathutils.kdtree import KDTree
d=f.args()[0]
def lib(n):
    h=json.load(open(f'{d}/{n}.json'));b=open(f'{d}/{n}.bin','rb').read();t={'f32':np.float32,'u32':np.uint32,'u8':np.uint8};return {k:np.frombuffer(b[v['off']:v['off']+v['len']],t[v['type']]) for k,v in h.items() if k!='meta'}
S=f.load('rest_body');P=S['P1'];q=S['L1'];T=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);W=S['Wg'];r=f.Around(len(P),T,False);R=lib('body_ref');RP=R['P'].reshape(-1,3).astype(float);RT=R['T'].reshape(-1,3).astype(int);bi=R['bi'].reshape(-1,4)
# limbs hear only limbs: 0 trunk and head, 1 left arm, 2 right arm, 3 left leg, 4 right leg
def part(n):return (1 if n.endswith('_l') else 2) if any(s in n for s in('arm','hand','index','middle','ring','pinky','thumb')) else (3 if n.endswith('_l') else 4) if any(s in n for s in('thigh','calf','foot','ball')) else 0
bp=np.array([part(n) for n in f.BONES]);rp=bp[bi[:,0]];share=np.stack([W[:,bp==k].sum(1) for k in range(5)],1)
sm=lambda A,k:r.smooth(A,k)
for b in('strong','slim','heavy'):
    if b=='strong':X=P.copy()
    else:
        B=lib('body_'+b)['P'].reshape(-1,3).astype(float);Dl=B-RP;D=np.zeros_like(P);wt=np.zeros(len(P))
        for k in range(5):
            i=np.where(rp==k)[0];kd=KDTree(len(i));[kd.insert(RP[j],n) for n,j in enumerate(i)];kd.balance()
            for v in np.where(share[:,k]>.02)[0]:
                l=kd.find_n(P[v],24);g=np.array([x[2] for x in l]);s=max(g[5],.018);w=np.exp(-(g/s)**2/2)+1e-9;D[v]+=share[v,k]*(w[:,None]*Dl[i[[x[1] for x in l]]]).sum(0)/w.sum();wt[v]+=share[v,k]
        D/=np.maximum(wt,1e-6)[:,None];D=sm(D,30)
        # fat lies over the muscles and evens them out: the relief of the scan goes in part, its shape stays. lean: a little of the bulk between the furrows goes
        base=P.copy();k=.80 if b=='heavy' else .25;soft=sm(P,60);N=f.normals(P,T);h=((P-soft)*N).sum(1);keep=1-k*(1-W[:,[f.bone(n) for n in('hand_l','hand_r','head','foot_l','foot_r','ball_l','ball_r')]].sum(1).clip(0,1));keep*=1
        # what smoothing takes off every limb evenly is given back: only the ups and downs go
        hb=sm(h,200);base=P+N*((h-hb)*(keep-1))[:,None];X=base+D
    f.save('body_'+b,P=X,T=T,Wg=W)
    def tube(z,w=.012):
        m=(np.abs(X[:,2]-z)<w)&(share[:,0]>.5);return X[m]
    print(b,' '.join(f'{z:.2f}: {np.ptp(tube(z)[:,0]):.3f} x {np.ptp(tube(z)[:,1]):.3f}' for z in(.95,1.05,1.15,1.25,1.35)))
