# Takes one garment out of a source figure and lays a new, even net into it, as a tailor would cut it: every piece of the pattern (an island of the picture) is filled with points of one distance, the edges that are sewn together share their points, and a row of points runs along every hem.
# blender ... -P cut.py -- <source.npz without ending> <set> <garment>   reads WORK/<source>.npz, writes WORK/cut_<garment>.npz: P places as they come, T triangles, uv and tuv (pictures' places and the three of each triangle), W weights on the source's bones, rim (which open edge a point lies on: number in rims, -1 none)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np
from mathutils.geometry import delaunay_2d_cdt
from mathutils import Vector
from sets import SETS
src,st,name=f.args()[:3];G=SETS[st]['garments'][name];D=f.load(src);P=D['P'].astype(float);T=D['L'].reshape(-1,3);uv=D['uv'].reshape(-1,3,2).astype(float);W=D['W'].astype(float);h=G['h']
# ---------- islands: corners that share a point and a place in the picture hang together
def islands(T,uv,use):
    ids={};K=np.array([[ids.setdefault((int(v),round(float(q[0]),5),round(float(q[1]),5)),len(ids)) for v,q in zip(t,u)] for t,u in zip(T,uv)]);g=np.arange(len(ids))
    while True:
        m=np.minimum.reduce([g[K[:,k]] for k in range(3)]);n=g.copy()
        for k in range(3):np.minimum.at(n,K[:,k],m)
        if (n==g).all():break
        g=n
    return g[K[:,0]]
ok=D['mat']==0;lab=islands(T,uv,ok);lab[~ok]=-1;tri=np.zeros(len(T),int)-1
def inside(p,U):                                                    # which triangle of the picture holds p
    a,b,c=U[:,0],U[:,1],U[:,2];B=f.bary(np.array(p,float),a,b,c);return np.where((B>=-1e-6).all(1)&(np.abs((b[:,0]-a[:,0])*(c[:,1]-a[:,1])-(b[:,1]-a[:,1])*(c[:,0]-a[:,0]))>1e-9))[0]   # some have no area there
for i,p in enumerate(G['islands']):
    k=[t for t in inside(p,uv) if ok[t]];tri[lab==lab[k[0]]]=i
# cut off what the source folds inwards
for i in range(len(G['islands'])):
    s=tri==i;v=uv[:,:,1];tri[s&((v<G['low'][i]-1e-4).any(1)|(v>G['high'][i]+1e-4).any(1))]=-1
    for _ in range(G['peel'][i]):                                   # the hole in the middle
        s=np.where(tri==i)[0];e,_te,c=f.edges(T[s]);b=e[c==1];near={}
        for x,y in b:near.setdefault(x,[]).append(y);near.setdefault(y,[]).append(x)
        seen=set();loops=[]
        for x in near:
            if x in seen:continue
            l=[x];seen.add(x);q=[x]
            while q:
                a=q.pop()
                for y in near[a]:
                    if y not in seen:seen.add(y);l.append(y);q.append(y)
            loops.append(l)
        # the one round the neck: the highest of those that lie in the middle of him
        mid=[P[l][:,2].mean()-20*abs(P[l][:,0].mean()) for l in loops];hole=set(loops[int(np.argmax(mid))]);tri[s[[any(int(x) in hole for x in T[t]) for t in s]]]=-1
k=tri>=0;T=T[k];uv=uv[k];tri=tri[k];use=np.unique(T);to=np.zeros(len(P),int)-1;to[use]=np.arange(len(use));T=to[T];P=P[use];W=W[use]
# points that lie in the same place are one
from mathutils.kdtree import KDTree
kd=KDTree(len(P));[kd.insert(p,i) for i,p in enumerate(P)];kd.balance();one=np.array([min(j for _,j,_ in kd.find_range(p,4e-4)) for p in P]);T=one[T];use=np.unique(T);to=np.zeros(len(P),int)-1;to[use]=np.arange(len(use));T=to[T];P=P[use];W=W[use];g=(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,2]!=T[:,0]);T=T[g];uv=uv[g];tri=tri[g]
# ---------- round it off, three times finer
for _ in range(3):P,T,(W,),(uv,)=f.loop(P,T,[W],[uv]);tri=np.repeat(tri,4)
if 'lines' in G:                                                    # cut along lines of our own: how far inside the cloth each point is (dots), one number a point, then every triangle on the line is divided there
    L=G['lines'];g=np.array(L.get('arm',[(9e3,0),(9e3,1),(9e3,2)]),float)
    for _ in range(4):g=np.concatenate([g[:1],np.stack([.75*g[:-1]+.25*g[1:],.25*g[:-1]+.75*g[1:]],1).reshape(-1,2),g[-1:]])
    a,ym,yb,yf=L['neck'][:4];o=np.linspace(0,2*np.pi,241)[:-1];sq=lambda c:np.sign(c)*np.abs(c)**(2/2.5);eg=np.stack([a*sq(np.cos(o)),ym+sq(np.sin(o))*np.where(np.sin(o)>0,yf,yb)],1)   # rounder than an ellipse
    if len(L['neck'])>4:eg=np.array(L['neck'][4],float)              # or a line of its own, all the way round
    def to(q,g,shut):
        A=g;B=np.roll(g,-1,0) if shut else g[1:];A=A if shut else g[:-1];d=np.full(len(q),1e9)
        for p,r in zip(A,B):e=r-p;t=np.clip(((q-p)@e)/(e@e),0,1);d=np.minimum(d,np.linalg.norm(q-p-t[:,None]*e,axis=1))
        return d
    k=tri==0;keep=None if 'arm' in L else (T[~k],uv[~k],tri[~k]);T=T[k];uv=uv[k];tri=tri[k];q=np.stack([uv[...,0]*2048-1024,(1-uv[...,1])*2048],2).reshape(-1,2);h_=np.abs(q)*[1,1];y=q[:,1];arm=(y>g[:,1].min())&(y<g[:,1].max())&(h_[:,0]>np.interp(y,g[:,1],g[:,0]));dn=to(q,eg,True);inn=np.zeros(len(q),bool)
    for p,r in zip(eg,np.roll(eg,-1,0)):inn^=((p[1]>y)!=(r[1]>y))&(q[:,0]<(r[0]-p[0])*(y-p[1])/(r[1]-p[1]+1e-30)+p[0])
    s=np.minimum(to(h_,g,False)*np.where(arm,-1,1),dn*np.where(inn,-1,1));D_=np.bincount(T.ravel(),s,len(P))/np.maximum(np.bincount(T.ravel(),minlength=len(P)),1);D_[np.abs(D_)<.15]=0;P=list(P);W=list(W);mid={};T2=[];U2=[]
    def on(i,j):
        k=(min(i,j),max(i,j))
        if k not in mid:t=D_[k[0]]/(D_[k[0]]-D_[k[1]]);mid[k]=(len(P),t);P.append(P[k[0]]*(1-t)+P[k[1]]*t);W.append(W[k[0]]*(1-t)+W[k[1]]*t)
        n,t=mid[k];return n,(t if i==k[0] else 1-t)
    for t,u in zip(T,uv):
        d=D_[t];
        if (d>=0).all():
            if d.max()>0:T2.append(t);U2.append(u)
            continue
        if (d<=0).all():continue
        r=[];ru=[]
        for x in range(3):
            i,j=x,(x+1)%3
            if d[i]>=0:r.append(t[i]);ru.append(u[i])
            if d[i]*d[j]<0:n_,w=on(int(t[i]),int(t[j]));r.append(n_);ru.append(u[i]*(1-w)+u[j]*w)
        for x in range(1,len(r)-1):T2.append([r[0],r[x],r[x+1]]);U2.append([ru[0],ru[x],ru[x+1]])
    P=np.array(P);W=np.array(W);T=np.array(T2);uv=np.array(U2,float);tri=np.zeros(len(T),int)
    if keep:T=np.concatenate([T,keep[0]]);uv=np.concatenate([uv,keep[1]]);tri=np.concatenate([tri,keep[2]])
    use=np.unique(T);to_=np.zeros(len(P),int)-1;to_[use]=np.arange(len(use));T=to_[T];P=P[use];W=W[use]
e,_,c=f.edges(T);print('open edges of the source',(c==1).sum(),'with more than two sides',(c>2).sum())
print(name,'source, finer:',len(P),'points');area=lambda A:np.linalg.norm(np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]),axis=1)/2
# ---------- the edges of each piece, as loops of (point, corner in the picture)
from collections import defaultdict
half={}                                                             # directed edge -> (piece, uv of both ends)
for t,(a,u,i) in enumerate(zip(T.tolist(),uv,tri)):
    for k in range(3):half[(a[k],a[(k+1)%3],int(i),round(float(u[k][0]),6),round(float(u[k][1]),6),round(float(u[(k+1)%3][0]),6),round(float(u[(k+1)%3][1]),6))]=t
und=defaultdict(list)
for e in half:und[(min(e[0],e[1]),max(e[0],e[1]))].append(e)
bound=defaultdict(list);partner={}
for l in und.values():
    if len(l)==1:bound[l[0][2]].append(l[0]);partner[l[0]]=None
    else:
        a,b=l[:2]
        same=a[2]==b[2] and abs(a[3]-b[5])<2e-5 and abs(a[4]-b[6])<2e-5 and abs(a[5]-b[3])<2e-5 and abs(a[6]-b[4])<2e-5
        if not same:bound[a[2]].append(a);bound[b[2]].append(b);partner[a]=b;partner[b]=a
pts=[];PW=[];R=[];rimname=[];chains={}                               # shared points of the new net along seams and hems
def newpt(p,w,r=-1):pts.append(p);PW.append(w);R.append(r);return len(pts)-1
corner={}                                                           # source point -> new point, at the ends of seams
def kind(e):
    q=partner[e]
    if q is None:
        v=(e[4]+e[6])/2;i=e[2];U=uv[tri==i][...,1];lo,hi=U.min(),U.max()
        if 'lines' in G and v>lo+.05 and v<hi-.05 and abs((e[3]+e[5])/2-.5)*2048>G['lines']['neck'][0]+12:return ('rim',i,'side_r' if (e[3]+e[5])/2<.5 else 'side_l')
        if G['peel'][i] and v>lo+.05 and v<hi-.05:return ('rim',i,'hole')
        return ('rim',i,'low' if v<(lo+hi)/2 else 'high')
    return ('seam',q[2])
outlines={}
for i,es in bound.items():
    start=defaultdict(list)
    for e in es:start[(e[0],e[3],e[4])].append(e)
    left=set(es);loops=[]
    while left:
        e=next(iter(left));l=[e];left.discard(e)
        while True:
            c=[x for x in start[(l[-1][1],l[-1][5],l[-1][6])] if x in left]
            if not c:break
            l.append(c[0]);left.discard(c[0])
        loops.append(l)
    outlines[i]=loops
deg=defaultdict(set)
for i,ls in outlines.items():
    for l in ls:
        for a,b in zip(l,l[1:]+l[:1]):
            if kind(a)!=kind(b) or (partner[a] is not None and partner[b] is not None and partner[a][0]!=partner[b][1]):deg[a[1]].add('x')
def turn(a,b):
    u=np.array([a[5]-a[3],a[6]-a[4]]);v=np.array([b[5]-b[3],b[6]-b[4]]);return np.degrees(np.arccos(np.clip(u@v/np.linalg.norm(u)/np.linalg.norm(v),-1,1)))
for ls in outlines.values():                                        # a corner on one side of a seam is one on the other side too
    for l in ls:
        for j in range(len(l)):
            if turn(l[j-1],l[j])>38:deg[l[j][0]].add('x')
def sample(run):                                                    # one run of edges between two corners: points h apart
    ids=[run[0][0]]+[e[1] for e in run];key=tuple(ids);rk=key[::-1]
    if key in chains:return chains[key]
    if rk in chains:
        n,s=chains[rk];return n[::-1],1-s[::-1]
    X=P[ids];l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))];n=max(1,round(l[-1]/h));s=np.linspace(0,1,n+1);k=kind(run[0]);r=-1
    if k[0]=='rim':
        nm=G['rims'][(k[1],k[2])] if not k[2].startswith('side') else G['rims'][(k[1],'side')]+k[2][4:]
        if nm not in rimname:rimname.append(nm)
        r=rimname.index(nm)
    new=[]
    for j,x in enumerate(s):
        v=ids[0] if j==0 else ids[-1] if j==n else None
        if v is not None and v in corner:
            c=corner[v];new.append(c)
            if r>=0:R[c]=r
            continue
        a=x*l[-1];c=newpt(np.array([np.interp(a,l,X[:,q]) for q in range(3)]),np.array([np.interp(a,l,W[ids][:,q]) for q in range(W.shape[1])]),r);new.append(c)
        if v is not None:corner[v]=c
    chains[key]=(new,s);return new,s
TT=[];UU=[];TU=[]
for i,ls in sorted(outlines.items()):
    m=tri==i;A3=area(P[T[m]]).sum();U3=np.concatenate([uv[m],np.zeros((m.sum(),3,1))],2);Au=area(U3).sum();sc=np.sqrt(A3/Au);hu=h/sc;poly=[]
    for l in ls:
        br=[j for j in range(len(l)) if l[j][0] in deg] or [0];ring=[]
        for a,b in zip(br,br[1:]+[br[0]+len(l)]):
            run=[l[j%len(l)] for j in range(a,b)];new,s=sample(run);q=np.array([[run[0][3],run[0][4]]]+[[e[5],e[6]] for e in run]);X=P[[run[0][0]]+[e[1] for e in run]];c=np.r_[0,np.cumsum(np.linalg.norm(np.diff(X,axis=0),axis=1))]
            for j in range(len(new)-1):ring.append((new[j],[np.interp(s[j]*c[-1],c,q[:,k]) for k in (0,1)]))
        poly.append(ring)
    # inner points: rows along the hem
    allp=np.array([q for r in poly for _,q in r]);lo,hi=allp.min(0),allp.max(0);dv=hu*.866;rows=np.arange(lo[1]+dv,hi[1],dv);grid=[]
    for r,v in enumerate(rows):
        for u in np.arange((lo[0]+hi[0])/2-hu*40+(r%2)*hu/2,hi[0],hu):
            if u>lo[0]:grid.append((u,v))
    grid=np.array(grid);
    def within(g,a,b):
        o=np.zeros(len(g),bool)
        for p,q in zip(a,b):o^=((p[1]>g[:,1])!=(q[1]>g[:,1]))&(g[:,0]<(q[0]-p[0])*(g[:,1]-p[1])/(q[1]-p[1]+1e-30)+p[0])
        return o
    seg=np.array([(r[j][1],r[(j+1)%len(r)][1]) for r in poly for j in range(len(r))]);a,b=seg[:,0],seg[:,1];ins=within(grid,a,b);d=np.full(len(grid),9.)
    for p,q in zip(a,b):
        e=q-p;t=np.clip(((grid-p)@e)/(e@e+1e-30),0,1);d=np.minimum(d,np.linalg.norm(grid-p-t[:,None]*e,axis=1))
    grid=grid[ins&(d>hu*.62)];V=[tuple(q) for r in poly for _,q in r];nb=[n for r in poly for n,_ in r];E=[];o=0
    for r in poly:E+=[(o+j,o+(j+1)%len(r)) for j in range(len(r))];o+=len(r)
    k0=1/hu;res=delaunay_2d_cdt([Vector((x*k0,y*k0)) for x,y in V+[tuple(g) for g in grid]],E,[],1,1e-5);Vo,_,Fo,ov=res[0],res[1],res[2],res[3]
    if len(Vo)!=len(V)+len(grid):print('!',i,'points changed in the cut',len(Vo),len(V)+len(grid))
    U=np.array([[v.x/k0,v.y/k0] for v in Vo]);S=f.Surface(np.concatenate([uv[m].reshape(-1,2),np.zeros((m.sum()*3,1))],1),np.arange(m.sum()*3).reshape(-1,3));Tm=T[m];idx=np.zeros(len(U),int);free=[]
    for n,src_ in enumerate(ov):
        s=[x for x in src_ if x<len(V)]
        if s:idx[n]=nb[s[0]]
        else:free.append(n)
    F=np.zeros(len(free),int);B=np.zeros((len(free),3))
    for n,j in enumerate(free):
        x=(*U[j],0.);q=S.t.find_nearest(x);F[n]=q[2];B[n]=f.bary(np.array([x]),*(S.P[S.T[q[2],k]][None] for k in range(3)))[0]
    X=(P[Tm[F]]*B[...,None]).sum(1);Y=(W[Tm[F]]*B[...,None]).sum(1)
    for n,j in enumerate(free):idx[j]=newpt(X[n],Y[n])
    Fo=np.array([list(t) for t in Fo if len(t)==3]);Fo=Fo[within(U[Fo].mean(1),a,b)];u=U[Fo];s=(u[:,1,0]-u[:,0,0])*(u[:,2,1]-u[:,0,1])-(u[:,2,0]-u[:,0,0])*(u[:,1,1]-u[:,0,1])
    # the same way round as in the source
    us=uv[m];ss=(us[:,1,0]-us[:,0,0])*(us[:,2,1]-us[:,0,1])-(us[:,2,0]-us[:,0,0])*(us[:,1,1]-us[:,0,1]);turnit=(s<0)!=(np.median(ss)<0);Fo[turnit]=Fo[turnit][:,::-1];TT.append(idx[Fo]);TU.append(Fo+sum(len(x) for x in UU));UU.append(U);print(' piece',i,'metres a picture',round(sc,3),'points',len(U),'triangles',len(Fo))
P2=np.array(pts);T2=np.concatenate(TT);e,_,c=f.edges(T2);l=np.linalg.norm(P2[e[:,0]]-P2[e[:,1]],axis=1);print(name,len(P2),'points',len(T2),'triangles, threads mm',(np.percentile(l,[0,5,50,95,100])*1e3).round(1),'edges with more than two sides',(c>2).sum(),'open',(c==1).sum(),rimname)
f.save('cut_'+name,P=P2,T=T2,uv=np.concatenate(UU),tuv=np.concatenate(TU),W=np.array(PW),rim=np.array(R),rims=np.array(rimname),piece=np.repeat(np.arange(len(TT)),[len(t) for t in TT]),groups=D['groups'])
