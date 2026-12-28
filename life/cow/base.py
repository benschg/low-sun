# The found cow as our base: metres, one skin without gaps, weights for 38 bones, then set straight into a square stand.
# python base.py found.npz bones-out.npz mesh-out.npz          first pass: mesh for the heat weights
# python base.py found.npz heat.npz out.npz straight           second pass: carries the weights over and sets her straight
import sys,numpy as np
from bones import *
from scipy.sparse import coo_matrix,diags
from scipy.sparse.csgraph import connected_components as cc
z=np.load(sys.argv[1]);P0=z['P']@AX.T*SCALE;F=z['F'].astype(int);uv=z['uv'].astype(float);uv[:,1]=1-uv[:,1]
u,first,weld=np.unique(np.round(P0*1e5).astype(int),axis=0,return_index=True,return_inverse=True);weld=weld.ravel();P=P0[first];G=weld[F]
k,body=cc(coo_matrix((np.ones(len(G)*2),(G[:,[0,1]].ravel(),G[:,[1,2]].ravel())),(len(P),)*2),False);skin=body==np.bincount(body).argmax()
if len(sys.argv)<5:
    r=np.full(len(P),-1);r[skin]=np.arange(skin.sum());np.savez(sys.argv[3],P=P[skin],F=r[G[skin[G[:,0]]]]);np.savez(sys.argv[2],names=np.array(names),head=head0,tail=tail0,skin=[n not in('bell','collar','earR','earL') for n in names]);print('points of the skin',skin.sum());sys.exit()
A=coo_matrix((np.ones(len(G)*3),(G[:,[0,1,2]].ravel(),G[:,[1,2,0]].ravel())),(len(P),)*2).tocsr();A=((A+A.T)>0).astype(float);A=diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A
def smooth(x,n,m=None):
    for _ in range(n):y=.5*x+.5*(A@x);x=y if m is None else x+(y-x)*(m[:,None] if x.ndim>1 else m)
    return x
# what the found skeleton says about head, jaw and ears
own=np.zeros((len(P),4));h=[heir(str(n)) for n in z['names']]
for c in range(4):
    for i,g in enumerate(('head','jaw','earR','earL')):
        m=np.array([x==g for x in h])[z['B'][first][:,c]];own[:,i]+=np.where(m,z['W'][first][:,c],0)
own[~skin]=[1,0,0,0];W=np.zeros((len(P),len(names)));W[skin]=np.load(sys.argv[2])['W'];W/=np.maximum(W.sum(1),1e-9)[:,None];hd=W[:,N['head']]+W[:,N['jaw']]
Q=(P-N0[3])@HB;qx,qu,qv=Q.T # head frame as found: right, along the face, out of the forehead
jw=smooth(own[:,1]/np.maximum(own.sum(1),1e-6)*(own.sum(1)>.3),6);er=smooth(own[:,2:]*(np.abs(qx)>.09)[:,None],3)
W[:,N['head']]=hd*(1-jw);W[:,N['jaw']]=hd*jw
for i,s in enumerate('RL'):W*=(1-er[:,i])[:,None];W[:,N['ear'+s]]+=er[:,i]
# heat gives the whole front of the trunk to the shoulder blades; the ridge, the ribs behind and the brisket belong to the chest
x,y,h=np.abs(P[:,0]),P[:,1],P[:,2];st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));f=.9*st(.05,.17,x)*st(1.38,1.22,h)*st(.02,.16,y)
for n in('bladeR','bladeL'):w=W[:,N[n]]*(1-f);W[:,N[n]]-=w;W[:,N['chest']]+=w
f=st(.04,.11,x)
for n in('armR','armL'):w=W[:,N[n]]*(1-f);W[:,N[n]]-=w;W[:,N['chest']]+=w
near=np.exp(-((P[:,1]-.62)/.22)**2)*skin;W=smooth(W,14,np.clip(near*1.2,0,1));W=smooth(W,4,skin*1.);W[~skin]=0;W[~skin,N['head']]=1
for n,a in(('hoof',P[:,1]>-.3),('foot',P[:,1]<-.3)): # horn does not bend
    for s_,q in(('R',P[:,0]>0),('L',P[:,0]<0)):m=a&q&skin&(P[:,2]<.13);f=np.where(m,st(.115,.075,P[:,2]),0);W*=(1-f)[:,None];W[:,N[n+s_]]+=f
W[W<.004]=0;W/=W.sum(1)[:,None]
print('largest share of each bone',{n:round(float(W[:,i].max()),2) for i,n in enumerate(names) if W[:,i].max()<.8})
# straight: head forward, square feet
R,T=straighten();X=np.einsum('vb,bvi->vi',W,np.einsum('bij,vj->bvi',R,P)+T[:,None])
# the belly hung very low: 5 cm up, fading out toward ribs, udder and brisket
w=st(-.66,-.35,X[:,1])*st(.28,.02,X[:,1])*st(.95,.55,X[:,2])*skin;X[:,2]+=.050*w
X[:,2]-=min(X[X[:,2]<.2,2].min(),0)
np.savez(sys.argv[3],P=X,F=G,F0=F,uv=uv,weld=weld,W=W,skin=skin,body=body,own=own,first=first);print('highest at the withers %.3f'%X[(np.abs(X[:,1]-.2)<.15)&skin,2].max(),'size',X.min(0).round(3),X.max(0).round(3))
