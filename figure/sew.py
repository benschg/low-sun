# Sews the sleeve of one source figure on to the trunk of another: a new source, as get.py would have read it. All men of the library share one skeleton and the ten points round each armhole, a few millimetres apart.
# python -I sew.py <WORK> <trunk source> <sleeve source> <which side is taken: L or R> <out>     both from get.py. The other side is the same sleeve mirrored, in the picture too
import sys,numpy as np
W,a,b,side,out=sys.argv[1:6];A,B=(np.load(f'{W}/{n}.npz') for n in(a,b));assert (A['bones']==B['bones']).all() and np.abs(A['J']-B['J']).max()<1e-4
def tris(D):T=D['L'].reshape(-1,3);uv=D['uv'].reshape(-1,3,2);return D['P'].astype(float),T,uv,uv.mean(1),D['mat']==0
def weld(P):q,i,ix=np.unique(P.round(4),axis=0,return_index=True,return_inverse=True);return i,ix.ravel()
PA,TA,UA,cA,kA=tris(A);PB,TB,UB,cB,kB=tris(B);x0,x1=(.70,1) if side=='L' else (0,.30);s=1 if side=='L' else -1
trunk=kA&(cA[:,0]>.34)&(cA[:,0]<.66)&(cA[:,1]>.146);sl=kB&(cB[:,0]>x0)&(cB[:,0]<x1)&(cB[:,1]>.15)&(cB[:,1]<.56)&(PB[TB].mean(1)[:,2]>.95)
def rim(P,T,ok):
    i,ix=weld(P);t=ix[T[ok]];e=np.sort(np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);return P[i[np.unique(u[c==1])]]
arm=lambda X:X[(np.abs(X[:,0])>.15)&(np.abs(X[:,0])<.21)&(X[:,2]>1.25)]
def way(x):                                                         # the sleeve for side x, with its armhole on that of the trunk
    P=PB*[x*s,1,1];H=arm(rim(P,TB,sl));t=arm(rim(PA,TA,trunk));t=t[t[:,0]*x>0];d=np.linalg.norm(H[:,None]-t[None],axis=2);j=d.argmin(1);assert len(H)==len(t)==len(set(j)),(len(H),len(t));print('side',x,'armhole points',len(H),'moved by mm, at most',round(float(d.min(1).max()*1e3),1))
    D=t[j]-H;q=np.linalg.norm(P[:,None]-H[None],axis=2);w=np.exp(-(q/.045)**2)+1e-9;f=np.exp(-(q.min(1)/.07)**2);o=P+(w[...,None]*D[None]).sum(1)/w.sum(1)[:,None]*f[:,None];near=q.min(1)<1e-4;o[near]=t[j][q[near].argmin(1)];return o
nm=A['groups'].tolist();gb=B['groups'].tolist();allg=nm+[g for g in gb if g not in nm];other=lambda g:g.replace('Bip01 L ','Bip01 # ').replace('Bip01 R ','Bip01 L ').replace('Bip01 # ','Bip01 R ')
WA=np.zeros((len(PA),len(allg)));WA[:,:len(nm)]=A['W'];P=[PA];T=[TA[trunk]];U=[UA[trunk]];Ws=[WA];n=len(PA)
for x in(1,-1):
    w=np.zeros((len(PB),len(allg)))
    for j,g in enumerate(gb):w[:,allg.index(g if x==s else other(g))]+=B['W'][:,j]
    t=TB[sl];u=UB[sl].copy()
    if x!=s:t=t[:,[0,2,1]];u=u[:,[0,2,1]];u[...,0]=1-u[...,0]
    P.append(way(x));T.append(t+n);U.append(u);Ws.append(w);n+=len(PB)
T=np.concatenate(T);np.savez_compressed(f'{W}/{out}.npz',P=np.concatenate(P).astype(np.float32),L=T.ravel().astype(np.int32),S=np.arange(len(T))*3,C=np.full(len(T),3),uv=np.concatenate(U).reshape(-1,2).astype(np.float32),W=np.concatenate(Ws).astype(np.float32),groups=np.array(allg),bones=A['bones'],J=A['J'],mat=np.zeros(len(T),int),mats=np.array(['sewn']));print(out,len(T),'triangles')
