# What the steps in this folder share. Runs inside Blender's Python (numpy, mathutils). Metres, z up, he looks along -y, his left is +x.
import sys,os,re,json,math,numpy as np
from mathutils.bvhtree import BVHTree
HERE=os.path.dirname(os.path.abspath(__file__));ROOT=os.path.join(HERE,'..','');WORK=os.environ.get('WORK','/tmp/figure')+'/'
os.makedirs(WORK,exist_ok=True)
args=lambda:sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
load=lambda n:dict(np.load(WORK+n+'.npz',allow_pickle=False))
def save(n,**k):np.savez(WORK+n+'.npz',**k)
unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12)
def sst(a,b,x):
    t=np.clip((np.asarray(x,float)-a)/(b-a),0,1);return t*t*(3-2*t)
# ---------- nets
def normals(P,T):
    c=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]);N=np.zeros_like(P)
    for k in range(3):np.add.at(N,T[:,k],c)
    return unit(N)
def edges(T):
    e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);u,i,c=np.unique(e,axis=0,return_inverse=True,return_counts=True);return u,i.reshape(3,-1).T,c   # edges, the three of each triangle, how many triangles on each
class Around:                                                       # mean over the neighbours of every point
    def __init__(s,n,T,rim_only=True):
        e,_,c=edges(T);s.n=n;s.rim=np.zeros(n,bool);b=e[c==1];s.rim[b.ravel()]=True;s.b=b;ok=np.ones(len(e),bool)
        if rim_only:ok=~(s.rim[e[:,0]]^s.rim[e[:,1]]);
        # inner points hear all their neighbours, points of a rim only those along the rim
        A=np.concatenate([e,e[:,::-1]]);keep=~s.rim[A[:,0]] if rim_only else np.ones(len(A),bool)
        if rim_only:A=np.concatenate([A[keep],b,b[:,::-1]])
        s.i,s.j=A[:,0],A[:,1];s.d=np.maximum(np.bincount(s.i,minlength=n),1)
    def mean(s,X):
        X=np.asarray(X,float);f=X.reshape(s.n,-1);o=np.stack([np.bincount(s.i,f[s.j,k],s.n) for k in range(f.shape[1])],1)/s.d[:,None];return o.reshape(X.shape)
    def smooth(s,X,it=10,k=.5,hold=None):
        X=np.asarray(X,float).copy()
        for _ in range(it):
            Y=X+k*(s.mean(X)-X)
            if hold is not None:Y[hold]=X[hold]
            X=Y
        return X
def loop(P,T,X=(),flat=()):
    # one step finer (Loop): P round, X: other lists that are rounded like P, flat: lists of (numbers for each corner: tri x 3 x k), halved only
    n=len(P);e,te,c=edges(T);m=len(e);r=Around(n,T);val=np.bincount(e.ravel(),minlength=n);out=[]
    opp=np.zeros((m,2),int);cnt=np.zeros(m,int)
    for k in range(3):
        E=te[:,k];o=T[:,(k+2)%3];first=np.zeros(m,bool)
        for t in range(len(T)):
            j=E[t]
            if cnt[j]<2:opp[j,cnt[j]]=o[t]
            cnt[j]+=1
    inner=c==2;b=np.where(val==3,3/16,3/(8*np.maximum(val,1)));lone=r.rim
    for A in (P,*X):
        A=np.asarray(A,float);M=r.mean(A);bb=np.where(lone,.25,b*val)[:,None];V=A*(1-bb)+M*bb
        E=.5*(A[e[:,0]]+A[e[:,1]]);E[inner]=.75*E[inner]+.125*(A[opp[inner,0]]+A[opp[inner,1]]);out.append(np.concatenate([V,E]))
    a,q,z=T.T;x,y,w=(te+n).T;T2=np.stack([np.stack([a,x,w],1),np.stack([x,q,y],1),np.stack([w,y,z],1),np.stack([x,y,w],1)],1).reshape(-1,3)
    fl=[]
    for f in flat:
        A,B,C=f[:,0],f[:,1],f[:,2];ab,bc,ca=(A+B)/2,(B+C)/2,(C+A)/2;fl.append(np.stack([np.stack([A,ab,ca],1),np.stack([ab,B,bc],1),np.stack([ca,bc,C],1),np.stack([ab,bc,ca],1)],1).reshape(-1,3,f.shape[2]))
    return out[0],T2,out[1:],fl
def bary(p,a,b,c):
    v0,v1,v2=b-a,c-a,p-a;d00=(v0*v0).sum(-1);d01=(v0*v1).sum(-1);d11=(v1*v1).sum(-1);d20=(v2*v0).sum(-1);d21=(v2*v1).sum(-1);d=d00*d11-d01*d01;d=np.where(abs(d)<1e-18,1e-18,d);v=(d11*d20-d01*d21)/d;w=(d00*d21-d01*d20)/d;return np.stack([1-v-w,v,w],-1)
class Surface:                                                      # the nearest place on a net, and how far in front of it one is
    def __init__(s,P,T):s.P=np.asarray(P,float);s.T=np.asarray(T);s.N=normals(s.P,s.T);s.t=BVHTree.FromPolygons(s.P.tolist(),s.T.tolist())
    def near(s,X,far=1e9):
        n=len(X);F=np.zeros(n,int);Q=np.array(X,float);D=np.full(n,far)
        for i,x in enumerate(X):
            h=s.t.find_nearest(x,far)
            if h[0] is not None:Q[i]=h[0];F[i]=h[2];D[i]=h[3]
        B=np.clip(bary(Q,*(s.P[s.T[F,k]] for k in range(3))),0,1);B/=B.sum(1,keepdims=True);N=unit((s.N[s.T[F]]*B[...,None]).sum(1));return Q,F,B,N,D
    def front(s,X):Q,F,B,N,D=s.near(X);d=((X-Q)*N).sum(1);return np.where(np.abs(d)<.3*D,np.sign(d)*D,d),N,Q
    def take(s,A,F,B):return (np.asarray(A)[s.T[F]]*B.reshape(B.shape+(1,)*(np.ndim(A)-1))).sum(1)
# pushes a net out in front of what is under it, each point no farther than it must; the neighbours go along softly
def fit(P,T,under,room,it=30,soft=6,hold=None):                     # room: metres in front of what is under it, for each point
    r=Around(len(P),T,False);D=np.zeros_like(P)
    for k in range(it):
        d,N,_=under.front(P+D);need=np.clip(room-d,0,.03)
        if k<it-3:
            # the push goes wide first, narrow later
            push=N*need[:,None];s=max(1,int(round(24*(1-k/it))));w=r.smooth(np.c_[push,need>0],s);top=np.maximum(need,1e-9);D=D+push*.6+w[:,:3]*.6;D=r.smooth(D,soft if k<it*.6 else 2)
        else:D+=N*need[:,None]
    d,_,_=under.front(P+D);print('   still nearer than it should be, mm',round(float(np.clip(room-d,0,1).max()*1e3),1),'moved, mm',round(float(np.linalg.norm(D,axis=1).max()*1e3),0));return P+D
# ---------- turning
def arc(a,b):
    c=np.cross(a,b);w=1+a@b;q=np.array([w,*c]);return q/np.linalg.norm(q)
def qmat(q):
    w,x,y,z=q;return np.array([[1-2*(y*y+z*z),2*(x*y-w*z),2*(x*z+w*y)],[2*(x*y+w*z),1-2*(x*x+z*z),2*(y*z-w*x)],[2*(x*z-w*y),2*(y*z+w*x),1-2*(x*x+y*y)]])
def axis(a,t):c,s=math.cos(t),math.sin(t);x,y,z=a;return np.array([[c+x*x*(1-c),x*y*(1-c)-z*s,x*z*(1-c)+y*s],[y*x*(1-c)+z*s,c+y*y*(1-c),y*z*(1-c)-x*s],[z*x*(1-c)-y*s,z*y*(1-c)+x*s,c+z*z*(1-c)]])
def dual(Q):
    Q=np.asarray(Q,float);w,x,y,z,a,b,c=Q.T;return np.stack([w,x,y,z]),np.stack([-.5*(a*x+b*y+c*z),.5*(a*w+b*z-c*y),.5*(b*w+c*x-a*z),.5*(c*w+a*y-b*x)])
def qmul(a,b):
    aw,ax,ay,az=a;bw,bx,by,bz=b;return np.stack([aw*bw-ax*bx-ay*by-az*bz,aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw])
def blend(bi,bw,Q):                                                 # the turn and way of each point, as the game mixes them (dual quaternions)
    r,d=dual(Q);w=bw/255.;R0=r[:,bi[:,0]];A=np.zeros((4,len(bi)));B=np.zeros((4,len(bi)))
    for k in range(4):
        s=np.where((r[:,bi[:,k]]*R0).sum(0)<0,-1,1)*w[:,k];A+=r[:,bi[:,k]]*s;B+=d[:,bi[:,k]]*s
    n=1/np.linalg.norm(A,axis=0);A*=n;B*=n;B-=A*(A*B).sum(0);return A,B
def skin(P,bi,bw,Q):
    A,B=blend(bi,bw,Q);v=A[1:].T;w=A[0][:,None];u=2*np.cross(v,P);t=2*(A[0]*B[1:]-B[0]*A[1:]).T+2*np.cross(v,B[1:].T);return P+w*u+np.cross(v,u)+t
def unskin(X,bi,bw,Q):
    A,B=blend(bi,bw,Q);v=-A[1:].T;w=A[0][:,None];t=2*(A[0]*B[1:]-B[0]*A[1:]).T+2*np.cross(A[1:].T,B[1:].T);X=X-t;u=2*np.cross(v,X);return X+w*u+np.cross(v,u)
# ---------- the game's bones
BONES=re.search(r"BONES='([^']+)'",open(ROOT+'site/skeleton.js').read())[1].split();JOINT={k:np.array(v) for k,v in json.load(open(ROOT+'site/assets/own/rider.json'))['meta']['joints'].items()};bone=BONES.index
def four(W):                                                        # weights as the file has them: four a point, sum 255, the heaviest first
    W=np.maximum(W,0);i=np.argsort(-W,1,kind='stable')[:,:4];w=np.take_along_axis(W,i,1);w=np.where(w<.004,0,w);w/=w.sum(1,keepdims=True);b=np.round(w*255).astype(int);b[:,0]+=255-b.sum(1);i=np.where(b>0,i,0);return i.astype(np.uint8),b.astype(np.uint8)
# ---------- the owner's shoes (shoe/*.glb), in the rider's rest pose and axes, as shoe/load.mjs gives them: list of (material, colour, roughness, P, N, T) for his left side
FIT=dict(scale=.896,x=.2015,y=-.0825,z=-.0162)
def shoe(name):
    b=open(ROOT+'shoe/'+name,'rb').read();n=int.from_bytes(b[12:16],'little');J=json.loads(b[20:20+n]);o=28+n;out=[]
    def get(i):
        a=J['accessors'][i];v=J['bufferViews'][a['bufferView']];k=3 if a['type']=='VEC3' else 1;return np.frombuffer(b,np.float32 if k==3 else np.uint32,a['count']*k,o+v['byteOffset']).reshape(-1,k)
    for p in J['meshes'][0]['primitives']:
        m=J['materials'][p['material']];V=get(p['attributes']['POSITION']).astype(float);N=get(p['attributes']['NORMAL']).astype(float);I=get(p['indices']).reshape(-1,3).astype(int);c=m['pbrMetallicRoughness']
        # mirrored to his left: x turned round, and the triangles with it
        P=np.stack([-V[:,0]*FIT['scale']+FIT['x'],-V[:,2]*FIT['scale']+FIT['y'],V[:,1]*FIT['scale']+FIT['z']],1);out.append((m['name'],c['baseColorFactor'][:3],c['roughnessFactor'],P,np.stack([-N[:,0],-N[:,2],N[:,1]],1),I[:,[0,2,1]]))
    return out
def join(*L):
    P=[];T=[];n=0
    for p,t in L:P.append(p);T.append(np.asarray(t)+n);n+=len(p)
    return np.concatenate(P),np.concatenate(T)
mirror=lambda P,T:(P*[-1,1,1],np.asarray(T)[:,[0,2,1]])
