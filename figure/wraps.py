# What the winter clothes (winter.py) are made with: nets that are cut along lines, grown outward and folded in at their edges, and pictures worked out dot by dot on them. numpy and Pillow only, no Blender.
# A net here has each point once, and every corner of a triangle its own place in the picture (C: two numbers, then whatever else jumps at a seam: where the cloth lies across and along). S: where each point stands, for each build and, at rest and then in each of the five stored shapes, before the bones (points, builds, 6, 3). W: its weights. O: how open to the light in each shape. X: whatever else goes with a point, by name, a row of numbers
import json,os,numpy as np
from PIL import Image
TY=dict(f32=np.float32,u32=np.uint32,u16=np.uint16,i16=np.int16,u8=np.uint8);WD=dict(P=3,T=3,bi=4,bw=4,way=3,uv=2);BUILDS=('strong','slim','heavy');NS=5;NB=64
sst=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1));unit=lambda a:a/np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-12);mix=lambda a,b,t:a+(b-a)*t
def lists(h,b):return {k:(lambda a:a.reshape(-1,WD[k]) if k in WD else a)(np.frombuffer(b,TY[v['type']],v['len']//np.dtype(TY[v['type']]).itemsize,v['off'])) for k,v in h.items() if isinstance(v,dict) and 'off' in v}
def dense(bi,bw):W=np.zeros((len(bi),NB));[np.add.at(W,(np.arange(len(bi)),bi[:,k]),bw[:,k]/255.) for k in range(4)];return W
def four(W):                                                         # as the file has them: four a point, sum 255, the heaviest first
    W=np.maximum(W,0);i=np.argsort(-W,1,kind='stable')[:,:4];w=np.take_along_axis(W,i,1);w=np.where(w<.004,0,w);w/=w.sum(1,keepdims=True);b=np.round(w*255).astype(int);b[:,0]+=255-b.sum(1);i=np.where(b>0,i,0);return i.astype(np.uint8),b.astype(np.uint8)
def cross(P,T):return np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]])
def normals(P,T):
    c=cross(P,T);N=np.zeros_like(P)
    for k in range(3):
        for j in range(3):N[:,j]+=np.bincount(T[:,k],c[:,j],len(P))
    return unit(N)
def edges(T):e=np.sort(np.concatenate([T[:,[0,1]],T[:,[1,2]],T[:,[2,0]]]),1);u,i,c=np.unique(e,axis=0,return_inverse=True,return_counts=True);return u,i.reshape(3,-1).T,c
class Net:
    def __init__(s,S,W,O,T,C,X=None):s.S,s.W,s.O,s.T,s.C,s.X=S,W,O,T,C,X or {}
    n=property(lambda s:len(s.S));P=property(lambda s:s.S[:,0,0])
    def parts(s):return [('S',None),('W',None),('O',None)]+[('X',k) for k in s.X]
    def get(s,a):return s.X[a[1]] if a[0]=='X' else getattr(s,a[0])
    def put(s,a,v):
        if a[0]=='X':s.X[a[1]]=v
        else:setattr(s,a[0],v)
    def keep(s,t):                                                   # only these triangles, and the points they need
        s.T=s.T[t];s.C=s.C[t];u,i=np.unique(s.T,return_inverse=True);s.T=i.reshape(-1,3)
        for a in s.parts():s.put(a,s.get(a)[u])
        return u
    def around(s):                                                   # who lies beside whom. a point of an edge hears only those along the edge
        e,_,c=edges(s.T);rim=np.zeros(s.n,bool);b=e[c==1];rim[b.ravel()]=True;A=np.concatenate([e,e[:,::-1]]);A=A[~rim[A[:,0]]];A=np.concatenate([A,b,b[:,::-1]]);s.rim=rim;return A[:,0],A[:,1],np.maximum(np.bincount(A[:,0],minlength=s.n),1)
    def smooth(s,Y,it,k=.5,hold=None):
        i,j,d=s.around();Y=np.asarray(Y,float);f=Y.reshape(s.n,-1).copy();h=None if hold is None else np.asarray(hold,float).reshape(-1,1)
        for q in range(it):
            M=np.stack([np.bincount(i,f[j,c],s.n) for c in range(f.shape[1])],1)/d[:,None];f=f+k*(M-f)*(1 if h is None else 1-h)
        return f.reshape(Y.shape)
    def cut(s,f,level,eps=1e-5):                                     # points along the line f = level, so that an edge can stand there
        v=s.X[f]-level;g=np.where(abs(v)<eps,0,np.sign(v)).astype(int);T,C=s.T,s.C;G=g[T];two=(G.max(1)>0)&(G.min(1)<0)
        if not two.any():return
        K=np.where(two)[0];zero=(G[K]==0).any(1);r=np.where(zero,(G[K]==0).argmax(1),0);lone=np.stack([G[K,q]*G[K,(q+1)%3]<0 for q in range(3)],1)&np.stack([G[K,q]*G[K,(q+2)%3]<0 for q in range(3)],1);r=np.where(zero,r,lone.argmax(1))
        i0,i1,i2=(np.take_along_axis(T[K],((r+q)%3)[:,None],1)[:,0] for q in range(3));c0,c1,c2=(C[K,(r+q)%3] for q in range(3))
        # where the line crosses: of those with a point on it the opposite side, of the others both sides of the lone one
        a=np.concatenate([i1[zero],i0[~zero],i0[~zero]]);b=np.concatenate([i2[zero],i1[~zero],i2[~zero]]);lo,hi=np.minimum(a,b),np.maximum(a,b);key,inv=np.unique(lo*s.n+hi,return_inverse=True);p,q=key//s.n,key%s.n;t=v[p]/(v[p]-v[q]);N=s.n
        t_=np.where(a==p[inv],t[inv],1-t[inv])[:,None];ca=np.concatenate([c1[zero],c0[~zero],c0[~zero]]);cb=np.concatenate([c2[zero],c1[~zero],c2[~zero]]);cm=ca+(cb-ca)*t_;m=inv+N;z=zero.sum();o=(~zero).sum()
        for A in s.parts():
            Y=s.get(A);tt=t.reshape((-1,)+(1,)*(Y.ndim-1));s.put(A,np.concatenate([Y,Y[p]*(1-tt)+Y[q]*tt]))
        s.X[f][N:]=level;nt,nc=[T[~two]],[C[~two]];tri=lambda *q:(nt.append(np.stack([x[0] for x in q],1)),nc.append(np.stack([x[1] for x in q],1)))
        Z=lambda i,c:(i[zero],c[zero]);A0,A1,A2=Z(i0,c0),Z(i1,c1),Z(i2,c2);M=(m[:z],cm[:z]);tri(A0,A1,M);tri(A0,M,A2)
        L=lambda i,c:(i[~zero],c[~zero]);A0,A1,A2=L(i0,c0),L(i1,c1),L(i2,c2);M1=(m[z:z+o],cm[z:z+o]);M2=(m[z+o:],cm[z+o:]);tri(A0,M1,M2);P=s.P;way=np.linalg.norm(P[A1[0]]-P[M2[0]],axis=1)<np.linalg.norm(P[M1[0]]-P[A2[0]],axis=1);pick=lambda q,w:(q[0][w],q[1][w])
        for w,l in((way,((M1,A1,M2),(A1,A2,M2))),(~way,((M1,A1,A2),(M1,A2,M2)))):
            for x in l:tri(*(pick(q,w) for q in x))
        s.T=np.concatenate(nt);s.C=np.concatenate(nc)
    def tidy(s,line,short,passes=6):                                 # points that stand too close together become one: along a line that was cut only with others on it, and nothing moves at an edge or where the picture is cut. line: which line each point stands on, or -1
        for _ in range(passes):
            P=s.P;e,te,c=edges(s.T);stay=np.zeros(s.n,bool);stay[e[c==1].ravel()]=True;k=s.T.ravel();u=np.round(s.C[:,:,:2].reshape(-1,2)*1e5);first=np.zeros((s.n,2));first[k]=u;stay[k[(abs(u-first[k])>1).any(1)]]=True;l=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1);ok=np.where(l<short)[0];ok=ok[np.argsort(l[ok])];of=[[] for _ in range(s.n)]
            for t,q in enumerate(s.T.tolist()):
                for i in q:of[i].append(t)
            used=np.zeros(s.n,bool);go=[];nt=cross(P,s.T);nt=unit(nt);T=s.T.tolist();N_=normals(P,s.T)
            for q in ok:
                a,b=e[q]
                for a,b in((a,b),(b,a)):
                    if used[a] or used[b] or stay[a] or(line[a]>=0 and line[a]!=line[b]):continue
                    mine=[t for t in of[a] if b not in T[t]];both=[t for t in of[a] if b in T[t]];ra={i for t in of[a] for i in T[t]}-{a,b};rb={i for t in of[b] for i in T[t]}-{a,b}
                    if len(both)!=2 or len(ra&rb)!=2:continue
                    V=np.array([[b if i==a else i for i in T[t]] for t in mine]);n=np.cross(P[V[:,1]]-P[V[:,0]],P[V[:,2]]-P[V[:,0]]);w=np.linalg.norm(n,axis=1)
                    if(w<1e-9).any() or((n/w[:,None]@N_[a])<.35).any():continue
                    go.append((a,b,mine,both));used[a]=used[b]=True;used[list(ra)]=True;break
            if not go:break
            gone=np.zeros(len(T),bool)
            for a,b,mine,both in go:
                C=s.C[both[0],T[both[0]].index(b)].copy();gone[both]=True
                for t in mine:i=T[t].index(a);s.T[t,i]=b;s.C[t,i]=C
            u=s.keep(~gone);line=line[u]
        return line
    def loops(s):                                                    # the edges of the net, each as a ring of points in the order in which its triangles go round
        e=np.concatenate([s.T[:,[0,1]],s.T[:,[1,2]],s.T[:,[2,0]]]);k=e[:,0]*s.n+e[:,1];r=e[:,1]*s.n+e[:,0];b=e[~np.isin(k,r)];nx=dict(b.tolist());o=[]
        while nx:
            a=next(iter(nx));l=[a];x=nx.pop(a)
            while x!=a and x in nx:l.append(x);x=nx.pop(x)
            if x==a and len(l)>8:o.append(np.array(l))
        return o
    def rows(s,ring,S,box,O=None,X=None,W=None,v=None,more=None):     # rows of new points from a ring on: S (rows, ring, builds, 6, 3). box: where they lie in the picture (u0,v0,u1,v1). v: how far down in it each row is, 0 to 1, the ring itself first. more: what stands behind that in C, given how far along and which row
        R,n=len(S),len(ring);N=s.n;v=np.linspace(0,1,R+1) if v is None else np.asarray(v,float);L=np.r_[0,np.cumsum(np.linalg.norm(s.P[np.roll(ring,-1)]-s.P[ring],axis=1))];u=L/L[-1];k=s.C.shape[2]-2;at=lambda j,i:np.concatenate([np.stack([mix(box[0],box[2],u[i]),np.full(len(i),mix(box[1],box[3],v[j]))],1),(more(L[i],j) if more else np.zeros((len(i),k))).reshape(len(i),k)],1)
        for A in s.parts():
            Y=s.get(A);new=np.concatenate([Y[ring]]*R) if A[0]!='S' else S.reshape(-1,*S.shape[2:])
            if A==('O',None) and O is not None:new=O.reshape(-1,*O.shape[2:])
            if A==('W',None) and W is not None:new=W.reshape(-1,NB)
            if A[0]=='X' and X and A[1] in X:new=np.broadcast_to(X[A[1]],(R,n)).reshape(-1).astype(float)
            s.put(A,np.concatenate([Y,new]))
        I=np.concatenate([ring[None],N+np.arange(R*n).reshape(R,n)]);i=np.arange(n);j1=(i+1)%n;nt,nc=[],[]
        for j in range(R):a,b,c,d=I[j,i],I[j,j1],I[j+1,i],I[j+1,j1];ua,ub,uc,ud=at(j,i),at(j,i+1),at(j+1,i),at(j+1,i+1);nt+=[np.stack([b,a,c],1),np.stack([b,c,d],1)];nc+=[np.stack([ub,ua,uc],1),np.stack([ub,uc,ud],1)]
        s.T=np.concatenate([s.T]+nt);s.C=np.concatenate([s.C]+nc);return I[1:]
    def split(s):                                                    # one point for each place in the picture, as the file wants it. gives back which point each is
        c=np.round(s.C[:,:,:2].reshape(-1,2)*65534).astype(np.int64);k=s.T.ravel()*(1<<34)+(c[:,0]<<17)+c[:,1];u,f,i=np.unique(k,return_index=True,return_inverse=True);own=s.T.ravel()[f];o=np.argsort(own,kind='stable');r=np.empty_like(o);r[o]=np.arange(len(o));return own[o],c[f][o].astype(np.uint16),r[i].reshape(-1,3)
def charts(net):                                                     # which piece of the picture each triangle lies in
    own,_,t=net.split();l=np.arange(len(own))
    while True:
        n=l.copy();a=l[t].min(1);[np.minimum.at(n,t[:,k],a) for k in range(3)];n=n[n]
        if (n==l).all():return np.unique(l[t[:,0]],return_inverse=True)[1]
        l=n
def joined(l):                                                       # several nets as one. what one of them does not know is 0 there
    X={k:None for q in l for k in q.X};f=np.r_[0,np.cumsum([q.n for q in l])];return Net(*(np.concatenate([getattr(q,a) for q in l]) for a in 'SWO'),np.concatenate([q.T+i for q,i in zip(l,f)]),np.concatenate([q.C for q in l]),{k:np.concatenate([q.X.get(k,np.zeros(q.n)) for q in l]) for k in X})
def welded(o,S,O,n):                                                 # a net out of the lists of a file. n: only the first so many points
    same=o['same'].astype(int)[:n];u,i=np.unique(same,return_inverse=True);T=o['T'].astype(int);T=T[(T<n).all(1)];C=o['uv'][T]/65535.;return Net(S[u],dense(o['bi'],o['bw'])[u],O[u],i[T],C),u,i
# ---------- chance
def _h(x,y):q=np.sin((x%1024)*127.1+(y%1024)*311.7)*43758.5453;return q-np.floor(q)
def noise(x,y=0.):
    x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));i,j=np.floor(x),np.floor(y);a,b=x-i,y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return (_h(i,j)*(1-a)+_h(i+1,j)*a)*(1-b)+(_h(i,j+1)*(1-a)+_h(i+1,j+1)*a)*b
fb=lambda x,y=0.,k=4:sum(noise(x*2.03**i+i*17.3,y*2.03**i+i*9.1)*.5**i for i in range(k))/sum(.5**i for i in range(k))
# ---------- the pictures
def drawn(T2,Z,w,h):                                                 # which triangle covers each dot, and where in it. T2: corners in dots (tri,3,2). Z: what lies in front, one a corner, or nothing
    lo=np.clip(np.floor(T2.min(1)-.5).astype(int),0,[w-1,h-1]);hi=np.clip(np.ceil(T2.max(1)+.5).astype(int),0,[w-1,h-1]);s=hi-lo+1;m=s[:,0]*s[:,1];F=np.full(w*h,-1);B=np.zeros((w*h,3));D=np.full(w*h,-1e9);a=0
    while a<len(T2):                                                 # in portions, for the sake of memory
        b=a+max(1,int(np.searchsorted(np.cumsum(m[a:]),4_000_000)));t=np.repeat(np.arange(a,min(b,len(T2))),m[a:b]);k=np.arange(len(t))-np.repeat(np.r_[0,np.cumsum(m[a:b])[:-1]],m[a:b]);x=lo[t,0]+k%s[t,0];y=lo[t,1]+k//s[t,0];p=np.stack([x+.5,y+.5],1);q=T2[t];e1,e2,e=q[:,1]-q[:,0],q[:,2]-q[:,0],p-q[:,0];d=e1[:,0]*e2[:,1]-e1[:,1]*e2[:,0];d=np.where(abs(d)<1e-12,1e-12,d);v=(e[:,0]*e2[:,1]-e[:,1]*e2[:,0])/d;u=(e1[:,0]*e[:,1]-e1[:,1]*e[:,0])/d;tol=-.02 if Z is None else -1e-6;ok=(v>=tol)&(u>=tol)&(1-u-v>=tol);t,x,y,u,v=t[ok],x[ok],y[ok],u[ok],v[ok];bc=np.stack([1-u-v,v,u],1);z=(Z[t]*bc).sum(1) if Z is not None else np.zeros(len(t));i=y*w+x
        o=np.argsort(z,kind='stable');i,t,bc,z=i[o],t[o],bc[o],z[o];g=z>=D[i];i,t,bc,z=i[g],t[g],bc[g],z[g];F[i]=t;B[i]=bc;D[i]=z;a=b
    return F.reshape(h,w),B.reshape(h,w,3)
def spread(A,ok,k):                                                  # what lies beside goes on over the edge of what is covered
    A=A.copy();ok=ok.copy()
    for _ in range(k):
        s=np.zeros_like(A);c=np.zeros(ok.shape)
        for d,ax in((1,0),(-1,0),(1,1),(-1,1)):r=np.roll(ok,d,ax);s+=np.roll(A,d,ax)*r.reshape(r.shape+(1,)*(A.ndim-2));c+=r
        n=(c>0)&~ok;A[n]=(s[n].T/c[n]).T;ok|=n
    return A,ok
class Sheet:                                                         # the net laid out in its picture: at each dot what the points there know
    def __init__(s,net,size):
        s.size=size;s.net=net;s.F,s.B=drawn(net.C[:,:,:2]*size,None,size,size);s.ok=s.F>=0;s.P=s.of(net.P)
    def of(s,Y):Y=np.asarray(Y,float);o=(Y[s.net.T[s.F]]*s.B.reshape(s.B.shape+(1,)*(Y.ndim-1))).sum(2);o[~s.ok]=0;return o
    def corner(s,k):o=(s.net.C[s.F][...,k]*s.B).sum(2);o[~s.ok]=0;return o
    def relief(s,H,ease=1.):                                         # the slope of a height in metres, as the picture wants it: x along it, y up it
        P,_=spread(s.P,s.ok,3);H,_=spread(H[...,None],s.ok,3);H=H[...,0];g=lambda A,ax:(np.roll(A,-1,ax)-np.roll(A,1,ax))/2;m=lambda ax:np.maximum(np.linalg.norm(g(P,ax),axis=2),2e-4);x=-g(H,1)/np.minimum(m(1),.01)*ease;y=g(H,0)/np.minimum(m(0),.01)*ease;n=unit(np.stack([x,y,np.ones_like(x)],2));return n
    def save(s,name,colour,relief,rough,occ):                        # colour: 4 numbers 0 to 1 as in the file, the others as FORM.md says
        c=(np.clip(colour,0,1)*255).round();n=np.concatenate([np.clip(relief[...,:2]*127+128,0,255),np.clip(rough,0,1)[...,None]*255,np.clip(occ,0,1)[...,None]*255],2).round();c,_=spread(c,s.ok,12);n,o=spread(n,s.ok,12);n[~o]=[128,128,200,255];c[~o]=[128,0,0,255]
        Image.fromarray(c.round().astype(np.uint8),'RGBA').save(name+'_c.webp',quality=90,method=6,exact=True);Image.fromarray(n.round().astype(np.uint8),'RGBA').save(name+'_n.webp',lossless=True,quality=100,method=6,exact=True)
# ---------- a file
def piece(name,nets,meta,builds=True):                               # nets: [(name, pid, net)]. writes <name>.json, .bin and one file for each build (rider/FORM.md)
    os.makedirs(os.path.dirname(name),exist_ok=True);S=[];W=[];O=[];T=[];U=[];M=[];I=[];parts=[];n=0;first=0
    for q,pid,net in nets:own,uv,t=net.split();S.append(net.S[own]);W.append(net.W[own]);O.append(net.O[own]);U.append(uv);f=np.r_[True,own[1:]!=own[:-1]];M.append(np.maximum.accumulate(np.where(f,np.arange(len(own)),0))+n);T.append(t+n);I.append(np.full(len(own),pid));parts.append(dict(name=q,pid=pid,off=n,n=len(own),pic=True));n+=len(own)
    S,W,O,T,U,M,I=(np.concatenate(x) for x in(S,W,O,T,U,M,I));assert n<65535,n;bi,bw=four(W);P=S[:,0,0].astype(np.float32);b=b'';h={}
    def add(h,b,k,a):b+=b'\0'*(-len(b)%4);a=np.ascontiguousarray(a);h[k]=dict(off=len(b),len=a.nbytes,type=next(q for q,t in TY.items() if t==a.dtype.type));return b+a.tobytes()
    for k,a in(('P',P),('T',T.astype(np.uint16)),('bi',bi),('bw',bw),('pid',I.astype(np.uint8)),('uv',U),('same',M.astype(np.uint16))):b=add(h,b,k,a)
    if not builds:b=add(h,b,'open',np.clip(O[:,0].max(1)*255,0,255).astype(np.uint8))
    open(name+'.bin','wb').write(b);h['meta']={**meta,'parts':parts,'ncl':n if builds else 0};big=len(b)
    if builds:
        h['builds']={}
        for i,q in enumerate(BUILDS):
            g={};c=b''
            if i:d=S[:,i,0]-P;st=float(np.abs(d).max()/32767);c=add(g,c,'way',np.round(d/st).astype(np.int16));at=P+np.round(d/st)*st
            else:at=P
            F=np.concatenate([np.clip((S[:,i,1:]-at[:,None])*2e4,-32767,32767),np.clip(O[:,i],0,1)[...,None]*32767],2);c=add(g,c,'folds',np.round(F).astype(np.int16));c=add(g,c,'open',np.clip(O[:,i].max(1)*255,0,255).astype(np.uint8))
            if i:g['step']=st
            h['builds'][q]=g;open(f'{name}_{q}.bin','wb').write(c);big+=len(c)
    json.dump(h,open(name+'.json','w'),separators=(',',':'));print(name,n,'points',len(T),'triangles',round(big/1024),'kB');return n
def look(path,nets,view=((0,0),(150,0),(90,0)),cell=(560,820),box=(-.62,.75,.62,1.72),state=(0,0),tint=None):   # a plain look at nets at rest, for whoever builds them: from ahead 0, his left 90. no light but one
    w,h=cell;im=[]
    for a,e in view:
        a,e=np.radians([a,e]);f=np.array([np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)]);r=unit(np.cross([0,0,1.],f));u=np.cross(f,r);px=np.full((h,w,3),235.);zb=np.full((h,w),-1e9)
        for q,net in enumerate(nets):
            P=net.S[:,state[0],state[1]];N=normals(P,net.T);k=min(w/(box[2]-box[0]),h/(box[3]-box[1]));c=np.array([(box[0]+box[2])/2,(box[1]+box[3])/2]);xy=np.stack([w/2+(P@r-c[0])*k,h/2-(P@u-c[1])*k],1);z=P@f;F,B=drawn(xy[net.T],z[net.T],w,h);ok=F>=0;zz=np.full((h,w),-1e9);zz[ok]=(z[net.T[F[ok]]]*B[ok]).sum(1);n=unit((N[net.T[F[ok]]]*B[ok][...,None]).sum(1));l=unit(f*.7+u*.75-r*.6);d=np.clip(n@l,0,1)*.8+.16+.1*(n@u);face=(n@f)>0;col=np.array((tint or [(205,205,205),(120,150,200),(220,150,110),(150,200,140),(230,210,120),(190,140,200)])[q%6])[None]*d[:,None];col[~face]=[200,40,40];g=zz[ok]>zb[ok];Y,X=np.where(ok);px[Y[g],X[g]]=col[g];zb[Y[g],X[g]]=zz[ok][g]
        im.append(Image.fromarray(np.clip(px,0,255).astype(np.uint8)))
    s=Image.new('RGB',(w*len(im),h));[s.paste(i,(j*w,0)) for j,i in enumerate(im)];s.save(path,quality=92);print(path)
