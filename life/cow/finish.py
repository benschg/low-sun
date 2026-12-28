# puts mesh, weights, plain mesh and movements into the file of the game: python finish.py low.npz outfolder
import sys,os,heapq,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from parts import *
from bones import names,head as BH
import anim,pack
from scipy.spatial import cKDTree
z=np.load(sys.argv[1]);P,F,UV,lab,weld,AP,W0,ns=z['P'],z['F'].copy(),z['uv'],z['lab'],z['weld'],z['AP'],z['W'],int(z['nskin']);part={r[0]:(int(r[1]),int(r[2]),int(r[3])) for r in z['parts']};N_={n:i for i,n in enumerate(names)}
A=P[F];FN=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);VN=np.zeros_like(AP)
for c in range(3):np.add.at(VN,weld[F[:,c]],FN)
W=np.zeros((len(AP),len(names)));W[:ns]=W0
for k,(a,n,j) in part.items():
    b=k.replace('_m','');s=slice(a,a+n);p=AP[s]
    if b in('horn','eye','lash'):W[s,N_['head']]=1
    elif b in('ear_f','ear_b','earhair'):
        sd='L' if k.endswith('_m') else 'R';q=p*([-1,1,1] if sd=='L' else [1,1,1])-EAR0;t=np.clip((q@ES+.02)/.06,0,1);t=t*t*(3-2*t);W[s,N_['ear'+sd]]=t;W[s,N_['head']]=1-t
    elif b in('bell_out','bell_in','bell_ring','clapper'):W[s,N_['bell']]=1
    else:
        d,i=cKDTree(AP[:ns]).query(p,8);w=1/(d+.004);w/=w.sum(1)[:,None];W[s]=(W0[i]*w[:,:,None]).sum(1)
        if b=='buckle':W[s]=W[s].mean(0)
        if b=='collar': # the strap follows the neck only, not jaw or shoulder
            m=np.zeros(len(names));m[[N_[x] for x in('neck1','neck2','neck3','head','chest')]]=1;W[s]*=m;W[s]/=W[s].sum(1)[:,None]
    if b in('lash','earhair','tassel'):VN[s]=tuftnormal(k,p)
# skin close to the ear root goes with the ear a little
for sd,m in(('R',[1,1,1]),('L',[-1,1,1])):q=AP[:ns]*m-EAR0;t=np.exp(-((q@q.T.T if False else (q**2).sum(1))/.045**2))*np.clip((q@ES+.01)/.05,0,1);W[:ns]*=(1-t)[:,None];W[:ns,N_['ear'+sd]]+=t
VN/=np.linalg.norm(VN,axis=1)[:,None]+1e-12
o=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,o,1);w[w<.012]=0;w/=w.sum(1)[:,None]
# the plain mesh: half-edge collapses, so that it uses the points of the full one; along the edges of sheets only along the edge
def plain(F,want,keep):
    pos=AP;F=[list(map(int,f)) for f in F];wd=weld;alive=[True]*len(F);vf={}
    for i,f in enumerate(F):
        for c in f:vf.setdefault(int(wd[c]),set()).add(i)
    Q=np.zeros((len(AP),4,4))
    for i,f in enumerate(F):
        a,b,c=(pos[wd[x]] for x in f);n=np.cross(b-a,c-a);l=np.linalg.norm(n)
        if l<1e-12:continue
        n/=l;q=np.r_[n,-n@a];K=np.outer(q,q)*l*.5
        for x in f:Q[wd[x]]+=K
    def wedges(v):return {c for i in vf[v] for c in F[i] if wd[c]==v}
    def cost(v,u):
        """moving v onto u; None if not allowed"""
        E=vf[v]&vf[u]
        if not E or len(E)>2:return None
        m={}
        for i in E:
            a=[c for c in F[i] if wd[c]==v][0];b=[c for c in F[i] if wd[c]==u][0]
            if m.get(a,b)!=b:return None
            m[a]=b
        if set(m)!=wedges(v):return None
        if len(E)==1:return None
        nv={int(wd[c]) for i in vf[v] for c in F[i]};nu={int(wd[c]) for i in vf[u] for c in F[i]}
        if len((nv&nu)-{v,u})!=2:return None
        for i in vf[v]-E:
            a=[pos[wd[c]] for c in F[i]];b=[pos[u] if wd[c]==v else pos[wd[c]] for c in F[i]];n0=np.cross(a[1]-a[0],a[2]-a[0]);n1=np.cross(b[1]-b[0],b[2]-b[0]);l0,l1=np.linalg.norm(n0),np.linalg.norm(n1)
            if l1<1e-10 or n0@n1<.25*l0*l1:return None
            e=[np.linalg.norm(b[1]-b[0]),np.linalg.norm(b[2]-b[1]),np.linalg.norm(b[0]-b[2])]
            if l1<.05*max(e)**2:return None
        x=np.r_[pos[u],1];d=np.linalg.norm(pos[u]-pos[v]);return (x@(Q[v]+Q[u])@x+1e-9*d)*keep[v],m
    H=[];stamp={v:0 for v in vf}
    def push(v):
        nb={int(wd[c]) for i in vf[v] for c in F[i]}-{v}
        for u in nb:
            r=cost(v,u)
            if r:heapq.heappush(H,(r[0],v,u,stamp[v],stamp[u]))
    for v in list(vf):push(v)
    n=len(F)
    while n>want and H:
        c,v,u,a,b=heapq.heappop(H)
        if stamp.get(v,-1)!=a or stamp.get(u,-1)!=b:continue
        r=cost(v,u)
        if not r:continue
        m=r[1]
        for i in list(vf[v]):
            if i in vf[u]:
                for c_ in F[i]:vf[int(wd[c_])].discard(i) if int(wd[c_]) in vf else None
                alive[i]=False;n-=1
            else:F[i]=[m.get(c_,c_) for c_ in F[i]];vf[u].add(i)
        del vf[v];del stamp[v];Q[u]+=Q[v];nb={int(wd[c_]) for i in vf[u] for c_ in F[i]}
        for x in nb:stamp[x]=stamp.get(x,0)+1
        for x in nb:push(x)
    return np.array([f for f,a_ in zip(F,alive) if a_])
keep=np.ones(len(AP));keep[:ns][(AP[:ns,1]>.95)]=3.;keep[:ns][AP[:ns,2]<.1]=2;
for k,(a_,n_,j_) in part.items():
    if k[:4]=='ear_':keep[a_:a_+n_]=60. # thin leaves would shrink to splinters
tuft=np.isin(lab,[v[2] for k,v in part.items() if k.replace('_m','') in('lash','earhair','tassel')]);inner=np.isin(lab,[v[2] for k,v in part.items() if k in('clapper','buckle')]);tas=np.where(lab==part['tassel'][2])[0];n1=len(tas)//2;pick=np.r_[tas[:n1][::4],tas[n1:][::4]]
low=np.concatenate([plain(F[~tuft&~inner],3500-len(pick),keep),F[pick]])
C=anim.clips();ok=pack.write(sys.argv[2],'cow',P,VN[weld],np.stack([UV[:,0],1-UV[:,1]],1),o[weld],w[weld],[F,low],C,names,[.35,1.19,1.70])
# feet on the ground must not slide
h,v,ix,cl=pack.read(sys.argv[2]+'/cow.json')
for c in('walk','trot'):
    q=h['clips'][c];X=np.array([pack.posed(v,cl[q['first']+i]) for i in range(q['n'])]);sp=q['stride']*q['fps']/q['n']
    for b in('hoofR','hoofL','footR','footL'):
        i=np.where((v['b'][:,0]==names.index(b))&(v['p'][:,2]<.006))[0];V=(np.roll(X[:,i],-1,0)-X[:,i])*q['fps'];g=(X[:,i,2]<.004)&(np.roll(X[:,i,2],-1,0)<.004);s=V[g];print('  ',c,b,'on the ground %.0f%% of the time, slides at most %.3f m/s against %.2f m/s, lowest %.1f mm'%(100*g.any(1).mean(),np.abs(s+[0,sp,0]).max() if len(s) else -1,sp,X[:,i,2].min()*1000))
sys.exit(not ok)
