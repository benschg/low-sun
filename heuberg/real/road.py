# the exact middle, width and height of the road, every metre from the forecourt of the Berghaus Arflina down to the main road: python3 road.py
# it begins with the line of swissTLM3D (route.json) and looks beside it for the strip that is road by three witnesses: the aerial picture at a fifth of a metre (asphalt and concrete are grey and lighter, meadow and wood are green), the ground model at half a metre (the road is a level bench, the banks beside it are steep) and the grey of the land register
# the register lies up to five metres beside the real road between metre 3590 and 4480 (an old survey), so it only has a say elsewhere, and a small one. where trees hang over the road the ground decides
from load import *
from scipy.ndimage import gaussian_filter1d as G1,uniform_filter1d as U1,median_filter as MF
GR=heights('ground');TP=heights('top');C=cad();REG=(3590,4480)          # REG: where the register is not to be trusted, metres of route.json
CONC=2160                                                                # as far as here the road is of concrete, as light as nothing else beside it
STEP=.1;U=np.arange(-9,9.01,STEP);M0=len(U)//2
def sample(Q):
    n=right(Q);E=Q[:,None]+n[:,None]*U[None,:,None];F=fine(E[...,0],E[...,1]);F=G1(G1(F,1.2,axis=0),1.2,axis=1);S=F.sum(2)+3;Z=at(GR,E[...,0].ravel(),E[...,1].ravel()).reshape(E.shape[:2]);T=at(TP,E[...,0].ravel(),E[...,1].ravel()).reshape(E.shape[:2])
    x,y=px(E[...,0],E[...,1]);v=np.array(C[y.astype(int).clip(0,H-1),x.astype(int).clip(0,W-1)]).astype(np.int16);sp=v.max(2)-v.min(2);m=v.mean(2);k=((sp<14)&(m>205)&(m<236)).astype(np.uint8);k=cv2.morphologyEx(k,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8))
    return dict(n=n,ex=(2*F[...,1]-F[...,0]-F[...,2])/S,br=S/3,Z=Z,T=T,k=k.astype(np.float32))
def mean(A,a,b):   # mean of every row of A between the cells a and b, for every place of the middle; a and b may differ from row to row
    c=np.concatenate([np.zeros((len(A),1)),np.cumsum(A,1)],1);i=np.arange(len(U))[None];lo=(i+a[:,None]).clip(0,len(U));hi=(i+b[:,None]).clip(0,len(U));r=np.arange(len(A))[:,None];return (c[r,hi]-c[r,lo])/np.maximum(hi-lo,1)
def evidence(D,w,s0):   # how much like a road of width w the strip round every place across is
    h=np.round(w/2/STEP).astype(int);o=12;g=2;pair=lambda A:(mean(A,-h+g,h-g+1),mean(A,-h-o,-h-g+1),mean(A,h+g,h+o+1))
    # the picture: greener beside than on it, and darker. under trees, where it is green or black in the middle as well, it says little by itself
    i,l,r=pair(D['ex']);a=np.clip((l-i)/.12,-.6,1)+np.clip((r-i)/.12,-.6,1);lb=np.log(D['br']);i,l,r=pair(lb);b=np.clip((i-l)/.45,-.6,1)+np.clip((i-r)/.45,-.6,1);c=np.where((s0<CONC)[:,None],.3*a+.9*b,.8*a+.25*b)
    i=mean((D['ex']>.075).astype(float),-h+g,h-g+1);c=c-1.2*i
    # the ground: smooth and hardly tilted inside, steeper outside
    sl=abs(np.gradient(G1(D['Z'],2,axis=1),STEP,axis=1));i,l,r=pair(np.minimum(sl,.6));q=np.clip((l-i)/.3,-.4,1)+np.clip((r-i)/.3,-.4,1)-3*np.maximum(0,i-.07)
    i,l,r=pair(D['k']);k=(i-l)+(i-r);k=np.where(((s0>REG[0])&(s0<REG[1]))[:,None],0,k)
    return c,q,k
def best(M,soft=2.2,most=4.5):   # the path down the rows with the most evidence that does not swing: neighbouring rows differ by a cell at most, and its direction changes slowly
    m=int(most/STEP);M=M[:,M0-m:M0+m+1];n,W_=M.shape;D=np.array([-2,-1,0,1,2]);S=np.full((n,W_,5),-1e18);B=np.zeros((n,W_,5),np.int8);S[0]=M[0][:,None]
    pen=soft*abs(D[:,None]-D[None,:])*.5+.12*abs(D)[None,:]
    for i in range(1,n):
        for b,d in enumerate(D):   # arrives with step d
            t=S[i-1]-pen[:,b][None,:];j=np.argmax(t,1);v=t[np.arange(W_),j];x=np.full(W_,-1e18);y=np.zeros(W_,np.int8)
            if d>=0:x[d:]=v[:W_-d];y[d:]=j[:W_-d]
            else:x[:d]=v[-d:];y[:d]=j[-d:]
            S[i,:,b]=x+M[i];B[i,:,b]=y
    p=np.zeros(n);k,b=np.unravel_index(np.argmax(S[-1]),S[-1].shape)
    for i in range(n-1,-1,-1):p[i]=(k-m)*STEP;q=B[i,k,b];k-=D[b];b=q
    return p
def width(D,s0,Z=None):   # both edges beside the middle: where the averaged strip goes over from road to land, by picture where it can be seen, else by ground
    n=len(s0);L=np.full(n,np.nan);R=L.copy();src=np.zeros(n,np.uint8);ex=U1(D['ex'],7,axis=0);lb=U1(np.log(D['br']),7,axis=0);sl=U1(abs(np.gradient(G1(D['Z'],1.5,axis=1),STEP,axis=1)),7,axis=0);c=slice(M0-6,M0+7)
    for i in range(n):
        if s0[i]<CONC:v=lb[i]-np.median(lb[i,c]);road=v>-.22
        else:v=ex[i]-np.median(ex[i,c]);road=v<.065
        see=np.median(ex[i,c])<.03 and np.median(D['br'][i,c])>58
        if not see:v=sl[i];road=v<np.median(sl[i,c])+.13
        a=b=M0
        while a>0 and road[a-1]:a-=1
        while b<len(U)-1 and road[b+1]:b+=1
        L[i]=U[a]-STEP/2;R[i]=U[b]+STEP/2;src[i]=1 if see else 2
    return L,R,src
BRIDGE=(7550,7569)
def grey(Q,n):   # the edges of the grey of the register beside every place, metres to the right
    V=np.arange(-8,8.01,.1);E=Q[:,None]+n[:,None]*V[None,:,None];x,y=px(E[...,0],E[...,1]);v=np.array(C[y.astype(int),x.astype(int)]).astype(np.int16);m=v.mean(2);k=cv2.morphologyEx(((v.max(2)-v.min(2)<14)&(m>205)&(m<236)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((7,9),np.uint8))>0;o=len(V)//2;e=np.full((len(Q),2),np.nan)
    for i in range(len(Q)):
        c=np.flatnonzero(k[i,o-15:o+16])
        if not len(c):continue
        a=b=o-15+c[np.argmin(abs(c-15))]
        while a>0 and k[i,a-1]:a-=1
        while b<len(V)-1 and k[i,b+1]:b+=1
        e[i]=V[a],V[b]
    return e.T
def widths(Q,n,L,R,src):   # the width without lay-bys and mouths of side streets, smoothed along the road: from the picture where enough of it is seen, else from the grey of the register and the metre it is narrower than the road on average, since its black lines lie on the road
    a,b=grey(Q,n);gw=b-a;pw=np.where((src==1)&(R-L<8),R-L,np.nan);w=np.empty(len(Q));seen=np.zeros(len(Q),bool)
    for i in range(len(Q)):
        a,b=max(0,i-30),i+31;p=pw[a:b];p=p[np.isfinite(p)];g=gw[a:b];g=g[np.isfinite(g)&(g<8)];seen[i]=len(p)>24;w[i]=np.percentile(p,35) if seen[i] else np.median(g)+1.
    return G1(MF(w,31),6),seen
def again(Q,S0,o):   # the line moved by o to the right, at even steps again
    Q=Q+right(Q)*o[:,None];d=np.r_[0,np.cumsum(np.hypot(*np.diff(Q,axis=0).T))];S=np.arange(0,d[-1],1.);return np.c_[np.interp(S,d,Q[:,0]),np.interp(S,d,Q[:,1])],np.interp(S,d,S0)
WIDE=(12650,12752)       # the needle curve at Schelmarain, eight metres wide: the search keeps to its inner edge, so here the middle of the register counts, measured from the inner edge past the mouth of the side street
if __name__=='__main__':
    P0=np.array(json.load(open(HERE+'route.json'))['line']);Q=even(P0);S0=np.arange(len(Q),dtype=float);w=np.interp(S0,[0,2160,2300,10950,11100,13139],[3.2,3.3,3.4,3.8,5.6,6.2])
    for it in range(3):
        D=sample(Q);c,q,k=evidence(D,w,S0);see=((np.median(D['ex'][:,M0-8:M0+9],1)<.045)&(np.median(D['br'][:,M0-8:M0+9],1)>55)).astype(float);see=G1(see,3)[:,None]
        p=best(c*(.35+.65*see)+q*(.35+.5*(1-see))+k*.18-.02*(U[None]**2 if it else 0));o=G1(p,[4,3,2.5][it]);print(it,'moved by',np.percentile(abs(o),[50,90,99,100]).round(2),'seen in the picture',(see>.5).mean().round(2))
        Q,S0=again(Q,S0,o)
        D=sample(Q);L,R,src=width(D,S0);wd=R-L;base=np.array([np.percentile(wd[max(0,i-40):i+41],35) for i in range(len(wd))]);w=G1(np.clip(base,3.,6.6),15)
    for it in range(3):
        a,b=grey(Q,right(Q));o=np.nan_to_num(b-np.minimum(b-a,8.2)/2);o=G1(MF(o,9),3)*np.clip(np.minimum(S0-WIDE[0],WIDE[1]-S0)/12,0,1);print('needle curve moved by',abs(o).max().round(2));Q,S0=again(Q,S0,o)
    # what both flights at a tenth of a metre, or one of them and the register, show otherwise (moved.json): the search above goes straight on where the road swings a little to the side
    M=np.array(json.load(open(HERE+'moved.json'))['knots']);o=G1(np.interp(np.arange(len(Q)),M[:,0],M[:,1]),2);print('moved by hand',abs(o).max().round(2),'on',int((abs(o)>.1).sum()),'m');Q,S0=again(Q,S0,o)
    D=sample(Q);L,R,src=width(D,S0)
    # heights: the middle one of the ground beside the middle, a metre to each side. at the one bridge the ground is that of the track beneath it (metre 7550 to 7568), so there the deck of the surface model counts
    n=right(Q);u=np.arange(-1,1.01,.25);E=Q[:,None]+n[:,None]*u[None,:,None];g=lambda A:np.nanmedian(at(A,E[...,0].ravel(),E[...,1].ravel()).reshape(E.shape[:2]),1)
    zg,zt=g(GR),g(TP);z=zg.copy();b=slice(*BRIDGE);z[b]=zt[b]
    wd,seen=widths(Q,n,L,R,src);sym=np.where(src==1,np.minimum(-L,R),np.nan)
    np.savez(HERE+'trace.npz',Q=Q.round(3),S0=S0.round(2),L=L.round(2),R=R.round(2),src=src,w=wd.round(3),seen=seen,sym=sym,z=z.round(3),zg=zg.round(3),zt=zt.round(3))
    print('length',len(Q),'fall %.1f'%(z[0]-z[-1]),'climbs',[(i,round(float(z[i:i+20].max()-z[i]),2)) for i in range(0,len(z)-20,20) if z[i:i+20].max()-z[i]>.05]);
    for i in range(0,len(Q),500):print(i,int(S0[i]),Q[i].round(1),'z %.1f'%z[i],'w %.2f'%wd[i],'seen' if seen[i] else 'by the register')
