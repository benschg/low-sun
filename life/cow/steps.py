# the three steps of detail: python steps.py all.npz steps.npz      (2 to 3 minutes)
import sys,heapq,numpy as np
from scipy.spatial import cKDTree
from bones import N as BN
z=np.load(sys.argv[1]);AP,F,UV,lab,weld,W0,ns=z['AP'],z['F'],z['uv'],z['lab'],z['weld'],z['W'],int(z['nskin']);part={r[0]:(int(r[1]),int(r[2]),int(r[3])) for r in z['parts']}
# free: the sheets of the picture are ignored
# fewer triangles: a point is moved onto a neighbour, the cheapest first, so that every step uses points of the one before. on the edge of a sheet only along the edge. gives the mesh at every number of triangles asked for
def plain(F,wants,keep,free=False):
    pos=AP;F=[list(map(int,f)) for f in F];wd=np.arange(len(AP)) if free else weld;alive=[True]*len(F);vf={}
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
        if v in rim:return None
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
    e={}
    for f in F:
        for i in range(3):k=tuple(sorted((int(wd[f[i]]),int(wd[f[(i+1)%3]]))));e[k]=e.get(k,0)+1
    rim={v for k,c in e.items() if c==1 for v in k} if not free else set();snap=[];wants=list(wants)
    H=[];stamp={v:0 for v in vf}
    def push(v):
        nb={int(wd[c]) for i in vf[v] for c in F[i]}-{v}
        for u in nb:
            r=cost(v,u)
            if r:heapq.heappush(H,(r[0],v,u,stamp[v],stamp[u]))
    for v in list(vf):push(v)
    n=len(F)
    while H:
        while wants and n<=wants[0]:snap.append(np.array([f for f,a_ in zip(F,alive) if a_]));wants.pop(0)
        if not wants:break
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
    while wants:snap.append(np.array([f for f,a_ in zip(F,alive) if a_]));print('   stuck at',n,'instead of',wants.pop(0))
    return snap
STEP=(6000,1500,400);p=AP[:ns];keep=np.ones(len(AP));keep[:ns]=np.where((p[:,1]>.86),6.,np.where(p[:,2]<.13,3.,np.where((p[:,2]<.62)&(p[:,1]>-1.12),2.,1.)));keep[:ns][W0[:,BN['earR']]+W0[:,BN['earL']]>.5]=9.
is_=lambda *k:np.isin(lab,[part[x][2] for x in k]);tas=np.where(is_('tassel'))[0];bell=is_('bell_out','bell_in','bell_ring','clapper');strap=is_('collar','buckle');body=~(is_('tassel')|bell|strap)
n0=int((bell|strap).sum());print('collar and bell',n0,'tuft',len(tas));band,=plain(F[is_('collar')],[44],np.ones(len(AP)));cone,=plain(F[is_('bell_out')],[40],np.ones(len(AP)))
b0,b1=plain(F[body],[STEP[0]-n0-len(tas),STEP[1]-len(band)-len(cone)-len(tas[::5])],keep)
# the last step cannot keep to the edges of the sheets: it is reduced as one skin, then every triangle is laid into the sheet that most of its corners know
keep[:ns]=np.where(p[:,2]<.62,3.,np.where(p[:,1]>.8,2.5,1.));keep[:ns][W0[:,BN['earR']]+W0[:,BN['earL']]>.5]=5.
lin=np.isin(lab,[v[2] for k,v in part.items() if k[:3]=='cap']);eye=np.zeros(len(F),bool);eye[:len(z['eyes'])]=z['eyes'];
nn=STEP[2]-len(tas[::14]);src=F[body&~lin&~eye];deep=weld[src];deep=deep[(deep<ns).all(1)];
rim={a:b for a,b in np.concatenate([deep[:,[0,1]],deep[:,[1,2]],deep[:,[2,0]]]).tolist()};ed={(a,b) for a,b in np.concatenate([deep[:,[0,1]],deep[:,[1,2]],deep[:,[2,0]]]).tolist()};rim={a:b for a,b in ed if (b,a) not in ed};add=[]
while rim: # holes of the eyes, the mouth and the horn roots are closed, or they would grow
    a=next(iter(rim));l=[a]
    while l[-1] in rim:
        b=rim.pop(l[-1])
        if b==a:break
        l.append(b)
    add+=[[l[0],l[i+1],l[i]] for i in range(1,len(l)-1)]
print('holes closed with',len(add));deep=np.concatenate([deep,np.array(add)]);hv=np.unique(weld[F[:len(z['horn'])][z['horn']]]);keep[hv]=14.;b2,=plain(deep,[nn],keep,True)
of=np.full(len(weld),-1);of[F.ravel()]=np.repeat(lab,3);known={}
for v in np.unique(b0):known.setdefault(int(weld[v]),[]).append(int(v))
main={l for l in np.unique(lab) if (lab==l).sum()>150};pt={l:np.unique(b0)[of[np.unique(b0)]==l] for l in main};ex={};near=cKDTree(AP[weld[b0]].mean(1));per=lambda q:np.linalg.norm(q-np.roll(q,1,0),axis=1).sum();sc_=np.median([per(UV[q])/max(per(AP[weld[q]]),1e-6) for q in b0]);plainly=0;tree={l:cKDTree(AP[weld[v]]) for l,v in pt.items() if len(v)>2};out=[]
for t in b2:
    votes={}
    for v in t:
        for c in {of[x] for x in known.get(int(v),[])}&set(tree):votes[c]=votes.get(c,0)+1
    if not votes:votes={int(z['big']):1}
    best=None
    for l in votes:
        o=[[(x,x) for x in known.get(int(v),[]) if of[x]==l] or [(int(pt[l][tree[l].query(AP[v])[1]]),None)] for v in t]
        for a in o[0]:
            for b in o[1]:
                for c in o[2]:
                    u=UV[[a[0],b[0],c[0]]];d=np.linalg.norm(u-np.roll(u,1,0),axis=1).sum()+4*sum(np.linalg.norm(AP[weld[q[0]]]-AP[v]) for q,v in zip((a,b,c),t) if q[1] is None)
                    if best is None or d<best[0]:best=(d,[a,b,c],l)
    if per(UV[[x[0] for x in best[1]]])>2.2*sc_*per(AP[t]):plainly+=1;best=(0,[(int(x),None) for x in b0[near.query(AP[t].mean(0))[1]]],0) # it would be stretched right across a sheet: it takes the colour of the small triangle in its middle
    out.append([x[1] if x[1] is not None else ex.setdefault((int(v),x[0]),len(weld)+len(ex)) for x,v in zip(best[1],t)]) # a corner its sheet does not know gets a point of its own, coloured like the nearest one
b2=np.array(out);print('extra points of the last step',len(ex),'in one colour',plainly);X=np.array(list(ex)).reshape(-1,2)
L=[np.concatenate(x) for x in((b0,F[bell|strap],F[tas]),(b1,band,cone,F[tas[::5]]),(b2,F[tas[::14]]))];print('steps',[len(l) for l in L])
np.savez(sys.argv[2],F0=L[0],F1=L[1],F2=L[2],extra=X)
