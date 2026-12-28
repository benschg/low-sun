# Shorts in each of the postures kept with the figure: what the simulation left (drape.py ... legs=1), its low, wide part, clear of thigh and calf, and inside the T-shirt where that lies over them.
# blender ... -P legs.py -- <build>        in the WORK of the shorts, STD: the WORK of T-shirt and jeans -> WORK/legs_<build>.npz (D_<shape>: metres at rest, for the points of rest_pants)
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import fig as f,numpy as np,json
b=f.args()[0];F=f.load('fit_'+b);Q=F['pants'];R=f.load('rest_pants');T=R['T'];B=f.load('body_'+b);W=B['Wg'];n=f.BONES;su=lambda *q:W[:,[i for i,x in enumerate(n) if any(k in x for k in q)]].sum(1);wp,wb=f.four(F['Wp'] if 'Wp' in F else R['Wg']),f.four(W);z=B['P'][:,2]
STD=os.environ['STD'];RS=dict(np.load(STD+'/rest_shirt.npz'));TF=np.load(STD+'/figure.npz');TF={k:TF[k] for k in('T','bi','bw','P_'+b)};FO=np.load(STD+'/folds_'+b+'.npz');ns=json.load(open(STD+'/parts.json'))[0]['n']
free=1-f.sst(.585,.655,Q[:,2]);r=f.Around(len(Q),T);r2=f.Around(len(Q),T,False);o={};ok=(z>.25)&(z<.82)&(su('arm','hand')<.05);BT=B['T'][ok[B['T']].all(1)];ca=su('calf','foot','ball')>.6;th=su('calf','foot','ball')<.4;nv=len(np.unique(np.stack([RS['T'].ravel(),RS['tuv'].ravel()],1),axis=0));TS=TF['T'][(TF['T']<nv).all(1)].astype(int);room=np.where(free>.02,.004,-1.)   # TS: the outer side of the T-shirt alone
def bent(J,a):                                                       # the same posture with both knees opened by a degrees
    J=np.array(J,float);J[:,:4]/=np.linalg.norm(J[:,:4],axis=1,keepdims=True);G=f.JOINT
    for s in('_l','_r'):
        t_,c_=n.index('thigh'+s),n.index('calf'+s);R=lambda i:f.qmat(J[i,:4]);u,v=R(t_)@(G['calf'+s]-G['thigh'+s]),R(c_)@(G['foot'+s]-G['calf'+s]);x=f.unit(np.cross(v,u));h=np.radians(a)/2;q=np.r_[np.cos(h),x*np.sin(h)];M=f.axis(x,2*h);K=R(c_)@G['calf'+s]+J[c_,4:]
        for i in[i for i,m in enumerate(n) if m.endswith(s) and any(y in m for y in('calf','foot','ball'))]:w0,v0=J[i,0],J[i,1:4].copy();J[i,0]=q[0]*w0-q[1:]@v0;J[i,1:4]=q[0]*v0+w0*q[1:]+np.cross(q[1:],v0);J[i,4:]=M@(J[i,4:]-K)+K
    return J.tolist()
def legs_of(Z,k):                                                   # what the cloth must stay clear of. where calf and thigh lie on each other there is no room for cloth
    if k not in('tuck','toe','heel'):return f.Surface(Z,BT)
    if Q[:,2].min()>f.JOINT['calf_l'][2]:return f.Surface(Z,BT[~ca[BT].all(1)])   # a hem above the knee goes round the thigh alone, its back edge lies in the crease of the knee
    sf=f.Surface(Z,BT[th[BT].all(1)]);d,_,_=sf.front(Z[BT].mean(1));return f.Surface(Z,BT[~(ca[BT].all(1)&(B['P'][BT].mean(1)[:,1]>-.02)&(d<.03)&(d>-.12))])
E_,_,_=f.edges(T);L0=np.linalg.norm(Q[E_[:,0]]-Q[E_[:,1]],axis=1)
def whole(V,it=80,most=1.15):                                       # cloth does not stretch: edges longer than this draw their ends together
    for _ in range(it):
        d=V[E_[:,1]]-V[E_[:,0]];l=np.linalg.norm(d,axis=1);o_=np.maximum(l-L0*most,0);i=np.where(o_>1e-5)[0]
        if not len(i):break
        c=d[i]/l[i,None]*o_[i,None]*.5;m=np.zeros_like(V);k_=np.zeros(len(V));np.add.at(m,E_[i,0],c);np.add.at(m,E_[i,1],-c);np.add.at(k_,E_[i].ravel(),1);V=V+m/np.maximum(k_,1)[:,None]*1.2
    return V
def crease(V,Ja,up=.07):                                            # short legs: what lies in the calf or beyond it is pushed up the thigh by it, into the crease of the knee
    Z=f.skin(B['P'],*wb,Ja);Jn=np.array(Ja,float);M_=np.zeros(len(V));way=np.zeros_like(V)
    for s,x in(('_l',1),('_r',-1)):
        i=n.index('thigh'+s);R=f.qmat(Jn[i,:4]/np.linalg.norm(Jn[i,:4]));d=f.unit(R@(f.JOINT['thigh'+s]-f.JOINT['calf'+s]));c=f.Surface(Z,BT[ca[BT].all(1)&(B['P'][BT][:,:,0]*x>0).all(1)])
        for k_ in np.where((Q[:,0]*x>0)&(free>.5))[0]:
            q=V[k_];far=0.
            while far<up:
                h=c.t.ray_cast(q+d*1e-4,d,up-far)
                if h[0] is None:break
                far+=h[3]+1e-4;q=np.array(h[0])
            if far:M_[k_]=far+.004
            way[k_]=d
    w=r2.smooth(M_[:,None],3)[:,0];w=np.maximum(w,M_);w=r2.smooth(w[:,None],2)[:,0];return V+way*(np.maximum(w,M_)*free)[:,None]
OPEN=dict(tuck=(4,-4),toe=(4,-4),heel=(12,8,4,-3))                  # the game does not hold a posture to the degree: in a long heel slide the knees open by 10
for k in('ward','tuck','toe','heel','loose'):
    J=json.load(open(f'{f.WORK}pose_{k}_{b}.json')) if k!='loose' else [[1,0,0,0,0,0,0]]*len(n);p=lambda X,w:f.skin(X,*w,J);Z=p(B['P'],wb);dr=f'{f.WORK}drape_legs_{b}_{k}.npz';z_=np.load(dr);D,X=z_['D'],z_['X'];print(b,k)
    under=legs_of(Z,k);e,_,_=f.edges(T);q=np.abs(np.linalg.norm(X[e[:,0]]-X[e[:,1]],axis=1)/np.maximum(np.linalg.norm(Q[e[:,0]]-Q[e[:,1]],axis=1),1e-5)-1);q=np.minimum(q,2);m=np.zeros(len(Q));np.maximum.at(m,e[:,0],q);np.maximum.at(m,e[:,1],q);bad=1-np.exp(-(r2.smooth(m,6)/.45)**2);bad=(r2.smooth(np.maximum(bad,r2.smooth(bad,8)),6)*(k in('tuck','toe','heel')))[:,None]   # where cloth was caught and pulled about: only its wide shape
    D=r.smooth(D,9 if k in('tuck','toe','heel') else 6,.5);D=(D+(r.smooth(D,60,.5)-D)*bad)*free[:,None];V=p(Q+D,wp);keep=lambda V:p(Q,wp)+(V-p(Q,wp))*free[:,None]
    top=p(TF['P_'+b][:ns].astype(float)+FO[k if k!='stand' else 'ward'][:ns],(TF['bi'][:ns],TF['bw'][:ns]));sh=f.Surface(top,TS);e,_,c=f.edges(TS);edge=top[np.unique(e[c==1])]
    for it in range(3):
        V=keep(f.fit(V,T,under,room,8,2));d,N,_=sh.front(V);q=np.linalg.norm(V-_,axis=1);far=np.array([np.min(((edge-x)**2).sum(1)) for x in _])**.5;m=(d>-.004)&(q<.03)&(Q[:,2]>.56)&(far>.004)&((f.normals(V,T)*N).sum(1)>.3);print('   outside the shirt',int(((d>0)&m).sum()),'points, most mm',round(float(d[m&(d>0)].max()*1e3) if (m&(d>0)).any() else 0,1))
        if it<2:a=N*(np.clip(d+.004,0,.02)*m)[:,None];V=V-r2.smooth(a,2)*1.3
    V=V+(r.smooth(V,6,.5)-V)*bad*free[:,None]
    for it in range(3):
        for a in(*OPEN.get(k,()),0) if k in OPEN else():
            Ja=bent(J,a);U=f.unskin(V,*wp,J);Va=f.fit(f.skin(U,*wp,Ja),T,legs_of(f.skin(B['P'],*wb,Ja),k),room,8,3);V=keep(whole(p(f.unskin(Va,*wp,Ja),wp)))
    V=keep(r2.smooth(V-p(Q,wp),2)+p(Q,wp)) if k in OPEN else V;V=keep(whole(V))
    if k in OPEN and Q[:,2].min()>f.JOINT['calf_l'][2]:
        for it in range(2):
            for a in(8,0) if k=='heel' else(3,0):Ja=bent(J,a);V=keep(p(f.unskin(crease(f.skin(f.unskin(V,*wp,J),*wp,Ja),Ja),*wp,Ja),wp))
            V=keep(whole(V));V=keep(f.fit(V,T,under,room,8,2))
    dd,_,_=under.front(V);print('   under the skin',int(((dd<0)&(free>.5)).sum()),'points, deepest mm',round(float(-dd[free>.5].min()*1e3),1));o['D_'+k]=f.unskin(V,*wp,J)-Q;print('   farthest from its place at rest, mm',round(float(np.linalg.norm(o['D_'+k],axis=1).max()*1e3)))
o['D_stand']=o['D_ward'];f.save('legs_'+b,**o)
