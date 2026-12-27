# the exact middle, width and height of the road, every metre from top to bottom: ROAD=lapunt python3 road.py. a minute the first time, for the pictures, then seconds
# it begins with the line of swissTLM3D (route.json) and finds the edges of the asphalt beside it in three flights at a tenth of a metre, of 2019, 2022 and 2025. along every metre the colour of the lane itself is taken, and on each side the edge is where the picture turns from it to something else, as one line that does not jump along the road (the cheapest path). the white line along the edge counts for it as well. an edge has to show in two flights: shade falls elsewhere in each of them. where only one side is sure the other lies as far away as before and after
# where two flights show the white line in the middle of the road, that is the middle; the edges then only give the width. the map's line is asked at the end, as a witness
# (the road from the Heuberge was found otherwise, by heuberg/real/road.py. on these roads, seven metres wide in dry alpine grass, that ran up to 1.5 m beside the painted middle)
# writes trace.npz: Q the middle, S0 its metres on route.json, L and R the edges beside it, src 1 where both were seen, w the width without lay-bys and mouths of side roads, z the height
# near/<year>_<E>_<N>.jpg: the pictures, 100 x 100 m. not kept in git
import sys,warnings,urllib.request,concurrent.futures as cf
from load import *
from scipy.spatial import cKDTree
warnings.filterwarnings('ignore','All-NaN')
from scipy.ndimage import gaussian_filter1d as G1,median_filter as MF,uniform_filter1d as U1
YEARS=(2019,2022,2025);DIR=HERE+'near/';os.makedirs(DIR,exist_ok=True);U=np.arange(-9,9.01,.1);M0=len(U)//2
def get(j):
    y,e,k=j;f=DIR+f'{y}_{e}_{k}.jpg'
    if os.path.exists(f):return 0
    u='https://wms.geo.admin.ch/?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ch.swisstopo.swissimage-product&STYLES=&CRS=EPSG:2056&BBOX=%d,%d,%d,%d&WIDTH=1000&HEIGHT=1000&FORMAT=image/jpeg&TIME=%d'%(e,k,e+100,k+100,y)
    for t in range(3):
        try:d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'python'}),timeout=60).read();break
        except Exception:
            if t==2:raise
    assert d[:3]==b'\xff\xd8\xff',d[:200];open(f,'wb').write(d);return len(d)
def fetch(Q):
    n=right(Q);P=np.concatenate([Q[::4]+n[::4]*o for o in(-14,0,14)]);C=sorted({(int(e//100)*100,int(k//100)*100) for e,k in P})
    with cf.ThreadPoolExecutor(6) as ex:g=list(ex.map(get,[(y,*c) for y in YEARS for c in C]))
    print(len(C),'squares,',sum(v>0 for v in g),'fetched,',round(sum(g)/1e6,1),'MB')
def sample(y,Q,n,U):   # RGB beside every metre, black where there is no picture
    E=Q[:,None]+n[:,None]*U[None,:,None];o=np.zeros(E.shape[:2]+(3,),np.float32);a=(E[...,0]//100).astype(int);b=(E[...,1]//100).astype(int);k=a*100000+b
    k=k.ravel();q_=np.argsort(k,kind='stable');v_,i0=np.unique(k[q_],return_index=True);x_,z_,o_=E[...,0].ravel(),E[...,1].ravel(),o.reshape(-1,3)
    for v,m in zip(v_,np.split(q_,i0[1:])):
        p,q=v//100000,v%100000;f=DIR+f'{y}_{p*100}_{q*100}.jpg'
        if not os.path.exists(f):continue
        A=cv2.imread(f)[...,::-1];o_[m]=A[((q*100+100-z_[m])*10).astype(int).clip(0,999),((x_[m]-p*100)*10).astype(int).clip(0,999)]
    return o
LO,HI=1.6,6.5;UU=np.arange(round(LO*10),round(HI*10)+1)   # an edge is looked for between these distances from the line, metres
def score(D,W,sg):   # how much every place on one side looks like the edge: D how unlike the lane each place is, W how much of a white stroke. sg -1 left, +1 right
    c=np.concatenate([np.zeros((len(D),1)),np.cumsum(D,1)],1);u=UU;i=M0+sg*u;w=6;out=(c[:,i+w+1]-c[:,i+1])/w if sg>0 else (c[:,i]-c[:,i-w])/w;ins=(c[:,i+1]-c[:,i-w+1])/w if sg>0 else (c[:,i+w]-c[:,i])/w
    # everything between the middle and the edge has to be lane: what is unlike it further in costs
    acc=np.array([(c[:,M0+q+1]-c[:,M0+5]) if sg>0 else (c[:,M0-5]-c[:,M0-q]) for q in u]).T/10;g=np.clip(out,0,.35)-1.2*np.clip(ins,0,.35)-.10*np.maximum(0,acc-.25)
    # the white line along the edge: the asphalt ends a hand's breadth outside it
    return g+.9*np.clip(W[:,i-sg*2],0,.28)
def way(g,prior):   # the edge as one line down the road that does not jump: the cheapest path
    g=g-prior;S=np.empty_like(g);B=np.zeros(g.shape,np.int8);S[0]=g[0];r=np.arange(g.shape[1])
    for t in range(1,len(g)):
        q=S[t-1];cand=np.full((5,len(q)),-1e9);cand[2]=q;cand[1,1:]=q[:-1]-.035;cand[3,:-1]=q[1:]-.035;cand[0,2:]=q[:-2]-.10;cand[4,:-2]=q[2:]-.10;b=cand.argmax(0);S[t]=cand[b,r]+g[t];B[t]=2-b
    k=int(S[-1].argmax());p=np.empty(len(g),int)
    for t in range(len(g)-1,-1,-1):p[t]=k;k-=B[t,k]
    return p
def colours(y,Q,n):   # how unlike the lane every place beside it is, 0 to .5
    A=sample(y,Q,n,U);V=np.log(G1(A,2.5,axis=0)+12);mid=np.median(V[:,M0-11:M0+12],1);mid=G1(MF(mid,(15,1)),4,axis=0);d=V-mid[:,None];br=d.mean(2);col=d-br[...,None]
    D=np.minimum(np.sqrt((3.2*col**2).sum(2)+np.where(br>0,.55,.22)*np.minimum(abs(br),.6)**2),.5);D[(br>.18)&(abs(col).max(2)<.06)]=0;B=A.mean(2);k=lambda w:U1(B,w,axis=1);W=(k(2)-np.maximum(np.roll(k(3),4,1),np.roll(k(3),-4,1)))/(np.median(B[:,M0-15:M0+16],1)[:,None]+20);W[:,:8]=W[:,-8:]=0;return D,G1(np.clip(W,0,.5),1.5,axis=0)   # shade counts less than light. white paint belongs to the lane
def vote(E,near=.35):   # of three flights the mean of the two that are nearest to each other, if they say the same
    d=np.stack([abs(E[0]-E[1]),abs(E[1]-E[2]),abs(E[0]-E[2])]);k=d.argmin(0);a=np.stack([E[0]+E[1],E[1]+E[2],E[0]+E[2]])/2;i=np.arange(E.shape[1]);return np.where(d[k,i]<near,a[k,i],np.nan)
def fill(v,s):ok=np.isfinite(v);return np.interp(s,s[ok],v[ok])
def one(a):D,W=colours(*a);return score(D,W,-1).astype(np.float32),score(D,W,1).astype(np.float32)
def edges(Q,MAP):   # each flight in a process of its own. at every place the middle one of the three flights counts, so an edge has to show in two of them, and the shade of one alone is none
    n=right(Q);P=np.array(list(POOL.map(one,[(y,Q,n) for y in YEARS])));s=np.arange(len(Q));o=G1(beside(Q,MAP),6);E=[];C=[]
    for k,sg in((0,-1),(1,1)):
        # a gentle pull to where the edge would be if the map's line were the middle of a lane of the usual width
        far=np.maximum(0,abs(UU[None]/10-(sg*o[:,None]+FRAME['WIDTH']/2))-.4);pr=.03*np.minimum(far,2.5)**1.5;g=np.median(P[:,k],0);p=way(g,pr);E.append(sg*(UU[p]/10+.05));C.append(U1(g[s,p],7))
        P[:,k,:,0]=0
    single=np.array([[sg*(UU[way(P[y,k],.03*np.minimum(np.maximum(0,abs(UU[None]/10-(sg*o[:,None]+FRAME['WIDTH']/2))-.4),2.5)**1.5)]/10+.05) for k,sg in((0,-1),(1,1))] for y in range(3)]) if QUICK is False else None
    l,r=E;seen=[c>.05 for c in C];src=np.where(seen[0]&seen[1],1,np.where(seen[0]|seen[1],2,0))
    for a,b,p,q in EYE.get('edges',[]):m=(S_>=a)&(S_<=b);l[m]=p;r[m]=q;src[m]=1      # read off by eye, metres of route.json: left and right edge beside the middle there
    # where only one side is seen, the other lies as far away as before and after
    wd=MF(fill(np.where(src==1,r-l,np.nan),s),61);l=np.where(~seen[0]&seen[1]&(src!=1),r-wd,l);r=np.where(seen[0]&~seen[1]&(src!=1),l+wd,r);return l,r,src,single
def again(Q,S0,o):   # the line moved by o to the right, at even steps again
    Q=Q+right(Q)*o[:,None];d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];S=np.arange(0,d[-1],1.);return np.c_[np.interp(S,d,Q[:,0]),np.interp(S,d,Q[:,1])],np.interp(S,d,S0)
def stroke(a):   # the painted line in the middle: per quarter metre the narrow bright stroke within 1.6 m of the line
    y,P,N=a;V=np.arange(-2.6,2.61,.05);A=sample(y,P,N,V).mean(2);k=lambda w:U1(A,w,axis=1);p=k(3)-np.maximum(np.roll(k(5),6,1),np.roll(k(5),-6,1));p[:,:20]=p[:,-20:]=-99;p=p/(np.median(A,1)[:,None]+20);j=p.argmax(1);return np.where(p[np.arange(len(p)),j]>.07,V[j],np.nan)
def beside(Q,R):   # how far to the right of Q the line R lies, per metre
    n=right(Q);j=cKDTree(R).query(Q)[1];return ((R[j]-Q)*n).sum(1)
def paint(Q,MAP):   # how far to the right of the line the paint lies, per metre: where two flights have it at the same place within .15 m, and not farther than .8 m from the map's line. between two strokes, up to 25 m, straight on. not a number where there is none
    S=np.arange(0,len(Q)-1,.25);i=S.astype(int);f=(S-i)[:,None];P=Q[i]*(1-f)+Q[i+1]*f;N=right(Q);N=N[i]*(1-f)+N[i+1]*f;E=np.array(list(POOL.map(stroke,[(y,P,N) for y in YEARS])));m=vote(np.nan_to_num(E,nan=1e6)+np.array([0,1e3,2e3])[:,None]*np.isnan(E),.15);m[~(abs(m)<3)]=np.nan
    m=np.array([np.nanmedian(q) if np.isfinite(q).sum()>1 else np.nan for q in(m[max(0,4*s-6):4*s+7] for s in range(len(Q)))]);m[abs(m-beside(Q,MAP))>.8]=np.nan;ok=np.flatnonzero(np.isfinite(m));s=np.arange(len(Q))
    if len(ok)<2:return m
    k=np.searchsorted(ok,s).clip(1,len(ok)-1);gap=ok[k]-ok[k-1];v=np.interp(s,ok,m[ok]);v[(gap>25)&~np.isfinite(m)|(s<ok[0])|(s>ok[-1])]=np.nan;return v
runs=lambda q,g=6,k=7:[(int(v[0]),int(v[-1])) for v in np.split(np.flatnonzero(q),np.flatnonzero(np.diff(np.flatnonzero(q))>g)+1) if len(v)>k]
if __name__=='__main__':
    POOL=cf.ProcessPoolExecutor(3);R0=np.array(json.load(open(HERE+'route.json'))['line']);Q=even(R0);S0=np.arange(len(Q),dtype=float);fetch(Q)
    # corners of the map's line rounded a little first
    MAP=even(R0,.25);Q=np.c_[G1(Q[:,0],2.,mode='nearest'),G1(Q[:,1],2.,mode='nearest')]
    for it in range(3):
        S_=S0;QUICK=True;l,r,src,P=edges(Q,MAP);w=r-l;s=np.arange(len(Q));wide=G1(MF(w,61),8);m=(l+r)/2
        # a lay-by or the mouth of a side road on one side does not move the middle: where the road is much wider than before and after, the edge that stays in line counts
        out=w>wide+.9;pl,pr=MF(l,61),MF(r,61);m=np.where(out,np.where(abs(l-pl)<abs(r-pr),l+wide/2,r-wide/2),m);p=paint(Q,MAP);own=m.copy();m=np.where(np.isfinite(p),p,MF(m,9));o=G1(m,[4,3,3][it]);print(it,'paint seen on %d %%, there the edges alone would put the middle off by'%(np.isfinite(p).mean()*100),np.nanpercentile(abs(p-own),[50,90,99]).round(2),'moved by',np.percentile(abs(o),[50,90,99,100]).round(2),'edges seen: both %d %%, one %d %%, none %d %%'%tuple((src==k).mean()*100 for k in(1,2,0)));Q,S0=again(Q,S0,o)
    M=np.array(json.load(open(HERE+'moved.json'))['knots']);Q,S0=again(Q,S0,G1(np.interp(np.arange(len(Q)),M[:,0],M[:,1]),2));S_=S0;QUICK=False;l,r,src,P=edges(Q,MAP);w=r-l;n=right(Q);s=np.arange(len(Q));p=paint(Q,MAP);mp=beside(Q,MAP);has=np.isfinite(p)
    # where there is paint the lane is as wide on both sides of it: rock, a yard or a low wall beside the asphalt is taken for road now and then, but hardly ever on both sides at once, so the nearer edge counts
    l=np.where(has,np.maximum(l,-np.minimum(-l,r)-.35),l);r=np.where(has,np.minimum(r,np.minimum(-l,r)+.35),r);w=r-l
    # the width without lay-bys: what a third of the metres round about do not exceed
    wd=np.array([np.percentile(w[max(0,i-25):i+26][src[max(0,i-25):i+26]>0] if (src[max(0,i-25):i+26]>0).sum()>8 else w[max(0,i-60):i+61],35) for i in s]);wd=G1(MF(wd,15),5)
    # heights: the middle one of the ground beside the middle, a metre to each side. at a bridge the ground is that of the stream or the track beneath it, so there the deck of the surface model counts (BRIDGES in frame.json, metres of route.json). below rock (ROOFS) neither knows the road, so it goes straight on between the two ends
    GR,TP=heights('ground'),heights('top');u=np.arange(-1,1.01,.25);E=Q[:,None]+n[:,None]*u[None,:,None];g=lambda A:np.nanmedian(at(A,E[...,0].ravel(),E[...,1].ravel()).reshape(E.shape[:2]),1);zg,zt=g(GR),g(TP);z=zg.copy()
    for a,b in FRAME['BRIDGES']:q=(S0>=a)&(S0<=b);z[q]=zt[q]
    for a,b in FRAME['ROOFS']:q=(S0>=a)&(S0<=b);i,j=np.flatnonzero(q)[[0,-1]];z[q]=np.interp(np.arange(i,j+1),[i-1,j+1],[z[i-1],z[j+1]])
    np.savez(HERE+'trace.npz',Q=Q.round(3),S0=S0.round(2),L=l.round(2),R=r.round(2),src=src,paint=p,map=mp,w=wd.round(3),seen=src==1,sym=np.where(src==1,np.minimum(-l,r),np.nan),z=z.round(3),zg=zg.round(3),zt=zt.round(3),flights=P.astype(np.float32))
    print('length',len(Q),'fall %.1f'%(z[0]-z[-1]),'width %.1f / %.1f / %.1f m (5, 50, 95 %%)'%tuple(np.percentile(wd,[5,50,95])),'climbs of 20 m and more',[(int(s[i]),round(float(z[i+20]-z[i]),2)) for i in range(0,len(z)-20,20) if z[i+20]-z[i]>.05])
    print('off the paint: 50, 90, 99 %%, worst: %.2f %.2f %.2f %.2f'%tuple(np.nanpercentile(abs(p),[50,90,99,100])));print("the line of the map lies beside the trace by 50, 90, 99 %%: %.2f %.2f %.2f"%tuple(np.percentile(abs(mp),[50,90,99])));print('more than .7 m from it:',[(a,b,round(float(np.median(mp[a:b+1])),1),'paint' if has[a:b+1].mean()>.5 else '') for a,b in runs(abs(mp)>.7,6,3)]);print('no paint for more than 60 m:',[q for q in runs(~has,2,60)])
    print('no edge seen for more than 15 m:',[(a,b) for a,b in runs(src==0) if b-a>15]);print('ground and surface apart on the road (bridge, tree, roof):',[(a,b,round(float(np.median((zt-zg)[a:b+1])),1)) for a,b in runs(abs(zt-zg)>.4,4,3)][:60])
    for i in range(0,len(Q),1000):print(i,int(S0[i]),Q[i].round(1),'z %.1f'%z[i],'w %.2f'%wd[i])
