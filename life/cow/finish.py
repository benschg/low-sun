# puts mesh, weights, the three steps of detail and the movements into the file of the game: python finish.py all.npz steps.npz outfolder
import sys,os,numpy as np
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from bones import names,N as BN,head as BH
import pack
from scipy.spatial import cKDTree
z=np.load(sys.argv[1]);AP,F,UV,lab,weld,W0,ns=z['AP'],z['F'].copy(),z['uv'],z['lab'],z['weld'],z['W'],int(z['nskin']);P=AP[weld];part={r[0]:(int(r[1]),int(r[2]),int(r[3])) for r in z['parts']}
A=P[F];FN=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);VN=np.zeros_like(AP)
for c in range(3):np.add.at(VN,weld[F[:,c]],FN)
W=np.zeros((len(AP),len(names)));W[:ns]=W0
for k,(a,n,j) in part.items():
    s=slice(a,a+n)
    if k in('collar','buckle'):W[s,BN['collar']]=1
    elif k[:4]=='bell' or k=='clapper':W[s,BN['bell']]=1
    else:
        d,i=cKDTree(AP[:ns]).query(AP[s],8);w=1/(d+.004);w/=w.sum(1)[:,None];W[s]=(W0[i]*w[:,:,None]).sum(1)
        if k=='tassel':
            for t in range(a,a+n,3):W[t:t+3]=W[t:t+2].mean(0)
            c=AP[s].reshape(-1,3,3).mean(1);VN[s]=np.repeat(np.stack([c[:,0]+.01,c[:,1]+1.19,.008+0*c[:,0]],1),3,0)
        else:W[s]=0;W[s,BN['jaw']]=W[s,BN['head']]=.5
VN/=np.linalg.norm(VN,axis=1)[:,None]+1e-12
o=np.argsort(-W,axis=1)[:,:4];w=np.take_along_axis(W,o,1);w[w<.012]=0;w/=w.sum(1)[:,None]
xt=np.load(sys.argv[2])['extra'].astype(int);weld=np.r_[weld,xt[:,0]];UV=np.concatenate([UV,UV[xt[:,1]]]);P=AP[weld] # points of the last step whose place and colour come from two
L=[np.load(sys.argv[2])['F%d'%i] for i in range(3)]
import anim
anim.NECK=(AP[:ns],W0);C=anim.clips()
# only the points in use
use=np.unique(np.concatenate([l.ravel() for l in L]));r=np.full(len(P),-1);r[use]=np.arange(len(use));L=[r[l] for l in L]
ok=pack.write(sys.argv[3],'cow',P[use],VN[weld][use],np.stack([UV[use,0],1-UV[use,1]],1),o[weld][use],w[weld][use],L,C,names,[.42,1.29,1.50])
import json;f=sys.argv[3]+'/cow.json';j=json.load(open(f));j['coats']=['c','c2','c3','c4','c5'];json.dump(j,open(f,'w'),separators=(',',':')) # her colour pictures
# feet on the ground must not slide
h,v,ix,cl=pack.read(sys.argv[3]+'/cow.json')
for c in('walk','trot'):
    q=h['clips'][c];X=np.array([pack.posed(v,cl[q['first']+i]) for i in range(q['n'])]);sp=q['stride']*q['fps']/q['n']
    for b in('hoofR','hoofL','footR','footL'):
        i=np.where((v['b'][:,0]==names.index(b))&(v['p'][:,2]<.006))[0];V=(np.roll(X[:,i],-1,0)-X[:,i])*q['fps'];g=(X[:,i,2]<.004)&(np.roll(X[:,i,2],-1,0)<.004);s=V[g];print('  ',c,b,'on the ground %.0f%% of the time, slides at most %.3f m/s against %.2f m/s, lowest %.1f mm'%(100*g.any(1).mean(),np.abs(s+[0,sp,0]).max() if len(s) else -1,sp,X[:,i,2].min()*1000))
sys.exit(not ok)
