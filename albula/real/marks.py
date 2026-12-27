# what the three flights show along the edge and in the middle of the road, found without an eye: ROAD=lapunt python3 marks.py. half a minute. a thing counts where two of the three have it at the same place
# writes marks.json: posts [metre of the course, side, metres from the middle], mid [from, to] of every painted stroke in the middle, edge [side, from, to, metres from the middle] of the painted lines along the edges
# posts: small and bright, a hand's breadth to a metre outside the asphalt, mostly with a thin shadow. chosen from all that is bright there by the even distance they are set at (things.py)
import concurrent.futures as cf
from way import *
import road as R
from scipy.ndimage import uniform_filter1d as U1,maximum_filter1d as X1,median_filter as MF
ST=.1;UU=np.arange(-7,7.01,.05);M0=len(UU)//2;CH=600;PAD=20
def one(a):
    s=np.arange(a-PAD,a+CH+PAD,ST).clip(0,len(WAY)-1.01);i=s.astype(int);f=(s-i)[:,None];C_=WAY[i]*(1-f)+WAY[i+1]*f;N=RIGHT[i]*(1-f)+RIGHT[i+1]*f;w=hw(s);mid=[];edge=[];post=[]
    for y in R.YEARS:
        B=R.sample(y,C_,N,UU).mean(2);k=lambda n:U1(B,n,axis=1);lane=np.median(B[:,M0-50:M0+51],1)[:,None]+20
        p=(k(3)-np.maximum(np.roll(k(5),6,1),np.roll(k(5),-6,1)))/lane;mid.append(U1(p[:,M0-7:M0+8].max(1),5))
        e=[]
        for o in(-1,1):
            c=np.arange(-20,9);j=(M0+np.round((o*w[:,None]+o*c*.05)/.05)).astype(int).clip(8,len(UU)-9);q=U1(np.take_along_axis(p,j,1),15,axis=0);e.append(q)          # from a metre inside the edge to .4 m outside it
            c=np.arange(1,23);j=(M0+np.round((o*w[:,None]+o*c*.05)/.05)).astype(int).clip(0,len(UU)-1);b=np.take_along_axis(B,j,1);b=U1(U1(b,3,axis=0),3,axis=1);bg=MF(b[::4],(15,1)).repeat(4,0)[:len(b)];post.append((b-bg)/lane)
        edge.append(e)
    n=int(PAD/ST);cut=slice(n,n+int(CH/ST));m=np.median(mid,0)[cut];E=[];P=[]
    for h in(0,1):
        q=np.median([e[h] for e in edge],0)[cut];j=q.argmax(1);E.append(np.c_[q.max(1),w[cut]+(j-20)*.05])
        # where two of the three have something bright within .4 m
        q=[X1(X1(post[2*y+h],9,axis=0),7,axis=1) for y in range(3)];q=np.sort(q,0)[1];v=q.max(1)[n-15:n+int(CH/ST)+15];u=(q.argmax(1)+1)*.05
        for i in np.flatnonzero((v>=X1(v,31))&(v>.16)):
            if 15<=i<len(v)-15:P.append((round(float(a+(i-15)*ST),1),2*h-1,round(float(v[i]),2),round(float((w[n+i-15]+u[n+i-15])),2)))
    return a,m,E,P
def runs(m,gap,least):   # stretches of true, those with a short gap between them joined
    i=np.flatnonzero(m)
    return [(float(v[0]*ST),float((v[-1]+1)*ST)) for v in np.split(i,np.flatnonzero(np.diff(i)>gap/ST)+1) if len(v)>=least/ST] if len(i) else []
if __name__=='__main__':
    with cf.ProcessPoolExecutor(5) as ex:O=sorted(ex.map(one,range(0,len(WAY)-1,CH)),key=lambda o:o[0])
    L=int((len(WAY)-1)/ST);m=np.concatenate([o[1] for o in O])[:L];mid=[(a,b) for a,b in runs(m>.09,.4,1.2)];edge=[]
    for h in(0,1):
        e=np.concatenate([o[2][h] for o in O])[:L]
        for a,b in runs(e[:,0]>.055,3.,8.):q=e[int(a/ST):int(b/ST)];q=q[q[:,0]>.055];edge.append((2*h-1,round(a,1),round(b,1),round(float(np.median(q[:,1])),2),round(float(np.median(q[:,1]-hw(np.arange(a,b,.1)[:len(q)])[:len(q)])),2)))
    # one bright place counts once
    P=[];
    for p in sorted((p for o in O for p in o[3]),key=lambda p:(p[1],p[0])):
        if P and P[-1][1]==p[1] and p[0]-P[-1][0]<2:
            if p[2]>P[-1][2]:P[-1]=p
        else:P.append(p)
    json.dump(dict(posts=P,mid=[(round(a,1),round(b,1)) for a,b in mid],edge=edge),open(HERE+'marks.json','w'),separators=(',',':'))
    d=np.array([b-a for a,b in mid]);g=np.diff([a for a,b in mid]) if len(mid)>1 else np.zeros(1);print('strokes in the middle',len(mid),'from',mid[0][0] if mid else '','to',mid[-1][1] if mid else '','long',np.percentile(d,[5,50,95]).round(1),'from one to the next',np.percentile(g,[5,25,50,75,95]).round(1),'solid',[(round(a),round(b)) for a,b in mid if b-a>6][:20])
    print('lines along the edge',len(edge),[(o,round(a),round(b),u,q) for o,a,b,u,q in edge][:70]);print('bright places beside the edge',len(P))
