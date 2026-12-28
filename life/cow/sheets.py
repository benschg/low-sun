# the sheets of the picture: hers, cut once more under the collar so that the head can be larger, and the added parts. python sheets.py base.npz out.npz
import sys,numpy as np
from parts import *
from bones import names
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
z=np.load(sys.argv[1]);P,G,F0,uv,weld,skin=z['P'],z['F'],z['F0'],z['uv'],z['weld'],z['skin']
# open rims of the mouth, the eyes and the horn roots are closed with a dark lining
e={}
for a,b in np.concatenate([G[:,[0,1]],G[:,[1,2]],G[:,[2,0]]]):e[(a,b)]=1
rim={a:b for a,b in e if (b,a) not in e};caps=[];seen=set()
for s in list(rim):
    if s in seen:continue
    l=[s];seen.add(s)
    while rim.get(l[-1]) not in(None,s) and rim[l[-1]] not in seen:l.append(rim[l[-1]]);seen.add(l[-1])
    if len(l)>30 and skin[l[0]]:caps.append(l)
print('openings closed',[(len(l),P[l].mean(0).round(2).tolist()) for l in caps])
O=(CT+CB)/2;Y=(CT-CB)/np.linalg.norm(CT-CB);Z=np.cross([1,0,0],Y);Z*=np.sign(Z[1]);C=P[G].mean(1);d=(C-O)@Z;k,isl=cc(coo_matrix((np.ones(len(F0)*2),(F0[:,[0,1]].ravel(),F0[:,[1,2]].ravel())),(len(uv),)*2),False);isl=isl[F0[:,0]];big=np.bincount(isl).argmax()
head=isl.max()+1;lab=isl.copy();lab[(isl==big)&(d>0)&(C[:,2]>.5)]=head;U=uv[F0]*3.2 # about metres
sc=np.ones(len(F0));sc[lab==head]=1.6
for i in np.unique(lab):
    m=lab==i;c=C[m].mean(0)
    if i in(head,big):continue
    sc[m]=1.25 if c[2]<.1 else 1.5 if c[1]>.7 else .85 if c[1]<-1. else 1.
b_=z['body'][G[:,0]];eyes=np.array([(b_==b).sum()==180 for b in range(b_.max()+1)])[b_];sc[eyes]=1.35;horn=(~skin[G[:,0]])&~eyes;sc[horn]=1.05
U=U*sc[:,None,None]
few=np.bincount(lab)[lab]<5;U[few]=U[few]-U[few].min(1)[:,None];lab[few]=head+1 # scraps of the soles share one place
AP=[P];AF=[G];AU=[U];AL=[lab];n=len(P);j=1000;pn={}
def add(k,p,f,t):
    global n,j;AP.append(p);AF.append(f+n);AU.append(t);AL.append(np.full(len(f),j));pn[k]=(n,len(p),j);n+=len(p);j+=1
for i,l in enumerate(caps):
    m=len(l);f=np.array([[l[(k+1)%m]-n,l[k]-n,0] for k in range(m)]);q=(P[l].mean(0)-[0,.03,-.005])[None];t=np.zeros((m,3,2));t[:,0]=[.012,0];t[:,2]=[.006,.012];add('cap%d'%i,q,f,t)
# the tail: its middle and thickness at heights
T=[]
for h in np.arange(.28,.62,.03):m=skin&(P[:,1]<-1.12)&(np.abs(P[:,2]-h)<.02);q=P[m];c=(q.min(0)+q.max(0))/2;T.append((h,c[0],c[1],np.hypot(*(q-c)[:,:2].T).mean()))
T=np.array(T);print('tail',T.round(3)[::3].tolist())
S=(P,G[skin[G[:,0]]]);col,info=collar(S);A,I,R,cl=bell();tas=tassel(T);tas[2][:]+=(np.arange(len(tas[1]))%9*.026)[:,None,None]*[1,0] # nine kinds of tufts, used over and over
for k,p,s in(('tassel',tas,.45),('collar',col,1.2),('buckle',buckle(info),1.),('bell_out',A,1.25),('bell_in',I,.45),('bell_ring',R,.6),('clapper',cl,.45)):add(k,p[0],p[1],p[2]*s)
AP,AF,AU,AL=map(np.concatenate,(AP,AF,AU,AL));o=np.unique(AL);shift={l:i for i,l in enumerate(o)};off=np.array([shift[l] for l in AL]);AU=AU-np.array([AU[AL==l].min((0,1)) for l in o])[off][:,None]+np.stack([off%12*4.,off//12*4.],1)[:,None]
# corners become points: same place, same sheet, same uv
key=np.round(AU.reshape(-1,2)*1e5).astype(np.int64);un,first,inv=np.unique(np.stack([AF.ravel(),np.repeat(AL,3),key[:,0],key[:,1]],1),axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
old=np.concatenate([uv[F0].reshape(-1,2),np.full(((len(AF)-len(F0))*3,2),-1.)])[first]
np.savez(sys.argv[2],AP=AP,weld=AF.ravel()[first],F=inv.reshape(-1,3),U=AU.reshape(-1,2)[first],lab=AL,old=old,W=z['W'],nskin=len(P),skin=skin,eyes=eyes,horn=horn,head=head,big=big,parts=np.array([[k_,*map(str,v_)] for k_,v_ in pn.items()]))
vol=lambda f:np.einsum('ij,ij->',AP[f[:,0]]-AP[f].mean((0,1)),np.cross(AP[f[:,1]]-AP[f].mean((0,1)),AP[f[:,2]]-AP[f].mean((0,1))))/6*1000
print('litres inside (must be positive; the hollow bell_in and the linings not):',{'skin':round(vol(S[1]),1),**{'body%d'%b:round(vol(G[b_==b]),3) for b in np.unique(b_) if not skin[G[b_==b][0,0]]},**{k:round(vol(AF[AL==v[2]]),3) for k,v in pn.items()}})
print('the collar hangs down to',(info[0]-info[2]*np.interp(np.pi,info[4],info[5])).round(3));print('triangles',len(AF),{k:int((AL==v[2]).sum()) for k,v in pn.items()},'neck radius',info[5].round(2)[::6])
