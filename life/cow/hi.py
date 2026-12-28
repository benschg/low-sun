# the fine skin (python hi.py step out.npz), and all other parts, for low.py (Blender)
import sys,time,numpy as np
from parts import *
t0=time.time();B=body();P,F=mesh(B,float(sys.argv[1]),(-.46,-1.03,-.02),(.46,1.46,1.72))
# the half for x >= 0, cut clean at the middle: points near it are put on it
from scipy.sparse import coo_matrix
def smooth(P,F,n,w):
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);A=coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(P),)*2).tocsr();A=A+A.T;d=np.asarray(A.sum(1)).ravel()[:,None]
    for i in range(n):
        for k in(.5,-.52):P=P+k*w[:,None]*(A@P/d-P)
    return P
u=(P-HO)@HU;v=(P-HO)@HV;head=(P[:,1]>.9)&(v>-.27);w=np.where(head|(P[:,2]<.13),0.,1.);P=smooth(P,F,6,w)
np.savez(sys.argv[2],P=P,F=F,u=u,head=head);print('skin',len(P),len(F))
c,info=collar(B);A,I,ring,cl=bell();e=eye();o={}
L=dict(ear_f=ear(True),ear_b=ear(False),horn=horn(),eye=e,earhair=earhair())
for n,p in list(L.items()):
    if n in('ear_f','ear_b'):pass
    L[n+'_m']=mirror(p)
L.update(tassel=tassel(),collar=c,buckle=buckle(info),bell_out=A,bell_in=I,bell_ring=ring,clapper=cl)
for n,(p,f,t) in L.items():o['P_'+n]=p;o['F_'+n]=f;o['T_'+n]=t
np.savez(sys.argv[2][:-4]+'_parts.npz',**o);print({n:len(p[1]) for n,p in L.items()},sum(len(p[1]) for p in L.values()),'%.0f s'%(time.time()-t0))
