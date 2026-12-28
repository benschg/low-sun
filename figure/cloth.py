# Shirt and trousers as they go into the file: the net of the source, doubled along the picture's seams, with its edges turned over and run back inside. make.py, settle.py and drape.py use it.
import fig as f,numpy as np
# ---------- cloth: points of the picture (doubled along its seams), and three more rows that turn the edge over and run back inside
class Cloth:
    def __init__(s,name,P,inn,W=None,keep=None):                                     # inn: how far the fold runs back inside, for each kind of rim
        D=f.load('rest_'+name);s.name=name;T=D['T'];tu=D['tuv'];D['Wg']=D['Wg'] if W is None else W;pr=np.stack([T.ravel(),tu.ravel()],1);u,ix=np.unique(pr,axis=0,return_inverse=True);s.v=u[:,0];s.uv=np.stack([D['uv'][u[:,1],0],1-D['uv'][u[:,1],1]],1);s.T=ix.reshape(-1,3);s.TV=T;s.W=D['Wg'];s.rim=D['rim'];s.rims=[str(x) for x in D['rims']]
        n=len(s.v);e,_,c=f.edges(T);op={tuple(x) for x in e[c==1]};s.edges=[]
        for t,q in zip(T,s.T):
            for k in range(3):
                a,b=t[k],t[(k+1)%3]
                if (min(a,b),max(a,b)) in op:s.edges.append((q[k],q[(k+1)%3]))
        s.r=np.unique(np.array(s.edges).ravel());s.rv=s.v[s.r];at={int(x):i for i,x in enumerate(s.r)};N=f.normals(P,T);sf=f.Surface(P,T);nb=[[] for _ in range(len(P))]
        for a,b in e:nb[a].append(b);nb[b].append(a)
        rs=set(np.unique(s.rv).tolist());dep=np.array([inn[s.rims[s.rim[v]]] for v in s.rv]);d=np.zeros((len(s.r),3))
        for i,v in enumerate(s.rv):
            q=[x for x in nb[v] if x not in rs] or nb[v];w=P[q].mean(0)-P[v];al=[x for x in nb[v] if x in rs]
            if len(al)>1:a=f.unit(P[al[0]]-P[al[1]]);w=w-a*(w@a)
            d[i]=f.unit(w-N[v]*(w@N[v]))
        d=f.unit(d);s.at=[]
        for k in (.25,1.):
            X=P[s.rv]+d*(dep*k)[:,None];Q,F,B,_,_=sf.near(X);s.at.append((F,B))
        m=len(s.r);T2=[]
        for a,b in s.edges:
            i,j=at[int(a)],at[int(b)];L=[(a,b)]+[(n+m*k+i,n+m*k+j) for k in range(4)]
            for (p,q),(x,y) in zip(L,L[1:]):T2+=[(q,p,x),(q,x,y)]
        s.Tf=np.concatenate([s.T,np.array(T2)]);uvt=s.uv[s.T]
        def uvat(F,B,own):                                          # the picture of the inside is that of the outside, turned over the edge
            return (uvt[F]*B[...,None]).sum(1)
        u1,u2=(uvat(F,B,s.r) for F,B in s.at);far=np.abs(u2-s.uv[s.r]).max(1)>.08;u1[far]=s.uv[s.r][far];u2[far]=s.uv[s.r][far];s.uvf=np.concatenate([s.uv,s.uv[s.r],s.uv[s.r],u1,u2]);Wa=[(s.W[T[F]]*B[...,None]).sum(1) for F,B in s.at];s.Wf=np.concatenate([s.W[s.v],s.W[s.rv],s.W[s.rv],*Wa]);s.th=(.0034 if 'neck_hood' in s.rims else .0021) if name=='shirt' else .0026;s.rise=np.zeros(len(P));s.thr=np.full(len(s.rv),s.th)
        if 'arm_l' in s.rims:                                       # a tank top: a band 11 mm wide along neck and armholes
            nk=np.where(s.rim>=0)[0];nk=nk[s.rim[nk]!=s.rims.index('hem')];q=np.sqrt(((P[:,None]-P[nk][None])**2).sum(2).min(1));s.rise=.0009*f.sst(.0150,.0095,q);s.thr[np.isin(s.rv,nk)]=.0030
        elif 'neck' in s.rims:                                      # the collar: a band 19 mm wide of doubled cloth, it stands out a little and has an edge one can see
            nk=np.where(s.rim==s.rims.index('neck'))[0];q=np.sqrt(((P[:,None]-P[nk][None])**2).sum(2).min(1));s.rise=.0016*f.sst(.0235,.0165,q);s.thr[np.isin(s.rv,nk)]=.0042
    def full(s,P):                                                  # the points of the whole piece, from those of its outer side
        N=f.normals(P,s.TV);P=P+N*s.rise[:,None];R=P[s.rv];n=N[s.rv];a=[];
        for F,B in s.at:q=s.TV[F];a.append(((P[q]*B[...,None]).sum(1),f.unit((N[q]*B[...,None]).sum(1))))
        t=f.unit(a[0][0]-R);h=s.thr[:,None];return np.concatenate([P[s.v],R-t*h*.55-n*h*.42,R-t*h*.25-n*h*1.05,a[0][0]-a[0][1]*h*1.25,a[1][0]-a[1][1]*h*1.2])

# long sleeves go over arm and glove: then both are in the way of the cloth. STD: the WORK of T-shirt and jeans, whose figure has the gloves
import os
def glove(b):
    K=dict(np.load(os.environ['STD']+'/figure.npz'));m=K['pid'][K['T'][:,0]]==3;u,ix=np.unique(K['T'][m],return_inverse=True);return K['P_'+b][u].astype(float),ix.reshape(-1,3),(K['bi'][u].astype(np.uint8),K['bw'][u].astype(np.uint8))
fits={b:f.load('fit_'+b) for b in('strong','slim','heavy')};shirt=Cloth('shirt',fits['strong']['shirt'],dict(hem=.022,neck=.014,neck_open=.024,neck_hood=.016,sleeve_l=.020,sleeve_r=.020,arm_l=.013,arm_r=.013),fits['strong']['Ws']);pants=Cloth('pants',fits['strong']['pants'],dict(cuff_l=.022,cuff_r=.022,waist=.012),fits['strong'].get('Wp'))

LONG='sleeve_l' in shirt.rims and np.abs(fits['strong']['shirt'][shirt.rim==shirt.rims.index('sleeve_l')][:,0]).mean()>.40
